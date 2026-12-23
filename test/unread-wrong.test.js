// unread-wrong.test.js — a router that cannot be read is in wrong (and in only_problems), its BGP sessions still count in
// bgp_total (from the other ends that face it), a session coming up with AS 0 does not print "AS 0", and a neighbour that is not
// Full is in wrong even when the other end of the link is not known (no topology).
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var path = require('path');
var cp = require('child_process');

var ROOT = path.join(__dirname, '..');
var q = require(path.join(ROOT, 'scripts', 'xray-query.js'));

// two leaves and two spines, unnumbered eBGP; spine1 is stopped (the collector could not read it)
function fabric() {
  function leaf(n) {
    return {
      success: true, target_node: n, interfaces: { eth1: { up: true, ip: '' }, eth2: { up: true, ip: '' } },
      peer_links: [{ iface: 'eth1', peer: 'spine1', up: true, peer_ip: 'eth1' }, { iface: 'eth2', peer: 'spine2', up: true, peer_ip: 'eth2' }],
      bgp_neighbors: [
        { ip: 'eth1', iface: 'eth1', remote_as: 65000, ibgp: false, state: 'Established', pfx_rcvd: 2 },
        { ip: 'eth2', iface: 'eth2', remote_as: 65000, ibgp: false, state: 'Established', pfx_rcvd: 2 }
      ]
    };
  }
  return {
    leaf1: leaf('leaf1'), leaf2: leaf('leaf2'),
    spine1: { success: false, target_node: 'spine1', nx_unread: 'stopped', interfaces: {} },
    spine2: {
      success: true, target_node: 'spine2', interfaces: { eth1: { up: true, ip: '' }, eth2: { up: true, ip: '' } },
      peer_links: [{ iface: 'eth1', peer: 'leaf1', up: true, peer_ip: 'eth1' }, { iface: 'eth2', peer: 'leaf2', up: true, peer_ip: 'eth2' }],
      bgp_neighbors: [
        { ip: 'eth1', iface: 'eth1', remote_as: 65001, ibgp: false, state: 'Established' },
        { ip: 'eth2', iface: 'eth2', remote_as: 65002, ibgp: false, state: 'Established' }
      ]
    }
  };
}

test('a stopped router is in wrong, and its sessions count in bgp_total as not Established', function () {
  var s = q.summarize(fabric());
  var w = s.wrong.filter(function (x) { return x.protocol === 'node'; });
  assert.strictEqual(w.length, 1);
  assert.strictEqual(w[0].node, 'spine1');
  assert.strictEqual(w[0].unread, 'stopped');
  assert.match(w[0].text, /^spine1: cannot be read - the container is not running/);
  // 6 sessions are in the lists (leaf1 2, leaf2 2, spine2 2); spine1's 2 are counted from the leaves that face it
  assert.strictEqual(s.counts.bgp_established, 6);
  assert.strictEqual(s.counts.bgp_total, 8);
});

test('a router read again (no nx_unread) adds no line and no count', function () {
  var st = fabric();
  st.spine1 = JSON.parse(JSON.stringify(st.spine2)); st.spine1.target_node = 'spine1';
  var s = q.summarize(st);
  assert.deepStrictEqual(s.wrong, []);
  assert.strictEqual(s.counts.bgp_total, 8);
  assert.strictEqual(s.counts.bgp_established, 8);
});

test('a timeout router keeps its last state: one line, and its own sessions are not counted twice', function () {
  var st = fabric();
  st.spine1 = Object.assign(JSON.parse(JSON.stringify(st.spine2)), { target_node: 'spine1', nx_unread: 'timeout', nx_stale_since: 1 });
  var s = q.summarize(st);
  assert.deepStrictEqual(s.wrong.map(function (x) { return x.text; }), ['spine1: cannot be read - no answer in time (what is shown is its last state)']);
  assert.strictEqual(s.counts.bgp_total, 8);
});

test('a session coming up with AS 0 does not print "AS 0"', function () {
  var st = fabric();
  st.leaf2.bgp_neighbors[0] = { ip: 'eth1', iface: 'eth1', remote_as: 0, state: 'Idle' };
  var row = q.summarize(st).wrong.filter(function (x) { return x.protocol === 'bgp'; })[0];
  assert.strictEqual(row.text, 'leaf2 → eth1: BGP Idle');
  assert.strictEqual(row.remote_as, undefined);
});

test('MCP lab_state with only_problems: true carries the stopped router and the counts', function () {
  var fs = require('fs'), os = require('os');
  var dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nx-unread-'));
  try {
    var st = fabric();
    Object.keys(st).forEach(function (n) { fs.writeFileSync(path.join(dir, 'state_' + n + '.json'), JSON.stringify(st[n])); });
    var req = function (id, method, params) { return JSON.stringify({ jsonrpc: '2.0', id: id, method: method, params: params }); };
    var lines = [req(1, 'initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '0' } }),
      JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }),
      req(2, 'tools/call', { name: 'lab_state', arguments: { path: dir, only_problems: true } })];
    var r = cp.spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'xray-mcp.js')], { input: lines.join('\n') + '\n', encoding: 'utf8', timeout: 10000, env: Object.assign({}, process.env, { NX_MCP_ALLOW_ANY_PATH: '1' }) });
    assert.strictEqual(r.status, 0, r.stderr);
    var m = r.stdout.split('\n').filter(Boolean).map(function (l) { return JSON.parse(l); }).filter(function (x) { return x.id === 2; })[0];
    var only = JSON.parse(m.result.content[0].text);
    assert.ok(only.wrong.some(function (x) { return x.node === 'spine1' && x.protocol === 'node'; }), JSON.stringify(only));
    assert.strictEqual(only.counts.bgp_total, 8);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('no topology: a neighbour that is not Full is in wrong (2-Way is not)', function () {
  var FIX = path.join(ROOT, 'test', 'fixtures', 'ospf-mismatch4', 'frr84');
  var st = {};
  ['r1', 'r2'].forEach(function (n) {
    var r = cp.spawnSync(process.execPath, [path.join(ROOT, 'clab-collect.js'), '--fixtures', path.join(FIX, n), '--node', n, '--proto', 'ospf'], { cwd: ROOT, encoding: 'utf8', timeout: 60000 });
    assert.strictEqual(r.status, 0, r.stderr);
    st[n] = JSON.parse(r.stdout);
  });
  var s = q.summarize(st);
  assert.strictEqual(s.counts.links, 0);
  assert.deepStrictEqual(s.wrong.map(function (x) { return x.text; }), [
    'r1 eth1: OSPF neighbor 2.2.2.2 is Exchange, not Full (the other end is not known)',
    'r2 eth1: OSPF neighbor 1.1.1.1 is ExStart, not Full (the other end is not known)'
  ]);
  st.r1.ospf_neighbors.push({ router_id: '3.3.3.3', iface: 'eth9', state: '2-Way/DROther' });
  assert.strictEqual(q.summarize(st).wrong.length, 2, '2-Way is normal between DROthers');
});
