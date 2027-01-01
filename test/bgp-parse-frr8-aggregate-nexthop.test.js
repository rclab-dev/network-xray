// bgp-parse-frr8-aggregate-nexthop.test.js — FRR 8.4's `show ip bgp` prints the next hop of a router's
// own aggregate route as "::" (not "0.0.0.0" like a normal self-originated route, and not blank). The
// paste table parser's next-hop recognizer did not know this shape, so the whole row was silently
// dropped - the aggregate itself never showed up in the parsed table at all.
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var fs = require('fs');
var path = require('path');
var vm = require('vm');

function load() {
  var ctx = { window: {}, console: console };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'bgp-parse.js'), 'utf8'), ctx, { filename: 'bgp-parse.js' });
  return ctx.window.BGPFRR;
}

// a real FRR 8.4 `show ip bgp` table: a router that originates an aggregate (10.20.0.0/22) alongside a
// normal self-originated route (2.2.2.0/24, next hop 0.0.0.0) and one learned route.
var TABLE_FRR8 = [
  'BGP table version is 3, local router ID is 2.2.2.2, vrf id 0',
  'Default local pref 100, local AS 65002',
  'Status codes:  s suppressed, d damped, h history, * valid, > best, = multipath,',
  '               i internal, r RIB-failure, S Stale, R Removed',
  'Nexthop codes: @NNN nexthop\'s vrf id, < announce-nh-self',
  'Origin codes:  i - IGP, e - EGP, ? - incomplete',
  'RPKI validation codes: V valid, I invalid, N Not found',
  '',
  '    Network          Next Hop            Metric LocPrf Weight Path',
  ' *> 1.1.1.1/32       192.0.2.10               0             0 65001 i',
  ' *> 2.2.2.0/24       0.0.0.0                  0         32768 i',
  ' *> 10.20.0.0/22     ::                       0         32768 i',
  '',
  'Displayed 3 routes and 3 total paths'].join('\n');

test('the own-aggregate row (next hop "::") is read, not silently dropped', function () {
  var t = load().parseBgpTable(TABLE_FRR8);
  assert.strictEqual(t.routes.length, 3, 'all 3 rows kept, including the aggregate');
  var agg = t.routes.find(function (r) { return r.prefix === '10.20.0.0/22'; });
  assert.ok(agg, 'the aggregate row is present at all');
  assert.strictEqual(agg.nexthop, '::', 'its next hop is read as "::", not dropped or misread');
  assert.strictEqual(agg.weight, 32768, 'still read as self-originated (weight 32768)');
});

test('an ordinary learned route and a plain self-originated route (0.0.0.0) are unaffected', function () {
  var t = load().parseBgpTable(TABLE_FRR8);
  var learned = t.routes.find(function (r) { return r.prefix === '1.1.1.1/32'; });
  var selfPlain = t.routes.find(function (r) { return r.prefix === '2.2.2.0/24'; });
  assert.strictEqual(learned.nexthop, '192.0.2.10');
  assert.strictEqual(selfPlain.nexthop, '0.0.0.0');
});
