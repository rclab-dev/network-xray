// selected-routes.test.js — lab_state (summarize) carries selected_routes: each router's selected routes (static / connected /
// OSPF / BGP best ...; the own /32 "local" rows left out), so a static route with the wrong mask or a next hop outside every
// connected network can be seen without asking about one destination. Capped per router and in all.
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var Q = require('../scripts/xray-query.js');

// r1 -- r2 on 192.0.2.0/30. r1 has a static route to 198.51.100.0/24 with the wrong mask (/25) and one whose next hop is in
// no connected network (203.0.113.9); r2 owns 198.51.100.0/24.
function lab() {
  return {
    r1: { target_node: 'r1', interfaces: { eth1: { up: true, ip: '192.0.2.1/30' } }, routing_table: [
      { prefix: '192.0.2.0/30', protocol: 'connected', out_iface: 'eth1', selected: true },
      { prefix: '192.0.2.1/32', protocol: 'local', out_iface: 'eth1', selected: true },
      { prefix: '198.51.100.0/25', protocol: 'static', next_hop: '192.0.2.2', out_iface: 'eth1', selected: true },
      { prefix: '203.0.113.0/24', protocol: 'static', next_hop: '203.0.113.9', selected: false }
    ] },
    r2: { target_node: 'r2', interfaces: { eth1: { up: true, ip: '192.0.2.2/30' }, lo: { up: true, ip: '198.51.100.1/24' } }, routing_table: [
      { prefix: '192.0.2.0/30', protocol: 'connected', out_iface: 'eth1', selected: true },
      { prefix: '198.51.100.0/24', protocol: 'connected', out_iface: 'lo', selected: true }
    ] }
  };
}

test('each router\'s selected routes, with protocol, next hop and out interface; local /32 and not-selected rows left out', function () {
  var sm = Q.summarize(lab());
  var r1 = sm.selected_routes.filter(function (x) { return x.router === 'r1'; });
  assert.deepStrictEqual(r1, [
    { router: 'r1', prefix: '192.0.2.0/30', protocol: 'connected', out_iface: 'eth1' },
    { router: 'r1', prefix: '198.51.100.0/25', protocol: 'static', next_hop: '192.0.2.2', out_iface: 'eth1' }
  ]);
  assert.ok(sm.selected_routes.some(function (x) { return x.router === 'r2' && x.prefix === '198.51.100.0/24'; }), 'r2 owns the /24: the /25 on r1 can be compared with it');
  assert.ok(!('selected_routes_truncated' in sm));
});

test('capped at 60 per router: the rest is counted, not dropped silently', function () {
  var s = lab(), rt = s.r1.routing_table;
  for (var i = 0; i < 70; i++) rt.push({ prefix: '10.' + i + '.0.0/16', protocol: 'ospf', next_hop: '192.0.2.2', out_iface: 'eth1', selected: true });
  var sm = Q.summarize(s);
  assert.strictEqual(sm.selected_routes.filter(function (x) { return x.router === 'r1'; }).length, 60);
  assert.deepStrictEqual(sm.selected_routes_truncated, { routers: ['r1'], rows: 72 - 60 });
});
