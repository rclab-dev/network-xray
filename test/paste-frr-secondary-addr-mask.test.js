// paste-frr-secondary-addr-mask.test.js — frr-parse.js's build() took an interface's subnet from
// whichever `C` row it saw LAST for that interface (frr-parse.js:90-92). With a secondary address (two
// `C` rows for the same interface), the primary address's own mask could be silently replaced by the
// secondary subnet's. Fixed: only a `C` row whose subnet actually contains the address the `L` row gave
// may set it; with none (or more than one length) matching, the mask is left unknown (an `estimates` note
// is added, as the rest of this file already does for other things it cannot be sure of), not guessed.
// Run: node --test
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var fs = require('fs');
var path = require('path');
var vm = require('vm');

var ctx = { window: {}, console: { log: function () {} } };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'frr-parse.js'), 'utf8'), ctx);
var FRR = ctx.window.FRR;

test('a secondary subnet on the same interface does not overwrite the primary address\'s own mask', function () {
  var routeText = 'C>* 10.1.1.0/24 is directly connected, eth0\n' +
                  'C>* 10.1.2.0/30 is directly connected, eth0\n' +
                  'L>* 10.1.1.1/32 is directly connected, eth0\n';
  var out = FRR.build(routeText, '', 'r1');
  assert.strictEqual(out.state.interfaces.eth0.ip, '10.1.1.1/24', 'the primary 10.1.1.1 is inside 10.1.1.0/24, not 10.1.2.0/30');
});

test('the same holds with the secondary route listed first (order must not matter)', function () {
  var routeText = 'C>* 10.1.2.0/30 is directly connected, eth0\n' +
                  'C>* 10.1.1.0/24 is directly connected, eth0\n' +
                  'L>* 10.1.1.1/32 is directly connected, eth0\n';
  var out = FRR.build(routeText, '', 'r1');
  assert.strictEqual(out.state.interfaces.eth0.ip, '10.1.1.1/24');
});

test('two secondaries, one of them a /32: the primary\'s mask is still the one that contains it', function () {
  var routeText = 'C>* 10.1.2.0/30 is directly connected, eth0\n' +
                  'C>* 10.1.3.9/32 is directly connected, eth0\n' +
                  'C>* 10.1.1.0/24 is directly connected, eth0\n' +
                  'L>* 10.1.1.1/32 is directly connected, eth0\n';
  var out = FRR.build(routeText, '', 'r1');
  assert.strictEqual(out.state.interfaces.eth0.ip, '10.1.1.1/24');
});

test('no connected route contains the primary address: the mask is unknown, not guessed, and estimates says so', function () {
  var routeText = 'C>* 10.1.2.0/30 is directly connected, eth0\n' +
                  'C>* 10.1.3.0/30 is directly connected, eth0\n' +
                  'L>* 10.1.1.1/32 is directly connected, eth0\n';
  var out = FRR.build(routeText, '', 'r1');
  assert.strictEqual(out.state.interfaces.eth0.ip, '', 'not /30 from an unrelated subnet, and not the old /24 default either');
  assert.ok(out.estimates.some(function (e) { return /eth0/.test(e) && /10\.1\.1\.1/.test(e); }), 'the uncertainty is in estimates, not silent: ' + JSON.stringify(out.estimates));
});

test('the ordinary single-subnet case is unaffected', function () {
  var routeText = 'C>* 10.1.1.0/24 is directly connected, eth0\n' +
                  'L>* 10.1.1.1/32 is directly connected, eth0\n';
  var out = FRR.build(routeText, '', 'r1');
  assert.strictEqual(out.state.interfaces.eth0.ip, '10.1.1.1/24');
});
