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

// a CML that answers --check: one lab "q5" with r1, nx-jump, nx-mgmt; what each test changes is in o
function checkApi(o) {
  o = o || {};
  var nodes = [{ id: 'n0', label: 'r1', node_definition: 'iol-xe', state: o.r1 || 'BOOTED' },
    { id: 'n1', label: 'nx-jump', node_definition: 'alpine', state: 'BOOTED' }, { id: 'n2', label: 'nx-mgmt', node_definition: 'unmanaged_switch', state: 'BOOTED' }];
  var labs = [{ id: 'L1', lab_title: 'q5', state: o.labState || 'STARTED' }].concat(o.more || []);
  var topo = { nodes: o.noJump ? [nodes[0]] : nodes.map(function (n) { return { id: n.id, label: n.label, node_definition: n.node_definition, interfaces: [] }; }), links: [] };
  return {
    ping: function () { return o.ping ? Promise.reject(o.ping) : Promise.resolve({ status: 200 }); },
    get: function (p) {
      if (o.login) return Promise.reject(new Error('CML login failed (HTTP 403) - check CML_USER / CML_PASSWORD'));
      if (p === '/labs') return Promise.resolve(labs.map(function (l) { return l.id; }));
      var m = /^\/labs\/([^/]+)(\/.*)?$/.exec(p), lab = labs.filter(function (l) { return l.id === m[1]; })[0];
      if (!m[2]) return Promise.resolve(lab);
      if (m[2] === '/state') return Promise.resolve(lab.state);
      if (m[2] === '/nodes?data=true') return Promise.resolve(nodes);
      if (m[2] === '/topology') return Promise.resolve(topo);
      if (m[2] === '/nodes/n1') return Promise.resolve({ configuration: [{ name: 'c', content: o.keyIn ? "echo 'ssh-ed25519 AAAA x' > k" : "echo '<your public key>' > k" }] });
      return Promise.reject(new Error('HTTP 404'));
    } };
}
var fakeFs = function (files) { return { statSync: function (f) { if (!(f in files)) throw new Error('ENOENT'); return { mode: files[f] }; }, existsSync: function (f) { return f in files; } }; };
var lines = function (r) { return r.lines.map(function (x) { return (x.ok ? 'ok ' : 'NG ') + x.n; }).join(','); };

test('--check: all pass -> ready; the numbers in order, read only', async function () {
  var r = await cml.runCheck(checkApi(), { lab: 'q5', env: { NX_JUMP_KEY: '/k/nx' }, fs: fakeFs({ '/k/nx': 0o600, '/k/nx.pub': 0o644 }) });
  assert.ok(r.ok);
  assert.strictEqual(lines(r), 'ok C1,ok C2,ok C3,ok C5,ok C6,ok C7,ok C8,ok C9');
  assert.ok(/ready: node cml-xray\.js --lab "q5"$/.test(cml.checkText(r, 'q5')));
});

test('--check: each failure stops there with its number and a fix line; the rest are "not checked"', async function () {
  var r1 = await cml.runCheck(checkApi({ ping: Object.assign(new Error('connect ECONNREFUSED'), { code: 'ECONNREFUSED' }) }), { lab: 'q5', host: '192.0.2.10' });
  assert.strictEqual(lines(r1), 'NG C1');
  var t1 = cml.checkText(r1, 'q5');
  assert.ok(/NG  \[C1\] cannot reach CML at 192\.0\.2\.10/.test(t1) && /fix: CML_HOST is the address only/.test(t1) && /-   \[C9\] \(not checked\)/.test(t1) && /not ready/.test(t1));
  var r2 = await cml.runCheck(checkApi({ ping: Object.assign(new Error('self-signed certificate in certificate chain'), { code: 'SELF_SIGNED_CERT_IN_CHAIN' }) }), { lab: 'q5' });
  assert.strictEqual(lines(r2), 'ok C1,NG C2');
  assert.strictEqual(lines(await cml.runCheck(checkApi({ login: true }), { lab: 'q5' })), 'ok C1,ok C2,NG C3');
  assert.strictEqual(lines(await cml.runCheck(checkApi(), { lab: 'q9' })), 'ok C1,ok C2,ok C3,NG C4');
  var two = await cml.runCheck(checkApi({ more: [{ id: 'L2', lab_title: 'q5', state: 'STOPPED' }] }), { lab: 'q5' });
  assert.strictEqual(lines(two), 'ok C1,ok C2,ok C3,NG C5');
  assert.strictEqual(lines(await cml.runCheck(checkApi({ labState: 'DEFINED_ON_CORE' }), { lab: 'q5' })), 'ok C1,ok C2,ok C3,ok C5,NG C6');
  var busy = await cml.runCheck(checkApi({ r1: 'DEFINED_ON_CORE', more: [{ id: 'L3', lab_title: 'other', state: 'STARTED' }] }), { lab: 'q5' });
  assert.strictEqual(lines(busy), 'ok C1,ok C2,ok C3,ok C5,ok C6,NG C7');
  assert.ok(/other labs are running: "other"/.test(cml.checkText(busy)));
  assert.strictEqual(lines(await cml.runCheck(checkApi({ noJump: true }), { lab: 'q5' })), 'ok C1,ok C2,ok C3,ok C5,ok C6,ok C7,NG C8');
  assert.strictEqual(lines(await cml.runCheck(checkApi(), { lab: 'q5', env: {} })), 'ok C1,ok C2,ok C3,ok C5,ok C6,ok C7,ok C8,NG C9');
  assert.strictEqual(lines(await cml.runCheck(checkApi(), { lab: 'q5', env: { NX_JUMP_KEY: '/k/nx' }, fs: fakeFs({ '/k/nx': 0o600 }) })), 'ok C1,ok C2,ok C3,ok C5,ok C6,ok C7,ok C8,NG C9');
  assert.ok((await cml.runCheck(checkApi({ keyIn: true }), { lab: 'q5', env: {} })).ok, 'a key already in nx-jump needs no NX_JUMP_KEY');
});

test('--setup: the places it kept fill in what the environment does not say; no password is ever taken from it', function () {
  var fs = require('fs'), os = require('os'), path = require('path');
  var d = fs.mkdtempSync(path.join(os.tmpdir(), 'nx-setup-')), f = path.join(d, 'cml.json');
  fs.writeFileSync(f, JSON.stringify({ host: '192.0.2.10', user: 'admin', ca: '/x/cml.pem', key: '/x/nx_jump', password: 'never' }));
  var cfg = cml.loadSetup(f);
  assert.deepStrictEqual(cml.setupEnv({}, cfg), { CML_HOST: '192.0.2.10', CML_USER: 'admin', CML_CA_FILE: '/x/cml.pem', NX_JUMP_KEY: '/x/nx_jump' });
  assert.deepStrictEqual(cml.setupEnv({ CML_HOST: '198.51.100.1', NX_JUMP_KEY: '/mine' }, cfg), { CML_USER: 'admin', CML_CA_FILE: '/x/cml.pem' }, 'the environment wins');
  assert.ok(!('CML_PASSWORD' in cml.setupEnv({}, cfg)), 'a password in the file is not used');
  assert.deepStrictEqual(cml.loadSetup(path.join(d, 'none.json')), {});
  fs.writeFileSync(f, 'not json'); assert.deepStrictEqual(cml.loadSetup(f), {});
  assert.strictEqual(cml.cleanHost(' https://192.0.2.10/ '), '192.0.2.10');
  assert.strictEqual(cml.cleanHost('cml.example.net/api'), 'cml.example.net');
});

test('--setup without a terminal says so and changes nothing', function () {
  var cp = require('child_process'), path = require('path'), fs = require('fs'), os = require('os');
  var home = fs.mkdtempSync(path.join(os.tmpdir(), 'nx-home-'));
  var r = cp.spawnSync(process.execPath, [path.join(__dirname, '..', 'cml-xray.js'), '--setup'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], env: Object.assign({}, process.env, { HOME: home, USERPROFILE: home }) });
  assert.strictEqual(r.status, 2);
  assert.ok(/--setup asks questions: run it at a terminal/.test(r.stderr));
  assert.ok(!fs.existsSync(path.join(home, '.network-xray')));
});

test('labStopWatch: one read at a time; a failed or running answer between two stopped ones starts the count again', async function () {
  var calls = 0, release;
  var slow = function () { calls++; return new Promise(function (r) { release = r; }); };
  var w = cml.labStopWatch(slow, function () {}, { every: 1e9 });
  var t1 = w.tick(); w.tick(); w.tick();
  assert.strictEqual(calls, 1, 'no second read while the first is out');
  release('STARTED'); await t1; w.stop();
  var stops = 0;
  var w2 = cml.labStopWatch(feed(['STARTED', 'STOPPED', new Error('slow'), 'STOPPED', 'QUEUED', 'STOPPED']), function () { stops++; }, { every: 1e9 });
  for (var k = 0; k < 6; k++) await w2.tick();
  w2.stop();
  assert.strictEqual(stops, 0, 'never two stopped answers in a row');
});

test('snapshot: routes that keep changing until the time is up -> an error that says so, once', async function () {
  var k = 0, calls = 0;
  var st = function () { k++; return { r1: { routing_table: [{ prefix: '192.0.2.' + k + '/32', protocol: 'ospf', selected: true }] } }; };
  var err = await new Promise(function (res) { cml.snapWatch(st, ['r1'], { settle: 0.05, timeout: 0.15, every: 10 }, function (e) { calls++; res(e); }); });
  await new Promise(function (r) { setTimeout(r, 60); });
  assert.ok(/the routes kept changing/.test(err.message));
  assert.strictEqual(calls, 1);
});
