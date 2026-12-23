// wrong-cause-hints-page.test.js — the DeepDive's What's wrong (xray-core.js _xrayWrongLines) carries the same cause as the
// `wrong` list of scripts/xray-query.js (test/wrong-cause-hints.test.js) when the other states already say it:
//   - OSPF no adjacency: the far end runs no OSPF (test/fixtures/plan-real/q3-ospf.json: r1 has no `router ospf`), or has no
//     OSPF on the interface the link ends on. Not said when that router could not be read or its OSPF parts were not read.
//   - BGP not Established: the router that owns the peer address is in another AS than remote-as says
//     (test/fixtures/frr-bgp-remote-as), or no router in the data has that address (a mistyped neighbor address) - the second
//     only with more than one router, all read, and for an address inside one of the router's own link subnets.
// The cause (the words after the last " — ") is the same text in the CLI line and in the page line, en and ja.
// Run: node --test test/wrong-cause-hints-page.test.js        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var fs = require('fs');
var path = require('path');
var vm = require('vm');
var Q = require('../scripts/xray-query.js');

var ROOT = path.join(__dirname, '..'), F = path.join(ROOT, 'test', 'fixtures');

// xray-core.js in a vm sandbox with a stub document (as test/dup-router-id.test.js); `live` becomes window.LIVE_STATES
function core(lang, live) {
  var stub = function () { return new Proxy(function () {}, { get: function (t, k) { if (k === Symbol.toPrimitive) return function () { return ''; }; if (k === 'length') return 0; if (typeof k === 'string' && Object.prototype.hasOwnProperty.call(t, k) && !(k in Function.prototype)) return t[k]; return stub(); }, apply: function () { return stub(); }, set: function (t, k, v) { t[k] = v; return true; } }); };
  var de = stub(); de.getAttribute = function () { return lang; };
  var body = stub(); body.classList = { add: function () {}, remove: function () {}, toggle: function () {}, contains: function () { return false; } };
  var ctx = { document: { getElementById: function () { return null; }, querySelector: function () { return null; }, querySelectorAll: function () { return []; }, createElement: function () { return stub(); }, addEventListener: function () {}, head: stub(), body: body, documentElement: de, readyState: 'complete', currentScript: null },
    console: console, setTimeout: function () { return 0; }, clearTimeout: function () {}, setInterval: function () { return 0; }, clearInterval: function () {}, requestAnimationFrame: function () { return 0; },
    navigator: { userAgent: '' }, location: { search: '', href: '', hash: '' }, localStorage: { getItem: function () { return lang === 'ja' ? 'ja' : null; }, setItem: function () {} }, getComputedStyle: function () { return {}; }, addEventListener: function () {} };
  ctx.window = ctx; ctx.self = ctx; ctx.LIVE_STATES = live;
  vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(ROOT, 'xray-core.js'), 'utf8'), ctx, { filename: 'xray-core.js' }); ctx.xrayCore = {};
  return ctx;
}
function texts(lines) { return Array.from(lines, function (l) { return String(l.text).replace(/<[^>]+>/g, ''); }); }
function page(lang, live, node) { return texts(core(lang, live)._xrayWrongLines(live[node])).filter(function (t) { return /^[✕⚠] /.test(t); }); }
function cause(t) { return t.indexOf(' — ') >= 0 ? t.slice(t.lastIndexOf(' — ') + 3) : ''; }
function cliCause(states, node, re) { var w = Q.summarize(states).wrong.filter(function (x) { return x.node === node && re.test(x.text); })[0]; return w ? cause(w.text) : null; }
function clone(v) { return JSON.parse(JSON.stringify(v)); }

test('OSPF no adjacency: the page line says the far end runs no OSPF, as the CLI line (q3, real state; en / ja)', function () {
  var L = Q.loadStates(path.join(F, 'plan-real', 'q3-ospf.json'));
  var en = page('en', L, 'r2');
  assert.deepStrictEqual(en, ['✕ eth1 → r1: OSPF no adjacency — r1 runs no OSPF']);
  assert.strictEqual(cause(en[0]), cliCause(L, 'r2', /OSPF/), 'the same cause words as scripts/xray-query.js');
  assert.deepStrictEqual(page('ja', L, 'r2'), ['✕ eth1 → r1: OSPF neighbor なし — r1 は OSPF を動かしていない']);
});

test('OSPF no adjacency: the far end runs OSPF but not on the interface the link ends on', function () {
  var L = Q.loadStates(path.join(F, 'plan-real', 'q3-ospf.json'));
  L.r1.ospf_configured = true;
  L.r1.ospf_ifaces = { lo: { area: '0.0.0.0', passive: true, neighbors: 0, neighbors_adjacent: 0 } };
  assert.deepStrictEqual(page('en', L, 'r2'), ['✕ eth1 → r1: OSPF no adjacency — r1 has no OSPF on eth1']);
  assert.strictEqual(cause(page('en', L, 'r2')[0]), cliCause(L, 'r2', /OSPF/));
  assert.deepStrictEqual(page('ja', L, 'r2'), ['✕ eth1 → r1: OSPF neighbor なし — r1 の eth1 に OSPF が無い']);
  // the far end runs OSPF on that interface: the plain line (the cause is not in the data)
  L.r1.ospf_ifaces.eth1 = { area: '0.0.0.0', passive: false, neighbors: 0, neighbors_adjacent: 0 };
  assert.deepStrictEqual(page('en', L, 'r2'), ['✕ eth1 → r1: OSPF no adjacency']);
});

test('OSPF no adjacency: nothing is added when the far end could not be read, its OSPF parts were not read, or its state is missing', function () {
  var L = Q.loadStates(path.join(F, 'plan-real', 'q3-ospf.json')), plain = ['✕ eth1 → r1: OSPF no adjacency'];
  var unread = clone(L); unread.r1.nx_unread = 'timeout';
  assert.deepStrictEqual(page('en', unread, 'r2'), plain, 'nx_unread');
  var parts = clone(L); parts.r1.nx_unread_parts = { ospf_ifaces: 'timeout' };
  assert.deepStrictEqual(page('en', parts, 'r2'), plain, 'nx_unread_parts.ospf_ifaces');
  assert.deepStrictEqual(page('en', { r2: L.r2 }, 'r2'), plain, 'no state for r1');
  assert.deepStrictEqual(cliCause(unread, 'r2', /OSPF/), '', 'the CLI line is plain too');
});

test('BGP not Established: the page line names the AS of the router that owns the peer address when remote-as differs (en / ja)', function () {
  var L = Q.loadStates(path.join(F, 'frr-bgp-remote-as', 'lab-states.json'));
  var r1 = page('en', L, 'r1'), r2 = page('en', L, 'r2');
  assert.deepStrictEqual(r1, ['✕ BGP 10.0.12.2 (AS 65009): Idle — r2 is AS 65002 (remote-as differs)']);
  assert.deepStrictEqual(r2, ['✕ BGP 10.0.12.1 (AS 65001): Idle'], 'r1 is AS 65001 as r2 says: nothing to add');
  assert.strictEqual(cause(r1[0]), cliCause(L, 'r1', /BGP/));
  assert.strictEqual(cause(r2[0]), cliCause(L, 'r2', /BGP/));
  assert.deepStrictEqual(page('ja', L, 'r1'), ['✕ BGP 10.0.12.2 (AS 65009): Idle — r2 は AS 65002 (remote-as と違う)']);
});

// the hand-made states of test/wrong-cause-hints.test.js: r1 points at 10.10.0.2, r2 has 10.10.0.20 (a mistyped neighbor address)
function mistyped() {
  return {
    r1: { target_node: 'r1', interfaces: { eth1: { up: true, ip: '10.10.0.10/24' }, lo: { up: true, ip: '1.1.1.1/32' } }, bgp_local_as: 65001,
      bgp_neighbors: [{ ip: '10.10.0.2', remote_as: 65002, ibgp: false, state: 'Active', pfx_rcvd: 0 }] },
    r2: { target_node: 'r2', interfaces: { eth1: { up: true, ip: '10.10.0.20/24' }, lo: { up: true, ip: '2.2.2.2/32' } }, bgp_local_as: 65002,
      bgp_neighbors: [{ ip: '10.10.0.10', remote_as: 65001, ibgp: false, state: 'Active', pfx_rcvd: 0 }] }
  };
}

test('BGP not Established: no router in the data has the peer address; the same words as the CLI (en / ja)', function () {
  var L = mistyped();
  var r1 = page('en', L, 'r1');
  assert.deepStrictEqual(r1, ['✕ BGP 10.10.0.2 (AS 65002): Active — no router in the data has the address 10.10.0.2']);
  assert.strictEqual(cause(r1[0]), cliCause(L, 'r1', /BGP/));
  assert.deepStrictEqual(page('en', L, 'r2'), ['✕ BGP 10.10.0.10 (AS 65001): Active'], 'r1 owns 10.10.0.10 and is AS 65001');
  assert.deepStrictEqual(page('ja', L, 'r1'), ['✕ BGP 10.10.0.2 (AS 65002): Active — データ内に 10.10.0.2 を持つルータが無い']);
});

test('BGP not Established: the "no router" cause is kept back with one router alone, a peer outside the own subnets, or an unread router', function () {
  var L = mistyped(), plain = ['✕ BGP 10.10.0.2 (AS 65002): Active'];
  assert.deepStrictEqual(page('en', { r1: L.r1 }, 'r1'), plain, 'one router alone: every peer is outside the data');
  var lo = mistyped(); lo.r1.bgp_neighbors = [{ ip: '3.3.3.3', remote_as: 65001, ibgp: true, state: 'Active', pfx_rcvd: 0 }];
  assert.deepStrictEqual(page('en', lo, 'r1'), ['✕ BGP 3.3.3.3 (AS 65001): Active'], 'a loopback the data may not list');
  var un = mistyped(); un.r2.nx_unread = 'timeout'; un.r2.interfaces = {};
  assert.deepStrictEqual(page('en', un, 'r1'), plain, 'a router that could not be read');
  var noAs = mistyped(); noAs.r1.bgp_neighbors[0].ip = '10.10.0.20'; delete noAs.r2.bgp_local_as;
  assert.deepStrictEqual(page('en', noAs, 'r1'), ['✕ BGP 10.10.0.20 (AS 65002): Active'], 'the owner is known but its AS is not in the data');
});
