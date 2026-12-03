// cml-outside.test.js — a CML router whose configuration uses what network-xray does not read (HSRP, VRRP, NAT, Layer 2) gets
// nx_outside in its state, and the page says so above the drawing (so the picture is not taken as covering it).
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var fs = require('fs');
var path = require('path');
var cml = require('../cml-xray.js');

test('outsideFeatures: HSRP / VRRP / NAT / Layer 2 from the configuration text; a routing-only config has none', function () {
  assert.deepStrictEqual(cml.outsideFeatures('interface Ethernet0/1\n standby 1 ip 192.0.2.254\n standby 1 priority 110\n!\ninterface Ethernet0/0\n ip nat inside\n'), ['HSRP', 'NAT']);
  assert.deepStrictEqual(cml.outsideFeatures('interface Ethernet0/1\n vrrp 10 address-family ipv4\n'), ['VRRP']);
  assert.deepStrictEqual(cml.outsideFeatures('interface Ethernet0/2\n switchport mode trunk\n channel-group 1 mode active\n'), ['Layer 2 (trunk / LACP / STP)']);
  assert.deepStrictEqual(cml.outsideFeatures('hostname r1\nrouter ospf 1\n network 192.0.2.0 0.0.0.255 area 0\n! standby is only a word here\n'), []);
  assert.deepStrictEqual(cml.outsideFeatures(''), []);
  assert.deepStrictEqual(cml.outsideFeatures(null), []);
});

test('the page says it in both languages, above the drawing, from nx_outside', function () {
  var page = fs.readFileSync(path.join(__dirname, '..', 'xray-graph-nextui.html'), 'utf8');
  assert.ok(/_ust\.nx_outside/.test(page), 'reads nx_outside');
  assert.ok(/which network-xray does not read \(outside what it reads\)/.test(page), 'English note');
  assert.ok(/network-xray はこれを読みません \(読む範囲の外\)/.test(page), 'Japanese note');
  assert.ok(/if \(_onote\) box\.insertBefore\(_onote/.test(page), 'shown above the drawing');
});

test('an IOL router\'s default global spanning-tree lines are not "Layer 2": only a port set as a switchport / LACP member / STP port is', function () {
  var iol = 'hostname R1\n!\nspanning-tree mode rapid-pvst\nspanning-tree extend system-id\n!\ninterface Ethernet0/0\n ip address 192.0.2.1 255.255.255.0\n!\nrouter ospf 1\n';
  assert.deepStrictEqual(cml.outsideFeatures(iol), [], 'a routing-only IOL router');
  assert.deepStrictEqual(cml.outsideFeatures(iol + 'interface Ethernet0/1\n switchport trunk encapsulation dot1q\n switchport mode trunk\n'), ['Layer 2 (trunk / LACP / STP)']);
  assert.deepStrictEqual(cml.outsideFeatures('interface Ethernet0/2\n switchport mode access\n spanning-tree portfast\n'), ['Layer 2 (trunk / LACP / STP)']);
  assert.deepStrictEqual(cml.outsideFeatures('interface Ethernet0/3\n channel-group 1 mode active\n'), ['Layer 2 (trunk / LACP / STP)']);
});
