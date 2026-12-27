// plan-vrf-scope.test.js — explain_plan's static-route classifier must compare a plan line against the
// SAME VRF's existing route, not whichever row of the same prefix string happens to be in routing_table.
// There is no VRF keyword this parser reads (parsePlan has none), so a plain "ip route <prefix> <nh>" line
// is always about the default VRF; it must be compared only against default-VRF rows.
// Run: node --test
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { explainPlan } = require('../scripts/xray-plan.js');

function state() {
  return {
    r1: {
      interfaces: { eth1: { ip: '192.0.2.1', len: 24, ips: ['192.0.2.1/24'] } },
      // customer VRF has an OSPF route to the SAME prefix string; default VRF has none
      routing_table: [
        { prefix: '10.0.0.0/24', protocol: 'ospf', vrf: 'customer', selected: true, next_hop: '192.0.2.9', out_iface: 'eth2' }
      ]
    }
  };
}

test('a plain "ip route" line (default VRF) is not compared against another VRF\'s route of the same prefix', function () {
  const r = explainPlan(state(), 'r1', 'ip route 10.0.0.0/24 192.0.2.1 200', {});
  const line = r.lines[0];
  assert.doesNotMatch(line.because, /ospf/i, 'must not describe the customer VRF\'s OSPF route as the default VRF\'s existing state');
  assert.match(line.because, /makes 10\.0\.0\.0\/24 via eth1/);
});

test('with a default-VRF route of the same prefix present, the backup/distance comparison still works as before', function () {
  const st = state();
  st.r1.routing_table.push({ prefix: '10.0.0.0/24', protocol: 'ospf', selected: true, next_hop: '192.0.2.8', out_iface: 'eth3' });
  const r = explainPlan(st, 'r1', 'ip route 10.0.0.0/24 192.0.2.1 200', {});
  const line = r.lines[0];
  assert.match(line.because, /distance 200 > ospf 110/);
});

// nx_vrf_bare_addr_review (Fable 中-5): ifAddrs() fed the next-hop resolution and the OSPF "network" statement
// matching from EVERY interface, VRF included - so a plain (default-VRF) "ip route" / "network" line could be
// tied to an interface that is actually in another VRF.
test('a plain "ip route" line\'s next hop is not resolved against another VRF\'s interface subnet', function () {
  const st = { r1: { interfaces: { eth3: { ip: '10.10.3.1', len: 30, ips: ['10.10.3.1/30'], vrf: 'customer' } } } };
  const r = explainPlan(st, 'r1', 'ip route 10.0.0.0/24 10.10.3.2\n');
  const line = r.lines[0];
  assert.doesNotMatch(line.because, /eth3/, 'a customer-VRF interface must not resolve a default-VRF static route\'s next hop');
  assert.match(line.because, /next hop 10\.10\.3\.2 is not on a connected subnet/);
});

test('a plain OSPF "network" statement is not matched against another VRF\'s interface subnet', function () {
  const st = { r1: { interfaces: { eth3: { ip: '10.10.3.1', len: 30, ips: ['10.10.3.1/30'], vrf: 'customer' } } } };
  const r = explainPlan(st, 'r1', 'router ospf\nnetwork 10.10.3.0/30 area 0\n');
  const line = r.lines[1];
  assert.strictEqual(line.tag, 'not_linked');
  assert.match(line.because, /no interface of r1 is in 10\.10\.3\.0\/30/);
});

test('a plan line is not linked to a "What\'s wrong" entry that is about a different VRF\'s route of the same prefix', function () {
  const st = {
    r1: {
      interfaces: { eth1: { ip: '192.0.2.1', len: 24, ips: ['192.0.2.1/24'] } },
      // customer VRF has an unreachable static route of the same prefix -> nhWrong flags it with vrf: 'customer'
      routing_table: [
        { prefix: '10.0.0.0/24', protocol: 'static', vrf: 'customer', selected: false, next_hop: '192.0.2.9', out_iface: 'eth2' }
      ]
    }
  };
  const r = explainPlan(st, 'r1', 'ip route 10.0.0.0/24 192.0.2.1 200', {});
  const line = r.lines[0];
  assert.notEqual(line.tag, 'fixes');
});
