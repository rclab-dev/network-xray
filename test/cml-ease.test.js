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
var lines = function (r) { return r.lines.map(function (x) { return (x.ok ? 'ok ' : 'FAIL ') + x.n; }).join(','); };

test('--check: all pass -> ready; the numbers in order, read only', async function () {
  var r = await cml.runCheck(checkApi(), { lab: 'q5', env: { NX_JUMP_KEY: '/k/nx' }, fs: fakeFs({ '/k/nx': 0o600, '/k/nx.pub': 0o644 }) });
  assert.ok(r.ok);
  assert.strictEqual(lines(r), 'ok C1,ok C2,ok C3,ok C5,ok C6,ok C7,ok C8,ok C9');
  assert.ok(/ready: node cml-xray\.js --lab "q5"$/.test(cml.checkText(r, 'q5')));
});

test('--check: each failure stops there with its number and a fix line; the rest are "not checked"', async function () {
  var r1 = await cml.runCheck(checkApi({ ping: Object.assign(new Error('connect ECONNREFUSED'), { code: 'ECONNREFUSED' }) }), { lab: 'q5', host: '192.0.2.10' });
  assert.strictEqual(lines(r1), 'FAIL C1');
  var t1 = cml.checkText(r1, 'q5');
  assert.ok(/FAIL \[C1\] cannot reach CML at 192\.0\.2\.10/.test(t1) && /fix: CML_HOST is the address only/.test(t1) && /-    \[C9\] \(not checked\)/.test(t1) && /not ready/.test(t1));
  assert.ok(/more: https:\/\/github\.com\/rclab-dev\/network-xray\/blob\/main\/docs\/cml-faq\.md#c1/.test(t1), 'a FAIL line points at its FAQ answer');
  var faq = require('fs').readFileSync(require('path').join(__dirname, '..', 'docs', 'cml-faq.md'), 'utf8');
  ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'c9'].forEach(function (c) { assert.ok(faq.indexOf('<a id="' + c + '"></a>') >= 0, 'docs/cml-faq.md has #' + c); });
  var r2 = await cml.runCheck(checkApi({ ping: Object.assign(new Error('self-signed certificate in certificate chain'), { code: 'SELF_SIGNED_CERT_IN_CHAIN' }) }), { lab: 'q5' });
  assert.strictEqual(lines(r2), 'ok C1,FAIL C2');
  assert.strictEqual(lines(await cml.runCheck(checkApi({ login: true }), { lab: 'q5' })), 'ok C1,ok C2,FAIL C3');
  assert.strictEqual(lines(await cml.runCheck(checkApi(), { lab: 'q9' })), 'ok C1,ok C2,ok C3,FAIL C4');
  var two = await cml.runCheck(checkApi({ more: [{ id: 'L2', lab_title: 'q5', state: 'STOPPED' }] }), { lab: 'q5' });
  assert.strictEqual(lines(two), 'ok C1,ok C2,ok C3,FAIL C5');
  assert.strictEqual(lines(await cml.runCheck(checkApi({ labState: 'DEFINED_ON_CORE' }), { lab: 'q5' })), 'ok C1,ok C2,ok C3,ok C5,FAIL C6');
  var busy = await cml.runCheck(checkApi({ r1: 'DEFINED_ON_CORE', more: [{ id: 'L3', lab_title: 'other', state: 'STARTED' }] }), { lab: 'q5' });
  assert.strictEqual(lines(busy), 'ok C1,ok C2,ok C3,ok C5,ok C6,FAIL C7');
  assert.ok(/other labs are running: "other"/.test(cml.checkText(busy)));
  assert.strictEqual(lines(await cml.runCheck(checkApi({ noJump: true }), { lab: 'q5' })), 'ok C1,ok C2,ok C3,ok C5,ok C6,ok C7,FAIL C8');
  assert.strictEqual(lines(await cml.runCheck(checkApi(), { lab: 'q5', env: {} })), 'ok C1,ok C2,ok C3,ok C5,ok C6,ok C7,ok C8,FAIL C9');
  assert.strictEqual(lines(await cml.runCheck(checkApi(), { lab: 'q5', env: { NX_JUMP_KEY: '/k/nx' }, fs: fakeFs({ '/k/nx': 0o600 }) })), 'ok C1,ok C2,ok C3,ok C5,ok C6,ok C7,ok C8,FAIL C9');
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

test('jump revive: only after the routers were read, then none for 3 minutes, and the jump host does not answer; at most once an hour', async function () {
  var t = 1000000, read = {}, answers = false, revived = 0;
  var w = cml.jumpReviveWatch({ every: 0, now: function () { return t; }, routers: function () { return ['r1', 'r2']; },
    lastRead: function (n) { return read[n] || 0; }, reachable: function () { return Promise.resolve(answers); },
    revive: function () { revived++; return Promise.resolve(); } });
  assert.strictEqual(await w.tick(), 'never read', 'booting or no key yet: not this');
  t += 600000; assert.strictEqual(await w.tick(), 'never read');
  read.r1 = t; read.r2 = t - 5000;
  t += 60000; assert.strictEqual(await w.tick(), 'reading', 'read a minute ago');
  t += 130000; assert.strictEqual(await w.tick(), 'revived', '3 minutes and more since the last read, the jump host silent');
  assert.strictEqual(revived, 1);
  t += 600000; assert.strictEqual(await w.tick(), 'waiting an hour');
  t += 3600000; answers = true; assert.strictEqual(await w.tick(), 'jump answers', 'the jump host answers: the routers are the problem, not it');
  answers = false; assert.strictEqual(await w.tick(), 'revived');
  assert.strictEqual(revived, 2);
  read.r2 = t; t += 1000; assert.strictEqual(await w.tick(), 'reading', 'one router read again is enough');
});

test('jump revive: a failed restart is said and does not stop the watch; one check at a time', async function () {
  var t = 5000000, logs = [], release;
  var w = cml.jumpReviveWatch({ every: 0, now: function () { return t; }, routers: function () { return ['r1']; }, lastRead: function () { return 1; },
    reachable: function () { return new Promise(function (r) { release = r; }); }, revive: function () { return Promise.reject(new Error('HTTP 403')); },
    log: function (s) { logs.push(s); } });
  var first = w.tick();
  assert.strictEqual(await w.tick(), 'busy');
  release(false);
  assert.strictEqual(await first, 'failed');
  assert.ok(/nx-jump could not be restarted: HTTP 403/.test(logs[0]));
});

test('restartNode: stop, wait until stopped, start - nx-jump only', async function () {
  var calls = [], state = 'BOOTED', reads = 0;
  var api = { put: function (p) { calls.push(p); if (/stop$/.test(p)) setTimeout(function () { state = 'STOPPED'; }, 5); return Promise.resolve(); },
    get: function (p) { calls.push('GET ' + p); reads++; return Promise.resolve({ state: state }); } };
  await cml.restartNode(api, 'L1', 'n9', { pollMs: 5 });
  assert.strictEqual(calls[0], '/labs/L1/nodes/n9/state/stop');
  assert.strictEqual(calls[calls.length - 1], '/labs/L1/nodes/n9/state/start');
  assert.ok(calls.every(function (c) { return /\/nodes\/n9/.test(c); }), 'no other node');
  var stuck = { put: function () { return Promise.resolve(); }, get: function () { return Promise.resolve({ state: 'BOOTED' }); } };
  await assert.rejects(cml.restartNode(stuck, 'L1', 'n9', { pollMs: 1 }), /did not reach STOPPED/);
});

test('tcpAnswers: a listening port answers, a closed one does not', async function () {
  var net = require('net'), srv = net.createServer(function (c) { c.end(); });
  await new Promise(function (r) { srv.listen(0, '127.0.0.1', r); });
  var port = srv.address().port;
  assert.strictEqual(await cml.tcpAnswers('127.0.0.1', port, 2000), true);
  await new Promise(function (r) { srv.close(r); });
  assert.strictEqual(await cml.tcpAnswers('127.0.0.1', port, 2000), false);
});

test('the restart note on the page: Japanese when the page language is Japanese, English otherwise', function () {
  var vm = require('vm'), cml2 = require('../cml-xray.js');
  var code = /<script>([\s\S]*)<\/script>/.exec(cml2.JUMP_JS)[1];
  var run = function (lang) {
    var box = null;
    var doc = { querySelector: function () { return { style: { position: 'relative' }, appendChild: function (b) { box = b; } }; },
      createElement: function () { var o = { style: {}, children: [{ textContent: '' }, { textContent: '' }] }; Object.defineProperty(o, 'innerHTML', { set: function () {} }); return o; } };
    var ctx = { window: { XRAY_CML: { jump: { state: 'revived', msg: '' } } }, document: doc, getComputedStyle: function () { return { position: 'relative' }; },
      localStorage: { getItem: function () { return lang; } }, setInterval: function () {} };
    vm.runInNewContext(code, ctx);
    return box;
  };
  var ja = run('ja'), en = run(null);
  assert.ok(/中継ノード \(nx-jump\) に届かないので、cml-xray が再起動しました/.test(ja.children[0].textContent), ja.children[0].textContent);
  assert.ok(/再起動は 1 時間に 1 回まで/.test(ja.children[1].textContent));
  assert.ok(/could not be reached, so cml-xray restarted it/.test(en.children[0].textContent));
  assert.strictEqual(ja.style.display, 'flex');
});

test('a jump host that moved: the newest NX-JUMP ip= line is used, and the move is said', async function () {
  var cml3 = require('../cml-xray.js'), log = 'boot\nNX-JUMP ip=192.0.2.142\n';
  var api = { get: function (p) { return Promise.resolve(/consoles\/0\/log/.test(p) ? log : 'interface Ethernet0/0\n ip address 172.31.255.11 255.255.255.0\n'); } };
  var view = function () { return { ids: { r1: 'n0' }, mgmt: { jump: 'nx-jump', jumpId: 'j', ifs: { r1: 'Ethernet0/0' } } }; };
  var pl = cml3.sshPlanner(api, { id: 'L' }, view, {});
  var said = [], keep = console.log; console.log = function (t) { said.push(String(t)); };
  try {
    assert.strictEqual((await pl.jumpHost()).host, '192.0.2.142');
    log += 'NX-JUMP ip=192.0.2.54\n';   // the lease was renewed by another DHCP server
    assert.strictEqual((await pl.jumpHost()).host, '192.0.2.142', 'kept for a while when nothing failed');
    pl.failed();
    assert.strictEqual((await pl.jumpHost()).host, '192.0.2.54', 'read again after a failure');
  } finally { console.log = keep; }
  assert.ok(said.some(function (t) { return /jump host nx-jump moved: 192\.0\.2\.142 -> 192\.0\.2\.54/.test(t); }), said.join(' | '));
});

test('a jump host without DHCP: "NX-JUMP ip=none" (or an empty ip= of an older nx-jump) means up but no address, and the newest line wins', async function () {
  var cml4 = require('../cml-xray.js'), log = 'boot\nNX-JUMP ip=none\n';
  var api = { get: function (p) { return Promise.resolve(/consoles\/0\/log/.test(p) ? log : 'interface Ethernet0/0\n ip address 172.31.255.11 255.255.255.0\n'); } };
  var view = function () { return { ids: { r1: 'n0' }, mgmt: { jump: 'nx-jump', jumpId: 'j', ifs: { r1: 'Ethernet0/0' } } }; };
  var pl = cml4.sshPlanner(api, { id: 'L' }, view, {});
  var keep = console.log; console.log = function () {};
  try {
    assert.strictEqual(await pl.jumpHost(), null);
    assert.strictEqual(pl.noAddr(), true);
    log += 'NX-JUMP ip=192.168.56.250 (static, no DHCP)\n'; pl.failed();
    assert.strictEqual((await pl.jumpHost()).host, '192.168.56.250', 'the fixed address it took');
    assert.strictEqual(pl.noAddr(), false);
    log += 'NX-JUMP ip=\n'; pl.failed();   // an older nx-jump that lost its address prints nothing after ip=
    assert.strictEqual(await pl.jumpHost(), null, 'the old address is not used after the jump host said it has none');
    assert.strictEqual(pl.noAddr(), true);
    var fixed = cml4.sshPlanner(api, { id: 'L' }, view, { jump: 'nx@192.0.2.9' });
    assert.strictEqual(fixed.noAddr(), false, '--jump: the console line does not matter');
  } finally { console.log = keep; }
});

test('jump revive: no restart while nx-jump says it has no address (a restart does not bring a DHCP answer)', async function () {
  var t = 1000000, revived = 0;
  var w = cml.jumpReviveWatch({ every: 0, now: function () { return t; }, routers: function () { return ['r1']; }, lastRead: function () { return 1; },
    reachable: function () { return Promise.resolve('noaddr'); }, revive: function () { revived++; return Promise.resolve(); } });
  assert.strictEqual(await w.tick(), 'no address');
  t += 7200000; assert.strictEqual(await w.tick(), 'no address');
  assert.strictEqual(revived, 0);
});

test('fixed address candidates: the top of the /24 CML is on, not CML itself; none for a public or unknown address', function () {
  var c = cml.staticCandidates('192.168.56.101');
  assert.strictEqual(c[0], '192.168.56.250/24');
  assert.strictEqual(c.length, 10);
  assert.ok(cml.staticCandidates('10.0.0.245').indexOf('10.0.0.245/24') < 0 && cml.staticCandidates('10.0.0.245').length === 9);
  assert.strictEqual(cml.staticCandidates('172.20.1.5').length, 10);
  assert.deepStrictEqual(cml.staticCandidates('203.0.113.7'), []);
  assert.deepStrictEqual(cml.staticCandidates('172.32.0.1'), []);
  assert.deepStrictEqual(cml.staticCandidates(''), []);
});

test('jumpStatic: fills NX_STATIC="" of nx-jump only, stop -> wipe -> patch -> start; leaves an older nx-jump (no line) and a used-up line alone', async function () {
  var mk = function (content, state) {
    var n = { state: state, configuration: [{ name: 'boot.sh', content: content }] }, calls = [];
    return { n: n, calls: calls, api: {
      get: function () { return Promise.resolve(n); },
      put: function (p) { calls.push(p.split('/').pop()); if (/stop$/.test(p)) n.state = 'STOPPED'; if (/wipe_disks$/.test(p)) n.state = 'DEFINED_ON_CORE'; if (/start$/.test(p)) n.state = 'BOOTED'; return Promise.resolve(); },
      patch: function (p, b) { calls.push('patch'); n.configuration = b.configuration; return Promise.resolve(); } } };
  };
  var q = { log: function () {}, warn: function () {}, pollMs: 1, lookup: function () { return Promise.resolve('192.168.56.101'); } };
  var a = mk('hostname nx-jump\nNX_STATIC=""      # no DHCP answer\nudhcpc -i eth0\n', 'BOOTED');
  assert.strictEqual(await cml.jumpStatic(a.api, { id: 'L' }, 'j', 'https://cml.example:443', q), 'restarted');
  assert.strictEqual(a.calls.join(), 'stop,wipe_disks,patch,start');
  assert.ok(/^NX_STATIC="192\.168\.56\.250\/24 192\.168\.56\.249\/24 .* 192\.168\.56\.241\/24"      # no DHCP answer$/m.test(a.n.configuration[0].content), a.n.configuration[0].content);
  assert.ok(/^hostname nx-jump$/m.test(a.n.configuration[0].content) && /^udhcpc -i eth0$/m.test(a.n.configuration[0].content), 'the rest as it was');
  var b = mk('hostname nx-jump\nudhcpc -i eth0\n', 'BOOTED');
  assert.strictEqual(await cml.jumpStatic(b.api, { id: 'L' }, 'j', 'cml.example', q), 'no line');
  assert.strictEqual(b.calls.length, 0, 'an older nx-jump is not touched');
  var c = mk('NX_STATIC="192.168.56.250/24"\n', 'BOOTED');
  assert.strictEqual(await cml.jumpStatic(c.api, { id: 'L' }, 'j', 'cml.example', q), 'all used');
  assert.strictEqual(c.calls.length, 0);
  var d = mk('NX_STATIC=""\n', 'BOOTED');
  assert.strictEqual(await cml.jumpStatic(d.api, { id: 'L' }, 'j', 'cml.example', Object.assign({}, q, { lookup: function () { return Promise.resolve('203.0.113.7'); } })), 'no network');
  assert.strictEqual(d.calls.length, 0);
});

test('the nx-jump script: one NX_STATIC="" line and "NX-JUMP ip=${a:-none}" in the template, both docs and cml-pack', function () {
  var fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
  var pack = require('../scripts/cml-pack.js');
  var texts = { template: fs.readFileSync(path.join(root, 'templates/cml/empty-mgmt.yaml'), 'utf8'), en: fs.readFileSync(path.join(root, 'docs/cml.md'), 'utf8'),
    ja: fs.readFileSync(path.join(root, 'docs/ja/cml.md'), 'utf8') };
  if (pack.jumpConfig) texts.pack = pack.jumpConfig('172.31.255');
  Object.keys(texts).forEach(function (k) {
    var t = texts[k];
    assert.strictEqual((t.match(/^\s*NX_STATIC=""/gm) || []).length, 1, k + ': one NX_STATIC line');
    assert.ok(/echo "NX-JUMP ip=\$\{a:-none\}\$f" > \/dev\/ttyS0/.test(t), k + ': the first line says none when there is no address');
    assert.ok(/arping -q -D -c 2 -I eth0/.test(t), k + ': a fixed address only after arping -D');
    assert.ok(/ip link set dev eth0 up; for c in \$NX_STATIC/.test(t), k + ': eth0 is up before arping');
    assert.ok(/ip address add "\$c" dev eth0 && \{/.test(t), k + ': static only when the address was added');
  });
  assert.ok(texts.pack, 'cml-pack exports jumpConfig (the pack text is checked, not skipped)');
});

test('jumpStatic: a failure after nx-jump was stopped starts it again (not left down); a line cml-xray filled for another network is filled again, a hand-written one is kept', async function () {
  var mk = function (content, failOn) {
    var n = { state: 'BOOTED', configuration: [{ name: 'boot.sh', content: content }] }, calls = [];
    return { n: n, calls: calls, api: {
      get: function () { return Promise.resolve(n); },
      put: function (p) { var k = p.split('/').pop(); calls.push(k); if (k === failOn) return Promise.reject(new Error('HTTP 400')); if (k === 'stop') n.state = 'STOPPED'; if (k === 'wipe_disks') n.state = 'DEFINED_ON_CORE'; if (k === 'start') n.state = 'BOOTED'; return Promise.resolve(); },
      patch: function (p, b) { calls.push('patch'); if (failOn === 'patch') return Promise.reject(new Error('HTTP 400')); n.configuration = b.configuration; return Promise.resolve(); } } };
  };
  var q = { log: function () {}, warn: function () {}, onStep: function () {}, pollMs: 1, lookup: function () { return Promise.resolve('192.168.56.101'); } };
  var a = mk('NX_STATIC=""\n', 'patch');
  assert.strictEqual(await cml.jumpStatic(a.api, { id: 'L' }, 'j', 'cml.example', q), 'error');
  assert.strictEqual(a.calls.join(), 'stop,wipe_disks,patch,start', 'started again after the failed patch');
  var b = mk('NX_STATIC=""\n', 'stop');
  assert.strictEqual(await cml.jumpStatic(b.api, { id: 'L' }, 'j', 'cml.example', q), 'error');
  assert.strictEqual(b.calls.join(), 'stop,start');
  var old = cml.staticCandidates('10.9.8.7').join(' ');
  var c = mk('NX_STATIC="' + old + '"\n');
  assert.strictEqual(await cml.jumpStatic(c.api, { id: 'L' }, 'j', 'cml.example', q), 'restarted', 'CML moved to another network');
  assert.ok(/^NX_STATIC="192\.168\.56\.250\/24 /m.test(c.n.configuration[0].content), c.n.configuration[0].content);
  var d = mk('NX_STATIC="' + cml.staticCandidates('192.168.56.101').join(' ') + '"\n');
  assert.strictEqual(await cml.jumpStatic(d.api, { id: 'L' }, 'j', 'cml.example', q), 'all used', 'the same network again: every one answered ARP');
  assert.strictEqual(d.calls.length, 0);
  var e = mk('NX_STATIC="10.9.8.20/24"\n');
  assert.strictEqual(await cml.jumpStatic(e.api, { id: 'L' }, 'j', 'cml.example', q), 'all used', 'a line written by hand is not changed');
  assert.strictEqual(e.calls.length, 0);
  assert.strictEqual(cml.filledByUs(old), true);
  assert.strictEqual(cml.filledByUs('10.9.8.20/24'), false);
  assert.strictEqual(cml.filledByUs('10.9.8.250/24 10.9.8.249/24 10.9.8.248/24 10.9.8.247/24 10.9.8.246/24 10.9.8.245/24 10.9.8.244/24 10.9.8.243/24 10.1.1.242/24'), false, 'one /24 only');
});

test('a jump host just started again (no NX-JUMP line in its new console log yet) is booting, not "no address"', async function () {
  var cml5 = require('../cml-xray.js'), log = 'boot\nNX-JUMP ip=none\n';
  var api = { get: function (p) { return Promise.resolve(/consoles\/0\/log/.test(p) ? log : ''); } };
  var view = function () { return { ids: { r1: 'n0' }, mgmt: { jump: 'nx-jump', jumpId: 'j', ifs: { r1: 'Ethernet0/0' } } }; };
  var pl = cml5.sshPlanner(api, { id: 'L' }, view, {});
  var keep = console.log; console.log = function () {};
  try {
    assert.strictEqual(await pl.jumpHost(), null); assert.strictEqual(pl.noAddr(), true);
    log = 'boot\n'; pl.failed();   // wiped and started: a new, empty log
    assert.strictEqual(await pl.jumpHost(), null); assert.strictEqual(pl.noAddr(), false);
  } finally { console.log = keep; }
});
