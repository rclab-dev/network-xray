// bgp-peer-vrf.test.js — VRF-lite labs reuse a link subnet in each VRF. A BGP session of VRF red is put on the red link
// (to r3), not on the default VRF's link with the same subnet (to r2): before, r2 got both sessions and r3 was drawn Down.
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var path = require('path');

var cc = require(path.join(__dirname, '..', 'clab-collect.js'));

function conn(pfx, ifn) { return [{ prefix: pfx, protocol: 'connected', selected: true, nexthops: [{ directlyConnected: true, interfaceName: ifn, active: true }] }]; }
var IFACES = { eth1: { operationalStatus: 'up', ipAddresses: [{ address: '10.0.0.1/30' }], vrfName: 'default' },
               eth2: { operationalStatus: 'up', ipAddresses: [{ address: '10.0.0.1/30' }], vrfName: 'red' },
               red:  { operationalStatus: 'up', interfaceType: 'VRF', vrfName: 'red' } };
var SUMMARY = { 'default': { ipv4Unicast: { as: 65001, peers: { '10.0.0.2': { state: 'Established', remoteAs: 65002, localAs: 65001 } } } },
                'red':     { ipv4Unicast: { as: 65001, peers: { '10.0.0.2': { state: 'Established', remoteAs: 65003, localAs: 65001 } } } } };
function collect(route) {
  return cc.collectFromJson({ node: 'r1', proto: 'bgp', bgpConfigured: true,
    adjacency: [{ iface: 'eth1', peer: 'r2' }, { iface: 'eth2', peer: 'r3' }], interface: IFACES, route: route, bgpSummary: SUMMARY,
    bgp: { 'default': { vrfName: 'default', routes: {} }, 'red': { vrfName: 'red', routes: {} } } });
}

test('the same link subnet in two VRFs: each session is on the link of its own VRF', function () {
  var st = collect({ 'default': { '10.0.0.0/30': conn('10.0.0.0/30', 'eth1') }, 'red': { '10.0.0.0/30': conn('10.0.0.0/30', 'eth2') } });
  var red = st.bgp_neighbors.filter(function (b) { return b.vrf === 'red'; })[0];
  assert.strictEqual(red.iface, 'eth2');
  assert.strictEqual(st.r3_neighbor_state, 'Full');
  assert.deepStrictEqual(st.peer_links.map(function (l) { return [l.iface, l.peer, l.state]; }), [['eth1', 'r2', 'Full'], ['eth2', 'r3', 'Full']]);
});

test('routes without VRF names (read without vrf all): a VRF session still finds a link as before', function () {
  var st = collect({ '10.0.0.0/30': conn('10.0.0.0/30', 'eth1') });
  var red = st.bgp_neighbors.filter(function (b) { return b.vrf === 'red'; })[0];
  assert.strictEqual(red.iface, 'eth1');
});
