// paste-parsers-frr-ospf-unnumbered.test.js — frr-paste's text parser with a real FRR capture of an
// OSPF point-to-point link that borrows a loopback /32 instead of a numbered subnet (`ip address
// 10.255.0.1/32` on the physical interface itself, `ip ospf network point-to-point`) - the real-world
// equivalent of "unnumbered OSPF". Before this fix, the link's own /32 "connected" route was mistaken
// for a real 2-host subnet and drawn as the network between self and the peer; it is neither (a /32
// can only ever contain that one address) and is now disclosed as unnumbered instead, the same way
// bgp-parse.js already handles an unnumbered BGP neighbor.
// Also captured: the same link's own interface SHUT on r1 (not the peer's) - the neighbor and its
// route both vanish from the paste entirely (OSPF, unlike BGP, has no "configured but down" row once
// the interface itself is down) - confirmed this reads as "nothing to draw", not a misread.
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var fs = require('fs');
var path = require('path');
var vm = require('vm');

var ROOT = path.join(__dirname, '..');
var FX = path.join(__dirname, 'fixtures', 'frr-ospf-unnumbered');
var ctx = { window: {}, console: { log: function () {} } };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'frr-parse.js'), 'utf8'), ctx);
var FRR = ctx.window.FRR;
function plain(x) { return JSON.parse(JSON.stringify(x)); }   // values made inside the vm: compare as plain data
function fx(n) { return fs.readFileSync(path.join(FX, 'r1_' + n + '.txt'), 'utf8'); }

test('build(): a borrowed-loopback /32 link is not drawn as a real subnet, and is disclosed', function () {
  var b = FRR.build(fx('ip_route'), fx('ospf_neighbor'), 'r1');
  assert.deepStrictEqual(plain(b.config.nodes).map(function (n) { return n.id; }), ['r1', 'r2']);
  assert.strictEqual(b.config.networks.length, 1);
  assert.strictEqual(b.config.networks[0].subnet, '', 'no real subnet - a /32 can only ever hold the one address');
  assert.strictEqual(b.config.networks[0].unnumbered, true, 'flagged for the topology renderer to show "(unnumbered)" instead of the link\'s internal id');
  assert.ok(b.estimates.some(function (e) { return /^eth1: no shared subnet in the paste/.test(e); }));
});

test('build(): the interface itself still reports its real (borrowed) address, flagged unnumbered', function () {
  var b = FRR.build(fx('ip_route'), fx('ospf_neighbor'), 'r1');
  assert.deepStrictEqual(plain(b.state.interfaces.eth1), { up: true, ip: '10.255.0.1/32', unnumbered: true });
  assert.deepStrictEqual(plain(b.state.interfaces.lo), { up: true, ip: '10.255.0.1/32' }, 'lo itself is not OSPF p2p to anyone - not flagged');
});

test('build(): the peer\'s own loopback is still read as its loopback (the fix does not touch that)', function () {
  var b = FRR.build(fx('ip_route'), fx('ospf_neighbor'), 'r1');
  assert.strictEqual(b.config.nodes[1].loopback, '10.255.0.2');
});

test('the interface itself down (not just the session): no neighbor, no route, no network - a real paste gap, not a misread', function () {
  var b = FRR.build(fx('down_ip_route'), fx('down_ospf_neighbor'), 'r1');
  assert.deepStrictEqual(plain(b.config.nodes).map(function (n) { return n.id; }), ['r1']);
  assert.strictEqual(b.config.networks.length, 0);
});
