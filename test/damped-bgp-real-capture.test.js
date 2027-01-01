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
