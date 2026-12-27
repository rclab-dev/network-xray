// mgmt-subnet-length-bound.test.js — Fable 低-1: several mgmt_subnet validations used /\d{1,2}$/ for the prefix
// length, which accepts any 2-digit number (up to 99), not just 0-32. A length above 32 then reaches
// xray-diff.js's inNet()/netLen(), where "32 - len" goes negative and the << shift wraps (mod 32), silently
// producing a wrong mask instead of a clear refusal. Checked here at the two CLI entry points in
// scripts/xray-query.js (query.diff, query.check "suggest"/"init"); scripts/xray-mcp.js's own copy of the same
// check (callTool, check_suggest/check_init) is reachable only through handle(), whose validateArgs() already
// rejects mgmt_subnet > 32 first - fixed there too for consistency, but not separately reachable to test here.
// Run: node --test
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var query = require('../scripts/xray-query.js');

function msg(re) { return function (e) { return re.test(e.message); }; }

test('query.diff: a mgmt_subnet with a prefix length over 32 is refused, not silently misread', function () {
  assert.throws(function () { query.diff({ r1: {} }, { r1: {} }, null, '172.20.20.0/40'); }, msg(/management subnet must be an IPv4 subnet/));
});

test('query.run check suggest/init: a mgmt_subnet with a prefix length over 32 is refused before reading any state file', function () {
  assert.throws(function () { query.run(['check', 'suggest', 'does-not-exist-b', 'does-not-exist-a'], { mgmtSubnet: '172.20.20.0/40' }); },
    msg(/management subnet must be an IPv4 subnet/));
});
