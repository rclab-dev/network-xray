#!/usr/bin/env node
/*
 * cml-xray.js - the X-Ray graph + DeepDive for a lab running in Cisco CML2 (CML-Free works). No containerlab, no docker.
 *
 *   CML_HOST=192.0.2.10 CML_USER=admin CML_PASSWORD=... node cml-xray.js --lab "my lab"
 *   -> open http://127.0.0.1:8710/
 *
 * - Topology: the CML REST API (nodes, interfaces, links of the lab whose title is --lab) is turned into the same data
 *   `containerlab graph` gives the page (xray-graph-nextui.html), and the page is served from here.
 * - Router state: IOS nodes are read over SSH on the lab's management network (read-only `show` commands) with the IOS-XE
 *   reader (clab-iosxe-collect.js) - the same state as an IOL node in containerlab. The consoles are left alone: you use them
 *   as you would without network-xray. The management network = an unmanaged switch with each router's management port
 *   (Ethernet0/0, best in a VRF) and one small jump host (node label nx-jump) that is also on an External Connector
 *   (System Bridge); cml-xray reaches the routers through the jump host (ssh ProxyCommand). See the README, "CML2".
 *   A router with no management address is drawn but not read (unless --console).
 *
 * Options:
 *   --lab <title>          the CML lab's title (or --lab-id <id>)
 *   --port <n>             page port (default 8710); --listen <addr> (default 127.0.0.1 = this PC only)
 *   --out <dir>            where xray-states.js is written (default ./cml-view)
 *   --interval <s>         seconds between reads of one node (default 10, at least 5)
 *   --save-cert <file>     save the certificate CML shows to this PC (nothing else is sent), print its fingerprint, and exit; then
 *                          CML_CA_FILE=<file> accepts that certificate only (CML's own is issued for "cml-controller" by CML's own CA)
 *   --insecure             do not check CML's TLS certificate at all (better: --save-cert once, then CML_CA_FILE)
 *   --once                 read the topology, print it, and exit (no page)
 *   --enable-env <VAR>     when `enable` asks for a password: the environment variable that holds it (no enable password: nothing to pass)
 *   --proto ospf|bgp       which protocol the view is about (default: bgp when a router runs BGP, else ospf)
 *   --no-state             the topology only (do not read the routers)
 *   --no-json              do not write xray-states.json next to xray-states.js (the same document as the containerlab collector's)
 *   --jump <user@host>     the jump host to reach the management network through (default: the nx-jump node, which prints
 *                          "NX-JUMP ip=<address>" on its console when it is up - read from the console log, nothing typed)
 *   --mgmt <r1=ip,r2=ip>   management addresses by hand (default: from each router's configuration in the lab)
 *   --console              read over the CML console instead (the old way: show commands appear on the console you use;
 *                          the tool waits while someone types and has a Pause button) - only when you ask for it
 *   --quiet-wait <s>       --console only: after anything you type on the console, wait this long before reading (default 60); a log that stays this long without a prompt gets one return
 *   -h, --help             this help
 *   --setup                once, at the terminal: asks CML's address and user, keeps CML's certificate (you compare its
 *                          fingerprint), makes a key for nx-jump (ssh-keygen; readable by you only) and writes these places to
 *                          ~/.network-xray/cml.json - no password is kept. Later runs take them from there; the password is
 *                          asked at the terminal when CML_PASSWORD is not set
 *   --check                check before you start, one line each with a number ([C1]..[C9]) and how to fix it: CML can be
 *                          reached, its certificate, the login, the lab (one with that title), started, its nodes up, nx-jump, your key.
 *                          Reads only; exit 0 when all pass
 *   --snapshot <file>      wait until every IOS router is read and its routes and neighbors stay the same for --settle seconds
 *                          (default 30), write that state to <file> (the xray-states.js form SolvedKit reads) and exit; exit 1 after
 *                          --snapshot-timeout seconds (default 900). For a solved check: one file for the broken lab, one for the solved
 *   --problem <file>       the lab's problem.json (network-xray-lab/0): the problem band above the graph and "✓ Solved" when its
 *                          check passes (default: "<lab title>.problem.json" in the current folder, when there is one)
 * Environment: CML_HOST, CML_USER, CML_PASSWORD (never on the command line), CML_CA_FILE (optional);
 *   NX_IOS_USER / NX_IOS_PASSWORD (the routers, default admin / admin as in the examples); NX_JUMP_USER (the jump host, default
 *   nx = the user the README's jump host script makes) and NX_JUMP_KEY (its private key file; else your ssh agent / ~/.ssh keys). The jump host takes a key only:
 *   cml-xray never sends it a password.
 * Read only: the tool sends `show` commands and API GETs; it never configures a router. It changes the lab on nx-jump only: while
 *   nx-jump's configuration still says '<your public key>', that is replaced with NX_JUMP_KEY's .pub (nx-jump is restarted if it
 *   runs); and when no router has been read for 3 minutes and the jump host does not answer on port 22, nx-jump is stopped and
 *   started (at most once an hour; the routers are not touched).
 */
'use strict';
var fs = require('fs'), path = require('path'), http = require('http'), https = require('https');
/* nx_cml_states_json (v1.8): scripts/states-doc.js + scripts/xray-query.js build xray-states.json (as clab-xray-collect.js) */
var StatesDoc = (function () { try { return require(path.join(__dirname, 'scripts', 'states-doc.js')); } catch (e) { return null; } })();
var StatesQuery = StatesDoc ? StatesDoc.find(__dirname, 'xray-query.js') : null;

// ---- options ------------------------------------------------------------------------------------------------
var argv = process.argv.slice(2), opt = { port: 8710, listen: '127.0.0.1', out: './cml-view', interval: 10 };
if (require.main === module && (argv.indexOf('-h') >= 0 || argv.indexOf('--help') >= 0)) usage(0);   // --help wins over everything else
for (var i = 0; require.main === module && i < argv.length; i++) {   // options only when run, not when required
  var a = argv[i];
  if (a === '--lab') opt.lab = argv[++i];
  else if (a === '--lab-id') opt.labId = argv[++i];
  else if (a === '--port') opt.port = parseInt(argv[++i], 10);
  else if (a === '--listen') opt.listen = argv[++i];
  else if (a === '--out') opt.out = argv[++i];
  else if (a === '--interval') opt.interval = Math.max(5, parseInt(argv[++i], 10) || 10);
  else if (a === '--insecure') opt.insecure = true;
  else if (a === '--once') opt.once = true;
  else if (a === '--enable-env') opt.enableEnv = argv[++i];
  else if (a === '--proto') opt.proto = argv[++i];
  else if (a === '--no-state') opt.noState = true;
  else if (a === '--no-json') opt.noJson = true;   /* nx_cml_states_json */
  else if (a === '--quiet-wait') opt.quietWait = Math.max(0, parseInt(argv[++i], 10));   /* nx_cml_share */
  else if (a === '--console') opt.console = true;   /* nx_cml_ssh: the console way only when asked for */
  else if (a === '--jump') opt.jump = argv[++i];   /* nx_cml_ssh */
  else if (a === '--mgmt') opt.mgmt = argv[++i];   /* nx_cml_ssh */
  else if (a === '--problem') opt.problem = argv[++i];   /* nx_cml_problem */
  else if (a === '--save-cert') opt.saveCert = argv[++i];   /* nx_cml_pin */
  else if (a === '--snapshot') opt.snapshot = argv[++i];   /* nx_cml_snapshot */
  else if (a === '--check') opt.check = true;   /* nx_cml_check */
  else if (a === '--setup') opt.setup = true;   /* nx_cml_setup */
  else if (a === '--settle') opt.settle = Math.max(0, parseInt(argv[++i], 10));   /* nx_cml_snapshot */
  else if (a === '--snapshot-timeout') opt.snapTimeout = Math.max(30, parseInt(argv[++i], 10) || 900);   /* nx_cml_snapshot */
  else if (a === '--self-test') opt.selfTest = true;
  else if (a === '-h' || a === '--help') { usage(0); }
  else { console.error('unknown option: ' + a); console.error("Try 'node cml-xray.js --help'"); process.exit(2); }   // the CLI rule of the other tools (v1.1.7)
}
function usage(code) {   // the option list = this file's own header (one place to keep it)
  var head = fs.readFileSync(__filename, 'utf8'), a = head.indexOf(' * Options:'), b = head.indexOf(' */', a);
  var text = 'usage: CML_HOST=<host> CML_USER=<user> CML_PASSWORD=<password> node cml-xray.js --lab "<lab title>" [options]\n' +
    (a > 0 && b > a ? head.slice(a, b).split('\n').map(function (l) { return l.replace(/^ \* ?/, ''); }).join('\n') : '') + '\n';
  if (code === 0) { process.stdout.write(text); process.exit(0); }
  process.stderr.write(text); process.exit(code);
}

// ---- CML node definitions -> the node kinds the page knows (one table: also for writing CML lab files later) ----------
// The page draws kind host / linux as a server and everything else as a router. IOS-family kinds are read for state.
var KIND = {
  'iol-xe': 'cisco_iol', 'ioll2-xe': 'cisco_iol', iosv: 'cisco_vios', iosvl2: 'cisco_viosl2', csr1000v: 'cisco_csr1000v',
  cat8000v: 'cisco_c8000v', iosxrv9000: 'cisco_xrv9k', nxosv9000: 'cisco_n9kv', asav: 'cisco_asav',
  alpine: 'host', ubuntu: 'host', server: 'host', desktop: 'host', trex: 'host', 'net-tools': 'host',
  unmanaged_switch: 'bridge', external_connector: 'ext-container'
};
var IOS_DEFS = ['iol-xe', 'ioll2-xe', 'iosv', 'iosvl2', 'csr1000v', 'cat8000v'];   // read with the IOS-XE reader (G2)
var SAFE_NAME = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,62}$/, SAFE_IF = /^[A-Za-z0-9][A-Za-z0-9_.\/-]{0,62}$/;

// ---- CML REST API (GET only + authenticate) ---------------------------------------------------------------------------
/* nx_cml_pin (2026-11-06, tried on CML 2.10): CML's certificate is issued by CML's own CA for the name "cml-controller", and CML
   does not send that CA - so a normal check fails even with CML_CA_FILE, and fails on the name when CML is reached by address.
   CML_CA_FILE may therefore hold the certificate CML shows (save it from the browser): that exact certificate is accepted (pinned,
   by its SHA-256 fingerprint), anything else is refused before a byte (or the password) is sent. A real CA in CML_CA_FILE works
   as before (a normal check, name included). */
function certPins(ca) {
  var crypto = require('crypto');
  return (String(ca || '').match(/-----BEGIN CERTIFICATE-----[\s\S]+?-----END CERTIFICATE-----/g) || []).map(function (p) {
    try { return new crypto.X509Certificate(p).fingerprint256; } catch (e) { return null; } }).filter(Boolean);
}
function pinnedAgent(ca, pins, host, onCert) {
  var tls = require('tls'), agent = new https.Agent({ keepAlive: true });
  agent.createConnection = function (o, cb) {   // the socket goes to the request only after the check (nothing is written before)
    var done = false, fin = function (e, s) { if (done) return; done = true; cb(e, s); };
    var s = tls.connect(Object.assign({}, o, { ca: ca, rejectUnauthorized: false, servername: o.servername || (/^[\d.]+$|:/.test(host) ? undefined : host) }));
    s.once('secureConnect', function () {
      var c = s.getPeerCertificate(), byCa = s.authorized && !tls.checkServerIdentity(host, c), byPin = pins.indexOf(c.fingerprint256) >= 0;
      if (onCert) { onCert(c); s.destroy(); return fin(new Error('saved')); }   // --save-cert: look only, send nothing
      if (byCa || byPin) return fin(null, s);
      var by = c.issuer ? (c.issuer.O || c.issuer.CN || '') : '';
      s.destroy(); fin(new Error('the CML certificate is not the one in CML_CA_FILE (it is ' + String(c.fingerprint256 || '').slice(0, 23) + '..., issued by "' + by + '") - if that is right, save it with --save-cert <file>; else do not go on'));
    });
    s.once('error', function (e) { fin(e); });
  };
  return agent;
}
function apiClient(host, user, pass, ca, insecure) {
  var pins = !insecure && ca ? certPins(ca) : [];
  var agent = pins.length ? pinnedAgent(ca, pins, host) : new https.Agent({ ca: ca || undefined, rejectUnauthorized: !insecure, keepAlive: true });
  var token = null;
  function req(method, p, body) {
    return new Promise(function (res, rej) {
      var data = body == null ? null : JSON.stringify(body);
      var hd = { Accept: 'application/json' };
      if (data) { hd['Content-Type'] = 'application/json'; hd['Content-Length'] = Buffer.byteLength(data); }
      if (token) hd.Authorization = 'Bearer ' + token;
      var r = https.request({ host: host, port: 443, path: '/api/v0' + p, method: method, agent: agent, timeout: 30000, headers: hd }, function (x) {
        var s = ''; x.setEncoding('utf8'); x.on('data', function (d) { s += d; });
        x.on('end', function () { var j; try { j = JSON.parse(s); } catch (e) { j = s; } res({ status: x.statusCode, body: j }); });
      });
      r.on('error', function (e) {
        if (/self[- ]signed|unable to verify|certificate/i.test(e.message) && !/CML_CA_FILE/.test(e.message)) e.message += ' - CML uses its own certificate: run node cml-xray.js --save-cert cml.pem once, then set CML_CA_FILE=cml.pem (or pass --insecure on a network you trust)';
        rej(e);
      });
      r.on('timeout', function () { r.destroy(new Error('CML did not answer in 30 s (' + host + ')')); });
      if (data) r.write(data); r.end();
    });
  }
  function login() {
    token = null;
    return req('POST', '/authenticate', { username: user, password: pass }).then(function (r) {
      if (r.status !== 200 || typeof r.body !== 'string') throw new Error('CML login failed (HTTP ' + r.status + ') - check CML_USER / CML_PASSWORD');
      token = r.body;
    });
  }
  function get(p) {   // one re-login when the token has expired (401)
    var go = function () { return req('GET', p); };
    return (token ? Promise.resolve() : login()).then(go).then(function (r) {
      if (r.status === 401) return login().then(go);
      return r;
    }).then(function (r) {
      if (r.status !== 200) throw new Error('CML GET ' + p + ' -> HTTP ' + r.status);
      return r.body;
    });
  }
  function patch(p, body) {   /* nx_cml_jumpkey: nx-jump's configuration (the only write) */
    var go = function () { return req('PATCH', p, body); };
    return (token ? Promise.resolve() : login()).then(go).then(function (r) { if (r.status === 401) return login().then(go); return r; })
      .then(function (r) { if (r.status < 200 || r.status >= 300) throw new Error('CML PATCH ' + p + ' -> HTTP ' + r.status); return r.body; });
  }
  function put(p) {   /* nx_cml_jumpkey: stop / wipe / start nx-jump */
    var go = function () { return req('PUT', p); };
    return (token ? Promise.resolve() : login()).then(go).then(function (r) { if (r.status === 401) return login().then(go); return r; })
      .then(function (r) { if (r.status < 200 || r.status >= 300) throw new Error('CML PUT ' + p + ' -> HTTP ' + r.status); return r.body; });
  }
  function ping() { return req('GET', '/system_information'); }   /* nx_cml_check: needs no login (is CML there, is the certificate the one kept) */
  return { get: get, patch: patch, put: put, ping: ping };
}

// ---- the lab: find it by title, read its topology -----------------------------------------------------------------
function findLab(api, title, id, pick) {
  if (id) return api.get('/labs/' + encodeURIComponent(id)).then(function (l) { return { id: id, title: l.lab_title || l.title || id }; });
  return api.get('/labs').then(function (ids) {
    return Promise.all((ids || []).map(function (x) { return api.get('/labs/' + encodeURIComponent(x)).then(function (l) { return { id: x, title: l.lab_title || l.title || '', created: l.created || '', state: l.state || '' }; }); }));
  }).then(function (labs) {
    var hit = labs.filter(function (l) { return l.title === title; });
    if (hit.length === 1) return hit[0];
    if (!hit.length) throw new Error('[C4] no CML lab titled ' + JSON.stringify(title) + ' - labs: ' + (labs.length ? labs.map(function (l) { return JSON.stringify(l.title); }).join(', ') : '(no labs)'));
    /* nx_cml_pick: two labs with one title - newest first, with when each was made; a person at the terminal picks one by its
       number, a script still stops (the ids are in the message for --lab-id) */
    hit.sort(function (a, b) { return String(b.created).localeCompare(String(a.created)); });
    var msg = '[C5] ' + hit.length + ' CML labs are titled ' + JSON.stringify(title) + ' - delete the older one in CML (Stop, Wipe, Delete), or pick one with --lab-id: ' + hit.map(function (l) { return l.id; }).join(', ');
    if (!pick) throw new Error(msg);
    return pick(hit).then(function (l) { if (!l) throw new Error(msg); return l; });
  });
}
/* nx_cml_pick: ask at the terminal (only when there is one) */
function askPick(labs) {
  if (!process.stdin.isTTY || !process.stdout.isTTY) return Promise.resolve(null);
  console.log(labs.length + ' CML labs have this title:');
  labs.forEach(function (l, i) { console.log('  ' + (i + 1) + ') made ' + (l.created || '?') + '  ' + (l.state || '') + '  id ' + l.id + (i === 0 ? '  (newest)' : '')); });
  return new Promise(function (res) {
    var rl = require('readline').createInterface({ input: process.stdin, output: process.stdout });
    rl.question('Which one? (1-' + labs.length + ', Enter = 1) ', function (a) {
      rl.close();
      var n = a.trim() === '' ? 1 : parseInt(a, 10);
      res(n >= 1 && n <= labs.length ? labs[n - 1] : null);
    });
  });
}
/* nx_cml_stop_with_lab: the lab stopped in CML -> cml-xray stops too (no order to remember). Two reads in a row that say the lab
   is stopped (or gone), after it was seen running once; nx-jump restarting for its key leaves the lab running. */
function labStopWatch(getState, onStop, o) {
  o = o || {};
  var seenRun = false, downs = 0, done = false, first = true, busy = false;
  var tick = function () {
    if (done || busy) return Promise.resolve();
    busy = true;
    return getState().then(function (st) {
      busy = false;
      if (done) return;
      var wasFirst = first; first = false;
      if (/^(STARTED|BOOTED|QUEUED)$/.test(st)) { seenRun = true; downs = 0; return; }
      if (wasFirst && o.onIdle) o.onIdle(st);
      if (seenRun && /^(STOPPED|DEFINED_ON_CORE|GONE)$/.test(st)) { if (++downs >= 2) { done = true; onStop(st); } }
      else downs = 0;
    }, function () { busy = false; downs = 0; });
  };
  var t = setInterval(tick, o.every || 5000);
  return { tick: tick, stop: function () { done = true; clearInterval(t); } };
}
/* CML topology (GET /labs/<id>/topology: nodes[] with label / node_definition / x / y / interfaces[] {id, label},
   links[] {interface_a, interface_b} - CML 2.10; the lab YAML says i1 / i2) -> the data `containerlab graph` gives its template:
   { nodes: [{name, image, kind, state, ipv4_address, ipv6_address}], links: [{source, source_endpoint, target, target_endpoint}] }
   + adjacency per node ({iface, peer, peerIface}) for reading state. Node and interface names are kept as CML / IOS has them. */
function toClabData(topo) {
  var nodes = (topo.nodes || []).slice(), skipped = [];
  // left -> right as on the CML canvas (x, then y) when every node has a distinct position; else the API's order
  var okXY = nodes.length > 1 && nodes.every(function (n) { return isFinite(n.x) && isFinite(n.y) && n.x !== null && n.y !== null; })
    && new Set(nodes.map(function (n) { return n.x + ',' + n.y; })).size === nodes.length;
  if (okXY) nodes.sort(function (p, q) { return (p.x - q.x) || (p.y - q.y); });
  var mg = mgmtParts(topo);   /* nx_cml_ssh: the management network is how the routers are read, not part of the lab: not drawn */
  var byId = {}, ifById = {};
  nodes = nodes.filter(function (n) {
    if (mg.hidden[n.id]) return false;
    if (!SAFE_NAME.test(String(n.label || ''))) { skipped.push('node ' + JSON.stringify(String(n.label).slice(0, 40))); return false; }
    byId[n.id] = n; (n.interfaces || []).forEach(function (f) { ifById[f.id] = { node: n, label: String(f.label || '') }; });
    return true;
  });
  var data = {
    nodes: nodes.map(function (n) {
      var o = { name: n.label, image: n.image_definition || n.node_definition || '', kind: KIND[n.node_definition] || n.node_definition || '', state: n.state || '', ipv4_address: '', ipv6_address: '' };
      if (o.kind === 'host') o.group = 'server';   // the overview picks its icon from the group (as a containerlab group label would)
      return o;
    }),
    links: []
  };
  var adj = {};
  (topo.links || []).forEach(function (L) {
    var x = ifById[L.interface_a || L.i1], y = ifById[L.interface_b || L.i2];   // CML 2.10 API: interface_a / interface_b (lab YAML: i1 / i2)
    if (!x || !y) return;
    if (!SAFE_IF.test(x.label) || !SAFE_IF.test(y.label)) { skipped.push('link ' + JSON.stringify(x.label + ' - ' + y.label)); return; }
    data.links.push({ source: x.node.label, source_endpoint: x.label, target: y.node.label, target_endpoint: y.label });
    (adj[x.node.label] = adj[x.node.label] || []).push({ iface: x.label, peer: y.node.label, peerIface: y.label });
    (adj[y.node.label] = adj[y.node.label] || []).push({ iface: y.label, peer: x.node.label, peerIface: x.label });
  });
  var defs = {}; nodes.forEach(function (n) { defs[n.label] = n.node_definition || ''; });
  var ids = {}; nodes.forEach(function (n) { ids[n.label] = n.id; });   /* nx_cml_share: the console log is per node id */
  var cfgs = {}; nodes.forEach(function (n) { if (n.configuration != null) cfgs[n.label] = configText(n.configuration); });   /* nx_cml_ssh */
  return { data: data, adj: adj, defs: defs, ids: ids, skipped: skipped, pos: canvasPos(nodes), mgmt: { jump: mg.jump, jumpId: mg.jumpId, ifs: mg.ifs }, cfgs: cfgs };
}

/* nx_cml_ssh: the management network in a CML lab = the jump host (label nx-jump, or the tag nx-jump), the unmanaged switch(es)
   it is on, and the External Connector(s) it is on. A router port linked to one of those switches is that router's management
   port. Returns the node ids to leave off the graph, the jump host and { router label: management port }. */
function mgmtParts(topo) {
  var nodes = topo.nodes || [], byId = {}, ifNode = {}, ifLabel = {};
  nodes.forEach(function (n) { byId[n.id] = n; (n.interfaces || []).forEach(function (f) { ifNode[f.id] = n.id; ifLabel[f.id] = String(f.label || ''); }); });
  var isJump = function (n) { return n && (n.label === 'nx-jump' || (n.tags || []).indexOf('nx-jump') >= 0); };
  var jump = nodes.filter(isJump)[0] || null, hidden = {}, ifs = {};
  if (!jump) return { hidden: hidden, jump: null, jumpId: null, ifs: ifs };
  hidden[jump.id] = true;
  var ends = (topo.links || []).map(function (L) { return [L.interface_a || L.i1, L.interface_b || L.i2]; });
  ends.forEach(function (e) {
    var a = byId[ifNode[e[0]]], b = byId[ifNode[e[1]]]; if (!a || !b) return;
    var other = a.id === jump.id ? b : (b.id === jump.id ? a : null);
    if (other && (other.node_definition === 'unmanaged_switch' || other.node_definition === 'external_connector')) hidden[other.id] = true;
  });
  var box = function (n) { return n.node_definition === 'unmanaged_switch' || n.node_definition === 'external_connector'; };
  ends.forEach(function (e) {
    var a = byId[ifNode[e[0]]], b = byId[ifNode[e[1]]]; if (!a || !b || box(a) && box(b)) return;   // a switch on the switch is not a router
    if (hidden[a.id] && a.node_definition === 'unmanaged_switch' && !hidden[b.id]) ifs[b.label] = ifLabel[e[1]];
    else if (hidden[b.id] && b.node_definition === 'unmanaged_switch' && !hidden[a.id]) ifs[a.label] = ifLabel[e[0]];
  });
  return { hidden: hidden, jump: jump.label, jumpId: jump.id, ifs: ifs };
}
/* a node's configuration from the API: a string, or (CML 2.7+) a list of { name, content } files - the IOS one is the text */
/* nx_outside: what a router's configuration in the lab uses that network-xray does not read - said on the page,
   so the picture is not taken as covering it. Read from the configuration CML already gives (nothing is sent to the router). */
var OUTSIDE = [['HSRP', /^\s*standby\s+(\d+\s+)?(ip|priority|preempt|version|track|timers|authentication)\b/m],
  ['VRRP', /^\s*vrrp\s+\d+\b/m], ['NAT', /^\s*ip\s+nat\s+(inside|outside|pool)\b/m],
  /* Layer 2 = a port set as a switchport / LACP member / STP port (an indented line under an interface). The global
     "spanning-tree mode ..." / "spanning-tree extend system-id" lines are in every IOL router's default configuration: not used */
  ['Layer 2 (trunk / LACP / STP)', /^[ \t]+(switchport\s+mode\s+(trunk|access)|switchport\s+trunk\b|channel-group\s+\d+|spanning-tree\s+(portfast|bpduguard|guard|link-type|cost|port-priority|vlan)\b)/m]];
function outsideFeatures(text) { var t = String(text || ''); return OUTSIDE.filter(function (o) { return o[1].test(t); }).map(function (o) { return o[0]; }); }
function configText(c) {
  if (typeof c === 'string') return c;
  if (Array.isArray(c)) return c.map(function (f) { return f && typeof f.content === 'string' ? f.content : ''; }).join('\n');
  return '';
}
/* the address on a router's management port, from its configuration ("interface <port>" ... " ip address A M"); a VRF on the
   port is fine (best: it keeps the management routes out of the lab's routing table). '' = none. */
function mgmtAddress(cfg, port) {
  var lines = String(cfg || '').replace(/\r/g, '').split('\n'), inIf = false, want = String(port || '').toLowerCase();
  for (var i = 0; i < lines.length; i++) {
    var l = lines[i], m = /^interface\s+(\S+)/i.exec(l);
    if (m) { inIf = m[1].toLowerCase() === want; continue; }
    if (/^\S/.test(l)) { inIf = false; continue; }
    var a = inIf && /^\s+ip address\s+(\d+\.\d+\.\d+\.\d+)\s+\d+\.\d+\.\d+\.\d+\s*$/i.exec(l);
    if (a) return a[1];
  }
  return '';
}

/* nx_cml_xy: the CML canvas x / y (y grows downward, like the screen) -> the page's layout box (W 560 x H 360, 70 / 60 margins),
   one scale for both axes (the shape is kept), centred. Every node must have x and y, else null (the page lays out as before). */
function canvasPos(nodes) {
  if (nodes.length < 2 || !nodes.every(function (n) { return n.x != null && n.y != null && isFinite(n.x) && isFinite(n.y); })) return null;
  var W = 560, H = 360, MX = 70, MY = 60;
  var xs = nodes.map(function (n) { return +n.x; }), ys = nodes.map(function (n) { return +n.y; });
  var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
  var dx = x1 - x0, dy = y1 - y0;
  if (!dx && !dy) return null;   // all on one point: no shape to keep
  var sc = Math.min(dx ? (W - 2 * MX) / dx : Infinity, dy ? (H - 2 * MY) / dy : Infinity);
  var ox = (W - dx * sc) / 2, oy = (H - dy * sc) / 2, pos = {};
  nodes.forEach(function (n) { pos[n.label] = { x: Math.round(ox + (n.x - x0) * sc), y: Math.round(oy + (n.y - y0) * sc) }; });
  return pos;
}

// ---- the page: xray-graph-nextui.html as containerlab graph would render it, with CML wording -------------------------
var HERE = __dirname, TEMPLATE = path.join(HERE, 'xray-graph-nextui.html');
var CML_WORDS = [
  ['(containerlab NeXt UI × X-Ray DeepDive)', '(Cisco CML2 × X-Ray DeepDive)'],
  ['The topology view = the stock <b>containerlab graph</b> (NeXt UI), any size.', 'The topology view = your <b>CML2 lab</b> (NeXt UI), any size.'],
  ['全体図は素の <b>containerlab graph</b>（NeXt UI・サイズ自由）。', '全体図は <b>CML2 のラボ</b>（NeXt UI・サイズ自由）。'],
  ['ContainerLab Topology', 'CML2 Lab'],
  ["enc(pj.ref || 'oss-clab')", "enc(pj.ref || 'oss-cml')"],   /* the RouteCrushLab link counts a CML page as its own source when problem.json names none */
  ['Node labels come from the topology file (clab.yml <code>nodes:</code>), not the device hostname.', 'Node labels are the node labels in your CML lab, not the device hostname.'],
  ['ノード名はトポロジ定義（clab.yml の <code>nodes:</code>）由来で、機器のホスト名ではありません。', 'ノード名は CML のラボのノードのラベルで、機器のホスト名ではありません。']
];
/* nx_cml_ssh: a node with no state yet shows the "Sample view" badge (clab-xray-bridge.js); its advice ("./xray.sh <lab>.clab.yml")
   is for containerlab. In a CML page it says what cml-xray does instead. The bridge is loaded after the page: wait for it. */
var SAMPLE_BODY = {
  en: 'Only the shape is drawn, from the CML lab. Colors, lines and states are not real: cml-xray has not read this node (yet). A router is read over SSH once the lab is started and its management network is up; other nodes are drawn only.',
  ja: 'CML のラボから形だけを描いています。色・線・状態は実物ではありません: cml-xray はこのノードの状態を (まだ) 取得していません。ルータはラボが起動し管理用ネットワークがつながると SSH で取得します。ほかのノードは描くだけです。'
};
/* nx_cml_lock (2026-11-06): the places come from the CML lab, so the nodes cannot be dragged on this page (click for DeepDive, zoom
   and moving the whole view stay) and the Horizontal / Vertical buttons are hidden (they re-arrange the nodes - not as in CML).
   One line in the graph's top bar, where the buttons were, says so (EN / JA, follows the page language). Nothing is written
   back to CML (the places are CML's). */
var POS_EVERY_S = 5;   // the CML topology (places) is read again every 5 s and written to the page at once
var LOCK_WORDS = { en: 'Node positions come from your CML lab and can' + "'" + 't be moved here. Move a node in CML and the graph follows.',
  ja: 'ノードの位置は CML のラボの通りで、ここでは動かせません。CML で動かすと図も動きます。' };   // no seconds: it follows in 1 - 3 s in practice (11-06)
var LOCK_JS = '<script>(function(){var W=' + JSON.stringify(LOCK_WORDS).replace(/</g, '\\u003c') + ';var t=setInterval(function(){var tp=window.__nxTopo;if(!tp||typeof tp.nodeDraggable!=="function")return;clearInterval(t);tp.nodeDraggable(false);' +
  '["h-btn","v-btn"].forEach(function(i){var b=document.getElementById(i);if(b)b.style.display="none";});' +
  'var d=document.createElement("span");d.id="nx-cml-lock";d.style.cssText="font-size:12px;color:#64748b;text-align:right;max-width:62%;line-height:1.4";' +
  'var bar=document.querySelector(".ov-bar");if(bar)bar.appendChild(d);else{d.style.cssText+=";position:fixed;left:8px;bottom:8px";document.body.appendChild(d);}' +
  'var put=function(){var L="en";try{L=localStorage.getItem("nx-lang")||"en";}catch(e){}var s=W[L==="ja"?"ja":"en"];if(d.textContent!==s)d.textContent=s;};put();setInterval(put,1000);},200);})();</script>';
/* nx_cml_jumpkey (2026-11-06): while cml-xray puts your key into nx-jump (XRAY_CML.jump from xray-states.js), the graph says so in its
   middle (the same place as Paused); it goes when a router has been read. A problem (no key file / no .pub / ...) stays with its reason. */
var JUMP_WORDS = {
  en: { putting: ['🔑 Putting your public key into the jump host (nx-jump) and restarting it…', 'About 30 s. The routers keep running; they are read once nx-jump is up.'],
    nokey: ['🔑 nx-jump has no key yet', 'Its configuration still says <your public key>. Set NX_JUMP_KEY=<private key file> (with its .pub next to it) and start cml-xray again, or paste your public key into nx-jump in CML.'],
    nopub: ['🔑 nx-jump has no key yet', 'There is no .pub next to NX_JUMP_KEY. Put it there and start cml-xray again, or paste your public key into nx-jump in CML.'],
    badpub: ['🔑 nx-jump has no key yet', 'The .pub next to NX_JUMP_KEY is not one public key line. nx-jump was left as it is.'],
    stopped: ['🔑 Your key is in nx-jump', 'nx-jump is stopped: start it in CML, and the routers are read once it is up.'],
    error: ['🔑 Your key could not be put into nx-jump', 'Paste your public key into nx-jump in CML. Reason: '],
    static: ['🌐 No DHCP answer: giving the jump host (nx-jump) a free fixed address', 'From the network CML is on, checked first that no machine uses it (only inside nx-jump). About 1 minute; the routers keep running.'],
    noaddr: ['🌐 The jump host (nx-jump) is up but has no IP address', 'No DHCP server answered on its eth0 (nx-lan), and no free fixed address could be taken. Connect nx-lan to a network with DHCP, give eth0 a fixed address in the nx-jump configuration (docs/cml.md), or start cml-xray with --jump <user@host>. Reading starts once it has an address.'],
    revived: ['🔁 The jump host (nx-jump) could not be reached, so cml-xray restarted it', 'No router could be read for 3 minutes. The routers keep running; they are read again once nx-jump is up (about 1 minute). At most once an hour.'] },
  ja: { putting: ['🔑 中継ノード (nx-jump) にあなたの公開鍵を入れて、作り直しています…', '30 秒ほど。ルータは動いたままです。nx-jump が立ち上がったら状態の取得を始めます。'],
    nokey: ['🔑 中継ノード (nx-jump) にまだ鍵がありません', '設定が <your public key> のままです。NX_JUMP_KEY=<秘密鍵のファイル> (隣に .pub) を設定して cml-xray を起動し直すか、CML で nx-jump に公開鍵を貼ってください。'],
    nopub: ['🔑 中継ノード (nx-jump) にまだ鍵がありません', 'NX_JUMP_KEY の隣に .pub がありません。置いて cml-xray を起動し直すか、CML で nx-jump に公開鍵を貼ってください。'],
    badpub: ['🔑 中継ノード (nx-jump) にまだ鍵がありません', 'NX_JUMP_KEY の隣の .pub が公開鍵の 1 行ではありません。nx-jump はそのままにしました。'],
    stopped: ['🔑 中継ノード (nx-jump) に鍵を入れました', 'nx-jump は止まっています。CML で起動すると、立ち上がった後にルータの状態を取得します。'],
    error: ['🔑 中継ノード (nx-jump) に鍵を入れられませんでした', 'CML で nx-jump に公開鍵を貼ってください。理由: '],
    static: ['🌐 DHCP の応答が無いので、中継ノード (nx-jump) に空いている固定の IP アドレスを付けています', 'CML と同じネットワークから、使われていないことを先に確かめて付けます (nx-jump の中だけ)。1 分ほど。ルータは動いたままです。'],
    noaddr: ['🌐 中継ノード (nx-jump) は起動していますが、IP アドレスがありません', 'eth0 (nx-lan) で DHCP サーバが応答せず、空いている固定の IP アドレスも付けられませんでした。nx-lan を DHCP のあるネットワークにつなぐか、nx-jump の設定で eth0 に固定の IP アドレスを書く (docs/ja/cml.md) か、cml-xray を --jump <ユーザ@ホスト> で起動してください。アドレスが付いたら状態の取得を始めます。'],
    revived: ['🔁 中継ノード (nx-jump) に届かないので、cml-xray が再起動しました', '3 分間どのルータの状態も取得できませんでした。ルータは動いたままです。nx-jump が立ち上がったら (1 分ほど) また取得します。再起動は 1 時間に 1 回までです。'] }
};
var JUMP_JS = '<script>(function(){var W=' + JSON.stringify(JUMP_WORDS).replace(/</g, '\\u003c') + ',box=null;' +
  'var L=function(){try{return (localStorage.getItem("nx-lang")||"en")==="ja"?"ja":"en";}catch(e){return "en";}};' +
  'var el=function(){if(box)return box;var fr=document.querySelector(".ov-frame");if(!fr)return null;if(getComputedStyle(fr).position==="static")fr.style.position="relative";' +
  'box=document.createElement("div");box.id="nx-cml-jump";box.style.cssText="position:absolute;left:0;right:0;bottom:0;top:46px;display:none;align-items:center;justify-content:flex-start;padding-top:26px;flex-direction:column;background:rgba(15,19,24,.12);pointer-events:none;z-index:6;text-align:center";' +
  'box.innerHTML="<div style=\\"font:700 24px sans-serif;color:#fff;background:rgba(15,19,24,.88);border-radius:12px 12px 0 0;padding:10px 28px 4px;max-width:88%\\"></div><div style=\\"font:14px sans-serif;color:#eceff1;background:rgba(15,19,24,.88);border-radius:0 0 12px 12px;padding:2px 28px 12px;max-width:88%\\"></div>";fr.appendChild(box);return box;};' +
  'var show=function(){var j=window.XRAY_CML&&window.XRAY_CML.jump,b=el();if(!b)return;if(!j||!W.en[j.state]){b.style.display="none";return;}' +
  'var w=W[L()][j.state];b.style.display="flex";b.children[0].textContent=w[0];b.children[1].textContent=w[1]+(j.state==="error"?String(j.msg||""):"");};' +
  'show();setInterval(show,500);})();</script>';
var SAMPLE_WORDS_JS ='<script>(function(){var t=setInterval(function(){var B=window.clabXray&&window.clabXray.SYNTHETIC_BADGE;if(!B)return;clearInterval(t);' +
  'var W=' + JSON.stringify(SAMPLE_BODY).replace(/</g, '\\u003c') + ';Object.keys(W).forEach(function(l){if(B[l])B[l].body=W[l];});' +
  'if(document.body.classList.contains("nx-synthetic")&&window.clabXray.markSynthetic)window.clabXray.markSynthetic(true);},100);})();</script>';
function renderPage(name, data, pos) {
  var html = fs.readFileSync(TEMPLATE, 'utf8'), miss = [];
  CML_WORDS.forEach(function (w) { if (html.indexOf(w[0]) < 0) miss.push(w[0]); html = html.split(w[0]).join(w[1]); });
  if (miss.length && !renderPage.warned) { renderPage.warned = true; console.error('!! page wording not found (the page changed?): ' + miss.join(' / ')); }
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var slot = '<script id="clab-data" type="application/json">{{ .Data }}</script>';
  if (html.indexOf(slot) < 0) throw new Error('the topology slot is missing in ' + TEMPLATE);
  html = html.split(slot).join('<script id="clab-data" type="application/json">' + JSON.stringify(data).replace(/</g, '\\u003c') + '</script>' +
    (pos ? '\n<script>window.XRAY_POS = ' + JSON.stringify(pos).replace(/</g, '\\u003c') + '; window.LIVE_POS = window.XRAY_POS;</script>' : ''));   /* nx_cml_xy */
  /* nx_cml_follow: when the places in xray-states.js change (moved in CML), put the nodes there (not while a node is being dragged) */
  html = html.replace('</body>', '<script>(function(){var last=JSON.stringify(window.XRAY_POS||null);setInterval(function(){var now=JSON.stringify(window.XRAY_POS||null);' +
    'if(now!==last&&window.XRAY_POS&&window.__nxApplyXrayPos&&!window.__nxDragging){last=now;try{window.__nxApplyXrayPos();}catch(e){}}},1000);})();</script></body>');
  html = html.replace('</body>', SAMPLE_WORDS_JS + '</body>');   /* nx_cml_ssh: the "Sample view" badge in CML words */
  if (renderPage.pauseBar) html = html.replace('</body>', pauseBar(renderPage.pauseVia) + '</body>');   /* nx_cml_share */
  html = html.replace('</body>', LOCK_JS + JUMP_JS + '</body>');   /* nx_cml_lock */   /* nx_cml_jumpkey */
  return html.split('{{ .Name }}').join(esc(name));
}
/* nx_cml_share: "Reading ... [Pause]" - top right; the state follows window.XRAY_CML from xray-states.js */
/* nx_cml_pause (2026-11-06): after a click the bar keeps what was asked for until xray-states.js says the same (it used to flip
   back for a moment); while paused, the graph gets a big "Paused" in its middle (the nodes stay clickable for DeepDive).
   Words for the SSH way (the default) and for --console. */
var PAUSE_WORDS = {
  ssh: { en: ['Reading the routers (SSH)', 'Reading paused'], ja: ['ルータを読んでいます (SSH)', '読むのを一時停止中'] },
  console: { en: ['Reading from the CML consoles', 'Reading from CML: paused'], ja: ['CML のコンソールから読んでいます', 'CML から読むのを一時停止中'] },
  btn: { en: ['Pause', 'Resume', 'Pausing…', 'Resuming…'], ja: ['一時停止', '再開', '止めています…', '再開しています…'] },
  big: { en: ['⏸ Paused', 'Nothing is read from the routers. Press Resume to read again.'], ja: ['⏸ 一時停止中', 'ルータを読んでいません。「再開」を押すと読み直します。'] }
};
function pauseBar(via) {
  var W = { bar: PAUSE_WORDS[via === 'console' ? 'console' : 'ssh'], btn: PAUSE_WORDS.btn, big: PAUSE_WORDS.big };
  return '<div id="nx-cml-bar" style="background:#0f1318;color:#cfd8dc;border:1px solid #37474f;border-radius:6px;padding:4px 8px;font:12px sans-serif">' +
  '<span id="nx-cml-txt"></span> <button id="nx-cml-btn" style="margin-left:6px"></button></div>' +
  '<script>(function(){var bar=document.getElementById("nx-cml-bar"),tb=document.querySelector(".topbar");if(tb)tb.insertBefore(bar,tb.firstChild);else bar.style.cssText+=";position:fixed;top:8px;right:8px;z-index:9998";' +   /* top right, just left of the language button (a fixed box covered it) */
  'var W=' + JSON.stringify(W).replace(/</g, '\\u003c') + ',want=null,wantAt=0;' +
  'var L=function(){try{return (localStorage.getItem("nx-lang")||"en")==="ja"?"ja":"en";}catch(e){return "en";}};' +
  'var big=null;var bigEl=function(){if(big)return big;var fr=document.querySelector(".ov-frame");if(!fr)return null;if(getComputedStyle(fr).position==="static")fr.style.position="relative";' +
  'big=document.createElement("div");big.id="nx-cml-paused";big.style.cssText="position:absolute;left:0;right:0;bottom:0;top:46px;display:none;align-items:center;justify-content:flex-start;padding-top:26px;flex-direction:column;background:rgba(15,19,24,.12);pointer-events:none;z-index:5;text-align:center";' +
  'big.innerHTML="<div style=\\"font:700 34px sans-serif;color:#fff;background:rgba(15,19,24,.88);border-radius:12px 12px 0 0;padding:10px 28px 4px\\"></div><div style=\\"font:14px sans-serif;color:#eceff1;background:rgba(15,19,24,.88);border-radius:0 0 12px 12px;padding:2px 28px 12px\\"></div>";fr.appendChild(big);return big;};' +
  'var show=function(){var real=!!(window.XRAY_CML&&window.XRAY_CML.paused);if(want!==null&&(real===want||Date.now()-wantAt>15000))want=null;' +
  'var p=want!==null?want:real,l=L();document.getElementById("nx-cml-txt").textContent=W.bar[l][p?1:0];' +
  'document.getElementById("nx-cml-btn").textContent=want!==null?W.btn[l][want?2:3]:W.btn[l][p?1:0];' +
  'var b=bigEl();if(b){b.style.display=p?"flex":"none";b.children[0].textContent=W.big[l][0];b.children[1].textContent=W.big[l][1];}};' +
  'document.getElementById("nx-cml-btn").onclick=function(){var p=want!==null?want:!!(window.XRAY_CML&&window.XRAY_CML.paused);want=!p;wantAt=Date.now();show();' +
  'fetch(p?"/api/resume":"/api/pause",{method:"POST",headers:{"X-NX-CML":"1"}}).catch(function(){want=null;show();});};' +
  'show();setInterval(show,500);})();</script>';
}
var MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.eot': 'application/vnd.ms-fontobject', '.webm': 'video/webm' };
/* nx_cml_jumpkey (2026-11-06, tried on CML 2.10): a lab made from the README (or the RouteCrushLab lab files) has
   '<your public key>' in nx-jump's configuration until you paste yours. When NX_JUMP_KEY is set and its .pub is next to it,
   cml-xray puts that one line in for you - only while the placeholder is still there (a key you put in yourself is never touched).
   CML takes a new configuration only from a wiped node (BOOTED / STOPPED -> HTTP 400), so a started nx-jump is stopped, wiped,
   given the key and started again: about 30 s, the routers keep running. The .pub must be one public key line (it goes into a
   shell line in single quotes). */
var PUBKEY_RE = /^(ssh-ed25519|ssh-rsa|ecdsa-sha2-nistp(256|384|521)|sk-ssh-ed25519@openssh\.com|sk-ecdsa-sha2-nistp256@openssh\.com) [A-Za-z0-9+\/]+={0,3}( [^'"`$\\\r\n]{0,200})?$/;
function fillJumpKey(api, lab, jumpId, keyFile, o) {
  o = o || {};
  var step = o.onStep || function () {};   // nx_cml_jumpkey: what the page says meanwhile (putting / nokey / nopub / badpub / stopped / error)
  var wait = o.pollMs == null ? 2000 : o.pollMs, PH = '<your public key>', PHS = [PH, '<あなたの公開鍵>'], log = o.log || console.log, warn = o.warn || console.error;
  var base = '/labs/' + encodeURIComponent(lab.id) + '/nodes/' + encodeURIComponent(jumpId);
  var cfgText = function (n) { var c = n && n.configuration; return Array.isArray(c) ? c.map(function (x) { return x && x.content || ''; }).join('\n') : String(c || ''); };
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var until = function (want, tries) {
    return api.get(base).then(function (n) { if (want.indexOf(n.state) >= 0) return n; if (tries <= 0) throw new Error('nx-jump did not reach ' + want.join(' / ') + ' (it is ' + n.state + ')'); return sleep(wait).then(function () { return until(want, tries - 1); }); });
  };
  return api.get(base).then(function (n) {
    var ph = PHS.filter(function (p) { return cfgText(n).indexOf(p) >= 0; })[0];   // the README's script says one or the other (EN / JA)
    if (!ph) return 'has a key';
    if (!keyFile) { warn('!! nx-jump still has ' + PH + ' in its configuration: put your public key there (README "CML2"), or set NX_JUMP_KEY=<private key file> with its .pub next to it and cml-xray puts it in'); step('nokey'); return 'no key file'; }
    var pub; try { pub = fs.readFileSync(keyFile + '.pub', 'utf8').trim(); } catch (e) { warn('!! nx-jump still has ' + PH + ', and there is no ' + keyFile + '.pub to put in - paste your public key into nx-jump\'s configuration'); step('nopub'); return 'no .pub'; }
    if (!PUBKEY_RE.test(pub)) { warn('!! ' + keyFile + '.pub is not one public key line - nx-jump left as it is'); step('badpub'); return 'bad .pub'; }
    var c = n.configuration, body = { configuration: Array.isArray(c) ? c.map(function (x) { return Object.assign({}, x, { content: String(x && x.content || '').split(ph).join(pub) }); }) : String(c || '').split(ph).join(pub) };
    if (n.state === 'DEFINED_ON_CORE') return api.patch(base, body).then(function () { log('nx-jump: put your public key (' + keyFile + '.pub) into its configuration'); return 'put'; });
    var was = n.state;
    log('nx-jump: it still has ' + PH + ' - putting your public key (' + keyFile + '.pub) in and restarting nx-jump only (about 30 s; the routers keep running)');
    step('putting');
    return (was === 'STOPPED' ? Promise.resolve() : api.put(base + '/state/stop')).then(function () { return until(['STOPPED', 'DEFINED_ON_CORE'], 30); })
      .then(function () { return api.put(base + '/wipe_disks'); }).then(function () { return until(['DEFINED_ON_CORE'], 30); })
      .then(function () { return api.patch(base, body); })
      .then(function () { return was === 'STOPPED' ? null : api.put(base + '/state/start'); })
      .then(function () { log('nx-jump: key in' + (was === 'STOPPED' ? ' (it stays stopped as it was)' : ', started again')); if (was === 'STOPPED') step('stopped'); return 'restarted'; },
        function (e) {   // stopped by cml-xray and then something failed: start it again so the lab is as it was (without your key)
          return (was === 'STOPPED' ? Promise.resolve() : api.put(base + '/state/start').then(function () { log('nx-jump: started again as it was (without your key)'); }, function () {}))
            .then(function () { throw e; });
        });
  }).catch(function (e) { warn('!! nx-jump: could not put your key in (' + e.message + ') - paste it into nx-jump\'s configuration by hand'); step('error', e.message); return 'error'; });
}
/* nx_cml_problem (2026-11-06): the lab's problem.json, as next to a containerlab topology: the page shows its band (title, text,
   the RouteCrushLab button) from /static/problem.json, and focus + check go into xray-states.js (window.XRAY_PROBLEM) for
   "✓ Solved". --problem <file>, else "<lab title>.problem.json" in the current folder. None = the page as before. */
function loadProblem(file, title) {
  var auto = !file, f = file || path.resolve(String(title).replace(/[\\/:*?"<>|]/g, '_') + '.problem.json');
  if (auto && !fs.existsSync(f)) return null;
  var text, pj;
  try { text = fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''); pj = JSON.parse(text); } catch (e) { console.error('!! --problem ' + f + ': ' + e.message + ' - no problem band'); return null; }
  if (!pj || typeof pj !== 'object' || Array.isArray(pj)) { console.error('!! --problem ' + f + ': not a problem.json object - no problem band'); return null; }
  var xp = null;
  if (pj.focus) (xp = xp || {}).focus = pj.focus;
  if (pj.check) { (xp = xp || {}).check = pj.check; if (pj.format) xp.format = pj.format; }
  return { file: f, text: text, xp: xp, check: !!pj.check };
}
/* nx_cml_serve (2026-11-06): the page server answers only for this machine's names / addresses (a page from another site that
   points its own name at 127.0.0.1 gets 403) and serves only the files the page loads - never other files in the tool's folder. */
function hostAllowed(host, port) {
  var h = String(host || '').toLowerCase(), m = /^(\[[0-9a-f:.]+\]|[^:]+)(?::(\d+))?$/.exec(h);
  if (!m || (m[2] && +m[2] !== +port)) return false;
  return m[1] === 'localhost' || /^\d{1,3}(\.\d{1,3}){3}$/.test(m[1]) || /^\[[0-9a-f:.]+\]$/.test(m[1]);   // a name other than localhost = no
}
var STATIC_OK = /^(?:[A-Za-z0-9_-]+(?:[.-][A-Za-z0-9_]+)*\.js|skin\.html|css\/[A-Za-z0-9_-]+\.css|fonts\/[A-Za-z0-9_-]+\.(?:woff2?|ttf|eot|svg)|js\/next\.js)$/;
function staticAllowed(rel) { return STATIC_OK.test(String(rel).split(path.sep).join('/')); }
function serve(getView) {
  var outDir = path.resolve(opt.out);
  var srv = http.createServer(function (q, r) {
    var send = function (code, type, body) { r.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }); r.end(body); };
    if (!hostAllowed(q.headers.host, opt.port)) return send(403, 'text/plain', 'open the page by this machine\'s address (localhost / an IP address)');   /* nx_cml_serve */
    var u; try { u = decodeURIComponent(String(q.url || '/').split('?')[0]); } catch (e) { return send(400, 'text/plain', 'bad address'); }   // a malformed %-escape must not end the program
    if (q.method === 'POST' && (u === '/api/pause' || u === '/api/resume') && serve.control) {   /* nx_cml_share: the [Pause] button (local page only) */
      if (q.headers['x-nx-cml'] !== '1') return send(403, 'text/plain', 'from the page only');   /* nx_cml_serve: a page from another site cannot add this header without asking first (CORS) */
      serve.control(u === '/api/pause'); return send(200, 'application/json', JSON.stringify({ paused: u === '/api/pause' }));
    }
    if (q.method !== 'GET' && q.method !== 'HEAD') return send(405, 'text/plain', 'read only');
    if (u === '/' || u === '/index.html') {
      var v = getView();
      if (!v) return send(503, 'text/plain; charset=utf-8', 'reading the CML lab - reload in a few seconds');
      try { return send(200, MIME['.html'], renderPage(v.name, v.data, v.pos)); } catch (e) { return send(500, 'text/plain; charset=utf-8', e.message); }
    }
    var m = /^\/static\/(.+)$/.exec(u);
    if (!m) return send(404, 'text/plain', 'not found');
    var rel = path.normalize(m[1]);
    if (rel.split(path.sep).indexOf('..') >= 0 || path.isAbsolute(rel)) return send(404, 'text/plain', 'not found');
    if (rel === 'problem.json') return serve.problem ? send(200, 'application/json; charset=utf-8', serve.problem) : send(404, 'text/plain', 'not found');   /* nx_cml_problem */
    if (rel !== 'xray-states.js' && !staticAllowed(rel)) return send(404, 'text/plain', 'not found');   /* nx_cml_serve: the page's own files only */
    var f = rel === 'xray-states.js' ? path.join(outDir, rel) : path.join(HERE, rel);   // states from --out, the rest from the tool's folder
    fs.readFile(f, function (err, buf) {
      if (err) return send(404, 'text/plain', 'not found');
      send(200, MIME[path.extname(f).toLowerCase()] || 'application/octet-stream', buf);
    });
  });
  srv.on('error', function (e) {
    console.error('!! cannot listen on ' + opt.listen + ':' + opt.port + ' - ' + e.message);
    if (e.code === 'EADDRINUSE') console.error('   another cml-xray (or another program) uses port ' + opt.port + ': stop it (Ctrl+C in its window), or use another port: --port ' + (opt.port + 1));   /* nx_cml_port */
    process.exit(1);
  });
  srv.listen(opt.port, opt.listen, function () {
    var shownHost = opt.listen === '0.0.0.0' ? '<this-pc-address>' : opt.listen;
    console.log('==> open http://' + shownHost + ':' + opt.port + '/');
  });
  return srv;   // nx_cml_serve: the self-test closes it
}

// ---- router state over the CML console server (G2) -----------------------------------------------------------------
/* One SSH session per IOS node to the CML console server (CML_HOST:22, the CML user), kept open:
   `open /<lab title>/<node label>/0` -> enable -> terminal length 0 / width 0 -> the IOS reader's show commands.
   Each command waits for the prompt to come back (no fixed sleeps). The texts go through the same reader as an IOL node in
   containerlab (clab-iosxe-collect.js: splitByPrompt drops and counts syslog lines, run() builds the state), so the page
   gets the same state. The password reaches ssh through a short-lived askpass helper (never on a command line). */
var cp = require('child_process'), os = require('os');
var IOS = null;
function iosReader() { return IOS || (IOS = require(path.join(HERE, 'clab-iosxe-collect.js'))); }
function makeAskpass(varName) {
  var dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cml-xray-'));
  var f;
  if (process.platform === 'win32') {   // a .cmd that asks node to print the variable (no cmd.exe quoting of the password)
    f = path.join(dir, 'askpass.cmd');
    fs.writeFileSync(f, '@"' + process.execPath + '" -e "process.stdout.write(process.env.' + varName + '+String.fromCharCode(10))"\r\n');
  } else {
    f = path.join(dir, 'askpass.sh');
    fs.writeFileSync(f, '#!/bin/sh\nprintf "%s\\n" "$' + varName + '"\n', { mode: 0o700 });
  }
  return { file: f, cleanup: function () { try { fs.unlinkSync(f); } catch (e) {} try { fs.rmdirSync(dir); } catch (e) {} } };
}
/* nx_outside on each state of a round: a fresh object each round, so the kept last state is not changed and a feature
   taken out of the configuration leaves no old notice */
function applyOutside(states, cfgs) {
  Object.keys(states).forEach(function (n) {
    if (!states[n]) return;
    var o = outsideFeatures((cfgs || {})[n]); states[n] = Object.assign({}, states[n]);
    if (o.length) states[n].nx_outside = o; else delete states[n].nx_outside;
  });
  return states;
}
function Console(node, cfg) { this.node = node; this.cfg = cfg; this.buf = ''; this.host = null; this.alive = false; this.child = null; this.own = false; this.lastForeign = 0; }
/* nx_cml_share: a chunk made only of router log lines ("%OSPF-5-ADJCHG: ...", time stamps, blank) is not a person */
var SYSLOG_LINE = /^\s*(?:\*?[A-Za-z]{3}\s+\d+\s+[\d:.]+:?\s*)?%[A-Z0-9_]+-\d-[A-Z0-9_]+:/;
function foreignChunk(text) { return String(text).split('\n').some(function (l) { return l.trim() && !SYSLOG_LINE.test(l); }); }
/* the line can be read when it has been quiet and ends with the bare prompt - '' = yes, else why not */
Console.prototype.whyNot = function (quietMs, now) {
  if (!this.host) return 'no prompt';
  if ((now || Date.now()) - this.lastForeign < quietMs) return 'in use';
  var tail = this.buf.slice(this.buf.lastIndexOf('\n') + 1);
  var h = this.host.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');   /* nx_cml_share2: say what is going on */
  if (new RegExp('^' + h + '#\\s*$').test(tail)) return '';
  if (new RegExp('^' + h + '\\(config[^)]*\\)#').test(tail)) return 'config mode';
  if (/--More--/.test(tail)) return 'paged output';
  if (new RegExp('^' + h + '>\\s*$').test(tail)) return 'not in enable mode';
  return 'someone is typing';
};
Console.prototype.start = function () {
  var self = this, c = this.cfg;
  this.buf = ''; this.host = null;
  this.child = cp.spawn('ssh', ['-tt', '-p', '22', '-o', 'StrictHostKeyChecking=accept-new',   /* the console server key: remembered the first time, checked after (--insecure is for TLS only) */
    '-o', 'PreferredAuthentications=keyboard-interactive,password', '-o', 'PubkeyAuthentication=no', '-o', 'ServerAliveInterval=15',
    '-o', 'ConnectTimeout=15', '-o', 'LogLevel=ERROR'].concat([c.user + '@' + c.host]), { env: Object.assign({}, process.env, { SSH_ASKPASS: c.askpass, SSH_ASKPASS_REQUIRE: 'force', DISPLAY: process.env.DISPLAY || ':0' }), stdio: ['pipe', 'pipe', 'pipe'],
    detached: process.platform === 'win32', windowsHide: true });   /* nx_cml_stop: on Windows its own hidden console - an ssh -tt must not take over ours (Ctrl+C) */
  this.alive = true; this.err = '';
  this.child.stdout.on('data', function (d) {
    var t = d.toString().replace(/\r/g, '').replace(/\x1b\[[0-9;?]*[A-Za-z]/g, '');
    if (!self.own && foreignChunk(t)) self.lastForeign = Date.now();   /* nx_cml_share: someone else on the line */
    self.buf += t; if (self.buf.length > 16000000) self.buf = self.buf.slice(-8000000);   // a last guard only: Console.cmd keeps it short
  });
  this.child.stderr.on('data', function (d) { self.err = (self.err + d.toString()).slice(-400); });
  this.child.on('exit', function () { self.alive = false; self.host = null; });
  this.child.on('error', function (e) { self.alive = false; self.err = e.message; });
  [this.child.stdin, this.child.stdout, this.child.stderr].forEach(function (p) { if (p) p.on('error', function () {}); });   /* nx_cml_stopped */
};
Console.prototype.send = function (line) { try { var w = this.child && this.child.stdin; if (w && w.writable) w.write(line + '\r'); } catch (e) {} };   /* nx_cml_stopped: not to an ended line */
Console.prototype.waitFor = function (re, from, ms) {
  var self = this, t0 = Date.now();
  return new Promise(function (res) {
    (function poll() {
      var m = re.exec(self.buf.slice(from));
      if (m) return res(m);
      if (!self.alive || Date.now() - t0 > ms) return res(null);
      setTimeout(poll, 100);
    })();
  });
};
Console.prototype.login = function (labTitle, wakeMax) {
  var self = this, c = this.cfg, at;
  var PROMPT = /\n([A-Za-z0-9._-]+)([>#])\s*$/;
  this.start(); this.own = true;   /* nx_cml_share: what arrives while logging in is the tool's own */
  // the console server greets with its own prompt ("consoles>"); then open the node's first console line
  return this.waitFor(/>\s*$/, 0, 20000).then(function (m) {
    if (!m) throw new Error('no answer from the CML console server' + (self.err ? ' (' + self.err.trim().split('\n').pop() + ')' : ''));
    at = self.buf.length; self.send('open /' + labTitle + '/' + self.node + '/0');
    return new Promise(function (r) { setTimeout(r, 1500); });
  }).then(function () {
    // wake the line: a booted router prints its prompt; "Press RETURN" or a line left at "Password:" needs more than one
    var tries = 0;
    return (function wake() { self.send(''); tries++; return self.waitFor(PROMPT, at, 8000).then(function (m) {
      if (!m && /\([a-z-]*config[^)]*\)#\s*$/i.test(self.buf.slice(at))) { var be = new Error('config mode'); be.busy = true; throw be; }   /* nx_cml_share2: someone is configuring - stop, send nothing more */
      return (m || tries >= (wakeMax || 4)) ? m : wake(); }); })();   /* nx_console_idle: an idle line gets one return only */
  }).then(function (m) {
    if (!m) throw new Error('no IOS prompt on the console (is the node started and booted?)');
    if (/^consoles$/.test(m[1])) throw new Error('the console server did not open /' + labTitle + '/' + self.node + '/0');
    self.host = m[1];
    if (m[2] === '#') return;
    at = self.buf.length; self.send('enable');
    return self.waitFor(/(Password:\s*$)|(\n[A-Za-z0-9._-]+#\s*$)/, at, 10000).then(function (e) {
      if (!e) throw new Error('enable did not answer');
      if (e[2]) return;
      if (!c.enablePassword) {   // leave the line as it was (back at '>'), and do not ask again: it cannot work without the password
        self.send('');
        var fe = new Error('enable asks for a password: pass --enable-env <VARIABLE> (the variable holds it) - not read until then'); fe.fatal = true; throw fe;
      }
      var at2 = self.buf.length; self.send(c.enablePassword);
      return self.waitFor(new RegExp('\\n' + self.host + '#\\s*$'), at2, 10000).then(function (ok) { if (!ok) throw new Error('enable password not accepted'); });
    });
  }).then(function () { return self.cmd('terminal length 0'); }).then(function () { return self.cmd('terminal width 0'); })
    .then(function () { self.own = false; }, function (e) { self.own = false; throw e; });
};
Console.prototype.cmd = function (command) {
  if (this.buf.length > 100000) this.buf = this.buf.slice(-4000);   // what came before this command is not needed (a long run kept growing it)
  var self = this, at = this.buf.length, was = this.own;
  this.own = true; this.send(command);
  return this.waitFor(new RegExp('\\n' + this.host + '#\\s*$'), at, this.cmdWaitMs || 30000).then(function (m) {
    self.own = was;
    if (!m) { self.host = null; throw new Error('no prompt after "' + command + '"'); }   // exec-timeout / someone else on the line -> log in again next round
    return self.buf.slice(at, at + m.index + m[0].length);
  });
};
Console.prototype.stop = function () { try { this.send('~.'); } catch (e) {} try { if (this.child) this.child.kill(); } catch (e) {} this.alive = false; this.host = null; };   /* nx_cml_stop */

// ---- router state over SSH on the management network (the default) ---------------------------------------------------
/* nx_cml_ssh: one short SSH session per router per round, through the jump host (ProxyCommand ssh -W), as clab-iosxe-collect.js
   reads an IOL node in containerlab: terminal length 0 / width 0 + the reader's show commands + exit. `terminal length` is the
   setting of that SSH line only (a vty): nothing to put back, and the console is never touched. The routers' host keys change
   with every wipe of the lab, so they are not remembered (it is a lab, reached through your own jump host). */
/* a path for ssh's own options and ProxyCommand: forward slashes (ssh reads a backslash as an escape) - Windows OpenSSH and Git's ssh both take C:/... */
function sshPath(p) { return String(p).replace(/\\/g, '/'); }
var SAFE_ADDR = /^(?:[A-Za-z0-9][A-Za-z0-9_.-]{0,252}|[0-9A-Fa-f:.]+)$/;   // a host name or an address, nothing ssh could read as an option
/* the askpass helper answers the router's password prompt (NX_IOS_PASSWORD); the jump host is reached with a key only (the hop to it
   runs with BatchMode, so it never asks). The helper holds no password (it is in its environment). */
function sshAskpass() {
  var dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cml-xray-'));
  var js = path.join(dir, 'askpass.js'), f;
  fs.writeFileSync(js, "process.stdout.write(String(process.env.NX_IOS_PASSWORD) + '\\n');\n", { mode: 0o600 });
  if (process.platform === 'win32') { f = path.join(dir, 'askpass.cmd'); fs.writeFileSync(f, '@"' + process.execPath + '" "' + js + '"\r\n'); }   // the helper takes no arguments (as makeAskpass)
  else { f = path.join(dir, 'askpass.sh'); fs.writeFileSync(f, '#!/bin/sh\nexec "' + process.execPath + '" "' + js + '" "$@"\n', { mode: 0o700 }); }
  /* the host keys of this run go to a file of its own, removed with the helper (not /dev/null or NUL: one of them is a plain file
     to the other ssh on Windows) */
  var known = path.join(dir, 'known_hosts');
  return { file: f, known: known, cleanup: function () {   // everything in the folder: the helper and the per-session host-key files
    try { fs.readdirSync(dir).forEach(function (x) { try { fs.unlinkSync(path.join(dir, x)); } catch (e) {} }); } catch (e) {}
    try { fs.rmdirSync(dir); } catch (e) {} } };
}
function sshOpts(known, q) { return ['-o', 'StrictHostKeyChecking=no', '-o', 'UserKnownHostsFile=' + (q ? '"' + sshPath(known) + '"' : sshPath(known)), '-o', 'LogLevel=ERROR', '-o', 'ConnectTimeout=15',
  '-o', 'ServerAliveInterval=5', '-o', 'ServerAliveCountMax=2']; }   // a router (or the jump host) that is stopped: ssh ends in about 10 s instead of waiting
function sshArgs(ip, jump, s) {
  /* the hop to the jump host: a key only (BatchMode = no password prompt, no askpass) */
  var known = s.known || (process.platform === 'win32' ? 'NUL' : '/dev/null');
  var proxy = ['ssh'].concat(sshOpts(known, true), ['-o', 'BatchMode=yes', '-o', 'PasswordAuthentication=no', '-o', 'KbdInteractiveAuthentication=no'],
    jump.key ? ['-o', 'IdentitiesOnly=yes', '-i', '"' + sshPath(jump.key) + '"'] : [], ['-W', '%h:%p', jump.user + '@' + jump.host]).join(' ');
  return ['-tt'].concat(sshOpts(known, false), ['-o', 'PreferredAuthentications=keyboard-interactive,password', '-o', 'PubkeyAuthentication=no',
    '-o', 'KexAlgorithms=+diffie-hellman-group14-sha1', '-o', 'HostKeyAlgorithms=+ssh-rsa', '-o', 'Ciphers=+aes128-cbc,aes256-cbc',
    '-o', 'ProxyCommand=' + proxy, s.user + '@' + ip]);
}
/* where to read each router: plan(n) -> Promise { ip } or { why } (not read); jumpHost() -> Promise { user, host, pass } or null.
   Addresses: --mgmt by hand, else the router's management port (the one on the nx-jump switch) in its configuration in the lab
   (the topology has it; else GET .../nodes/<id>/config - read only). The jump host: --jump, else the last "NX-JUMP ip=<address>"
   line in the nx-jump console log (read again every 30 s while it is not known, and every 5 min after). Bad arguments -> null. */
function sshPlanner(api, lab, view, opt) {
  var rUser = process.env.NX_IOS_USER || 'admin', rPass = process.env.NX_IOS_PASSWORD || 'admin';
  var jUser = process.env.NX_JUMP_USER || 'nx', jKey = process.env.NX_JUMP_KEY || '';
  if (jKey && (/["\r\n]/.test(jKey) || !fs.existsSync(jKey))) { console.error('!! NX_JUMP_KEY: no such key file ' + JSON.stringify(jKey)); return null; }
  if (!SAFE_NAME.test(rUser) || !SAFE_NAME.test(jUser)) { console.error('!! NX_IOS_USER / NX_JUMP_USER: a plain user name'); return null; }
  var byHand = {}, fixedJump = null;
  if (opt.mgmt) {
    var bad = String(opt.mgmt).split(',').filter(function (p) {
      var m = /^([^=\s]+)=([^=\s]+)$/.exec(p.trim()); if (!m || !SAFE_ADDR.test(m[2])) return true; byHand[m[1]] = m[2]; return false;
    });
    if (bad.length) { console.error('!! --mgmt r1=<address>,r2=<address>: ' + bad.join(', ')); return null; }
  }
  if (opt.jump) {
    var jm = /^(?:([^@\s]+)@)?([^@\s]+)$/.exec(opt.jump);
    if (!jm || !SAFE_ADDR.test(jm[2]) || (jm[1] && !SAFE_NAME.test(jm[1]))) { console.error('!! --jump <user@host>: ' + JSON.stringify(opt.jump)); return null; }
    fixedJump = { user: jm[1] || jUser, host: jm[2], key: jKey };
  }
  var cfgCache = {}, jump = null, jumpAt = 0, jumpP = null, noAddr = false;
  function cfgOf(n) {
    var v = view(); if (v.cfgs && v.cfgs[n] != null) return Promise.resolve(v.cfgs[n]);
    if (cfgCache[n] != null) return Promise.resolve(cfgCache[n]);
    var id = v.ids && v.ids[n]; if (!id) return Promise.resolve('');
    return api.get('/labs/' + encodeURIComponent(lab.id) + '/nodes/' + encodeURIComponent(id) + '/config').then(function (c) { return (cfgCache[n] = configText(c)); }, function () { return ''; });
  }
  return {
    user: rUser, pass: rPass, kids: new Set(),
    plan: function (n) {
      if (byHand[n]) return Promise.resolve({ ip: byHand[n] });
      var v = view(), port = v.mgmt && v.mgmt.ifs[n];
      if (!fixedJump && !(v.mgmt && v.mgmt.jump)) return Promise.resolve({ why: 'the lab has no management network (no nx-jump node; or pass --jump and --mgmt) - README "CML2", or --console' });
      if (!port && !fixedJump) return Promise.resolve({ why: 'no port of it is on the management switch (the nx-jump one)' });
      return cfgOf(n).then(function (c) {
        var ip = port ? mgmtAddress(c, port) : mgmtVrfAddress(c);
        if (!ip) return { why: port ? 'its management port ' + port + ' has no "ip address" in its configuration' : 'no management address (pass --mgmt ' + n + '=<address>)' };
        return SAFE_ADDR.test(ip) ? { ip: ip } : { why: 'its management address is not a plain address' };
      });
    },
    jumpHost: function () {
      if (fixedJump) return Promise.resolve(fixedJump);
      var v = view(), id = v.mgmt && v.mgmt.jumpId;
      if (!id) return Promise.resolve(null);
      if (Date.now() - jumpAt < (jump ? 300000 : 30000)) return jumpP || Promise.resolve(jump);   // the routers of one round share one look
      jumpAt = Date.now();
      return (jumpP = api.get('/labs/' + encodeURIComponent(lab.id) + '/nodes/' + encodeURIComponent(id) + '/consoles/0/log?lines=500').then(function (log) {
        var all = String(log || '').match(/NX-JUMP ip=[^\r\n]*/g), line = all && all[all.length - 1], last = line && /^NX-JUMP ip=(\S*)/.exec(line)[1];   /* nx_jump_noaddr: the newest line wins */
        var fixed = !!line && /\(static/.test(line);   /* nx_jump_static: an address nx-jump took itself (no DHCP answer) */
        if (!all) noAddr = false;   // no NX-JUMP line yet (just started again): still booting, not "no address"
        if (all && (!last || /^none$/i.test(last))) { if (jump) console.log('jump host nx-jump: it has no IP address on eth0 now (no DHCP answer)'); jump = null; noAddr = true; }
        else if (last && SAFE_ADDR.test(last)) {
          noAddr = false;
          if (jump && jump.host !== last) console.log('jump host nx-jump moved: ' + jump.host + ' -> ' + last + ' (its address on the LAN changed; reading through the new one)');   /* nx_cml_jump_moved */
          else if (!jump) console.log('jump host nx-jump: ' + last + (fixed ? ' (a fixed address it took itself - no DHCP answer on eth0)' : ''));
          jump = { user: jUser, host: last, key: jKey };
        }
        jumpP = null; return jump;
      }, function () { jumpP = null; return jump; }));
    },
    noAddr: function () { return !fixedJump && noAddr; },   /* nx_jump_noaddr: nx-jump said ip=none - it is up, DHCP did not answer */
    failed: function () { if (!fixedJump) jumpAt = 0; }   // an SSH failure: look at the jump host's address again next round (DHCP may have moved it)
  };
}
/* a router's address on a port that is in a management VRF (vrf forwarding MGMT / Mgmt-intf / management...), for --jump labs
   without the nx-jump switch */
function mgmtVrfAddress(cfg) {
  var lines = String(cfg || '').replace(/\r/g, '').split('\n'), cur = null, vrf = false, ip = '';
  for (var i = 0; i <= lines.length; i++) {
    var l = lines[i] == null ? 'end' : lines[i];
    if (/^\S/.test(l)) { if (cur && vrf && ip) return ip; cur = /^interface\s+(\S+)/i.test(l) ? l : null; vrf = false; ip = ''; continue; }
    if (!cur) continue;
    if (/^\s+(?:vrf forwarding|ip vrf forwarding)\s+(\S*mgmt\S*|\S*management\S*)\s*$/i.test(l)) vrf = true;
    var a = /^\s+ip address\s+(\d+\.\d+\.\d+\.\d+)\s+\d+\.\d+\.\d+\.\d+\s*$/i.exec(l); if (a) ip = a[1];
  }
  return '';
}
/* nx_cml_ssh: one SSH session per router, kept open (as the console sessions were) and logged in once. A new session every round
   would put three or four log lines on the router's console each round (IOS logs SSH2_SESSION / LOGIN_SUCCESS / SSH2_CLOSE by
   default - seen on CML 2.10 + IOL 17.18): with one session they appear once, when it starts. The commands are sent one by one,
   each waiting for the prompt (the Console code). A vty does not get the router's log lines (no terminal monitor). */
function SshLine(n, ip, jump, s) { this.node = n; this.ip = ip; this.jump = jump; this.s = s; this.buf = ''; this.host = null; this.alive = false; this.child = null; this.err = ''; this.own = true; this.cmdWaitMs = 15000; }   /* nx_cml_stopped: a show waits 15 s (the console line keeps 30 s) */
SshLine.prototype.waitFor = Console.prototype.waitFor;
SshLine.prototype.send = Console.prototype.send;
SshLine.prototype.cmd = Console.prototype.cmd;
/* Windows: not detached. A detached ssh.exe has no console, so the ProxyCommand ssh it starts gets a new, visible console
   window (one black window per router). With windowsHide and no detached, Node starts ssh with CREATE_NO_WINDOW = a
   console of its own without a window: the ProxyCommand hop shares it (no window either), and ours is not touched (Ctrl+C). */
var SSH_SPAWN = { stdio: ['pipe', 'pipe', 'pipe'], detached: false, windowsHide: true };
var KNOWN_SEQ = 0;
SshLine.prototype.start = function () {
  var self = this, s = this.s;
  this.buf = ''; this.host = null; this.err = ''; this.code = null;
  /* a fresh host-key file for every session: a router that was stopped and started again has a new key, and with a
     remembered old one OpenSSH turns password login off ("to avoid man-in-the-middle attacks") - the router then logs
     User '' failed and the line never comes back. The keys are not kept anyway (the lab makes new ones on every start). */
  var so = s;
  if (s.known) { if (this.knownFile) try { fs.unlinkSync(this.knownFile); } catch (e) {} this.knownFile = s.known + '.' + (++KNOWN_SEQ); so = Object.assign({}, s, { known: this.knownFile }); }
  var ch = this.child = cp.spawn('ssh', sshArgs(this.ip, this.jump, so), Object.assign({ env: Object.assign({}, process.env, { SSH_ASKPASS: s.askpass, SSH_ASKPASS_REQUIRE: 'force', DISPLAY: process.env.DISPLAY || ':0',
    NX_IOS_PASSWORD: s.pass }) }, SSH_SPAWN));
  this.alive = true; s.kids.add(ch);
  ch.stdout.on('data', function (d) { self.buf += d.toString().replace(/\r/g, '').replace(/\x1b\[[0-9;?]*[A-Za-z]/g, ''); if (self.buf.length > 16000000) self.buf = self.buf.slice(-8000000); });   // a last guard only: cmd keeps it short
  ch.stderr.on('data', function (d) { self.err = (self.err + d.toString()).slice(-600); });
  /* nx_cml_stopped: a stopped router ends the ssh; a write to it after that is an 'error' event, which without a handler
     ends the whole program (seen 11-06: r1 stopped in CML -> write after end -> the page on 8710 was gone) */
  [ch.stdin, ch.stdout, ch.stderr].forEach(function (p) { if (p) p.on('error', function () {}); });
  ch.on('exit', function (code) { s.kids.delete(ch); if (self.child !== ch) return; self.alive = false; self.host = null; self.code = code; });
  ch.on('error', function (e) { self.alive = false; self.err = e.message; self.noSsh = e.code === 'ENOENT'; s.kids.delete(ch); });
};
SshLine.prototype.login = function () {
  var self = this, s = this.s, where = s.user + '@' + this.ip + ' via ' + this.jump.host;
  this.start();
  return this.waitFor(/(?:^|\n)([A-Za-z0-9._-]+)([>#])\s*$/, 0, 20000).then(function (m) {
    var why = self.err.trim() ? ': ' + self.err.trim().split('\n').pop() : '';
    if (!m) {
      var quiet = !self.buf.trim(); self.stop();
      /* as clab-iosxe-collect.js (v1.1.5, nx_cli_msgs): these two are not "still booting" - say what to fix */
      if (self.noSsh) { var ne = new Error('ssh not found on this machine: install an OpenSSH client (the routers are read over SSH)'); ne.fatal = true; throw ne; }
      if (/Permission denied|Authentication failed/i.test(self.err)) throw new Error('SSH login was denied (' + where + why + '): ' +
        (/@[^ ]*' *\(publickey\)|Permission denied \(publickey\)/i.test(self.err) ? 'the jump host did not take your key - NX_JUMP_USER / NX_JUMP_KEY (on Windows the key file must be readable by you only)' : 'set NX_IOS_USER / NX_IOS_PASSWORD to the routers\' login (a lab that keeps its own login: that user and password, as its README says)'));
      /* nx_cml_stopped: the router does not answer at all (stopped in CML, paused, still booting) - not a login problem (seen 11-06 on IOL) */
      if (/timed out|stdio forwarding failed|Connection refused|No route to host|Connection closed by .* port|Connection reset/i.test(self.err))
        throw new Error('the router does not answer over SSH (' + where + why + ') - stopped, or still booting? It is read again when it answers');
      /* nx_cml_jump_gone: ssh may say nothing (or say why only after this) when the jump host itself is gone - ask the jump host
         before blaming the password */
      if (quiet) return tcpAnswers(self.jump.host, 22, 3000).then(function (up) {
        if (!up) throw new Error('the router does not answer over SSH (' + where + why + ') - the jump host ' + self.jump.host + ' does not answer either (nx-jump stopped, or it lost its address)');
        throw new Error('SSH did not log in to ' + where + why + ' - check NX_IOS_USER / NX_IOS_PASSWORD (the jump host: NX_JUMP_USER and its key - NX_JUMP_KEY or your ssh agent; ' +
          'on Windows the key file must be readable by you only), that the router has finished booting, and its "ip ssh" / "line vty" settings');   // a wrong password: ssh prints nothing at LogLevel ERROR
      });
      throw new Error('no IOS prompt over SSH from ' + where + why);
    }
    self.host = m[1];
    if (m[2] === '>') { self.stop(); var pe = new Error('the user ' + s.user + ' logs in at ">" - it needs privilege 15 (username ' + s.user + ' privilege 15 ...)'); pe.fatal = true; throw pe; }
  }).then(function () { return self.cmd('terminal length 0'); }).then(function () { return self.cmd('terminal width 0'); });   // this SSH line only: nothing to put back
};
SshLine.prototype.stop = function () {   /* nx_cml_stopped: safe to call twice, and on an ssh that has already ended */
  var ch = this.child;
  try { if (ch && ch.exitCode == null && ch.stdin && ch.stdin.writable) ch.stdin.end('exit\r'); } catch (e) {}
  try { if (ch && ch.exitCode == null) ch.kill(); } catch (e) {}
  this.alive = false; this.host = null;
};

function Collector(view, labTitle, cfg) {
  this.view = view; this.lab = labTitle; this.cfg = cfg; this.cons = {}; this.last = {}; this.lastAt = {}; this.fail = {}; this.fatal = {}; this.written = '';
}
Collector.prototype.nodes = function () { var v = this.view(); return Object.keys(v.defs).filter(function (n) { return IOS_DEFS.indexOf(v.defs[n]) >= 0; }); };
Collector.prototype.toRead = function () { var f = this.fatal; return this.nodes().filter(function (n) { return !f[n]; }); };
Collector.prototype.readNode = function (n) { return this.cfg.ssh ? this.readNodeSsh(n) : this.readNodeConsole(n); };   /* nx_cml_ssh */
Collector.prototype.readNodeSsh = function (n) {   /* nx_cml_ssh */
  var self = this, R = iosReader(), s = this.cfg.ssh, plan, raw = '';
  return s.plan(n).then(function (p) {
    plan = p;
    if (!plan.ip) { var e = new Error(plan.why); e.nomgmt = true; throw e; }
    return s.jumpHost();
  }).then(function (j) {
    if (!j && s.noAddr && s.noAddr()) {   /* nx_jump_noaddr */
      var busyStatic = s.onNoAddr ? s.onNoAddr() : false;   // nx_jump_static: true while nx-jump is given a fixed address and restarted
      if (!busyStatic && (!self.jumpNote || self.jumpNote.state !== 'noaddr')) self.setJumpNote('noaddr', '');
      var na = new Error(busyStatic ? 'the jump host nx-jump has no IP address (no DHCP answer) - giving it a free fixed address from the network CML is on (about 1 minute)'
        : 'the jump host nx-jump is up but has no IP address: no DHCP answer on its eth0 (nx-lan). Connect nx-lan to a network with DHCP, give eth0 a fixed address in the nx-jump configuration, or pass --jump <user@host>');
      na.nomgmt = true; throw na;
    }
    if (!j) { var w = new Error('the jump host has no address yet (no "NX-JUMP ip=" line on the nx-jump console - is it started?)'); w.nomgmt = true; throw w; }
    if (self.jumpNote && (self.jumpNote.state === 'noaddr' || self.jumpNote.state === 'static')) self.jumpNote = null;   // an address came: the note goes
    var line = self.cons[n];
    if (line && (line.ip !== plan.ip || line.jump.host !== j.host || line.jump.user !== j.user)) { line.stop(); line = null; }   // the address moved: a new session
    if (!line) line = self.cons[n] = new SshLine(n, plan.ip, j, s);
    return R.CMDS.reduce(function (acc, cmd) {
      // each piece starts right after the previous prompt: the first one needs the prompt in front, or the splitter cannot name it
      return acc.then(function () { if (self.paused) { var pz = new Error('paused'); pz.busy = true; throw pz; }   /* Pause: nothing more is sent, also in a round that has started */ if (!raw) raw = line.host + '#'; return line.cmd(cmd[1]).then(function (t) { raw += t; }); });
    }, (line.alive && line.host) ? Promise.resolve() : line.login()).catch(function (e) { line.stop(); s.failed(); throw e; });
  }).then(function () {
    var v = self.view(), adjStr = (v.adj[n] || []).map(function (a) { return a.iface + ':' + a.peer; }).join(',');
    return { texts: R.splitByPrompt(raw), adjStr: adjStr, mgmtIp: plan.ip };
  });
};
Collector.prototype.readNodeConsole = function (n) {
  var self = this, R = iosReader(), c = this.cons[n] || (this.cons[n] = new Console(n, this.cfg));
  var raw = '';
  /* nx_cml_share: read only a quiet line at the bare prompt; before (re)connecting, the CML console log must end with a prompt */
  var busy = function (why) { var e = new Error(why); e.busy = true; return Promise.reject(e); };
  var quietMs = (this.cfg.quietWait == null ? 60 : this.cfg.quietWait) * 1000;
  if (c.alive && c.host) { var why = c.whyNot(quietMs); if (why) return busy(why); }
  var idle = this.idleLog || (this.idleLog = {}), wakeOnce = false;
  var logOk = (c.alive && c.host) || !this.cfg.consoleLog ? Promise.resolve() : this.cfg.consoleLog(n).then(function (log) {
    /* nx_cml211_log: CML 2.11 puts a mark like "|0000152887|" at the head of each log line - taken off first */
    var lines = String(log || '').replace(/\r/g, '').split('\n').map(function (l) { return l.replace(/^\|\d+\|/, ''); }).filter(function (l) { return l.trim(); }), last = lines[lines.length - 1] || '';
    if (last && !(/^[A-Za-z0-9._-]+[>#]\s*$/.test(last) && last.indexOf('(config') < 0) && !/^Press RETURN/i.test(last) && !/^consoles?>/.test(last)) {
      /* nx_console_idle (2026-11-27): a log that does not end with a prompt but has not changed for --quiet-wait is a router
         nobody is on (booted, its last lines a boot notice): it is woken with ONE return - nothing else is sent before the
         prompt, nothing is configured. A log that changes is someone on the line: wait, as before. */
      var tail = lines.slice(-3).join('\n'), now = Date.now(), was = idle[n];
      if (!was || was.tail !== tail) { idle[n] = { tail: tail, since: now }; was = idle[n]; }
      if (now - was.since < quietMs) return busy('the console is in use (its log does not end with a prompt)');
      wakeOnce = true;
    } else delete idle[n];
  }, function () { /* the log could not be read: connect as before */ });
  var p = logOk.then(function () { return (c.alive && c.host) ? null : (c.alive ? Promise.resolve(c.stop()) : Promise.resolve()).then(function () { return c.login(self.lab, wakeOnce ? 1 : 0); }); });   /* nx_console_idle */
  return R.CMDS.reduce(function (acc, cmd) {
    // each piece starts right after the previous prompt: the first one needs the prompt in front, or the splitter cannot name it
    return acc.then(function () { if (self.paused) { var pz = new Error('paused'); pz.busy = true; throw pz; }   /* Pause: nothing more is sent, also in a round that has started */ if (!raw) raw = c.host + '#'; return c.cmd(cmd[1]).then(function (t) { raw += t; }); });
  }, p).then(function () {
    var texts = R.splitByPrompt(raw), v = self.view();
    var adjStr = (v.adj[n] || []).map(function (a) { return a.iface + ':' + a.peer; }).join(',');
    return { texts: texts, adjStr: adjStr };
  });
};
/* nx_cml_stopped: one router that does not answer must not hold the others - each read has a limit (SSH: 20 s), after which
   the router is drawn as not answering (grey, its last state marked old) and its line is opened again next round */
Collector.prototype.readCapped = function (n) {
  var self = this, ms = this.cfg.ssh ? (this.cfg.readCapMs || 20000) : 0;
  if (!ms) return this.readNode(n);
  return new Promise(function (res, rej) {
    var done = false, t = setTimeout(function () { if (done) return; done = true; if (self.cons[n]) self.cons[n].stop(); rej(new Error('no answer in ' + Math.round(ms / 1000) + ' s')); }, ms);
    self.readNode(n).then(function (r) { if (done) return; done = true; clearTimeout(t); res(r); }, function (e) { if (done) return; done = true; clearTimeout(t); rej(e); });
  });
};
Collector.prototype.round = function () {
  var self = this, R = iosReader(), nodes = this.nodes(), got = {}, busy = {}, nomgmt = {};
  if (!self.t0) self.t0 = Date.now();   /* nx_cml_booting */
  return Promise.all((this.paused ? [] : this.toRead()).map(function (n) {   /* nx_cml_share: paused = nothing is sent */
    return self.readCapped(n).then(function (r) { got[n] = r; }, function (e) {
      if (e.nomgmt) { nomgmt[n] = true; if ((self.nomgmtMsg || {})[n] !== e.message) { console.log('   ' + n + ': not read - ' + e.message); (self.nomgmtMsg = self.nomgmtMsg || {})[n] = e.message; } return; }   /* nx_cml_ssh: drawn, not read */
      if (e.busy) { busy[n] = e.message; if (self.busyMsg !== n + e.message) { console.log('   ' + n + ': ' + (e.message === 'config mode' ? 'someone is configuring it (config mode) - waiting, nothing is sent' : 'not read now (' + e.message + ') - waiting, nothing is sent')); self.busyMsg = n + e.message; } return; }   /* nx_cml_share: not a failure, keep the line */   /* nx_cml_share2 */
      var msg = e.message;
      if (e.fatal) self.fatal[n] = msg;
      /* nx_cml_booting: right after the start a router does not answer over SSH until it has made its key - said once, without !! */
      var booting = !self.last[n] && /does not answer over SSH/.test(msg) && Date.now() - (self.t0 || (self.t0 = Date.now())) < 300000;
      if (booting) { if (!self.fail[n]) { console.log('   ' + n + ': still booting (no SSH yet) - waiting; it is read once it answers'); self.fail[n] = { msg: 'booting', count: 1 }; } else self.fail[n].count++; }
      else if (!self.fail[n] || self.fail[n].msg !== msg) { console.error('!! ' + n + ': ' + msg); self.fail[n] = { msg: msg, count: 1 }; } else self.fail[n].count++;
      if (self.cons[n]) self.cons[n].stop();
    });
  })).then(function () {
    // one protocol for the lab, as demo.sh picks it: BGP when any router runs it, else OSPF
    var anyBgp = Object.keys(got).some(function (n) { return /BGP router identifier/.test(got[n].texts.bgpSummary || ''); });
    var proto = self.cfg.proto || (anyBgp ? 'bgp' : 'ospf'), states = {};
    nodes.forEach(function (n) {
      if (got[n]) {
        try {
          states[n] = R.run(got[n].texts, n, got[n].adjStr, proto, got[n].mgmtIp || '');   /* nx_cml_ssh: the management port is left out, as in containerlab */
          if (self.nomgmtMsg) delete self.nomgmtMsg[n];
          self.last[n] = states[n]; self.lastAt[n] = new Date().toISOString();
          if (self.fail[n]) { if (self.fail[n].msg === 'booting') console.log('   ' + n + ': read'); else console.error('   ' + n + ': read again' + (self.fail[n].count > 1 ? ' (after ' + self.fail[n].count + ' failures)' : '')); delete self.fail[n]; }
        } catch (e) { console.error('!! ' + n + ': ' + e.message); }
      }
      var _why = self.paused ? 'paused' : (busy[n] ? 'busy' : 'timeout');   /* nx_cml_share */
      if (!states[n] && nomgmt[n]) states[n] = { target_node: n, nx_unread: 'nomgmt', interfaces: {} };   /* nx_cml_ssh: no stale state - it is not read at all */
      if (!states[n]) states[n] = self.last[n] ? Object.assign({}, self.last[n], { nx_unread: _why, nx_stale_since: self.lastAt[n] })
        : { success: _why === 'timeout' ? false : undefined, target_node: n, nx_unread: _why === 'timeout' ? 'error' : _why, interfaces: {} };   /* nx_cml_share2: an IOS node is read - never 'device' */
      if (busy[n] && states[n]) states[n].nx_busy = busy[n];   /* nx_cml_share2: config mode / someone is typing / ... */
      if (self.paused && states[n] && !states[n].nx_unread) states[n] = Object.assign({}, states[n], { nx_unread: 'paused', nx_stale_since: self.lastAt[n] });   /* nx_cml_pause: paused while this round was reading - written as paused, not as read */
    });
    var _cfgs = self.view().cfgs || {};   /* nx_outside */
    applyOutside(states, _cfgs);
    crossNodeHellos(states, self.view().adj, proto);
    if (self.jumpNote && Object.keys(got).length) self.jumpNote = null;   /* nx_cml_jumpkey: a router read = the jump host works - the note goes */
    self.write(states, proto, nodes);
  });
};
/* nx_cml_jumpkey (2026-11-06): what the page shows while nx-jump gets your key (putting / nokey / nopub / badpub / stopped / error +
   msg). Written at once; before the first round the file has no router states yet (the page shows the routers as not read). */
Collector.prototype.setJumpNote = function (state, msg) {
  this.jumpNote = state ? { state: state, msg: String(msg || '').slice(0, 200) } : null;
  if (this.lastW) this.write(this.lastW.states, this.lastW.proto, this.lastW.nodes); else this.write({}, 'ospf', []);
};
/* nx_cml_lock: the page file - written after every round, and when the places change in CML (posMoved, from the topology read
   every POS_EVERY_S s) so a node moved in CML moves on the graph without waiting for the next round of show commands */
Collector.prototype.write = function (states, proto, nodes) {
  var self = this;
  this.lastW = { states: states, proto: proto, nodes: nodes };
  var _pos = self.view().pos || null;   /* nx_cml_follow */   /* nx_cml_ssh: self (this is not the collector inside the callback) */
  var body = JSON.stringify(states) + (self.paused ? '|p' : '') + JSON.stringify(_pos) + JSON.stringify(self.jumpNote || null);
  if (body !== self.written) {
    self.written = body;
    var dest = path.join(path.resolve(self.cfg.out), 'xray-states.js'), tmp = dest + '.tmp';
    fs.writeFileSync(tmp, 'window.LIVE_STATES = ' + JSON.stringify(states) + ';\nwindow.LIVE_WATCH = true;\nwindow.XRAY_CML = ' + JSON.stringify({ paused: !!self.paused, jump: self.jumpNote || null }) + ';\n' +
      (_pos ? 'window.XRAY_POS = ' + JSON.stringify(_pos) + '; window.LIVE_POS = window.XRAY_POS;\n' : '') +
      (self.cfg.problem ? 'window.XRAY_PROBLEM = ' + JSON.stringify(self.cfg.problem) + ';\n' : ''));   /* nx_cml_share */   /* nx_cml_follow */   /* nx_cml_problem: focus + check, as clab-xray-collect.js */
    fs.renameSync(tmp, dest);
    /* nx_cml_states_json (v1.8): xray-states.json next to it, as clab-xray-collect.js writes it (scripts/states-doc.js; no places:
       the Node graph lays the routers out itself). --no-json turns it off. */
    if (StatesDoc && !self.cfg.noJson && nodes.length) {
      var jd = path.join(path.resolve(self.cfg.out), 'xray-states.json');
      fs.writeFileSync(jd + '.tmp', StatesDoc.doc(JSON.stringify(states), states, { nodes: nodes, adj: self.view().adj || {}, pos: null, query: StatesQuery }));
      fs.renameSync(jd + '.tmp', jd);
    }
    var line = 'state ' + nodes.map(function (n) { var s = states[n]; return n + (s.nx_unread ? '(' + s.nx_unread + ')' : ':' + (s.bgp_neighbors || []).filter(function (b) { return /establ/i.test(b.state); }).length + 'bgp/' + (s.ospf_neighbors || []).filter(function (o) { return o.full; }).length + 'ospf/' + (s.routing_table || []).length + 'rt'); }).join(' ') + ' (' + proto + ')';
    if (nodes.length && line !== self.logged) { self.logged = line; console.log('[' + new Date().toISOString() + '] ' + line); }   // the page file follows every change; the log only when the summary changes
  }
};
/* nx_cml_pause (2026-11-06): Pause / Resume are written to the page at once (not with the next round): paused = each router's last
   state marked paused; resumed = the last states without the mark, until the next round reads again */
Collector.prototype.setPaused = function (on) {
  var self = this; this.paused = !!on;
  if (!this.lastW) return;
  var st = {};
  this.lastW.nodes.forEach(function (n) {
    var s = self.lastW.states[n], base = self.last[n];
    if (on) st[n] = base && (!s || !s.nx_unread || s.nx_unread === 'paused') ? Object.assign({}, base, { nx_unread: 'paused', nx_stale_since: self.lastAt[n] }) : s;
    else st[n] = s && s.nx_unread === 'paused' && base ? base : s;
  });
  crossNodeHellos(st, self.view().adj, this.lastW.proto);
  this.write(st, this.lastW.proto, this.lastW.nodes);
};
Collector.prototype.posMoved = function () { if (this.lastW) this.write(this.lastW.states, this.lastW.proto, this.lastW.nodes); };
Collector.prototype.loop = function () {
  var self = this, t0 = Date.now();
  this.round().catch(function (e) { console.error('!! ' + e.message); }).then(function () {
    setTimeout(function () { self.loop(); }, Math.max(1000, self.cfg.interval * 1000 - (Date.now() - t0)));
  });
};
Collector.prototype.stop = function () { var c = this.cons; Object.keys(c).forEach(function (n) { c[n].stop(); });
  if (this.cfg.ssh) this.cfg.ssh.kids.forEach(function (ch) { try { ch.kill(); } catch (e) {} });   /* nx_cml_ssh */ };
/* same as clab-xray-collect.js: a peer "sends Hello" when ITS facing interface runs OSPF (its iface_hellos), whatever the neighbor
   state - so "Hellos flow but the adjacency is stuck" is visible */
function crossNodeHellos(states, adj, proto) {
  if (proto === 'bgp') return;
  Object.keys(states).forEach(function (cn) {
    var st = states[cn]; if (!st || st.nx_unread) return;
    var psm = st.peer_sending_hellos || (st.peer_sending_hellos = {});
    (adj[cn] || []).forEach(function (link) {
      var ps = states[link.peer];
      psm[link.peer] = !!(ps && !ps.nx_unread && ps.iface_hellos && ps.iface_hellos[link.peerIface]);
      var h = ps && ps.iface_hellos && ps.iface_hellos[link.peerIface];
      if (h > 0) (st.peer_hellos || (st.peer_hellos = {}))[link.peer] = h;
    });
    st.peer_sending_hello = Object.keys(psm).some(function (k) { return psm[k]; });
  });
}

// ---- self-test (offline) ---------------------------------------------------------------------------------------------
function selfTest() {
  var ok = 0, bad = 0, A = function (c, m) { if (c) ok++; else { bad++; console.error('FAIL ' + m); } };
  var nd = function (id, label, def, x, ifs) { return { id: id, label: label, node_definition: def, x: x, y: 0, interfaces: ifs.map(function (f) { return { id: id + f, label: f }; }) }; };
  var topo = { nodes: [nd('b', 'r2', 'iol-xe', 200, ['Ethernet0/1']), nd('a', 'r1', 'iol-xe', 100, ['Ethernet0/1', 'Ethernet0/2']), nd('c', 'r3', 'iol-xe', 300, ['Ethernet0/1']), nd('d', 'bad name', 'iol-xe', 400, ['Ethernet0/1'])],
    links: [{ interface_a: 'aEthernet0/1', interface_b: 'bEthernet0/1' }, { i1: 'aEthernet0/2', i2: 'cEthernet0/1' }, { interface_a: 'aEthernet0/2', interface_b: 'dEthernet0/1' }] };
  var t = toClabData(topo);
  A(t.data.nodes.map(function (n) { return n.name; }).join(',') === 'r1,r2,r3', 'nodes left -> right by x, an unsafe name left out: ' + t.data.nodes.map(function (n) { return n.name; }));
  A(t.data.nodes[0].kind === 'cisco_iol' && !('group' in t.data.nodes[0]), 'iol-xe -> cisco_iol (no group)');
  A(toClabData({ nodes: [nd('h', 'pc1', 'alpine', 0, ['eth0'])], links: [] }).data.nodes[0].group === 'server', 'a CML host node gets the server icon');
  A(t.data.links.length === 2 && t.data.links[0].source_endpoint === 'Ethernet0/1' && t.data.links[1].target === 'r3', 'links from interface_a/b (API) and i1/i2 (YAML): ' + JSON.stringify(t.data.links));
  A(JSON.stringify(t.adj.r1) === JSON.stringify([{ iface: 'Ethernet0/1', peer: 'r2', peerIface: 'Ethernet0/1' }, { iface: 'Ethernet0/2', peer: 'r3', peerIface: 'Ethernet0/1' }]), 'adjacency with the peer interface');
  A(t.skipped.length === 1 && /bad name/.test(t.skipped[0]), 'the unsafe node is reported: ' + t.skipped);
  var html = renderPage('lab <x>', t.data);
  A(html.indexOf('{{ .Data }}') < 0 && html.indexOf('"source_endpoint":"Ethernet0/1"') > 0, 'the topology is in the page');
  A(html.indexOf('lab &lt;x&gt;') > 0 && html.indexOf('lab <x>') < 0, 'the lab title is escaped');
  A(html.indexOf('(Cisco CML2 × X-Ray DeepDive)') > 0 && html.indexOf('CML2 Lab') > 0 && html.indexOf('ContainerLab Topology') < 0, 'CML wording on the page');
  A(html.indexOf("pj.ref || 'oss-cml'") > 0 && html.indexOf("pj.ref || 'oss-clab'") < 0, 'the RouteCrushLab link of a CML page: ref=oss-cml when problem.json has none');
  /* nx_cml_xy */
  var tri = toClabData({ nodes: [nd('a', 'r1', 'iol-xe', 0, []), nd('b', 'r2', 'iol-xe', -200, []), nd('c', 'r3', 'iol-xe', 200, [])].map(function (n, i) { n.y = [-150, 100, 100][i]; return n; }), links: [] }).pos;
  A(tri && tri.r1.y < tri.r2.y && tri.r2.y === tri.r3.y && tri.r2.x < tri.r1.x && tri.r1.x < tri.r3.x, 'xy: CML q21 (r1 top, r2 / r3 below left / right) keeps its shape, y down: ' + JSON.stringify(tri));
  A(tri && Object.keys(tri).every(function (k) { return tri[k].x >= 0 && tri[k].x <= 560 && tri[k].y >= 0 && tri[k].y <= 360; }), 'xy: inside the page box');
  var part = toClabData({ nodes: [nd('a', 'r1', 'iol-xe', 0, []), nd('b', 'r2', 'iol-xe', 100, [])].map(function (n, i) { if (i) n.y = null; return n; }), links: [] }).pos;
  A(part === null, 'xy: a node without a place -> no places (the page lays out as before)');
  A(toClabData({ nodes: [{ id: 'a', label: 'r1', node_definition: 'iol-xe', interfaces: [] }, { id: 'b', label: 'r2', node_definition: 'iol-xe', interfaces: [] }], links: [] }).pos === null, 'xy: no x / y at all -> none');
  var row = toClabData({ nodes: [nd('a', 'r1', 'iol-xe', -300, []), nd('b', 'r2', 'iol-xe', 300, [])], links: [] }).pos;
  A(row && row.r1.y === row.r2.y && row.r1.x < row.r2.x, 'xy: one row (all y equal) -> scaled by x only: ' + JSON.stringify(row));
  A(renderPage('lab', { nodes: [], links: [] }, tri).indexOf('window.XRAY_POS = ') > 0 && renderPage('lab', { nodes: [], links: [] }, null).indexOf('window.XRAY_POS = ') < 0, 'xy: the page gets XRAY_POS only when there are places');
  /* nx_cml_share */
  var C0 = new Console('r1', {}); C0.host = 'r1'; C0.buf = 'x\nr1#'; C0.lastForeign = 0;
  A(C0.whyNot(60000, 1e13) === '', 'share: quiet line at the bare prompt -> read');
  C0.buf = 'x\nr1(config)#'; A(C0.whyNot(60000, 1e13) === 'config mode', 'share: config mode -> skip');
  C0.buf = 'x\nr1(config-route-map)#'; A(C0.whyNot(60000, 1e13) === 'config mode', 'share2: any config sub-mode -> config mode');
  C0.buf = 'x\nr1#conf'; A(C0.whyNot(60000, 1e13) === 'someone is typing', 'share: half-typed line -> skip');
  C0.buf = 'x\n --More-- '; A(C0.whyNot(60000, 1e13) === 'paged output', 'share: --More-- -> skip');
  C0.buf = 'x\nr1>'; A(C0.whyNot(60000, 1e13) === 'not in enable mode', 'share: user mode (someone left enable) -> skip');
  C0.buf = 'x\nr1#'; C0.lastForeign = 1e13 - 30000; A(C0.whyNot(60000, 1e13) === 'in use', 'share: someone typed 30 s ago -> wait');
  A(!foreignChunk('*Nov  2 02:41:07.123: %OSPF-5-ADJCHG: Process 1, Nbr 2.2.2.2 on Ethernet0/1 from LOADING to FULL\n') && foreignChunk('conf t\n') && foreignChunk('r1(config)#'), 'share: router log lines are not a person, typing is');
  var R = iosReader();
  A(typeof R.run === 'function' && typeof R.splitByPrompt === 'function' && R.CMDS.length >= 7, 'the IOS reader is usable from here');
  var sp = R.splitByPrompt('r1#show ip route\nCodes: L - local\nr1#show ip bgp summary\n%BGP-5-ADJCHANGE: neighbor 10.0.0.2 Up\nBGP router identifier 1.1.1.1, local AS number 65001\nr1#');
  A(/Codes/.test(sp.route) && /router identifier/.test(sp.bgpSummary) && sp.__syslog === 1, 'console text split by prompt, syslog line counted');
  /* nx_cml_ssh */
  var ml = { nodes: [nd('j', 'nx-jump', 'alpine', 0, ['eth0', 'eth1']), nd('s', 'nx-mgmt', 'unmanaged_switch', 0, ['port0', 'port1', 'port2', 'port3']), nd('x', 'ext', 'external_connector', 0, ['port']),
      nd('a', 'r1', 'iol-xe', 100, ['Ethernet0/0', 'Ethernet0/1']), nd('b', 'r2', 'iol-xe', 200, ['Ethernet0/0', 'Ethernet0/1']), nd('h', 'sw9', 'unmanaged_switch', 300, ['port0'])],
    links: [{ interface_a: 'jeth0', interface_b: 'xport' }, { interface_a: 'jeth1', interface_b: 'sport0' }, { interface_a: 'aEthernet0/0', interface_b: 'sport1' },
      { interface_a: 'bEthernet0/0', interface_b: 'sport2' }, { interface_a: 'aEthernet0/1', interface_b: 'bEthernet0/1' }, { interface_a: 'hport0', interface_b: 'sport3' }] };
  ml.nodes[3].configuration = 'hostname r1\n!\ninterface Ethernet0/0\n vrf forwarding MGMT\n ip address 192.168.255.11 255.255.255.0\n!\ninterface Ethernet0/1\n ip address 10.0.0.1 255.255.255.252\n';
  var mt = toClabData(ml);
  A(mt.data.nodes.map(function (n) { return n.name; }).join(',') === 'r1,r2,sw9', 'ssh: the jump host, its switch and its External Connector are not drawn (another switch is): ' + mt.data.nodes.map(function (n) { return n.name; }));
  A(mt.data.links.length === 1 && mt.data.links[0].source_endpoint === 'Ethernet0/1' && JSON.stringify(mt.adj.r1) === JSON.stringify([{ iface: 'Ethernet0/1', peer: 'r2', peerIface: 'Ethernet0/1' }]), 'ssh: the management links are not drawn and not in the adjacency');
  A(mt.mgmt.jump === 'nx-jump' && mt.mgmt.ifs.r1 === 'Ethernet0/0' && mt.mgmt.ifs.r2 === 'Ethernet0/0' && !mt.mgmt.ifs.sw9, 'ssh: each router\'s management port = its port on the nx-jump switch: ' + JSON.stringify(mt.mgmt.ifs));
  A(mt.cfgs.r1 && mt.cfgs.r2 === undefined, 'ssh: the configuration comes with the topology when CML gives it');
  A(toClabData({ nodes: [nd('a', 'r1', 'iol-xe', 100, ['Ethernet0/0'])], links: [] }).mgmt.jump === null, 'ssh: a lab without nx-jump has no management network');
  A(mgmtAddress(mt.cfgs.r1, 'Ethernet0/0') === '192.168.255.11' && mgmtAddress(mt.cfgs.r1, 'Ethernet0/1') === '10.0.0.1' && mgmtAddress(mt.cfgs.r1, 'Ethernet0/2') === '', 'ssh: the address of one port from the configuration');
  A(mgmtAddress('interface Ethernet0/0\r\n ip address dhcp\r\n', 'Ethernet0/0') === '', 'ssh: a DHCP port has no address to use');
  A(mgmtVrfAddress(mt.cfgs.r1) === '192.168.255.11' && mgmtVrfAddress('interface Ethernet0/1\n ip address 10.0.0.1 255.255.255.0\n') === '', 'ssh: --jump labs: the address of the port in a management VRF');
  A(configText([{ name: 'ios_config.txt', content: 'hostname r1' }]) === 'hostname r1' && configText(null) === '', 'ssh: a configuration given as files (CML 2.7+)');
  var sa = sshArgs('192.168.255.11', { user: 'nx', host: '192.0.2.50' }, { user: 'admin' }), px = sa.filter(function (x) { return /^ProxyCommand=/.test(x); })[0] || '';
  A(sa[sa.length - 1] === 'admin@192.168.255.11' && /-W %h:%p nx@192\.0\.2\.50$/.test(px) && sa.indexOf('-tt') === 0 && !sa.some(function (x) { return /password/i.test(x) && !/Authentication/.test(x); }), 'ssh: through the jump host, no password on the command line: ' + px);
  var ak = sshAskpass(), askp = function (prompt) {
    var w = process.platform === 'win32', r = cp.spawnSync(w ? 'cmd.exe' : ak.file, w ? ['/d', '/c', ak.file, prompt] : [prompt], { encoding: 'utf8', env: Object.assign({}, process.env, { NX_IOS_PASSWORD: 'rpw' }) });
    return String(r.stdout || '').trim();
  };
  A(askp("admin@192.168.255.11's password: ") === 'rpw', 'ssh: the askpass answers the router password');
  A(/BatchMode=yes/.test(px) && /PasswordAuthentication=no/.test(px), 'ssh: the jump host is reached with a key only (no password prompt): ' + px);
  var pka = sshArgs('10.0.0.1', { user: 'nx', host: 'j', key: 'C:\\Users\\a b\\id_ed25519' }, { user: 'admin', known: 'C:\\Temp\\cml-xray-1\\known_hosts' });
  var pk = pka.filter(function (x) { return /^ProxyCommand=/.test(x); })[0] || '';
  A(pk.indexOf('IdentitiesOnly=yes -i "C:/Users/a b/id_ed25519" -W') > 0, 'ssh: NX_JUMP_KEY is used (quoted, forward slashes - ssh reads a backslash as an escape): ' + pk);
  A(pka.indexOf('UserKnownHostsFile=C:/Temp/cml-xray-1/known_hosts') > 0 && pk.indexOf('UserKnownHostsFile="C:/Temp/cml-xray-1/known_hosts"') > 0, 'ssh: the host keys go to the run\'s own file (both hops)');
  var ak2 = sshAskpass(); fs.writeFileSync(ak2.known, 'x'); ak2.cleanup(); A(!fs.existsSync(ak2.known) && !fs.existsSync(path.dirname(ak2.known)), 'ssh: the known_hosts file and its folder are removed with the helper');
  ak.cleanup(); A(!fs.existsSync(ak.file), 'ssh: the askpass helper is removed');
  var fakeApi = function (log, cfg) { return { get: function (p) { return /consoles/.test(p) ? Promise.resolve(log) : (/\/config$/.test(p) ? Promise.resolve(cfg) : Promise.reject(new Error('x'))); } }; };
  var mv2 = { mgmt: mt.mgmt, cfgs: { r1: mt.cfgs.r1 }, ids: { r1: 'a', r2: 'b' }, adj: mt.adj, defs: { r1: 'iol-xe', r2: 'iol-xe' } };
  var pl = sshPlanner(fakeApi('boot\nNX-JUMP ip=192.0.2.49\n...\nNX-JUMP ip=192.0.2.50\nlogin:', 'interface Ethernet0/0\n vrf forwarding MGMT\n ip address 192.168.255.12 255.255.255.0\n'), { id: 'L' }, function () { return mv2; }, {});
  var noJ = sshPlanner(fakeApi('', ''), { id: 'L' }, function () { return { mgmt: { jump: null, ifs: {} }, cfgs: {}, ids: {} }; }, {});
  var hand = sshPlanner(fakeApi('', ''), { id: 'L' }, function () { return { mgmt: { jump: null, ifs: {} }, cfgs: {}, ids: {} }; }, { mgmt: 'r1=10.9.9.1', jump: 'me@192.0.2.7' });
  A(sshPlanner(fakeApi('', ''), { id: 'L' }, function () { return mv2; }, { jump: '-oProxyCommand=x' }) === null && sshPlanner(fakeApi('', ''), { id: 'L' }, function () { return mv2; }, { mgmt: 'r1=-x' }) === null, 'ssh: --jump / --mgmt that ssh could read as an option are refused');
  var asyncTests = Promise.all([pl.plan('r1'), pl.plan('r2'), pl.jumpHost(), pl.jumpHost(), noJ.plan('r1'), hand.plan('r1'), hand.jumpHost(), hand.plan('r2')]).then(function (r) {
    A(r[0].ip === '192.168.255.11' && r[1].ip === '192.168.255.12', 'ssh: the addresses from the topology, else GET .../config: ' + JSON.stringify(r.slice(0, 2)));
    A(r[2] && r[2].host === '192.0.2.50' && r[2].user === 'nx' && r[3] === r[2], 'ssh: the jump host = the last NX-JUMP line of its console log, looked up once for the round: ' + JSON.stringify(r[2] && r[2].host));
    A(!r[4].ip && /no management network/.test(r[4].why), 'ssh: no nx-jump and no --jump -> not read, with why: ' + r[4].why);
    A(r[5].ip === '10.9.9.1' && r[6].host === '192.0.2.7' && r[6].user === 'me' && !r[7].ip, 'ssh: --mgmt / --jump by hand');
    var cv = { mgmt: { jump: null, ifs: {} }, cfgs: {}, ids: {}, adj: {}, defs: { r1: 'iol-xe' } };
    var outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cml-xray-t-')), col = new Collector(function () { return cv; }, 'L', { ssh: noJ, out: outDir, interval: 10, problem: { focus: { node: 'r1' }, check: { all: [] }, format: 'network-xray-lab/0' } });
    var _log = console.log; console.log = function () {};
    return col.round().then(function () {
      console.log = _log;
      var txt = fs.readFileSync(path.join(outDir, 'xray-states.js'), 'utf8'), st = JSON.parse(/LIVE_STATES = (.*);\n/.exec(txt)[1]);
      var xp = /XRAY_PROBLEM = (.*);\n/.exec(txt);
      A(xp && JSON.parse(xp[1]).focus.node === 'r1' && JSON.parse(xp[1]).format === 'network-xray-lab/0', 'problem: focus + check go into xray-states.js (window.XRAY_PROBLEM)');
      A(st.r1 && st.r1.nx_unread === 'nomgmt' && st.r1.success === undefined, 'ssh: a router without a management network is on the page as "not read" (nomgmt), not as failed');
      var jf = path.join(outDir, 'xray-states.json'), jd = fs.existsSync(jf) ? JSON.parse(fs.readFileSync(jf, 'utf8')) : null;   /* nx_cml_states_json */
      A(!StatesDoc || (jd && jd.schema === 1 && jd.states && jd.states.r1 && Array.isArray(jd.nodes) && jd.nodes[0].id === 'r1' && Array.isArray(jd.edges) && jd.nodes.every(function (n) { return n.fixedx === undefined; })),
        'states json: xray-states.json is written next to xray-states.js (schema 1, states, nodes, edges; no places)');
      try { fs.rmSync(outDir, { recursive: true, force: true }); } catch (e) {}
    }, function (e) { console.log = _log; A(false, 'ssh: round ' + e.message); });
  });
  A(SSH_SPAWN.windowsHide === true && SSH_SPAWN.detached === false, 'ssh: started hidden and not detached (Windows: no console window per router, for the ProxyCommand hop too)');
  (function () {   // nx_cml_problem: --problem / <lab title>.problem.json
    var d = fs.mkdtempSync(path.join(os.tmpdir(), 'cml-xray-p-')), keep = process.cwd(), _e = console.error; console.error = function () {};
    try {
      fs.writeFileSync(path.join(d, 'p.json'), '\uFEFF' + JSON.stringify({ format: 'network-xray-lab/0', title_en: 'T', focus: { node: 'r1' }, check: { all: [] }, check_note_en: 'x' }));
      var p = loadProblem(path.join(d, 'p.json'), 'L');
      A(p && p.check && p.xp.focus.node === 'r1' && p.xp.format === 'network-xray-lab/0' && !('check_note_en' in p.xp) && /title_en/.test(p.text), 'problem: --problem file read (BOM ok) - band text served as is, focus + check + format for the states');
      fs.writeFileSync(path.join(d, 'bad.json'), '{');
      A(loadProblem(path.join(d, 'bad.json'), 'L') === null, 'problem: a broken file -> no band (said once), not a crash');
      process.chdir(d);
      A(loadProblem(null, 'rcl-q9') === null, 'problem: no --problem and no <title>.problem.json -> nothing');
      fs.writeFileSync(path.join(d, 'rcl-q9.problem.json'), JSON.stringify({ title_en: 'T9' }));
      var a = loadProblem(null, 'rcl-q9');
      A(a && !a.check && a.xp === null && /T9/.test(a.text), 'problem: <lab title>.problem.json in the current folder is found; no check -> the band only');
    } finally { process.chdir(keep); console.error = _e; try { fs.rmSync(d, { recursive: true, force: true }); } catch (e) {} }
  })();
  var pgL = renderPage('lab', { nodes: [], links: [] }, null);
  A(pgL.indexOf('nodeDraggable(false)') > 0 && pgL.indexOf("be moved here. Move a node in CML") > 0 && /CML で動かすと図も動きます。/.test(pgL) && !/約 \d+ 秒/.test(pgL), 'lock: a CML page cannot drag nodes, and says so (EN / JA, no seconds)');
  A(pgL.indexOf('["h-btn","v-btn"]') > 0 && pgL.indexOf('.ov-bar') > 0, 'lock: the Horizontal / Vertical buttons are hidden; the line sits in the graph\'s top bar');
  renderPage.pauseBar = true; renderPage.pauseVia = 'ssh'; var pgP = renderPage('lab', { nodes: [], links: [] }, null); renderPage.pauseBar = false;
  // the page's own notes for a router cml-xray does not read now (paused / busy / not on the management network) - lost once by a revert (11-06)
  A(/paused: _uja \? '読むのを一時停止しています \(cml-xray\)。'/.test(pgP) && /nx_unread === 'busy'/.test(pgP) && /nomgmt: _uja/.test(pgP), 'page: the paused / busy / no-management notes are in the page');
  A(/ルータを読んでいます \(SSH\)/.test(pgP) && pgP.indexOf('nx-cml-paused') > 0 && /⏸ 一時停止中/.test(pgP) && pgP.indexOf('Reading from the CML consoles') < 0, 'pause: SSH words, and a big "Paused" over the graph');
  (function () {   // nx_cml_pause: Pause / Resume reach the page file at once
    var od = fs.mkdtempSync(path.join(os.tmpdir(), 'cml-xray-pz-')), v = { pos: null, adj: {} }, _l = console.log; console.log = function () {};
    var c = new Collector(function () { return v; }, 'L', { out: od });
    var rd = function () { var x = fs.readFileSync(path.join(od, 'xray-states.js'), 'utf8'); return { st: JSON.parse(/LIVE_STATES = (.*);\n/.exec(x)[1]), cml: JSON.parse(/XRAY_CML = (.*);\n/.exec(x)[1]) }; };
    try {
      c.last.r1 = { target_node: 'r1', routing_table: [] }; c.lastAt.r1 = '2026-11-06T07:00:00.000Z';
      c.write({ r1: c.last.r1, r2: { target_node: 'r2', nx_unread: 'nomgmt' } }, 'ospf', ['r1', 'r2']);
      c.setPaused(true); var a = rd();
      A(a.cml.paused === true && a.st.r1.nx_unread === 'paused' && a.st.r1.nx_stale_since === '2026-11-06T07:00:00.000Z' && a.st.r2.nx_unread === 'nomgmt', 'pause: written at once - paused mark with the time; a not-read router stays not read');
      c.setPaused(false); var b = rd();
      A(b.cml.paused === false && !b.st.r1.nx_unread && b.st.r2.nx_unread === 'nomgmt', 'pause: resume written at once - the mark goes');
    } finally { console.log = _l; try { fs.rmSync(od, { recursive: true, force: true }); } catch (e) {} }
  })();
  (function () {   // nx_cml_lock: a node moved in CML -> the page file at once, without a round
    var od = fs.mkdtempSync(path.join(os.tmpdir(), 'cml-xray-w-')), v = { pos: { r1: { x: 0, y: 0 } }, adj: {} }, _l = console.log; console.log = function () {};
    var c = new Collector(function () { return v; }, 'L', { out: od });
    try {
      c.posMoved();
      A(!fs.existsSync(path.join(od, 'xray-states.js')), 'lock: nothing written before the first round');
      c.write({ r1: { target_node: 'r1' } }, 'ospf', ['r1']);
      v = { pos: { r1: { x: 120, y: 40 } }, adj: {} }; c.posMoved();
      A(/"x":120/.test(fs.readFileSync(path.join(od, 'xray-states.js'), 'utf8')), 'lock: a place changed in CML is written at once (no wait for the next round)');
    } finally { console.log = _l; try { fs.rmSync(od, { recursive: true, force: true }); } catch (e) {} }
  })();
  asyncTests = asyncTests.then(function () {   // nx_cml_jumpkey: a fake CML that answers as CML 2.10 did on 11-06 (config only when wiped)
    var kd = fs.mkdtempSync(path.join(os.tmpdir(), 'cml-xray-k-')), kf = path.join(kd, 'id'), PUB = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGb1example0key0000000000000000000000000000 me@pc';
    fs.writeFileSync(kf, 'x'); fs.writeFileSync(kf + '.pub', PUB + '\n');
    var fake = function (state, cfg) {
      var n = { state: state, configuration: [{ name: 'node.cfg', content: cfg }] }, calls = [];
      return { n: n, calls: calls, get: function () { return Promise.resolve(JSON.parse(JSON.stringify(n))); },
        patch: function (p, b) { calls.push('patch'); if (n.state !== 'DEFINED_ON_CORE') return Promise.reject(new Error('CML PATCH -> HTTP 400')); n.configuration = b.configuration; return Promise.resolve(); },
        put: function (p) { var w = /\/(stop|start|wipe_disks)$/.exec(p)[1]; calls.push(w); n.state = { stop: 'STOPPED', start: 'BOOTED', wipe_disks: 'DEFINED_ON_CORE' }[w]; return Promise.resolve(); } };
    };
    var q = { log: function () {}, warn: function () {}, pollMs: 1 }, L = { id: 'l' }, CFG = "echo '<your public key>' > /home/nx/.ssh/authorized_keys";
    var f1 = fake('DEFINED_ON_CORE', CFG), f2 = fake('BOOTED', CFG), f3 = fake('BOOTED', "echo '" + PUB + "' > x"), f4 = fake('STOPPED', CFG);
    return fillJumpKey(f1, L, 'j', kf, q).then(function (r) {
      A(r === 'put' && f1.calls.join() === 'patch' && f1.n.configuration[0].content.indexOf(PUB) > 0 && f1.n.configuration[0].content.indexOf('<your public key>') < 0, 'jumpkey: not started -> the key is put in, nothing restarted');
      return fillJumpKey(f2, L, 'j', kf, q);
    }).then(function (r) {
      A(r === 'restarted' && f2.calls.join() === 'stop,wipe_disks,patch,start' && f2.n.state === 'BOOTED' && f2.n.configuration[0].content.indexOf(PUB) > 0, 'jumpkey: running -> stop, wipe, key, start (' + f2.calls.join() + ')');
      return fillJumpKey(f3, L, 'j', kf, q);
    }).then(function (r) {
      A(r === 'has a key' && !f3.calls.length, 'jumpkey: a key already there is never touched');
      return fillJumpKey(f4, L, 'j', kf, q);
    }).then(function (r) {
      A(r === 'restarted' && f4.calls.join() === 'wipe_disks,patch' && f4.n.state === 'DEFINED_ON_CORE', 'jumpkey: stopped -> wiped and given the key, left stopped (' + f4.calls.join() + ')');
      fs.writeFileSync(kf + '.pub', "ssh-ed25519 AAAA' ; reboot ; echo '\n");
      var f5 = fake('DEFINED_ON_CORE', CFG);
      return fillJumpKey(f5, L, 'j', kf, q).then(function (r5) { A(r5 === 'bad .pub' && !f5.calls.length, 'jumpkey: a .pub that is not one key line is not put in a shell line'); });
    }).then(function () {
      var f6 = fake('BOOTED', CFG), st6 = [];
      return fillJumpKey(f6, L, 'j', '', Object.assign({ onStep: function (s) { st6.push(s); } }, q)).then(function (r6) { A(r6 === 'no key file' && !f6.calls.length && st6.join() === 'nokey', 'jumpkey: no NX_JUMP_KEY -> nothing changed, the hint (and "nokey" for the page)'); });
    }).then(function () {   // the page is told: putting while nx-jump is restarted
      fs.writeFileSync(kf + '.pub', PUB + '\n');
      var f7 = fake('BOOTED', CFG), st7 = [];
      return fillJumpKey(f7, L, 'j', kf, Object.assign({ onStep: function (s) { st7.push(s + ':' + f7.calls.length); } }, q)).then(function () { A(st7.join() === 'putting:0', 'jumpkey: "putting" goes to the page before nx-jump is stopped (' + st7.join() + ')'); });
    }).then(function () {   // the note in xray-states.js: at once, and gone when a router has been read
      var od = fs.mkdtempSync(path.join(os.tmpdir(), 'cml-xray-jn-')), _l = console.log; console.log = function () {};
      var c = new Collector(function () { return { pos: null, adj: {}, defs: { r1: 'iol-xe' } }; }, 'L', { out: od });
      var rd = function () { return JSON.parse(/XRAY_CML = (.*);\n/.exec(fs.readFileSync(path.join(od, 'xray-states.js'), 'utf8'))[1]); };
      c.setJumpNote('putting');
      var a = rd();
      c.readNode = function () { return Promise.resolve({ texts: {}, adjStr: '' }); };
      return c.round().then(function () { console.log = _l; var b = rd();
        A(a.jump && a.jump.state === 'putting' && b.jump === null, 'jumpkey: the page note is written at once and goes after a router is read');
        try { fs.rmSync(od, { recursive: true, force: true }); } catch (e) {} }, function (e) { console.log = _l; A(false, 'jumpkey note: ' + e.message); });
    }).then(function () { try { fs.rmSync(kd, { recursive: true, force: true }); } catch (e) {} });
  });
  asyncTests = asyncTests.then(function () {   // nx_cml_serve: the page server, over real HTTP on this machine
    var keepO = { port: opt.port, listen: opt.listen, out: opt.out }, od = fs.mkdtempSync(path.join(os.tmpdir(), 'cml-xray-s-')), _l = console.log, _e = console.error;
    opt.port = 20000 + Math.floor(Math.random() * 20000); opt.listen = '127.0.0.1'; opt.out = od; console.log = function () {};
    serve.control = function () {};
    var srv = serve(function () { return { name: 'lab', data: { nodes: [], links: [] }, pos: null }; });
    var get = function (p, host, method, hd) {
      return new Promise(function (res) {
        var q = http.request({ host: '127.0.0.1', port: opt.port, path: p, method: method || 'GET', headers: Object.assign({ Host: host || ('127.0.0.1:' + opt.port) }, hd || {}) }, function (x) { x.resume(); x.on('end', function () { res(x.statusCode); }); });
        q.on('error', function () { res(0); }); q.end();
      });
    };
    var cases = [['/static/xray-core.js', null, 200], ['/static/css/next.css', null, 200], ['/static/README.md', null, 404], ['/static/.git/config', null, 404],
      ['/static/cml-xray.js.bak', null, 404], ['/static/package.json', null, 404], ['/static/../README.md', null, 404], ['/static/%E0%A4%A', null, 400],
      ['/static/xray-core.js', 'evil.example:' + 0, 403], ['/', 'rebind.example', 403], ['/static/xray-core.js', 'localhost:PORT', 200]];
    return new Promise(function (r0) { srv.on('listening', r0); if (srv.listening) r0(); }).then(function () {
      return Promise.all(cases.map(function (c) { return get(c[0], c[1] && c[1].replace('PORT', opt.port)).then(function (s) { return s === c[2] ? null : c[0] + ' (Host ' + c[1] + ') -> ' + s + ' not ' + c[2]; }); }));
    }).then(function (bad1) {
      return Promise.all([get('/api/pause', null, 'POST'), get('/api/pause', null, 'POST', { 'X-NX-CML': '1' })]).then(function (p) {
        console.log = _l; console.error = _e;
        var bad = bad1.filter(Boolean);
        A(!bad.length, 'serve: the page\'s own files only, this machine\'s names only, no crash on a bad address' + (bad.length ? ' - ' + bad.join('; ') : ''));
        A(p[0] === 403 && p[1] === 200, 'serve: Pause needs the page\'s header (' + p.join(' / ') + ')');
      });
    }).then(function () { srv.close(); serve.control = null; Object.assign(opt, keepO); try { fs.rmSync(od, { recursive: true, force: true }); } catch (e) {} },
      function (e) { console.log = _l; console.error = _e; srv.close(); Object.assign(opt, keepO); A(false, 'serve: ' + e.message); });
  });
  A(!hostAllowed('evil.example:8710', 8710) && hostAllowed('192.0.2.5:8710', 8710) && hostAllowed('[::1]:8710', 8710) && !hostAllowed('127.0.0.1:9', 8710), 'serve: names other than localhost are refused (DNS rebinding); addresses on our port are fine');
  A(!staticAllowed('id') && !staticAllowed('id.pub') && !staticAllowed('.git/config') && !staticAllowed('x.pem') && staticAllowed('js/next.js') && staticAllowed('fonts/next-font.woff'), 'serve: key-like files and dot files are not served');
  asyncTests = asyncTests.then(function () {   // a long run: what came before is dropped before each command, so a big answer is read whole
    var o = Object.create(Console.prototype); o.host = 'r1'; o.alive = true; o.buf = 'x'.repeat(300000); o.cmdWaitMs = 2000;
    o.send = function (c) { setTimeout(function () { o.buf += c + '\n' + 'y'.repeat(150000) + '\nr1#'; }, 5); };
    return o.cmd('show ip route').then(function (t) { A(t.length > 150000 && o.buf.length < 200000, 'long run: a big answer is read whole and the buffer stays short'); },
      function (e) { A(false, 'long run: ' + e.message); });
  });
  asyncTests = asyncTests.then(function () {   // Pause while a round is reading: no further show command
    var od = fs.mkdtempSync(path.join(os.tmpdir(), 'cml-xray-pr-')), _l = console.log; console.log = function () {};
    var v = { defs: { r1: 'iol-xe' }, adj: {}, pos: null }, sent = 0;
    var s = { user: 'admin', kids: new Set(), plan: function () { return Promise.resolve({ ip: '192.0.2.11' }); }, jumpHost: function () { return Promise.resolve({ user: 'nx', host: '192.0.2.50' }); }, failed: function () {} };
    var c = new Collector(function () { return v; }, 'L', { ssh: s, out: od });
    c.cons.r1 = { ip: '192.0.2.11', jump: { user: 'nx', host: '192.0.2.50' }, alive: true, host: 'r1', stop: function () {},
      cmd: function (x) { sent++; if (sent === 1) c.paused = true; return Promise.resolve(x + '\nr1#'); } };
    return c.round().then(function () { console.log = _l; A(sent === 1, 'pause: a round that has started sends nothing more (' + sent + ' sent)'); try { fs.rmSync(od, { recursive: true, force: true }); } catch (e) {} },
      function (e) { console.log = _l; A(false, 'pause round: ' + e.message); });
  });
  asyncTests = asyncTests.then(function () {   // putting the key in fails half way: nx-jump is started again, as it was
    var kd = fs.mkdtempSync(path.join(os.tmpdir(), 'cml-xray-kf-')), kf = path.join(kd, 'id'), calls = [];
    fs.writeFileSync(kf, 'x'); fs.writeFileSync(kf + '.pub', 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGb1example0key0000000000000000000000000000 me\n');
    var n = { state: 'BOOTED', configuration: [{ name: 'c', content: "echo '<your public key>' > k" }] };
    var api = { get: function () { return Promise.resolve(JSON.parse(JSON.stringify(n))); },
      put: function (p) { var w = /\/(stop|start|wipe_disks)$/.exec(p)[1]; calls.push(w); n.state = { stop: 'STOPPED', start: 'BOOTED', wipe_disks: 'DEFINED_ON_CORE' }[w]; return Promise.resolve(); },
      patch: function () { calls.push('patch'); return Promise.reject(new Error('CML PATCH -> HTTP 500')); } };
    return fillJumpKey(api, { id: 'l' }, 'j', kf, { log: function () {}, warn: function () {}, pollMs: 1 }).then(function (r) {
      A(r === 'error' && calls.join() === 'stop,wipe_disks,patch,start' && n.state === 'BOOTED', 'jumpkey: a failure half way starts nx-jump again (' + calls.join() + ')');
      try { fs.rmSync(kd, { recursive: true, force: true }); } catch (e) {}
    });
  });
  var so = sshOpts('k', false).join(' ');
  A(/ServerAliveInterval=5/.test(so) && /ServerAliveCountMax=2/.test(so), 'ssh: keepalive - a stopped router ends its ssh in about 10 s');
  asyncTests = asyncTests.then(function () {   // nx_cml_stopped: stop on an ssh that has ended, twice -> nothing thrown, no 'error' event that ends the program
    var ln = new SshLine('r1', '10.0.0.1', { user: 'nx', host: 'j' }, { kids: new Set() });
    var ch = ln.child = cp.spawn(process.execPath, ['-e', ''], { stdio: ['pipe', 'pipe', 'pipe'] });
    [ch.stdin, ch.stdout, ch.stderr].forEach(function (p) { p.on('error', function () {}); });
    return new Promise(function (res) { ch.on('exit', function () { setTimeout(res, 50); }); }).then(function () {
      var threw = false; try { ln.stop(); ln.stop(); } catch (e) { threw = true; }
      return new Promise(function (res) { setTimeout(res, 200); }).then(function () { A(!threw && !ln.alive, 'ssh: stop on an ended ssh, twice - safe'); });
    });
  });
  asyncTests = asyncTests.then(function () {   // nx_cml_stopped: a router that never answers is given up after the limit; the others are not held
    var c = new Collector(function () { return { adj: {} }; }, 'lab', { ssh: true, readCapMs: 300 }), stopped = 0, t0 = Date.now();
    c.cons.r1 = { stop: function () { stopped++; } };
    c.readNode = function (n) { return n === 'r1' ? new Promise(function () {}) : Promise.resolve({ texts: {}, adjStr: '' }); };
    var r2 = c.readCapped('r2');
    return c.readCapped('r1').then(function () { A(false, 'ssh: a router that never answers -> an error'); }, function (e) {
      A(/no answer in/.test(e.message) && stopped === 1 && Date.now() - t0 < 2000, 'ssh: a router that never answers -> "' + e.message + '" and its line closed');
      return r2.then(function (r) { A(r && r.adjStr === '', 'ssh: the other router is read meanwhile'); });
    });
  });
  var pg = renderPage('lab', { nodes: [], links: [] }, null);
  A(pg.indexOf('SYNTHETIC_BADGE') > 0 && pg.indexOf('cml-xray has not read this node (yet)') > 0 && pg.indexOf('./xray.sh') < pg.indexOf('SYNTHETIC_BADGE'), 'ssh: the "Sample view" badge says what cml-xray does, not ./xray.sh');
  asyncTests = asyncTests.then(function () {   // no ssh on this machine -> a fatal "install an OpenSSH client", not "still booting"
    var keep = process.env.PATH, ln = new SshLine('r1', '10.0.0.1', { user: 'nx', host: 'j' }, { user: 'admin', pass: 'x', askpass: 'none', kids: new Set() });
    process.env.PATH = path.join(os.tmpdir(), 'cml-xray-no-such-dir');
    var p = ln.login(); process.env.PATH = keep;
    return p.then(function () { A(false, 'ssh: no ssh -> an error'); }, function (e) { A(e.fatal && /ssh not found on this machine: install an OpenSSH client/.test(e.message), 'ssh: no ssh -> ' + e.message); });
  });
  asyncTests.then(function () {
    console.log('cml-xray self-test: ' + ok + ' ok, ' + bad + ' failed');
    process.exit(bad ? 1 : 0);
  });
}

/* nx_jump_static (v1.9.4): no DHCP answer on nx-jump's eth0 (CML on a host-only network, a LAN without DHCP...). nx-jump's
   script tries the addresses in its NX_STATIC="" line one by one - arping -D first (a machine that keeps quiet to ping still answers
   ARP) - and takes the first free one (only inside nx-jump). cml-xray fills that line: the top of the /24 CML itself is on (.250
   down to .241, not CML's own), then stops, wipes and starts nx-jump (CML takes a new configuration only from a wiped node).
   Once per run. Not when CML is not on an IPv4 private network, or nx-jump's configuration has no NX_STATIC line (an older one). */
function staticCandidates(cmlAddr) {
  var m = /^(\d+)\.(\d+)\.(\d+)\.(\d+)$/.exec(String(cmlAddr || ''));
  if (!m) return [];
  var a = +m[1], b = +m[2], priv = a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
  if (!priv) return [];
  var out = [];
  for (var d = 250; d >= 241; d--) if (d !== +m[4]) out.push(m[1] + '.' + m[2] + '.' + m[3] + '.' + d + '/24');
  return out;
}
/* a line cml-xray filled itself: 9 or 10 addresses of one /24, from .250 down to .241 (a line written by hand is not changed) */
function filledByUs(had) {
  var a = String(had || '').trim().split(/\s+/), net = '', last = 251;
  if (a.length < 9 || a.length > 10) return false;
  for (var i = 0; i < a.length; i++) {
    var m = /^(\d+\.\d+\.\d+)\.(\d+)\/24$/.exec(a[i]); if (!m) return false;
    if (net && m[1] !== net) return false; net = m[1];
    var d = +m[2]; if (d >= last || d < 241) return false; last = d;
  }
  return true;
}
function jumpStatic(api, lab, jumpId, cmlHost, o) {
  o = o || {};
  var step = o.onStep || function () {}, log = o.log || console.log, warn = o.warn || console.error, wait = o.pollMs == null ? 2000 : o.pollMs;
  var base = '/labs/' + encodeURIComponent(lab.id) + '/nodes/' + encodeURIComponent(jumpId), RE = /^(\s*)NX_STATIC="[^"\n]*"/m, touched = false;
  var cfgText = function (n) { var c = n && n.configuration; return Array.isArray(c) ? c.map(function (x) { return x && x.content || ''; }).join('\n') : String(c || ''); };
  var until = function (want, tries) {
    return api.get(base).then(function (n) { if (want.indexOf(n.state) >= 0) return n; if (tries <= 0) throw new Error('nx-jump did not reach ' + want.join(' / ') + ' (it is ' + n.state + ')'); return new Promise(function (r) { setTimeout(r, wait); }).then(function () { return until(want, tries - 1); }); });
  };
  var lookup = o.lookup || function (h) { return new Promise(function (res) { require('dns').lookup(h, { family: 4 }, function (e, a) { res(e ? '' : a); }); }); };
  return lookup(cleanHost(cmlHost).replace(/:\d+$/, '')).then(function (addr) {
    var c = staticCandidates(addr);
    if (!c.length) { warn('!! nx-jump has no IP address (no DHCP answer), and CML (' + (addr || cmlHost) + ') is not on a private IPv4 network to pick a free address from - give nx-jump\'s eth0 a fixed address by hand (docs/cml.md)'); return 'no network'; }
    return api.get(base).then(function (n) {
      var t = cfgText(n), m = RE.exec(t);
      if (!m) { warn('!! nx-jump has no IP address (no DHCP answer); its configuration has no NX_STATIC="" line (made before v1.9.4) - give its eth0 a fixed address by hand (docs/cml.md), or take nx-jump from the current template'); return 'no line'; }
      var had = /NX_STATIC="([^"\n]*)"/.exec(m[0])[1].trim();
      if (had && (had === c.join(' ') || !filledByUs(had))) { warn('!! nx-jump has no IP address: no DHCP answer, and every address in its NX_STATIC line answered ARP (in use) - give its eth0 a free address by hand (docs/cml.md)'); return 'all used'; }
      if (had) log('nx-jump: its NX_STATIC line is for another network (' + had.split(/\s+/)[0] + ' ...) - filling it again from the network CML is on now');
      var line = 'NX_STATIC="' + c.join(' ') + '"', cf = n.configuration;
      var body = { configuration: Array.isArray(cf) ? cf.map(function (x) { return Object.assign({}, x, { content: String(x && x.content || '').replace(RE, function (all, sp) { return sp + line; }) }); }) : String(cf || '').replace(RE, function (all, sp) { return sp + line; }) };
      log('nx-jump: no DHCP answer on its eth0 - it will take the first free one of ' + c[0].replace(/\/24$/, '') + ' ... ' + c[c.length - 1].replace(/\/24$/, '') + ' (/24, the network CML ' + addr + ' is on; checked with arping first; set only inside nx-jump). Restarting nx-jump only (about 1 minute; the routers keep running)');
      step('static');
      var was = n.state; touched = true;
      return (was === 'STOPPED' || was === 'DEFINED_ON_CORE' ? Promise.resolve() : api.put(base + '/state/stop')).then(function () { return until(['STOPPED', 'DEFINED_ON_CORE'], 30); })
        .then(function () { return api.put(base + '/wipe_disks'); }).then(function () { return until(['DEFINED_ON_CORE'], 30); })
        .then(function () { return api.patch(base, body); })
        .then(function () { return api.put(base + '/state/start'); })
        .then(function () { log('nx-jump: started again with the fixed addresses to try'); return 'restarted'; });
    });
  }).catch(function (e) {
    warn('!! nx-jump: could not give it a fixed address (' + e.message + ')'); step('noaddr');
    if (!touched) return 'error';
    return api.put(base + '/state/start').then(function () { log('nx-jump: started again as it was'); }, function () { warn('!! nx-jump: could not start it again - start nx-jump in CML'); }).then(function () { return 'error'; });   // it was stopped (and maybe wiped): not left down
  });
}
/* nx_cml_jump_revive (2026-12-06): a jump host that has gone away (it lost its address on the LAN after some hours) is restarted:
   when no router has been read for 3 minutes after they had been, and the jump host does not answer on port 22, nx-jump alone is
   stopped and started through the API (the routers are not touched) - at most once an hour. The same way as putting the key in. */
function jumpReviveWatch(o) {
  var now = o.now || Date.now, after = o.after || 180000, gap = o.gap || 3600000, lastRevive = -Infinity, busy = false, seen = false;
  var tick = function () {
    if (busy) return Promise.resolve('busy');
    var rs = o.routers(); if (!rs.length) return Promise.resolve('none');
    var times = rs.map(function (n) { return o.lastRead(n) || 0; }), newest = Math.max.apply(null, times);
    if (newest > 0) seen = true;
    if (!seen) return Promise.resolve('never read');   // still booting, or the key is not in yet: not this
    if (now() - newest < after) return Promise.resolve('reading');
    if (now() - lastRevive < gap) return Promise.resolve('waiting an hour');
    busy = true;
    return o.reachable().then(function (ok) {
      if (ok === 'noaddr') { busy = false; return 'no address'; }   /* nx_jump_noaddr: a restart does not bring a DHCP answer */
      if (ok) { busy = false; return 'jump answers'; }
      lastRevive = now();
      return o.revive().then(function () { busy = false; return 'revived'; }, function (e) { busy = false; if (o.log) o.log('!! nx-jump could not be restarted: ' + e.message); return 'failed'; });
    }, function () { busy = false; return 'jump answers'; });
  };
  var t = o.every === 0 ? null : setInterval(tick, o.every || 20000);
  return { tick: tick, stop: function () { if (t) clearInterval(t); } };
}
function tcpAnswers(host, port, ms) {   // is anything listening there (a TCP connect, nothing sent)
  return new Promise(function (res) {
    var c = require('net').connect({ host: host, port: port });
    var done = function (v) { try { c.destroy(); } catch (e) {} res(v); };
    c.setTimeout(ms || 5000, function () { done(false); }); c.on('connect', function () { done(true); }); c.on('error', function () { done(false); });
  });
}
function restartNode(api, labId, nodeId, o) {   // stop, wait until stopped, start
  o = o || {};
  var base = '/labs/' + encodeURIComponent(labId) + '/nodes/' + encodeURIComponent(nodeId), wait = o.pollMs == null ? 2000 : o.pollMs;
  var until = function (want, tries) {
    return api.get(base).then(function (n) {
      if (want.indexOf(n.state) >= 0) return n;
      if (tries <= 0) throw new Error('nx-jump did not reach ' + want.join(' / ') + ' (it is ' + n.state + ')');
      return new Promise(function (r) { setTimeout(r, wait); }).then(function () { return until(want, tries - 1); });
    });
  };
  return api.put(base + '/state/stop').then(function () { return until(['STOPPED', 'DEFINED_ON_CORE'], 30); }).then(function () { return api.put(base + '/state/start'); });
}

/* nx_cml_setup: the places --setup keeps (no secret in them) and the questions it asks */
var SETUP_DIR = path.join(require('os').homedir(), '.network-xray'), SETUP_FILE = path.join(SETUP_DIR, 'cml.json');
function loadSetup(file) {
  try { var j = JSON.parse(fs.readFileSync(file || SETUP_FILE, 'utf8')); return j && typeof j === 'object' ? j : {}; } catch (e) { return {}; }
}
/* the environment wins; then what --setup wrote */
function setupEnv(env, cfg) {
  var out = {};
  ['host', 'user', 'ca', 'key'].forEach(function (k) {
    var e = { host: 'CML_HOST', user: 'CML_USER', ca: 'CML_CA_FILE', key: 'NX_JUMP_KEY' }[k];
    if (!env[e] && cfg[k] && typeof cfg[k] === 'string') out[e] = cfg[k];
  });
  return out;
}
function cleanHost(h) { return String(h || '').trim().replace(/^https?:\/\//i, '').replace(/\/.*$/, ''); }
function ask(q, hidden) {
  return new Promise(function (res) {
    var rl = require('readline').createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) { rl._writeToOutput = function (t) { if (/\n|\r/.test(t) || t === q) rl.output.write(t); }; }
    rl.question(q, function (a) { rl.close(); if (hidden) process.stdout.write('\n'); res(a); });
  });
}
/* the certificate this PC sees for CML, as PEM, with its fingerprint (nothing is sent) */
function peerCert(host) {
  return new Promise(function (res, rej) {
    var t = require('tls').connect({ host: host, port: 443, servername: /^[\d.]+$/.test(host) ? undefined : host, rejectUnauthorized: false, timeout: 15000 }, function () {
      var c = t.getPeerCertificate(false); t.end();
      if (!c || !c.raw) return rej(new Error('no certificate'));
      res({ pem: '-----BEGIN CERTIFICATE-----\n' + c.raw.toString('base64').match(/.{1,64}/g).join('\n') + '\n-----END CERTIFICATE-----\n',
        fp: c.fingerprint256, subject: c.subject, issuer: c.issuer });
    });
    t.on('error', rej); t.on('timeout', function () { t.destroy(new Error('no answer in 15 s')); });
  });
}
function setupKey(keyFile, log) {
  var cp = require('child_process');
  if (fs.existsSync(keyFile) && fs.existsSync(keyFile + '.pub')) { log('key: ' + keyFile + ' (already there - kept)'); }
  else {
    fs.mkdirSync(path.dirname(keyFile), { recursive: true });
    var r = cp.spawnSync('ssh-keygen', ['-t', 'ed25519', '-f', keyFile, '-N', '', '-C', 'network-xray nx-jump', '-q'], { stdio: 'inherit' });
    if (r.status !== 0) throw new Error('ssh-keygen did not make the key (is OpenSSH installed?)');
    log('key: made ' + keyFile + ' (and ' + keyFile + '.pub)');
  }
  if (process.platform === 'win32') {   // OpenSSH on Windows refuses a key others can read
    var me = cp.spawnSync('whoami', [], { encoding: 'utf8' }), who = me.status === 0 ? String(me.stdout).trim() : '';
    var r = who ? cp.spawnSync('icacls', [keyFile, '/inheritance:r', '/grant:r', who + ':F'], { encoding: 'utf8' }) : { status: 1 };
    var acl = r.status === 0 ? cp.spawnSync('icacls', [keyFile], { encoding: 'utf8' }) : null;
    var extra = acl && String(acl.stdout).split(/\r?\n/).filter(function (l) { return /:\(/.test(l) && l.toLowerCase().indexOf(who.toLowerCase() + ':') < 0; });
    if (r.status !== 0 || !acl || (extra && extra.length)) log('!! could not make ' + keyFile + ' readable by you only - in PowerShell: icacls "' + keyFile + '" /inheritance:r /grant:r "$($env:USERNAME):F"');
  } else { try { fs.chmodSync(keyFile, 384); } catch (e) { log('!! could not chmod 600 ' + keyFile + ': ' + e.message); } }
}
function runSetup() {
  if (!process.stdin.isTTY) { console.error('!! --setup asks questions: run it at a terminal'); process.exit(2); }
  var cfg = loadSetup(), log = console.log, host, user, cert;
  log('network-xray, CML setup (once). Nothing secret is kept; the password is asked when you run cml-xray.');
  return ask('CML address (like 192.0.2.10)' + (cfg.host ? ' [' + cfg.host + ']' : '') + ': ').then(function (a) {
    host = cleanHost(a) || cfg.host;
    if (!host || !SAFE_HOSTLIKE.test(host)) throw new Error('an address like 192.0.2.10 (no https://, no /)');
    return ask('CML user (the one for the CML web page)' + (cfg.user ? ' [' + cfg.user + ']' : ' [admin]') + ': ');
  }).then(function (a) {
    user = a.trim() || cfg.user || 'admin';
    return peerCert(host);
  }).then(function (c) {
    cert = c;
    var who = function (o) { return o ? [o.CN, o.O].filter(Boolean).join(', ') : '?'; };
    log('CML (' + host + ') shows this certificate:\n  SHA-256 ' + c.fp + '\n  for     ' + who(c.subject) + '\n  by      ' + who(c.issuer));
    log('Compare it with CML if you can (or: "by" is CML, or a security product you run on this PC).');
    return ask('Keep this certificate? (y/n) ');
  }).then(function (a) {
    if (!/^y/i.test(a.trim())) throw new Error('not kept - nothing was written');
    fs.mkdirSync(SETUP_DIR, { recursive: true });
    var ca = path.join(SETUP_DIR, 'cml-' + host.replace(/[^\w.-]/g, '_') + '.pem');
    fs.writeFileSync(ca, cert.pem);
    var key = cfg.key || path.join(require('os').homedir(), '.ssh', 'nx_jump');
    setupKey(key, log);
    fs.writeFileSync(SETUP_FILE, JSON.stringify({ host: host, user: user, ca: ca, key: key }, null, 2) + '\n');
    log('wrote ' + SETUP_FILE + ' (address, user, certificate file, key file - no password)');
    return ask('CML password for ' + user + ' (to try the login now; not kept): ', true).then(function (p) {
      var api = apiClient(host, user, p, fs.readFileSync(ca), false);
      return api.get('/labs').then(function (ids) { log('login: ok (' + (ids || []).length + ' labs)'); },
        function (e) { log('login: ' + e.message + ' - the setup is kept; check the user / password'); });
    });
  }).then(function () {
    log('next: start your lab in CML, then: node cml-xray.js --check --lab "<its title>"  and  node cml-xray.js --lab "<its title>"');
    log('      to hand out a lab of your own instead: node scripts/cml-pack.js mgmt first (no CML needed for that step) - docs/cml-pack.md');
  }, function (e) { console.error('!! ' + e.message); process.exitCode = 1; });
}
var SAFE_HOSTLIKE = /^[A-Za-z0-9.:\[\]-]{1,253}$/;

/* nx_cml_check: the checks before a start, in order; a check after a failed one is not run. Each line: ok / fail, a number the
   guide's table uses, what was found and how to fix it. Reads only (API GETs and the key file). */
var CHECK_FIX = {
  C1: 'CML_HOST is the address only (no https://, no /) and CML is running',
  C2: 'run node cml-xray.js --save-cert cml.pem again and compare the fingerprint with CML; then CML_CA_FILE=cml.pem',
  C3: 'CML_USER / CML_PASSWORD are the ones for the CML web page',
  C4: 'import the lab in CML, or check its title',
  C5: 'delete the older one in CML (Stop, Wipe, Delete), or pick one with --lab-id',
  C6: 'Start it in CML, then wait 1-3 minutes',
  C7: 'stop the other labs in CML (CML-Free counts the nodes of all labs)',
  C8: 'import lab.yaml (with the management network), not lab-plain.yaml - or add it: node scripts/cml-pack.js mgmt',
  C9: 'NX_JUMP_KEY = your private key file, with its .pub next to it, readable by you only (chmod 600)'
};
function runCheck(api, o) {
  o = o || {};
  var out = [], fsx = o.fs || fs, env = o.env || process.env, lab = null;
  var ok = function (n, t) { out.push({ ok: true, n: n, text: t }); };
  var bad = function (n, t) { out.push({ ok: false, n: n, text: t, fix: CHECK_FIX[n] }); throw { checkStop: true }; };
  var certErr = function (e) { return /certificate|self[- ]signed|unable to verify|CERT_|altname|pinned|fingerprint/i.test((e && (e.code || '')) + ' ' + (e && e.message || '')); };
  return Promise.resolve().then(function () {
    return api.ping().then(function () { ok('C1', 'CML answers at ' + (o.host || 'CML_HOST')); ok('C2', 'its certificate is accepted'); },
      function (e) { if (certErr(e)) { ok('C1', 'CML answers at ' + (o.host || 'CML_HOST')); bad('C2', 'the CML certificate is not the one you saved (' + String(e.message).split(' - ')[0] + ')'); } bad('C1', 'cannot reach CML at ' + (o.host || 'CML_HOST') + ' (' + e.message + ')'); });
  }).then(function () {
    return api.get('/labs').then(function () { ok('C3', 'logged in as ' + (o.user || 'CML_USER')); },
      function (e) { if (/login failed|HTTP 40[13]/.test(e.message)) bad('C3', 'CML did not accept the user or the password'); bad('C1', 'CML did not answer: ' + e.message); });
  }).then(function () {
    return findLab(api, o.lab, o.labId).then(function (l) { lab = l; ok(o.labId ? 'C4' : 'C5', 'the lab ' + JSON.stringify(l.title) + ' (' + l.id + ')'); },
      function (e) { var m = /^\[(C[45])\] (.*)$/.exec(e.message); if (m) bad(m[1], m[2]); bad('C4', e.message); });
  }).then(function () {
    return api.get('/labs/' + encodeURIComponent(lab.id) + '/state').then(function (st) {
      if (!/^(STARTED|BOOTED)$/.test(String(st))) bad('C6', 'the lab is not started (' + st + ')');
      ok('C6', 'the lab is started');
    });
  }).then(function () {
    return api.get('/labs/' + encodeURIComponent(lab.id) + '/nodes?data=true').then(function (nodes) {
      var down = (nodes || []).filter(function (n) { return n && n.node_definition !== 'unmanaged_switch' && n.node_definition !== 'external_connector' && n.state !== 'BOOTED'; });
      if (!down.length) return ok('C7', 'every node is up');
      return api.get('/labs').then(function (ids) {
        return Promise.all((ids || []).filter(function (x) { return x !== lab.id; }).map(function (x) { return api.get('/labs/' + encodeURIComponent(x)).then(function (l) { return l; }, function () { return null; }); }));
      }).then(function (others) {
        var run = others.filter(function (l) { return l && /^(STARTED|BOOTED)$/.test(String(l.state)); }).map(function (l) { return JSON.stringify(l.lab_title || l.title || ''); });
        var names = down.map(function (n) { return n.label + ' ' + n.state; }).join(', ');
        if (run.length) bad('C7', 'not up: ' + names + ' - other labs are running: ' + run.join(', '));
        ok('C7', 'still starting: ' + names + ' (no other lab runs - wait a minute)');
      });
    });
  }).then(function () {
    return api.get('/labs/' + encodeURIComponent(lab.id) + '/topology').then(function (topo) {
      var mg = mgmtParts(topo);
      if (!mg.jump) bad('C8', 'the lab has no nx-jump (no management network)');
      ok('C8', 'nx-jump and the management network are there');
      return api.get('/labs/' + encodeURIComponent(lab.id) + '/nodes/' + encodeURIComponent(mg.jumpId));
    });
  }).then(function (jn) {
    var c = jn && jn.configuration, txt = Array.isArray(c) ? c.map(function (x) { return x && x.content || ''; }).join('\n') : String(c || '');
    var needsKey = /<your public key>|<あなたの公開鍵>/.test(txt), key = env.NX_JUMP_KEY;
    if (!key) {
      if (needsKey) bad('C9', 'nx-jump still says <your public key> and NX_JUMP_KEY is not set');
      return ok('C9', 'nx-jump has a key (your ssh agent or ~/.ssh keys are used)');
    }
    var st; try { st = fsx.statSync(key); } catch (e) { bad('C9', 'the key file is missing: ' + key); }
    if (!fsx.existsSync(key + '.pub')) bad('C9', 'no ' + key + '.pub next to the key file');
    if (process.platform !== 'win32' && st && (st.mode & 0o077)) bad('C9', 'others can read ' + key + ' (ssh refuses it)');
    ok('C9', 'the key ' + key + (needsKey ? ' (cml-xray puts its .pub into nx-jump)' : ''));
  }).then(function () { return { ok: true, lines: out, lab: lab }; }, function (e) {
    if (!e || !e.checkStop) out.push({ ok: false, n: 'C1', text: String(e && e.message || e), fix: CHECK_FIX.C1 });
    return { ok: false, lines: out, lab: lab };
  });
}
function checkText(r, title) {
  var all = ['C1', 'C2', 'C3', 'C5', 'C6', 'C7', 'C8', 'C9'], seen = {}, L = [];
  r.lines.forEach(function (x) {
    seen[x.n] = 1; if (x.n === 'C4') seen.C5 = 1; if (x.n === 'C5') seen.C4 = 1;
    L.push((x.ok ? 'ok   ' : 'FAIL ') + '[' + x.n + '] ' + x.text); if (!x.ok) { L.push('      fix: ' + x.fix); L.push('      more: https://github.com/rclab-dev/network-xray/blob/main/docs/cml-faq.md#' + x.n.toLowerCase()); }   /* nx_cml_faq */
  });
  all.forEach(function (n) { if (!seen[n]) L.push('-    [' + n + '] (not checked)'); });
  L.push(r.ok ? 'ready: node cml-xray.js --lab ' + JSON.stringify(title || (r.lab && r.lab.title) || '<title>') : 'not ready: fix the FAIL line first, then run --check again');
  return L.join('\n');
}

/* nx_cml_snapshot: what must stay the same before a state is kept - the routes and the neighbors, not the timers in them */
function snapKey(states, nodes) {
  var parts = [];
  for (var k = 0; k < nodes.length; k++) {
    var s = states && states[nodes[k]];
    if (!s || s.nx_unread || s.success === false) return null;
    parts.push(nodes[k] + '#' + [
      (s.routing_table || []).map(function (r) { return [r.prefix, r.next_hop, r.out_iface, r.protocol, r.selected].join('|'); }).sort().join(','),
      (s.bgp_neighbors || []).map(function (b) { return [b.ip, b.state, b.pfx_rcvd].join('|'); }).sort().join(','),
      (s.ospf_neighbors || []).map(function (o) { return [o.neighbor_id || o.router_id || o.id, o.state || o.full, o.iface || o.interface].join('|'); }).sort().join(','),
      String(s.full_count != null ? s.full_count : '')
    ].join(';'));
  }
  return parts.join('\n');
}
function snapWatch(get, nodes, o, done) {   // get() -> the last states; done(err, states) once
  var key = null, since = 0, t0 = Date.now(), over = false;
  var tick = setInterval(function () {
    var st = get(), k = snapKey(st, nodes), now = Date.now();
    if (k === null || k !== key) { key = k; since = now; }
    if (k !== null && now - since >= o.settle * 1000) { clearInterval(tick); over = true; return done(null, st); }
    if (now - t0 >= o.timeout * 1000) {
      clearInterval(tick); over = true;
      var unread = nodes.filter(function (n) { var s = st && st[n]; return !s || s.nx_unread || s.success === false; });
      done(new Error(unread.length ? 'not read in ' + o.timeout + ' s: ' + unread.join(', ') : 'the routes kept changing for ' + o.timeout + ' s'));
    }
  }, o.every || 2000);
  return { stop: function () { if (!over) clearInterval(tick); } };
}

// ---- main ------------------------------------------------------------------------------------------------------------
if (require.main === module && argv.indexOf('--self-test') >= 0) selfTest();
else if (require.main === module) {
  if (opt.setup) { runSetup(); return; }   /* nx_cml_setup */
  Object.assign(process.env, setupEnv(process.env, loadSetup()));   /* nx_cml_setup: the places --setup kept, unless the environment says otherwise */
  var host = process.env.CML_HOST, user = process.env.CML_USER, pass = process.env.CML_PASSWORD;
  if (!opt.saveCert && host && user && !pass && process.stdin.isTTY) {   /* nx_cml_setup: asked, then this same run again with it in the environment only */
    ask('CML password for ' + user + '@' + host + ': ', true).then(function (p) {
      var ch = require('child_process').spawn(process.execPath, process.argv.slice(1), { stdio: 'inherit', env: Object.assign({}, process.env, { CML_PASSWORD: p }) });
      ['SIGINT', 'SIGTERM', 'SIGBREAK', 'SIGHUP'].forEach(function (sig) { try { process.on(sig, function () { if (process.platform !== 'win32') try { ch.kill(sig); } catch (e) {} }); } catch (e) {} });   // Ctrl+C reaches the run below too; other signals are passed on
      ch.on('exit', function (c) { process.exit(c == null ? 1 : c); });
    });
    return;
  }
  if (opt.saveCert) {   /* nx_cml_pin: what this PC sees (a security product that looks into HTTPS shows its own - that is the one to keep) */
    if (!host) { console.error('!! set CML_HOST'); process.exit(2); }
    var sa = pinnedAgent(null, [], host, function (c) {
      var pem = '-----BEGIN CERTIFICATE-----\n' + c.raw.toString('base64').match(/.{1,64}/g).join('\n') + '\n-----END CERTIFICATE-----\n';
      try { fs.writeFileSync(opt.saveCert, pem); } catch (e) { console.error('!! --save-cert: ' + e.message); process.exit(2); }
      var who = function (o) { return o ? [o.CN, o.O].filter(Boolean).join(', ') : '?'; };
      console.log('saved the certificate CML (' + host + ') shows to this PC: ' + opt.saveCert);
      console.log('  SHA-256 ' + c.fingerprint256 + '\n  for     ' + who(c.subject) + '\n  by      ' + who(c.issuer));
      console.log('Use it: CML_CA_FILE=' + opt.saveCert + ' (no --insecure). If "by" is not CML (Cisco) or a security product you run, do not use it.');
      process.exit(0);
    });
    var sq = https.request({ host: host, port: 443, path: '/', method: 'GET', agent: sa }, function () {});
    sq.on('error', function (e) { if (e.message !== 'saved') { console.error('!! ' + host + ': ' + e.message); process.exit(1); } });
    sq.end();
  }
  else {
  if (!host || !user || !pass) { console.error('!! set CML_HOST, CML_USER and CML_PASSWORD in the environment (the password is never taken from the command line)'); process.exit(2); }
  if (!opt.lab && !opt.labId) { console.error('!! --lab "<the CML lab title>" is required'); usage(2); }
  var ca = null;
  if (process.env.CML_CA_FILE) { try { ca = fs.readFileSync(process.env.CML_CA_FILE); } catch (e) { console.error('!! CML_CA_FILE: ' + e.message); process.exit(2); } }
  var api = apiClient(host, user, pass, ca, opt.insecure);
  if (opt.check) {   /* nx_cml_check */
    runCheck(api, { host: host, user: user, lab: opt.lab, labId: opt.labId }).then(function (r) { console.log(checkText(r, opt.lab)); process.exit(r.ok ? 0 : 1); });
    return;
  }
  var view = null, lab = null, onPos = null;
  var refresh = function () {
    return api.get('/labs/' + encodeURIComponent(lab.id) + '/topology').then(function (topo) {
      var t = toClabData(topo), sk = t.skipped.join(', ');
      if (sk && (!view || view.skippedMsg !== sk)) console.error('!! left out (the name is not a plain name): ' + sk);
      if (onPos && view && JSON.stringify(view.pos) !== JSON.stringify(t.pos)) setTimeout(onPos, 0);   /* nx_cml_lock */
      view = { name: lab.title, data: t.data, adj: t.adj, defs: t.defs, ids: t.ids, pos: t.pos, skippedMsg: sk, mgmt: t.mgmt, cfgs: t.cfgs };   /* nx_cml_xy */   /* nx_cml_share: ids */   /* nx_cml_ssh: mgmt, cfgs */
      return view;
    });
  };
  findLab(api, opt.lab, opt.labId, askPick).then(function (l) { lab = l; return refresh(); }).then(function (v) {
    var ios = Object.keys(v.defs).filter(function (n) { return IOS_DEFS.indexOf(v.defs[n]) >= 0; });
    console.log('lab ' + JSON.stringify(lab.title) + ' (' + lab.id + '): ' + v.data.nodes.length + ' nodes, ' + v.data.links.length + ' links; IOS nodes: ' + (ios.join(', ') || 'none'));
    if (opt.once) { console.log(JSON.stringify({ data: v.data, adjacency: v.adj }, null, 1)); return; }
    fs.mkdirSync(path.resolve(opt.out), { recursive: true });
    try { fs.unlinkSync(path.join(path.resolve(opt.out), 'xray-states.js')); } catch (e) {}   // no state from an earlier run on the page
    var prob = loadProblem(opt.problem, lab.title);   /* nx_cml_problem */
    if (prob) { serve.problem = prob.text; console.log('problem: ' + prob.file + (prob.check ? ' (the band + "Solved" when its check passes)' : ' (the band; no check in it)')); }
    serve(function () { return view; });
    setInterval(function () { refresh().catch(function (e) { console.error('!! topology: ' + e.message); }); }, POS_EVERY_S * 1000);   // nx_cml_follow: CML's layout within seconds (nodes / links added: on the next page load)
    if (opt.noState || !ios.length) return;
    if (opt.proto && !/^(ospf|bgp)$/.test(opt.proto)) { console.error('!! --proto ospf or bgp'); process.exit(2); }
    var ap, cfgC = { proto: opt.proto, interval: opt.interval, out: opt.out, noJson: !!opt.noJson, problem: prob ? prob.xp : null };
    if (!opt.console) {   /* nx_cml_ssh: the default - SSH on the management network; the consoles are left alone */
      var s = sshPlanner(api, lab, function () { return view; }, opt);
      if (!s) process.exit(2);
      ap = sshAskpass(); s.askpass = ap.file; s.known = ap.known; cfgC.ssh = s;
    } else {
      if (!SAFE_NAME.test(lab.title)) console.error('!! the lab title ' + JSON.stringify(lab.title) + ' has characters other than letters, digits, _ . - : the console server may not open it - rename the lab');
      if (opt.enableEnv && !process.env[opt.enableEnv]) { console.error('!! --enable-env ' + opt.enableEnv + ': that variable is not set'); process.exit(2); }
      console.log('!! --console: the show commands are typed on the CML consoles - you will see them there. Use the Pause button while you work on a console.');   /* nx_cml_ssh */
      ap = makeAskpass('CML_PASSWORD');
      Object.assign(cfgC, { host: host, user: user, askpass: ap.file, insecure: opt.insecure, enablePassword: opt.enableEnv ? process.env[opt.enableEnv] : null,
        quietWait: opt.quietWait, consoleLog: function (n) { var id = view.ids && view.ids[n]; return id ? api.get('/labs/' + encodeURIComponent(lab.id) + '/nodes/' + encodeURIComponent(id) + '/consoles/0/log?lines=5') : Promise.reject(new Error('no id')); } });   /* nx_cml_share */
    }
    var col = new Collector(function () { return view; }, lab.title, cfgC);
    onPos = function () { col.posMoved(); };   /* nx_cml_lock */
    if (cfgC.ssh) ios.forEach(function (n) { cfgC.ssh.plan(n).then(function (p) { if (p.ip) console.log('   ' + n + ': SSH ' + cfgC.ssh.user + '@' + p.ip + (opt.jump ? ' via ' + opt.jump : ' via nx-jump')); }); });   /* nx_cml_ssh: the not-read ones are said by the first round */
    if (/^(127\.|::1$|localhost$)/.test(opt.listen)) { serve.control = function (on) { col.setPaused(on); console.log(on ? 'paused: nothing is sent to the routers' : 'resumed'); };   /* nx_cml_pause: written at once */ renderPage.pauseBar = true; renderPage.pauseVia = opt.console ? 'console' : 'ssh'; }   /* nx_cml_share: local page only */
    /* nx_cml_stop: every way of ending stops the ssh children, removes the askpass helper and exits (a second Ctrl+C: at once) */
    var stopping = false;
    var bye = function () {
      if (stopping) { process.exit(1); }
      stopping = true; console.log(opt.console ? 'stopping (closing the CML consoles)...' : 'stopping...');
      try { col.stop(); } catch (e) {}
      ap.cleanup();
      setTimeout(function () { process.exit(process.exitCode || 0); }, 300);   // let the ssh children go first
    };
    ['SIGINT', 'SIGTERM', 'SIGBREAK', 'SIGHUP'].forEach(function (sig) { try { process.on(sig, bye); } catch (e) {} });
    if (process.stdin.isTTY) { process.stdin.on('data', function (d) { if (String(d).indexOf('\u0003') >= 0) bye(); }); process.stdin.resume(); }   // raw-mode Ctrl+C
    process.on('exit', function () { ap.cleanup(); });   // also when the process is ended another way (the helper holds no secret, but it is not left behind)
    /* nx_cml_stop_with_lab */
    labStopWatch(function () {
      return api.get('/labs/' + encodeURIComponent(lab.id) + '/state').then(function (st) { return String(st); }, function (e) { if (/HTTP 404/.test(e.message)) return 'GONE'; throw e; });
    }, function (st) {
      console.log('the lab was ' + (st === 'GONE' ? 'deleted' : 'stopped') + ' in CML - stopping too');
      bye();
    }, { onIdle: function () { console.log('[C6] the lab is not started - Start it in CML (cml-xray waits and reads it once it runs)'); } }).tick();
    if (opt.snapshot) {   /* nx_cml_snapshot: keep one settled state and end the same way as Ctrl+C */
      var settle = opt.settle != null ? opt.settle : 30, tmo = opt.snapTimeout || 900;
      console.log('snapshot: waiting until ' + ios.join(', ') + ' are read and stay the same for ' + settle + ' s (at most ' + tmo + ' s)');
      snapWatch(function () { return col.lastW && col.lastW.states; }, ios, { settle: settle, timeout: tmo }, function (err, st) {
        if (err) { console.error('!! snapshot: ' + err.message); process.exitCode = 1; return bye(); }
        try { fs.writeFileSync(opt.snapshot, 'window.LIVE_STATES = ' + JSON.stringify(st) + ';\n'); }
        catch (e) { console.error('!! --snapshot: ' + e.message); process.exitCode = 2; return bye(); }
        console.log('snapshot: ' + opt.snapshot + ' (' + ios.length + ' routers)');
        bye();
      });
    }
    console.log('reading ' + ios.join(', ') + (opt.console ? ' over the CML console' : ' over SSH on the management network') + ' every ' + opt.interval + ' s (show commands only)');
    var jid = !opt.console && !opt.jump && view.mgmt && view.mgmt.jumpId;   /* nx_cml_jumpkey: the key first, then the first read (the jump host's address comes after its restart) */
    (jid ? fillJumpKey(api, lab, jid, process.env.NX_JUMP_KEY || '', { onStep: function (s, m) { col.setJumpNote(s, m); } }) : Promise.resolve()).then(function () { col.loop(); });
    if (jid) {   /* nx_jump_static: once per run; busy (true) until nx-jump is back with the addresses to try */
      var stTried = false, stBusy = false, stFirst = 0, stLast = 0;
      cfgC.ssh.onNoAddr = function () {
        if (stTried) return stBusy;
        var t = Date.now(); if (t - stLast > 60000) stFirst = t; stLast = t;   // a new spell without an address (an address came back in between)
        if (t - stFirst < 90000) return true;   // a short gap in DHCP (a lease being renewed) is not acted on: ip=none for 90 s first
        stTried = stBusy = true;
        jumpStatic(api, lab, jid, host, { onStep: function (s2, m2) { col.setJumpNote(s2, m2); } }).then(function (r) {
          if (r !== 'restarted') col.setJumpNote('noaddr', '');
          setTimeout(function () { stBusy = false; cfgC.ssh.failed(); }, r === 'restarted' ? 60000 : 0);   // its boot, the 10 DHCP tries and the arping
        });
        return true;
      };
    }
    if (jid) jumpReviveWatch({   /* nx_cml_jump_revive */
      routers: function () { return col.paused ? [] : ios; },   // paused: nothing is read on purpose
      lastRead: function (n) { var t = col.lastAt && col.lastAt[n]; return t ? Date.parse(t) : 0; },
      reachable: function () { cfgC.ssh.failed(); return cfgC.ssh.jumpHost().then(function (j) { return j ? tcpAnswers(j.host, 22, 5000) : (cfgC.ssh.noAddr() ? 'noaddr' : false); }); },   // the newest NX-JUMP ip= first: a moved jump host is followed, not restarted
      revive: function () {
        console.log('nx-jump: no router has been read for 3 minutes and the jump host does not answer - restarting nx-jump (the routers keep running)');
        col.setJumpNote('revived', '');
        return restartNode(api, lab.id, jid).then(function () { cfgC.ssh.failed(); });
      },
      log: function (t) { console.error(t); }
    });
  }).catch(function (e) { console.error('!! ' + e.message); process.exit(1); });
  }   // nx_cml_pin: not --save-cert
}

module.exports = { ask: ask, JUMP_JS: JUMP_JS, jumpReviveWatch: jumpReviveWatch, jumpStatic: jumpStatic, filledByUs: filledByUs, staticCandidates: staticCandidates, restartNode: restartNode, tcpAnswers: tcpAnswers, loadSetup: loadSetup, setupEnv: setupEnv, cleanHost: cleanHost, runCheck: runCheck, checkText: checkText, labStopWatch: labStopWatch, findLab: findLab, snapKey: snapKey, snapWatch: snapWatch, applyOutside: applyOutside, KIND: KIND, IOS_DEFS: IOS_DEFS, toClabData: toClabData, renderPage: renderPage,
  SshLine: SshLine, sshAskpass: sshAskpass, sshPlanner: sshPlanner, mgmtAddress: mgmtAddress, loadProblem: loadProblem, fillJumpKey: fillJumpKey, hostAllowed: hostAllowed, staticAllowed: staticAllowed, Collector: Collector, Console: Console, outsideFeatures: outsideFeatures };   /* nx_cml_ssh */   /* nx_cml_problem */
