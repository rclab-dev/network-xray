#!/usr/bin/env node
/* gen_compose_bundle.js — turn a containerlab lab into a self-contained `docker compose up` X-Ray
 * bundle (β compose-native FRR + socketless collector + live auto-follow).
 *   usage: node gen_compose_bundle.js <lab.clab.yml> <cfg-src-dir> <assets-dir> <out-dir>
 *     lab.clab.yml : containerlab topology (nodes + links)
 *     cfg-src-dir  : dir with <node>/frr.conf + <node>/daemons (e.g. examples/q21-bgp-lp)
 *     assets-dir   : network-xray checkout (engine + collector scripts + teal template)
 *     out-dir      : bundle output
 * Emits: compose.yml, <node>/{frr.conf(eth-stanza dropped),daemons}, web/(teal index.html + engine),
 *        collector/(Dockerfile+watch.sh+patched clab-collect.js+orchestrator+topo), server/(static), README.md
 */
var fs = require('fs'), path = require('path');
var A = process.argv;
var _cli = process.argv.slice(2);
if (_cli.indexOf('-h') >= 0 || _cli.indexOf('--help') >= 0) { console.log('usage: node scripts/gen_compose_bundle.js <lab.clab.yml> <cfg-src-dir> <assets-dir> <out-dir>\n  build a `docker compose up` X-Ray bundle from a containerlab lab\n  lab.clab.yml  containerlab topology (nodes + links)\n  cfg-src-dir   dir with <node>/frr.conf + <node>/daemons (e.g. examples/q21-bgp-lp)\n  assets-dir    network-xray checkout (engine + collector scripts)\n  out-dir       bundle output\n  -h, --help    show this help'); process.exit(0); }
var _badOpt = _cli.filter(function (s) { return s.charAt(0) === '-' && s.length > 1; })[0];
if (_badOpt) { console.error('gen_compose_bundle.js: unknown option: ' + _badOpt + "\nTry 'node scripts/gen_compose_bundle.js --help'."); process.exit(2); }
if (A.length < 6) { console.error('usage: gen_compose_bundle.js <lab.clab.yml> <cfg-src-dir> <assets-dir> <out-dir>'); process.exit(2); }
var CLAB = A[2], CFG = A[3], NX = A[4], OUT = A[5];

function rd(f) { return fs.readFileSync(f, 'utf8'); }
function wr(f, s) { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); }

// ---- 1) parse clab.yml: name + nodes + links ----
var clabTxt = rd(CLAB);
var labName = (clabTxt.match(/^name:\s*(\S+)/m) || [])[1] || 'xray-lab';
var proto = /router bgp/i.test(rd(path.join(CFG, fs.readdirSync(CFG).filter(function (d) { return fs.existsSync(path.join(CFG, d, 'frr.conf')); })[0], 'frr.conf'))) ? 'bgp' : 'ospf';
var linkRe = /endpoints:\s*\[\s*"([^:"]+):([^"\]]+)"\s*,\s*"([^:"]+):([^"\]]+)"\s*\]/g, m;
var links = [], nodeSet = {};
while ((m = linkRe.exec(clabTxt))) { links.push({ a: m[1], ai: m[2], b: m[3], bi: m[4] }); nodeSet[m[1]] = 1; nodeSet[m[3]] = 1; }
var nodes = Object.keys(nodeSet).sort();
if (!nodes.length) { console.error('!! no links/nodes parsed from ' + CLAB); process.exit(1); }
/* nx_no_shell (2026-10-17): the names go into reload.sh, compose file and service names -> plain names only */
var _SAFE = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,62}$/, _SAFE_IF = /^[A-Za-z0-9][A-Za-z0-9_.\/-]{0,62}$/;
var _bad = [labName].concat(nodes).filter(function (s) { return !_SAFE.test(s); })
  .concat([].concat.apply([], links.map(function (l) { return [l.ai, l.bi]; })).filter(function (s) { return !_SAFE_IF.test(s); }));
if (_bad.length) { console.error('!! names that are not plain names (letters, digits, _ . -): ' + _bad.map(function (s) { return JSON.stringify(s.slice(0, 80)); }).join(', ')); process.exit(1); }

// ---- 2) per-node interface IPs + OSPF area from frr.conf (per `interface` stanza) ----
var ifip = {};   // ifip[node][iface] = { ip, plen, ospfArea }
nodes.forEach(function (n) {
  ifip[n] = {};
  var cf = path.join(CFG, n, 'frr.conf'); if (!fs.existsSync(cf)) return;
  var curIf = null;
  rd(cf).split('\n').forEach(function (line) {
    var mi = line.match(/^\s*interface\s+(\S+)/);
    if (mi) { curIf = mi[1]; ifip[n][curIf] = ifip[n][curIf] || {}; return; }
    if (/^\S/.test(line) || /^\s*(exit|!)\s*$/.test(line)) { curIf = null; return; }
    if (!curIf) return;
    var ma = line.match(/^\s*ip address\s+([0-9.]+)\/(\d+)/); if (ma) { ifip[n][curIf].ip = ma[1]; ifip[n][curIf].plen = ma[2]; }
    var mo = line.match(/^\s*ip ospf area\s+(\S+)/); if (mo) ifip[n][curIf].ospfArea = mo[1];
  });
});

// ---- 3) networks per link (subnet from the interface /24) ----
function net24(ip) { return ip.split('.').slice(0, 3).join('.'); }
var networks = {}, nodeNets = {};   // nodeNets[node] = [{net, ip}]
nodes.forEach(function (n) { nodeNets[n] = []; });
links.forEach(function (l, i) {
  var ipA = (ifip[l.a] || {})[l.ai], ipB = (ifip[l.b] || {})[l.bi];
  if (!ipA || !ipB) { console.error('  ! link ' + l.a + ':' + l.ai + '<->' + l.b + ':' + l.bi + ' missing IP in frr.conf'); return; }
  var netName = 'net_' + l.a + '_' + l.b;
  var sub = net24(ipA.ip) + '.0/' + ipA.plen;
  networks[netName] = sub;
  nodeNets[l.a].push({ net: netName, ip: ipA.ip, origIf: l.ai });
  nodeNets[l.b].push({ net: netName, ip: ipB.ip, origIf: l.bi });
});

// ---- 4) compose frr.conf transform (works for BGP & OSPF):
//   - DROP the original clab `interface eth<N>` stanzas entirely (clab iface names/IPs don't apply in compose;
//     docker assigns IPs, frr learns them from the kernel). Keep loopback (lo) + router/route-map sections.
//   - For OSPF, RE-EMIT `interface eth<i> / ip ospf area <A>` using the DOCKER iface name eth<i>, where i is
//     the link's index in this node's networks list (docker names data ifaces eth0,eth1,... in that order),
//     and <A> is the OSPF area captured from the original clab interface. (Subnet `network` stmt is unreliable
//     on FRR 8.4; per-iface `ip ospf area` on the real docker name works.)
function transformFrrConf(n, txt) {
  var out = [], inEth = false;
  txt.split('\n').forEach(function (line) {
    var mi = line.match(/^\s*interface\s+(\S+)/);
    if (mi) { inEth = /^eth\d+$/.test(mi[1]); if (inEth) return; out.push(line); return; }
    if (inEth) {
      if (/^\s*(exit|!)\s*$/.test(line)) { inEth = false; return; }   // drop the stanza terminator too
      if (/^\S/.test(line)) { inEth = false; out.push(line); return; } // next top-level section -> keep
      return;                                                          // drop indented eth-stanza lines
    }
    out.push(line);
  });
  var res = out.join('\n');
  // re-emit OSPF per-interface on docker names (eth<i> = index in networks list)
  var ospfIfaces = (nodeNets[n] || []).map(function (x, i) {
    var oa = (ifip[n][x.origIf] || {}).ospfArea; return oa != null ? 'interface eth' + i + '\n ip ospf area ' + oa + '\nexit' : null;
  }).filter(Boolean);
  if (ospfIfaces.length) res = res.replace(/\n(end\s*)?$/, '') + '\n!\n' + ospfIfaces.join('\n!\n') + '\n!\nend\n';   // append OSPF iface config on docker names
  return res;
}
nodes.forEach(function (n) {
  var cf = path.join(CFG, n, 'frr.conf');
  if (fs.existsSync(cf)) wr(path.join(OUT, n, 'frr.conf'), transformFrrConf(n, rd(cf)));
  var df = path.join(CFG, n, 'daemons');
  if (fs.existsSync(df)) wr(path.join(OUT, n, 'daemons'), rd(df));
  wr(path.join(OUT, n, 'vtysh.conf'), 'service integrated-vtysh-config\n');   // silence "can't open vtysh.conf" (dir-mounted /etc/frr)
});

// ---- 5) compose.yml ----
var svc = nodes.map(function (n) {
  var nets = nodeNets[n].map(function (x) { return '        ' + x.net + ': { ipv4_address: ' + x.ip + ' }'; }).join('\n');
  return [
    '  ' + n + ':',
    '    image: frrouting/frr@sha256:990e83490108b686fd6df3b1cafa6bdbb2714acb00eedb9a89693946f46f45ce',
    '    hostname: ' + n,
    '    cap_add: [NET_ADMIN, SYS_ADMIN, NET_RAW]',
    '    sysctls: [net.ipv4.ip_forward=1]',
    // dir-mount (not file-mount) so `sed -i`/editor saves that replace the inode are still seen -> "edit frr.conf + reload" works
    '    volumes: [./' + n + ':/etc/frr, frrsock_' + n + ':/var/run/frr]',
    '    networks:',
    nets
  ].join('\n');
}).join('\n');
var socksMounts = nodes.map(function (n) { return '      - frrsock_' + n + ':/socks/' + n; }).join('\n');
// gateway = <net>.254 so a router using .1/.2 never collides with docker's default bridge gateway (.1)
var netDefs = Object.keys(networks).map(function (nm) { var gw = net24(networks[nm].split('/')[0]) + '.254'; return '  ' + nm + ': { driver: bridge, ipam: { config: [{ subnet: ' + networks[nm] + ', gateway: ' + gw + ' }] } }'; }).join('\n');
var volDefs = nodes.map(function (n) { return '  frrsock_' + n + ': {}'; }).join('\n');
var compose = [
  '# X-Ray live bundle — `docker compose up` (no containerlab, no host node, no docker socket).',
  'name: ' + labName,
  'services:',
  svc,
  '  collector:',
  '    build: ./collector',
  '    depends_on: [' + nodes.join(', ') + ']',
  '    volumes:',
  socksMounts,
  '      - ./web:/web',
  '  graph:',
  '    build: ./server',
  '    depends_on: [collector]',
  '    ports: ["127.0.0.1:8080:8080"]   # this machine only; "8080:8080" opens it to other machines (no login)',
  '    volumes: [./web:/web]',
  'networks:',
  netDefs,
  'volumes:',
  volDefs,
  ''
].join('\n');
wr(path.join(OUT, 'compose.yml'), compose);

// ---- 6) topo.json (overview clab-data) ----
var topo = {
  nodes: nodes.map(function (n) { return { name: n, image: 'frrouting/frr@sha256:990e83490108b686fd6df3b1cafa6bdbb2714acb00eedb9a89693946f46f45ce', kind: 'linux', state: 'running/Up', ipv4_address: '', ipv6_address: '' }; }),
  links: links.map(function (l) { return { source: l.a, source_endpoint: l.ai, target: l.b, target_endpoint: l.bi }; })
};

// ---- 7) web/: teal template filled + engine + auto-follow toggle ----
var html = rd(path.join(NX, 'xray-graph.html'));
html = html.split('{{ .Name }}').join(labName).split('{{ .Data }}').join(JSON.stringify(topo));
// compose bundle wording: this is pure docker compose (no containerlab). Rewrite the teal template's
// containerlab-specific copy so the page doesn't contradict the "no containerlab needed" pitch. Hits
// both the inline data-i18n defaults and the JS I18N dict (same strings). The upstream containerlab
// graph template keeps its own wording — only the compose bundle is rewritten here.
html = html
  .split('(containerlab × X-Ray DeepDive)').join('(docker compose × X-Ray DeepDive)')
  .split('(containerlab × X-Ray ディープダイブ)').join('(docker compose × X-Ray ディープダイブ)')
  .split('your containerlab topology').join('your topology')
  .split('あなたの containerlab トポロジ').join('あなたのトポロジ');
// Auto-refresh toggle label i18n: add a dict key the injected toggle references (EN/JA).
html = html.replace(/(\ben:\s*\{)/, "$1 autorefresh: 'Auto-refresh',").replace(/(\bja:\s*\{)/, "$1 autorefresh: '自動更新',");
// BGP decision accordion timing: the template calls setBgpTable right after openDeepDiveFor, but the
// cylinder (de-re-panel) isn't laid out yet, so _paintBgpTable early-returns and the engine's built-in
// BGP table (no "See all decision steps") stays instead of the api accordion. Re-fire setBgpTable once
// the cylinder settles so the accordion (per-prefix decision + See-all) renders. Idempotent repaint.
html = html.replace(
  "window.xrayCore.setBgpTable(function(st){ return (st && st.bgp_routes) || []; });",
  "(function(){var _sb=function(){window.xrayCore.setBgpTable(function(st){return (st && st.bgp_routes)||[];});};_sb();try{requestAnimationFrame(function(){requestAnimationFrame(_sb);});}catch(e){}[120,400,900].forEach(function(d){setTimeout(_sb,d);});})();"
);
// auto-follow ON/OFF: gate the state-poll setInterval on a global flag (default ON)
var _afRe = /setInterval\(function\(\)\s*\{(\s*if \(document\.hidden\) return;)/;   // nx_states_sig (v1.1.8): the poll starts with the hidden-tab check
if (!_afRe.test(html)) { console.error('gen_compose_bundle.js: the state-poll setInterval in xray-graph.html was not found (auto-follow gate)'); process.exit(1); }
html = html.replace(_afRe, "setInterval(function(){ if(window.__xrayAutoFollow===false)return;$1");
// on a state change, also FULL-re-render the open node so the BGP table (rendered on open) follows too
// (applyState alone updates the RE panel/arrow but not the BGP-table detail panel)
html = html.replace(/window\.xrayCore\.applyState\(st\);\s*window\._xrayArrowFollow\(st\);/,
  "window.xrayCore.applyState(st); window._xrayArrowFollow(st); if(window.__xrayShowNode)window.__xrayShowNode(n);");
// enable live polling (compose collector publishes fresh xray-states.js every 3s) + toggle UI (top bar, left of the language button)
var toggle = "\n<script>window.LIVE_WATCH=true;window.__xrayAutoFollow=true;</script>\n<script>document.addEventListener('DOMContentLoaded',function(){var c=document.getElementById('xray-follow');if(c)c.onchange=function(){window.__xrayAutoFollow=c.checked;};});</script>\n";
html = html.replace(/<\/body>/i, toggle + '</body>');
var _langBtn = '    <button type="button" class="lang-btn" id="lang-toggle">';
if (html.split(_langBtn).length !== 2) { console.error('gen_compose_bundle.js: the language button in xray-graph.html was not found (auto-refresh toggle)'); process.exit(1); }
html = html.split(_langBtn).join('    <label style="font-size:12px;color:#cfe8ee;cursor:pointer"><input type="checkbox" id="xray-follow" checked style="vertical-align:middle"> <span data-i18n="autorefresh">Auto-refresh</span></label>\n' + _langBtn);
wr(path.join(OUT, 'web', 'index.html'), html);
// skin.html = the DeepDive Skin popover's "Open full editor" target (base + 'skin.html'); ship it so
// that link isn't a 404. decision-bracket.html = the BGP Decision "See all" Tier3 target (self-contained).
// Both engine verbatim; their JS deps (xray-core/diff/api/i18n/skin) are already in web/.
['xray-core.js', 'xray-diff.js', 'xray-api.js', 'clab-xray-bridge.js', 'xray-skin.js', 'xray-i18n.js', 'skin.html', 'decision-bracket.html'].forEach(function (f) {
  if (fs.existsSync(path.join(NX, f))) fs.copyFileSync(path.join(NX, f), path.join(OUT, 'web', f));
});
wr(path.join(OUT, 'web', 'xray-states.js'), 'window.LIVE_STATES = {};\n');

// ---- 8) collector/ (Dockerfile + watch.sh + patched collector + orchestrator + topo) ----
fs.mkdirSync(path.join(OUT, 'collector'), { recursive: true });
fs.copyFileSync(path.join(NX, 'clab-collect.js'), path.join(OUT, 'collector', 'clab-collect.js'));   // MUST be the socketless-patched copy
fs.copyFileSync(path.join(NX, 'clab-xray-collect.js'), path.join(OUT, 'collector', 'clab-xray-collect.js'));
fs.mkdirSync(path.join(OUT, 'collector', 'scripts'), { recursive: true });   /* nx_states_doc: the collector builds xray-states.json with it */
fs.copyFileSync(path.join(NX, 'scripts', 'states-doc.js'), path.join(OUT, 'collector', 'scripts', 'states-doc.js'));
if (fs.existsSync(path.join(NX, 'clab-srl-collect.js'))) fs.copyFileSync(path.join(NX, 'clab-srl-collect.js'), path.join(OUT, 'collector', 'clab-srl-collect.js'));
if (fs.existsSync(path.join(NX, 'policy-parse.js'))) fs.copyFileSync(path.join(NX, 'policy-parse.js'), path.join(OUT, 'collector', 'policy-parse.js'));   /* nx_policy_why */
// topo.clab.yml: collector orchestrator only text-parses nodes/links; binds are vestigial here.
// Relativize any absolute host bind path (keep last 2 segments = <node>/<file>) so no host path
// leaks into the published bundle. Lines with only relative binds are left byte-identical.
var _clabText = fs.readFileSync(CLAB, 'utf8').replace(/binds:\s*\[([^\]]*)\]/g, function (m, inner) {
  if (!/(^|,)\s*\//.test(inner)) return m;   // no absolute host path -> leave untouched
  var parts = inner.split(',').map(function (b) {
    b = b.trim();
    var ci = b.indexOf(':');
    if (ci < 0) return b;
    var host = b.slice(0, ci).trim(), cont = b.slice(ci + 1).trim();
    if (host.charAt(0) === '/') { host = host.split('/').filter(Boolean).slice(-2).join('/'); }
    return host + ':' + cont;
  });
  return 'binds: [' + parts.join(', ') + ']';
});
// Remap link endpoint iface names to the COMPOSE eth ordering (eth<i> = index in the node's networks
// list; docker names data ifaces eth0,eth1,... in that order). Source labs use containerlab iface
// names (e.g. r1:eth1<->r2, r1:eth2<->r3), but compose has no mgmt eth0, so the numbering shifts. The
// collector derives peer<->iface from these endpoints; without the remap it maps a peer to the wrong
// (containerlab) eth -> a nonexistent iface with no IP -> the engine draws that link as DOWN (dashed).
var origToEth = {};
nodes.forEach(function (n) { origToEth[n] = {}; (nodeNets[n] || []).forEach(function (x, i) { origToEth[n][x.origIf] = 'eth' + i; }); });
_clabText = _clabText.replace(/endpoints:\s*\[([^\]]*)\]/g, function (m, inner) {
  return 'endpoints: [' + inner.replace(/"([^:"]+):([^"\]]+)"/g, function (mm, node, iface) {
    return (origToEth[node] && origToEth[node][iface] != null) ? '"' + node + ':' + origToEth[node][iface] + '"' : mm;
  }) + ']';
});
wr(path.join(OUT, 'collector', 'topo.clab.yml'), _clabText);
wr(path.join(OUT, 'collector', 'Dockerfile'),
  '# Node.js 24 + vtysh from Alpine\'s frr package (reads the demo routers through their vty sockets)\nFROM node:24-alpine\nRUN apk add --no-cache frr\nCOPY . /collector/\nRUN chmod +x /collector/watch.sh\nWORKDIR /collector\nENTRYPOINT ["/bin/sh","/collector/watch.sh"]\n');
wr(path.join(OUT, 'collector', 'watch.sh'),
  '#!/bin/sh\nexport XRAY_VTY_SOCK_DIR=/socks\ncd /collector\nfirst=1\necho "collector-watch: socketless re-collect (3s) -> /web/xray-states.js"\nwhile true; do\n  node clab-xray-collect.js topo.clab.yml /collector ' + proto + ' >/tmp/collect.log 2>&1 || true\n  if [ -f /collector/xray-states.js ]; then\n    # anti-flicker: hold the first publish until the lab has converged (a best route / Full adj),\n    # so the initial view is never an empty "no routes" flash. after that, publish every cycle.\n    if [ "$first" = "1" ]; then grep -qE \'"best":true|"full":true|"state":"Full"\' /collector/xray-states.js && first=0; fi\n    if [ "$first" = "0" ]; then cp -f /collector/xray-states.js /web/.xs.tmp && mv -f /web/.xs.tmp /web/xray-states.js; fi\n  fi\n  sleep 3\ndone\n');

// ---- 9) server/ ----
fs.mkdirSync(path.join(OUT, 'server'), { recursive: true });
fs.copyFileSync(path.join(__dirname, 'compose-server.js'), path.join(OUT, 'server', 'server.js'));
wr(path.join(OUT, 'server', 'Dockerfile'), 'FROM node:24-alpine\nCOPY server.js /server.js\nENTRYPOINT ["node","/server.js"]\n');

// ---- 10) reload helper + README ----
wr(path.join(OUT, 'reload.sh'),
  '#!/bin/sh\n# reload a router after you edit its ./<node>/frr.conf  ->  ./reload.sh <node>\nn="${1:-' + nodes[0] + '}"\ndocker compose exec "$n" /usr/lib/frr/frr-reload.py --reload /etc/frr/frr.conf 2>/dev/null || docker compose exec "$n" vtysh -b\ndocker compose exec "$n" vtysh -c "clear ip bgp * soft" 2>/dev/null\necho "reloaded $n — the X-Ray view follows within a few seconds"\n');
wr(path.join(OUT, 'README.md'),
  '# ' + labName + ' — X-Ray live lab\n\n```\ndocker compose up --build\n```\n\nOpen **http://localhost:8080** and click any node to look inside the router (adjacencies, LSDB/BGP table, best-path decision).\n\n## Edit the config, watch it follow\nEdit a router\'s config file on your host — e.g. `' + nodes[0] + '/frr.conf` — then reload it:\n\n```\n./reload.sh ' + nodes[0] + '\n```\n\nThe X-Ray view updates within a few seconds (auto-follow is on by default; toggle it in the top-right).\n\nPure `docker compose` — no containerlab, no host node.js, no docker socket.\n');

console.log('bundle: ' + OUT + '  lab=' + labName + ' proto=' + proto + ' nodes=' + nodes.join(',') + ' links=' + links.length + ' networks=' + Object.keys(networks).length);
