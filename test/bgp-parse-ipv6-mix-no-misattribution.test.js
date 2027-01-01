// bgp-parse-ipv6-mix-no-misattribution.test.js — a pasted table that mixes an IPv4 section with an
// IPv6 section right after it (e.g. "show ip bgp" + "show bgp ipv6 unicast" pasted together). The
// IPv6 prefix itself is not parsed into a route (this parser is IPv4-only) - that is pre-existing and
// unchanged. The bug: when the IPv6 route's own next hop is a BGP-unnumbered interface name (e.g.
// "eth1", read by nhToken same as an IPv4 unnumbered next hop) and it sits on a wrapped continuation
// line, `lastPrefix` was left pointing at the LAST IPv4 prefix seen, so that IPv6 row got misread as
// a second path of the unrelated IPv4 prefix above it - a phantom path with the wrong AS-path.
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

var TABLE = [
  'BGP table version is 5, local router ID is 1.1.1.1, vrf id 0',
  'Default local pref 100, local AS 65001',
  'Status codes:  s suppressed, d damped, h history, * valid, > best, = multipath,',
  '               i internal, r RIB-failure, S Stale, R Removed',
  'Origin codes:  i - IGP, e - EGP, ? - incomplete',
  '',
  '   Network          Next Hop            Metric LocPrf Weight Path',
  ' *> 203.0.113.0/24   192.0.2.10               0             0 65002 i',
  '',
  'Displayed 1 routes and 1 total paths',
  '',
  '   Network          Next Hop            Metric LocPrf Weight Path',
  ' *> 2001:db8:1::/64',
  '                     eth1                     0             0 65003 i',
  '',
  'Displayed 1 routes and 1 total paths'
].join('\n');

test('an IPv6 route (unnumbered next hop, wrapped onto its own line) is not attached to the IPv4 prefix above it', function () {
  var t = load().parseBgpTable(TABLE);
  assert.strictEqual(t.routes.length, 1, 'only the real IPv4 route - no phantom second path');
  assert.strictEqual(t.routes[0].prefix, '203.0.113.0/24');
  assert.strictEqual(t.routes[0].as_path, '65002', 'the IPv4 route\'s own path, not the IPv6 row\'s AS 65003');
});

test('IPv4 -> IPv6 -> IPv4 (3 sections in a row): the IPv4 section AFTER the IPv6 one still reads normally, including its own wrapped row', function () {
  var TABLE3 = [
    '   Network          Next Hop            Metric LocPrf Weight Path',
    ' *> 203.0.113.0/24   192.0.2.10               0             0 65002 i',
    '',
    '   Network          Next Hop            Metric LocPrf Weight Path',
    ' *> 2001:db8:1::/64',
    '                     eth1                     0             0 65003 i',
    '',
    '   Network          Next Hop            Metric LocPrf Weight Path',
    ' *> 198.51.100.0/24  192.0.2.20               0             0 65004 i',
    ' *> 192.0.2.128/26',
    '                     192.0.2.30               0             0 65005 i'
  ].join('\n');
  var rows = JSON.parse(JSON.stringify(load().parseBgpTable(TABLE3).routes)).map(function (r) { return [r.prefix, r.nexthop, r.as_path]; });
  assert.deepStrictEqual(rows, [
    ['203.0.113.0/24', '192.0.2.10', '65002'],
    ['198.51.100.0/24', '192.0.2.20', '65004'],
    ['192.0.2.128/26', '192.0.2.30', '65005']   // its own wrapped row, unaffected by the IPv6 reset above it
  ]);
});

test('a VRF boundary (2 IPv4 sections, each with its own repeated header) does not break reading either side', function () {
  var TABLE_VRF = [
    'BGP table version is 3, local router ID is 10.59.0.10, vrf id 0',
    '   Network          Next Hop            Metric LocPrf Weight Path',
    ' *> 203.0.113.0/24   192.0.2.10               0             0 65002 i',
    '',
    'Displayed 1 routes and 1 total paths',
    '',
    'BGP table version is 4, local router ID is 10.59.0.10, vrf id 2',
    '   Network          Next Hop            Metric LocPrf Weight Path',
    ' *> 198.51.100.0/24  192.0.2.20               0             0 65004 i',
    '',
    'Displayed 1 routes and 1 total paths'
  ].join('\n');
  var rows = JSON.parse(JSON.stringify(load().parseBgpTable(TABLE_VRF).routes)).map(function (r) { return [r.prefix, r.nexthop, r.as_path]; });
  assert.deepStrictEqual(rows, [['203.0.113.0/24', '192.0.2.10', '65002'], ['198.51.100.0/24', '192.0.2.20', '65004']]);
});
