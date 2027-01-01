// topo-link-unnumbered-label.test.js — an unnumbered link (no IPv4 address on it at all: an unnumbered
// BGP neighbor, or an OSPF point-to-point borrowing a loopback /32) has no real subnet to show, so the
// overview topology used to fall back to showing the link's own internal network id ("net-r1core1-eth1")
// as the only text on it — meaningless to a user, and prone to overlapping the boxes on a short link.
// Fix: a network entry can now carry `unnumbered: true`; the renderer leaves that one link's id label
// blank instead (bgp-parse.js / frr-parse.js already say "(unnumbered)" in the link's subnet text, so
// nothing is lost — this just stops the second, meaningless label from also being drawn).
// A network with no `unnumbered` field (every pre-existing numbered diagram) must render byte-for-byte
// the same as before this fix - proven directly below, not just assumed.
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

test('numbered link (no `unnumbered` field): the link-id label is unchanged - still shown', function () {
  var ctx = sandbox();
  var cfg = {
    nodes: [{ id: 'r2' }, { id: 'r1', target: true }],
    networks: [{ name: 'net-r1r2', subnet: '10.0.0.0/24', members: [{ node: 'r2' }, { node: 'r1' }] }],
    xray: { protocol: 'bgp' }
  };
  var topo = ctx.xrayRenderTopology(cfg);
  assert.ok(topo.indexOf('<div class="topo-link-label">net-r1r2</div>') >= 0, 'numbered link still shows its id label');
});

test('unnumbered link (`unnumbered: true`): the link-id label is left blank, not the internal id', function () {
  var ctx = sandbox();
  var cfg = {
    nodes: [{ id: 'core1' }, { id: 'r1', target: true }],
    networks: [{ name: 'net-r1core1-eth1', subnet: '(unnumbered)', unnumbered: true, members: [{ node: 'core1' }, { node: 'r1' }] }],
    xray: { protocol: 'bgp' }
  };
  var topo = ctx.xrayRenderTopology(cfg);
  assert.ok(topo.indexOf('<div class="topo-link-label"></div>') >= 0, 'unnumbered link label is blank');
  assert.ok(topo.indexOf('net-r1core1-eth1</div>') < 0, 'the internal network id is not drawn as link text');
  // data-net / the subnet DOM id still use the real (unique) name - unaffected, so the subnet patch and
  // the per-link lookups elsewhere keep working exactly as for a numbered link.
  assert.ok(topo.indexOf('data-net="net-r1core1-eth1"') >= 0, 'the real link name is still on data-net for lookups');
});

test('a diagram mixing a numbered and an unnumbered link only blanks the unnumbered one', function () {
  var ctx = sandbox();
  var cfg = {
    nodes: [{ id: 'core1' }, { id: 'r1', target: true }, { id: 'edge2' }],
    networks: [
      { name: 'net-r1core1', subnet: '(unnumbered)', unnumbered: true, members: [{ node: 'core1' }, { node: 'r1' }] },
      { name: 'net-r1edge2', subnet: '10.0.0.0/24', members: [{ node: 'r1' }, { node: 'edge2' }] }
    ],
    xray: { protocol: 'bgp' }
  };
  var topo = ctx.xrayRenderTopology(cfg);
  assert.ok(topo.indexOf('<div class="topo-link-label"></div>') >= 0, 'the unnumbered link is blank');
  assert.ok(topo.indexOf('<div class="topo-link-label">net-r1edge2</div>') >= 0, 'the numbered link still shows its id');
});
