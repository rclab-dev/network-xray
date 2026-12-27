// collect-mask-unknown-display.test.js — clab-iosxe-collect.js's parseInterfaces can now return
// prefix: null (an ambiguous secondary address, see iosxe-secondary-addr-mask.test.js). clab-collect.js's
// buildState() is shared by every collector (FRR, IOS-XE, Genie), and two of its spots read an interface's
// raw .prefix with a `|| 24` fallback that treats null the same as "no mask field at all" - silently
// re-guessing the exact /24 the parser fix was meant to stop. Fixed: prefix === null (read, but unknown) no
// longer guesses; prefix undefined (an old reader that never carried a mask) is unaffected.
// Run: node --test
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var ios = require('../clab-iosxe-collect.js');
var clabCollect = require('../clab-collect.js');

var IFB_H = 'Interface              IP-Address      OK? Method Status                Protocol\n';
var ROUTE_H = 'Codes: L - local, C - connected, S - static, R - RIP, M - mobile, B - BGP\n\nGateway of last resort is not set\n\n';
function brief(ip) { return IFB_H + 'Ethernet0/1            ' + ip + '        YES NVRAM  up                    up\n'; }
function conn(prefix, iface) { return 'C        ' + prefix + ' is directly connected, ' + (iface || 'Ethernet0/1') + '\n'; }

test('display: an interface with an unknown mask shows the bare address, not a guessed /24', function () {
  var texts = { route: ROUTE_H + conn('10.1.2.0/30') + conn('10.1.3.0/30'), ipInterface: brief('10.1.1.1') };
  var st = ios.run(texts, 'r1', '', 'bgp', '');
  assert.strictEqual(st.interfaces['Ethernet0/1'].ip, '10.1.1.1', 'bare address, no "/24" guessed from the unrelated secondaries');
});

test('display: the ordinary (known-mask) case is unaffected', function () {
  var texts = { route: ROUTE_H + conn('10.1.1.0/24'), ipInterface: brief('10.1.1.1') };
  var st = ios.run(texts, 'r1', '', 'bgp', '');
  assert.strictEqual(st.interfaces['Ethernet0/1'].ip, '10.1.1.1/24');
});

// no --adj given on purpose: a peer named by --adj but missing from the live list is separately backfilled
// as a "Down" link (clab-collect.js:595), which would confound an assertion on sw1_iface here. Without
// --adj, a matched candidate's session is named by the plain sequential fallback ('r2').
test('BGP peer matching: an interface with an unknown mask is not "same subnet" evidence for a neighbor', function () {
  var st = clabCollect.buildState({
    selfName: 'r1', proto: 'bgp', adjacency: [],
    ifaces: { 'Ethernet0/1': { up: true, ip: '10.1.1.1', prefix: null } },
    routes: [], bgpSum: { byIp: {}, list: [{ ip: '10.1.1.99', established: true, state: 'Established' }] }
  });
  assert.notStrictEqual(st.r2_iface, 'Ethernet0/1', 'a neighbor address that is not the interface\'s own must not be attributed to an unknown-mask link by subnet guesswork');
});

test('BGP peer matching: an exact address match on an unknown-mask interface still counts', function () {
  var st = clabCollect.buildState({
    selfName: 'r1', proto: 'bgp', adjacency: [],
    ifaces: { 'Ethernet0/1': { up: true, ip: '10.1.1.1', prefix: null } },
    routes: [], bgpSum: { byIp: {}, list: [{ ip: '10.1.1.1', established: true, state: 'Established' }] }
  });
  assert.strictEqual(st.r2_iface, 'Ethernet0/1', 'the exact same address is still attributed to its own interface');
});

test('BGP peer matching: the ordinary (known-mask) case is unaffected', function () {
  var st = clabCollect.buildState({
    selfName: 'r1', proto: 'bgp', adjacency: [],
    ifaces: { 'Ethernet0/1': { up: true, ip: '10.1.1.1', prefix: 24 } },
    routes: [], bgpSum: { byIp: {}, list: [{ ip: '10.1.1.99', established: true, state: 'Established' }] }
  });
  assert.strictEqual(st.r2_iface, 'Ethernet0/1', 'a real /24 still matches a neighbor in the same subnet, as before');
});
