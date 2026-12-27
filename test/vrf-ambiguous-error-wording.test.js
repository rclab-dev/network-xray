// vrf-ambiguous-error-wording.test.js - Fable 低-2: why() and bgpPrefixFor()'s "several VRFs" refusal both
// said "give one as the 5th argument" - a CLI positional-argument count (why <state> <node> <prefix> [vrf]
// is only 4 CLI args, so even there it was wrong), and meaningless over MCP, where the argument has a name,
// `vrf`. Both call sites must name it instead. Run: node --test
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var query = require('../scripts/xray-query.js');

test('why(): the "several VRFs" refusal names the vrf argument, not a positional count', function () {
  var s = { r1: { bgp_routes: [
    { prefix: '10.0.0.0/24', best: true, next_hop: '192.0.2.1', as_path: '65001', origin: 'i' },
    { prefix: '10.0.0.0/24', vrf: 'customer', best: true, next_hop: '192.0.2.2', as_path: '65002', origin: 'i' }
  ] } };
  var threw = null;
  try { query.why(s, 'r1', '10.0.0.0/24'); } catch (e) { threw = e; }
  assert.ok(threw, 'expected why() to throw');
  assert.match(threw.message, /several VRFs/);
  assert.match(threw.message, /give one as vrf\b/);
  assert.doesNotMatch(threw.message, /5th argument/);
});

test('why_path on a bare address: the "several VRFs" refusal names the vrf argument, not a positional count', function () {
  var s = { r1: { bgp_routes: [
    { prefix: '10.0.0.0/8', best: true, next_hop: '192.0.2.1', as_path: '65001', origin: 'i' },
    { prefix: '10.0.0.0/24', vrf: 'customer', best: true, next_hop: '192.0.2.2', as_path: '65002', origin: 'i' }
  ] } };
  var threw = null;
  try { query.whyPath(s, 'r1', '10.0.0.5'); } catch (e) { threw = e; }
  assert.ok(threw, 'expected whyPath to throw');
  assert.match(threw.message, /several VRFs/);
  assert.match(threw.message, /give one as vrf\b/);
  assert.doesNotMatch(threw.message, /5th argument/);
});
