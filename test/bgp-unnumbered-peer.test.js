// bgp-unnumbered-peer.test.js — an unnumbered BGP neighbor (`neighbor eth2 interface remote-as external`) is keyed by its interface
// name in the FRR summary. Before it is up it has no hostname, and the session was put on the n-th --adj peer (r2 on eth1); it is
// on the link of its interface (r3 on eth2).
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var path = require('path');

var cc = require(path.join(__dirname, '..', 'clab-collect.js'));

function collect(state) {
  return cc.collectFromJson({ node: 'r1', proto: 'bgp', bgpConfigured: true,
    adjacency: [{ iface: 'eth1', peer: 'r2' }, { iface: 'eth2', peer: 'r3' }],
    interface: { eth1: { operationalStatus: 'up', ipAddresses: [{ address: '10.0.0.1/32', unnumbered: true }] },
                 eth2: { operationalStatus: 'up', ipAddresses: [{ address: '10.0.0.1/32', unnumbered: true }] } },
    route: {},
    bgpSummary: { ipv4Unicast: { as: 65001, routerId: '10.0.0.1', peers: { eth2: { state: state, remoteAs: 0, localAs: 65001, idType: 'interface' } } } },
    bgp: { routes: {} } });
}

test('an unnumbered neighbor that is not up is on the link of its interface', function () {
  var st = collect('Active');
  assert.strictEqual(st.bgp_neighbors[0].iface, 'eth2');
  assert.strictEqual(st.r3_iface, 'eth2');
  assert.strictEqual(st.r3_neighbor_state, 'Active');
  assert.notStrictEqual(st.r2_neighbor_state, 'Active');
});
