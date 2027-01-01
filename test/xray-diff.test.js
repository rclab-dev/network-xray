// xray-diff.test.js - what changed between a baseline and now (xray-diff.js, xray-query.js diff, MCP state_diff).
// The pairs are real recordings: demo/bgp-lp (q21, one Local Preference changed on r1) and demo/frame* (the OSPF
// triangle, r1-r2 cut and restored). Run: node --test   (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var fs = require('fs');
var path = require('path');
var cp = require('child_process');

var ROOT = path.join(__dirname, '..');
var xd = require(path.join(ROOT, 'xray-diff.js'));
var query = require(path.join(ROOT, 'scripts', 'xray-query.js'));
function load(rel) { return JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8')); }
function clone(o) { return JSON.parse(JSON.stringify(o)); }
function kinds(d) { return d.changes.map(function (c) { return c.kind; }); }

test('one Local Preference changed on r1 (q21): the best path that moved comes first, with the router\'s reason', function () {
  var d = xd.diffStates(load('demo/bgp-lp/frameA.json'), load('demo/bgp-lp/frameB.json'));
  assert.deepStrictEqual(kinds(d), ['best_path_changed', 'route_changed']);
  var c = d.changes[0];
  assert.deepStrictEqual([c.node, c.item, c.before, c.after, c.reason], ['r1', '8.8.8.0/24', 'via 10.11.0.20', 'via 10.10.0.20', 'Local Pref']);
  assert.deepStrictEqual(d.unchanged, ['r2', 'r3']);
  assert.strictEqual(d.none, false);
});

test('a link cut (OSPF triangle): interfaces down, then adjacencies lost, then routes removed, each with the router it came from', function () {
  var d = xd.diffStates(load('demo/frameA.json'), load('demo/frameB.json'));
  var k = kinds(d), first = function (x) { return k.indexOf(x); }, last = function (x) { return k.lastIndexOf(x); };
  assert.ok(last('iface_down') < first('ospf_adjacency_lost') && last('ospf_adjacency_lost') < first('route_removed'), k.join(','));
  assert.deepStrictEqual(d.changes.filter(function (c) { return c.kind === 'iface_down'; }).map(function (c) { return c.node + ' ' + c.item; }), ['r1 eth1', 'r2 eth1']);
  var lo = d.changes.filter(function (c) { return c.kind === 'route_removed' && c.item === '3.3.3.3/32' && c.node === 'r1'; })[0];
  assert.deepStrictEqual(lo.originated_by, ['r3'], 'a loopback prefix names the one router that has it');
  // restored: the same things come back, after anything that broke (nothing broke here)
  var back = xd.diffStates(load('demo/frameB.json'), load('demo/frameD.json'));
  assert.ok(kinds(back).every(function (x) { return /_up$|_new$|_added$/.test(x); }), kinds(back).join(','));
  var added = back.changes.filter(function (c) { return c.kind === 'route_added' && c.item === '2.2.2.2/32'; })[0];
  assert.deepStrictEqual(added.originated_by, ['r2'], 'a prefix new in the later state is found there');
});

test('nothing changed: none, no changes, every router unchanged', function () {
  var a = load('demo/frameA.json');
  var d = xd.diffStates(a, clone(a));
  assert.strictEqual(d.none, true);
  assert.deepStrictEqual(d.changes, []);
  assert.deepStrictEqual(d.unchanged, Object.keys(a).sort());
});

test('what moves by itself is not compared: uptimes, prefix counts, timestamps, the management network', function () {
  var a = load('demo/bgp-lp/frameA.json'), b = clone(a);
  b.r1.bgp_neighbors.forEach(function (n) { n.up_down = '01:02:03'; n.pfx_rcvd = 7; });
  b.r1.collected_at = 'later'; b.r1._sig = 99;
  b.r1.interfaces = Object.assign({}, b.r1.interfaces, { eth0: { up: false, ip: '172.20.20.3/24' } });
  a.r1.interfaces = Object.assign({}, a.r1.interfaces, { eth0: { up: true, ip: '172.20.20.3/24' } });
  b.r1.routing_table = (b.r1.routing_table || []).concat([{ prefix: '0.0.0.0/0', next_hop: '172.20.20.1', out_iface: 'eth0', protocol: 'kernel', selected: true }]);
  var d = xd.diffStates(a, b);
  assert.strictEqual(d.none, true, JSON.stringify(d.changes));
});

test('an OSPF interface value both ends must share, an interface leaving OSPF, a BGP session down, a router gone', function () {
  var a = load('demo/frameA.json'), b = clone(a);
  a.r1.ospf_ifaces = { eth1: { area: '0.0.0.0', hello: 10, dead: 40, mtu: 1500 }, eth2: { area: '0.0.0.0', hello: 10, dead: 40, mtu: 1500 } };
  b.r1.ospf_ifaces = { eth1: { area: '0.0.0.0', hello: 5, dead: 40, mtu: null } };   // mtu not reported now: not compared
  a.r2.bgp_neighbors = [{ ip: '10.0.0.9', state: 'Established' }]; b.r2.bgp_neighbors = [{ ip: '10.0.0.9', state: 'Active' }];
  delete b.r3;
  var d = xd.diffStates(a, b);
  assert.deepStrictEqual(d.changes.slice(0, 4).map(function (c) { return c.kind + ' ' + c.node + ' ' + c.item; }),
    ['node_removed r3 r3', 'ospf_if_left r1 eth2', 'ospf_if_value r1 eth1 hello', 'bgp_session_down r2 10.0.0.9']);
  var h = d.changes[2];
  assert.deepStrictEqual([h.before, h.after], [10, 5]);
  assert.ok(!d.changes.some(function (c) { return /mtu/.test(c.item); }), 'a value one side did not report is not compared');
});

test('a next hop now resolved through the management network (B06, real FRR 10.7.1) comes first and says so', function () {
  var d = xd.diffStates(load('test/fixtures/frr-recursive-b06/before.json'), load('test/fixtures/frr-recursive-b06/after.json'));
  var c = d.changes[0];
  assert.deepStrictEqual([c.kind, c.node, c.item, c.via_mgmt], ['route_changed', 'r3', '198.51.100.0/24', true]);
  assert.match(c.after, /resolved via 172.20.20.1 on eth0, management network/);
  assert.ok(kinds(d).slice(1).every(function (k) { return k === 'best_path_changed'; }), kinds(d).join(','));
});

test('a best path lost to dampening of that same path: the reason says route dampening', function () {
  var a = { r1: { bgp_routes: [{ prefix: '203.0.113.1/32', next_hop: '10.0.12.2', best: true, status: '*>' }] } };
  var b = { r1: { bgp_routes: [{ prefix: '203.0.113.1/32', next_hop: '10.0.12.2', valid: false, damped: true, status: '  ' }] } };
  var d = xd.diffStates(a, b);
  var c = d.changes.filter(function (x) { return x.kind === 'best_path_changed'; })[0];
  assert.deepStrictEqual([c.before, c.after, c.reason], ['via 10.0.12.2', 'no best path', 'route dampening']);
});

test('a best path lost to something else, while a DIFFERENT path for the same prefix was already (and still is) damped: no dampening reason borrowed from the unrelated path', function () {
  var a = { r1: { bgp_routes: [
    { prefix: '203.0.113.1/32', next_hop: '10.0.12.2', best: true, status: '*>' },           // A: the best path, about to be lost
    { prefix: '203.0.113.1/32', next_hop: '10.0.13.3', valid: false, damped: true, status: '  ' }   // B: unrelated, already damped before and after
  ] } };
  var b = { r1: { bgp_routes: [
    { prefix: '203.0.113.1/32', next_hop: '10.0.13.3', valid: false, damped: true, status: '  ' }   // A withdrawn entirely; B unchanged, still damped
  ] } };
  var d = xd.diffStates(a, b);
  var c = d.changes.filter(function (x) { return x.kind === 'best_path_changed'; })[0];
  assert.deepStrictEqual([c.before, c.after], ['via 10.0.12.2', 'no best path']);
  assert.ok(!c.reason, 'A (the lost best path) was never damped - B being damped is unrelated and must not be read as the reason: ' + JSON.stringify(c));
});

test('ECMP: one of two next hops gone is a change (every next hop is compared, not only the first)', function () {
  var row = function (nhs) { return { prefix: '10.9.9.0/24', protocol: 'ospf', selected: true, next_hop: nhs[0].ip, out_iface: nhs[0].iface, nexthops: nhs }; };
  var a = { r1: { routing_table: [row([{ ip: '10.0.12.2', iface: 'eth1' }, { ip: '10.0.13.3', iface: 'eth2' }])] } };
  var b = { r1: { routing_table: [row([{ ip: '10.0.12.2', iface: 'eth1' }])] } };
  var d = xd.diffStates(a, b);
  assert.deepStrictEqual(kinds(d), ['route_changed']);
  assert.match(d.changes[0].before, /10.0.13.3 on eth2/);
});

test('causes come before what they broke: an OSPF interface value before the adjacency it took down', function () {
  var a = load('demo/frameA.json'), b = clone(a);
  a.r1.ospf_ifaces = { eth1: { hello: 10 } }; b.r1.ospf_ifaces = { eth1: { hello: 5 } };
  b.r1.ospf_neighbors = (b.r1.ospf_neighbors || []).filter(function (x) { return x.iface !== 'eth1'; });
  var k = kinds(xd.diffStates(a, b));
  assert.ok(k.indexOf('ospf_if_value') >= 0 && k.indexOf('ospf_if_value') < k.indexOf('ospf_adjacency_lost'), k.join(','));
});

test('xray-query diff: the same answer, one router, a note when nothing changed, an unknown router is an error', function () {
  var a = 'demo/frameA.json', b = 'demo/frameB.json';
  var r = query.run(['diff', path.join(ROOT, a), path.join(ROOT, b), 'r3']);
  assert.ok(r.changes.length && r.changes.every(function (c) { return c.node === 'r3'; }));
  var same = query.run(['diff', path.join(ROOT, a), path.join(ROOT, a)]);
  assert.strictEqual(same.none, true);
  assert.strictEqual(same.note, 'no change from the baseline');
  assert.throws(function () { query.run(['diff', path.join(ROOT, a), path.join(ROOT, b), 'zz']); }, function (e) { return /unknown node: zz/.test(e.message); });
  var t = cp.spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'xray-query.js'), 'diff', a, a, '--format', 'table'], { cwd: ROOT, encoding: 'utf8' });
  assert.strictEqual(t.status, 0, t.stderr);
  assert.match(t.stdout, /^Changed from the baseline \(0\)\n {2}\(none\)/);
  assert.ok(t.stdout.split('\n').every(function (l) { return l.length < 100; }), 'lines stay under 100 characters');
});

test('MCP state_diff: read-only, one of the default tools, the same answer as xray-query diff', async function () {
  var mcp = require(path.join(ROOT, 'scripts', 'xray-mcp.js'));
  var t = mcp.TOOLS.filter(function (x) { return x.name === 'state_diff'; })[0];
  assert.ok(t, 'listed by default');
  assert.strictEqual(t.annotations.readOnlyHint, true);
  assert.deepStrictEqual(t.inputSchema.required, ['before', 'after']);
  var args = { before: path.join(ROOT, 'demo/bgp-lp/frameA.json'), after: path.join(ROOT, 'demo/bgp-lp/frameB.json') };
  var r = await mcp.handle({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'state_diff', arguments: args } });
  assert.ok(!r.result.isError, JSON.stringify(r));
  assert.deepStrictEqual(r.result.structuredContent, query.run(['diff', args.before, args.after]));
});

test('xray-diff.js runs in the page too (no require, no fs)', function () {
  var src = fs.readFileSync(path.join(ROOT, 'xray-diff.js'), 'utf8');
  assert.ok(!/\brequire\s*\(/.test(src), 'no require');
  var win = {}; new Function('window', src)(win);
  assert.strictEqual(typeof win.xrayDiff.diffStates, 'function');
});

// three cases from a code reading (v1.4.1): each failed before the fix
function oneRouter() {
  return { interfaces: { eth1: { up: true, ip: '10.0.0.1/30' } }, routing_table: [],
    ospf_neighbors: [{ iface: 'eth1', router_id: '2.2.2.2', state: 'Full' }],
    bgp_neighbors: [{ ip: '10.0.0.2', state: 'Established' }, { ip: '10.0.0.2', vrf: 'blue', state: 'Active' }] };
}

test('a node given as null does not stop the comparison', function () {
  var d = xd.diffStates({ r1: oneRouter(), r2: null }, { r1: oneRouter() });
  assert.strictEqual(d.none, true);
  assert.deepStrictEqual(d.unchanged, ['r1', 'r2']);
});

test('a field one side did not collect is not compared (not reported as lost or new) and is listed under not_compared', function () {
  var a = oneRouter(); delete a.ospf_neighbors;
  var d = xd.diffStates({ r1: oneRouter() }, { r1: a });
  assert.strictEqual(d.none, true, JSON.stringify(d.changes));
  assert.deepStrictEqual(d.not_compared, [{ node: 'r1', field: 'ospf_neighbors', missing_in: 'after' }]);
  var b = oneRouter(); b.ospf_neighbors = [];   // collected, and empty: that is a loss
  assert.deepStrictEqual(kinds(xd.diffStates({ r1: oneRouter() }, { r1: b })), ['ospf_adjacency_lost']);
  assert.ok(!('not_compared' in xd.diffStates({ r1: oneRouter() }, { r1: oneRouter() })), 'no key when every field is compared');
});

test('BGP peers with the same address in two VRFs are kept apart: one going down is reported', function () {
  var a = oneRouter(); a.bgp_neighbors = [{ ip: '10.0.0.2', state: 'Idle' }, { ip: '10.0.0.2', vrf: 'blue', state: 'Active' }];
  var d = xd.diffStates({ r1: oneRouter() }, { r1: a });
  assert.deepStrictEqual(d.changes.map(function (c) { return c.kind + ' ' + c.item; }), ['bgp_session_down 10.0.0.2']);
  var c = oneRouter(); c.bgp_neighbors = [{ ip: '10.0.0.2', state: 'Established' }, { ip: '10.0.0.2', vrf: 'blue', state: 'Established' }];
  assert.deepStrictEqual(xd.diffStates({ r1: oneRouter() }, { r1: c }).changes.map(function (x) { return x.kind + ' ' + x.item; }), ['bgp_session_up 10.0.0.2 (vrf blue)']);
});

test('an interface added or removed: new is reported, a removed one that was down is not called up', function () {
  function r(ifs) { return { r1: { interfaces: ifs } }; }
  var up = { up: true, ip: '10.0.0.1/24' }, down = { up: false, ip: '10.0.0.1/24' };
  var d = xd.diffStates(r({ eth1: up }), r({ eth1: up, eth2: { up: true }, eth3: { up: false } }));
  assert.deepStrictEqual(d.changes.map(function (c) { return [c.kind, c.item, c.before, c.after].join(' '); }),
    ['iface_added eth2 absent up', 'iface_added eth3 absent down']);
  // removed while up stays a cause (first); removed while it was already down comes after what broke
  d = xd.diffStates(r({ eth1: up, eth2: down }), r({}));
  assert.deepStrictEqual(d.changes.map(function (c) { return [c.kind, c.item, c.before, c.after].join(' '); }),
    ['iface_down eth1 up absent', 'iface_removed eth2 down absent']);
  // the page's lines
  xd.setBaseline(r({ eth2: down }));
  var t = xd.changeLines(r({ eth3: up }), null, 'en').items.map(function (x) { return x.text; });
  assert.deepStrictEqual(t, ['eth2: interface gone (was down)', 'eth3: interface new — up']);
  xd.clearBaseline();
});

test('a resolution with only an interface, or only the management mark, is compared; "false" written by hand is down', function () {
  function rt(rv) { return { r1: { routing_table: [{ prefix: '9.9.9.9/32', protocol: 'bgp', next_hop: '10.0.12.1', out_iface: 'eth1', resolved_via: rv }] } }; }
  var d = xd.diffStates(rt({ ip: '', iface: 'eth1' }), rt({ ip: '', iface: 'eth2' }));
  assert.deepStrictEqual(d.changes.map(function (c) { return c.kind + ' ' + c.after; }), ['route_changed bgp 10.0.12.1 on eth1 (resolved on eth2)']);
  d = xd.diffStates(rt({ ip: '', iface: '' }), rt({ ip: '', iface: '', via_mgmt: true }));
  assert.strictEqual(d.changes.length, 1); assert.strictEqual(d.changes[0].via_mgmt, true);
  d = xd.diffStates({ r1: { interfaces: { eth1: { up: true } } } }, { r1: { interfaces: { eth1: { up: 'false' } } } });
  assert.deepStrictEqual(d.changes.map(function (c) { return c.kind; }), ['iface_down']);
  d = xd.diffStates({ r1: { interfaces: { eth1: { up: 'false' } } } }, { r1: { interfaces: { eth1: { up: false } } } });
  assert.strictEqual(d.none, true);
});

test('a lab whose management network is not 172.20.20.0/24 (netlab): --mgmt-subnet / mgmt_subnet leave it out', async function () {
  var os = require('os'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nx-mg-'));
  function st(ip) { return { r1: { interfaces: { eth0: { up: true, ip: ip }, eth1: { up: true, ip: '10.0.0.1/30' } } } }; }
  var b = path.join(dir, 'b.json'), a = path.join(dir, 'a.json');
  fs.writeFileSync(b, JSON.stringify(st('192.168.121.101/24'))); fs.writeFileSync(a, JSON.stringify(st('192.168.121.102/24')));
  assert.deepStrictEqual(query.run(['diff', b, a]).changes.map(function (c) { return c.kind + ' ' + c.item; }), ['iface_address eth0']);
  assert.strictEqual(query.run(['diff', b, a], { mgmtSubnet: '192.168.121.0/24' }).none, true);
  assert.strictEqual(query.run(query.parseOptions(['diff', b, a, '--mgmt-subnet=192.168.121.0/24']).args, { mgmtSubnet: '192.168.121.0/24' }).none, true);
  assert.throws(function () { query.run(['diff', b, a], { mgmtSubnet: 'lab' }); }, function (e) { return /IPv4 subnet/.test(e.message); });
  assert.throws(function () { query.run(['state', b], { mgmtSubnet: '192.168.121.0/24' }); }, function (e) { return /for diff only/.test(e.message); });
  var t = cp.spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'xray-query.js'), 'diff', b, a, '--mgmt-subnet', '192.168.121.0/24'], { cwd: ROOT, encoding: 'utf8' });
  assert.strictEqual(t.status, 0, t.stderr); assert.strictEqual(JSON.parse(t.stdout).none, true);
  var mcp = require(path.join(ROOT, 'scripts', 'xray-mcp.js'));
  var r = await mcp.handle({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'state_diff', arguments: { before: b, after: a, mgmt_subnet: '192.168.121.0/24' } } });
  assert.ok(!r.result.isError, JSON.stringify(r)); assert.strictEqual(r.result.structuredContent.none, true);
  fs.rmSync(dir, { recursive: true, force: true });
});
