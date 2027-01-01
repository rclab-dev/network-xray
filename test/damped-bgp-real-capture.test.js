// damped-bgp-real-capture.test.js — the same check as damped-bgp-path.test.js, but against real `vtysh -c
// "show ip bgp json"` captures from a throwaway two/three-router containerlab FRR 10.7.1 lab (BGP dampening
// enabled, one neighbor's advertisement flapped once to trigger suppression). Confirms the synthetic fixtures
// used elsewhere match what FRR actually sends, not just what the source code says it should send.
//
// table-form-single-path-damped.json: one eBGP path, flapped once past the suppress threshold - FRR's own
//   row has "valid":true and "damped":true together, no "bestpath" (it is not best - it is the only path).
// table-form-damped-with-backup.json: same flap, but a second eBGP neighbor (r3) also carries the prefix - FRR
//   promotes r3's path to best ("First path received") and keeps r2's row, damped, in the same table.
// detail-form-damped-with-backup.json: `show bgp <prefix> json` (the single-prefix detail command, which the
//   collector does NOT call) for the same moment - here the damped row is named "dampeningSuppressed", not
//   "damped". Recorded so a later change does not quietly start reading the wrong key for the wrong command.
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var fs = require('fs');
var path = require('path');
var clab = require('../clab-collect.js');
var q = require('../scripts/xray-query.js');
var xrayDiff = require('../xray-diff.js');

var FIX = path.join(__dirname, 'fixtures', 'damped-bgp-real');
function load(name) { return JSON.parse(fs.readFileSync(path.join(FIX, name), 'utf8')); }

test('real capture (single path, no backup): valid:false, damped:true, row kept', function () {
  var st = clab.collectFromJson({ node: 'r1', proto: 'bgp', bgpConfigured: true, bgp: load('table-form-single-path-damped.json') });
  assert.strictEqual(st.bgp_routes.length, 1);
  var r = st.bgp_routes[0];
  assert.strictEqual(r.valid, false);
  assert.strictEqual(r.damped, true);
  assert.strictEqual(r.next_hop, '10.0.12.2');
});

test('real capture (damped path + a live backup path): the backup is promoted to best, the damped row stays and is excluded from comparison', function () {
  var st = clab.collectFromJson({ node: 'r1', proto: 'bgp', bgpConfigured: true, bgp: load('table-form-damped-with-backup.json') });
  assert.strictEqual(st.bgp_routes.length, 2, 'both rows are still present (none deleted)');
  var best = st.bgp_routes.filter(function (r) { return r.best; })[0];
  var damped = st.bgp_routes.filter(function (r) { return r.damped; })[0];
  assert.strictEqual(best.next_hop, '10.0.13.3', 'the live path (not the flapped one) is best');
  assert.strictEqual(damped.next_hop, '10.0.12.2');
  assert.strictEqual(damped.valid, false);
  var usable = st.bgp_routes.filter(function (r) { return r.valid !== false; });
  assert.strictEqual(usable.length, 1, 'the damped path is not a live alternative to compare against');
});

test('real capture, single-prefix detail form (not what the collector calls): the key is "dampeningSuppressed", not "damped" - the two commands do not share a key name', function () {
  var raw = load('detail-form-damped-with-backup.json');
  var damped = raw.paths.filter(function (p) { return p.dampeningSuppressed; })[0];
  assert.ok(damped, 'the detail form marks the same path differently than the table form');
  assert.strictEqual(damped.valid, true, 'valid:true persists here too (same FRR behaviour, different command)');
  assert.ok(!('damped' in damped), 'this command does not use the "damped" key the collector reads - parseBgpRoutes never calls this command, so this is not a gap, just a fact worth pinning');
});

test('real capture, FRR 10.0.0 (the oldest image pinned in this repo\'s clab labs): same "valid":true + "damped":true pair as FRR 10.7.1', function () {
  var st = clab.collectFromJson({ node: 'r1', proto: 'bgp', bgpConfigured: true, bgp: load('table-form-single-path-damped-frr10.0.0.json') });
  assert.strictEqual(st.bgp_routes.length, 1);
  assert.strictEqual(st.bgp_routes[0].valid, false);
  assert.strictEqual(st.bgp_routes[0].damped, true);
});

test('real capture, after reuse (penalty decayed below the reuse limit): the "damped" key is gone entirely - both paths compare normally again', function () {
  var st = clab.collectFromJson({ node: 'r1', proto: 'bgp', bgpConfigured: true, bgp: load('table-form-after-reuse.json') });
  assert.strictEqual(st.bgp_routes.length, 2);
  assert.ok(st.bgp_routes.every(function (r) { return r.valid !== false && !r.damped; }), 'no trace of the earlier suppression is left once FRR itself clears it');
});

// A regression found after the fix above shipped: scripts/xray-query.js's nhWrong (CLI / MCP "wrong" list) read `valid` but not
// `damped`, so once the collector started setting valid:false on a damped row, nhWrong said "BGP next hop not
// reachable" for it - false (the next hop IS reachable; only the path is suppressed). Run through the real
// pipeline (parse -> buildState -> summarize / why), not a hand-made row, same as the collector checks above.
test('real capture (single path, no backup) through summarize(): the wrong line blames dampening, never "not reachable"', function () {
  var st = clab.collectFromJson({ node: 'r1', proto: 'bgp', bgpConfigured: true, bgp: load('table-form-single-path-damped.json') });
  var res = q.summarize({ r1: st });
  assert.strictEqual(res.wrong.length, 1);
  assert.strictEqual(res.wrong[0].kind, 'warn');
  assert.strictEqual(res.wrong[0].text, 'r1 203.0.113.1/32 via 10.0.12.2: BGP path is suppressed by route dampening (the path is not used)');
  assert.ok(!/not reachable/.test(res.wrong[0].text), 'the next hop is reachable here - this is dampening, not an unreachable next hop');
});

test('real capture (single path, no backup) through why(): the no-best note names route dampening, not just "none is marked best"', function () {
  var st = clab.collectFromJson({ node: 'r1', proto: 'bgp', bgpConfigured: true, bgp: load('table-form-single-path-damped.json') });
  var w = q.why({ r1: st }, 'r1', '203.0.113.1/32');
  assert.strictEqual(w.best, null);
  assert.ok(/suppressed by route dampening/.test(w.note), w.note);
  assert.strictEqual(w.candidates[0].damped, true);
});

test('real capture (damped path + a live backup) through why(): the backup is best, the damped candidate still carries damped:true', function () {
  var st = clab.collectFromJson({ node: 'r1', proto: 'bgp', bgpConfigured: true, bgp: load('table-form-damped-with-backup.json') });
  var w = q.why({ r1: st }, 'r1', '203.0.113.1/32');
  assert.strictEqual(w.best.next_hop, '10.0.13.3');
  var damped = w.candidates.filter(function (c) { return c.damped; })[0];
  assert.ok(damped);
  assert.strictEqual(damped.next_hop, '10.0.12.2');
});

/* xray-diff.js: "after" is the real single-path-damped capture, unmodified. The lab was not re-captured the
   instant before the flap, so "before" is that same real capture with exactly the one source-confirmed
   difference reverted ("damped" removed, "bestpath":true restored) - the shape every other real capture in
   this file shows for an undamped winning path (e.g. table-form-after-reuse.json's r3 row). Everything else
   (addresses, AS numbers, attributes) is the untouched real JSON, not hand-written. */
test('diff: a best path lost to dampening says why, not just "no best path"', function () {
  var afterRaw = load('table-form-single-path-damped.json');
  var beforeRaw = JSON.parse(JSON.stringify(afterRaw));
  var br = beforeRaw.routes['203.0.113.1/32'][0];
  delete br.damped; br.bestpath = true; br.selectionReason = 'First path received';
  var before = { r1: clab.collectFromJson({ node: 'r1', proto: 'bgp', bgpConfigured: true, bgp: beforeRaw }) };
  var after = { r1: clab.collectFromJson({ node: 'r1', proto: 'bgp', bgpConfigured: true, bgp: afterRaw }) };
  var d = xrayDiff.diffStates(before, after, { node: 'r1' });
  var ch = d.changes.filter(function (c) { return c.kind === 'best_path_changed'; });
  assert.strictEqual(ch.length, 1);
  assert.deepStrictEqual([ch[0].item, ch[0].before, ch[0].after, ch[0].reason], ['203.0.113.1/32', 'via 10.0.12.2', 'no best path', 'route dampening']);
});

test('diff: a damped path with a live backup promoted to best (real capture pair, reuse recovery) - no stale "no best path" wording', function () {
  var before = { r1: clab.collectFromJson({ node: 'r1', proto: 'bgp', bgpConfigured: true, bgp: load('table-form-damped-with-backup.json') }) };
  var after = { r1: clab.collectFromJson({ node: 'r1', proto: 'bgp', bgpConfigured: true, bgp: load('table-form-after-reuse.json') }) };
  var d = xrayDiff.diffStates(before, after, { node: 'r1' });
  assert.ok(!d.changes.some(function (c) { return c.kind === 'best_path_changed'; }), 'the best path (r3) did not move across this real reuse transition - no false change reported');
});
