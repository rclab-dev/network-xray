// cml-pack.test.js — cml-pack mgmt adds the management network to an author's own CML lab files (broken + solved),
// and cml-yaml reads / writes the YAML CML exports.
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var fs = require('fs');
var os = require('os');
var path = require('path');
var Y = require('../scripts/cml-yaml.js');
var pack = require('../scripts/cml-pack.js');

// the shape CML 2.11 exports (fields trimmed): configuration as a list, a plain value folded over lines, a quoted one
function labYaml(o) {
  o = o || {};
  var r1cfg = o.r1cfg || ['hostname r1', 'interface Ethernet0/1', ' ip address 192.0.2.1 255.255.255.0', ' no shutdown',
    'router ospf 1', ' network 192.0.2.0 0.0.0.255 area 0', 'end'];
  var r2cfg = o.r2cfg || ['hostname r2', 'interface Ethernet0/1', ' ip address 192.0.2.2 255.255.255.0',
    ' ip ospf hello-interval ' + (o.hello || 5), ' no shutdown', 'router ospf 1', ' network 192.0.2.0 0.0.0.255 area 0', 'end'];
  function node(id, label, cfg, x) {
    return ['  - boot_disk_size: null', '    configuration:', '      - name: ios_config.txt', '        content: |-']
      .concat(cfg.map(function (l) { return '          ' + l; }))
      .concat(['    hide_links: false', '    id: ' + id, '    label: ' + label, '    node_definition: iol-xe', '    parameters: {}',
        '    tags: []', '    x: ' + x, '    y: 0', '    interfaces:',
        '      - id: i0', '        label: Loopback0', '        type: loopback',
        '      - id: i1', '        label: Ethernet0/0', '        type: physical', '        slot: 0',
        '      - id: i2', '        label: Ethernet0/1', '        type: physical', '        slot: 1']);
  }
  var linkIf = o.linkOn00 ? 'i1' : 'i2';
  return ['annotations: []', 'smart_annotations: []', 'nodes:']
    .concat(node('n0', 'r1', r1cfg, -150)).concat(node('n1', 'r2', r2cfg, 150))
    .concat(o.extraNodes || [])
    .concat(['links:', '  - id: l0', '    n1: n0', '    n2: n1', '    i1: ' + linkIf, '    i2: ' + linkIf, '    conditioning: {}',
      '    label: r1-Ethernet0/1<->r2-Ethernet0/1',
      'lab:', '  description: An OSPF lab where the two routers do not become',
      '    neighbors until the timers match.', "  notes: 'one line,", "    it''s folded'", '  title: ' + (o.title || 'my-ospf'),
      '  version: 0.3.1']).join('\n') + '\n';
}
function tmpPair(a, b) {
  var d = fs.mkdtempSync(path.join(os.tmpdir(), 'cml-pack-'));
  fs.writeFileSync(path.join(d, 'b.yaml'), a); fs.writeFileSync(path.join(d, 's.yaml'), b);
  return { dir: d, b: path.join(d, 'b.yaml'), s: path.join(d, 's.yaml') };
}
function cfgOf(doc, label) { var n = doc.nodes.find(function (x) { return x.label === label; }); return n.configuration[0].content; }
function stop(fn, re) { assert.throws(fn, function (e) { return e.stop === true && re.test(e.message); }); }

test('cml-yaml reads the export: list configuration, folded plain value, quoted value over lines, flow {} and []', function () {
  var d = Y.parse(labYaml());
  assert.strictEqual(d.nodes.length, 2);
  assert.strictEqual(d.nodes[0].configuration[0].content.split('\n')[0], 'hostname r1');
  assert.ok(/\n end$|\nend$/.test(d.nodes[0].configuration[0].content));
  assert.strictEqual(d.lab.description, 'An OSPF lab where the two routers do not become neighbors until the timers match.');
  assert.strictEqual(d.lab.notes, "one line, it's folded");
  assert.deepStrictEqual(d.nodes[0].parameters, {});
  assert.deepStrictEqual(d.annotations, []);
  assert.strictEqual(d.lab.version, '0.3.1');
  assert.strictEqual(d.nodes[0].x, -150);
  assert.strictEqual(d.nodes[0].boot_disk_size, null);
});

test('cml-yaml writes what it reads back the same (round trip), block text for a configuration', function () {
  var d = Y.parse(labYaml());
  var out = Y.dump(d);
  assert.deepStrictEqual(Y.parse(out), d);
  assert.ok(/content: \|-\n\s+hostname r1\n/.test(out), 'configuration as a block');
  assert.ok(/version: "0\.3\.1"/.test(out), 'a string that looks like a number stays a string');
});

test('cml-yaml stops on what it does not read, naming the line', function () {
  assert.throws(function () { Y.parse('a: &x 1\nb: *x\n'); }, /line 1: anchors/);
  assert.throws(function () { Y.parse('a: 1\n   b: 2\n'); }, /line 2/);
});

test('mgmt: nx-jump / nx-mgmt / nx-lan, a management port in VRF MGMT on each router, the same in both files', function () {
  var p = tmpPair(labYaml(), labYaml({ hello: 10 }));
  var r = pack.mgmt(p.b, p.s, { iosPassword: 'admin' });
  [r.broken, r.solved].forEach(function (d) {
    var labels = d.nodes.map(function (n) { return n.label; });
    assert.deepStrictEqual(labels, ['r1', 'r2', 'nx-lan', 'nx-jump', 'nx-mgmt']);
    var c = cfgOf(d, 'r2');
    assert.ok(/\ninterface Ethernet0\/0\n vrf forwarding MGMT\n ip address 172\.31\.255\.12 255\.255\.255\.0\n no shutdown\n/.test(c));
    assert.ok(/username admin privilege 15 secret admin\nline vty 0 4\n login local\n transport input ssh\nend$/.test(c), 'before the final end');
    assert.ok(/crypto key generate rsa modulus 3072/.test(c), 'a named host makes the default key');
    var jump = d.nodes.find(function (n) { return n.label === 'nx-jump'; });
    assert.ok(/echo '<your public key>' > \/home\/nx\/\.ssh\/authorized_keys/.test(jump.configuration), 'no key of the author');
    assert.ok(/ip address add 172\.31\.255\.254\/24 dev eth1/.test(jump.configuration));
    assert.ok(/udhcpc -i eth0 -b /.test(jump.configuration) && !/udhcpc[^\n#]* -q/.test(jump.configuration), 'the DHCP client stays on and renews (with -q the address runs out after hours)');
    assert.ok(/while sleep 30; do a=.*NX-JUMP ip=/.test(jump.configuration), 'a new address is written to the console again');
    assert.strictEqual(d.links.length, 1 + 2 + 2);
  });
  assert.strictEqual(r.solved.lab.title, 'my-ospf-solved', 'two labs in CML can be told apart');
  assert.deepStrictEqual(r.meta.fix, [{ node: 'r2', removed: ['interface Ethernet0/1 / ip ospf hello-interval 5'], added: ['interface Ethernet0/1 / ip ospf hello-interval 10'] }]);
  assert.ok(/nx-jump, nx-mgmt and nx-lan are the management network/.test(r.broken.lab.notes));
  assert.ok(/^one line, it's folded\n\n/.test(r.broken.lab.notes), 'the author\'s notes stay first');
});

test('mgmt: the lab uses Ethernet0/0 -> the last free port; the lab uses 172.31.255.0/24 -> a lower one', function () {
  var used = labYaml({ linkOn00: true, r1cfg: ['hostname r1', 'interface Ethernet0/0', ' ip address 172.31.255.1 255.255.255.0', 'end'] });
  var p = tmpPair(used, used);
  var r = pack.mgmt(p.b, p.s, { iosPassword: 'admin' });
  assert.deepStrictEqual(r.meta.mgmt.routers.map(function (x) { return [x.port, x.added_port]; }), [['Ethernet0/1', false], ['Ethernet0/2', true]]);   // r2 configures Ethernet0/1 too
  assert.strictEqual(r.meta.mgmt.net, '172.31.254.0/24');
  assert.ok(r.meta.warnings.some(function (w) { return /uses 172\.31\.255\.0\/24/.test(w); }));
});

test('mgmt: an IOL router with every port used gets one more port', function () {
  var both = labYaml({ r1cfg: ['hostname r1', 'interface Ethernet0/0', ' shutdown', 'interface Ethernet0/1', ' no shutdown', 'end'],
    r2cfg: ['hostname r2', 'interface Ethernet0/0', ' shutdown', 'end'] });
  var p = tmpPair(both, both);
  var r = pack.mgmt(p.b, p.s, { iosPassword: 'admin' });
  assert.deepStrictEqual(r.meta.mgmt.routers.map(function (x) { return [x.port, x.added_port]; }), [['Ethernet0/2', true], ['Ethernet0/2', true]]);
  var r1 = r.broken.nodes[0];
  assert.ok(r1.interfaces.some(function (i) { return i.label === 'Ethernet0/2' && i.slot === 2; }));
});

test('mgmt: --mgmt-port, --mgmt-net, --ios-password, a factory hostname makes a labelled key', function () {
  var both = labYaml({ r1cfg: ['interface Ethernet0/1', ' no shutdown', 'end'] });
  var p = tmpPair(both, both);
  var r = pack.mgmt(p.b, p.s, { iosPassword: 'Lab-2026', mgmtNet: '10.99.0', mgmtPort: 'r2=Ethernet0/0' });
  var c1 = cfgOf(r.broken, 'r1');
  assert.ok(/ip ssh rsa keypair-name nx-ssh/.test(c1));
  assert.ok(/secret Lab-2026/.test(c1));
  assert.ok(/ip address 10\.99\.0\.11 255\.255\.255\.0/.test(c1));
  stop(function () { pack.mgmt(p.b, p.s, { iosPassword: 'a', mgmtPort: 'r2=Ethernet0/1' }); }, /used by the lab/);
  stop(function () { pack.mgmt(p.b, p.s, { iosPassword: 'a', mgmtPort: 'r9=Ethernet0/0' }); }, /no router r9/);
});

test('mgmt stops: a management network already there, different labs, its own login, a VRF MGMT, too many nodes', function () {
  var base = labYaml();
  var withJump = Y.dump(Object.assign(Y.parse(base), {}));
  var doc = Y.parse(withJump); doc.nodes.push({ id: 'n9', label: 'nx-jump', node_definition: 'alpine', interfaces: [] });
  var p1 = tmpPair(Y.dump(doc), base);
  stop(function () { pack.mgmt(p1.b, p1.s, { iosPassword: 'a' }); }, /already has nx-jump/);
  var other = Y.parse(base); other.links = [];
  var p2 = tmpPair(base, Y.dump(other));
  stop(function () { pack.mgmt(p2.b, p2.s, { iosPassword: 'a' }); }, /different links/);
  var login = labYaml({ r1cfg: ['hostname r1', 'username me secret x', 'end'] });
  var p3 = tmpPair(login, login);
  var kept = pack.mgmt(p3.b, p3.s, { iosPassword: 'a' });   // the default: the lab's own login stays
  assert.ok(!/username admin/.test(cfgOf(kept.broken, 'r1')) && /username me secret x/.test(cfgOf(kept.broken, 'r1')));
  assert.ok(/ip ssh version 2/.test(cfgOf(kept.broken, 'r1')), 'the management port and SSH are still added');
  assert.deepStrictEqual(kept.meta.login, { kept: ['r1'] });
  assert.ok(kept.meta.warnings.some(function (w) { return /kept the lab's own login on r1: set NX_IOS_USER \/ NX_IOS_PASSWORD/.test(w); }));
  assert.ok(/username admin privilege 15 secret a/.test(cfgOf(pack.mgmt(p3.b, p3.s, { iosPassword: 'a', login: 'add' }).broken, 'r1')), '--login add');
  stop(function () { pack.mgmt(p3.b, p3.s, { iosPassword: 'a', login: 'stop' }); }, /the lab configures its own login/);
  var plain = tmpPair(base, base);
  assert.ok(/username admin/.test(cfgOf(pack.mgmt(plain.b, plain.s, { iosPassword: 'a' }).broken, 'r1')), 'a lab without its own login gets the admin login as before');
  var vrf = labYaml({ r1cfg: ['hostname r1', 'vrf definition MGMT', 'end'] });
  var p4 = tmpPair(vrf, vrf);
  stop(function () { pack.mgmt(p4.b, p4.s, { iosPassword: 'a' }); }, /VRF named MGMT/);
  var alp = ['  - id: n5', '    label: host', '    node_definition: alpine', '    x: 0', '    y: 200', '    interfaces: []'];
  var two = labYaml({ extraNodes: alp });
  var p5 = tmpPair(two, two);
  assert.ok(pack.mgmt(p5.b, p5.s, { iosPassword: 'a' }), 'from 2.11 the Linux host and the jump host do not take a router\'s place');
  stop(function () { pack.mgmt(p5.b, p5.s, { iosPassword: 'a', cml210: true, maxNodes: 3 }); }, /too many nodes/);
  stop(function () { pack.mgmt(p5.b, p5.s, { iosPassword: 'a', maxNodes: 1 }); }, /too many nodes/);
});

test('the command line: mgmt writes broken.yaml, solved.yaml, cml-pack.json; a stop is one line on stderr with exit 2', function () {
  var cp = require('child_process');
  var p = tmpPair(labYaml(), labYaml({ hello: 10 }));
  var out = path.join(p.dir, 'pack');
  var script = path.join(__dirname, '..', 'scripts', 'cml-pack.js');
  var r = cp.spawnSync(process.execPath, [script, 'mgmt', p.b, p.s, '--out', out], { encoding: 'utf8' });
  assert.strictEqual(r.status, 0, r.stderr);
  assert.ok(/the fix changed: r2 \(1 line changed\)/.test(r.stdout), 'hello 5 -> 10 is one line changed, not one removed + one added');
  ['broken.yaml', 'solved.yaml', 'cml-pack.json'].forEach(function (f) { assert.ok(fs.existsSync(path.join(out, f)), f); });
  assert.strictEqual(JSON.parse(fs.readFileSync(path.join(out, 'cml-pack.json'), 'utf8')).format, 'cml-pack/0');
  // --out the same folder as inputs named broken.yaml / solved.yaml: it stops and the lab as it was stays
  var same = fs.mkdtempSync(path.join(os.tmpdir(), 'cml-pack-same-'));
  fs.writeFileSync(path.join(same, 'broken.yaml'), labYaml()); fs.writeFileSync(path.join(same, 'solved.yaml'), labYaml({ hello: 10 }));
  var before = fs.readFileSync(path.join(same, 'broken.yaml'), 'utf8');
  var over = cp.spawnSync(process.execPath, [script, 'mgmt', path.join(same, 'broken.yaml'), path.join(same, 'solved.yaml'), '--out', same], { encoding: 'utf8' });
  assert.strictEqual(over.status, 2);
  assert.ok(/would write broken\.yaml over your input file - use another --out folder/.test(over.stderr), over.stderr);
  assert.strictEqual(fs.readFileSync(path.join(same, 'broken.yaml'), 'utf8'), before, 'the input is untouched');
  fs.renameSync(path.join(same, 'broken.yaml'), path.join(same, 'my-broken.yaml')); fs.renameSync(path.join(same, 'solved.yaml'), path.join(same, 'my-solved.yaml'));
  var ok2 = cp.spawnSync(process.execPath, [script, 'mgmt', path.join(same, 'my-broken.yaml'), path.join(same, 'my-solved.yaml'), '--out', same], { encoding: 'utf8' });
  assert.strictEqual(ok2.status, 0, 'other names in the same folder are fine');
  assert.strictEqual(fs.readFileSync(path.join(same, 'broken-plain.yaml'), 'utf8'), before, 'the plain copy is the lab as it was');
  var bad = cp.spawnSync(process.execPath, [script, 'mgmt', p.b, '--out', out], { encoding: 'utf8' });
  assert.strictEqual(bad.status, 2);
  assert.ok(/^!! usage:/.test(bad.stderr));
  var help = cp.spawnSync(process.execPath, [script, '--help'], { encoding: 'utf8' });
  assert.ok(/cml-pack\.js mgmt <broken\.yaml> <solved\.yaml> --out <folder>/.test(help.stdout));
});

test('the command line: mgmt stops when an output file is a link to an input (hard link, symbolic link); a name that differs only in case is another file on Linux', function () {
  var cp = require('child_process');
  var script = path.join(__dirname, '..', 'scripts', 'cml-pack.js');
  var run = function (b, s, out) { return cp.spawnSync(process.execPath, [script, 'mgmt', b, s, '--out', out], { encoding: 'utf8' }); };
  var lab = fs.mkdtempSync(path.join(os.tmpdir(), 'cml-pack-link-'));
  var b = path.join(lab, 'mine-broken.yaml'), s = path.join(lab, 'mine-solved.yaml');
  fs.writeFileSync(b, labYaml()); fs.writeFileSync(s, labYaml({ hello: 10 }));
  var before = fs.readFileSync(b, 'utf8');
  var hard = fs.mkdtempSync(path.join(os.tmpdir(), 'cml-pack-hard-'));
  fs.linkSync(b, path.join(hard, 'broken-plain.yaml'));
  var r = run(b, s, hard);
  assert.strictEqual(r.status, 2, r.stdout);
  assert.ok(/would write broken-plain\.yaml over your input file/.test(r.stderr), r.stderr);
  assert.strictEqual(fs.readFileSync(b, 'utf8'), before, 'the input is untouched');
  var soft = fs.mkdtempSync(path.join(os.tmpdir(), 'cml-pack-soft-')), linked = true;
  try { fs.symlinkSync(b, path.join(soft, 'broken.yaml')); } catch (e) { linked = false; }   // Windows without the right to make links
  if (linked) {
    r = run(b, s, soft);
    assert.strictEqual(r.status, 2, r.stdout);
    assert.ok(/would write broken\.yaml over your input file/.test(r.stderr), r.stderr);
    assert.strictEqual(fs.readFileSync(b, 'utf8'), before, 'the input is untouched');
  }
  if (process.platform === 'linux') {
    var cased = fs.mkdtempSync(path.join(os.tmpdir(), 'cml-pack-case-'));
    fs.writeFileSync(path.join(cased, 'Broken.yaml'), labYaml()); fs.writeFileSync(path.join(cased, 'Solved.yaml'), labYaml({ hello: 10 }));
    r = run(path.join(cased, 'Broken.yaml'), path.join(cased, 'Solved.yaml'), cased);
    assert.strictEqual(r.status, 0, 'Broken.yaml and broken.yaml are two files on Linux: ' + r.stderr);
  }
});

test('snapshot: the cml-xray line - the state file in <folder>/states, the right lab, a free port, the password not on it', function () {
  var p = tmpPair(labYaml(), labYaml({ hello: 10 }));
  var out = path.join(p.dir, 'pack');
  var r = pack.mgmt(p.b, p.s, { iosPassword: 'admin' });
  fs.mkdirSync(out); fs.writeFileSync(path.join(out, 'cml-pack.json'), JSON.stringify(r.meta));
  var a = pack.snapshotArgs(out, { as: 'solved', lab: 'my-ospf-solved', settle: 10 }, 18799);
  assert.ok(/cml-xray\.js$/.test(a.args[0]));
  assert.deepStrictEqual(a.args.slice(1, 3), ['--lab', 'my-ospf-solved']);
  assert.strictEqual(a.args[a.args.indexOf('--snapshot') + 1], path.join(out, 'states', 'solved.js'));
  assert.strictEqual(a.args[a.args.indexOf('--port') + 1], '18799');
  assert.strictEqual(a.args[a.args.indexOf('--listen') + 1], '127.0.0.1');
  assert.strictEqual(a.args[a.args.indexOf('--settle') + 1], '10');
  assert.ok(!a.args.some(function (x) { return /password/i.test(x); }));
  stop(function () { pack.snapshotArgs(out, { as: 'solved', lab: 'my-ospf' }, 1); }, /is the broken lab/);
  stop(function () { pack.snapshotArgs(out, { as: 'fixed', lab: 'x' }, 1); }, /--as broken or --as solved/);
  stop(function () { pack.snapshotArgs(p.dir, { as: 'broken', lab: 'x' }, 1); }, /run "cml-pack\.js mgmt" first/);
});

test('cml-xray --snapshot: kept only when every router is read and the routes and neighbors stay the same (timers may change)', async function () {
  var cml = require('../cml-xray.js');
  var rt = [{ prefix: '192.0.2.0/24', next_hop: '', out_iface: 'Ethernet0/1', protocol: 'connected', selected: true }];
  var nb = function (up) { return [{ router_id: '2.2.2.2', state: 'Full', iface: 'Ethernet0/1', full: true, up: up }]; };
  var st = { r1: { routing_table: rt, ospf_neighbors: nb('00:00:01') }, r2: { target_node: 'r2', nx_unread: 'nomgmt' } };
  assert.strictEqual(cml.snapKey(st, ['r1', 'r2']), null, 'a router not read yet');
  var a = cml.snapKey({ r1: { routing_table: rt, ospf_neighbors: nb('00:00:01') } }, ['r1']);
  var b = cml.snapKey({ r1: { routing_table: rt, ospf_neighbors: nb('00:00:11') } }, ['r1']);
  assert.ok(a && a === b, 'a timer is not a change');
  var c = cml.snapKey({ r1: { routing_table: rt.concat([{ prefix: '198.51.100.0/24', next_hop: '192.0.2.2', protocol: 'ospf', selected: true }]), ospf_neighbors: nb('x') } }, ['r1']);
  assert.notStrictEqual(a, c, 'a new route is a change');
  // settles: changes for a while, then stays
  var seq = [{ r2: { nx_unread: 'nomgmt' } }], k = 0;
  var states = function () { k++; return k < 3 ? seq[0] : k < 5 ? { r2: { routing_table: [] } } : { r2: { routing_table: rt } }; };
  var got = await new Promise(function (res) { cml.snapWatch(states, ['r2'], { settle: 0.05, timeout: 5, every: 20 }, function (e, s) { res(e || s); }); });
  assert.deepStrictEqual(got, { r2: { routing_table: rt } });
  var err = await new Promise(function (res) { cml.snapWatch(function () { return { r2: { nx_unread: 'error' } }; }, ['r2'], { settle: 0.05, timeout: 0.1, every: 20 }, function (e) { res(e); }); });
  assert.ok(/not read in 0\.1 s: r2/.test(err.message));
});

// two small states of the test lab: r2's hello timer keeps r1 and r2 apart (broken), then they are Full (solved)
function packWithStates(t) {
  var p = tmpPair(labYaml(), labYaml({ hello: 10 }));
  var out = path.join(p.dir, 'pack');
  var cp = require('child_process'), script = path.join(__dirname, '..', 'scripts', 'cml-pack.js');
  assert.strictEqual(cp.spawnSync(process.execPath, [script, 'mgmt', p.b, p.s, '--out', out]).status, 0);
  var conn = { prefix: '192.0.2.0/24', out_iface: 'Ethernet0/1', next_hop: '', protocol: 'connected', selected: true };
  var lo = { prefix: '2.2.2.2/32', out_iface: 'Ethernet0/1', next_hop: '192.0.2.2', protocol: 'ospf', selected: true };
  var st = function (full) {
    return { r1: { success: true, target_node: 'r1', routing_table: full ? [conn, lo] : [conn], ospf_neighbors: full ? [{ router_id: '2.2.2.2', address: '192.0.2.2', state: 'Full', iface: 'Ethernet0/1', full: true }] : [], interfaces: { 'Ethernet0/1': { up: true } } },
      r2: { success: true, target_node: 'r2', routing_table: [conn], ospf_neighbors: full ? [{ router_id: '192.0.2.1', address: '192.0.2.1', state: 'Full', iface: 'Ethernet0/1', full: true }] : [], interfaces: { 'Ethernet0/1': { up: true } } } };
  };
  fs.mkdirSync(path.join(out, 'states'));
  fs.writeFileSync(path.join(out, 'states', 'broken.js'), 'window.LIVE_STATES = ' + JSON.stringify(st(false)) + ';\n');
  fs.writeFileSync(path.join(out, 'states', 'solved.js'), 'window.LIVE_STATES = ' + JSON.stringify(st(true)) + ';\n');
  return { dir: p.dir, out: out, script: script, cp: cp };
}

test('check: problem.json from the two states, verified; build: lab.yaml + lab-plain.yaml + problem.json + README', function () {
  var w = packWithStates();
  var c = w.cp.spawnSync(process.execPath, [w.script, 'check', w.out], { encoding: 'utf8' });
  assert.strictEqual(c.status, 0, c.stdout + c.stderr);
  assert.ok(/starting at r2, where the fix is/.test(c.stdout));
  assert.ok(/Check: ok/.test(c.stdout));
  var probFile = path.join(w.out, 'problem.json'), prob = JSON.parse(fs.readFileSync(probFile, 'utf8'));
  assert.ok(prob.check.all.length >= 1);
  var dist = path.join(w.dir, 'dist');
  stop(function () { pack.build(w.out, dist, {}); }, /write title_en/);
  prob.title_en = 'Neighbors again'; prob.problem_en = 'r1 and r2 are not <code>Full</code>.<br>Fix it.';
  fs.writeFileSync(probFile, JSON.stringify(prob));
  var r = pack.build(w.out, dist, {});
  assert.deepStrictEqual(r.files.sort(), ['README.md', 'lab-plain.yaml', 'lab.yaml', 'problem.json']);
  var plain = Y.parse(fs.readFileSync(path.join(dist, 'lab-plain.yaml'), 'utf8'));
  assert.strictEqual(plain.lab.title, 'my-ospf-plain', 'not the same title as lab.yaml in CML');
  assert.ok(!plain.nodes.some(function (n) { return /^nx-/.test(n.label); }), 'no management network in the plain lab');
  var md = fs.readFileSync(path.join(dist, 'README.md'), 'utf8');
  assert.ok(/^# Neighbors again\n\nr1 and r2 are not `Full`\.\nFix it\./.test(md));
  assert.ok(/Import\*\* `lab-plain\.yaml`/.test(md) && /Import\*\* `lab\.yaml`/.test(md), 'both ways to solve it');
  assert.ok(/no https:\/\/ and no \//.test(md) && /keep the quotes/.test(md));
  assert.ok(/Not affiliated with or endorsed by Cisco/.test(md));
  assert.ok(/Stop the lab in CML \(cml-xray stops too\), or Ctrl\+C/.test(md), 'how to stop');
  assert.ok(!fs.existsSync(path.join(dist, 'solved')), 'no answer unless asked');
  assert.ok(pack.build(w.out, path.join(w.dir, 'dist2'), { withSolved: true }).files.indexOf('solved/lab.yaml') >= 0);
  // a check that does not tell the labs apart, a real key in the lab: stop
  var bad = JSON.parse(JSON.stringify(prob)); bad.check = { all: [['r1', 'routing_table', 'some', [['prefix', 'eq', '192.0.2.0/24']]]] };
  fs.writeFileSync(probFile, JSON.stringify(bad));
  stop(function () { pack.build(w.out, dist, {}); }, /does not tell the broken lab from the solved one/);
  fs.writeFileSync(probFile, JSON.stringify(prob));
  var yf = path.join(w.out, 'broken.yaml');
  fs.writeFileSync(yf, fs.readFileSync(yf, 'utf8').replace('<your public key>', 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIBexampleexampleexampleexampleexample me@pc'));
  stop(function () { pack.build(w.out, dist, {}); }, /real SSH key/);
});

test('mgmt: a network that overlaps by its mask is taken; a prefix list or a route is not an address', function () {
  var wide = labYaml({ r1cfg: ['hostname r1', 'interface Ethernet0/1', ' ip address 172.31.0.1 255.255.0.0', 'ip prefix-list ANY permit 0.0.0.0/0 le 32', 'ip route 172.30.0.0 255.255.0.0 Null0', 'end'] });
  var p = tmpPair(wide, wide);
  stop(function () { pack.mgmt(p.b, p.s, { iosPassword: 'a' }); }, /no free 172\.31\.x\.0\/24/);   // 172.31.0.0/16 covers them all
  stop(function () { pack.mgmt(p.b, p.s, { iosPassword: 'a', mgmtNet: '172.31.9' }); }, /overlaps a network the lab uses/);
  var pl = labYaml({ r1cfg: ['hostname r1', 'ip prefix-list ANY permit 0.0.0.0/0 le 32', 'end'] });
  var p2 = tmpPair(pl, pl);
  assert.strictEqual(pack.mgmt(p2.b, p2.s, { iosPassword: 'a' }).meta.mgmt.net, '172.31.255.0/24');
});

test('mgmt: a port only the broken export lists is added to the solved one; iosv ports (GigabitEthernet)', function () {
  var solved = Y.parse(labYaml());
  solved.nodes.forEach(function (n) { n.interfaces = n.interfaces.filter(function (i) { return i.label !== 'Ethernet0/0'; }); });
  var p = tmpPair(labYaml(), Y.dump(solved));
  var r = pack.mgmt(p.b, p.s, { iosPassword: 'a' });
  assert.ok(r.solved.nodes[0].interfaces.some(function (i) { return i.label === 'Ethernet0/0'; }));
  assert.strictEqual(r.solved.links.length, r.broken.links.length);
  var gi = labYaml().replace(/iol-xe/g, 'iosv').replace(/Ethernet0\//g, 'GigabitEthernet0/');
  var p2 = tmpPair(gi, gi);
  var r2 = pack.mgmt(p2.b, p2.s, { iosPassword: 'a' });
  assert.deepStrictEqual(r2.meta.mgmt.routers.map(function (x) { return x.port; }), ['GigabitEthernet0/0', 'GigabitEthernet0/0']);
  assert.ok(/interface GigabitEthernet0\/0\n vrf forwarding MGMT/.test(r2.broken.nodes[0].configuration[0].content));
});

test('cml-yaml: folded blocks keep one newline per blank line; hostile input stops (prototype keys, depth, size)', function () {
  assert.strictEqual(Y.parse('a: >\n  one\n  two\n\n  three\n').a, 'one two\nthree\n');
  assert.strictEqual(Y.parse('a: >-\n  one\n\n\n  two\n').a, 'one\n\ntwo');
  assert.throws(function () { Y.parse('__proto__:\n  x: 1\n'); }, /a key named __proto__ is not read/);
  assert.throws(function () { Y.parse('a: {constructor: 1}\n'); }, /a key named constructor/);
  var deep = ''; for (var i = 0; i < 70; i++) deep += new Array(i + 1).join('  ') + 'k' + i + ':\n';
  assert.throws(function () { Y.parse(deep + new Array(71).join('  ') + 'v: 1\n'); }, /nested deeper than 64/);
  assert.throws(function () { Y.parse('a: ' + new Array(17 * 1024 * 1024).join('x')); }, /larger than 16 MB/);
});

test('build: every SSH public key type and a private key block stop it', function () {
  var w = packWithStates();
  var probFile = path.join(w.out, 'problem.json');
  w.cp.spawnSync(process.execPath, [w.script, 'check', w.out]);
  var prob = JSON.parse(fs.readFileSync(probFile, 'utf8')); prob.title_en = 't'; prob.problem_en = 'p'; fs.writeFileSync(probFile, JSON.stringify(prob));
  var yf = path.join(w.out, 'broken.yaml'), orig = fs.readFileSync(yf, 'utf8');
  var dashes = '-----', priv = dashes + 'BEGIN ' + 'OPENSSH PRIVATE KEY' + dashes;   // built here so no key-like line sits in the source
  ['sk-ecdsa-sha2-nistp256@openssh.com AAAAInNrLWVjZHNhLXNoYTItbmlzdHAyNTZAb3BlbnNzaC5jb20 x', 'ecdsa-sha2-nistp384 AAAAE2VjZHNhLXNoYTItbmlzdHAzODQ x', priv].forEach(function (k) {
    fs.writeFileSync(yf, orig.replace('<your public key>', k));
    stop(function () { pack.build(w.out, path.join(w.dir, 'd'), {}); }, /real SSH key/);
  });
  fs.writeFileSync(yf, orig);
  assert.ok(pack.build(w.out, path.join(w.dir, 'd'), {}).files.length >= 4);
});

test('cml-yaml: a "double quoted" value over lines as CML writes it (\\ at a line end joins, "\\ " keeps a space, \\n escapes)', function () {
  var t = 'lab:\n  notes: "# Guide\\n\\nStep 1 configure\\\n    \\ VLANs on SW1\\n\\tdone\\n\\\n    \\nNext line\n    and folded"\n  title: x\n';
  var d = Y.parse(t);
  assert.strictEqual(d.lab.notes, '# Guide\n\nStep 1 configure VLANs on SW1\n\tdone\n\nNext line and folded');
  assert.strictEqual(d.lab.title, 'x');
  assert.strictEqual(Y.parse("a: 'one\n  two\n\n  three'\n").a, 'one two\nthree', 'single quotes fold the same way');
  assert.throws(function () { Y.parse('a: "bad \\q escape\n  more"\n'); }, /an escape it does not read/);
});

test('mgmt: every port used on iosv / iosvl2 -> one port is added with the name CML uses; a switch port gets no switchport', function () {
  var lab = function (def, labels, linkAll) {
    var d = Y.parse(labYaml().replace(/iol-xe/g, def));
    d.nodes.forEach(function (n) { n.interfaces = labels.map(function (l, k) { return { id: 'i' + k, label: l, type: 'physical', slot: k }; }); n.configuration[0].content = 'hostname ' + n.label + '\nend'; });
    d.links = linkAll ? labels.map(function (l, k) { return { id: 'l' + k, n1: 'n0', i1: 'i' + k, n2: 'n1', i2: 'i' + k }; }) : [];
    return Y.dump(d);
  };
  var v = lab('iosv', ['GigabitEthernet0/0', 'GigabitEthernet0/1'], true), p = tmpPair(v, v);
  var r = pack.mgmt(p.b, p.s, { iosPassword: 'a' });
  assert.deepStrictEqual(r.meta.mgmt.routers.map(function (x) { return [x.port, x.added_port]; }), [['GigabitEthernet0/2', true], ['GigabitEthernet0/2', true]]);
  var labels = []; for (var k = 0; k < 5; k++) labels.push('GigabitEthernet' + Math.floor(k / 4) + '/' + (k % 4));
  var sw = lab('iosvl2', labels, true), p2 = tmpPair(sw, sw);
  var r2 = pack.mgmt(p2.b, p2.s, { iosPassword: 'a' });
  assert.strictEqual(r2.meta.mgmt.routers[0].port, 'GigabitEthernet1/1', 'iosvl2 names its ports 0/0..0/3, 1/0..');
  assert.ok(/\ninterface GigabitEthernet1\/1\n no switchport\n vrf forwarding MGMT\n/.test(r2.broken.nodes[0].configuration[0].content));
  var full = []; for (k = 0; k < 16; k++) full.push('GigabitEthernet0/' + k);
  var f16 = lab('iosv', full, true), p3 = tmpPair(f16, f16);
  stop(function () { pack.mgmt(p3.b, p3.s, { iosPassword: 'a' }); }, /iosv has no more \(16\)/);
  var own = labYaml({ r1cfg: ['hostname r1', 'username me secret x', 'end'] }), p4 = tmpPair(own, own);
  stop(function () { pack.mgmt(p4.b, p4.s, { iosPassword: 'a', login: 'stop' }); }, /--keep-login: your login stays as it is and only the management port and SSH are added \(then set NX_IOS_USER \/ NX_IOS_PASSWORD/);
  var md = pack.readme({ title_en: 'T', problem_en: 'P' }, { titles: { broken: 'lab1' }, count: '2', login: { kept: ['r1'] } }, false);
  assert.ok(/This lab keeps its own login \(r1\)\. Before cml-xray, set that login:/.test(md), 'the handout README says which login cml-xray uses');
  assert.ok(/export NX_IOS_USER=<the lab user> NX_IOS_PASSWORD='<its password>'/.test(md) && /\$env:NX_IOS_USER='<the lab user>'; \$env:NX_IOS_PASSWORD='<its password>'/.test(md), 'bash and PowerShell');
  assert.ok(!/NX_IOS_USER/.test(pack.readme({ title_en: 'T', problem_en: 'P' }, { titles: { broken: 'lab1' }, count: '2' }, false)));
});

test('the handout README: --setup first, PowerShell too, the nx_jump key; a Japanese README when problem.json has Japanese', function () {
  var meta = { titles: { broken: 'lab1' }, count: '2' };
  var en = pack.readme({ title_en: 'T', problem_en: 'P', title_ja: '題', problem_ja: '問題文' }, meta, false, 'en');
  assert.ok(/^\[日本語\]\(README\.ja\.md\)/.test(en));
  assert.ok(/node cml-xray\.js --setup\n# each time: it asks for the CML password\nnode cml-xray\.js --lab "lab1" --problem "<this folder>\/problem\.json"\n# if it does not start, this says what to fix: node cml-xray\.js --check --lab "lab1"\n/.test(en), '--setup, then the run (the path in quotes), then --check if it does not start');
  assert.ok(/```powershell\n# PowerShell\n\$env:CML_HOST=/.test(en) && /\$env:NX_JUMP_KEY="\$HOME\\\.ssh\\nx_jump"/.test(en), 'PowerShell with the nx_jump key');
  assert.ok(/export NX_JUMP_KEY=~\/\.ssh\/nx_jump/.test(en) && !/id_ed25519/.test(en));
  var ja = pack.readme({ title_en: 'T', problem_en: 'P', title_ja: '題', problem_ja: '問題文' }, meta, false, 'ja');
  assert.ok(/^\[English\]\(README\.md\)\n\n# 題\n\n問題文\n/.test(ja));
  assert.ok(/## CML だけで解く/.test(ja) && /CML のパスワードを聞かれます/.test(ja));
  assert.ok(!/this folder|# once|the key --setup makes/.test(ja) && /--problem "<このフォルダ>\/problem\.json"/.test(ja) && /# 起動しない時は、直す所を言います: node cml-xray\.js --check/.test(ja) && /# 1 回だけ/.test(ja), 'no English notes left in the Japanese README');
  var w = packWithStates(), probFile = path.join(w.out, 'problem.json');
  w.cp.spawnSync(process.execPath, [w.script, 'check', w.out]);
  var prob = JSON.parse(fs.readFileSync(probFile, 'utf8'));
  prob.title_ja = '隣接'; prob.problem_ja = 'r1 と r2 が Full になりません。';
  fs.writeFileSync(probFile, JSON.stringify(prob));
  var only = pack.build(w.out, path.join(w.dir, 'ja1'), {});
  assert.deepStrictEqual(only.files.filter(function (f) { return /README/.test(f); }), ['README.md'], 'Japanese only: one README, in Japanese');
  assert.ok(/^# 隣接/.test(fs.readFileSync(path.join(w.dir, 'ja1', 'README.md'), 'utf8')));
  prob.title_en = 'Neighbors'; prob.problem_en = 'r1 and r2 are not Full.'; fs.writeFileSync(probFile, JSON.stringify(prob));
  var both = pack.build(w.out, path.join(w.dir, 'ja2'), {});
  assert.ok(both.files.indexOf('README.md') >= 0 && both.files.indexOf('README.ja.md') >= 0);
});

test('snapshot asks for the CML password once and gives it to both runs; a note when the problem names a router the check is not on', async function () {
  var asked = 0, cml = { loadSetup: function () { return { host: '192.0.2.10', user: 'admin' }; }, setupEnv: require('../cml-xray.js').setupEnv };
  var env = await pack.snapshotEnv({}, cml, function (q) { asked++; assert.ok(/CML password for admin@192\.0\.2\.10 \(asked once/.test(q)); return Promise.resolve('pw'); });
  assert.strictEqual(asked, 1); assert.strictEqual(env.CML_PASSWORD, 'pw'); assert.strictEqual(env.CML_HOST, '192.0.2.10');
  var env2 = await pack.snapshotEnv({ CML_PASSWORD: 'set' }, cml, function () { asked++; return Promise.resolve('x'); });
  assert.strictEqual(asked, 1, 'not asked when CML_PASSWORD is set'); assert.strictEqual(env2.CML_PASSWORD, 'set');
  var n = pack.routerNote({ problem_en: 'From r1, reach 3.3.3.3.', check: { all: [['r3', 'routing_table', 'some', []]] } }, ['r1', 'r2', 'r3'], 'mylab');
  assert.ok(/the problem text names r1 but the check looks at r3/.test(n) && /check suggest mylab\/states\/broken\.js mylab\/states\/solved\.js --focus r1/.test(n));
  assert.strictEqual(pack.routerNote({ problem_en: 'r3 is wrong', check: { all: [['r3', 'x', 'eq', 1]] } }, ['r1', 'r3']), '');
  assert.strictEqual(pack.routerNote({ problem_en: 'r10 is wrong', check: { all: [['r3', 'x', 'eq', 1]] } }, ['r1', 'r3']), '', 'r1 is not r10');
});
