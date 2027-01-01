// damped-bgp-path.test.js — a path FRR has suppressed by route-flap dampening must not be compared as if it
// were a live alternative (worker5, 2026-12-27, Josh's ask on a point raised in the F review, "read only, not
// yet built"). FRR confirmed (github.com/FRRouting/frr, stable/10.7, bgpd/bgp_route.c): a path still under
// dampening suppression (BGP_PATH_DAMPED, not BGP_PATH_HISTORY) keeps `"valid": true` in `show ip bgp json`'s
// per-route object (route_vty_short_status_out, L11273-11275: valid only looks at HISTORY, not DAMPED) while
// also carrying `"damped": true` (L11281-11282) - FRR itself excludes a damped path from best-path comparison
// regardless of VALID (bgp_route.h L553-561: BGP_PATH_UNUSEABLE includes BGP_PATH_DAMPED; BGP_PATH_HOLDDOWN
// skips it in bgp_best_selection, L3021 of bgp_route.c: `if (BGP_PATH_HOLDDOWN(first)) { ...held aside... }`).
// Fix (worker5, 12-27): parseBgpRoutes now reads "damped" and forces valid:false on a damped row (the row
// itself stays - not deleted, "damped":true rides along) - the same valid:false convention xray-core.js,
// xray-api.js, xray-node-panel.js and scripts/xray-query.js already use to keep an unusable path out of the
// comparison, so one collector-side fix covers all of them without touching their decision logic.
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var fs = require('fs');
var path = require('path');
var vm = require('vm');
var clab = require('../clab-collect.js');

var CORE_SRC = fs.readFileSync(path.join(__dirname, '..', 'xray-core.js'), 'utf8');
function cut(name) {
  var m = new RegExp('^(function ' + name + '\\(|var ' + name + ' = )', 'm').exec(CORE_SRC);
  if (!m) throw new Error('xray-core.js: ' + name + ' not found');
  var start = m.index, end;
  if (m[1].indexOf('function') === 0) end = CORE_SRC.indexOf('\n}', start) + 2;
  else {
    var depth = 0, i = CORE_SRC.indexOf('=', start) + 1;
    for (; i < CORE_SRC.length; i++) {
      var c = CORE_SRC[i];
      if (c === '[' || c === '{' || c === '(') depth++;
      else if (c === ']' || c === '}' || c === ')') depth--;
      else if (c === ';' && depth === 0) break;
    }
    end = i + 1;
  }
  return CORE_SRC.slice(start, end);
}
var NAMES = ['_escapeHtml', 'XRAY_BGP_CRITERIA', 'xrayBgpOriginChar', 'xrayBgpOriginRank', 'xrayBgpNum', 'xrayBgpNeighborAS',
  '_xrayAsPathLen', '_xrayBgpTieText', 'xrayBgpDecision', '_xrayBgpKey'];
var ctx = { window: {}, String: String, Number: Number, Math: Math, Object: Object, Array: Array, JSON: JSON, parseInt: parseInt, isNaN: isNaN };
vm.createContext(ctx);
vm.runInContext(NAMES.map(cut).join('\n'), ctx, { filename: 'xray-core.js (Best-Path functions)' });

// Same shape as test/fixtures/bestpath-frr/router-id.json (two paths, tied on every criterion down to Router
// ID), except the loser is a path FRR is currently suppressing by dampening - real FRR keeps "valid":true on it.
function frrJsonWithDampedLoser() {
  return {
    vrfId: 0, vrfName: 'default', tableVersion: 3, routerId: '10.0.0.1', defaultLocPrf: 100, localAS: 65001,
    routes: {
      '203.0.113.0/24': [
        { valid: true, bestpath: true, selectionReason: 'Router ID', pathFrom: 'internal', prefix: '203.0.113.0', prefixLen: 24,
          locPrf: 100, weight: 0, peerId: '10.0.0.2', path: '65010', origin: 'IGP', nexthops: [{ ip: '10.0.0.2' }] },
        { valid: true, damped: true, pathFrom: 'internal', prefix: '203.0.113.0', prefixLen: 24,
          locPrf: 100, weight: 0, peerId: '10.0.0.3', path: '65010', origin: 'IGP', nexthops: [{ ip: '10.0.0.3' }] }
      ]
    }
  };
}

test('collector: a damped row is kept (not deleted), marked damped:true and valid:false', function () {
  var st = clab.collectFromJson({ node: 'r1', proto: 'bgp', bgpConfigured: true, bgp: frrJsonWithDampedLoser() });
  var rows = st.bgp_routes;
  assert.strictEqual(rows.length, 2, 'both rows are still present');
  var damped = rows.filter(function (r) { return r.next_hop === '10.0.0.3'; })[0];
  assert.ok(damped, 'the damped path is still in bgp_routes');
  assert.strictEqual(damped.damped, true);
  assert.strictEqual(damped.valid, false, 'a damped path must not count as a live alternative');
  var best = rows.filter(function (r) { return r.next_hop === '10.0.0.2'; })[0];
  assert.notStrictEqual(best.valid, false, 'valid:true is the omitted default (buildState only writes valid when false)');
  assert.ok(!best.damped);
});

test('a dampening-suppressed path is dropped before the loser is compared (not treated as a live alternative)', function () {
  var st = clab.collectFromJson({ node: 'r1', proto: 'bgp', bgpConfigured: true, bgp: frrJsonWithDampedLoser() });
  var usable = st.bgp_routes.filter(function (r) { return r.valid !== false; });   // as every consumer (core/api/node-panel/query) already filters
  assert.strictEqual(usable.length, 1, 'only the real best path should be comparable - the damped path must not count as a live alternative');

  var dec = ctx.xrayBgpDecision(usable);
  assert.strictEqual(dec.kind, 'single', 'with the damped path correctly excluded, only one usable path remains - no tie-break should fire');
});

test('regression: an old record with no "damped" field at all behaves exactly as before (two live paths, decided by Router ID)', function () {
  var noDamp = {
    vrfId: 0, vrfName: 'default', tableVersion: 3, routerId: '10.0.0.1', defaultLocPrf: 100, localAS: 65001,
    routes: {
      '203.0.113.0/24': [
        { valid: true, bestpath: true, selectionReason: 'Router ID', pathFrom: 'internal', prefix: '203.0.113.0', prefixLen: 24,
          locPrf: 100, weight: 0, peerId: '10.0.0.2', path: '65010', origin: 'IGP', nexthops: [{ ip: '10.0.0.2' }] },
        { valid: true, pathFrom: 'internal', prefix: '203.0.113.0', prefixLen: 24,
          locPrf: 100, weight: 0, peerId: '10.0.0.3', path: '65010', origin: 'IGP', nexthops: [{ ip: '10.0.0.3' }] }
      ]
    }
  };
  var st = clab.collectFromJson({ node: 'r1', proto: 'bgp', bgpConfigured: true, bgp: noDamp });
  assert.ok(st.bgp_routes.every(function (r) { return r.valid !== false && !r.damped; }));
  var dec = ctx.xrayBgpDecision(st.bgp_routes);
  // Router ID is not one of XRAY_BGP_CRITERIA (an out-of-band last resort, same as test/bestpath-frr.test.js's
  // own "router-id" case) - two equally live paths tying on every modeled step is "tie", unchanged from before.
  assert.strictEqual(dec.kind, 'tie');
});

test('a history entry (a flap not yet past the suppress threshold) is unaffected - only "damped" excludes a path', function () {
  var hist = {
    vrfId: 0, vrfName: 'default', tableVersion: 3, routerId: '10.0.0.1', defaultLocPrf: 100, localAS: 65001,
    routes: {
      '203.0.113.0/24': [
        { valid: true, bestpath: true, selectionReason: 'Router ID', pathFrom: 'internal', prefix: '203.0.113.0', prefixLen: 24,
          locPrf: 100, weight: 0, peerId: '10.0.0.2', path: '65010', origin: 'IGP', nexthops: [{ ip: '10.0.0.2' }] },
        { valid: true, history: true, pathFrom: 'internal', prefix: '203.0.113.0', prefixLen: 24,
          locPrf: 100, weight: 0, peerId: '10.0.0.3', path: '65010', origin: 'IGP', nexthops: [{ ip: '10.0.0.3' }] }
      ]
    }
  };
  var st = clab.collectFromJson({ node: 'r1', proto: 'bgp', bgpConfigured: true, bgp: hist });
  // not part of this ticket (Josh's ask names damping only); recorded so a future change here is a deliberate one, not a surprise.
  assert.notStrictEqual(st.bgp_routes.filter(function (r) { return r.next_hop === '10.0.0.3'; })[0].valid, false);
});
