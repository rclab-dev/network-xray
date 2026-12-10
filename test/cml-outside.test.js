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
  assert.ok(/未対応の設定あり — 設定に ' \+ _olist \+ ' がありますが、network-xray はこれを取得しません \(対応範囲外\)/.test(page), 'Japanese note');
  assert.ok(/if \(_onote\) box\.insertBefore\(_onote/.test(page), 'shown above the drawing');
});

test('an IOL router\'s default global spanning-tree lines are not "Layer 2": only a port set as a switchport / LACP member / STP port is', function () {
  var iol = 'hostname R1\n!\nspanning-tree mode rapid-pvst\nspanning-tree extend system-id\n!\ninterface Ethernet0/0\n ip address 192.0.2.1 255.255.255.0\n!\nrouter ospf 1\n';
  assert.deepStrictEqual(cml.outsideFeatures(iol), [], 'a routing-only IOL router');
  assert.deepStrictEqual(cml.outsideFeatures(iol + 'interface Ethernet0/1\n switchport trunk encapsulation dot1q\n switchport mode trunk\n'), ['Layer 2 (trunk / LACP / STP)']);
  assert.deepStrictEqual(cml.outsideFeatures('interface Ethernet0/2\n switchport mode access\n spanning-tree portfast\n'), ['Layer 2 (trunk / LACP / STP)']);
  assert.deepStrictEqual(cml.outsideFeatures('interface Ethernet0/3\n channel-group 1 mode active\n'), ['Layer 2 (trunk / LACP / STP)']);
});

test('a round after the feature is taken out of the configuration says nothing, and the kept last state is not changed', function () {
  var hsrp = 'interface Ethernet0/1\n standby 1 ip 192.0.2.254\n';
  var last = { r1: { target_node: 'r1', interfaces: {} } };
  var round1 = cml.applyOutside({ r1: last.r1 }, { r1: hsrp });
  assert.ok(round1.r1.nx_outside && round1.r1.nx_outside.length, 'said in the round that reads HSRP');
  assert.ok(!('nx_outside' in last.r1), 'the kept last state has no notice');
  // the next round fails to read r1: its state comes from the kept last state, and the configuration no longer has HSRP
  var stale = Object.assign({}, last.r1, { nx_unread: 'timeout' });
  var round2 = cml.applyOutside({ r1: stale }, { r1: 'interface Ethernet0/1\n ip address 192.0.2.1 255.255.255.0\n' });
  assert.ok(!('nx_outside' in round2.r1), 'no old notice');
  var none = cml.applyOutside({ r1: Object.assign({}, round1.r1) }, {});
  assert.ok(!('nx_outside' in none.r1), 'no configuration = nothing said');
});
