// why-path-ecmp-note.test.js — `why` and `why_path` (scripts/xray-query.js) name the step that made one ECMP path the
// representative (e.g. "Older Path"), same as before; on an ECMP group (2+ paths FRR marked multipath) that step only
// picked the representative, not which paths carry traffic - the BGP Table / node-panel already say so, but why()/
// whyPath() only carried candidates[].multipath with no sentence (worker5, 12-27, Josh's ask on n:54(1) ECMP:
// real spineleaf_nx_w5/brk_12160531/snap_1797366704.json leaf1 -> 10.0.1.4/32 read exactly this way before the fix).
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
  return Object.assign({ prefix: '203.0.113.0', prefixlen: 24, next_hop: '10.0.0.1', as_path: '65002', local_pref: 100, weight: 0, metric: 0, origin: 'IGP', best: false, status: '* ' }, o);
}

test('why: an ECMP pair (2 multipath rows, a stored reason) gets a multipath_note; the reason itself is unchanged', function () {
  var st = state(undefined, [
    row({ next_hop: '10.0.0.1', best: true, status: '*>', sel_reason: 'Older Path', multipath: true }),
    row({ next_hop: '10.0.0.2', status: '*=', multipath: true })
  ]);
  var w = q.why(st, 'r1', '203.0.113.0/24');
  assert.strictEqual(w.reason, 'Older Path', 'the reason field itself must not change');
  assert.match(w.multipath_note, /^2 of 2 path\(s\) are used equally in the forwarding table \(ECMP/);
  assert.match(w.multipath_note, /Older Path only decided which one FRR marks as the representative/);
});

test('why_path: the same ECMP pair gets a multipath_note; deciding_step (read by code) is unchanged, summary (read by people) leads with ECMP', function () {
  var st = state(undefined, [
    row({ next_hop: '10.0.0.1', best: true, status: '*>', sel_reason: 'Older Path', multipath: true }),
    row({ next_hop: '10.0.0.2', status: '*=', multipath: true })
  ]);
  var p = q.whyPath(st, 'r1', '203.0.113.0/24');
  assert.strictEqual(p.deciding_step, 'Older Path', 'the deciding_step field itself must not change');
  assert.strictEqual(p.multipath, true);
  assert.match(p.multipath_note, /^2 of 2 path\(s\) are used equally in the forwarding table \(ECMP/);
  assert.match(p.multipath_note, /Older Path only decided which one FRR marks as the representative/);
  assert.match(p.summary, /^Both paths are used \(ECMP, 2 next hops\): /, 'the human-facing line must not read as a 1-path pick');
  assert.match(p.summary, /Older Path only picks which one is marked best\.$/);
});

test('why_path: 3+ ECMP paths say "All N paths are used" in summary, with the real count', function () {
  var st = state(undefined, [
    row({ next_hop: '10.0.0.1', best: true, status: '*>', sel_reason: 'Older Path', multipath: true }),
    row({ next_hop: '10.0.0.2', status: '*=', multipath: true }),
    row({ next_hop: '10.0.0.3', status: '*=', multipath: true })
  ]);
  var p = q.whyPath(st, 'r1', '203.0.113.0/24');
  assert.match(p.summary, /^All 3 paths are used \(ECMP, 3 next hops\): /);
  assert.match(p.multipath_note, /^3 of 3 path\(s\) are used equally/);
});

test('why_path: an ECMP pair with no stored reason still gets an ECMP-led summary, not a bare "deciding step not in the data"', function () {
  var st = state('ios-xe', [
    row({ next_hop: '10.0.0.1', best: true, status: '*>', multipath: true }),
    row({ next_hop: '10.0.0.2', status: '*=', multipath: true })
  ]);
  var p = q.whyPath(st, 'r1', '203.0.113.0/24');
  assert.strictEqual(p.deciding_step, null);
  assert.match(p.summary, /^Both paths are used \(ECMP, 2 next hops\): /);
  assert.match(p.summary, /no single path is preferred\.$/);
});

test('why / why_path: a normal (non-ECMP) 2-path tie is byte-identical to before this change - no multipath_note anywhere', function () {
  var st = state(undefined, [
    row({ next_hop: '10.0.0.1', best: true, status: '*>', sel_reason: 'Older Path' }),
    row({ next_hop: '10.0.0.2' })
  ]);
  var w = q.why(st, 'r1', '203.0.113.0/24'), p = q.whyPath(st, 'r1', '203.0.113.0/24');
  assert.ok(!('multipath_note' in w), 'why: no ECMP among these paths, so no multipath_note');
  assert.ok(!('multipath_note' in p), 'why_path: no ECMP among these paths, so no multipath_note');
  assert.strictEqual(w.reason, 'Older Path');
  assert.strictEqual(p.deciding_step, 'Older Path');
});

test('why / why_path: only one row marked multipath (not a real ECMP pair) - no multipath_note', function () {
  var st = state(undefined, [
    row({ next_hop: '10.0.0.1', best: true, status: '*>', sel_reason: 'Older Path', multipath: true }),
    row({ next_hop: '10.0.0.2' })
  ]);
  var w = q.why(st, 'r1', '203.0.113.0/24'), p = q.whyPath(st, 'r1', '203.0.113.0/24');
  assert.ok(!('multipath_note' in w));
  assert.ok(!('multipath_note' in p));
});

test('why / why_path: ECMP rows with no stored reason - no multipath_note (nothing to qualify)', function () {
  var st = state(undefined, [
    row({ next_hop: '10.0.0.1', best: true, status: '*>', multipath: true }),
    row({ next_hop: '10.0.0.2', status: '*=', multipath: true })
  ]);
  var w = q.why(st, 'r1', '203.0.113.0/24'), p = q.whyPath(st, 'r1', '203.0.113.0/24');
  assert.strictEqual(w.reason, null);
  assert.ok(!('multipath_note' in w));
  assert.ok(!('multipath_note' in p));
});
