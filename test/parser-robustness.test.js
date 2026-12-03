'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const policy = require('../policy-parse');
const genie = require('../genie-to-xray');
const fixture = name => fs.readFileSync(path.join(__dirname, 'fixtures', name), 'utf8').replace(/^\uFEFF/, '');

test('prefix-list evaluates sequence order, not capture order', () => {
  const parsed = policy.parse(fixture('policy-out-of-order.txt').split(/\r?\n/));
  const result = policy.plEval(parsed.prefix_lists, 'FILTER', '10.0.0.0/8');
  assert.equal(result.verdict, 'deny');
  assert.equal(result.seq, 10);
});

test('Genie ignores malformed entries and leaves invalid fields unknown', () => {
  const result = genie.genieToParts(JSON.parse(fixture('genie-malformed.json')));
  assert.deepEqual(Object.keys(result.p.ifaces), []);
  assert.equal(result.det['Ethernet0/0'].net_type, null);
  assert.equal(result.p.bgpRoutes[0].best, null);
});

test('Genie: a status or OSPF state that is not text is unknown (null), not down / up', () => {
  const j = { show_ip_interface_brief: { interface: { 'Ethernet0/0': { ip_address: '10.0.0.1', status: 1, protocol: 'up' } } },
    show_ip_ospf_interface: { vrf: { default: { address_family: { ipv4: { instance: { '1': { areas: { '0.0.0.0': { interfaces: { 'Ethernet0/0': { ip_address: '10.0.0.1/24', line_protocol: 'yes', state: 7 } } } } } } } } } } },
    show_ip_ospf_interface_brief: { instance: { '1': { areas: { '0.0.0.0': { interfaces: { 'Ethernet0/0': { ip_address: '10.0.0.1/24', state: 5, cost: 10 } } } } } } } };
  const r = genie.genieToParts(j);
  assert.equal(r.p.ifaces['Ethernet0/0'].up, null);
  assert.equal(r.p.ifaces['Ethernet0/0'].adminDown, null);
  const o = r.p.ospfIf['Ethernet0/0'];
  assert.equal(o.up, null);
  assert.equal(o.ospfState, null);
  assert.equal(o.role, null);
  assert.equal(r.det['Ethernet0/0'].up, null);
});
