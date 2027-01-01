// bgp-table-gate.test.js — a gate, not a unifier: xray-core.js (_xrayBgpTableData), xray-api.js
// (_bgpTableData) and xray-node-panel.js (_bgpTableData) each compute the BGP best-path table's
// content; none is unified with another (see the comment above each of the three) - they may
// legitimately keep disagreeing. This file runs the same scenes through all three and watches two
// things:
//   1. that the public function each caller actually uses (xrayBuildBgpView / _bgpBuildView /
//      bgpView) still builds its HTML from that same data function - not from some other, newly
//      inlined computation that the data function no longer describes;
//   2. where the three disagree with each other, that the disagreement is one already on record in
//      test/fixtures/bgp-table-known-diffs.js, not a new one, and that none of the recorded ones has
//      quietly stopped happening (that would mean something changed and the list is now stale).
// Differences between the three exist today; this file does not try to remove them. CI is not red
// for the rows in bgp-table-known-diffs.js as they stand - it goes red only for a change in the set.
//
// Compared columns, per destination: the decided-or-not verdict and its criterion (covers the named
// reason too - core, api and node-panel share one criterion table of key/label pairs, e.g.
// weight/"Weight", so the verdict's criterion key already is the reason), ECMP, whether the Metric
// column is shown at all, and per route: best-or-not (read from the row's CSS class, not the St
// text - more robust against purely cosmetic St differences), Weight, Path, LocPrf and Next-Hop.
//
// The scenes: 18 real `show ip bgp json` fixtures (test/fixtures/bestpath-frr/), 22 real FRR
// captures (two FRR versions x 11 steps, test/fixtures/bestpath-frr-real/), and synthetic scenes
// built for cases the real captures do not cover (test/fixtures/bgp-table-synthetic/, kept apart
// from and named differently to the real captures).
//
// The browser files are run in a vm context with a stub DOM; nothing here is loaded from a network,
// and nothing in xray-core.js / xray-api.js / xray-node-panel.js is changed by this file.
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var fs = require('fs');
var path = require('path');
var vm = require('vm');
var clab = require('../clab-collect.js');
var KNOWN = require('./fixtures/bgp-table-known-diffs.js');

var ROOT = path.join(__dirname, '..');

// ---- a bare, Proxy-based stub for anything DOM-shaped a browser file might touch in passing ----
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

// ---- xray-core.js: run the whole file in a vm context with a minimal DOM stub, so both the data
// function and the public view function (which needs document.*) are reachable. ----
var CORE_SRC = fs.readFileSync(path.join(ROOT, 'xray-core.js'), 'utf8');
function coreCtx() {
  var de = stub(); de.getAttribute = function () { return 'en'; };
  var body = stub(); body.classList = { add: function () {}, remove: function () {}, toggle: function () {}, contains: function () { return false; } };
  var doc = { getElementById: function () { return null; }, querySelector: function () { return null; }, querySelectorAll: function () { return []; },
    createElement: function () { return stub(); }, addEventListener: function () {}, head: stub(), body: body, documentElement: de, readyState: 'complete', currentScript: null };
  var ctx = { document: doc, console: console, setTimeout: function () { return 0; }, clearTimeout: function () {}, setInterval: function () { return 0; },
    clearInterval: function () {}, requestAnimationFrame: function () { return 0; }, navigator: { userAgent: '' }, location: { search: '', href: '', hash: '' },
    localStorage: { getItem: function () { return null; }, setItem: function () {} }, getComputedStyle: function () { return {}; }, addEventListener: function () {} };
  ctx.window = ctx; ctx.self = ctx; ctx.LIVE_STATES = null;
  vm.createContext(ctx);
  vm.runInContext(CORE_SRC, ctx, { filename: 'xray-core.js (gate)' });
  return ctx;
}

// ---- xray-api.js: slice from _BGP_CRIT through the end of _bgpBuildView (covers _bgpTableData too,
// since it sits right before it). _xrayAsPathLen and _xrayEcmpOf are passed in from a core context, as
// api.js finds them on `window` in the browser (core.js and api.js share one page there). ----
var API_SRC = fs.readFileSync(path.join(ROOT, 'xray-api.js'), 'utf8');
function apiFnEnd(start) {
  var m = /\n  function [A-Za-z_]/.exec(API_SRC.slice(start + 1));
  if (!m) throw new Error('xray-api.js: no function after ' + start);
  return start + 1 + m.index + 1;
}
function apiCtx(coreForDeps) {
  var start = API_SRC.indexOf('  var _BGP_CRIT = [');
  var a0 = API_SRC.indexOf('  function _bgpBuildView(');
  if (start < 0 || a0 < 0) throw new Error('xray-api.js: _BGP_CRIT / _bgpBuildView not found');
  var end = apiFnEnd(a0);
  var ctx = { String: String, Math: Math, Object: Object, Array: Array, JSON: JSON, parseInt: parseInt, isNaN: isNaN,
    window: {}, document: { getElementById: function () { return null; }, createElement: function () { return stub(); }, head: stub(),
      documentElement: { classList: { contains: function () { return false; } }, getAttribute: function () { return 'en'; } } },
    _xrayAsPathLen: coreForDeps._xrayAsPathLen, _xrayEcmpOf: coreForDeps._xrayEcmpOf, _xrayEcmpCss: function () {},
    _xrayEcmpRgba: function () { return ''; }, _xrayEcmpLegendHtml: function () { return ''; }, _xrayEcmpReasonHtml: function () { return ''; } };
  var prelude = 'var _apiBase = "", _pollTimer = null, _bgpSrc = null, _lastState = null, _lastConfig = null, _bgpSelPrefix = null, _bgpSelTgt = null;\n';
  vm.createContext(ctx);
  vm.runInContext(prelude + API_SRC.slice(start, end) + '\nthis._bgpTableData = _bgpTableData;\nthis._bgpBuildView = _bgpBuildView;', ctx, { filename: 'xray-api.js (gate)' });
  return ctx;
}

// ---- xray-node-panel.js: _bgpTableData is closure-private (not on the exported api object). Test-only:
// the in-memory source string gets one extra key in that object literal so this gate test can reach it;
// the file on disk is never touched. ----
var NP_SRC_RAW = fs.readFileSync(path.join(ROOT, 'xray-node-panel.js'), 'utf8');
var NP_MARK = '  var api = { render: render, buildBgpView: bgpView, toHtml: toHtml, cssText: cssText };';
if (NP_SRC_RAW.indexOf(NP_MARK) < 0) throw new Error('xray-node-panel.js: api object literal not found (file changed? update NP_MARK)');
var NP_SRC = NP_SRC_RAW.replace(NP_MARK, '  var api = { render: render, buildBgpView: bgpView, toHtml: toHtml, cssText: cssText, _bgpTableData: _bgpTableData };');
function panelModule() {
  var w = {};
  vm.runInNewContext(NP_SRC, { window: w, document: { getElementById: function () { return {}; }, head: { appendChild: function () {} } } }, { filename: 'xray-node-panel.js (gate)' });
  return w.XrayNodePanel;
}

// ---- scenes ----
var BESTPATH_FRR_18 = ['as-path', 'as-path-confed', 'as-path-set', 'ebgp-over-ibgp', 'igp-metric', 'local-pref', 'local-route',
  'med', 'med-diff-as', 'med-missing', 'med-three-paths', 'multipath', 'neighbor-ip', 'older-path', 'origin',
  'reason-in-bestpath-object', 'router-id', 'weight'];
var REAL_FRR_VERSIONS = ['frr-8.4', 'frr-10.7'];
var REAL_FRR_STEPS = ['base', 'weight', 'local-pref', 'local-route', 'as-path', 'origin', 'med', 'peer-type', 'router-id', 'multipath', 'neighbor-ip'];
var SYNTH_DIR = path.join(ROOT, 'test', 'fixtures', 'bgp-table-synthetic');
var SYNTHETIC_NAMES = fs.readdirSync(SYNTH_DIR).filter(function (f) { return /\.json$/.test(f); }).map(function (f) { return f.slice(0, -5); });

function loadScenes() {
  var scenes = {};
  BESTPATH_FRR_18.forEach(function (name) {
    scenes['bestpath-frr/' + name] = JSON.parse(fs.readFileSync(path.join(ROOT, 'test', 'fixtures', 'bestpath-frr', name + '.json'), 'utf8'));
  });
  REAL_FRR_VERSIONS.forEach(function (v) {
    REAL_FRR_STEPS.forEach(function (s) {
      scenes['bestpath-frr-real/' + v + '/' + s] = JSON.parse(fs.readFileSync(path.join(ROOT, 'test', 'fixtures', 'bestpath-frr-real', v, s + '.json'), 'utf8'));
    });
  });
  SYNTHETIC_NAMES.forEach(function (name) {
    scenes[name] = JSON.parse(fs.readFileSync(path.join(SYNTH_DIR, name + '.json'), 'utf8'));
  });
  return scenes;
}

// ---- rendered-HTML row parsing (generic across the three markups) ----
function tbodyOf(html) { var a = html.indexOf('<tbody>'), b = html.indexOf('</tbody>'); return html.slice(a + 7, b); }
function trBlocks(tbody) {
  var out = [], re = /<tr([^>]*)>([\s\S]*?)<\/tr>/g, m;
  while ((m = re.exec(tbody))) out.push({ attrs: m[1], inner: m[2] });
  return out;
}
function tdCells(inner) {
  var out = [], re = /<td([^>]*)>([\s\S]*?)<\/td>/g, m;
  while ((m = re.exec(inner))) out.push(m[2].replace(/<[^>]+>/g, '').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&').trim());
  return out;
}
function hasClass(attrs, cls) { var m = /class="([^"]*)"/.exec(attrs || ''); return !!(m && m[1].split(/\s+/).indexOf(cls) !== -1); }

// one row per route, in document order, skipping rows that are not routes (api's inline decision row)
function parseRows(html, opts) {
  var rows = [];
  trBlocks(tbodyOf(html)).forEach(function (tr) {
    if (opts.skipClass && hasClass(tr.attrs, opts.skipClass)) return;
    var cells = tdCells(tr.inner);
    if (cells.length < 3) return;
    var hasMetric = opts.metricAlways || cells.length === opts.cellsWithMetric;
    var lp = hasMetric ? 4 : 3, wt = hasMetric ? 5 : 4, pa = hasMetric ? 6 : 5;
    rows.push({ isBest: hasClass(tr.attrs, opts.bestClass), nexthop: cells[2], locprf: cells[lp], weight: cells[wt], path: cells[pa] });
  });
  return rows;
}

// ---- normalize each location's data() to {dest: {noMet, dec, ecmp, rows:[{isBest, weightDisp, pathDisp, locprfShown, nexthop}]}} ----
// node-panel keys its groups "vrf|label"; core/api group by prefix only (not by VRF at all - see the
// known "row-count" / VRF entries in bgp-table-known-diffs.js), so a node-panel key is looked up on the
// core/api side by its prefix alone.
function prefixOnly(label) { return String(label || '').replace(/^[^|]*\|/, ''); }
function decFacts(dec) {
  if (!dec) return null;
  return { kind: dec.kind, col: dec.kind === 'decided' ? dec.col : null,
    criterion: dec.criterion ? dec.criterion.key : null, bestVal: dec.kind === 'decided' ? dec.bestVal : null, cmpVal: dec.kind === 'decided' ? dec.cmpVal : null };
}
function ecmpPresent(o) { return !!(o && Object.keys(o).length); }
function normCore(data) {
  var out = {};
  data.order.forEach(function (p) {
    var g = data.groups[p];
    out[p] = { noMet: data.noMet, dec: decFacts(g.dec), ecmp: ecmpPresent(g.ecmp),
      rows: g.rows.map(function (r) { return { isBest: r.isBest, weightDisp: String(r.weightDisp), pathDisp: r.pathDisp, locprfShown: r.locprfShown == null ? null : String(r.locprfShown), nexthop: r.route.nexthop || r.route.next_hop || '' }; }) };
  });
  return out;
}
function normApi(data) {
  var out = {};
  data.order.forEach(function (p) {
    var g = data.groups[p];
    out[p] = { noMet: data.noMet, dec: decFacts(g.dec), ecmp: ecmpPresent(g.ec),
      rows: g.rows.map(function (r) { return { isBest: r.isBest, weightDisp: String(r.weightDisp), pathDisp: r.pathDisp, locprfShown: r.locprfShown == null ? null : String(r.locprfShown), nexthop: r.nexthop || '' }; }) };
  });
  return out;
}
function normNp(data) {
  var out = {};
  data.order.forEach(function (k) {
    var g = data.groups[k];
    var dest = g.dest.vrf ? g.dest.key : g.dest.label;   // plain "prefix" when there is no VRF; "vrf|prefix" only when there is one
    out[dest] = { noMet: false /* node-panel's _bgpTableData always carries a Metric column */, dec: decFacts(g.dec), ecmp: ecmpPresent(g.ecmp),
      rows: g.rows.map(function (r) { return { isBest: r.best, weightDisp: String(r.weightDisp), pathDisp: r.pathDisp, locprfShown: r.locprfShown == null ? null : String(r.locprfShown), nexthop: r.nexthop || '' }; }) };
  });
  return out;
}
function eq(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

// run the three locations' data function AND public view function on one scene; return the raw data
// (for cross-location comparison) and the data-vs-rendered-HTML check result for all three
function runScene(cctx, actx, routes) {
  var coreData = normCore(cctx._xrayBgpTableData(JSON.parse(JSON.stringify(routes))));
  var coreRows = parseRows(cctx.xrayBuildBgpView(JSON.parse(JSON.stringify(routes))).table, { bestClass: 'bgp-best', cellsWithMetric: 7 });

  var apiData = normApi(actx._bgpTableData(JSON.parse(JSON.stringify(routes))));
  var apiRows = parseRows(actx._bgpBuildView(JSON.parse(JSON.stringify(routes))).table, { bestClass: 'bgp-best', skipClass: 'de-bgp-accd', cellsWithMetric: 8 });

  var panel = panelModule();
  var npData = normNp(panel._bgpTableData(JSON.parse(JSON.stringify(routes))));
  var npRows = parseRows(panel.buildBgpView(JSON.parse(JSON.stringify(routes)), {}).table, { bestClass: 'xnp-best', metricAlways: true, cellsWithMetric: 7 });

  return { coreData: coreData, apiData: apiData, npData: npData, coreRows: coreRows, apiRows: apiRows, npRows: npRows };
}

function flattenRows(normed) { var out = []; Object.keys(normed).forEach(function (k) { out = out.concat(normed[k].rows); }); return out; }

function htmlDiffsOf(id, dataRows, htmlRows, loc) {
  var diffs = [];
  if (dataRows.length !== htmlRows.length) { diffs.push({ scene: id, loc: loc, item: 'row-count', data: dataRows.length, html: htmlRows.length }); return diffs; }
  for (var i = 0; i < dataRows.length; i++) {
    var d = dataRows[i], h = htmlRows[i];
    if (d.isBest !== h.isBest) diffs.push({ scene: id, loc: loc, item: 'row[' + i + '].isBest', data: d.isBest, html: h.isBest });
    if (d.weightDisp !== h.weight) diffs.push({ scene: id, loc: loc, item: 'row[' + i + '].weight', data: d.weightDisp, html: h.weight });
    if (d.pathDisp !== h.path) diffs.push({ scene: id, loc: loc, item: 'row[' + i + '].path', data: d.pathDisp, html: h.path });
    var dataLp = d.locprfShown == null ? '100' : d.locprfShown;
    if (dataLp !== h.locprf) diffs.push({ scene: id, loc: loc, item: 'row[' + i + '].locprf', data: dataLp, html: h.locprf });
    if (d.nexthop !== h.nexthop) diffs.push({ scene: id, loc: loc, item: 'row[' + i + '].nexthop', data: d.nexthop, html: h.nexthop });
  }
  return diffs;
}

function crossDiffsOf(id, coreData, apiData, npData) {
  var diffs = [];
  var allKeys = {};
  Object.keys(coreData).forEach(function (k) { allKeys[k] = 1; });
  Object.keys(apiData).forEach(function (k) { allKeys[k] = 1; });
  Object.keys(npData).forEach(function (k) { allKeys[prefixOnly(k)] = 1; });
  Object.keys(allKeys).forEach(function (prefixKey) {
    var c = coreData[prefixKey], a = apiData[prefixKey];
    var npKeys = Object.keys(npData).filter(function (k) { return prefixOnly(k) === prefixKey; });
    (npKeys.length ? npKeys : [prefixKey]).forEach(function (dest) {
      var n = npData[dest];
      if (!c || !a || !n) { diffs.push({ scene: id, dest: dest, item: 'dest-presence', core: !!c, api: !!a, node_panel: !!n }); return; }
      if (!eq(c.dec, a.dec) || !eq(a.dec, n.dec)) diffs.push({ scene: id, dest: dest, item: 'decision', core: c.dec, api: a.dec, node_panel: n.dec });
      if (!eq(c.ecmp, a.ecmp) || !eq(a.ecmp, n.ecmp)) diffs.push({ scene: id, dest: dest, item: 'ecmp', core: c.ecmp, api: a.ecmp, node_panel: n.ecmp });
      var metricCore = !c.noMet, metricApi = !a.noMet, metricNp = true;
      if (metricCore !== metricApi || metricApi !== metricNp) diffs.push({ scene: id, dest: dest, item: 'metric-column', core: metricCore, api: metricApi, node_panel: metricNp });
      if (c.rows.length !== a.rows.length || a.rows.length !== n.rows.length) {
        // group sizes disagree (core/api fold every VRF of a prefix into one group; node-panel keeps
        // each VRF separate) - row-by-row position would not compare the same route, so stop at this note
        diffs.push({ scene: id, dest: dest, item: 'row-count', core: c.rows.length, api: a.rows.length, node_panel: n.rows.length });
      } else {
        for (var i = 0; i < c.rows.length; i++) {
          var cr = c.rows[i], ar = a.rows[i], nr = n.rows[i];
          ['isBest', 'weightDisp', 'pathDisp', 'locprfShown', 'nexthop'].forEach(function (field) {
            if (!eq(cr[field], ar[field]) || !eq(ar[field], nr[field])) diffs.push({ scene: id, dest: dest, item: 'row[' + i + '].' + field, core: cr[field], api: ar[field], node_panel: nr[field] });
          });
        }
      }
    });
  });
  return diffs;
}

// run everything exactly once; every test below reads this same result
var SCENES = loadScenes();
var CORE = coreCtx();
var API = apiCtx(CORE);
var ALL_HTML_DIFFS = [], ALL_CROSS_DIFFS = [];
Object.keys(SCENES).sort().forEach(function (id) {
  var st = clab.collectFromJson({ node: 'r1', proto: 'bgp', bgpConfigured: true, bgp: SCENES[id] });
  var r = runScene(CORE, API, st.bgp_routes);
  ALL_HTML_DIFFS = ALL_HTML_DIFFS
    .concat(htmlDiffsOf(id, flattenRows(r.coreData), r.coreRows, 'core'))
    .concat(htmlDiffsOf(id, flattenRows(r.apiData), r.apiRows, 'api'))
    .concat(htmlDiffsOf(id, flattenRows(r.npData), r.npRows, 'node_panel'));
  ALL_CROSS_DIFFS = ALL_CROSS_DIFFS.concat(crossDiffsOf(id, r.coreData, r.apiData, r.npData));
});

function rowKey(r) { return JSON.stringify([r.scene, r.dest, r.item, r.core, r.api, r.node_panel]); }

test('scenes cover 18 real fixtures + 22 real FRR captures + the synthetic scenes', function () {
  assert.strictEqual(SYNTHETIC_NAMES.length, 8, 'one invalid-route pair, all-invalid, bestpath-vs-weight, no-router-id, origin-missing-key, two VRFs, IPv6, two prefixes');
  assert.strictEqual(Object.keys(SCENES).length, BESTPATH_FRR_18.length + REAL_FRR_VERSIONS.length * REAL_FRR_STEPS.length + SYNTHETIC_NAMES.length);
});

test('each public BGP table function (xrayBuildBgpView / _bgpBuildView / bgpView) renders what its own data function computed', function () {
  assert.deepStrictEqual(ALL_HTML_DIFFS, [], 'rendered HTML no longer matches the data function it is built from:\n' + JSON.stringify(ALL_HTML_DIFFS, null, 2));
});

test('every 3-way difference the scenes produce is in the known list', function () {
  var known = new Set(KNOWN.map(rowKey));
  var unknown = ALL_CROSS_DIFFS.filter(function (d) { return !known.has(rowKey(d)); });
  assert.deepStrictEqual(unknown, [], 'new, unlisted difference(s) between core / api / node-panel - add to test/fixtures/bgp-table-known-diffs.js once understood, or fix:\n' + JSON.stringify(unknown, null, 2));
});

test('every known difference still reproduces (none disappeared silently)', function () {
  var found = new Set(ALL_CROSS_DIFFS.map(rowKey));
  var stale = KNOWN.filter(function (k) { return !found.has(rowKey(k)); });
  assert.deepStrictEqual(stale, [], 'known difference(s) the scenes no longer reproduce - something changed; update test/fixtures/bgp-table-known-diffs.js:\n' + JSON.stringify(stale, null, 2));
});

// ---- the gate above compares structure (decided-or-not, criterion, ECMP, ...), not the wording of
// the reason text itself - so a revert of the actual words in nx_bgp_all_invalid / "only usable path"
// (xray-core.js, xray-api.js, xray-node-panel.js) would pass every test above unnoticed. These two
// checks read the rendered reason text directly, so they go red on a wording revert by itself.
// core and api only emit the reason text for the "selected" destination (DeepDive-style accordion),
// so the destination's prefix is set as selected before rendering; node-panel has no such gating.
function reasonTexts(scene, prefix) {
  var st = clab.collectFromJson({ node: 'r1', proto: 'bgp', bgpConfigured: true, bgp: SCENES[scene] });
  CORE.window._xrayBgpSelPrefix = prefix;
  var core = CORE.xrayBuildBgpView(JSON.parse(JSON.stringify(st.bgp_routes))).decision;
  API._bgpSelPrefix = prefix;
  var api = API._bgpBuildView(JSON.parse(JSON.stringify(st.bgp_routes))).table;
  var np = panelModule().buildBgpView(JSON.parse(JSON.stringify(st.bgp_routes)), {}).decision;
  return { core: core, api: api, node_panel: np };
}

test('all-invalid scene: all three locations say "no valid path" (not silence)', function () {
  var r = reasonTexts('synth-all-invalid', '203.0.113.0/24');
  Object.keys(r).forEach(function (loc) { assert.match(r[loc], /no valid path/, loc + ': expected "no valid path"'); });
});

test('valid-and-invalid scene: all three locations say "only usable path" (not "no alternatives")', function () {
  var r = reasonTexts('synth-valid-and-invalid', '203.0.113.0/24');
  Object.keys(r).forEach(function (loc) {
    assert.match(r[loc], /only usable path/, loc + ': expected "only usable path"');
    assert.doesNotMatch(r[loc], /no alternatives/, loc + ': should not say "no alternatives" when an invalid route is also present');
  });
});
