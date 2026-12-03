// ios-l2-port.test.js — a Cisco IOS switchport (a trunk / LACP member: no IP address) that is a link of the topology keeps its
// up / down from `show ip interface brief`. Dropped as "unused", it read as "no such port" = down, and the link was drawn red
// on a switch where nothing was broken. An address-less port that is not a link is still left out.
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var ios = require('../clab-iosxe-collect.js');
var clab = require('../clab-collect.js');

var BRIEF = 'Interface              IP-Address      OK? Method Status                Protocol\n' +
  'Ethernet0/0            unassigned      YES unset  up                    up      \n' +
  'Ethernet0/1            unassigned      YES unset  up                    up      \n' +
  'Ethernet0/2            unassigned      YES unset  administratively down down    \n' +
  'Ethernet0/3            unassigned      YES unset  up                    up      \n' +
  'Vlan10                 192.0.2.1       YES manual up                    up      \n';

function collect(adj) {
  return ios.collectFromIosxeText({ node: 'sw1', proto: 'ospf', adjacency: adj, ipInterface: BRIEF, route: '', ospfNeighbor: '', ospfInterface: '' }, clab.buildState);
}

test('switchports that are links are up (not absent), and so are their link rows', function () {
  var st = collect([{ iface: 'Ethernet0/0', peer: 'sw2' }, { iface: 'Ethernet0/1', peer: 'sw3' }]);
  ['Ethernet0/0', 'Ethernet0/1'].forEach(function (p) {
    assert.ok(st.interfaces[p], p + ' is in the state');
    assert.strictEqual(st.interfaces[p].up, true, p + ' up');
    assert.ok(!st.interfaces[p].absent, p + ' not absent');
  });
  assert.ok(st.peer_links.every(function (r) { return r.up === true; }), JSON.stringify(st.peer_links));
});

test('a switchport that is a link and administratively down is down (red is for a real down)', function () {
  var st = collect([{ iface: 'Ethernet0/2', peer: 'sw2' }]);
  assert.strictEqual(st.interfaces['Ethernet0/2'].up, false);
  assert.ok(!st.interfaces['Ethernet0/2'].absent);
});

test('an address-less port that is not a link is still left out', function () {
  var st = collect([{ iface: 'Ethernet0/0', peer: 'sw2' }]);
  assert.ok(!st.interfaces['Ethernet0/3'], 'Ethernet0/3 (no link, no address) is not in the state');
});
