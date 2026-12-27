// ospf-why-uncollected-router-lsa.test.js - ospfWhy (scripts/xray-query.js) reads a router LSA's
// stub networks to explain why OSPF has no route for an address. When the LSA's adv_router is a
// router that was not collected, nodeOfRid() cannot find its name and falls back to the label
// 'router ' + adv_router - a string that is not a key of `states`. dupOf()/ridOf() then index
// states[n] directly with that label and crash on the uncollected router's missing state object.
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');

var query = require('../scripts/xray-query.js');

test('route_lookup does not crash when a router LSA names a router that was not collected', function () {
  var state = {
    r1: {
      ospf_router_id: '1.1.1.1',
      ospf_routes: {},   // r1's own OSPF database has nothing covering the address
      ospf_router_lsas: [
        // advertised by router ID 9.9.9.9, which has no entry in `states` (not collected)
        { adv_router: '9.9.9.9', area: '0.0.0.0', stubs: ['5.5.5.0/24'] }
      ]
    }
  };
  assert.doesNotThrow(function () { query.routeLookup(state, 'r1', '5.5.5.5'); });
  var out = query.routeLookup(state, 'r1', '5.5.5.5');
  assert.ok(Array.isArray(out.why) && out.why.length, 'expected a why line naming the advertising router');
  assert.match(out.why[0], /advertises 5\.5\.5\.0\/24/);
});
