// ospf-area-kind.test.js — FRR writes a stub / NSSA area as "0.0.0.1 [Stub]" / "0.0.0.2 [NSSA]" in `show ip ospf interface json`
// (seen on FRR 8.4, 10.0 and 10.7). The two ends of a link in different areas are an area mismatch with or without the kind;
// before, every such text was read as area 0 and the mismatch was not reported.
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var path = require('path');

var cc = require(path.join(__dirname, '..', 'clab-collect.js'));

function node(name, area, peer) {
  var ip = name === 'r1' ? '10.1.12.1' : '10.1.12.2';
  return cc.collectFromJson({ node: name, proto: 'ospf', ospfConfigured: true,
    adjacency: [{ iface: 'eth1', peer: peer }],
    interface: { eth1: { operationalStatus: 'up', ipAddresses: [{ address: ip + '/24' }] } },
    ospfInterface: { interfaces: { eth1: { ifUp: true, ospfEnabled: true, ipAddress: ip, ipAddressPrefixlen: 24, area: area,
      networkType: 'BROADCAST', timerMsecs: 10000, timerDeadSecs: 40, mtuBytes: 1500, state: 'DR', priority: 1, cost: 10 } } },
    ospfNeighbor: { neighbors: {} }, route: {} });
}
function mismatch(a1, a2) {
  var states = { r1: node('r1', a1, 'r2'), r2: node('r2', a2, 'r1') };
  cc.pairOspfIfaces(states, { r1: [{ iface: 'eth1', peer: 'r2', peerIface: 'eth1' }], r2: [{ iface: 'eth1', peer: 'r1', peerIface: 'eth1' }] });
  return states.r1.ospf_ifaces.eth1.mismatch;
}

test('a stub / NSSA area with its kind is compared by its number', function () {
  assert.deepStrictEqual(mismatch('0.0.0.0', '0.0.0.1 [Stub]'), ['area']);
  assert.deepStrictEqual(mismatch('0.0.0.1 [Stub]', '0.0.0.2 [Stub]'), ['area']);
  assert.deepStrictEqual(mismatch('0.0.0.0', '0.0.0.5 [NSSA]'), ['area']);
  assert.deepStrictEqual(mismatch('0.0.0.1 [Stub]', '0.0.0.1 [Stub]'), []);
  assert.deepStrictEqual(mismatch('0.0.0.1', '0.0.0.1 [Stub]'), []);
  assert.deepStrictEqual(mismatch('0.0.0.0', '0.0.0.1'), ['area']);
});
