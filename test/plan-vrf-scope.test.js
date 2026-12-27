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
