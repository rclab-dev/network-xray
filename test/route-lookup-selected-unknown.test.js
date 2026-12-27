// route-lookup-selected-unknown.test.js - routeLookupBase (scripts/xray-query.js) and a row whose `selected`
// field is `null`: genie-to-xray.js writes exactly that (not false, not true) when Genie's parsed
// `show ip route` JSON has no "active" field on a route entry. `null` means "the collector could not say
// whether this was installed" - it is neither a confirmed non-route (selected: false, excluded as before)
// nor a confirmed one. route_lookup must still answer with it when nothing better is known (a silent "no
// route" would be its own kind of wrong answer), but it must say the selected state is not known, and a row
// that IS confirmed selected (true) at the same matched prefix length must be preferred over one that is not.
// Whether real Genie output ever omits "active" this way is not confirmed; genie-to-xray.js's own code
// (3 places) is written as if it can happen.
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');

var query = require('../scripts/xray-query.js');

function row(prefix, protocol, nh, iface, selected, extra) {
  var r = { prefix: prefix, protocol: protocol, next_hop: nh, out_iface: iface, selected: selected };
  Object.keys(extra || {}).forEach(function (k) { r[k] = extra[k]; });
  return r;
}
function states(table) { return { r1: { target_node: 'r1', interfaces: {}, routing_table: table } }; }
function lookup(table, dst, vrf) { return query.routeLookup(states(table), 'r1', dst, vrf); }

test('a selected:null row is still answered (not silently treated as "no route")', function () {
  var t = [row('9.9.9.9/32', 'static', '10.0.0.9', 'eth0', null)];
  var r = lookup(t, '9.9.9.9');
  assert.ok(r.route, 'the only matching row is answered, not dropped');
  assert.strictEqual(r.route.prefix, '9.9.9.9/32');
});

test('a selected:null row is marked as not known-selected', function () {
  var t = [row('9.9.9.9/32', 'static', '10.0.0.9', 'eth0', null)];
  var r = lookup(t, '9.9.9.9');
  assert.ok(r.route.selected_unknown === true || /not (in the collected|known)/i.test(JSON.stringify(r.route)),
    'the row must carry a mark saying selection is not known: ' + JSON.stringify(r.route));
});

test('selected: false is still excluded, null or not, at the same prefix', function () {
  var t = [row('9.9.9.9/32', 'static', '10.0.0.9', 'eth0', false)];
  var r = lookup(t, '9.9.9.9');
  assert.strictEqual(r.route, null);
  assert.match(r.note, /no installed route/);
});

test('a selected:true row at the same matched prefix length wins over a selected:null row (no ambiguity mark)', function () {
  var t = [
    row('9.9.9.9/32', 'static', '10.0.0.9', 'eth0', null),
    row('9.9.9.9/32', 'ospf', '10.0.0.8', 'eth1', true)
  ];
  var r = lookup(t, '9.9.9.9');
  assert.strictEqual(r.route.protocol, 'ospf');
  assert.strictEqual(r.route.next_hop, '10.0.0.8');
  assert.ok(!r.route.selected_unknown, 'the winning row is confirmed selected, so no unknown mark');
});

test('a longer (more specific) selected:true prefix still wins over a shorter selected:null prefix (LPM unaffected)', function () {
  var t = [
    row('9.9.0.0/16', 'static', '10.0.0.9', 'eth0', null),
    row('9.9.9.0/24', 'ospf', '10.0.0.8', 'eth1', true)
  ];
  var r = lookup(t, '9.9.9.9');
  assert.strictEqual(r.route.prefix, '9.9.9.0/24');
});

test('old-format rows with no "selected" field at all (undefined, not null) answer exactly as before: no mark', function () {
  var t = [{ prefix: '9.9.9.9/32', protocol: 'static', next_hop: '10.0.0.9', out_iface: 'eth0' }];   // no `selected` key
  var r = lookup(t, '9.9.9.9');
  assert.ok(r.route, 'answered as before (selected missing is not selected:false)');
  assert.strictEqual(r.route.prefix, '9.9.9.9/32');
  assert.ok(!r.route.selected_unknown, 'a wholly absent field is not the same thing as an explicit null - unchanged behavior');
});
