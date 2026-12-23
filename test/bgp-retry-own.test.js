// bgp-retry-own.test.js — a router whose BGP sessions are all down but that has its own `network` route reads BGP once.
// The re-read for "no session up but routes in the table" counted the router's own routes (next hop 0.0.0.0), so every
// such router ran vtysh 4 more times on every collect and the answer never changed.
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var fs = require('fs');
var os = require('os');
var path = require('path');
var cp = require('child_process');

var ROOT = path.join(__dirname, '..');

function fakeVtysh(learned) {
  var n = { bgp: 0 };
  cp.execFileSync = function (bin, args) {
    var cmds = []; for (var i = 0; i < args.length; i++) if (args[i] === '-c') cmds.push(args[i + 1]);
    if (cmds.some(function (c) { return /bgp/.test(c); })) n.bgp++;
    return cmds.map(function (c) {
      if (c === 'show running-config') return 'router bgp 65001\n neighbor 10.1.0.2 remote-as 65002\n address-family ipv4 unicast\n  network 1.1.1.1/32\n exit-address-family\nexit\n';
      if (/bgp .*summary/.test(c)) return JSON.stringify({ 'default': { ipv4Unicast: { as: 65001, peers: { '10.1.0.2': { state: 'Active', remoteAs: 65002, localAs: 65001 } } } } });
      if (/^show ip bgp/.test(c)) {
        var routes = { '1.1.1.1/32': [{ valid: true, bestpath: true, weight: 32768, path: '', origin: 'IGP', nexthops: [{ ip: '0.0.0.0' }] }] };
        if (learned) routes['2.2.2.2/32'] = [{ valid: true, bestpath: true, path: '65002', origin: 'IGP', nexthops: [{ ip: '10.1.0.2' }] }];
        return JSON.stringify({ 'default': { vrfName: 'default', routerId: '1.1.1.1', routes: routes } });
      }
      return '{}';
    }).join('\n');
  };
  return n;
}

test('only its own route: BGP is read once; a learned route with no session up is still read again', function () {
  var keep = cp.execFileSync, keepCache = process.env.XDG_CACHE_HOME;
  process.env.XDG_CACHE_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'nx-bgp-retry-'));
  try {
    var cc = require(path.join(ROOT, 'clab-collect.js'));
    var own = fakeVtysh(false);
    cc.collectLive({ lab: 'lab', node: 'r1', proto: 'bgp', adjacency: [{ iface: 'eth1', peer: 'r2' }] });
    assert.strictEqual(own.bgp, 1);
    var learned = fakeVtysh(true);
    cc.collectLive({ lab: 'lab', node: 'r1', proto: 'bgp', adjacency: [{ iface: 'eth1', peer: 'r2' }] });
    assert.ok(learned.bgp > 1, 'the re-read still runs for a learned route: ' + learned.bgp);
  } finally {
    cp.execFileSync = keep;
    if (keepCache === undefined) delete process.env.XDG_CACHE_HOME; else process.env.XDG_CACHE_HOME = keepCache;
  }
});
