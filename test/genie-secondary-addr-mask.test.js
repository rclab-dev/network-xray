// genie-secondary-addr-mask.test.js — genie-to-xray.js's genieToParts() copies clab-iosxe-collect.js's
// text-reader fallback for show_ip_interface_brief's missing mask (comment: "Match the text reader's /24
// fallback"), and had copied its bug too: with a secondary address on the interface (two connected routes
// for it in show_ip_route), it took whichever one it read last, not the one that actually contains the
// primary address. Fixed the same way as the text reader: a connected route may set the mask only when its
// subnet contains the address; with none or more than one candidate, the mask is left unknown (null).
// Run: node --test
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var genieToParts = require('../genie-to-xray.js').genieToParts;

function routeJson(routes) {   // [[prefix, iface], ...] all connected
  var out = {};
  routes.forEach(function (r) {
    out[r[0]] = { route: r[0], active: true, source_protocol: 'connected',
      next_hop: { outgoing_interface: {} } };
    out[r[0]].next_hop.outgoing_interface[r[1]] = { outgoing_interface: r[1] };
  });
  return { vrf: { default: { address_family: { ipv4: { routes: out } } } } };
}
function brief(ip) { return { interface: { 'Ethernet0/1': { ip_address: ip, status: 'up', protocol: 'up' } } }; }
function ifn(genieByCommand) { return genieToParts(genieByCommand, {}).p.ifaces['Ethernet0/1']; }

test('a secondary subnet on the same interface does not overwrite the primary address\'s own mask', function () {
  var out = ifn({ show_ip_route: routeJson([['10.1.1.0/24', 'Ethernet0/1'], ['10.1.2.0/30', 'Ethernet0/1']]), show_ip_interface_brief: brief('10.1.1.1') });
  assert.strictEqual(out.prefix, 24, 'the primary 10.1.1.1 is inside 10.1.1.0/24, not 10.1.2.0/30');
});

test('the same holds with the secondary route listed first (order must not matter)', function () {
  var out = ifn({ show_ip_route: routeJson([['10.1.2.0/30', 'Ethernet0/1'], ['10.1.1.0/24', 'Ethernet0/1']]), show_ip_interface_brief: brief('10.1.1.1') });
  assert.strictEqual(out.prefix, 24);
});

test('two secondaries, one of them a /32: the primary\'s mask is still the one that contains it', function () {
  var out = ifn({ show_ip_route: routeJson([['10.1.2.0/30', 'Ethernet0/1'], ['10.1.3.9/32', 'Ethernet0/1'], ['10.1.1.0/24', 'Ethernet0/1']]), show_ip_interface_brief: brief('10.1.1.1') });
  assert.strictEqual(out.prefix, 24);
});

test('no connected route contains the primary address: the mask is unknown (null), not guessed', function () {
  var out = ifn({ show_ip_route: routeJson([['10.1.2.0/30', 'Ethernet0/1'], ['10.1.3.0/30', 'Ethernet0/1']]), show_ip_interface_brief: brief('10.1.1.1') });
  assert.strictEqual(out.prefix, null, 'not /30 from an unrelated subnet, and not the old /24 default either');
});

test('the ordinary single-subnet case is unaffected', function () {
  var out = ifn({ show_ip_route: routeJson([['10.1.1.0/24', 'Ethernet0/1']]), show_ip_interface_brief: brief('10.1.1.1') });
  assert.strictEqual(out.prefix, 24);
});

test('no connected route at all for the interface: the plain /24 default is unchanged', function () {
  var out = ifn({ show_ip_route: routeJson([]), show_ip_interface_brief: brief('10.1.1.1') });
  assert.strictEqual(out.prefix, 24);
});
