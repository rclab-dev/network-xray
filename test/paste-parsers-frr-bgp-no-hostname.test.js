// paste-parsers-frr-bgp-no-hostname.test.js — bgp-paste's text parser with a real FRR capture of the
// SAME unnumbered spine-leaf lab link as frr-bgp-one-down, but with `no bgp default show-hostname` run on
// leaf1 first (then restored right after capturing): the Neighbor column reads the bare interface
// ("eth1"/"eth2"), no resolved peer name — an unnumbered neighbor FRR has not (here: cannot) resolve
// to a name. Confirms the existing synthetic coverage (bgp-parse.js's own self-test, case r5) against
// a real capture: still correctly unreadable (0 neighbors), not misread as something else.
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var fs = require('fs');
var path = require('path');
var vm = require('vm');

var ROOT = path.join(__dirname, '..');
var FX = path.join(__dirname, 'fixtures', 'frr-bgp-no-hostname');
var ctx = { window: {}, console: { log: function () {} } };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'bgp-parse.js'), 'utf8'), ctx);
var BGP = ctx.window.BGPFRR;
function plain(x) { return JSON.parse(JSON.stringify(x)); }   // values made inside the vm: compare as plain data
function fx(n) { return fs.readFileSync(path.join(FX, 'leaf1_' + n + '.txt'), 'utf8'); }

test('no bgp default show-hostname: bare interfaces ("eth1"/"eth2") are not misread as a resolved name', function () {
  var s = BGP.parseSummary(fx('bgp_summary'));
  assert.strictEqual(s.neighbors.length, 0, 'no name to draw -> correctly 0 neighbors, not a guess');
  assert.strictEqual(BGP.looksUnresolvedUnnumbered(fx('bgp_summary')), true, 'flagged for the paste-page hint');
});

test('build(): no topology comes out of it either (just self, no phantom peer)', function () {
  var b = BGP.build(fx('bgp_summary'), fx('ip_bgp'), 'leaf1');
  assert.deepStrictEqual(plain(b.config.nodes).map(function (n) { return n.id; }), ['leaf1']);
});
