// iosxe-secondary-addr-mask.test.js — `show ip interface brief` has no mask, so parseInterfaces takes it
// from a connected route on the same interface (clab-iosxe-collect.js:216). With a secondary address on
// the interface (two `C` rows for it), the old code took whichever connected route it last saw, not the
// one that actually contains the primary IP `show ip interface brief` printed - so a /24 primary could come
// back tagged /30 from an unrelated secondary subnet. Fixed: only a connected route whose subnet actually
// contains the primary IP sets the mask; when none (or more than one length) does, the mask is unknown
// (not guessed) and it is counted in parse_warnings, not silently given a wrong value.
// Run: node --test
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var ios = require('../clab-iosxe-collect.js');

var IFB_H = 'Interface              IP-Address      OK? Method Status                Protocol\n';
var ROUTE_H = 'Codes: L - local, C - connected, S - static, R - RIP, M - mobile, B - BGP\n\nGateway of last resort is not set\n\n';

function brief(ip) { return IFB_H + 'Ethernet0/1            ' + ip + '        YES NVRAM  up                    up\n'; }
function conn(prefix, iface) { return 'C        ' + prefix + ' is directly connected, ' + (iface || 'Ethernet0/1') + '\n'; }

test('a secondary subnet on the same interface does not overwrite the primary address\'s own mask', function () {
  var routes = ios.parseRoutes(ROUTE_H + conn('10.1.1.0/24') + conn('10.1.2.0/30'));
  var i = ios.parseInterfaces(brief('10.1.1.1'), routes);
  assert.strictEqual(i['Ethernet0/1'].prefix, 24, 'the primary 10.1.1.1 is inside 10.1.1.0/24, not 10.1.2.0/30');
});

test('the same holds with the secondary route listed first (order must not matter)', function () {
  var routes = ios.parseRoutes(ROUTE_H + conn('10.1.2.0/30') + conn('10.1.1.0/24'));
  var i = ios.parseInterfaces(brief('10.1.1.1'), routes);
  assert.strictEqual(i['Ethernet0/1'].prefix, 24);
});

test('two secondaries, one of them a /32: the primary\'s mask is still the one that contains it', function () {
  var routes = ios.parseRoutes(ROUTE_H + conn('10.1.2.0/30') + conn('10.1.3.9/32') + conn('10.1.1.0/24'));
  var i = ios.parseInterfaces(brief('10.1.1.1'), routes);
  assert.strictEqual(i['Ethernet0/1'].prefix, 24);
});

test('no connected route contains the primary address: the mask is unknown, not guessed, and it is counted', function () {
  var routes = ios.parseRoutes(ROUTE_H + conn('10.1.2.0/30') + conn('10.1.3.0/30'));
  var warn = [];
  var i = ios.parseInterfaces(brief('10.1.1.1'), routes, warn);
  assert.strictEqual(i['Ethernet0/1'].prefix, null, 'not /30 from an unrelated subnet, and not the old /24 default either');
  assert.ok(warn.some(function (w) { return w.cmd === 'show ip interface brief' && /10\.1\.1\.1/.test(w.line); }), 'the uncertainty is counted, not silent');
});

test('the ordinary single-subnet case is unaffected', function () {
  var routes = ios.parseRoutes(ROUTE_H + conn('10.1.1.0/24'));
  var i = ios.parseInterfaces(brief('10.1.1.1'), routes);
  assert.strictEqual(i['Ethernet0/1'].prefix, 24);
});

test('a prefix length over 32 (malformed route) does not falsely "contain" the primary address', function () {
  // _inSubnet must reject len > 32 the same way frr-parse.js's subnetContains does (!(len >= 0 && len <= 32)).
  // Without the guard, 32 - 33 = -1 and `<<` wraps the shift count to 31, so the mask collapses to just the
  // top bit - any two addresses that share it look like they are in the same subnet.
  assert.strictEqual(ios._inSubnet('10.1.1.1', '10.1.9.0', 33), false, 'len=33 must not match');
  var routes = ios.parseRoutes(ROUTE_H + conn('10.1.1.0/24') + conn('10.1.9.0/33'));
  var i = ios.parseInterfaces(brief('10.1.1.1'), routes);
  assert.strictEqual(i['Ethernet0/1'].prefix, 24, 'the bogus /33 route must not make the real /24 match look ambiguous');
});
