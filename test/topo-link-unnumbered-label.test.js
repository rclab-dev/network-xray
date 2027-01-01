// topo-link-unnumbered-label.test.js — an unnumbered link (no IPv4 address on it at all: an unnumbered
// BGP neighbor, or an OSPF point-to-point borrowing a loopback /32) has no real subnet to show, so every
// one of the 3 topology layouts (the default 2-router linear diagram, the 3-router triangle, and the
// dual-apex inverted-V) fell back to showing the link's own internal network id (e.g.
// "net-r1core1-eth1") as if it were meaningful text — and it could overlap the boxes on a short link.
// Fix: a network entry can now carry `unnumbered: true`; each of the 3 layouts shows the literal word
// "(unnumbered)" in that one link's id-label slot instead (matching the DeepDive interface line's own
// "(unnumbered)" wording) — the id itself is still used, unchanged, for data-net / DOM-id lookups.
// Each layout also carries a second, adjacent "..." placeholder meant to later hold the link's real
// subnet; an unnumbered link has no subnet to fill it with, so it would otherwise sit there forever,
// un-patched, reading like "(unnumbered)..." - that placeholder is now left blank for a flagged link too.
// A network with no `unnumbered` field (every pre-existing numbered diagram, in any of the 3 layouts)
// must keep rendering its id label and its "..." placeholder exactly as before this fix - proven
// directly below for each layout, not just assumed.
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var fs = require('fs');
var path = require('path');
var vm = require('vm');

var ROOT = path.join(__dirname, '..');
function sandbox() {
  var de = { getAttribute: function () { return 'en'; } };
  var body = { classList: { add: function () {}, remove: function () {}, toggle: function () {}, contains: function () { return false; } } };
  var doc = {
    getElementById: function () { return null; }, querySelector: function () { return null; },
    querySelectorAll: function () { return []; }, createElement: function () { return { style: {}, classList: { add: function () {} } }; },
    addEventListener: function () {}, head: { appendChild: function () {} }, body: body, documentElement: de,
    readyState: 'complete', currentScript: null
  };
  var ctx = {
    document: doc, console: { log: function () {}, warn: function () {}, error: function () {} },
    setTimeout: function () { return 0; }, clearTimeout: function () {}, setInterval: function () { return 0; }, clearInterval: function () {},
    requestAnimationFrame: function () { return 0; }, navigator: { userAgent: '' }, location: { search: '', href: '', hash: '' },
    localStorage: { getItem: function () { return null; }, setItem: function () {} }, getComputedStyle: function () { return {}; },
    addEventListener: function () {}
  };
  ctx.window = ctx; ctx.self = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'xray-core.js'), 'utf8'), ctx, { filename: 'xray-core.js' });
  return ctx;
}

// ---- default 2-router linear layout -----------------------------------------

test('linear layout, numbered link (no `unnumbered` field): the link-id label is unchanged - still shown', function () {
  var ctx = sandbox();
  var cfg = {
    nodes: [{ id: 'r2' }, { id: 'r1', target: true }],
    networks: [{ name: 'net-r1r2', subnet: '10.0.0.0/24', members: [{ node: 'r2' }, { node: 'r1' }] }],
    xray: { protocol: 'bgp' }
  };
  var topo = ctx.xrayRenderTopology(cfg);
  assert.ok(topo.indexOf('<div class="topo-link-label">net-r1r2</div>') >= 0, 'numbered link still shows its id label');
  assert.ok(topo.indexOf('<div class="topo-link-subnet" id="topo-subnet-r1r2">...</div>') >= 0, 'the "..." subnet placeholder is unchanged');
});

test('linear layout, unnumbered link (`unnumbered: true`): the label says "(unnumbered)", not the internal id', function () {
  var ctx = sandbox();
  var cfg = {
    nodes: [{ id: 'core1' }, { id: 'r1', target: true }],
    networks: [{ name: 'net-r1core1-eth1', subnet: '', unnumbered: true, members: [{ node: 'core1' }, { node: 'r1' }] }],
    xray: { protocol: 'bgp' }
  };
  var topo = ctx.xrayRenderTopology(cfg);
  assert.ok(topo.indexOf('<div class="topo-link-label">(unnumbered)</div>') >= 0, 'unnumbered link label says "(unnumbered)"');
  assert.ok(topo.indexOf('net-r1core1-eth1</div>') < 0, 'the internal network id is not drawn as link text');
  assert.ok(topo.indexOf('<div class="topo-link-subnet" id="topo-subnet-r1core1-eth1"></div>') >= 0, 'the "..." subnet placeholder is left blank, not "(unnumbered)..."');
  // data-net / the subnet DOM id still use the real (unique) name - unaffected, so the subnet patch and
  // the per-link lookups elsewhere keep working exactly as for a numbered link.
  assert.ok(topo.indexOf('data-net="net-r1core1-eth1"') >= 0, 'the real link name is still on data-net for lookups');
});

test('linear layout, a diagram mixing a numbered and an unnumbered link only relabels the unnumbered one', function () {
  var ctx = sandbox();
  var cfg = {
    nodes: [{ id: 'core1' }, { id: 'r1', target: true }, { id: 'edge2' }],
    networks: [
      { name: 'net-r1core1', subnet: '', unnumbered: true, members: [{ node: 'core1' }, { node: 'r1' }] },
      { name: 'net-r1edge2', subnet: '10.0.0.0/24', members: [{ node: 'r1' }, { node: 'edge2' }] }
    ],
    xray: { protocol: 'bgp' }
  };
  var topo = ctx.xrayRenderTopology(cfg);
  assert.ok(topo.indexOf('<div class="topo-link-label">(unnumbered)</div>') >= 0, 'the unnumbered link says "(unnumbered)"');
  assert.ok(topo.indexOf('<div class="topo-link-label">net-r1edge2</div>') >= 0, 'the numbered link still shows its id');
  assert.ok(topo.indexOf('<div class="topo-link-subnet" id="topo-subnet-r1core1"></div>') >= 0, 'the unnumbered link\'s "..." placeholder is blank');
  assert.ok(topo.indexOf('<div class="topo-link-subnet" id="topo-subnet-r1edge2">...</div>') >= 0, 'the numbered link\'s "..." placeholder is unchanged');
});

// ---- triangle layout (3 routers, no dual apex) ------------------------------

function triangleCfg(unnumberedOn) {
  return {
    topology_type: 'triangle',
    nodes: [{ id: 'r2', target: true }, { id: 'a' }, { id: 'b' }],
    networks: [
      { name: 'net-r2a', members: [{ node: 'r2' }, { node: 'a' }] },
      { name: 'net-r2b', subnet: unnumberedOn ? '' : '10.0.1.0/24', unnumbered: unnumberedOn || undefined, members: [{ node: 'r2' }, { node: 'b' }] },
      { name: 'net-ab', members: [{ node: 'a' }, { node: 'b' }] }
    ],
    xray: { protocol: 'bgp' }
  };
}

test('triangle layout, no network flagged unnumbered: every link-id label renders exactly as before', function () {
  var ctx = sandbox();
  var topo = ctx.xrayRenderTopology(triangleCfg(false));
  assert.ok(topo.indexOf('id="tri-label-tl">net-r2a') >= 0, 'top-left label unchanged');
  assert.ok(topo.indexOf('id="tri-label-tr">net-r2b') >= 0, 'top-right label unchanged');
  assert.ok(topo.indexOf('id="tri-label-bt">net-ab') >= 0, 'bottom label unchanged');
  assert.ok(topo.indexOf('id="topo-subnet-r2b">...</span>') >= 0, 'the "..." subnet placeholder is unchanged');
});

test('triangle layout, one network flagged unnumbered: only that label says "(unnumbered)"', function () {
  var ctx = sandbox();
  var topo = ctx.xrayRenderTopology(triangleCfg(true));
  assert.ok(topo.indexOf('id="tri-label-tl">net-r2a') >= 0, 'the other 2 links are untouched');
  assert.ok(topo.indexOf('id="tri-label-tr">(unnumbered)') >= 0, 'the flagged link says "(unnumbered)"');
  assert.ok(topo.indexOf('id="tri-label-bt">net-ab') >= 0, 'the other 2 links are untouched');
  assert.ok(topo.indexOf('net-r2b<') < 0, 'the internal id is not drawn as link text');
  assert.ok(topo.indexOf('id="topo-subnet-r2b">...</span>') < 0, 'the "..." subnet placeholder does not survive next to "(unnumbered)"');
  assert.ok(topo.indexOf('id="topo-subnet-r2b"></span>') >= 0, 'the subnet DOM id still uses the real name, left blank');
});

// ---- inverted-V layout (dual apex: self with 2 distinct peers) --------------

function invertedVCfg(unnumberedOn) {
  return {
    layout: 'inverted_v',
    nodes: [{ id: 'r2' }, { id: 'r1', target: true }, { id: 'r3' }],
    networks: [
      { name: 'net-r1r2', members: [{ node: 'r1' }, { node: 'r2' }] },
      { name: 'net-r1r3', subnet: unnumberedOn ? '' : '10.0.1.0/24', unnumbered: unnumberedOn || undefined, members: [{ node: 'r1' }, { node: 'r3' }] }
    ],
    xray: { protocol: 'bgp' }
  };
}

test('inverted-V layout, no network flagged unnumbered: both link-id labels render exactly as before', function () {
  var ctx = sandbox();
  var topo = ctx.xrayRenderTopology(invertedVCfg(false));
  assert.ok(topo.indexOf('id="iv-label-tl">net-r1r2') >= 0, 'left label unchanged');
  assert.ok(topo.indexOf('id="iv-label-tr">net-r1r3') >= 0, 'right label unchanged');
  assert.ok(topo.indexOf('id="topo-subnet-r1r3">...</span>') >= 0, 'the "..." subnet placeholder is unchanged');
});

test('inverted-V layout, one network flagged unnumbered: only that label says "(unnumbered)"', function () {
  var ctx = sandbox();
  var topo = ctx.xrayRenderTopology(invertedVCfg(true));
  assert.ok(topo.indexOf('id="iv-label-tl">net-r1r2') >= 0, 'the other link is untouched');
  assert.ok(topo.indexOf('id="iv-label-tr">(unnumbered)') >= 0, 'the flagged link says "(unnumbered)"');
  assert.ok(topo.indexOf('net-r1r3<') < 0, 'the internal id is not drawn as link text');
  assert.ok(topo.indexOf('id="topo-subnet-r1r3">...</span>') < 0, 'the "..." subnet placeholder does not survive next to "(unnumbered)"');
  assert.ok(topo.indexOf('id="topo-subnet-r1r3"></span>') >= 0, 'the subnet DOM id still uses the real name, left blank');
});

// ---- peer-box "..." placeholder (the small interface line drawn inside each OTHER router's own box,
// not the link) ------------------------------------------------------------------------------------
// This placeholder is never patched in for a peer (only the target's own interfaces are known from a
// paste - xrayApplyHierarchy only ever touches the target node's .topo-iface elements), so it reads
// "..." forever for EVERY peer, numbered or not, in every layout, both before and after this feature.
// A peer reached only over an unnumbered link has no address that could ever fill it in. The row
// itself is a padded, backgrounded div (not just the "..." text), so blanking only the text left an
// empty band behind (confirmed via a real screenshot) - the whole row is left out for that peer
// instead. The target's own box, and any peer reached only over numbered links, must go on showing
// the "..." row exactly as before this fix.

test('linear layout: peer box placeholder row is left out only for a peer reached over an unnumbered link', function () {
  var ctx = sandbox();
  var cfg = {
    nodes: [{ id: 'core1' }, { id: 'r1', target: true }, { id: 'edge2' }],
    networks: [
      { name: 'net-r1core1', subnet: '', unnumbered: true, members: [{ node: 'core1' }, { node: 'r1' }] },
      { name: 'net-r1edge2', subnet: '10.0.0.0/24', members: [{ node: 'r1' }, { node: 'edge2' }] }
    ],
    xray: { protocol: 'bgp' }
  };
  var topo = ctx.xrayRenderTopology(cfg);
  var core1Idx = topo.indexOf('id="topo-node-core1">');
  var edge2Idx = topo.indexOf('id="topo-node-edge2">');
  var core1End = topo.indexOf('id="topo-node-', core1Idx + 1);
  assert.ok(core1Idx >= 0 && topo.slice(core1Idx, core1End).indexOf('topo-iface') < 0, 'the unnumbered peer (core1) has no placeholder row at all - no empty band');
  assert.ok(edge2Idx >= 0 && topo.slice(edge2Idx, edge2Idx + 400).indexOf('<div class="topo-iface"><span class="label">...</span>') >= 0, 'the numbered peer (edge2) still shows its "..." row unchanged');
  assert.ok(topo.indexOf('id="r1-box-link"') >= 0, 'the target (r1) is still rendered as a normal (non-readonly) box, unaffected');
});

test('linear layout, no unnumbered network at all: every peer box placeholder is unchanged', function () {
  var ctx = sandbox();
  var cfg = {
    nodes: [{ id: 'r2' }, { id: 'r1', target: true }],
    networks: [{ name: 'net-r1r2', subnet: '10.0.0.0/24', members: [{ node: 'r2' }, { node: 'r1' }] }],
    xray: { protocol: 'bgp' }
  };
  var topo = ctx.xrayRenderTopology(cfg);
  var count = topo.split('<div class="topo-iface"><span class="label">...</span>').length - 1;
  assert.strictEqual(count, 2, 'both boxes (target and peer) still show "..." - byte-identical to before this fix');
});

test('triangle layout: peer box placeholder row is left out only for the peer reached over the unnumbered link', function () {
  var ctx = sandbox();
  var topo = ctx.xrayRenderTopology(triangleCfg(true));
  // triangleCfg(true): r2 is target; a is numbered (net-r2a); b is unnumbered (net-r2b).
  var bIdx = topo.indexOf('id="topo-node-b">');
  var aIdx = topo.indexOf('id="topo-node-a">');
  var bEnd = topo.indexOf('id="topo-node-', bIdx + 1);
  assert.ok(bIdx >= 0 && (bEnd < 0 ? topo.slice(bIdx) : topo.slice(bIdx, bEnd)).indexOf('topo-iface') < 0, 'peer b (unnumbered) has no placeholder row at all - no empty band');
  assert.ok(aIdx >= 0 && topo.slice(aIdx, aIdx + 400).indexOf('<div class="topo-iface"><span class="label">...</span>') >= 0, 'peer a (numbered) still shows its "..." row unchanged');
});

test('triangle layout, no network flagged unnumbered: every peer box placeholder is unchanged', function () {
  var ctx = sandbox();
  var topo = ctx.xrayRenderTopology(triangleCfg(false));
  var count = topo.split('<div class="topo-iface"><span class="label">...</span></div>').length - 1;
  assert.strictEqual(count, 3, 'all 3 boxes still show "..." - byte-identical to before this fix');
});

test('inverted-V layout: peer box placeholder row is left out only for the peer reached over the unnumbered link', function () {
  var ctx = sandbox();
  var topo = ctx.xrayRenderTopology(invertedVCfg(true));
  // invertedVCfg(true): r1 is target; r2 is numbered (net-r1r2); r3 is unnumbered (net-r1r3).
  var r3Idx = topo.indexOf('id="topo-node-r3">');
  var r2Idx = topo.indexOf('id="topo-node-r2">');
  var r3End = topo.indexOf('id="topo-node-', r3Idx + 1);
  assert.ok(r3Idx >= 0 && (r3End < 0 ? topo.slice(r3Idx) : topo.slice(r3Idx, r3End)).indexOf('topo-iface') < 0, 'peer r3 (unnumbered) has no placeholder row at all - no empty band');
  assert.ok(r2Idx >= 0 && topo.slice(r2Idx, r2Idx + 400).indexOf('<div class="topo-iface"><span class="label">...</span>') >= 0, 'peer r2 (numbered) still shows its "..." row unchanged');
});

test('inverted-V layout, no network flagged unnumbered: every peer box placeholder is unchanged', function () {
  var ctx = sandbox();
  var topo = ctx.xrayRenderTopology(invertedVCfg(false));
  var count = topo.split('<div class="topo-iface"><span class="label">...</span></div>').length - 1;
  assert.strictEqual(count, 3, 'all 3 boxes still show "..." - byte-identical to before this fix');
});

// ---- a peer box with NO .topo-iface row at all (unnumbered-only AND no loopback, so the row-omitting
// fix above leaves it with zero interface lines) must not break the other, independent live-update code
// that walks every non-target node's box: xrayUpdateNonTargetLogic (per-box ".xray-logic" text, run on
// every peer on each state apply) and xrayUpdateLinkLines (link-line color, keyed by link id, never by
// node). Both are exercised here against that exact shape, with real elements standing in for the DOM -
// not just rendered-HTML string checks - to prove zero exceptions, not just assume it from reading the
// code (xrayApplyHierarchy's own interface-patch block only ever touches the TARGET's box by id, so a
// peer missing its "..." row was never in its path to begin with - unlike these two, it needed no new
// coverage).

function fakeEl(overrides) {
  var e = { innerHTML: '', style: {}, dataset: {}, classList: { _c: (overrides && overrides._classes) || [], add: function () {}, remove: function () {}, toggle: function () {}, contains: function (c) { return e.classList._c.indexOf(c) >= 0; } } };
  return Object.assign(e, overrides);
}

test('xrayUpdateNonTargetLogic: a peer with no .topo-iface row (unnumbered, no loopback) still updates without throwing', function () {
  var ctx = sandbox();
  // core1: the unnumbered-only, loopback-less peer - no .topo-iface row was rendered for it at all.
  // edge2: an ordinary numbered peer, for contrast (must go on working exactly as before).
  var core1Logic = fakeEl();
  var core1Box = fakeEl({ querySelector: function (sel) { return sel.indexOf('.xray-logic') === 0 ? core1Logic : null; } });
  var core1Node = { id: 'topo-node-core1', querySelector: function (sel) { return sel === '.topo-box' ? core1Box : null; } };
  var edge2Logic = fakeEl();
  var edge2Box = fakeEl({ querySelector: function (sel) { return sel.indexOf('.xray-logic') === 0 ? edge2Logic : null; } });
  var edge2Node = { id: 'topo-node-edge2', querySelector: function (sel) { return sel === '.topo-box' ? edge2Box : null; } };
  ctx.document.querySelectorAll = function (sel) { return sel === '[id^="topo-node-"]' ? [ core1Node, edge2Node ] : []; };
  ctx.window._xrayTopologyData = { nodes: { r1: [ { name: 'eth1', ip: '10.0.0.1/30', up: true } ] } };   // only the target's own interfaces are ever known - see the comment on the render-side fix
  ctx.window._xrayTargetNode = 'topo-node-r1';
  ctx.window._xrayProtocol = 'bgp';
  ctx.window._lastXrayState = { protocol: 'bgp', is_established: true };
  assert.doesNotThrow(function () { ctx.xrayUpdateNonTargetLogic(); }, 'walking a peer with zero .topo-iface rows must not throw');
  assert.ok(core1Logic.innerHTML.indexOf('BGP:') >= 0, 'the no-iface-row peer (core1) still got its .xray-logic text updated - the loop did not just skip it');
  assert.ok(edge2Logic.innerHTML.indexOf('BGP:') >= 0, 'the ordinary peer (edge2) is unaffected');
});

test('xrayUpdateLinkLines: a link to a no-.topo-iface-row peer still updates the link color without throwing', function () {
  var ctx = sandbox();
  var line = fakeEl();
  var linkEl = fakeEl({ querySelector: function (sel) { return sel === '.topo-link-line' ? line : null; } });
  ctx.document.getElementById = function (id) { return id === 'link-r1core1' ? linkEl : null; };
  assert.doesNotThrow(function () {
    ctx.xrayUpdateLinkLines({ eth1: { up: false } }, { 'link-r1core1': [ 'eth1' ] });
  }, 'updating the link line for an unnumbered, no-iface-row peer must not throw');
  assert.ok(line.style.background.indexOf('255,60,60') >= 0, 'the down-link color was actually applied (not silently skipped)');
});
