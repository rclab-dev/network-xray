// edge-no-ospf.test.js — xray-states.json edges (the Node-graph columns other tools read): in a lab that runs OSPF, a link
// that is up but has no OSPF adjacency is grey "up, no OSPF", not green like a Full one (an empty part never reads as healthy).
// A lab without OSPF keeps "up" / green for an up link, as before.
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var sd = require('../scripts/states-doc.js');

var ADJ = { r1: [{ iface: 'e1', peer: 'r2', peerIface: 'e1' }, { iface: 'e2', peer: 'r3', peerIface: 'e2' }],
  r2: [{ iface: 'e1', peer: 'r1', peerIface: 'e1' }], r3: [{ iface: 'e2', peer: 'r1', peerIface: 'e2' }] };
var STATES = { r1: { interfaces: { e1: { up: true }, e2: { up: true } } }, r2: { interfaces: { e1: { up: true } } }, r3: { interfaces: { e2: { up: true } } } };
// a stub query: OSPF Full on r1 e1 - r2 e1 only (r3 has no OSPF)
function query(ospf) {
  return { whyPath: function () { return null; }, bgpNeighbors: function () { return { routers: [] }; },
    ospfInterfaces: function () { return ospf ? { wrong: [], routers: [{ router: 'r1', interfaces: [{ interface: 'e1', peer: 'r2', peer_interface: 'e1', neighbors_adjacent: 1, neighbor_state: 'Full' }] }] } : { wrong: [], routers: [] }; } };
}
function edges(ospf) {
  var d = JSON.parse(sd.doc(JSON.stringify(STATES), STATES, { nodes: ['r1', 'r2', 'r3'], adj: ADJ, query: query(ospf) }));
  var e = {}; d.edges.forEach(function (x) { e[[x.source, x.target].sort().join('-')] = x; }); return e;
}

test('OSPF lab: the Full link is green, the up link without OSPF is grey "up, no OSPF"', function () {
  var e = edges(true);
  assert.strictEqual(e['r1-r2'].color, '#22c55e');
  assert.strictEqual(e['r1-r3'].mainstat, 'up, no OSPF');
  assert.strictEqual(e['r1-r3'].color, '#9ca3af');
});

test('a lab without OSPF: an up link stays "up" and green, as before', function () {
  var e = edges(false);
  assert.strictEqual(e['r1-r3'].mainstat, 'up');
  assert.strictEqual(e['r1-r3'].color, '#22c55e');
});
