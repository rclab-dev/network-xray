// cml-ease.test.js — fewer steps with CML: cml-xray stops when the lab is stopped in CML, and two labs with one title can be
// picked by number (newest first) instead of stopping.
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var cml = require('../cml-xray.js');

function feed(states) { var i = 0; return function () { var s = states[Math.min(i++, states.length - 1)]; return s instanceof Error ? Promise.reject(s) : Promise.resolve(s); }; }

test('labStopWatch: stops after the lab ran and then reads stopped twice; a deleted lab too', async function () {
  var got = [];
  var w = cml.labStopWatch(feed(['STARTED', 'STARTED', 'STOPPED', 'STOPPED']), function (st) { got.push(st); }, { every: 1e9 });
  for (var k = 0; k < 4; k++) await w.tick();
  w.stop();
  assert.deepStrictEqual(got, ['STOPPED']);
  var g2 = [];
  var w2 = cml.labStopWatch(feed(['BOOTED', 'GONE', 'GONE']), function (st) { g2.push(st); }, { every: 1e9 });
  for (k = 0; k < 3; k++) await w2.tick();
  w2.stop();
  assert.deepStrictEqual(g2, ['GONE']);
});

test('labStopWatch: not started yet is not a stop (it says so once); one stopped read between running ones is not a stop', async function () {
  var stops = 0, idle = [];
  var w = cml.labStopWatch(feed(['DEFINED_ON_CORE', 'STOPPED', 'STOPPED', 'STARTED', 'STOPPED', 'STARTED', new Error('timeout'), 'STARTED']),
    function () { stops++; }, { every: 1e9, onIdle: function (st) { idle.push(st); } });
  for (var k = 0; k < 8; k++) await w.tick();
  w.stop();
  assert.strictEqual(stops, 0);
  assert.deepStrictEqual(idle, ['DEFINED_ON_CORE']);
});

function fakeApi(labs) {
  return { get: function (p) {
    if (p === '/labs') return Promise.resolve(labs.map(function (l) { return l.id; }));
    var l = labs.filter(function (x) { return p === '/labs/' + x.id; })[0];
    return l ? Promise.resolve({ lab_title: l.title, created: l.created, state: l.state }) : Promise.reject(new Error('HTTP 404'));
  } };
}

test('findLab: one title -> that lab; none -> [C4] with the titles; two -> [C5], newest first to pick from', async function () {
  var api = fakeApi([{ id: 'a1', title: 'rcl-q5', created: '2026-11-05T10:00:00', state: 'STOPPED' },
    { id: 'b2', title: 'rcl-q5', created: '2026-12-04T09:00:00', state: 'DEFINED_ON_CORE' }, { id: 'c3', title: 'other', created: '', state: '' }]);
  assert.strictEqual((await cml.findLab(api, 'other')).id, 'c3');
  await assert.rejects(cml.findLab(api, 'nope'), /^Error: \[C4\] no CML lab titled "nope" - labs: "rcl-q5", "rcl-q5", "other"/);
  await assert.rejects(cml.findLab(api, 'rcl-q5'), /\[C5\] 2 CML labs are titled "rcl-q5" - delete the older one in CML .* --lab-id: b2, a1/);
  var shown = null;
  var l = await cml.findLab(api, 'rcl-q5', null, function (hit) { shown = hit.map(function (x) { return x.id; }); return Promise.resolve(hit[1]); });
  assert.deepStrictEqual(shown, ['b2', 'a1'], 'newest first');
  assert.strictEqual(l.id, 'a1');
  await assert.rejects(cml.findLab(api, 'rcl-q5', null, function () { return Promise.resolve(null); }), /\[C5\]/);
});
