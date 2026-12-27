// why_path on a bare address (no prefix length) must not silently cross VRFs when resolving it to a BGP
// prefix (bgpPrefixFor): with no vrf given and 2+ VRFs matching the address, it must say so instead of
// picking one; with exactly one VRF matching, the old answer is unchanged. Run: node --test
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var query = require('../scripts/xray-query.js');

function state(routes) { return { r1: { bgp_routes: routes } }; }

test('why_path on a bare address: 2 VRFs both match -> refuses instead of picking one silently', function () {
  var s = state([
    { prefix: '10.0.0.0/8', best: true, next_hop: '192.0.2.1', as_path: '65001', origin: 'i' },
    { prefix: '10.0.0.0/24', vrf: 'customer', best: true, next_hop: '192.0.2.2', as_path: '65002', origin: 'i' }
  ]);
  var threw = null;
  try { query.whyPath(s, 'r1', '10.0.0.5'); } catch (e) { threw = e; }
  assert.ok(threw, 'expected whyPath to throw');
  assert.match(threw.message, /several VRFs/);
});

test('why_path on a bare address: only one VRF matches -> answers as before (unchanged)', function () {
  var s = state([
    { prefix: '10.0.0.0/24', vrf: 'customer', best: true, next_hop: '192.0.2.2', as_path: '65002', origin: 'i' }
  ]);
  var res = query.whyPath(s, 'r1', '10.0.0.5');
  assert.strictEqual(res.vrf, 'customer');
  assert.strictEqual(res.prefix, '10.0.0.0/24');
  assert.strictEqual(res.selected.next_hop, '192.0.2.2');
});

test('why_path on a bare address: vrf given picks that VRF even when another VRF also matches', function () {
  var s = state([
    { prefix: '10.0.0.0/8', best: true, next_hop: '192.0.2.1', as_path: '65001', origin: 'i' },
    { prefix: '10.0.0.0/24', vrf: 'customer', best: true, next_hop: '192.0.2.2', as_path: '65002', origin: 'i' }
  ]);
  var res = query.whyPath(s, 'r1', '10.0.0.5', 'customer');
  assert.strictEqual(res.vrf, 'customer');
  assert.strictEqual(res.selected.next_hop, '192.0.2.2');
});
