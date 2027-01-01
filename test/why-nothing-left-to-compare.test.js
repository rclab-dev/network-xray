// why-nothing-left-to-compare.test.js — a stored reason of "Nothing left to compare" (FRR: every attribute tied) names
// no step, same as "First path received" / "Nothing to select" - xray-node-panel.js's storedReason() and xray-core.js's
// _xrayEcmpReasonHtml already drop it (see test/node-panel-bestpath.test.js), but scripts/xray-query.js's own
// storedReason() (shared by why() and whyPath()) had no such exclusion: it put the raw string straight into `reason` /
// `deciding_step` and the multipath_note sentence, so why()/whyPath() disagreed with the BGP Table / node-panel about
// the very same best path.
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var q = require('../scripts/xray-query.js');

function state(nos, routes) {
  var s = { target_node: 'r1', interfaces: {}, bgp_routes: routes };
  if (nos) s.nos = nos;
  return { r1: s };
}
function row(o) {
  return Object.assign({ prefix: '10.1.0.0', prefixlen: 24, next_hop: '10.0.0.1', as_path: '65002', local_pref: 100, weight: 0, metric: 0, origin: 'IGP', best: false, status: '* ' }, o);
}

test('why: ECMP pair with reason "Nothing left to compare" - names no step (same as node-panel), no multipath_note', function () {
  var st = state('ios-xe', [
    row({ next_hop: '10.0.0.1', best: true, status: '*>', reason: 'Nothing left to compare', multipath: true }),
    row({ next_hop: '10.0.0.2', status: '*=', multipath: true })
  ]);
  var w = q.why(st, 'r1', '10.1.0.0/24');
  assert.strictEqual(w.reason, null, 'a non-step reason must not be surfaced as the decider: ' + JSON.stringify(w));
  assert.strictEqual(w.note, 'the reason is not in the data (no reason stored for the best path)');
  assert.ok(!('multipath_note' in w), 'no multipath_note when there is no named step to qualify: ' + JSON.stringify(w));
});

test('why_path: ECMP pair with reason "Nothing left to compare" - deciding_step null, no multipath_note', function () {
  var st = state('ios-xe', [
    row({ next_hop: '10.0.0.1', best: true, status: '*>', reason: 'Nothing left to compare', multipath: true }),
    row({ next_hop: '10.0.0.2', status: '*=', multipath: true })
  ]);
  var p = q.whyPath(st, 'r1', '10.1.0.0/24');
  assert.strictEqual(p.deciding_step, null, JSON.stringify(p));
  assert.ok(!('multipath_note' in p), 'no multipath_note when there is no named step to qualify: ' + JSON.stringify(p));
  assert.match(p.summary, /no single path is preferred\.$/, p.summary);
});

test('why: sel_reason (the synonym field) of "Nothing left to compare" is excluded the same way as reason', function () {
  var st = state(undefined, [
    row({ next_hop: '10.0.0.1', best: true, status: '*>', sel_reason: 'Nothing left to compare' }),
    row({ next_hop: '10.0.0.2' })
  ]);
  var w = q.why(st, 'r1', '10.1.0.0/24');
  assert.strictEqual(w.reason, null, JSON.stringify(w));
});

test('why: a genuine, named reason (e.g. "Older Path") is unaffected by the exclusion', function () {
  var st = state(undefined, [
    row({ next_hop: '10.0.0.1', best: true, status: '*>', sel_reason: 'Older Path', multipath: true }),
    row({ next_hop: '10.0.0.2', status: '*=', multipath: true })
  ]);
  var w = q.why(st, 'r1', '10.1.0.0/24');
  assert.strictEqual(w.reason, 'Older Path');
  assert.match(w.multipath_note, /Older Path only decided which one the device marks as the representative/);
});
