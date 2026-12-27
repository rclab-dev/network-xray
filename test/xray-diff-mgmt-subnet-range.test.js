// xray-diff-mgmt-subnet-range.test.js - selectedRoutes' management-network exclusion (xray-diff.js) must
// hide a route only when its WHOLE range is inside mgmt_subnet (prefix length >= mgmt_subnet's own
// length, network address in mgmt_subnet) - not merely when its network address happens to fall inside
// mgmt_subnet while the route itself is far broader (prod bug: mgmt_subnet 10.0.0.0/28, route 10.0.0.0/24
// silently dropped from every diff). Fixing that correctly also means a route NARROWER than mgmt_subnet's
// own length used to escape exclusion (hardcoded >= 24) and now does not - a deliberate reversal, tested
// here as case 4.
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var path = require('path');
var xd = require(path.join(__dirname, '..', 'xray-diff.js'));

function states(prefix, nhBefore, nhAfter) {
  return [
    { r1: { interfaces: {}, routing_table: [{ prefix: prefix, selected: true, protocol: 'static', next_hop: nhBefore, out_iface: 'eth1' }] } },
    { r1: { interfaces: {}, routing_table: [{ prefix: prefix, selected: true, protocol: 'static', next_hop: nhAfter, out_iface: 'eth1' }] } }
  ];
}
function hasRouteChange(d, item) { return d.changes.some(function (c) { return /^route_/.test(c.kind) && c.item === item; }); }

test('1. a route the same length as mgmt_subnet itself stays excluded (unchanged)', function () {
  var s = states('10.0.0.0/28', '192.0.2.1', '192.0.2.2');
  var d = xd.diffStates(s[0], s[1], { mgmtSubnet: '10.0.0.0/28' });
  assert.strictEqual(hasRouteChange(d, '10.0.0.0/28'), false);
});

test('2. a /32 host route inside mgmt_subnet stays excluded (unchanged)', function () {
  var s = states('10.0.0.5/32', '192.0.2.1', '192.0.2.2');
  var d = xd.diffStates(s[0], s[1], { mgmtSubnet: '10.0.0.0/28' });
  assert.strictEqual(hasRouteChange(d, '10.0.0.5/32'), false);
});

test('3. a route broader than mgmt_subnet (today\'s bug) is no longer hidden', function () {
  var s = states('10.0.0.0/24', '192.0.2.1', '192.0.2.2');
  var d = xd.diffStates(s[0], s[1], { mgmtSubnet: '10.0.0.0/28' });
  assert.strictEqual(hasRouteChange(d, '10.0.0.0/24'), true, 'this route covers far more than the /28 mgmt range and must show its change');
});

test('4. REVERSAL: mgmt_subnet /22, a /23 fully inside it is now excluded (previously it was NOT, since the old code only checked >= /24)', function () {
  var s = states('10.0.0.0/23', '192.0.2.1', '192.0.2.2');
  var d = xd.diffStates(s[0], s[1], { mgmtSubnet: '10.0.0.0/22' });
  assert.strictEqual(hasRouteChange(d, '10.0.0.0/23'), false, 'the whole /23 is inside the /22 mgmt range, so it is now correctly treated as mgmt noise');
});

test('5. a malformed/lengthless mgmt_subnet changes nothing (same as before: no exclusion via this path)', function () {
  var s = states('10.0.0.0/24', '192.0.2.1', '192.0.2.2');
  var d1 = xd.diffStates(s[0], s[1], { mgmtSubnet: 'not-a-subnet' });
  var d2 = xd.diffStates(s[0], s[1], { mgmtSubnet: '10.0.0.0' });   // no /len
  assert.strictEqual(hasRouteChange(d1, '10.0.0.0/24'), true);
  assert.strictEqual(hasRouteChange(d2, '10.0.0.0/24'), true);
});

test('6. an IPv6 route is unaffected either way (inNet never matches a non-IPv4 address, same as before)', function () {
  var s = states('2001:db8::/32', '2001:db8::1', '2001:db8::2');
  var d = xd.diffStates(s[0], s[1], { mgmtSubnet: '10.0.0.0/28' });
  assert.strictEqual(hasRouteChange(d, '2001:db8::/32'), true);
});
