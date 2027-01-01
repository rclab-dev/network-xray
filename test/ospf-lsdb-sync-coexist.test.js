'use strict';
// ospf-lsdb-sync-coexist.test.js — the OSPF+BGP "coexist" Routing Engine panel (xrayBgpDeepLines, reached
// whenever a node has both ospf_configured and bgp_configured - see ui/view.js:101 - not a rare case) had
// its OWN "LSDB: SYNCHRONIZED/SYNCING" line, built from a single scalar (ospf_neighbor_full /
// ospf_neighbor_state) and never updated when _xrayOspfLsdbSync was added for the plain-OSPF panel
// (_xrayOspfRtSummaryLines). Same gap, same fix, reused here (12-27, worker5 review of 16cdee8: every
// demo/test fixture that reaches this panel today has exactly one OSPF neighbor, already Full, so the gap
// never showed a wrong answer in practice - that does not make it dead code, see F_前後の一覧.md note).
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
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
  const ctx = core();
  ctx._scenarioConfig = { xray: { deep_coexist_ospf: true } };   // ui/view.js:101's trigger, reused here
  const lines = ctx.xrayBgpDeepLines(st, {});
  const l = Array.from(lines).filter((x) => /^> LSDB: /.test(plain(x.text)))[0];
  return l && plain(l.text);
}
// a coexist node (OSPF + BGP both configured), OSPF Running, one or more ospf_neighbors - the shape every
// real fixture (frr-bgp-remote-as, frr-recursive-b06) actually has.
function coexistState(neighbors) {
  return { ospf_configured: true, bgp_configured: true, ospf_active_on_interface: true, ospf_neighbors: neighbors,
    ospf_neighbor_state: neighbors[0] ? (neighbors[0].full ? 'Full' : neighbors[0].state) : 'None',
    ospf_neighbor_full: !!(neighbors[0] && neighbors[0].full), interfaces: {} };
}

test('the real-fixture shape (one neighbor, already Full) is unchanged: SYNCHRONIZED', () => {
  const st = coexistState([{ router_id: '3.3.3.3', state: 'Full', role: 'DR', full: true }]);
  assert.equal(lsdbLine(st), '> LSDB: SYNCHRONIZED');
});

test('a lone 2-Way DROther neighbor (never seen in a fixture yet, but reachable): SYNCHRONIZED, not SYNCING', () => {
  const st = coexistState([{ router_id: '5.5.5.5', state: '2-Way', role: 'DROther', full: false }]);
  assert.equal(lsdbLine(st), '> LSDB: SYNCHRONIZED');
});

test('two neighbors, one Full one stuck in ExStart: SYNCING - not hidden behind the Full one', () => {
  const st = coexistState([
    { router_id: '1.1.1.1', state: 'Full', role: 'DR', full: true },
    { router_id: '4.4.4.4', state: 'ExStart', role: 'DROther', full: false }
  ]);
  assert.equal(lsdbLine(st), '> LSDB: SYNCING');
});

test('ExStart with a BGP session also configured: SYNCING, not SYNCHRONIZED', () => {
  const st = coexistState([{ router_id: '4.4.4.4', state: 'ExStart', role: 'DROther', full: false }]);
  assert.equal(lsdbLine(st), '> LSDB: SYNCING');
});
