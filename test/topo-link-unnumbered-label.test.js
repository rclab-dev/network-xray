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
