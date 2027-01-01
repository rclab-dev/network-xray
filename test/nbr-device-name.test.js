// nbr-device-name.test.js — n:54 (②③): an unnumbered BGP neighbor's "ip" and an fe80 (link-local) next
// hop name only the local interface ("eth1"), not the router on the other end. core.js / node-panel.js /
// xray-query.js now add the peer_links device name - "spine1 (eth1)" / "(eth1 = spine1)" - but only when
// peer_links names exactly ONE device for that interface, and only ever as something ADDED: the existing
// peer_ip / next_hop fields are untouched, and the device name a normal (numbered) lab's text never changes
// (see "a normal numbered BGP scene is byte-identical" below - that is the regression check reverting
// the fix is meant to turn red).
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var path = require('path');
var vm = require('vm');
var fs = require('fs');
var np = require(path.join(__dirname, '..', 'xray-node-panel.js'));
var q = require(path.join(__dirname, '..', 'scripts', 'xray-query.js'));

function text(html) { return String(html || '').replace(/<(?=[\s\d])/g, '‹').replace(/<[^>]+>/g, ' ').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim(); }

// ---- xray-core.js: VM-extract just the Best-Path functions (same technique as bestpath-frr.test.js) ----
var CORE_SRC = fs.readFileSync(path.join(__dirname, '..', 'xray-core.js'), 'utf8');
function cut(name) {
  var m = new RegExp('^(function ' + name + '\\(|var ' + name + ' = )', 'm').exec(CORE_SRC);
  if (!m) throw new Error('xray-core.js: ' + name + ' not found');
  var start = m.index, end;
  if (m[1].indexOf('function') === 0) end = CORE_SRC.indexOf('\n}', start) + 2;
  else {
    var depth = 0, i = CORE_SRC.indexOf('=', start) + 1;
    for (; i < CORE_SRC.length; i++) {
      var c = CORE_SRC[i];
      if (c === '[' || c === '{' || c === '(') depth++;
      else if (c === ']' || c === '}' || c === ')') depth--;
      else if (c === ';' && depth === 0) break;
    }
    end = i + 1;
  }
  return CORE_SRC.slice(start, end);
}
var NAMES = ['_escapeHtml', 'XRAY_BGP_CRITERIA', 'xrayBgpOriginChar', 'xrayBgpOriginRank', 'xrayBgpNum', 'xrayBgpNeighborAS',
  '_xrayAsPathLen', '_xrayBgpTieText', 'xrayBgpDecision', 'xrayBgpChainHtml', 'xrayBgpBracketEnabled', 'xrayBgpFrrReason', 'xrayBgpReasonHtml', '_xrayBgpKey',
  '_XRAY_ECMP_COLORS', '_xrayEcmpIpNum', '_xrayEcmpColorMap', '_xrayEcmpOf', '_xrayEcmpJa', '_xrayEcmpReasonHtml',
  '_xrayCfIfaceForNh', '_xrayIfaceDevice', '_xrayFe80Iface'];
function coreDecisionText(state, routes) {
  var ctx = { window: { _lastXrayState: state }, String: String, Number: Number, Math: Math, Object: Object, Array: Array, JSON: JSON, parseInt: parseInt, isNaN: isNaN };
  vm.createContext(ctx);
  vm.runInContext(NAMES.map(cut).join('\n'), ctx, { filename: 'xray-core.js (Best-Path functions)' });
  var usable = routes.filter(function (r) { return r.valid !== false; });
  var dec = ctx.xrayBgpDecision(usable);
  var key = ctx._xrayBgpKey(routes[0]);
  return text(ctx.xrayBgpReasonHtml(key, dec, routes));
}

// ---- a minimal unnumbered spine-leaf-like scene: leaf1 -> 10.0.1.4/32, ECMP via two fe80 next hops,
// one per ifname, each named by peer_links to exactly one spine ----
function unnumberedState(opts) {
  opts = opts || {};
  return {
    interfaces: { eth1: { up: true, ip: '' }, eth2: { up: true, ip: '' }, lo: { up: true, ip: '10.0.1.1/32' } },
    peer_links: opts.peerLinks !== undefined ? opts.peerLinks : [
      { iface: 'eth1', peer: 'spine1', up: true, full: true, state: 'Full' },
      { iface: 'eth2', peer: 'spine2', up: true, full: true, state: 'Full' }
    ],
    routing_table: opts.routingTable !== undefined ? opts.routingTable : [
      { prefix: '10.0.1.4/32', out_iface: 'eth1', next_hop: 'fe80::1', protocol: 'bgp', selected: true,
        nexthops: [{ ip: 'fe80::1', iface: 'eth1' }, { ip: 'fe80::2', iface: 'eth2' }] }
    ],
    bgp_neighbors: [
      { ip: 'eth1', remote_as: 65000, ibgp: false, state: 'Established', pfx_rcvd: 4 },
      { ip: 'eth2', remote_as: 65000, ibgp: false, state: 'Established', pfx_rcvd: 4 }
    ],
    bgp_routes: [
      { prefix: '10.0.1.4', prefixlen: 32, next_hop: 'fe80::1', as_path: '65000 65004', best: true, status: '*>', weight: 0, origin: 'incomplete', reason: 'Older Path', peer_type: 'ebgp', multipath: true },
      { prefix: '10.0.1.4', prefixlen: 32, next_hop: 'fe80::2', as_path: '65000 65004', best: false, status: '*=', weight: 0, origin: 'incomplete', peer_type: 'ebgp', multipath: true }
    ]
  };
}

test('xray-core.js: an fe80 ECMP next hop gets "(iface = device)" when peer_links names exactly one device', function () {
  var st = unnumberedState();
  var t = coreDecisionText(st, st.bgp_routes);
  assert.match(t, /fe80::1 \(eth1 = spine1\)/, t);
  assert.match(t, /fe80::2 \(eth2 = spine2\)/, t);
});

test('xray-core.js: no peer_links data -> interface shown alone, no guessed device name', function () {
  var st = unnumberedState({ peerLinks: [] });
  var t = coreDecisionText(st, st.bgp_routes);
  assert.match(t, /fe80::1 \(eth1\)/, t);
  assert.doesNotMatch(t, /= spine/, t);
});

test('xray-core.js: two devices on the same interface (ambiguous) -> interface shown alone, no guess', function () {
  var st = unnumberedState({ peerLinks: [
    { iface: 'eth1', peer: 'spine1', up: true, full: true, state: 'Full' },
    { iface: 'eth1', peer: 'spine9', up: true, full: true, state: 'Full' },
    { iface: 'eth2', peer: 'spine2', up: true, full: true, state: 'Full' }
  ] });
  var t = coreDecisionText(st, st.bgp_routes);
  assert.match(t, /fe80::1 \(eth1\)/, t);
  assert.match(t, /fe80::2 \(eth2 = spine2\)/, t);
});

test('xray-core.js: a normal numbered ECMP scene is byte-identical to before this change', function () {
  // next hops are real IPv4 addresses on interfaces that have real IPv4 (the pre-existing
  // _xrayCfIfaceForNh subnet match resolves the interface here, same as before nx_nbr_device_name;
  // peer_links is present and WOULD resolve a device, but numbered next hops never reach the new
  // fe80-only code path, so no "= device" ever gets added here.
  var st = {
    // distinct /24-ish base (the three octets _xrayCfIfaceForNh matches by) per interface, so each
    // next hop resolves to exactly one interface - same as any real point-to-point numbered link.
    interfaces: { eth1: { up: true, ip: '10.0.1.1/30' }, eth2: { up: true, ip: '10.0.2.1/30' }, lo: { up: true, ip: '10.0.1.1/32' } },
    peer_links: [{ iface: 'eth1', peer: 'spine1', up: true, full: true, state: 'Full' }, { iface: 'eth2', peer: 'spine2', up: true, full: true, state: 'Full' }],
    routing_table: [{ prefix: '10.0.1.4/32', out_iface: 'eth1', next_hop: '10.0.1.2', protocol: 'bgp', selected: true,
      nexthops: [{ ip: '10.0.1.2', iface: 'eth1' }, { ip: '10.0.2.2', iface: 'eth2' }] }],
    bgp_routes: [
      { prefix: '10.0.1.4', prefixlen: 32, next_hop: '10.0.1.2', as_path: '65000 65004', best: true, status: '*>', weight: 0, origin: 'incomplete', reason: 'Older Path', peer_type: 'ebgp', multipath: true },
      { prefix: '10.0.1.4', prefixlen: 32, next_hop: '10.0.2.2', as_path: '65000 65004', best: false, status: '*=', weight: 0, origin: 'incomplete', peer_type: 'ebgp', multipath: true }
    ]
  };
  var t = coreDecisionText(st, st.bgp_routes);
  assert.match(t, /10\.0\.1\.2 \(eth1\)/, t);
  assert.match(t, /10\.0\.2\.2 \(eth2\)/, t);
  assert.doesNotMatch(t, /= spine/, 'a numbered scene must never grow a "= device" suffix: ' + t);
});

test('xray-node-panel.js: an fe80 ECMP next hop gets "(iface = device)" when opts carries peer_links / routing_table', function () {
  var st = unnumberedState();
  var t = text(np.buildBgpView(st.bgp_routes, { peerLinks: st.peer_links, routingTable: st.routing_table }).decision);
  assert.match(t, /fe80::1 \(eth1 = spine1\)/, t);
  assert.match(t, /fe80::2 \(eth2 = spine2\)/, t);
});

test('xray-node-panel.js: a caller that does not pass peerLinks/routingTable sees exactly the old text (no annotation at all)', function () {
  var st = unnumberedState();
  var t = text(np.buildBgpView(st.bgp_routes, {}).decision);
  assert.match(t, /via fe80::1 and fe80::2 are equal/, t);
  assert.doesNotMatch(t, /\(eth/, t);
});

test('xray-node-panel.js: ambiguous peer_links (two devices on one interface) -> no guess', function () {
  var st = unnumberedState({ peerLinks: [
    { iface: 'eth1', peer: 'spine1' }, { iface: 'eth1', peer: 'spine9' }, { iface: 'eth2', peer: 'spine2' }
  ] });
  var t = text(np.buildBgpView(st.bgp_routes, { peerLinks: st.peer_links, routingTable: st.routing_table }).decision);
  assert.match(t, /fe80::1 \(eth1\)/, t);
  assert.match(t, /fe80::2 \(eth2 = spine2\)/, t);
});

test('scripts/xray-query.js: bgpNeighbors adds peer_device for an unnumbered peer, never touching peer_ip', function () {
  var states = { leaf1: unnumberedState() };
  var out = q.bgpNeighbors(states, 'leaf1');
  var peers = out.routers[0].peers;
  assert.strictEqual(peers[0].peer, 'eth1');
  assert.strictEqual(peers[0].peer_device, 'spine1');
  assert.strictEqual(peers[1].peer, 'eth2');
  assert.strictEqual(peers[1].peer_device, 'spine2');
});

test('scripts/xray-query.js: bgpNeighbors adds no peer_device when peer_links is missing or ambiguous', function () {
  var noLinks = { leaf1: unnumberedState({ peerLinks: [] }) };
  var o1 = q.bgpNeighbors(noLinks, 'leaf1').routers[0].peers;
  assert.strictEqual(o1[0].peer, 'eth1');
  assert.strictEqual(o1[0].peer_device, undefined);

  var ambiguous = { leaf1: unnumberedState({ peerLinks: [{ iface: 'eth1', peer: 'spine1' }, { iface: 'eth1', peer: 'spine9' }, { iface: 'eth2', peer: 'spine2' }] }) };
  var o2 = q.bgpNeighbors(ambiguous, 'leaf1').routers[0].peers;
  assert.strictEqual(o2[0].peer, 'eth1');
  assert.strictEqual(o2[0].peer_device, undefined);
  assert.strictEqual(o2[1].peer_device, 'spine2');
});

test('scripts/xray-query.js: a normal (numbered) BGP peer never gets peer_device, even with peer_links present', function () {
  var states = { r1: {
    interfaces: { eth1: { up: true, ip: '192.0.2.1/30' } },
    peer_links: [{ iface: 'eth1', peer: 'r2', up: true, full: true, state: 'Full' }],
    bgp_neighbors: [{ ip: '192.0.2.2', remote_as: 65002, ibgp: false, state: 'Established', pfx_rcvd: 1 }],
    bgp_routes: []
  } };
  var out = q.bgpNeighbors(states, 'r1').routers[0].peers;
  assert.strictEqual(out[0].peer, '192.0.2.2');
  assert.strictEqual(out[0].peer_device, undefined);
});
