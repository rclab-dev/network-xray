'use strict';
// The OSPF Routing Engine panel's "LSDB: SYNCHRONIZED / SYNCING" line (xray-core.js
// _xrayOspfLsdbSync, used by _xrayOspfRtSummaryLines). RFC 2328 §10.1: a neighbor only reaches
// Full after Database Exchange finishes, so Full already means that adjacency's LSDB is synced -
// whether this router has learned any OTHER prefixes from it (lsdb_prefixes) is a separate
// question ("nothing more to learn" is not "not synced yet"). With several neighbors, every one of
// them must be either Full or the designed-for steady state (2-Way between two DROthers) for the
// line to say SYNCHRONIZED - one neighbor stuck lower (e.g. ExStart) must not be hidden behind
// another neighbor's Full.
// Confirmed on real FRR (.201, containerlab, 2026-12-27): broadcast and point-to-point both reach
// Full with no learned prefixes at all (only the directly-connected transit network); ExStart stays
// stuck there on an MTU mismatch (RFC 2328 §10.1, see F_前後の一覧.md item 5).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');

function core() {
  const doc = { getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], createElement: () => ({ style: {} }),
    addEventListener() {}, head: { appendChild() {} }, body: { classList: { add() {}, remove() {}, toggle() {}, contains: () => false } },
    documentElement: { getAttribute: () => 'en' } };
  const ctx = { document: doc, console: { log() {}, warn() {}, error() {} }, setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0,
    clearInterval() {}, requestAnimationFrame: () => 0, navigator: { userAgent: '' }, location: { search: '', href: '', hash: '' },
    localStorage: { getItem: () => null, setItem() {} }, getComputedStyle: () => ({}), addEventListener() {} };
  ctx.window = ctx; ctx.self = ctx; ctx.xrayCore = {};
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'xray-core.js'), 'utf8'), ctx, { filename: 'xray-core.js' });
  return ctx;
}
const plain = (t) => String(t).replace(/<[^>]+>/g, '').replace(/^(?:>|・) /, '> ');
function lsdbLine(st) {
  const lines = core().xrayOspfDeepLines(st, {});
  const l = Array.from(lines).filter((x) => /^> LSDB: /.test(plain(x.text)))[0];
  return l && plain(l.text);
}

test('Full, nothing else learned (no lsdb_prefixes, a routing table from elsewhere): SYNCHRONIZED', () => {
  const st = { ospf_neighbor_full: true, routing_table: [{ prefix: '10.0.0.0/24', protocol: 'connected' }], lsdb_prefixes: [] };
  assert.equal(lsdbLine(st), '> LSDB: SYNCHRONIZED');
});

test('ExStart: SYNCING', () => {
  const st = { ospf_neighbor_full: false, ospf_neighbor_state: 'ExStart' };
  assert.equal(lsdbLine(st), '> LSDB: SYNCING');
});

test('a single neighbor resting at 2-Way (DROther-DROther, the designed-for steady state): SYNCHRONIZED, not SYNCING', () => {
  const st = { ospf_neighbors: [{ state: '2-Way', role: 'DROther', router_id: '3.3.3.3' }] };
  assert.equal(lsdbLine(st), '> LSDB: SYNCHRONIZED');
});

test('mixed neighbors (one Full, one stuck in ExStart): SYNCING - not hidden behind the Full one', () => {
  const st = { ospf_neighbors: [{ state: 'Full', role: 'DR', router_id: '1.1.1.1' }, { state: 'ExStart', role: 'DROther', router_id: '4.4.4.4' }] };
  assert.equal(lsdbLine(st), '> LSDB: SYNCING');
});

test('mixed neighbors (Full with the DR, 2-Way with a fellow DROther): SYNCHRONIZED - both are the ok, expected state', () => {
  const st = { ospf_neighbors: [{ state: 'Full', role: 'DR', router_id: '1.1.1.1' }, { state: '2-Way', role: 'DROther', router_id: '5.5.5.5' }] };
  assert.equal(lsdbLine(st), '> LSDB: SYNCHRONIZED');
});

test('no neighbors at all: SYNCING (nothing to be synced with)', () => {
  assert.equal(lsdbLine({ ospf_neighbors: [] }), '> LSDB: SYNCING');
});
