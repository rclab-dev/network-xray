// dup-router-id.test.js — two OSPF neighbours with the same router ID do not form an adjacency; the "no adjacency" line says why
// ("the same router ID x on both") in lab_state / ospf-if (xray-query.js) and in the DeepDive's What's wrong (xray-core.js). The IOS
// collector reads the router ID from "show ip ospf interface", which it already sends.
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var fs = require('fs');
var path = require('path');
var vm = require('vm');
var Q = require('../scripts/xray-query.js');
var ios = require('../clab-iosxe-collect.js');
var clab = require('../clab-collect.js');

function row(peer, o) { return Object.assign({ peer: peer, area: '0', hello: 10, dead: 40, network_type: 'point-to-point', passive: false, neighbors: 0, neighbors_adjacent: 0 }, o || {}); }
function lab(rid2) {
  return {
    r1: { target_node: 'r1', ospf_configured: true, ospf_router_id: '192.0.2.1', interfaces: { eth1: { up: true } }, ospf_ifaces: { eth1: row('r2') }, ospf_neighbors: [], peer_links: [{ iface: 'eth1', peer: 'r2', up: true }] },
    r2: { target_node: 'r2', ospf_configured: true, ospf_router_id: rid2, interfaces: { eth1: { up: true } }, ospf_ifaces: { eth1: row('r1') }, ospf_neighbors: [], peer_links: [{ iface: 'eth1', peer: 'r1', up: true }] }
  };
}

test('IOS: the router ID is read from "show ip ospf interface" (one process); none when two different IDs', function () {
  var det = 'Ethernet0/1 is up, line protocol is up\n  Internet Address 192.0.2.1/30, Area 0, Attached via Network Statement\n  Process ID 1, Router ID 198.51.100.7, Network Type POINT_TO_POINT, Cost: 10\n';
  var brief = 'Interface              IP-Address      OK? Method Status                Protocol\nEthernet0/1            192.0.2.1       YES manual up                    up      \n';
  var st = ios.collectFromIosxeText({ node: 'r1', proto: 'ospf', adjacency: [{ iface: 'Ethernet0/1', peer: 'r2' }], ospfConfigured: true, ipInterface: brief, ospfInterfaceDetail: det, ospfInterface: '', route: '', ospfNeighbor: '' }, clab.buildState);
  assert.strictEqual(st.ospf_router_id, '198.51.100.7');
  var two = ios.collectFromIosxeText({ node: 'r1', proto: 'ospf', adjacency: [], ospfConfigured: true, ipInterface: brief, ospfInterfaceDetail: det + 'Loopback1 is up\n  Process ID 2, Router ID 198.51.100.8, Network Type LOOPBACK\n', ospfInterface: '', route: '', ospfNeighbor: '' }, clab.buildState);
  assert.strictEqual(two.ospf_router_id, undefined);
});

test('lab_state: the no-adjacency line says the same router ID; a different ID says nothing more', function () {
  var w = Q.summarize(lab('192.0.2.1')).wrong.filter(function (x) { return x.protocol === 'ospf' && x.iface === 'eth1'; })[0];
  assert.ok(w, 'a wrong line for the link');
  assert.match(w.text, /no adjacency.*the same router ID 192\.0\.2\.1 on both/);
  assert.strictEqual(w.same_router_id, '192.0.2.1');
  var v = Q.summarize(lab('192.0.2.2')).wrong.filter(function (x) { return x.protocol === 'ospf' && x.iface === 'eth1'; })[0];
  assert.ok(v && !/same router ID/.test(v.text) && !('same_router_id' in v));
});

function core(lang, live) {
  var stub = function () { return new Proxy(function () {}, { get: function (t, k) { if (k === Symbol.toPrimitive) return function () { return ''; }; if (k === 'length') return 0; if (typeof k === 'string' && Object.prototype.hasOwnProperty.call(t, k) && !(k in Function.prototype)) return t[k]; return stub(); }, apply: function () { return stub(); }, set: function (t, k, v) { t[k] = v; return true; } }); };
  var de = stub(); de.getAttribute = function () { return lang; };
  var body = stub(); body.classList = { add: function () {}, remove: function () {}, toggle: function () {}, contains: function () { return false; } };
  var ctx = { document: { getElementById: function () { return null; }, querySelector: function () { return null; }, querySelectorAll: function () { return []; }, createElement: function () { return stub(); }, addEventListener: function () {}, head: stub(), body: body, documentElement: de, readyState: 'complete', currentScript: null },
    console: console, setTimeout: function () { return 0; }, clearTimeout: function () {}, setInterval: function () { return 0; }, clearInterval: function () {}, requestAnimationFrame: function () { return 0; },
    navigator: { userAgent: '' }, location: { search: '', href: '', hash: '' }, localStorage: { getItem: function () { return lang === 'ja' ? 'ja' : null; }, setItem: function () {} }, getComputedStyle: function () { return {}; }, addEventListener: function () {} };
  ctx.window = ctx; ctx.self = ctx; ctx.LIVE_STATES = live;
  vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'xray-core.js'), 'utf8'), ctx, { filename: 'xray-core.js' }); ctx.xrayCore = {};
  return ctx;
}
function texts(lines) { return Array.from(lines, function (l) { return String(l.text).replace(/<[^>]+>/g, ''); }); }

test('DeepDive What\'s wrong: the same router ID is said on the no-adjacency line (en / ja); not without the neighbour\'s state', function () {
  var L = lab('192.0.2.1');
  assert.ok(texts(core('en', L)._xrayWrongLines(L.r1)).some(function (t) { return /eth1 → r2: OSPF no adjacency — the same router ID 192\.0\.2\.1 on both/.test(t); }));
  assert.ok(texts(core('ja', L)._xrayWrongLines(L.r1)).some(function (t) { return /両端の router ID が同じ \(192\.0\.2\.1\)/.test(t); }));
  assert.ok(!texts(core('en', { r1: L.r1 })._xrayWrongLines(L.r1)).some(function (t) { return /same router ID/.test(t); }));
  var D = lab('192.0.2.2');
  assert.ok(!texts(core('en', D)._xrayWrongLines(D.r1)).some(function (t) { return /same router ID/.test(t); }));
});

test('DeepDive What\'s wrong: with a value mismatch too, the no-adjacency line says both the mismatch and the same router ID', function () {
  var L = lab('192.0.2.1');
  L.r1.ospf_ifaces.eth1 = row('r2', { hello: 10, mismatch: ['hello'], remote: { hello: 5 } });
  var t = texts(core('en', L)._xrayWrongLines(L.r1)).filter(function (x) { return /eth1 → r2: OSPF no adjacency/.test(x); })[0];
  assert.ok(t, 'a no-adjacency line');
  assert.match(t, /hello .*⇔.*— the same router ID 192\.0\.2\.1 on both/);
});
