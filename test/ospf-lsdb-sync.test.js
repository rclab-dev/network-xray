'use strict';
// The OSPF Routing Engine panel's "LSDB: SYNCHRONIZED / SYNCING / ? / —" line (xray-core.js
// _xrayOspfLsdbSync, used by _xrayOspfRtSummaryLines). RFC 2328 §10.1: a neighbor only reaches
// Full after Database Exchange finishes, so Full already means that adjacency's LSDB is synced -
// whether this router has learned any OTHER prefixes from it (lsdb_prefixes) is a separate
// question ("nothing more to learn" is not "not synced yet"). With several neighbors, every one of
// them must be either Full or the designed-for steady state (2-Way between two DROthers) for the
// line to say SYNCHRONIZED - one neighbor stuck lower (e.g. ExStart) must not be hidden behind
// another neighbor's Full.
// Confirmed on real FRR (containerlab, 2026-12-27): broadcast and point-to-point both reach Full
// with no learned prefixes at all (only the directly-connected transit network); ExStart stays
// stuck there on an MTU mismatch.
// 12-27 rev2: two more answers, neither a plain yes/no - "—" when there is no neighbor at
// all (synced does not apply, it is not the same as "not yet synced"), and "?" when a 2-Way
// neighbor's role situation cannot confirm the DROther-DROther steady state (either role - the
// peer's, or this router's OWN role on that link, s.ospf_ifaces[iface].role - is missing). The old
// code inferred "peer is DROther so we must be too"; that does not hold (a DR/BDR can also be
// stuck at 2-Way), so a 2-Way neighbor whose own-role is DR/BDR is confirmed NOT synced, not "?".
// Priority with several neighbors: any confirmed-not-synced neighbor wins (SYNCING), else any
// unconfirmed one wins (?), else SYNCHRONIZED.
// 12-27 rev3: a 2-Way neighbor on a link this router KNOWS is point-to-point (ospf_ifaces[iface].
// network_type === 'point-to-point') is always SYNCING, never "?", even with no role data at all:
// point-to-point has no DR/BDR/DROther, so 2-Way there can never be the designed-for steady state,
// and role being unreadable does not change that. A link whose network_type is itself unreported
// still falls back to "?" as before.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const cp = require('node:child_process');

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
// The BGP-primary ("RE coexist") panel's own LSDB line (xrayBgpDeepLines, gated on
// window._scenarioConfig.xray.deep_coexist_ospf) must say the same thing for the same input -
// it was a separate hand-written ternary before this fix, not calling _xrayOspfLsdbSync at all.
function coexistLsdbLine(st) {
  const ctx = core();
  ctx.window._scenarioConfig = { xray: { deep_coexist_ospf: true } };
  const lines = ctx.xrayBgpDeepLines(st, {});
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

test('a single neighbor resting at 2-Way, BOTH roles known and DROther (the designed-for steady state): SYNCHRONIZED, not SYNCING', () => {
  const st = { ospf_neighbors: [{ state: '2-Way', role: 'DROther', iface: 'eth1', router_id: '3.3.3.3' }], ospf_ifaces: { eth1: { role: 'DROther' } } };
  assert.equal(lsdbLine(st), '> LSDB: SYNCHRONIZED');
});

test('mixed neighbors (one Full, one stuck in ExStart): SYNCING - not hidden behind the Full one', () => {
  const st = { ospf_neighbors: [{ state: 'Full', role: 'DR', router_id: '1.1.1.1' }, { state: 'ExStart', role: 'DROther', router_id: '4.4.4.4' }] };
  assert.equal(lsdbLine(st), '> LSDB: SYNCING');
});

test('mixed neighbors (Full with the DR, 2-Way with a fellow DROther, both roles known): SYNCHRONIZED - both are the ok, expected state', () => {
  const st = { ospf_neighbors: [{ state: 'Full', role: 'DR', router_id: '1.1.1.1' }, { state: '2-Way', role: 'DROther', iface: 'eth2', router_id: '5.5.5.5' }], ospf_ifaces: { eth2: { role: 'DROther' } } };
  assert.equal(lsdbLine(st), '> LSDB: SYNCHRONIZED');
});

test('no neighbors at all: — (synced does not apply, this is not "not yet synced")', () => {
  assert.equal(lsdbLine({ ospf_neighbors: [] }), '> LSDB: —');
});

test('a single neighbor at 2-Way, role unknown on both ends: ? (cannot confirm the DROther-DROther steady state)', () => {
  const st = { ospf_neighbors: [{ state: '2-Way', router_id: '3.3.3.3' }] };
  assert.equal(lsdbLine(st), '> LSDB: ?');
});

test('one Full, one 2-Way with unknown role: ? - no neighbor is confirmed stuck, but the 2-Way one cannot be confirmed either', () => {
  const st = { ospf_neighbors: [{ state: 'Full', role: 'DR', router_id: '1.1.1.1' }, { state: '2-Way', router_id: '6.6.6.6' }] };
  assert.equal(lsdbLine(st), '> LSDB: ?');
});

test('one ExStart (confirmed stuck), one 2-Way with unknown role: SYNCING - a confirmed problem outranks an unknown one', () => {
  const st = { ospf_neighbors: [{ state: 'ExStart', role: 'DR', router_id: '7.7.7.7' }, { state: '2-Way', router_id: '6.6.6.6' }] };
  assert.equal(lsdbLine(st), '> LSDB: SYNCING');
});

test('this router is DR on that link, neighbor at 2-Way with role DROther: SYNCING - a DR stuck at 2-Way is not the normal state, even though the peer is a plain DROther', () => {
  const st = { ospf_neighbors: [{ state: '2-Way', role: 'DROther', iface: 'eth3', router_id: '8.8.8.8' }], ospf_ifaces: { eth3: { role: 'DR' } } };
  assert.equal(lsdbLine(st), '> LSDB: SYNCING');
});

test('this router\'s link is point-to-point, a neighbor at 2-Way with no role at all: SYNCING, not ? - P2P has no DR/BDR/DROther, so 2-Way there is never the designed-for steady state', () => {
  const st = { ospf_neighbors: [{ state: '2-Way', role: '', iface: 'eth1', router_id: '9.9.9.9' }], ospf_ifaces: { eth1: { network_type: 'point-to-point', role: 'P2P' } } };
  assert.equal(lsdbLine(st), '> LSDB: SYNCING');
});

test('a 2-Way neighbor with no role, on a link whose network_type is not reported either: ? unchanged (only a KNOWN point-to-point link forces SYNCING)', () => {
  const st = { ospf_neighbors: [{ state: '2-Way', role: '', iface: 'eth1', router_id: '9.9.9.9' }], ospf_ifaces: { eth1: {} } };
  assert.equal(lsdbLine(st), '> LSDB: ?');
});

test('the other (BGP-primary / coexist) panel says the same thing: no neighbors = —, unknown role = ?, confirmed DROther-DROther = SYNCHRONIZED', () => {
  assert.equal(coexistLsdbLine({ ospf_active_on_interface: true, ospf_neighbors: [] }), '> LSDB: —');
  assert.equal(coexistLsdbLine({ ospf_active_on_interface: true, ospf_neighbors: [{ state: '2-Way', router_id: '3.3.3.3' }] }), '> LSDB: ?');
  assert.equal(coexistLsdbLine({ ospf_active_on_interface: true, ospf_neighbors: [{ state: '2-Way', role: 'DROther', iface: 'eth1', router_id: '3.3.3.3' }], ospf_ifaces: { eth1: { role: 'DROther' } } }), '> LSDB: SYNCHRONIZED');
});

test('the coexist panel\'s scalar (role-less) form is unchanged: Full = SYNCHRONIZED, active-but-not-full = SYNCING, OSPF not active = —', () => {
  assert.equal(coexistLsdbLine({ ospf_active_on_interface: true, ospf_neighbor_full: true }), '> LSDB: SYNCHRONIZED');
  assert.equal(coexistLsdbLine({ ospf_active_on_interface: true, neighbor_state: 'Init' }), '> LSDB: SYNCING');
  assert.equal(coexistLsdbLine({ ospf_if_count: 1, ospf_active_on_interface: false, neighbor_state: 'Down' }), '> LSDB: —');
});

// ---- real FRR captures (test/fixtures/frr-ospf-lan4, see its README) - not synthetic -----------------------------
const LAN4 = path.join(ROOT, 'test', 'fixtures', 'frr-ospf-lan4');
function frrLan4(node, early) {
  const dir = early ? path.join(LAN4, 'early', node) : path.join(LAN4, node);
  const r = cp.spawnSync(process.execPath, [path.join(ROOT, 'clab-collect.js'), '--fixtures', dir, '--node', node,
    '--adj', 'eth1:r2,eth1:r3,eth1:r4', '--proto', 'ospf'], { cwd: ROOT, encoding: 'utf8', timeout: 60000 });
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(r.stdout);
}

test('real FRR 8.4 capture: r1 and r4 are both DROther and rest at 2-Way with each other -> SYNCHRONIZED', () => {
  assert.equal(frrLan4('r1').ospf_ifaces.eth1.role, 'DROTHER');
  assert.equal(lsdbLine(frrLan4('r1')), '> LSDB: SYNCHRONIZED');
  assert.equal(frrLan4('r4').ospf_ifaces.eth1.role, 'DROTHER');
  assert.equal(lsdbLine(frrLan4('r4')), '> LSDB: SYNCHRONIZED');
});

test('real FRR 8.4 capture: r2 (DR) and r3 (BDR) still have an unfinished ExStart adjacency with each other -> SYNCING, not hidden behind their other Full ones', () => {
  assert.equal(lsdbLine(frrLan4('r2')), '> LSDB: SYNCING');
  assert.equal(lsdbLine(frrLan4('r3')), '> LSDB: SYNCING');
});

test('real FRR 8.4 capture ~3s after deploy, before any Hello was exchanged: both r1 and r2 read — (never SYNCHRONIZED), even though r2\'s own role was genuinely "Waiting" (DR election not decided yet)', () => {
  const r1 = frrLan4('r1', true), r2 = frrLan4('r2', true);
  assert.deepEqual(r1.ospf_neighbors, []);
  assert.equal(lsdbLine(r1), '> LSDB: —');
  assert.deepEqual(r2.ospf_neighbors, []);
  assert.equal(r2.ospf_ifaces.eth1.role, 'WAITING');
  assert.equal(lsdbLine(r2), '> LSDB: —');
});

test('own role "Waiting" (the real string r2 reported above) with a 2-Way/DROther neighbor (the real shape r1/r4 reported above), combined: SYNCING, never SYNCHRONIZED or ? - a known-but-non-DROther own role is resolved, not unconfirmed', () => {
  const st = { ospf_neighbors: [{ state: '2-Way', role: 'DROther', iface: 'eth1', router_id: '9.9.9.9' }], ospf_ifaces: { eth1: { role: 'WAITING', network_type: 'broadcast' } } };
  assert.equal(lsdbLine(st), '> LSDB: SYNCING');
});
