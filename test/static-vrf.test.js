// static-vrf.test.js — a static-route lab (no OSPF / BGP): routes are read from every VRF, so a working default route in VRF red
// made a broken static route of the default VRF look fine (ping_ok true, target 8.8.8.8). When the running config has a static
// route in the default VRF, only the default VRF's statics count; a lab with VRF statics only reads as before.
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var fs = require('fs');
var os = require('os');
var path = require('path');
var cp = require('child_process');

var ROOT = path.join(__dirname, '..');
var cc = require(path.join(ROOT, 'clab-collect.js'));

function rt(pfx, proto, ifn, ip) { return [{ prefix: pfx, protocol: proto, selected: true, nexthops: [{ ip: ip, interfaceName: ifn, active: true, directlyConnected: !ip }] }]; }
function lab(route, configStatics) {
  return cc.collectFromJson({ node: 'r1', proto: 'ospf', ospfConfigured: false, bgpConfigured: false,
    adjacency: [{ iface: 'eth1', peer: 'r2' }, { iface: 'eth2', peer: 'r3' }],
    interface: { eth1: { operationalStatus: 'up', ipAddresses: [{ address: '10.1.0.1/30' }] },
                 eth2: { operationalStatus: 'up', ipAddresses: [{ address: '10.9.0.1/30' }], vrfName: 'red' } },
    route: route, configStatics: configStatics });
}
var RED_DEFAULT = { '10.9.0.0/30': rt('10.9.0.0/30', 'connected', 'eth2'), '0.0.0.0/0': rt('0.0.0.0/0', 'static', 'eth2', '10.9.0.2') };

test('a broken default-VRF static is not made good by a static of VRF red', function () {
  var st = lab({ 'default': { '10.1.0.0/30': rt('10.1.0.0/30', 'connected', 'eth1') }, red: RED_DEFAULT },
    [{ prefix: '2.2.2.2/32', nexthop: '10.5.5.5' }, { prefix: '0.0.0.0/0', nexthop: '10.9.0.2', vrf: 'red' }]);
  assert.strictEqual(st.route_resolution.target, '2.2.2.2');
  assert.strictEqual(st.route_resolution.resolved, false);
  assert.strictEqual(st.ping_ok, false);
});

test('a working default-VRF static is taken over the VRF one', function () {
  var st = lab({ 'default': { '10.1.0.0/30': rt('10.1.0.0/30', 'connected', 'eth1'), '2.2.2.2/32': rt('2.2.2.2/32', 'static', 'eth1', '10.1.0.2') }, red: RED_DEFAULT },
    [{ prefix: '2.2.2.2/32', nexthop: '10.1.0.2' }, { prefix: '0.0.0.0/0', nexthop: '10.9.0.2', vrf: 'red' }]);
  assert.strictEqual(st.route_resolution.matched_prefix, '2.2.2.2/32');
  assert.strictEqual(st.route_resolution.out_iface, 'eth1');
  assert.strictEqual(st.ping_ok, true);
});

test('VRF statics only (or no config read): the VRF static is used as before', function () {
  [[{ prefix: '0.0.0.0/0', nexthop: '10.9.0.2', vrf: 'red' }], []].forEach(function (cfg) {
    var st = lab({ 'default': { '10.1.0.0/30': rt('10.1.0.0/30', 'connected', 'eth1') }, red: RED_DEFAULT }, cfg);
    assert.strictEqual(st.route_resolution.matched_prefix, '0.0.0.0/0');
    assert.strictEqual(st.ping_ok, true);
  });
});

test('the running config: ip route inside a vrf block (or with vrf X) belongs to that VRF', function () {
  var keep = cp.execFileSync, keepCache = process.env.XDG_CACHE_HOME;
  process.env.XDG_CACHE_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'nx-static-vrf-'));
  cp.execFileSync = function (bin, args) {
    var cmds = []; for (var i = 0; i < args.length; i++) if (args[i] === '-c') cmds.push(args[i + 1]);
    return cmds.map(function (c) {
      if (c === 'show running-config') return 'ip route 2.2.2.2/32 10.5.5.5\nip route 3.3.3.0/24 10.9.0.2 vrf red\n!\nvrf red\n ip route 0.0.0.0/0 10.9.0.2\nexit-vrf\n!\n';
      if (/^show ip route/.test(c)) return JSON.stringify({ 'default': { '10.1.0.0/30': rt('10.1.0.0/30', 'connected', 'eth1') }, red: RED_DEFAULT });
      if (/^show interface/.test(c)) return JSON.stringify({ eth1: { operationalStatus: 'up', ipAddresses: [{ address: '10.1.0.1/30' }] },
        eth2: { operationalStatus: 'up', ipAddresses: [{ address: '10.9.0.1/30' }], vrfName: 'red' } });
      return '{}';
    }).join('\n');
  };
  try {
    var st = cc.collectLive({ lab: 'lab', node: 'r1', proto: 'ospf', adjacency: [{ iface: 'eth1', peer: 'r2' }, { iface: 'eth2', peer: 'r3' }] });
    assert.strictEqual(st.route_resolution.target, '2.2.2.2');
    assert.strictEqual(st.ping_ok, false);
  } finally {
    cp.execFileSync = keep;
    if (keepCache === undefined) delete process.env.XDG_CACHE_HOME; else process.env.XDG_CACHE_HOME = keepCache;
  }
});
