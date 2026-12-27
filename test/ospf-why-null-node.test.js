// ospf-why-null-node.test.js - Fable 低-5: ospfWhy()'s ridOf() already guards against a "node" that is not
// really a key of `states` (nodeOfRid's fallback label for an uncollected router LSA's adv_router - see
// nx_ospf_why_uncollected), but the three other states[n]/st reads right around it (ospf_stubs, ospf_lsdb,
// ospf_router_id) read states[n] with no such guard, so a states map that itself holds an explicit
// null/undefined value for one of its own keys (a node whose state could not be built) crashes with a raw
// TypeError instead of just leaving that node out of the "why no OSPF route" reasoning.
// Run: node --test
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var query = require('../scripts/xray-query.js');

function states() {
  return {
    r1: { ospf_router_id: '1.1.1.1', routing_table: [] },
    r2: null   // a node this states map knows the name of, but whose state is missing
  };
}

test('route_lookup\'s "why no OSPF route" reasoning does not crash on a null node in the states map', function () {
  assert.doesNotThrow(function () { query.routeLookup(states(), 'r1', '9.9.9.9'); });
});

test('route_lookup\'s "why no OSPF route" reasoning still answers normally once the null node is skipped', function () {
  var res = query.routeLookup(states(), 'r1', '9.9.9.9');
  assert.ok(Array.isArray(res.why));
  assert.match(res.why[0], /no router in the data advertises a route/);
});
