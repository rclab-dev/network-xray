// ospf-host-link.test.js — a link from a router to a host (a node the collector cannot read as a router, nx_unread
// "device") is not an OSPF adjacency that is missing: on real FRR 10.7.1 captures (test/fixtures/frr-host-link) where
// `network 10.0.0.0/16 area 0` also covers the host links, xray-query, the states document and the page all leave them out.
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var path = require('path');
var cp = require('child_process');
var fs = require('fs');
var vm = require('vm');

var ROOT = path.join(__dirname, '..');
var collect = require(path.join(ROOT, 'clab-collect.js'));
var query = require(path.join(ROOT, 'scripts', 'xray-query.js'));
var statesDoc = require(path.join(ROOT, 'scripts', 'states-doc.js'));
var FIX = path.join(ROOT, 'test', 'fixtures', 'frr-host-link');

var ADJ = {
  r1: [{ iface: 'eth1', peer: 'r2', peerIface: 'eth1' }, { iface: 'eth2', peer: 'h1', peerIface: 'eth1' }],
  r2: [{ iface: 'eth1', peer: 'r1', peerIface: 'eth1' }, { iface: 'eth2', peer: 'h2', peerIface: 'eth1' }]
};
// the routers read from the capture, the hosts as clab-xray-collect.js marks a node it cannot read, then paired
function lab(hostsUnread) {
  var states = {};
  ['r1', 'r2'].forEach(function (n) {
    var a = ADJ[n].map(function (x) { return x.iface + ':' + x.peer; }).join(',');
    var r = cp.spawnSync(process.execPath, [path.join(ROOT, 'clab-collect.js'), '--fixtures', path.join(FIX, n), '--node', n, '--adj', a, '--proto', 'ospf'],
      { cwd: ROOT, encoding: 'utf8', timeout: 60000 });
    assert.strictEqual(r.status, 0, r.stderr);
    states[n] = JSON.parse(r.stdout);
  });
  ['h1', 'h2'].forEach(function (h) {
    states[h] = hostsUnread ? { success: false, target_node: h, nx_unread: 'device', interfaces: {} } : { success: true, target_node: h, interfaces: {} };
  });
  collect.pairOspfIfaces(states, ADJ);
  return states;
}

test('a link to a host is marked peer_not_router, the router link is not', function () {
  var s = lab(true);
  assert.strictEqual(s.r1.ospf_ifaces.eth2.peer_not_router, true);
  assert.strictEqual(s.r2.ospf_ifaces.eth2.peer_not_router, true);
  assert.strictEqual(s.r1.ospf_ifaces.eth1.peer_not_router, undefined);
  assert.strictEqual(s.r2.ospf_ifaces.eth1.peer_not_router, undefined);
  assert.strictEqual(s.r1.ospf_ifaces.eth2.neighbors, 0);   // the capture: no neighbour on the host link
});

test('xray-query: no "no adjacency" for the host links, the router link counted once per end', function () {
  var sum = query.summarize(lab(true));
  assert.deepStrictEqual(sum.wrong.map(function (w) { return w.text; }).filter(function (t) { return /adjacency/.test(t); }), []);
  assert.strictEqual(sum.counts.ospf_ifaces_expected, 2);
  assert.strictEqual(sum.counts.ospf_ifaces_full, 2);
  assert.strictEqual(sum.counts.ospf_ifaces_without_adjacency, 0);
});

test('a peer that is read as a router (not unread) keeps the old check: no neighbour is still a missing adjacency', function () {
  var s = lab(false);
  assert.strictEqual(s.r1.ospf_ifaces.eth2.peer_not_router, undefined);
  var sum = query.summarize(s);
  assert.strictEqual(sum.counts.ospf_ifaces_without_adjacency, 2);
});

test('pairing again after the host is read clears the mark', function () {
  var s = lab(true);
  s.h1 = { success: true, target_node: 'h1', interfaces: {} };
  collect.pairOspfIfaces(s, ADJ);
  assert.strictEqual(s.r1.ospf_ifaces.eth2.peer_not_router, undefined);
  assert.strictEqual(s.r2.ospf_ifaces.eth2.peer_not_router, true);
});

// the page (xray-core.js) run as the browser runs it, with no DOM
function core() {
  var doc = { getElementById: function () { return null; }, querySelector: function () { return null; }, querySelectorAll: function () { return []; },
    createElement: function () { return { style: {} }; }, addEventListener: function () {}, head: { appendChild: function () {} },
    body: { classList: { add: function () {}, remove: function () {}, toggle: function () {}, contains: function () { return false; } } },
    documentElement: { getAttribute: function () { return 'en'; } } };
  var ctx = { document: doc, console: { log: function () {}, warn: function () {}, error: function () {} }, setTimeout: function () { return 0; },
    clearTimeout: function () {}, setInterval: function () { return 0; }, clearInterval: function () {}, requestAnimationFrame: function () { return 0; },
    navigator: { userAgent: '' }, location: { search: '', href: '', hash: '' }, localStorage: { getItem: function () { return null; }, setItem: function () {} },
    getComputedStyle: function () { return {}; }, addEventListener: function () {} };
  ctx.window = ctx; ctx.self = ctx; ctx.xrayCore = {};
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'xray-core.js'), 'utf8'), ctx, { filename: 'xray-core.js' });
  return ctx;
}

test('the page: the Neighbor line counts the router link only, and no interface "without a neighbor" is named', function () {
  var c = core(), s = lab(true);
  ['r1', 'r2'].forEach(function (n) {
    var counts = c._xrayOspfAdjCounts(s[n]);
    assert.deepStrictEqual([counts.full, counts.none], [1, 0], n);
    assert.deepStrictEqual(Array.from(c._xrayOspfNoNbrIfs(s[n])), [], n);
    assert.strictEqual(c._xrayOspfIfProblem(s[n], 'eth2', s[n].ospf_ifaces.eth2, false), null, n);
  });
});

test('xray-states.json: the routers have no issue, and the host links are not an OSPF adjacency', function () {
  var s = lab(true), nodes = ['r1', 'r2', 'h1', 'h2'];
  var d = JSON.parse(statesDoc.doc(JSON.stringify(s), s, { nodes: nodes, adj: ADJ, query: query }));
  var main = {}; d.nodes.forEach(function (x) { main[x.id] = x.mainstat; });
  assert.strictEqual(main.r1, 'ok');
  assert.strictEqual(main.r2, 'ok');
  assert.strictEqual(main.h1, 'unread');
  assert.deepStrictEqual(d.adjacencies.filter(function (a) { return a.protocol === 'ospf'; }).map(function (a) { return a.id; }), ['r1:eth1-r2:eth1']);
});
