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
