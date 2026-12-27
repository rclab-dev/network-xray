// ospf-db-wrong-vrf-scope.test.js - ospf_routes (scripts/xray-query.js, from `show ip ospf route` via vtysh)
// is collected without a VRF qualifier, so it is always about the DEFAULT VRF only (clab-collect.js:1409).
// ospfDbWrong and ospfWhy both compare it against routing_table rows by prefix STRING alone, with no VRF
// check, even though routing_table rows can carry a `vrf` and span several VRFs on one router. A different
// VRF's row of the same prefix string must not be read as the default VRF's own routing_table row.
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');

var query = require('../scripts/xray-query.js');

test('ospfDbWrong: a different VRF\'s selected route of the same prefix must not hide "OSPF has it but it is filtered"', function () {
  var state = {
    r1: {
      ospf_router_id: '1.1.1.1',
      ospf_routes: { '10.0.0.0/24': { type: 'N', area: '0.0.0.0', cost: 10 } },
      routing_table: [
        // default VRF: OSPF's own candidate row is in the table but filtered out (not selected) - the real problem
        { prefix: '10.0.0.0/24', protocol: 'ospf', selected: false, next_hop: '192.0.2.1', out_iface: 'eth1' },
        // customer VRF: an unrelated selected static route of the SAME prefix string (must not hide the above)
        { prefix: '10.0.0.0/24', vrf: 'customer', protocol: 'static', selected: true, next_hop: '192.0.2.9', out_iface: 'eth2' }
      ]
    }
  };
  var wrong = query.summarize(state).wrong.filter(function (w) { return w.protocol === 'ospf' && w.prefix === '10.0.0.0/24'; });
  assert.strictEqual(wrong.length, 1, 'the default VRF\'s real OSPF-vs-RIB mismatch must still be reported: ' + JSON.stringify(wrong));
  assert.match(wrong[0].text, /not in the routing table/);
});

test('ospfWhy (via route_lookup): a different VRF\'s selected non-OSPF route of the same prefix is not reported as why OSPF lost here', function () {
  var state = {
    r1: {
      ospf_router_id: '1.1.1.1',
      ospf_routes: { '10.0.0.0/24': { type: 'N', area: '0.0.0.0', cost: 10 } },
      routing_table: [
        { prefix: '10.0.0.0/24', protocol: 'ospf', selected: false, next_hop: '192.0.2.1', out_iface: 'eth1' },
        { prefix: '10.0.0.0/24', vrf: 'customer', protocol: 'static', selected: true, next_hop: '192.0.2.9', out_iface: 'eth2' }
      ]
    }
  };
  var r = query.routeLookup(state, 'r1', '10.0.0.5');
  assert.ok(r.why && r.why.length, 'an explanation is given: ' + JSON.stringify(r));
  assert.ok(!/uses its static route/.test(r.why.join(' ')), 'must not attribute the default VRF\'s OSPF loss to another VRF\'s route: ' + JSON.stringify(r.why));
  assert.match(r.why.join(' '), /not in the routing table \(no better route either: filtered\)/);
});

test('ospfWhy: a connected route that exists only in another VRF is not reported as an un-advertised OSPF network', function () {
  var state = {
    r1: {
      ospf_router_id: '1.1.1.1',
      interfaces: {},
      routing_table: [
        { prefix: '10.0.0.0/24', vrf: 'customer', protocol: 'connected', out_iface: 'eth5' }
      ]
    }
  };
  var r = query.routeLookup(state, 'r1', '10.0.0.5');
  var text = (r.why || []).join(' ');
  assert.ok(!/does not advertise it in OSPF/.test(text), 'a customer-VRF interface is not this (default-VRF-only) OSPF\'s business: ' + JSON.stringify(r));
});

test('ospfWhy: an interface in another VRF is not reported as an un-advertised OSPF network (Fable 中-4, the interfaces side, not just the routing_table fallback)', function () {
  var state = {
    r1: {
      ospf_router_id: '1.1.1.1',
      interfaces: { eth3: { up: true, ip: '10.10.3.1/30', vrf: 'customer' } }
    }
  };
  var r = query.routeLookup(state, 'r1', '10.10.3.2');
  var text = (r.why || []).join(' ');
  assert.ok(!/does not advertise it in OSPF/.test(text), 'a customer-VRF interface is not this (default-VRF-only) OSPF\'s business: ' + JSON.stringify(r));
});

test('ospfWhy: a static route that exists only in another VRF is not reported as missing from the (default-VRF) OSPF database', function () {
  var state = {
    r1: {
      ospf_router_id: '1.1.1.1',
      interfaces: {},
      routing_table: [
        { prefix: '10.0.0.0/24', vrf: 'customer', protocol: 'static', selected: true, next_hop: '192.0.2.9', out_iface: 'eth2' }
      ]
    }
  };
  var r = query.routeLookup(state, 'r1', '10.0.0.5');
  var text = (r.why || []).join(' ');
  assert.ok(!/no AS-external LSA/.test(text), 'a customer-VRF static route is not this (default-VRF-only) OSPF\'s business: ' + JSON.stringify(r));
});
