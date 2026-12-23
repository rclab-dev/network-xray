'use strict';
// wrong-cause-hints.test.js - a `wrong` line carries the cause when the other states already say it:
//   - OSPF no adjacency: the other end runs no OSPF (examples/q3-ospf: r1 has no `router ospf`; real state in test/fixtures/plan-real)
//   - BGP not Established: the router that owns the peer address is in another AS than `remote-as` says
//     (test/fixtures/frr-bgp-remote-as), or no router in the data has that address at all (a mistyped neighbor address)
//   - saved FRR show files read without a topology: a neighbour stuck in ExStart / Exchange / Init is still listed
//     (test/fixtures/ospf-mismatch4/frr84: before, `wrong` was empty although two links were stuck)
// Run: node --test test/wrong-cause-hints.test.js        (from the repo root; Node >= 18, no dependencies)
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const q = require('../scripts/xray-query.js');

const F = path.join(__dirname, 'fixtures');

test('OSPF no adjacency: the line says the other end runs no OSPF (q3, real state)', () => {
  const s = q.summarize(q.loadStates(path.join(F, 'plan-real', 'q3-ospf.json')));
  assert.equal(s.wrong.length, 1);
  assert.equal(s.wrong[0].text, 'r2 eth1 ⇔ r1 eth1: OSPF no adjacency — r1 runs no OSPF');
  assert.equal(s.wrong[0].peer_no_ospf, 'r1 runs no OSPF');
});

test('OSPF no adjacency with a value mismatch: the cause of the other end is not added when it runs OSPF (q12, real state)', () => {
  const s = q.summarize(q.loadStates(path.join(F, 'plan-real', 'q12-ospf-static.json')));
  assert.equal(s.wrong.length, 1);
  assert.equal(s.wrong[0].text, 'r1 eth2 ⇔ r3 eth1: OSPF no adjacency — area 0.0.0.1 ⇔ 0.0.0.0');
  assert.ok(!('peer_no_ospf' in s.wrong[0]));
});

test('BGP not Established: the line names the AS of the router that owns the peer address when remote-as differs', () => {
  const b = q.bgpNeighbors(q.loadStates(path.join(F, 'frr-bgp-remote-as', 'lab-states.json')));
  assert.deepEqual(b.wrong.map((w) => w.text), [
    'r1 → 10.0.12.2 (AS 65009): BGP Idle — r2 is AS 65002 (remote-as differs)',
    'r2 → 10.0.12.1 (AS 65001): BGP Idle'
  ]);
  assert.equal(b.wrong[0].peer_router, 'r2');
  assert.equal(b.wrong[0].peer_local_as, 65002);
});

test('BGP not Established: no router in the data has the peer address (a mistyped neighbor address, q13)', () => {
  const states = {
    r1: { target_node: 'r1', interfaces: { eth1: { up: true, ip: '10.10.0.10/24' }, lo: { up: true, ip: '1.1.1.1/32' } }, bgp_local_as: 65001,
      bgp_neighbors: [{ ip: '10.10.0.2', remote_as: 65002, ibgp: false, state: 'Active', pfx_rcvd: 0 }] },
    r2: { target_node: 'r2', interfaces: { eth1: { up: true, ip: '10.10.0.20/24' }, lo: { up: true, ip: '2.2.2.2/32' } }, bgp_local_as: 65002,
      bgp_neighbors: [{ ip: '10.10.0.10', remote_as: 65001, ibgp: false, state: 'Active', pfx_rcvd: 0 }] }
  };
  const w = q.summarize(states).wrong.map((x) => x.text);
  assert.deepEqual(w, [
    'r1 → 10.10.0.2 (AS 65002): BGP Active — no router in the data has the address 10.10.0.2',
    'r2 → 10.10.0.10 (AS 65001): BGP Active'
  ]);
  // one router alone: every peer is outside the data, so nothing is added
  const one = q.summarize({ r1: states.r1 }).wrong.map((x) => x.text);
  assert.deepEqual(one, ['r1 → 10.10.0.2 (AS 65002): BGP Active']);
  // AS 0 = the remote AS is not known yet: it is not "another AS"
  const as0 = Object.assign({}, states.r1, { bgp_neighbors: [{ ip: '10.10.0.20', remote_as: 0, state: 'Idle', pfx_rcvd: 0 }] });
  assert.equal(q.summarize({ r1: as0, r2: states.r2 }).wrong[0].text, 'r1 → 10.10.0.20: BGP Idle');
  // a peer outside the router's own subnets (a loopback the data may not list), or a router that could not be read: nothing is added
  const nbr = (ip) => Object.assign({}, states.r1, { bgp_neighbors: [{ ip, remote_as: 65001, ibgp: true, state: 'Active', pfx_rcvd: 0 }] });
  assert.equal(q.summarize({ r1: nbr('3.3.3.3'), r2: states.r2 }).wrong[0].text, 'r1 → 3.3.3.3 (AS 65001): BGP Active');
  const unread = Object.assign({}, states.r2, { nx_unread: 'timeout', interfaces: {} });
  assert.ok(!q.summarize({ r1: states.r1, r2: unread }).wrong.some((x) => /no router in the data/.test(x.text)));
});

test('saved FRR show files without a topology: a neighbour that is not Full is in wrong (ospf-mismatch4, real FRR 8.4)', () => {
  const s = q.summarize(q.loadStates(path.join(F, 'ospf-mismatch4', 'frr84')));
  const t = s.wrong.map((w) => w.text);
  assert.ok(t.some((x) => x === 'r1 eth1: OSPF neighbor 2.2.2.2 is Exchange, not Full (the other end is not known)'), t.join(' | '));
  assert.ok(t.some((x) => x === 'r2 eth1: OSPF neighbor 1.1.1.1 is ExStart, not Full (the other end is not known)'), t.join(' | '));
  assert.ok(!t.some((x) => /eth3/.test(x)), 'a Full neighbour is not listed: ' + t.join(' | '));
  assert.equal(t.length, 2);
});

test('with the topology the stuck neighbour is on the link line, not a second line (hello-mismatch, real FRR 10.7)', () => {
  const s = q.summarize(q.loadStates(path.join(F, 'frr-hello-mismatch', 'lab-states.json')));
  assert.deepEqual(s.wrong.map((w) => w.text), ['r1 eth1 ⇔ r2 eth1: OSPF no adjacency — hello 2 ⇔ 3']);
});
