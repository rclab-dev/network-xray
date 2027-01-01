// paste-parsers-frr-bgp-one-down.test.js — bgp-paste's text parser with a real FRR capture of an
// unnumbered spine-leaf lab (leaf1) where ONE of 2 BGP sessions is down: `interface eth2
// shutdown` was run on leaf1 (its own interface, not the peer's), then `show bgp summary` / `show ip
// bgp` captured while spine2's session was Idle (00:00:04), then `no shutdown` to restore it. The up
// session (spine1/eth1) must keep reading as established on its own, not dragged down by the other.
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var fs = require('fs');
var path = require('path');
var vm = require('vm');

var ROOT = path.join(__dirname, '..');
var FX = path.join(__dirname, 'fixtures', 'frr-bgp-one-down');
var ctx = { window: {}, console: { log: function () {} } };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'bgp-parse.js'), 'utf8'), ctx);
var BGP = ctx.window.BGPFRR;
function plain(x) { return JSON.parse(JSON.stringify(x)); }   // values made inside the vm: compare as plain data
function fx(n) { return fs.readFileSync(path.join(FX, 'leaf1_' + n + '.txt'), 'utf8'); }

test('one session down ("Idle"), one up: parseSummary reads established per-session, not merged', function () {
  var s = plain(BGP.parseSummary(fx('bgp_summary')));
  assert.strictEqual(s.neighbors.length, 2);
  assert.deepStrictEqual(s.neighbors.map(function (n) { return [n.peerName, n.established, n.state]; }),
    [['spine1', true, 'Established'], ['spine2', false, 'Idle']]);
});

test('build(): the up session reads established on its own node, the down one does not', function () {
  var b = BGP.build(fx('bgp_summary'), fx('ip_bgp'), 'leaf1');
  assert.deepStrictEqual(plain(b.config.nodes).map(function (n) { return n.id; }), ['spine1', 'leaf1', 'spine2']);
  assert.strictEqual(b.state.spine1_established, true);
  assert.strictEqual(b.state.spine2_established, false);
  assert.strictEqual(b.config.layout, 'inverted_v', 'exactly 2 peers, 2 distinct devices: still the dual-apex layout');
});
