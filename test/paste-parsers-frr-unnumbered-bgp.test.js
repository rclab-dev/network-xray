// paste-parsers-frr-unnumbered-bgp.test.js — bgp-paste's text parser with a real (genericized) FRR
// capture of an unnumbered spine-leaf: 2 eBGP sessions (`neighbor eth1 interface` / `neighbor eth2
// interface`), the Neighbor column reads "r2(eth1)" / "r3(eth2)" (name + our local interface, no IP),
// and the Next Hop column reads the bare local interface (or "0.0.0.0(r1)" for a self-originated route).
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var fs = require('fs');
var path = require('path');
var vm = require('vm');

var ROOT = path.join(__dirname, '..');
var FX = path.join(__dirname, 'fixtures', 'frr-unnumbered-bgp');
var ctx = { window: {}, console: { log: function () {} } };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'bgp-parse.js'), 'utf8'), ctx);
var BGP = ctx.window.BGPFRR;
function plain(x) { return JSON.parse(JSON.stringify(x)); }   // values made inside the vm: compare as plain data
function fx(n) { return fs.readFileSync(path.join(FX, 'r1_' + n + '.txt'), 'utf8'); }

test('unnumbered BGP neighbors ("r2(eth1)") are read: real name + local interface, no address guessed', function () {
  var s = BGP.parseSummary(fx('bgp_summary'));
  assert.strictEqual(s.neighbors.length, 2);
  assert.deepStrictEqual(plain(s.neighbors).map(function (n) { return [n.peerName, n.localIface, n.ip]; }),
    [['r2', 'eth1', ''], ['r3', 'eth2', '']]);
});

test('an unnumbered route\'s Next Hop is the bare local interface, and a self-originated route is kept', function () {
  var t = plain(BGP.parseBgpTable(fx('ip_bgp')));
  assert.strictEqual(t.routes.length, 9, '6 prefixes, 9 total paths (incl. the 2 ECMP pairs)');
  assert.ok(t.routes.some(function (r) { return r.nexthop === '0.0.0.0(r1)' && r.prefix === '10.2.1.1/32'; }));
  var ecmp = t.routes.filter(function (r) { return r.prefix === '10.2.1.2/32'; }).map(function (r) { return r.nexthop; });
  assert.deepStrictEqual(ecmp, ['eth1', 'eth2']);
});

test('build(): a topology comes out (no more "no BGP neighbors parsed"), with no guessed address on either link', function () {
  var b = BGP.build(fx('bgp_summary'), fx('ip_bgp'), 'r1');
  assert.deepStrictEqual(plain(b.config.nodes).map(function (n) { return n.id; }), ['r2', 'r1', 'r3']);
  assert.strictEqual(b.config.layout, 'inverted_v', 'exactly 2 peers, 2 distinct devices: still the dual-apex layout');
  assert.strictEqual(b.state.interfaces.eth1.ip, '');
  assert.strictEqual(b.state.interfaces.eth1.unnumbered, true);
  assert.strictEqual(b.state.interfaces.eth2.unnumbered, true);
  assert.ok(b.config.networks.every(function (n) { return n.subnet === '(unnumbered)'; }), 'no real subnet guessed for either link - shown as "(unnumbered)" instead');
  assert.ok(b.config.networks.every(function (n) { return n.unnumbered === true; }), 'both links are flagged unnumbered (for the topology renderer to blank their id label)');
  assert.ok(b.estimates.some(function (t) { return /^r2 \(eth1\): unnumbered BGP/.test(t); }));
  assert.ok(b.estimates.some(function (t) { return /^r3 \(eth2\): unnumbered BGP/.test(t); }));
  assert.ok(!b.estimates.some(function (t) { return /r2.*is a guess|r3.*is a guess/.test(t); }), 'nothing is guessed for an unnumbered link, only disclosed as absent');
});
