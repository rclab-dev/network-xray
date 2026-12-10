// no-ospf-link.test.js — on a router that runs OSPF, a link where neither end runs OSPF
// on its port is said in grey under What's wrong ("neither end runs OSPF on this link") - not as a wrong (red), since it can be
// meant. The far end is read from the other states; a far end that runs OSPF towards us, a down port, or no state for the far
// end says nothing. Both the Full DeepDive (xray-core.js) and the single-node panel (xray-node-panel.js).
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var fs = require('fs');
var path = require('path');
var vm = require('vm');

var ROOT = path.join(__dirname, '..');
function stub() {
  var fn = function () {};
  return new Proxy(fn, {
    get: function (t, k) {
      if (k === Symbol.toPrimitive) return function () { return ''; };
      if (k === 'length') return 0;
      if (typeof k === 'string' && Object.prototype.hasOwnProperty.call(t, k) && !(k in Function.prototype)) return t[k];
      return stub();
    },
    apply: function () { return stub(); },
    set: function (t, k, v) { t[k] = v; return true; }
  });
}
function core(lang, live) {
  var de = stub(); de.getAttribute = function () { return lang || 'en'; };
  var body = stub(); body.classList = { add: function () {}, remove: function () {}, toggle: function () {}, contains: function () { return false; } };
  var doc = { getElementById: function () { return null; }, querySelector: function () { return null; }, querySelectorAll: function () { return []; },
    createElement: function () { return stub(); }, addEventListener: function () {}, head: stub(), body: body, documentElement: de, readyState: 'complete', currentScript: null };
  var ctx = { document: doc, console: console, setTimeout: function () { return 0; }, clearTimeout: function () {}, setInterval: function () { return 0; },
    clearInterval: function () {}, requestAnimationFrame: function () { return 0; }, navigator: { userAgent: '' }, location: { search: '', href: '', hash: '' },
    localStorage: { getItem: function () { return lang === 'ja' ? 'ja' : null; }, setItem: function () {} }, getComputedStyle: function () { return {}; }, addEventListener: function () {} };
  ctx.window = ctx; ctx.self = ctx; ctx.LIVE_STATES = live;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'xray-core.js'), 'utf8'), ctx, { filename: 'xray-core.js' });
  ctx.xrayCore = {};
  return ctx;
}
function texts(lines) { return Array.from(lines, function (l) { return String(l.text).replace(/<[^>]+>/g, ''); }); }
function row(peer) { return { peer: peer, area: '0', mtu: 1500, hello: 10, dead: 40, network_type: 'point-to-point', passive: false, neighbors: 1, neighbors_adjacent: 1 }; }

// r1: OSPF Full to r2 on e0, a link to r3 on e1 with no OSPF on either end (r3 runs no OSPF)
function lab(r3ospf) {
  var r1 = { target_node: 'r1', interfaces: { e0: { up: true }, e1: { up: true } }, ospf_ifaces: { e0: row('r2') },
    peer_links: [{ iface: 'e0', peer: 'r2', up: true }, { iface: 'e1', peer: 'r3', up: true }] };
  var r2 = { target_node: 'r2', interfaces: { e0: { up: true } }, ospf_ifaces: { e0: row('r1') }, peer_links: [{ iface: 'e0', peer: 'r1', up: true }] };
  var r3 = { target_node: 'r3', interfaces: { e1: { up: true } }, ospf_configured: !!r3ospf, peer_links: [{ iface: 'e1', peer: 'r1', up: true }] };
  if (r3ospf) r3.ospf_ifaces = { e1: Object.assign(row('r1'), { neighbors_adjacent: 0 }) };
  return { r1: r1, r2: r2, r3: r3 };
}

test('DeepDive: the green line stays, and one grey line names the link where neither end runs OSPF', function () {
  var L = lab(false), ctx = core('en', L), w = ctx._xrayWrongLines(L.r1), t = texts(w);
  assert.deepStrictEqual(t, ["What's wrong", 'No adjacency or value mismatch (check the routes and BGP attributes)', '· e1 → r3: neither end runs OSPF on this link']);
  assert.match(w[2].style, /#90a4ae/, 'grey, not red');
  assert.strictEqual(w[2].cls, 're-wrong-noospf');
});

test('DeepDive (ja): the same line in Japanese', function () {
  var L = lab(false), ctx = core('ja', L), t = texts(ctx._xrayWrongLines(L.r1));
  assert.strictEqual(t[t.length - 1], '· e1 → r3: この線はどちらの端も OSPF でない');
});

test('nothing is said when the far end runs OSPF on that link, when the port is down, or without the far end\'s state', function () {
  var L = lab(true), ctx = core('en', L);
  assert.ok(!texts(ctx._xrayWrongLines(L.r1)).some(function (x) { return /neither end/.test(x); }), 'r3 runs OSPF on e1');
  var D = lab(false); D.r1.interfaces.e1.up = false;
  assert.ok(!texts(core('en', D)._xrayWrongLines(D.r1)).some(function (x) { return /neither end/.test(x); }), 'down port: said as interface down');
  var N = lab(false); delete N.r3;
  assert.ok(!texts(core('en', N)._xrayWrongLines(N.r1)).some(function (x) { return /neither end/.test(x); }), 'no state for r3');
  assert.ok(!texts(core('en', null)._xrayWrongLines(lab(false).r1)).some(function (x) { return /neither end/.test(x); }), 'no LIVE_STATES');
});

test('single-node panel: the same grey line under What\'s wrong, from opts.states', function () {
  var w = {}; vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'xray-node-panel.js'), 'utf8'), { window: w, document: { getElementById: function () { return {}; }, head: { appendChild: function () {} } } }, { filename: 'xray-node-panel.js' });
  var panel = w.XrayNodePanel, L = lab(false), el = { innerHTML: '', classList: { add: function () {} }, querySelector: function () { return null; }, querySelectorAll: function () { return []; } };
  panel.render(el, L.r1, { states: L });
  assert.match(el.innerHTML, /<div class="xnp-wrong-noospf" style="color:#90a4ae">· e1 → r3: neither end runs OSPF on this link<\/div>/);
  var el2 = { innerHTML: '', classList: { add: function () {} }, querySelector: function () { return null; }, querySelectorAll: function () { return []; } };
  panel.render(el2, lab(true).r1, { states: lab(true) });
  assert.doesNotMatch(el2.innerHTML, /neither end runs OSPF/);
});

// two links between the same two routers: OSPF on one of them must not hide the other link that has no OSPF at either end
function parallel() {
  var r1 = { target_node: 'r1', interfaces: { e0: { up: true }, e2: { up: true } }, ospf_ifaces: { e0: row('r2') },
    peer_links: [{ iface: 'e0', peer: 'r2', up: true, ip: '192.0.2.1/30', peer_ip: '192.0.2.2' }, { iface: 'e2', peer: 'r2', up: true, ip: '192.0.2.5/30', peer_ip: '192.0.2.6' }] };
  var r2 = { target_node: 'r2', interfaces: { e0: { up: true }, e2: { up: true } }, ospf_ifaces: { e0: row('r1') },
    peer_links: [{ iface: 'e0', peer: 'r1', up: true, ip: '192.0.2.2/30', peer_ip: '192.0.2.1' }, { iface: 'e2', peer: 'r1', up: true, ip: '192.0.2.6/30', peer_ip: '192.0.2.5' }] };
  return { r1: r1, r2: r2 };
}

test('parallel links: the link without OSPF is said even when the other link to the same router runs OSPF', function () {
  var L = parallel(), t = texts(core('en', L)._xrayWrongLines(L.r1));
  assert.ok(t.indexOf('· e2 → r2: neither end runs OSPF on this link') >= 0, t.join(' | '));
  assert.ok(!t.some(function (x) { return /e0 → r2: neither end/.test(x); }));
  var w = {}; vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'xray-node-panel.js'), 'utf8'), { window: w, document: { getElementById: function () { return {}; }, head: { appendChild: function () {} } } }, { filename: 'xray-node-panel.js' });
  var el = { innerHTML: '', classList: { add: function () {} }, querySelector: function () { return null; }, querySelectorAll: function () { return []; } };
  w.XrayNodePanel.render(el, L.r1, { states: L });
  assert.match(el.innerHTML, /· e2 → r2: neither end runs OSPF on this link/);
  // the far end runs OSPF on e2 too: nothing is said
  var M = parallel(); M.r2.ospf_ifaces.e2 = row('r1');
  assert.ok(!texts(core('en', M)._xrayWrongLines(M.r1)).some(function (x) { return /neither end/.test(x); }));
});

test('not read is not "no OSPF": nothing is said when the far end runs OSPF but its OSPF was not read', function () {
  // r3 says it runs OSPF, but its OSPF ports did not come back (no ospf_ifaces)
  var A = lab(false); A.r3.ospf_configured = true;
  assert.ok(!texts(core('en', A)._xrayWrongLines(A.r1)).some(function (x) { return /neither end/.test(x); }), 'ospf_configured, no ospf_ifaces');
  // r3's OSPF part is marked as not read
  var B = lab(false); B.r3.ospf_ifaces = {}; B.r3.nx_unread_parts = { ospf_neighbors: 'noanswer' };
  assert.ok(!texts(core('en', B)._xrayWrongLines(B.r1)).some(function (x) { return /neither end/.test(x); }), 'nx_unread_parts.ospf_neighbors');
  // the same in the single-node panel
  var w = {}; vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'xray-node-panel.js'), 'utf8'), { window: w, document: { getElementById: function () { return {}; }, head: { appendChild: function () {} } } }, { filename: 'xray-node-panel.js' });
  [A, B].forEach(function (L) {
    var el = { innerHTML: '', classList: { add: function () {} }, querySelector: function () { return null; }, querySelectorAll: function () { return []; } };
    w.XrayNodePanel.render(el, L.r1, { states: L });
    assert.doesNotMatch(el.innerHTML, /neither end runs OSPF/);
  });
  // read and running no OSPF (ospf_configured false) still says it
  var C = lab(false);
  assert.ok(texts(core('en', C)._xrayWrongLines(C.r1)).some(function (x) { return /e1 → r3: neither end/.test(x); }));
});

// a BGP link without OSPF is meant (eBGP to another AS): an established session over the link (by its local port, or the far
// end's address on it) says nothing; a session that is not established, or a BGP neighbor elsewhere, still leaves the line
function bgpLab(nbr) {
  var L = lab(false);
  L.r1.peer_links[1].peer_ip = '198.51.100.2';
  L.r3.peer_links[0].ip = '198.51.100.2/30';
  L.r1.bgp_neighbors = [nbr];
  return L;
}
function liteHtml(L) {
  var w = {}; vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'xray-node-panel.js'), 'utf8'), { window: w, document: { getElementById: function () { return {}; }, head: { appendChild: function () {} } } }, { filename: 'xray-node-panel.js' });
  var el = { innerHTML: '', classList: { add: function () {} }, querySelector: function () { return null; }, querySelectorAll: function () { return []; } };
  w.XrayNodePanel.render(el, L.r1, { states: L });
  return el.innerHTML;
}

test('a link carrying an established BGP session is not said (Full and Lite)', function () {
  [{ ip: '198.51.100.2', remote_as: 65002, state: 'Established' },   /* the far end's address on the link */
   { ip: '3.3.3.3', remote_as: 65002, state: 'Established', iface: 'e1' }].forEach(function (nbr) {   /* by the local port */
    var L = bgpLab(nbr);
    assert.ok(!texts(core('en', L)._xrayWrongLines(L.r1)).some(function (x) { return /neither end/.test(x); }), JSON.stringify(nbr));
    assert.doesNotMatch(liteHtml(L), /neither end runs OSPF/, JSON.stringify(nbr));
  });
});

test('a BGP session not established, or on another link, still leaves the line', function () {
  [{ ip: '198.51.100.2', remote_as: 65002, state: 'Active' },
   { ip: '192.0.2.99', remote_as: 65002, state: 'Established', iface: 'e0' }].forEach(function (nbr) {
    var L = bgpLab(nbr);
    assert.ok(texts(core('en', L)._xrayWrongLines(L.r1)).indexOf('· e1 → r3: neither end runs OSPF on this link') >= 0, JSON.stringify(nbr));
    assert.match(liteHtml(L), /· e1 → r3: neither end runs OSPF on this link/, JSON.stringify(nbr));
  });
});

// the problem card says Solved (window.__nxSolved) and nothing is down: the heading says so instead of "What's wrong" + the
// all-clear line; a wrong line left keeps "What's wrong"; pages without a problem card (no __nxSolved) keep the old lines
test('solved: one heading line, in English and Japanese; a wrong line left keeps "What\'s wrong"', function () {
  var L = lab(true), en = core('en', L); en.__nxSolved = true;
  assert.deepStrictEqual(texts(en._xrayWrongLines(L.r1)), ['✓ Solved — no adjacency or value mismatch now']);
  var ja = core('ja', L); ja.__nxSolved = true;
  assert.deepStrictEqual(texts(ja._xrayWrongLines(L.r1)), ['✓ 解けた — 隣接と値の食い違いは無し']);
  var D = lab(true); D.r1.interfaces.e1.up = false; var c = core('en', D); c.__nxSolved = true;
  var t = texts(c._xrayWrongLines(D.r1));
  assert.strictEqual(t[0], "What's wrong"); assert.ok(t.some(function (x) { return /e1: interface down/.test(x); }), t.join(' | '));
  assert.deepStrictEqual(texts(core('en', L)._xrayWrongLines(L.r1)), ["What's wrong", 'No adjacency or value mismatch (check the routes and BGP attributes)']);
});
