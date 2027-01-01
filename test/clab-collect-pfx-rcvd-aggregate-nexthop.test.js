// clab-collect-pfx-rcvd-aggregate-nexthop.test.js — the live collector's "Prefixes received" count
// (s.pfx_rcvd) excludes locally-originated routes by next-hop ("0.0.0.0" = self), so it counts only
// what was actually learned from a neighbor. FRR 8.4 prints the next hop of a router's own AGGREGATE
// route as "::" (not "0.0.0.0"), which the exclusion did not know, so the aggregate was counted as if
// it had been received from a peer - one too many.
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var clab = require('../clab-collect.js');

function collect(bgp) { return clab.collectFromJson({ node: 'r1', proto: 'bgp', bgpConfigured: true, bgp: bgp }); }

// r1 learns 1 prefix from a peer (r2) and originates 2 of its own: a plain self route (next hop
// 0.0.0.0) and an aggregate (next hop "::", FRR 8.4's own-aggregate marker).
var BGP = {
  routerId: '1.1.1.1', tableVersion: 1, localAS: 65001,
  routes: {
    '203.0.113.0/24': [{ valid: true, bestpath: true, pathFrom: 'external', prefix: '203.0.113.0', prefixLen: 24,
      weight: 0, peerId: '10.10.0.20', path: '65002', origin: 'IGP', nexthops: [{ ip: '10.10.0.20', hostname: 'r2' }] }],
    '2.2.2.0/24': [{ valid: true, bestpath: true, weight: 32768, prefix: '2.2.2.0', prefixLen: 24,
      origin: 'IGP', nexthops: [{ ip: '0.0.0.0' }] }],
    '10.20.0.0/22': [{ valid: true, bestpath: true, weight: 32768, prefix: '10.20.0.0', prefixLen: 22,
      origin: 'IGP', nexthops: [{ ip: '::' }] }]
  }
};

test('pfx_rcvd counts only the 1 prefix learned from a peer, not the own aggregate (next hop "::")', function () {
  var st = collect(BGP);
  assert.strictEqual(st.bgp_routes.length, 3, 'all 3 rows are in the table');
  assert.strictEqual(st.pfx_rcvd, 1, 'the aggregate (own, next hop "::") must not be counted as received');
});
