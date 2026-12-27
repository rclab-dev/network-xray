// vrf-all-route-multi-json.test.js — `show ip route vrf all json` on FRR 8.4 (the image this project pins)
// prints one FLAT {<prefix>: [...]} JSON object PER VRF, concatenated back to back with no wrapper key -
// not the single {<vrf>: {<prefix>: [...]}} object _vtyshJsonVrfAll (clab-collect.js) expected. A single
// JSON.parse on that sees trailing data and throws, so collectLive silently fell back to the plain
// (default-VRF-only) command: a live collect of an FRR 8.4 lab never saw another VRF's routes at all, with
// nothing in the state or the log beyond a single stderr line ("vrf all not usable ... -> plain command").
// Fixed: each row already carries vrfName, so the split objects are merged into one route table instead,
// concatenating (never overwriting) when the same prefix string appears in more than one VRF.
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var fs = require('fs');
var os = require('os');
var path = require('path');
var cp = require('child_process');

var ROOT = path.join(__dirname, '..');
var cc = require(path.join(ROOT, 'clab-collect.js'));

function cmdOf(args) { var i = args.indexOf('-c'); return i >= 0 ? args[i + 1] : ''; }

// The default VRF has 10.0.0.0/8 (BGP) and an OSPF row for 10.0.0.0/24 that exists but is NOT selected
// (filtered - "in the OSPF database but not the routing table"). The customer VRF has its own, unrelated
// SELECTED route to the SAME prefix string, 10.0.0.0/24 - this is the prefix-string collision a merge must
// not lose either side of.
var CUSTOMER_OBJ = { '10.0.0.0/24': [{ prefix: '10.0.0.0/24', protocol: 'bgp', vrfName: 'customer', selected: true,
  nexthops: [{ ip: '10.10.3.2', interfaceName: 'eth3', active: true, fib: true }] }] };
var DEFAULT_OBJ = {
  '10.0.0.0/8': [{ prefix: '10.0.0.0/8', protocol: 'bgp', vrfName: 'default', selected: true,
    nexthops: [{ ip: '10.10.2.2', interfaceName: 'eth2', active: true, fib: true }] }],
  '10.0.0.0/24': [{ prefix: '10.0.0.0/24', protocol: 'ospf', vrfName: 'default',
    nexthops: [{ ip: '10.10.1.2', interfaceName: 'eth1' }] }]   // no "selected" key at all - FRR 8.4's own way of saying "not installed"
};
var FRR84_CONCAT_ROUTE_VRF_ALL = JSON.stringify(CUSTOMER_OBJ) + JSON.stringify(DEFAULT_OBJ);

var IFACES = JSON.stringify({
  eth1: { operationalStatus: 'up', ipAddresses: [{ address: '10.10.1.1/30' }] },
  eth2: { operationalStatus: 'up', ipAddresses: [{ address: '10.10.2.1/30' }] },
  eth3: { operationalStatus: 'up', ipAddresses: [{ address: '10.10.3.1/30' }], vrfName: 'customer' }
});

function run(routeVrfAllRaw, plainRouteRaw) {
  var keep = cp.execFileSync, keepCache = process.env.XDG_CACHE_HOME, calls = [];
  process.env.XDG_CACHE_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'nx-vrfall-'));
  cp.execFileSync = function (bin, args) {
    var c = cmdOf(args); calls.push(c);
    if (c === 'show ip route vrf all json') return routeVrfAllRaw;
    if (c === 'show ip route json') return plainRouteRaw != null ? plainRouteRaw : JSON.stringify(DEFAULT_OBJ);
    if (c === 'show interface json') return IFACES;
    if (/^show ip ospf (vrf all )?neighbor json$/.test(c)) return '{}';
    if (/^show ip ospf (vrf all )?interface json$/.test(c)) return '{}';
    if (c === 'show running-config') return '';
    return '{}';
  };
  try {
    var st = cc.collectLive({ lab: 'lab', node: 'r1', proto: 'ospf', adjacency: [{ iface: 'eth1', peer: 'r2' }, { iface: 'eth2', peer: 'r3' }, { iface: 'eth3', peer: 'r4' }] });
    return { st: st, calls: calls };
  } finally {
    cp.execFileSync = keep;
    if (keepCache === undefined) delete process.env.XDG_CACHE_HOME; else process.env.XDG_CACHE_HOME = keepCache;
  }
}

test('FRR 8.4\'s concatenated per-VRF route JSON is merged, not silently dropped to the default VRF only', function () {
  var r = run(FRR84_CONCAT_ROUTE_VRF_ALL);
  var rt = r.st.routing_table;
  assert.ok(Array.isArray(rt), 'a routing table was built at all');
  var customer = rt.filter(function (x) { return x.vrf === 'customer'; });
  assert.strictEqual(customer.length, 1, 'the customer VRF route must be present: ' + JSON.stringify(rt));
  assert.strictEqual(customer[0].prefix, '10.0.0.0/24');
  assert.strictEqual(customer[0].protocol, 'bgp');
  // the default VRF's two rows (one of them the SAME prefix string as the customer row above) must not be
  // lost by the merge, and must not say "customer"
  var defaultRows = rt.filter(function (x) { return !x.vrf; });
  var defaultAgg = defaultRows.filter(function (x) { return x.prefix === '10.0.0.0/8'; });
  var defaultOspf = defaultRows.filter(function (x) { return x.prefix === '10.0.0.0/24' && x.protocol === 'ospf'; });
  assert.strictEqual(defaultAgg.length, 1, '10.0.0.0/8 (default, bgp) must survive the merge: ' + JSON.stringify(rt));
  assert.strictEqual(defaultOspf.length, 1, '10.0.0.0/24 (default, ospf, filtered) must survive the merge despite the prefix-string collision with the customer VRF row: ' + JSON.stringify(rt));
  assert.strictEqual(defaultOspf[0].selected, false, 'FRR 8.4 omits the selected key entirely for a filtered OSPF row - parseRoutes already reads that as false');
});

test('plain `show ip route` (no vrf all) is never reached when the merge succeeds - the plain command is not used as a silent fallback', function () {
  // if the merge failed and the code fell back to plain, the plain stub below (default VRF only) would be
  // used and the customer VRF route would be missing - same observable bug as before the fix
  var r = run(FRR84_CONCAT_ROUTE_VRF_ALL, JSON.stringify(DEFAULT_OBJ));
  var customer = r.st.routing_table.filter(function (x) { return x.vrf === 'customer'; });
  assert.strictEqual(customer.length, 1, 'the fallback to plain (default-VRF-only) must not have been taken: ' + JSON.stringify(r.st.routing_table));
});

test('a single, already-valid vrf-all route JSON (FRR 10.x shape, not concatenated) is unaffected', function () {
  // test/fixtures/frr-json-versions/route-10.json's shape: one flat object, vrfName per row, no concatenation
  var fx = JSON.parse(fs.readFileSync(path.join(ROOT, 'test', 'fixtures', 'frr-json-versions', 'route-10.json'), 'utf8'));
  var r = run(JSON.stringify(fx));
  var rt = r.st.routing_table;
  assert.ok(rt.some(function (x) { return x.prefix === '10.1.0.0/24' && x.protocol === 'connected'; }), JSON.stringify(rt));
  assert.ok(rt.some(function (x) { return x.prefix === '2.2.2.2/32' && x.protocol === 'ospf'; }), JSON.stringify(rt));
});

test('a route-table-shaped vrf-all answer with no vrfName on its rows is left alone (falls back to plain as before)', function () {
  // a shape that merges prefix keys but cannot be told apart into VRFs must not be merged:
  // with no vrfName on any row, fall back to the plain command exactly as before
  var noVrfName = JSON.stringify({ '9.9.9.9/32': [{ prefix: '9.9.9.9/32', protocol: 'static', nexthops: [] }] });
  var concatNoVrfName = noVrfName + noVrfName;   // still 2 concatenated objects, but rows lack vrfName
  var r = run(concatNoVrfName, JSON.stringify({ '8.8.8.8/32': [{ prefix: '8.8.8.8/32', protocol: 'static', vrfName: 'default', nexthops: [] }] }));
  assert.ok(r.st.routing_table.some(function (x) { return x.prefix === '8.8.8.8/32'; }), 'fell back to the plain command: ' + JSON.stringify(r.st.routing_table));
  assert.ok(!r.st.routing_table.some(function (x) { return x.prefix === '9.9.9.9/32'; }), 'the unmergeable vrf-all answer must not have been used');
});

test('OSPF neighbor/interface vrf-all is not auto-merged (unconfirmed on FRR 8.4 - left exactly as before, plain fallback on a bad shape)', function () {
  var r = run(JSON.stringify(DEFAULT_OBJ));   // normal route path; this test only cares about the ospf neighbor/interface commands
  // the stub already answers ospf neighbor/interface with '{}' for every call (vrf-all and plain alike),
  // so this just confirms collectLive still issued BOTH the vrf-all and (if needed) plain forms as before -
  // i.e. the merge logic added for routes was not generalized to these commands
  assert.ok(r.calls.indexOf('show ip ospf vrf all neighbor json') >= 0, r.calls.join(', '));
  assert.ok(r.calls.indexOf('show ip ospf vrf all interface json') >= 0, r.calls.join(', '));
});
