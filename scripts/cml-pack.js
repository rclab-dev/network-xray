#!/usr/bin/env node
'use strict';
/*
 * cml-pack.js - hand out your own Cisco CML lab as a problem with network-xray and a solved check (a HandsOn Pack).
 *
 *   node scripts/cml-pack.js mgmt <broken.yaml> <solved.yaml> --out <folder>
 *       Adds the management network network-xray reads the routers through (nx-jump, nx-mgmt, nx-lan and a
 *       management port in its own VRF on each router) to both lab files. Files only: CML is not touched.
 *       Writes <folder>/broken.yaml, <folder>/solved.yaml (import these into CML), <folder>/broken-plain.yaml,
 *       <folder>/solved-plain.yaml (your two files as they were) and <folder>/cml-pack.json.
 *
 *   node scripts/cml-pack.js snapshot <folder> --as broken|solved --lab "<the lab's title in CML>"
 *       Start the lab in CML first. Runs cml-xray until every router is read and its routes stay the same, then keeps
 *       that state as <folder>/states/<broken|solved>.js and stops (CML_HOST, CML_USER, CML_PASSWORD, CML_CA_FILE and
 *       NX_JUMP_KEY as for cml-xray). --settle <s> (default 30), --timeout <s> (default 900).
 *
 *   node scripts/cml-pack.js check <folder>
 *       The solved check from the two states (SolvedKit: check init, then check verify), as <folder>/problem.json.
 *       Edit problem.json (the title and the problem text, and the check if you want) and run check again.
 *
 *   node scripts/cml-pack.js build <folder> --out <folder to hand out> [--with-solved]
 *       One folder to hand out: lab.yaml (with the management network), lab-plain.yaml (the lab as it was, for
 *       people who solve it without network-xray), problem.json and a README. It stops if a real SSH key is in a
 *       lab file or the check does not tell the two labs apart. The solved lab only with --with-solved.
 *
 * Options for mgmt:
 *   --mgmt-net <a.b.c>        the management network's first three numbers (default 172.31.255; a lower one
 *                             is picked when the lab already uses it)
 *   --mgmt-port <r1=Ethernet1/3,...>   the management port per router (default Ethernet0/0 when the lab does not
 *                             use it, else the last port the lab does not use)
 *   --ios-password <word>     the routers' login password for network-xray (default admin; the routers can be
 *                             reached only through nx-jump, which takes your key only). It goes into the lab files you
 *                             hand out: use one for this lab only
 *   --login keep|add|stop     a router whose configuration has its own login (username / line vty): keep it and add
 *                             only the management port and SSH (keep, the default; set NX_IOS_USER / NX_IOS_PASSWORD
 *                             to that login for cml-xray), add network-xray's admin login after it (add), or stop (stop).
 *                             --keep-login is the same as --login keep
 *   --cml 2.10                count nodes the way CML-Free does up to 2.10 (the jump host is one of the 5)
 *   --max-nodes <n>           the node limit (default 5, CML-Free); a paid CML has more
 *
 * Your lab files are read only; nothing is sent anywhere.
 */
const fs = require('fs'), path = require('path');
const Y = require('./cml-yaml.js');

const IOS_DEFS = ['iol-xe', 'ioll2-xe', 'iosv', 'iosvl2', 'csr1000v', 'cat8000v'];   // what cml-xray reads
const HELPER_DEFS = ['unmanaged_switch', 'external_connector'];                     // CML-Free does not count these
const RESERVED = ['nx-jump', 'nx-mgmt', 'nx-lan'];

function die(msg) { const e = new Error(msg); e.stop = true; throw e; }

function configText(node) {   // CML 2.7+: a list of {name, content}; older: one string
  const c = node.configuration;
  if (c == null) return '';
  if (typeof c === 'string') return c;
  if (Array.isArray(c)) { const f = c.find(x => x && /ios_config|\.txt$|config/i.test(x.name || '')) || c[0]; return f ? String(f.content || '') : ''; }
  return '';
}
function setConfigText(node, text) {
  const c = node.configuration;
  if (Array.isArray(c) && c.length) {
    const i = Math.max(0, c.findIndex(x => x && /ios_config|\.txt$|config/i.test(x.name || '')));
    c[i] = Object.assign({}, c[i], { content: text });
  } else if (Array.isArray(c) || c == null) node.configuration = [{ name: 'ios_config.txt', content: text }];
  else node.configuration = text;
}

function readLab(file) {
  let doc;
  try { doc = Y.parse(fs.readFileSync(file, 'utf8')); } catch (e) { die(file + ': ' + e.message); }
  if (!doc || !Array.isArray(doc.nodes) || !Array.isArray(doc.links || [])) die(file + ': not a CML lab file (no "nodes:")');
  doc.links = doc.links || [];
  return doc;
}

function routersOf(doc) { return doc.nodes.filter(n => IOS_DEFS.indexOf(n.node_definition) >= 0); }
function byLabel(doc) { const m = {}; doc.nodes.forEach(n => { m[n.label] = n; }); return m; }

/* ports a router uses: on a link, or configured under "interface <name>" */
function usedPorts(doc, node) {
  const used = new Set();
  doc.links.forEach(l => {
    if (l.n1 === node.id) used.add(l.i1);
    if (l.n2 === node.id) used.add(l.i2);
  });
  const names = new Set();
  (node.interfaces || []).forEach(i => { if (used.has(i.id)) names.add(i.label); });
  configText(node).split('\n').forEach(l => { const m = /^interface\s+(\S+)/i.exec(l); if (m) names.add(canonIf(m[1])); });
  return names;
}
function canonIf(n) {   // "e0/0", "Eth0/0", "Gi1" -> the label CML uses
  const m = /^([A-Za-z]+)\s*([\d\/.]+)$/.exec(n);
  if (!m) return n;
  const t = m[1].toLowerCase();
  const full = /^e(t(h(e(r(n(e(t)?)?)?)?)?)?)?$/.test(t) ? 'Ethernet' : /^g(i(g(a(b(i(t(e(t(h(e(r(n(e(t)?)?)?)?)?)?)?)?)?)?)?)?)?)?$/.test(t) ? 'GigabitEthernet' : m[1];
  return full + m[2];
}

/* a free physical port for the management network, the same in both files */
const ADD_PORT = {   // the port names CML gives these node types, slot by slot, and how many they can have
  'iol-xe': { max: 32, name: s => 'Ethernet' + Math.floor(s / 4) + '/' + (s % 4) },
  'ioll2-xe': { max: 32, name: s => 'Ethernet' + Math.floor(s / 4) + '/' + (s % 4) },
  iosv: { max: 16, name: s => 'GigabitEthernet0/' + s },
  iosvl2: { max: 16, name: s => 'GigabitEthernet' + Math.floor(s / 4) + '/' + (s % 4) }
};
const L2_DEFS = ['ioll2-xe', 'iosvl2'];   // switches: a port is a switchport until "no switchport"
function pickPort(docs, label, wanted) {
  const nodes = docs.map(d => byLabel(d)[label]);
  const used = new Set();
  docs.forEach((d, k) => usedPorts(d, nodes[k]).forEach(p => used.add(p)));
  const phys = (nodes[0].interfaces || []).filter(i => i.type === 'physical');
  if (wanted) {
    if (!phys.some(i => i.label === wanted)) die(label + ': --mgmt-port ' + wanted + ' is not one of its ports (' + phys.map(i => i.label).join(', ') + ')');
    if (used.has(wanted)) die(label + ': --mgmt-port ' + wanted + ' is used by the lab');
    return { label: wanted, add: false };
  }
  const first = phys.find(i => i.slot === 0 || /^Ethernet0\/0$|^GigabitEthernet0\/0$|^GigabitEthernet1$/.test(i.label));
  if (first && !used.has(first.label)) return { label: first.label, add: false };
  const free = phys.filter(i => !used.has(i.label));
  if (free.length) return { label: free[free.length - 1].label, add: false };
  /* every port is used: add one more, named as CML names that node type's ports, up to what the node type has */
  const def = nodes[0].node_definition, add = ADD_PORT[def];
  if (add) {
    const slot = phys.reduce((m, i) => Math.max(m, typeof i.slot === 'number' ? i.slot : -1), -1) + 1;
    if (slot < add.max) return { label: add.name(slot), add: true, slot: slot };
    die(label + ': every port is used by the lab and ' + def + ' has no more (' + add.max + ') - free one in CML or pass --mgmt-port');
  }
  die(label + ': every port is used by the lab - add a port in CML or pass --mgmt-port');
}

/* the networks the lab uses, as [first, last] 32-bit numbers (an address with its mask or prefix length) */
function ip4(a) { const p = String(a).split('.').map(Number); return p.length === 4 && p.every(x => x >= 0 && x <= 255) ? ((p[0] * 256 + p[1]) * 256 + p[2]) * 256 + p[3] : null; }
function maskLen(m) { const v = ip4(m); if (v === null) return null; let n = 0; for (let b = 31; b >= 0 && Math.floor(v / Math.pow(2, b)) % 2 === 1; b--) n++; return n; }
function labAddresses(docs) {
  const nets = [];
  const add = (a, len) => { const v = ip4(a); if (v === null || len == null || len < 0 || len > 32) return; const size = Math.pow(2, 32 - len), first = Math.floor(v / size) * size; nets.push([first, first + size - 1]); };
  docs.forEach(d => d.nodes.forEach(n => configText(n).split('\n').forEach(l => {
    let m = /\bip address\s+(\d+\.\d+\.\d+\.\d+)\s+(\d+\.\d+\.\d+\.\d+)/.exec(l);
    if (m) return add(m[1], maskLen(m[2]));
    m = /\bip (?:address|addr|a)\s+add\s+(\d+\.\d+\.\d+\.\d+)\/(\d+)/.exec(l);   // a Linux node; a prefix list or a route is not an address
    if (m) add(m[1], +m[2]);
  })));
  return nets;
}
function netUsed(nets, abc) { const first = ip4(abc + '.0'), last = first + 255; return nets.some(r => r[0] <= last && first <= r[1]); }
function pickNet(docs, wanted) {
  const used = labAddresses(docs);
  used.push([ip4('192.168.255.0'), ip4('192.168.255.255')]);   // CML's NAT connector
  if (wanted) {
    if (!/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.test(wanted) || wanted.split('.').some(x => +x > 255)) die('--mgmt-net: three numbers like 172.31.255');
    if (netUsed(used, wanted)) die('--mgmt-net ' + wanted + '.0/24 overlaps a network the lab uses');
    return { net: wanted, moved: false };
  }
  for (let c = 255; c >= 200; c--) { const n = '172.31.' + c; if (!netUsed(used, n)) return { net: n, moved: c !== 255 }; }
  die('no free 172.31.x.0/24 for the management network - pass --mgmt-net');
}

const JUMP_USER = 'nx';
function jumpConfig(net) {
  return [
    'hostname nx-jump',
    'ip link set dev eth1 up; ip address add ' + net + '.254/24 dev eth1',
    'udhcpc -i eth0 -b -t 10 || true      # stays on and renews the address',
    "sed -i -E 's/^#?(PasswordAuthentication|KbdInteractiveAuthentication).*/\\1 no/' /etc/ssh/sshd_config",
    "grep -q '^PasswordAuthentication no' /etc/ssh/sshd_config || echo 'PasswordAuthentication no' >> /etc/ssh/sshd_config",
    "sed -i -E 's/^#?AllowTcpForwarding.*/AllowTcpForwarding yes/' /etc/ssh/sshd_config      # SSH through nx-jump (ssh -W / ProxyJump) needs it; Alpine has it off",
    "grep -q '^AllowTcpForwarding yes' /etc/ssh/sshd_config || echo 'AllowTcpForwarding yes' >> /etc/ssh/sshd_config",
    'id ' + JUMP_USER + ' >/dev/null 2>&1 || adduser -D ' + JUMP_USER + '      # made here: CML adds its own user (cisco) only after this script',
    'for u in root ' + JUMP_USER + '; do echo "$u:*" | chpasswd -e; done      # no password at all ("*", so a key still works)',
    'mkdir -p /home/' + JUMP_USER + "/.ssh && echo '<your public key>' > /home/" + JUMP_USER + '/.ssh/authorized_keys',
    'chown -R ' + JUMP_USER + ' /home/' + JUMP_USER + '/.ssh && chmod 700 /home/' + JUMP_USER + '/.ssh && chmod 600 /home/' + JUMP_USER + '/.ssh/authorized_keys',
    'rc-service sshd restart',
    'NX_STATIC=""      # no DHCP answer: fixed addresses to try, the first free one is taken (cml-xray fills them in from the network CML is on)',
    'a=$(ip -4 -o addr show dev eth0 | awk \'{print $4}\' | cut -d/ -f1 | head -n 1); f=""',
    'if [ -z "$a" ]; then ip link set dev eth0 up; for c in $NX_STATIC; do if arping -q -D -c 2 -I eth0 "${c%/*}"; then killall udhcpc 2>/dev/null; ip address add "$c" dev eth0 && { a="${c%/*}"; f=" (static, no DHCP)"; break; }; fi; done; fi      # arping -D: no machine answers for that address = free',
    'echo "NX-JUMP ip=${a:-none}$f" > /dev/ttyS0      # ttyS0: the line CML keeps in the console log (none = no address yet)',
    '(a0=$a; while sleep 30; do a=$(ip -4 -o addr show dev eth0 | awk \'{print $4}\' | cut -d/ -f1 | head -n 1); if [ "$a" != "$a0" ]; then echo "NX-JUMP ip=${a:-none}" > /dev/ttyS0; a0=$a; fi; done) &      # a renewed DHCP lease can bring a new address: say the new one'
  ].join('\n');
}

function routerMgmtLines(port, ip, cfg, opt, def) {
  const host = /^hostname\s+(\S+)/m.exec(cfg);
  const factoryName = !host || host[1] === 'Router';   // IOS makes no default key under "Router"
  const key = factoryName
    ? ['crypto key generate rsa general-keys label nx-ssh modulus 3072', 'ip ssh rsa keypair-name nx-ssh']
    : ['crypto key generate rsa modulus 3072'];
  const lines = ['vrf definition MGMT', ' address-family ipv4', ' exit-address-family',
    'interface ' + port].concat(L2_DEFS.indexOf(def) >= 0 ? [' no switchport'] : [], [' vrf forwarding MGMT', ' ip address ' + ip + ' 255.255.255.0', ' no shutdown']);
  if (!/^ip domain[ -]name\s/m.test(cfg)) lines.push('ip domain name lab.local');
  lines.push.apply(lines, key);
  lines.push('ip ssh version 2');
  if (!opt.keepLogin) lines.push('username admin privilege 15 secret ' + opt.iosPassword, 'line vty 0 4', ' login local', ' transport input ssh');   // keepLogin: per router, set by mgmt
  return lines;
}
function addToConfig(cfg, extra) {   // before a final "end", else at the end
  const lines = cfg.replace(/\s+$/, '').split('\n');
  let endAt = -1;
  for (let i = lines.length - 1; i >= 0; i--) { if (/^\s*$/.test(lines[i])) continue; if (/^end\s*$/.test(lines[i])) endAt = i; break; }
  if (endAt >= 0) lines.splice(endAt, 0, ...extra); else lines.push(...extra);
  return lines.filter((l, i) => !(i === 0 && l === '')).join('\n');
}

/* what the fix changed: per router, config lines only in one of the files, with the section they are under */
function configDiff(broken, solved) {
  const out = [];
  const B = byLabel(broken), S = byLabel(solved);
  routersOf(broken).forEach(n => {
    const a = sectioned(configText(n)), b = sectioned(configText(S[n.label] || {}));
    const removed = a.filter(x => b.indexOf(x) < 0), added = b.filter(x => a.indexOf(x) < 0);
    if (removed.length || added.length) out.push({ node: n.label, removed: removed, added: added });
  });
  return out;
}
function sectioned(cfg) {
  const out = []; let head = '';
  cfg.split('\n').forEach(l => {
    if (/^\s*(!.*)?$/.test(l) || /^end\s*$/.test(l)) return;
    if (/^\S/.test(l)) { head = l.trim(); out.push(head); } else out.push(head + ' / ' + l.trim());
  });
  return out;
}

function shapeKey(doc) {   // the lab's nodes and links, by label, to tell that both files are the same lab
  const lab = {}; doc.nodes.forEach(n => { lab[n.id] = n; });
  const ifl = (n, i) => { const f = (lab[n].interfaces || []).find(x => x.id === i); return lab[n].label + ':' + (f ? f.label : i); };
  return {
    nodes: doc.nodes.map(n => n.label + '=' + n.node_definition).sort(),
    links: doc.links.map(l => [ifl(l.n1, l.i1), ifl(l.n2, l.i2)].sort().join('--')).sort()
  };
}

function mgmt(brokenFile, solvedFile, opt) {
  const broken = readLab(brokenFile), solved = readLab(solvedFile);
  const docs = [broken, solved];
  docs.forEach((d, k) => {
    const f = k ? solvedFile : brokenFile;
    const have = d.nodes.filter(n => RESERVED.indexOf(n.label) >= 0).map(n => n.label);
    if (have.length) die(f + ': the lab already has ' + have.join(', ') + ' (a management network) - use it as it is with cml-xray, or remove those nodes first');
    const labels = d.nodes.map(n => n.label), dup = labels.filter((x, i) => labels.indexOf(x) !== i);
    if (dup.length) die(f + ': two nodes are labelled ' + dup[0]);
  });
  const ka = shapeKey(broken), kb = shapeKey(solved);
  if (JSON.stringify(ka.nodes) !== JSON.stringify(kb.nodes)) die('the two files have different nodes - the broken and the solved lab must be the same lab');
  if (JSON.stringify(ka.links) !== JSON.stringify(kb.links)) die('the two files have different links - the broken and the solved lab must be the same lab');

  const routers = routersOf(broken);
  if (!routers.length) die('no router network-xray can read (' + IOS_DEFS.join(', ') + ')');
  const others = broken.nodes.filter(n => routers.indexOf(n) < 0 && HELPER_DEFS.indexOf(n.node_definition) < 0);
  const max = opt.maxNodes || 5;
  const counted = opt.cml210 ? routers.length + others.length + 1 : routers.length;
  const countNote = opt.cml210
    ? routers.length + ' routers + ' + others.length + ' other nodes + the jump host = ' + counted + ' (CML-Free up to 2.10: ' + max + ')'
    : routers.length + ' network devices (CML-Free from 2.11: ' + max + '; the jump host is an auxiliary node)';
  if (counted > max) die('too many nodes for CML-Free: ' + countNote + ' - pass --max-nodes on a paid CML');
  // other network devices (not read) also count from 2.11; Linux nodes go to the auxiliary limit
  const warnings = others.filter(n => !/alpine|ubuntu|desktop|server|linux|trex|wan_emulator/i.test(n.node_definition))
    .map(n => n.label + ' (' + n.node_definition + ') is drawn but not read');

  const want = {};
  String(opt.mgmtPort || '').split(',').filter(Boolean).forEach(p => {
    const m = /^([^=]+)=(.+)$/.exec(p); if (!m) die('--mgmt-port r1=<port>,r2=<port>'); want[m[1]] = m[2];
  });
  Object.keys(want).forEach(k => { if (!routers.some(r => r.label === k)) die('--mgmt-port: no router ' + k); });
  const ports = {};
  routers.forEach(r => { ports[r.label] = pickPort(docs, r.label, want[r.label]); });
  const net = pickNet(docs, opt.mgmtNet);
  if (routers.length > 200) die('too many routers');
  const ips = {}; routers.forEach((r, i) => { ips[r.label] = net.net + '.' + (11 + i); });

  const L0 = byLabel(broken), kept = {};
  docs.forEach(d => {
    const L = byLabel(d);
    let nid = d.nodes.reduce((m, n) => Math.max(m, +String(n.id).replace(/\D/g, '') || 0), -1) + 1;
    let lid = d.links.reduce((m, l) => Math.max(m, +String(l.id).replace(/\D/g, '') || 0), -1) + 1;
    const xs = d.nodes.map(n => +n.x || 0), ys = d.nodes.map(n => +n.y || 0);
    const left = Math.min.apply(null, xs.concat([0])) - 150, top = Math.min.apply(null, ys.concat([0])) - 200;
    const lan = { id: 'n' + nid++, label: 'nx-lan', node_definition: 'external_connector', x: left - 300, y: top, configuration: 'System Bridge',
      interfaces: [{ id: 'i0', label: 'port', type: 'physical', slot: 0 }] };
    const jump = { id: 'n' + nid++, label: 'nx-jump', node_definition: 'alpine', x: left - 150, y: top, configuration: jumpConfig(net.net),
      interfaces: [{ id: 'i0', label: 'eth0', type: 'physical', slot: 0 }, { id: 'i1', label: 'eth1', type: 'physical', slot: 1 }] };
    const sw = { id: 'n' + nid++, label: 'nx-mgmt', node_definition: 'unmanaged_switch', x: left, y: top,
      interfaces: [] };
    for (let p = 0; p <= routers.length; p++) sw.interfaces.push({ id: 'i' + p, label: 'port' + p, type: 'physical', slot: p });
    d.nodes.push(lan, jump, sw);
    d.links.push({ id: 'l' + lid++, n1: lan.id, i1: 'i0', n2: jump.id, i2: 'i0' });
    d.links.push({ id: 'l' + lid++, n1: jump.id, i1: 'i1', n2: sw.id, i2: 'i0' });
    routers.forEach((r0, k) => {
      const r = L[r0.label], pt = ports[r0.label];
      if (pt.add) {
        const nextId = 'i' + ((r.interfaces || []).reduce((m, i) => Math.max(m, +String(i.id).replace(/\D/g, '') || 0), -1) + 1);
        (r.interfaces = r.interfaces || []).push({ id: nextId, label: pt.label, type: 'physical', slot: pt.slot });
      }
      if (!(r.interfaces || []).some(i => i.label === pt.label)) {   // a port one export lists and the other does not
        const src = (L0[r0.label].interfaces || []).find(i => i.label === pt.label) || { type: 'physical', slot: pt.slot };
        const nextId = 'i' + ((r.interfaces || []).reduce((m, i) => Math.max(m, +String(i.id).replace(/\D/g, '') || 0), -1) + 1);
        (r.interfaces = r.interfaces || []).push({ id: nextId, label: pt.label, type: 'physical', slot: src.slot });
      }
      const iface = r.interfaces.find(i => i.label === pt.label);
      d.links.push({ id: 'l' + lid++, n1: sw.id, i1: 'i' + (k + 1), n2: r.id, i2: iface.id });
      const cfg = configText(r);
      const ownLogin = /^(username\s|line vty)/m.test(cfg);   /* nx_cml_login: a router with its own login keeps it (the default) */
      if (ownLogin && opt.login === 'stop') die(r0.label + ': the lab configures its own login (username / line vty) - pass --keep-login: your login stays as it is and only the management port and SSH are added (then set NX_IOS_USER / NX_IOS_PASSWORD to that login for cml-xray)');
      if (/^vrf definition MGMT\b|^ip vrf MGMT\b/m.test(cfg)) die(r0.label + ': the lab already has a VRF named MGMT');
      if (ownLogin && opt.login !== 'add') kept[r0.label] = true;
      setConfigText(r, addToConfig(cfg, routerMgmtLines(pt.label, ips[r0.label], cfg, Object.assign({}, opt, { keepLogin: !!kept[r0.label] }), r.node_definition)));
    });
    d.lab = d.lab || {};
    const note = 'nx-jump, nx-mgmt and nx-lan are the management network: network-xray reads the routers over SSH through nx-jump ('
      + routers.map(r => r.label + ' ' + ports[r.label].label + ' ' + ips[r.label]).join(', ') + '). Put your public key in nx-jump before Start, or let cml-xray do it (NX_JUMP_KEY).';
    d.lab.notes = d.lab.notes ? String(d.lab.notes).replace(/\s+$/, '') + '\n\n' + note : note;
  });
  if (broken.lab && solved.lab && broken.lab.title && broken.lab.title === solved.lab.title) solved.lab.title = String(solved.lab.title) + '-solved';

  const meta = {
    format: 'cml-pack/0',
    mgmt: { net: net.net + '.0/24', jump: net.net + '.254', routers: routers.map(r => ({ node: r.label, port: ports[r.label].label, address: ips[r.label], added_port: !!ports[r.label].add })) },
    titles: { broken: broken.lab && broken.lab.title || null, solved: solved.lab && solved.lab.title || null },
    count: countNote,
    fix: configDiff(broken, solved),
    login: Object.keys(kept).length ? { kept: Object.keys(kept) } : null,
    warnings: warnings.concat(Object.keys(kept).length ? ['kept the lab\'s own login on ' + Object.keys(kept).join(', ') + ': set NX_IOS_USER / NX_IOS_PASSWORD to that login for cml-xray (--login add puts network-xray\'s admin login in instead)'] : []).concat(net.moved ? ['the lab uses 172.31.255.0/24: the management network is ' + net.net + '.0/24'] : [])
      .concat(routers.filter(r => ports[r.label].label !== 'Ethernet0/0').map(r => r.label + ': management port ' + ports[r.label].label))
  };
  return { broken: broken, solved: solved, meta: meta };
}

function freePort() {
  return new Promise((res, rej) => {
    const srv = require('net').createServer();
    srv.on('error', rej);
    srv.listen(0, '127.0.0.1', () => { const p = srv.address().port; srv.close(() => res(p)); });
  });
}
/* the cml-xray line for a snapshot (the password stays in the environment) */
function snapshotArgs(folder, opt, port) {
  const as = opt.as;
  if (as !== 'broken' && as !== 'solved') die('--as broken or --as solved');
  if (!opt.lab) die('--lab "<the lab title in CML>"');
  const metaFile = path.join(folder, 'cml-pack.json');
  if (!fs.existsSync(metaFile)) die(folder + ': no cml-pack.json - run "cml-pack.js mgmt" first');
  const meta = JSON.parse(fs.readFileSync(metaFile, 'utf8'));
  const other = as === 'broken' ? 'solved' : 'broken';
  if (meta.titles && meta.titles[other] && meta.titles[other] === opt.lab && meta.titles[as] !== opt.lab)
    die('"' + opt.lab + '" is the ' + other + ' lab (cml-pack.json) - start the ' + as + ' one, or pass --as ' + other);
  const dir = path.join(folder, 'states');
  const args = [path.join(__dirname, '..', 'cml-xray.js'), '--lab', opt.lab, '--snapshot', path.join(dir, as + '.js'),
    '--out', path.join(dir, '.cml-view-' + as), '--port', String(port), '--listen', '127.0.0.1', '--no-json'];
  if (opt.settle != null) args.push('--settle', String(opt.settle));
  if (opt.timeout) args.push('--snapshot-timeout', String(opt.timeout));
  return { args: args, dir: dir, file: path.join(dir, as + '.js'), view: path.join(dir, '.cml-view-' + as) };
}
/* the environment the two cml-xray runs (the check, then the reading) share: the places --setup kept, and the CML password asked
   here once at the terminal when CML_PASSWORD is not set (each run would ask again otherwise, and the second question is easy to
   miss while the first run's output is still on the screen) */
function snapshotEnv(base, cml, askFn) {
  const env = Object.assign({}, base, cml.setupEnv(base, cml.loadSetup()));
  if (env.CML_PASSWORD || !env.CML_HOST || !env.CML_USER || !askFn) return Promise.resolve(env);
  return askFn('CML password for ' + env.CML_USER + '@' + env.CML_HOST + ' (asked once, for the check and the reading): ').then(p => Object.assign(env, { CML_PASSWORD: p }));
}
function snapshot(folder, opt) {
  const cml = require('../cml-xray.js');
  return freePort().then(port => snapshotEnv(process.env, cml, process.stdin.isTTY ? q => cml.ask(q, true) : null).then(env => {
    const a = snapshotArgs(folder, opt, port);
    // the checks first (CML, login, the lab started, nx-jump, the key): a failure says which and how to fix it
    if (!opt.noCheck) {
      const c = require('child_process').spawnSync(process.execPath, [a.args[0], '--check', '--lab', opt.lab], { stdio: 'inherit', env: env });
      if (c.status !== 0) return 2;
    }
    fs.mkdirSync(a.dir, { recursive: true });
    try { fs.unlinkSync(a.file); } catch (e) {}
    console.log('reading "' + opt.lab + '" (the page meanwhile: http://127.0.0.1:' + port + '/)');
    return new Promise(res => {
      const ch = require('child_process').spawn(process.execPath, a.args, { stdio: 'inherit', env: env });
      ch.on('exit', code => {
        try { fs.rmSync(a.view, { recursive: true, force: true }); } catch (e) {}
        if (code === 0 && fs.existsSync(a.file)) {
          const other = opt.as === 'broken' ? 'solved' : 'broken';
          const next = fs.existsSync(path.join(a.dir, other + '.js')) ? 'node scripts/cml-pack.js check ' + folder
            : 'stop this lab in CML, start the ' + other + ' one, then: node scripts/cml-pack.js snapshot ' + folder + ' --as ' + other + ' --lab "<its title>"';
          console.log('kept: ' + a.file);
          console.log('next: ' + next);
          res(0);
        } else { console.error('!! no state kept (cml-xray ended with ' + code + ')'); res(code || 1); }
      });
    });
  }));
}

function parseOpts(argv) {
  const opt = { args: [], iosPassword: 'admin' };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i], val = () => { if (i + 1 >= argv.length) die(a + ' needs a value'); return argv[++i]; };
    if (a === '--out') opt.out = val();
    else if (a === '--mgmt-net') opt.mgmtNet = val();
    else if (a === '--mgmt-port') opt.mgmtPort = val();
    else if (a === '--ios-password') opt.iosPassword = val();
    else if (a === '--keep-login') opt.login = 'keep';
    else if (a === '--login') { opt.login = val(); if (!/^(keep|add|stop)$/.test(opt.login)) die('--login keep, add or stop'); }
    else if (a === '--with-solved') opt.withSolved = true;
    else if (a === '--no-check') opt.noCheck = true;
    else if (a === '--as') opt.as = val();
    else if (a === '--lab') opt.lab = val();
    else if (a === '--settle') { opt.settle = parseInt(val(), 10); if (!(opt.settle >= 0)) die('--settle <seconds>'); }
    else if (a === '--timeout') { opt.timeout = parseInt(val(), 10); if (!(opt.timeout >= 30)) die('--timeout <seconds, at least 30>'); }
    else if (a === '--cml') { const v = val(); if (!/^2\.\d+$/.test(v)) die('--cml 2.10 or 2.11'); opt.cml210 = +v.split('.')[1] <= 10; }
    else if (a === '--max-nodes') { opt.maxNodes = parseInt(val(), 10); if (!(opt.maxNodes > 0)) die('--max-nodes <number>'); }
    else if (a === '-h' || a === '--help') opt.help = true;
    else if (/^--/.test(a)) die('unknown option ' + a);
    else opt.args.push(a);
  }
  if (opt.iosPassword && !/^[!-~]{1,64}$/.test(opt.iosPassword)) die('--ios-password: 1-64 printable characters without spaces');
  return opt;
}

function usage() {
  const src = fs.readFileSync(__filename, 'utf8');
  return src.slice(src.indexOf('/*') + 2, src.indexOf('*/')).split('\n').map(l => l.replace(/^ \* ?/, '')).join('\n').trim();
}

function main(argv) {
  const cmd = argv[0], opt = parseOpts(argv.slice(1));
  if (!cmd || cmd === '-h' || cmd === '--help' || opt.help) { console.log(usage()); return 0; }
  if (cmd === 'mgmt') {
    if (opt.args.length !== 2 || !opt.out) die('usage: node scripts/cml-pack.js mgmt <broken.yaml> <solved.yaml> --out <folder>');
    /* the files mgmt writes must not be the files it reads (--out the same folder, inputs named broken.yaml: the lab as it was would be lost) */
    /* compared by the real path (a link to the same file is the same file); upper and lower case are one name only where the file system says so (Windows, macOS) */
    const same = p => { let r = path.resolve(p); try { r = fs.realpathSync(r); } catch (e) { /* not written yet */ } return process.platform === 'win32' || process.platform === 'darwin' ? r.toLowerCase() : r; };
    const id = p => { try { const s = fs.statSync(p); return s.ino ? s.dev + ':' + s.ino : null; } catch (e) { return null; } };   // a hard link has another path but the same file
    const ins = opt.args.map(same), inIds = opt.args.map(id).filter(Boolean);
    ['broken.yaml', 'solved.yaml', 'broken-plain.yaml', 'solved-plain.yaml', 'cml-pack.json'].forEach(n => {
      const o = path.resolve(opt.out, n), oid = id(o);
      if (ins.indexOf(same(o)) >= 0 || (oid && inIds.indexOf(oid) >= 0)) die('--out ' + opt.out + ' would write ' + n + ' over your input file - use another --out folder (or rename your file)');
    });
    const r = mgmt(opt.args[0], opt.args[1], opt);
    fs.mkdirSync(opt.out, { recursive: true });
    fs.writeFileSync(path.join(opt.out, 'broken.yaml'), Y.dump(r.broken));
    fs.writeFileSync(path.join(opt.out, 'solved.yaml'), Y.dump(r.solved));
    // the lab as it was, for people who solve it without network-xray (no management network: no port to your LAN)
    fs.copyFileSync(opt.args[0], path.join(opt.out, 'broken-plain.yaml'));
    fs.copyFileSync(opt.args[1], path.join(opt.out, 'solved-plain.yaml'));
    fs.writeFileSync(path.join(opt.out, 'cml-pack.json'), JSON.stringify(r.meta, null, 2) + '\n');
    console.log('management network ' + r.meta.mgmt.net + ' added to both files in ' + opt.out);
    r.meta.mgmt.routers.forEach(x => console.log('  ' + x.node + '  ' + x.port + '  ' + x.address + (x.added_port ? '  (port added)' : '')));
    console.log('nodes: ' + r.meta.count);
    console.log('the fix changed: ' + (r.meta.fix.length ? r.meta.fix.map(f => { const k = Math.max(f.removed.length, f.added.length); return f.node + ' (' + k + (k === 1 ? ' line changed)' : ' lines changed)'); }).join(', ') : 'no configuration line - is the fix outside the routers?'));
    r.meta.warnings.forEach(w => console.log('note: ' + w));
    console.log('next: import broken.yaml into CML, Start it, then: node scripts/cml-pack.js snapshot ' + opt.out + ' --as broken --lab "' + (r.meta.titles.broken || '<its title>') + '"');
    console.log('      (once, if you have not yet: node cml-xray.js --setup - the CML address, its certificate and your key)');
    return 0;
  }
  if (cmd === 'snapshot') {
    if (opt.args.length !== 1) die('usage: node scripts/cml-pack.js snapshot <folder> --as broken|solved --lab "<title>"');
    return snapshot(opt.args[0], opt);
  }
  if (cmd === 'check') {
    if (opt.args.length !== 1) die('usage: node scripts/cml-pack.js check <folder>');
    return check(opt.args[0], opt);
  }
  if (cmd === 'build') {
    if (opt.args.length !== 1 || !opt.out) die('usage: node scripts/cml-pack.js build <folder> --out <folder to hand out> [--with-solved]');
    const r = build(opt.args[0], opt.out, opt);
    console.log('ready to hand out: ' + opt.out);
    r.files.forEach(f => console.log('  ' + f));
    r.notes.forEach(n => console.log('note: ' + n));
    return 0;
  }
  die('unknown command ' + cmd + ' (mgmt, snapshot, check, build)');
}

/* ---- check: the solved check from the two states (SolvedKit), then verified ---------------------------------------- */
function packFiles(folder) {
  const metaFile = path.join(folder, 'cml-pack.json');
  if (!fs.existsSync(metaFile)) die(folder + ': no cml-pack.json - run "cml-pack.js mgmt" first');
  return { meta: JSON.parse(fs.readFileSync(metaFile, 'utf8')), broken: path.join(folder, 'states', 'broken.js'),
    solved: path.join(folder, 'states', 'solved.js'), problem: path.join(folder, 'problem.json') };
}
/* the router the fix is on, when it is one router (the check starts there) */
function fixFocus(meta) {
  const nodes = (meta.fix || []).map(f => f.node);
  return nodes.length === 1 ? nodes[0] : null;
}
/* the routers of the lab (from cml-pack.json), and a note when the problem text names routers none of the check's conditions are on
   (the check starts from the router the fix changed; a problem about "r1 reaching 3.3.3.3" may want r1's condition instead) */
function routerNames(p) { return ((p.meta.mgmt && p.meta.mgmt.routers) || []).map(r => r.node); }
function routerNote(pj, routers, folder) {
  const text = [pj.problem_en, pj.problem_ja, pj.title_en, pj.title_ja].filter(Boolean).join(' ');
  if (!text || !pj.check || !Array.isArray(pj.check.all) || !routers.length) return '';
  const esc = n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const named = routers.filter(n => new RegExp('(^|[^A-Za-z0-9_-])' + esc(n) + '($|[^A-Za-z0-9_-])').test(text));
  const inCheck = new Set(pj.check.all.map(c => Array.isArray(c) && c[0]).filter(Boolean));
  if (!named.length || named.some(n => inCheck.has(n))) return '';
  return 'the problem text names ' + named.join(', ') + ' but the check looks at ' + [...inCheck].join(', ') +
    ' - if the problem is about ' + named[0] + ', see its candidates with "node scripts/xray-query.js check suggest ' + (folder || '<folder>') + '/states/broken.js ' + (folder || '<folder>') + '/states/solved.js --focus ' + named[0] + '" and copy one into problem.json';
}
function check(folder, opt) {
  const p = packFiles(folder);
  ['broken', 'solved'].forEach(k => { if (!fs.existsSync(p[k])) die('no state for the ' + k + ' lab - run: node scripts/cml-pack.js snapshot ' + folder + ' --as ' + k + ' --lab "<its title>"'); });
  const cp = require('child_process'), q = path.join(__dirname, 'xray-query.js');
  const run = args => cp.spawnSync(process.execPath, [q].concat(args, ['--format', 'table']), { stdio: 'inherit' }).status;
  if (!fs.existsSync(p.problem)) {
    const args = ['check', 'init', p.broken, p.solved, '--out', p.problem, '--mgmt-subnet', p.meta.mgmt.net];
    const f = fixFocus(p.meta);
    if (f) args.push('--focus', f);
    console.log('making problem.json from the two states' + (f ? ' (starting at ' + f + ', where the fix is)' : ''));
    const c = run(args);
    if (c !== 0) return c;
  } else console.log('problem.json is there: checking it on the two states (edit it, then run check again)');
  const v = run(['check', 'verify', p.problem, p.broken, p.solved]);
  if (v === 0) {
    let pj = {}; try { pj = JSON.parse(fs.readFileSync(p.problem, 'utf8')); } catch (e) {}
    const written = (pj.title_en || pj.title_ja) && (pj.problem_en || pj.problem_ja);
    const note = routerNote(pj, routerNames(p), folder);
    if (note) console.log('note: ' + note);
    console.log('next: ' + (written ? '' : 'write the title and the problem text in ' + p.problem + ', then: ') + 'node scripts/cml-pack.js build ' + folder + ' --out <folder to hand out>');
  }
  return v;
}

/* ---- build: one folder to hand out ---------------------------------------------------------------------------------- */
const KEY_RE = /((ssh-(rsa|ed25519|dss))|ecdsa-sha2-nistp\d+|sk-ssh-ed25519@openssh\.com|sk-ecdsa-sha2-nistp256@openssh\.com) AAAA[0-9A-Za-z+\/=]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY-----/;
function build(folder, out, opt) {
  const p = packFiles(folder), kit = require('../solvedkit.js'), q = require('./xray-query.js');
  const need = ['broken.yaml', 'broken-plain.yaml'].concat(opt.withSolved ? ['solved.yaml'] : []);
  need.forEach(f => { if (!fs.existsSync(path.join(folder, f))) die(folder + ': no ' + f + ' - run "cml-pack.js mgmt" again'); });
  if (!fs.existsSync(p.problem)) die(folder + ': no problem.json - run "cml-pack.js check" first');
  let prob;
  try { prob = JSON.parse(fs.readFileSync(p.problem, 'utf8')); } catch (e) { die(p.problem + ': ' + e.message); }
  if (!(prob.title_en || prob.title_ja) || !(prob.problem_en || prob.problem_ja)) die(p.problem + ': write title_en / title_ja and problem_en / problem_ja first (what the person solving it reads)');
  if (fs.existsSync(p.broken) && fs.existsSync(p.solved)) {
    const v = kit.verify(prob, q.loadStates(p.broken), q.loadStates(p.solved));
    if (!v.ok) die('the check in problem.json does not tell the broken lab from the solved one: ' + (v.problems || []).join('; ') + ' - run "cml-pack.js check"');
  }
  const notes = [];
  const files = { 'lab.yaml': fs.readFileSync(path.join(folder, 'broken.yaml'), 'utf8'), 'lab-plain.yaml': fs.readFileSync(path.join(folder, 'broken-plain.yaml'), 'utf8') };
  if (opt.withSolved) files['solved/lab.yaml'] = fs.readFileSync(path.join(folder, 'solved.yaml'), 'utf8');
  Object.keys(files).forEach(f => {
    if (KEY_RE.test(files[f])) die(f + ' has a real SSH key in it - put back <your public key> (each person uses their own key; a private key never goes in a lab)');
  });
  if (!/<your public key>/.test(files['lab.yaml'])) die('lab.yaml: nx-jump has no <your public key> line - run "cml-pack.js mgmt" again');
  // the plain lab is the same lab without the management network
  const a = shapeKey(Y.parse(files['lab-plain.yaml']));
  const b0 = Y.parse(files['lab.yaml']); b0.nodes = b0.nodes.filter(n => RESERVED.indexOf(n.label) < 0);
  const keep = new Set(b0.nodes.map(n => n.id)); b0.links = b0.links.filter(l => keep.has(l.n1) && keep.has(l.n2));
  if (JSON.stringify(a.nodes) !== JSON.stringify(shapeKey(b0).nodes)) die('lab.yaml and lab-plain.yaml are not the same lab - run "cml-pack.js mgmt" again');
  // two labs with one title in CML make "--lab <title>" ambiguous: the plain one gets -plain
  const plainDoc = Y.parse(files['lab-plain.yaml']);
  if (plainDoc.lab && b0.lab && plainDoc.lab.title && plainDoc.lab.title === b0.lab.title) {
    plainDoc.lab.title = String(plainDoc.lab.title) + '-plain';
    files['lab-plain.yaml'] = Y.dump(plainDoc);
  }
  const pj = Object.assign({}, prob);
  files['problem.json'] = JSON.stringify(pj, null, 2) + '\n';
  const both = !!(prob.title_ja || prob.problem_ja) && !!(prob.title_en || prob.problem_en);
  files['README.md'] = readme(prob, p.meta, !!opt.withSolved, both ? 'en' : '');
  if (prob.title_ja || prob.problem_ja) files[both ? 'README.ja.md' : 'README.md'] = readme(prob, p.meta, !!opt.withSolved, both ? 'ja' : 'ja-only');
  fs.mkdirSync(out, { recursive: true });
  Object.keys(files).forEach(f => { fs.mkdirSync(path.dirname(path.join(out, f)), { recursive: true }); fs.writeFileSync(path.join(out, f), files[f]); });
  if (!opt.withSolved) notes.push('the solved lab is not in it (it is the answer); --with-solved puts it in solved/lab.yaml');
  return { files: Object.keys(files), notes: notes };
}
function plainText(h) { return String(h || '').replace(/<br\s*\/?>/g, '\n').replace(/<\/?code>/g, '`').replace(/<[^>]+>/g, ''); }
/* the README of the folder handed out: English, and Japanese too when problem.json has title_ja / problem_ja. The way to run
   cml-xray first with --setup (once), then the same with environment variables, for bash and for PowerShell */
function readme(prob, meta, withSolved, lang) {
  const ja = /^ja/.test(lang || '');
  const title = ja ? (prob.title_ja || prob.title_en) : (prob.title_en || prob.title_ja);
  const text = plainText(ja ? (prob.problem_ja || prob.problem_en) : (prob.problem_en || prob.problem_ja));
  const t = meta.titles && meta.titles.broken || (ja ? '<CML でのラボ名>' : '<the lab title in CML>');
  const kept = meta.login && meta.login.kept && meta.login.kept.length ? meta.login.kept.join(', ') : '';
  const W = ja ? {
    other: '[English](README.md)', plain: '## CML だけで解く (network-xray なし)',
    p1: '1. CML で `lab-plain.yaml` を **Import** して **Start** します。', p2: '2. ルータのコンソールを開き、どこが壊れているかを探します。直したかの確かめ方は上の問題文にあります。',
    xr: '## network-xray で解く (X-Ray の画面と ✓ Solved の印)', ph: '`<...>` は自分の値に置き換える目印です。`< >` ごと消して書き、前後の `"` と `\'` は残します。',
    x1: '1. CML で `lab.yaml` (同じラボに network-xray 用の小さな管理用ネットワークを足した物) を **Import** して **Start** します。',
    x2: '2. [network-xray](https://github.com/rclab-dev/network-xray) を取ってきて、そのフォルダで (PowerShell・ターミナル とも同じ行):',
    once: '# 1 回だけ: CML の IP アドレスとユーザ・証明書・鍵 (~/.ssh/nx_jump) を作る (パスワードは残しません)', each: '# 毎回: CML のパスワードを聞かれます',
    login: 'このラボは自分のログインを残しています (' + kept + ')。cml-xray を動かす前に、そのログインを入れます:',
    env: '`--setup` を使わない時 (スクリプトなど): 同じ値を環境変数で', x3: '3. http://127.0.0.1:8710/ を開き、CML のコンソールでラボを直します。条件が成り立つと「✓ Solved」が出ます。',
    x4: '4. 止める時: CML でラボを Stop します (cml-xray も止まります)。cml-xray の窓で Ctrl+C でも止まります。',
    nodes: 'ノード: ' + (meta.count || '') + '。nx-jump・nx-mgmt・nx-lan は network-xray のための物です。nx-jump は鍵でしか入れません (パスワードなし)。',
    solved: '`solved/lab.yaml` は直した版 (答え) です。', foot: 'network-xray の cml-pack で作りました。Cisco とは関係がなく、Cisco の承認も受けていません。Cisco・CML・IOS は Cisco Systems, Inc. の商標です。CML や IOS のイメージは入っていません。',
    user: '<ラボのユーザ>', pass: '<そのパスワード>', host: '<CML の IP アドレス>', cuser: '<CML のユーザ>', cpass: '<CML のパスワード>'
  } : {
    other: '[日本語](README.ja.md)', plain: '## Solve it in CML (no network-xray)',
    p1: '1. In CML, **Import** `lab-plain.yaml` and **Start** it.', p2: '2. Open the routers\' consoles and find what is wrong. The problem text above says how to confirm the fix.',
    xr: '## Solve it with network-xray (the X-Ray view and a ✓ Solved mark)', ph: '`<...>` marks a value of your own: replace it, angle brackets included, and keep the quotes around it.',
    x1: '1. In CML, **Import** `lab.yaml` (the same lab with a small management network network-xray reads the routers through) and **Start** it.',
    x2: '2. Get [network-xray](https://github.com/rclab-dev/network-xray) and run, in its folder (the same lines in PowerShell, Terminal and Linux):',
    once: '# once: CML\'s address and user, its certificate, and your key (~/.ssh/nx_jump); no password is kept', each: '# each time: it asks for the CML password',
    login: 'This lab keeps its own login (' + kept + '). Before cml-xray, set that login:',
    env: 'Without `--setup` (scripts): the same values in the environment', x3: '3. Open http://127.0.0.1:8710/ and fix the lab on the CML consoles. The page says ✓ Solved when the check passes.',
    x4: '4. To stop: Stop the lab in CML (cml-xray stops too), or Ctrl+C in the cml-xray window.',
    nodes: 'Nodes: ' + (meta.count || '') + '. nx-jump, nx-mgmt and nx-lan are only for network-xray: nx-jump takes your key only (no password).',
    solved: '`solved/lab.yaml` is the solved lab (the answer).', foot: 'Made with network-xray\'s cml-pack. Not affiliated with or endorsed by Cisco. Cisco, CML and IOS are trademarks of Cisco Systems, Inc. No CML or IOS image is included.',
    user: '<the lab user>', pass: '<its password>', host: '<your CML address, like 192.0.2.10 - no https:// and no />', cuser: '<your CML user, like admin>', cpass: '<its password>'
  };
  const run = 'node cml-xray.js --lab "' + t + '" --problem "' + (ja ? '<このフォルダ>' : '<this folder>') + '/problem.json"';
  const chk = 'node cml-xray.js --check --lab "' + t + '"';
  const L = [];
  if (lang === 'en' || lang === 'ja') L.push(W.other, '');
  L.push('# ' + title, '', text, '', W.plain, '', W.p1, W.p2, '', W.xr, '', W.ph, '', W.x1, W.x2, '',
    '```bash', W.once, 'node cml-xray.js --setup', W.each, run, (ja ? '# 起動しない時は、直す所を言います: ' : '# if it does not start, this says what to fix: ') + chk, '```', '');
  if (kept) L.push(W.login, '', '```bash', '# bash / zsh', 'export NX_IOS_USER=' + W.user + ' NX_IOS_PASSWORD=\'' + W.pass + '\'   # this lab keeps its own login (' + kept + ')',
    '# PowerShell', '$env:NX_IOS_USER=\'' + W.user + '\'; $env:NX_IOS_PASSWORD=\'' + W.pass + '\'', '```', '');
  L.push('<details><summary>' + W.env + '</summary>', '', '```bash', '# bash / zsh',
    'export CML_HOST=' + W.host + ' CML_USER=' + W.cuser + ' CML_PASSWORD=\'' + W.cpass + '\'',
    'export NX_JUMP_KEY=~/.ssh/nx_jump                # ' + (ja ? '--setup が作った鍵 (横の .pub を nx-jump に入れます)' : 'the key --setup makes; its .pub goes into nx-jump'),
    'node cml-xray.js --save-cert cml.pem              # ' + (ja ? '1 回だけ' : 'once'), 'export CML_CA_FILE=cml.pem', run, '```', '',
    '```powershell', '# PowerShell', '$env:CML_HOST=\'' + W.host + '\'; $env:CML_USER=\'' + W.cuser + '\'; $env:CML_PASSWORD=\'' + W.cpass + '\'',
    '$env:NX_JUMP_KEY="$HOME\\.ssh\\nx_jump"', 'node cml-xray.js --save-cert cml.pem', '$env:CML_CA_FILE=\'cml.pem\'', run, '```', '', '</details>', '',
    W.x3, W.x4, '', W.nodes, '');
  if (withSolved) L.push(W.solved, '');
  L.push('---', '', W.foot, '');
  return L.join('\n');
}


module.exports = { jumpConfig: jumpConfig, routerNote: routerNote, snapshotEnv: snapshotEnv, build: build, readme: readme, snapshotArgs: snapshotArgs, mgmt: mgmt, configDiff: configDiff, canonIf: canonIf };

if (require.main === module) {
  const fail = e => { if (e && e.stop) { console.error('!! ' + e.message); process.exitCode = 2; } else throw e; };
  try { Promise.resolve(main(process.argv.slice(2))).then(c => { process.exitCode = c; }, fail); }
  catch (e) { fail(e); }
}
