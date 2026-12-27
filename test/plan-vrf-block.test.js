// plan-vrf-block.test.js — explain_plan's parsePlan (scripts/xray-plan.js) has no VRF keyword: it did not
// recognize FRR's "vrf X" / "exit-vrf" block as a header, so an "ip route ..." line inside such a block fell
// through to the top-level default-VRF static-route classifier, even though the comment next to that
// classifier says a plain "ip route" line is always about the default VRF. A "vrf X" block is now read the
// same as another routing process' block ("router X ...") - not read, tagged '?'.
// Run: node --test
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { explainPlan } = require('../scripts/xray-plan.js');

test('an "ip route" line inside a "vrf X" / "exit-vrf" block is not read as a default-VRF static route', () => {
  const states = { r1: { interfaces: {} } };
  const out = explainPlan(states, 'r1', 'vrf customer\n ip route 10.0.0.0/24 192.0.2.1\nexit-vrf\n');
  const lines = out.lines.filter((x) => !x.header);
  // "exit-vrf" itself is dropped, the same as a plain "exit"/"end" - only the "vrf customer" header line and
  // the "ip route" line under it remain
  assert.equal(lines.length, 2);
  assert.equal(lines[0].tag, '?');
  assert.match(lines[0].because, /vrf customer/, 'the "vrf X" header line itself: not read, like "router X"');
  assert.equal(lines[1].tag, '?');
  assert.match(lines[1].because, /vrf customer/, 'the ip route line under it must not be read as a default-VRF static route');
  assert.doesNotMatch(lines[1].because, /makes 10\.0\.0\.0\/24 via/);
});

test('after "exit-vrf", a later top-level "ip route" line is read normally again (default VRF)', () => {
  const states = { r1: { interfaces: { eth1: { ip: '192.0.2.1', len: 24, ips: ['192.0.2.1/24'] } } } };
  const out = explainPlan(states, 'r1', 'vrf customer\n ip route 10.0.0.0/24 192.0.2.9\nexit-vrf\nip route 10.0.0.0/24 192.0.2.2\n');
  const lines = out.lines.filter((x) => !x.header);
  assert.equal(lines[0].tag, '?');          // inside the vrf block
  assert.match(lines[2].because, /makes 10\.0\.0\.0\/24 via eth1/);   // back to normal default-VRF reading
});
