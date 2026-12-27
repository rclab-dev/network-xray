// plan-shutdown-no-direction.test.js - explain_plan's linkIface (scripts/xray-plan.js) tags a plan line
// 'fixes' whenever the touched interface has ANY wrong entry, without checking whether the command moves
// things in the fixing direction. A plain "shutdown" on an interface that is already down (or that has some
// other, unrelated wrong, e.g. an OSPF hello mismatch) was reported as 'fixes' - it does neither; it can only
// keep the interface down or make another problem worse. "no shutdown" on an interface the data says is down
// is unchanged (a real fix, handled by its own direct check before linkIface is ever reached).
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var path = require('path');
var explainPlan = require(path.join(__dirname, '..', 'scripts', 'xray-plan.js')).explainPlan;
var query = require(path.join(__dirname, '..', 'scripts', 'xray-query.js'));

function bodyLine(out, n) { return out.lines.filter(function (x) { return !x.header; }).filter(function (x) { return x.n === n; })[0]; }

test('1. plain shutdown on an already-down interface: no longer "fixes" - "?" with a fact-only because', function () {
  var states = { r1: { interfaces: { eth0: { up: false, ip: '10.0.0.1/24' } } } };
  var out = explainPlan(states, 'r1', 'interface eth0\nshutdown\n');
  var line = bodyLine(out, 2);
  assert.strictEqual(line.tag, '?');
  assert.match(line.because, /interface down/);
  assert.doesNotMatch(line.because, /\bfix(es)?\b/i, 'the because text must not claim it fixes anything');
  assert.deepStrictEqual(line.ref, { wrong: [0] }, 'still links the existing wrong (not lost, just not called a fix)');
});

test('2. plain shutdown on an interface with an unrelated wrong (OSPF hello mismatch, not admin-down): also not "fixes"', function () {
  var states = query.loadStates(path.join(__dirname, 'fixtures', 'frr-hello-mismatch', 'lab-states.json'));
  var out = explainPlan(states, 'r1', 'interface eth1\nshutdown\n');
  var line = bodyLine(out, 2);
  assert.strictEqual(line.tag, '?');
  assert.doesNotMatch(line.because, /\bfix(es)?\b/i);
});

test('3. "no shutdown" on an already-down interface is unchanged: still "fixes"', function () {
  var states = { r1: { interfaces: { eth0: { up: false, ip: '10.0.0.1/24' } } } };
  var out = explainPlan(states, 'r1', 'interface eth0\nno shutdown\n');
  var line = bodyLine(out, 2);
  assert.strictEqual(line.tag, 'fixes');
  assert.match(line.because, /interface down/);
});

test('4. plain shutdown on an interface with no wrong at all is unchanged: "not_linked"', function () {
  var states = { r1: { interfaces: { eth0: { up: true, ip: '10.0.0.1/24' } } } };
  var out = explainPlan(states, 'r1', 'interface eth0\nshutdown\n');
  var line = bodyLine(out, 2);
  assert.strictEqual(line.tag, 'not_linked');
});

// nx_plan_shutdown_direction_review (Fable 中-1): tagging a direction-less line '?' must not also drop its tie
// to an unmet check condition that names the same interface - the '?' still touches the check, it is just not
// called a fix.
test('5. plain shutdown on a wrong interface still ties an unmet check condition naming that interface', function () {
  var states = query.loadStates(path.join(__dirname, 'fixtures', 'frr-hello-mismatch', 'lab-states.json'));
  var problem = { format: 'network-xray-lab/0', check: { all: [['r1', 'junk.path', 'some', [['iface', 'eq', 'eth1']]]] } };
  var out = explainPlan(states, 'r1', 'interface eth1\nshutdown\n', { problem: problem });
  var line = bodyLine(out, 2);
  assert.strictEqual(line.tag, '?');
  assert.deepStrictEqual(line.ref.check, [0], 'the unmet condition on eth1 must still be referenced');
});

// nx_plan_shutdown_direction_review (Fable 中-2): the because text must not claim the line "does not change"
// the problem - a plain shutdown on a non-admin-down wrong (e.g. an OSPF hello mismatch) does change things
// (it brings the adjacency down), it is simply not evaluated here as a fix either way.
test('6. the because text for a non-admin-down wrong does not claim the line leaves things unchanged', function () {
  var states = query.loadStates(path.join(__dirname, 'fixtures', 'frr-hello-mismatch', 'lab-states.json'));
  var out = explainPlan(states, 'r1', 'interface eth1\nshutdown\n');
  var line = bodyLine(out, 2);
  assert.doesNotMatch(line.because, /does not change/i);
});
