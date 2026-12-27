// why_path on a bare address (no prefix length) must fall back to bgpPrefixFor's longest-match search
// not only when why() finds no exact network-address match ("unknown prefix"), but also when it finds
// an exact network-address match at more than one length ("has several lengths") - why()'s own bare-
// address path only matches routes whose network portion is literally equal to the given address, so two
// routes sharing that same network address at different lengths (e.g. 10.0.0.0/24 and 10.0.0.0/32) made
// why() throw instead of resolving to the most specific (longest) one that actually contains the address.
// Run: node --test
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var query = require('../scripts/xray-query.js');

function state(routes) { return { r1: { bgp_routes: routes } }; }

test('why_path on a bare address: same network address at two lengths falls back to the longest match instead of throwing', function () {
  var s = state([
    { prefix: '10.0.0.0/24', best: true, next_hop: '192.0.2.1', as_path: '65001', origin: 'i' },
    { prefix: '10.0.0.0/32', best: true, next_hop: '192.0.2.2', as_path: '65002', origin: 'i' }
  ]);
  var res = query.whyPath(s, 'r1', '10.0.0.0');
  assert.strictEqual(res.prefix, '10.0.0.0/32');
  assert.strictEqual(res.selected.next_hop, '192.0.2.2');
});

test('why_path on a bare address: a single matching length still answers as before (unchanged)', function () {
  var s = state([
    { prefix: '10.0.0.0/24', best: true, next_hop: '192.0.2.1', as_path: '65001', origin: 'i' }
  ]);
  var res = query.whyPath(s, 'r1', '10.0.0.0');
  assert.strictEqual(res.prefix, '10.0.0.0/24');
  assert.strictEqual(res.selected.next_hop, '192.0.2.1');
});
