// capture-frames.test.js — scripts/capture-frames.js with a fake docker and a fake collector on PATH
// Run: node --test        (from the repo root; Node >= 18, no dependencies; no lab is started or read)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var fs = require('fs');
var os = require('os');
var path = require('path');
var cp = require('child_process');
var cf = require('../scripts/capture-frames.js');

var ROOT = path.join(__dirname, '..');
// the fake docker / collector below are run through #!/bin/sh wrappers: POSIX only (as the xray.sh tests)
var SH = process.platform === 'win32' ? 'the fakes are sh scripts' : false;
var SCRIPT = path.join(ROOT, 'scripts', 'capture-frames.js');
var TOPO = 'name: lab1\ntopology:\n  nodes:\n    r1: { kind: linux, image: frr }\n    r2: { kind: linux, image: frr }\n  links:\n    - endpoints: ["r1:eth1", "r2:eth1"]\n';

// fake docker: logs its arguments (one JSON line each call), exits FAKE_DOCKER_EXIT
var FAKE_DOCKER = [
  "var fs = require('fs'), d = process.env.FAKE_DIR;",
  "fs.appendFileSync(d + '/docker.log', JSON.stringify(process.argv.slice(2)) + '\\n');",
  // an explicit process.exit() right after a big write would truncate it (it does not wait for the pipe to drain) -
  // let node exit on its own once the writes actually finish instead
  "if (process.env.FAKE_DOCKER_FLOOD) { var buf = Buffer.alloc(1024 * 1024, 'x'); for (var i = 0; i < 70; i++) process.stdout.write(buf); return; }",
  "process.exit(Number(process.env.FAKE_DOCKER_EXIT || 0));"
].join('\n');
// fake collector: the lab "state" is the number of docker calls so far. FAKE_MODE:
//   settle (default) = stable at once · slow = changes for the first 3 reads after each docker call
//   flap = changes on every read · fail = exits 4 · hang = gives no answer for 60 s
//   empty = always "window.LIVE_STATES = {}" (no nodes at all)
//   stopped / unread-error / unread-unavailable = r1 stays as { nx_unread: 'stopped' | 'error' | 'unavailable' } forever
//   good_then_error = 1st read genuinely reads r1, every later read is nx_unread:'error' (never settles)
//   fail_after_cmd = reads before any docker call settle fine; once a docker call has happened, every read fails (exit 4)
//   hang_after_cmd = reads up to FAKE_HANG_AFTER (default 0) docker calls settle fine; past that, every read hangs for 60s
var FAKE_COLLECT = [
  "var fs = require('fs'), d = process.env.FAKE_DIR, a = process.argv.slice(2), mode = process.env.FAKE_MODE || 'settle';",
  "fs.appendFileSync(d + '/collect.log', JSON.stringify({ argv: a, tmpdir: process.env.TMPDIR }) + '\\n');",
  "if (mode === 'fail') { process.stderr.write('cannot reach docker\\n'); process.exit(4); }",
  "if (mode === 'hang') Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 60000);",
  "if (mode === 'hang_with_grandchild') { var cpm = require('child_process'); cpm.spawn('/bin/sh', ['-c', 'echo $$ > ' + JSON.stringify(d + '/grandchild.pid') + '; exec sleep 999'], { stdio: 'ignore' }).on('error', function (e) { fs.appendFileSync(d + '/collect.log', 'grandchild spawn error: ' + e.message + '\\n'); }); Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 60000); }",
  "if (mode === 'empty') { fs.writeFileSync(a[1] + '/xray-states.js', 'window.LIVE_STATES = {};\\n'); return; }",
  "if (mode === 'stopped' || mode === 'unread-error' || mode === 'unread-unavailable') { var nu = mode === 'stopped' ? 'stopped' : mode === 'unread-error' ? 'error' : 'unavailable'; fs.writeFileSync(a[1] + '/xray-states.js', 'window.LIVE_STATES = ' + JSON.stringify({ r1: { success: false, nx_unread: nu }, r2: {} }) + ';\\n'); return; }",
  "if (mode === 'good_then_error') { var gb = 0; try { gb = JSON.parse(fs.readFileSync(d + '/goodbad.json', 'utf8')).n; } catch (e) {} gb++; fs.writeFileSync(d + '/goodbad.json', JSON.stringify({ n: gb })); var st2 = gb === 1 ? { r1: { applied: 1 } } : { r1: { nx_unread: 'error' } }; fs.writeFileSync(a[1] + '/xray-states.js', 'window.LIVE_STATES = ' + JSON.stringify(st2) + ';\\n'); return; }",
  "var n = 0; try { n = fs.readFileSync(d + '/docker.log', 'utf8').split('\\n').filter(Boolean).length; } catch (e) {}",
  "if (mode === 'fail_after_cmd' && n > 0) { process.stderr.write('cannot reach docker\\n'); process.exit(4); }",
  "if (mode === 'hang_after_cmd' && n > Number(process.env.FAKE_HANG_AFTER || 0)) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 60000);",
  "var k = {}; try { k = JSON.parse(fs.readFileSync(d + '/k.json', 'utf8')); } catch (e) {}",
  "k.reads = (k.reads || 0) + 1; if (k.n !== n) { k.n = n; k.since = 0; } k.since++;",
  "fs.writeFileSync(d + '/k.json', JSON.stringify(k));",
  "var st = { r1: { applied: n, nx_stale_since: Date.now(), bgp_neighbors: [{ ip: '10.0.0.2', state: 'Established', up_down: String(k.reads) }] }, r2: { applied: n } };",   // up_down: a BGP session timer, new on every read
  "if (mode === 'flap' || (mode === 'slow' && k.since <= 3)) st.r1.noise = k.reads;",
  "fs.writeFileSync(a[1] + '/xray-states.js', 'window.LIVE_STATES = ' + JSON.stringify(st) + ';\\nwindow.LIVE_WATCH = true;\\n');"
].join('\n');

function setup(steps) {
  var d = fs.mkdtempSync(path.join(os.tmpdir(), 'nx-capture-test-'));
  var bin = path.join(d, 'bin');
  fs.mkdirSync(bin);
  [['docker', FAKE_DOCKER], ['fake-collect', FAKE_COLLECT]].forEach(function (f) {
    fs.writeFileSync(path.join(d, f[0] + '.js'), f[1]);
    fs.writeFileSync(path.join(bin, f[0]), '#!/bin/sh\nexec "' + process.execPath + '" "' + path.join(d, f[0] + '.js') + '" "$@"\n');
    fs.chmodSync(path.join(bin, f[0]), 0o755);
  });
  fs.writeFileSync(path.join(d, 'lab.clab.yml'), TOPO);
  fs.writeFileSync(path.join(d, 'steps.json'), typeof steps === 'string' ? steps : JSON.stringify(steps));
  return d;
}
var FAST = ['--collector', 'fake-collect', '--interval', '0.1', '--settle', '2', '--min-wait', '0', '--timeout', '3'];
// PATH holds only the fakes, so no real docker or collector can be reached
function capture(d, extra, env) {
  var r = cp.spawnSync(process.execPath, [SCRIPT, path.join(d, 'lab.clab.yml'), path.join(d, 'steps.json'), path.join(d, 'out')].concat(FAST, extra || []), {
    cwd: d, encoding: 'utf8', timeout: 30000,
    env: Object.assign({}, process.env, { PATH: path.join(d, 'bin'), FAKE_DIR: d }, env || {})
  });
  return { code: r.status, stdout: r.stdout || '', stderr: r.stderr || '' };
}
function lines(f) { try { return fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(JSON.parse); } catch (e) { return []; } }
function outFiles(d) { try { return fs.readdirSync(path.join(d, 'out')).sort(); } catch (e) { return []; } }
function frame(d, n) { return JSON.parse(fs.readFileSync(path.join(d, 'out', 'frame' + n + '.json'), 'utf8')); }

var STEPS = { proto: 'bgp', steps: [
  { name: 'steady', run: 'none' },
  { name: 'lp 150', node: 'r1', run: "vtysh -c 'conf t' -c 'route-map X permit 10' -c 'set local-preference 150'" },
  { name: 'r2 eth1 down', node: 'r2', run: 'ip link set eth1 down' }
] };

test('runs only the listed commands on the nodes (the collector is a fake here), one frame per step, and captions', { skip: SH }, function () {
  var d = setup(STEPS);
  var r = capture(d);
  assert.strictEqual(r.code, 0, r.stderr);
  assert.deepStrictEqual(lines(path.join(d, 'docker.log')), [
    ['exec', 'clab-lab1-r1', 'sh', '-c', "vtysh -c 'conf t' -c 'route-map X permit 10' -c 'set local-preference 150'"],
    ['exec', 'clab-lab1-r2', 'sh', '-c', 'ip link set eth1 down']
  ]);
  assert.deepStrictEqual(outFiles(d), ['captions.json', 'frame1.json', 'frame2.json', 'frame3.json']);
  // each frame is the state read after its step
  assert.deepStrictEqual([1, 2, 3].map(function (n) { return frame(d, n).r2.applied; }), [0, 1, 2]);
  assert.deepStrictEqual(JSON.parse(fs.readFileSync(path.join(d, 'out', 'captions.json'), 'utf8')), [
    { frame: 'frame1.json', name: 'steady', settled: true },
    { frame: 'frame2.json', name: 'lp 150', settled: true },
    { frame: 'frame3.json', name: 'r2 eth1 down', settled: true }
  ]);
  // the collector: one round (no --watch), the proto from the steps file, a private folder that is gone afterwards
  var c = lines(path.join(d, 'collect.log'));
  assert.ok(c.length >= 6);
  c.forEach(function (x) {
    assert.strictEqual(x.argv[0], path.join(d, 'lab.clab.yml'));
    assert.deepStrictEqual(x.argv.slice(2), ['bgp', '--exclude-mgmt']);
    assert.strictEqual(x.tmpdir, path.join(x.argv[1], 'tmp'));
    assert.ok(!fs.existsSync(x.argv[1]), 'work folder removed');
  });
  // nothing else written next to the topology
  assert.deepStrictEqual(fs.readdirSync(d).sort(), ['bin', 'collect.log', 'docker.log', 'docker.js', 'fake-collect.js', 'k.json', 'lab.clab.yml', 'out', 'steps.json'].sort());
});

test('waits until the state stops changing', { skip: SH }, function () {
  var d = setup(STEPS);
  // 6 reads per step, each a new process: give a busy machine room (the 3 s of FAST is close to that)
  var r = capture(d, ['--settle', '3', '--timeout', '15'], { FAKE_MODE: 'slow' });
  assert.strictEqual(r.code, 0, r.stderr);
  // 3 changing reads, then 3 equal ones, per step
  assert.ok(lines(path.join(d, 'collect.log')).length >= 3 * 5, r.stderr);
  [1, 2, 3].forEach(function (n) { assert.ok(!('noise' in frame(d, n).r1), 'frame' + n + ' is the settled state'); });
});

test('a step that never settles is saved as the last read, marked, exit 1', { skip: SH }, function () {
  var d = setup({ steps: [{ name: 'only', run: 'none' }] });
  var r = capture(d, ['--timeout', '1'], { FAKE_MODE: 'flap' });
  assert.strictEqual(r.code, 1);
  assert.match(r.stderr, /NOT settled within 1s/);
  assert.deepStrictEqual(JSON.parse(fs.readFileSync(path.join(d, 'out', 'captions.json'), 'utf8')), [{ frame: 'frame1.json', name: 'only', settled: false }]);
  assert.ok('noise' in frame(d, 1).r1);
});

test('--timeout also bounds a collector that gives no answer', { skip: SH }, function () {
  var d = setup({ proto: 'bgp', steps: [{ name: 'steady', run: 'none' }] });
  var t0 = Date.now();
  var r = capture(d, [], { FAKE_MODE: 'hang' });
  var ms = Date.now() - t0;
  assert.strictEqual(r.code, 1, r.stderr);
  assert.ok(ms < 12000, 'cut near --timeout 3 s, not after the 60 s hang: ' + ms + ' ms');
  assert.match(r.stdout + r.stderr, /collector gave no answer within \d+s/);
});

test('a step with "settle": 1 keeps its first read (a state that lasts only a few seconds)', { skip: SH }, function () {
  var d = setup({ proto: 'bgp', steps: [{ name: 'quick', node: 'r1', run: 'true', settle: 1 }, { name: 'later', run: 'none' }] });
  var r = capture(d, ['--settle', '3', '--timeout', '15'], { FAKE_MODE: 'slow' });
  assert.strictEqual(r.code, 0, r.stderr);
  assert.ok('noise' in frame(d, 1).r1, 'frame1 is the first read, taken while the state still changes');
  assert.ok(!('noise' in frame(d, 2).r1), 'frame2 waited for --settle 3');
});

test('a step with no command still waits its "wait" before the first read', { skip: SH }, function () {
  var d = setup({ proto: 'bgp', steps: [{ name: 'later', run: 'none', wait: 2 }] });
  var t0 = Date.now();
  var r = capture(d);
  assert.strictEqual(r.code, 0, r.stderr);
  assert.ok(Date.now() - t0 >= 2000, 'waited ' + (Date.now() - t0) + ' ms');
});

test('a failed command stops the run: later steps are not run', { skip: SH }, function () {
  var d = setup(STEPS);
  var r = capture(d, [], { FAKE_DOCKER_EXIT: '1' });
  assert.strictEqual(r.code, 1);
  assert.match(r.stderr, /the command failed on r1/);
  assert.strictEqual(lines(path.join(d, 'docker.log')).length, 1);
  assert.deepStrictEqual(outFiles(d), ['INCOMPLETE.txt', 'captions.json', 'frame1.json']);
  assert.match(fs.readFileSync(path.join(d, 'out', 'INCOMPLETE.txt'), 'utf8'), /stopped after 1 of 3 step/);
});

test('a command that floods more than 64MB of output is killed, not left to grow without limit', { skip: SH }, function () {
  var d = setup(STEPS);
  var r = capture(d, [], { FAKE_DOCKER_FLOOD: '1' });
  assert.strictEqual(r.code, 1);
  assert.match(r.stderr, /produced more than 64MB of output and was killed/);
});

test('a lab that cannot be read stops the run before any command', { skip: SH }, function () {
  var d = setup(STEPS);
  var r = capture(d, ['--timeout', '1'], { FAKE_MODE: 'fail' });
  assert.strictEqual(r.code, 1);
  assert.match(r.stderr, /cannot read the lab: collector exited 4: cannot reach docker/);
  assert.deepStrictEqual(lines(path.join(d, 'docker.log')), []);
  assert.deepStrictEqual(outFiles(d), []);
});

test('a step\'s command that already ran is called out when the lab cannot be read afterwards', { skip: SH }, function () {
  var d = setup({ steps: [{ name: 'write', node: 'r1', run: 'true' }, { name: 'after', run: 'none' }] });
  var r = capture(d, ['--timeout', '1'], { FAKE_MODE: 'fail' });
  assert.strictEqual(r.code, 1);
  assert.strictEqual(lines(path.join(d, 'docker.log')).length, 1, 'the first step\'s command did run');
  assert.deepStrictEqual(outFiles(d), []);
  assert.match(r.stderr, /1 step\(s\)' command already ran against the lab/);
});

test('a step\'s command that already ran is called out even when an earlier step had no command', { skip: SH }, function () {
  var d = setup({ steps: [{ name: 'start', run: 'none' }, { name: 'write', node: 'r1', run: 'true' }] });
  var r = capture(d, ['--timeout', '1'], { FAKE_MODE: 'fail_after_cmd' });
  assert.strictEqual(r.code, 1);
  assert.strictEqual(lines(path.join(d, 'docker.log')).length, 1, 'the second step\'s command did run');
  assert.deepStrictEqual(outFiles(d), ['INCOMPLETE.txt', 'captions.json', 'frame1.json']);
  assert.match(r.stderr, /1 step\(s\)' command already ran against the lab/);
});

test('an empty {} read (no nodes at all) is never a settled frame', { skip: SH }, function () {
  var d = setup({ steps: [{ name: 'only', run: 'none' }] });
  var r = capture(d, ['--timeout', '1'], { FAKE_MODE: 'empty' });
  assert.strictEqual(r.code, 1, r.stderr);
  assert.match(r.stderr, /collector output has no nodes/);
  assert.deepStrictEqual(outFiles(d), []);
});

test('nx_unread "error" is never a settled frame, same as "timeout"', { skip: SH }, function () {
  var d = setup({ steps: [{ name: 'only', run: 'none' }] });
  var r = capture(d, ['--timeout', '1'], { FAKE_MODE: 'unread-error' });
  assert.strictEqual(r.code, 1, r.stderr);
  assert.match(r.stderr, /NOT settled within 1s/);
  assert.match(r.stderr, /itself unread on r1/, 'says which node is the one that never answers, not just that one does');
});

test('nx_unread "unavailable" (the container runtime itself unreachable) is never a settled frame, same as "error"', { skip: SH }, function () {
  var d = setup({ steps: [{ name: 'only', run: 'none' }] });
  var r = capture(d, ['--timeout', '1'], { FAKE_MODE: 'unread-unavailable' });
  assert.strictEqual(r.code, 1, r.stderr);
  assert.match(r.stderr, /NOT settled within 1s/);
  assert.match(r.stderr, /itself unread on r1/, 'says which node is the one that never answers, not just that one does');
});

test('nx_unread "stopped" (a deliberately-down router) DOES settle - that is a real lab state, not a failure', { skip: SH }, function () {
  var d = setup({ steps: [{ name: 'only', run: 'none' }] });
  var r = capture(d, ['--timeout', '5'], { FAKE_MODE: 'stopped' });
  assert.strictEqual(r.code, 0, r.stderr);
  assert.strictEqual(frame(d, 1).r1.nx_unread, 'stopped');
});

test('an unsettled frame prefers an earlier genuinely-read answer over a later nx_unread one', { skip: SH }, function () {
  var d = setup({ steps: [{ name: 'only', run: 'none' }] });
  var r = capture(d, ['--interval', '0.1', '--settle', '5', '--timeout', '1'], { FAKE_MODE: 'good_then_error' });
  assert.strictEqual(r.code, 1, r.stderr);
  assert.match(r.stderr, /NOT settled within 1s/);
  assert.deepStrictEqual(frame(d, 1), { r1: { applied: 1 } }, 'kept the one genuinely-read answer, not the later nx_unread one');
  var caps = JSON.parse(fs.readFileSync(path.join(d, 'out', 'captions.json'), 'utf8'));
  assert.strictEqual(caps[0].unreadInLast, undefined, 'a better read was available and used, so no unreadInLast flag');
});

test('a timed-out collector\'s whole process group is killed, not just the collector itself', { skip: SH }, function () {
  var d = setup({ steps: [{ name: 'only', run: 'none' }] });
  var r = capture(d, ['--interval', '0.5', '--settle', '2', '--timeout', '1'], { FAKE_MODE: 'hang_with_grandchild' });
  assert.strictEqual(r.code, 1, r.stderr);
  assert.match(r.stderr, /collector gave no answer within/);
  var pidFile = path.join(d, 'grandchild.pid');
  for (var w = 0; w < 20 && !fs.existsSync(pidFile); w++) require('child_process').execSync('sleep 0.1');
  assert.ok(fs.existsSync(pidFile), 'the grandchild should have had time to start and write its pid (collect.log: ' +
    (fs.existsSync(path.join(d, 'collect.log')) ? fs.readFileSync(path.join(d, 'collect.log'), 'utf8') : '(none)') + ')');
  var pid = Number(fs.readFileSync(pidFile, 'utf8').trim());
  assert.ok(pid > 0);
  var alive = true;
  for (var i = 0; i < 20 && alive; i++) {
    try { process.kill(pid, 0); } catch (e) { alive = false; }
    if (alive) require('child_process').execSync('sleep 0.1');
  }
  assert.strictEqual(alive, false, 'the collector\'s own grandchild (pid ' + pid + ') should not outlive the timed-out collector');
});

test('SIGTERM mid-run cleans up this run\'s own work dir, with the conventional 143 exit code', { skip: SH }, async function () {
  var d = setup({ steps: [{ name: 'only', run: 'none' }] });
  var child = cp.spawn(process.execPath, [SCRIPT, path.join(d, 'lab.clab.yml'), path.join(d, 'steps.json'), path.join(d, 'out')].concat(FAST, ['--interval', '1', '--settle', '2', '--timeout', '30']), {
    cwd: d, env: Object.assign({}, process.env, { PATH: path.join(d, 'bin'), FAKE_DIR: d, FAKE_MODE: 'hang' })
  });
  var work;
  for (var i = 0; i < 50 && !work; i++) {
    var c = lines(path.join(d, 'collect.log'));
    if (c.length) work = path.dirname(c[0].tmpdir);
    else await new Promise(function (r) { setTimeout(r, 100); });
  }
  assert.ok(work, 'the collector should have started and reported its work dir');
  assert.ok(fs.existsSync(work), 'the work dir should exist while the run is in flight');
  child.kill('SIGTERM');
  var exitInfo = await new Promise(function (resolve) { child.on('close', function (code, signal) { resolve({ code: code, signal: signal }); }); });
  assert.strictEqual(exitInfo.code, 143, JSON.stringify(exitInfo));
  assert.strictEqual(fs.existsSync(work), false, 'the work dir should be removed, same as a normal stop');
});

test('SIGTERM mid-run writes INCOMPLETE.txt too, same as a run that stops on its own, once a frame is already saved', { skip: SH }, async function () {
  var d = setup({ steps: [{ name: 'a', run: 'none' }, { name: 'b', node: 'r1', run: 'true' }] });
  var child = cp.spawn(process.execPath, [SCRIPT, path.join(d, 'lab.clab.yml'), path.join(d, 'steps.json'), path.join(d, 'out')].concat(FAST, ['--interval', '1', '--settle', '2', '--timeout', '30']), {
    cwd: d, env: Object.assign({}, process.env, { PATH: path.join(d, 'bin'), FAKE_DIR: d, FAKE_MODE: 'hang_after_cmd' })
  });
  var frame1 = path.join(d, 'out', 'frame1.json');
  for (var i = 0; i < 100 && !fs.existsSync(frame1); i++) await new Promise(function (r) { setTimeout(r, 100); });
  assert.ok(fs.existsSync(frame1), 'step a should have settled and saved its frame before step b starts hanging');
  child.kill('SIGTERM');
  var exitInfo = await new Promise(function (resolve) { child.on('close', function (code, signal) { resolve({ code: code, signal: signal }); }); });
  assert.strictEqual(exitInfo.code, 143, JSON.stringify(exitInfo));
  assert.match(fs.readFileSync(path.join(d, 'out', 'INCOMPLETE.txt'), 'utf8'), /stopped after 1 of 2 step/);
});

test('SIGINT mid-run under --force also brings captions.json and the frame*.json down to what this run actually captured', { skip: SH }, async function () {
  var d = setup({ steps: [
    { name: 'a', node: 'r1', run: 'true' }, { name: 'b', node: 'r1', run: 'true' },
    { name: 'c', node: 'r1', run: 'true' }, { name: 'd', node: 'r1', run: 'true' }
  ] });
  var r = capture(d, []);
  assert.strictEqual(r.code, 0, r.stderr);
  assert.deepStrictEqual(outFiles(d), ['captions.json', 'frame1.json', 'frame2.json', 'frame3.json', 'frame4.json']);
  fs.writeFileSync(path.join(d, 'steps.json'), JSON.stringify({ steps: [
    { name: 'a', node: 'r1', run: 'true' }, { name: 'b', node: 'r1', run: 'true' }, { name: 'c', node: 'r1', run: 'true' }
  ] }));
  // the fake collector's docker-call count is cumulative across both capture() calls in this same directory -
  // reset it so FAKE_HANG_AFTER counts only this second run's own commands, not the first run's 4 as well
  try { fs.unlinkSync(path.join(d, 'docker.log')); } catch (e) {}
  try { fs.unlinkSync(path.join(d, 'k.json')); } catch (e) {}
  var child = cp.spawn(process.execPath, [SCRIPT, path.join(d, 'lab.clab.yml'), path.join(d, 'steps.json'), path.join(d, 'out'), '--force'].concat(FAST, ['--interval', '1', '--settle', '2', '--timeout', '30']), {
    cwd: d, env: Object.assign({}, process.env, { PATH: path.join(d, 'bin'), FAKE_DIR: d, FAKE_MODE: 'hang_after_cmd', FAKE_HANG_AFTER: '2' })
  });
  var childOut = '';
  child.stdout.on('data', function (c) { childOut += c; });
  child.stderr.on('data', function (c) { childOut += c; });
  // frame2.json can already exist as a leftover from the first (4-step) run, so its mere presence on disk is not
  // a reliable signal that this second run has reached it - wait for this run's own log line instead
  for (var i = 0; i < 100 && !/frame2\.json (settled|NOT settled)/.test(childOut); i++) await new Promise(function (res) { setTimeout(res, 100); });
  assert.match(childOut, /frame2\.json (settled|NOT settled)/, 'steps a and b should have settled before step c starts hanging');
  child.kill('SIGINT');
  var exitInfo = await new Promise(function (resolve) { child.on('close', function (code, signal) { resolve({ code: code, signal: signal }); }); });
  assert.strictEqual(exitInfo.code, 130, JSON.stringify(exitInfo));
  assert.deepStrictEqual(outFiles(d), ['INCOMPLETE.txt', 'captions.json', 'frame1.json', 'frame2.json'], 'the stale frame3.json/frame4.json from the previous (longer) run must be gone too');
  var caps = JSON.parse(fs.readFileSync(path.join(d, 'out', 'captions.json'), 'utf8'));
  assert.deepStrictEqual(caps.map(function (c) { return c.frame; }), ['frame1.json', 'frame2.json'], 'captions.json must list exactly what this run captured, not the previous run\'s 4');
  assert.match(fs.readFileSync(path.join(d, 'out', 'INCOMPLETE.txt'), 'utf8'), /stopped after 2 of 3 step/);
});

test('SIGINT mid-run still cleans up the work dir and exits 130 even when finalizeRun itself cannot write captions.json', { skip: SH }, async function () {
  var d = setup({ steps: [{ name: 'a', run: 'none' }, { name: 'b', node: 'r1', run: 'true' }] });
  var child = cp.spawn(process.execPath, [SCRIPT, path.join(d, 'lab.clab.yml'), path.join(d, 'steps.json'), path.join(d, 'out')].concat(FAST, ['--interval', '1', '--settle', '2', '--timeout', '30']), {
    cwd: d, env: Object.assign({}, process.env, { PATH: path.join(d, 'bin'), FAKE_DIR: d, FAKE_MODE: 'hang_after_cmd' })
  });
  var frame1 = path.join(d, 'out', 'frame1.json');
  for (var i = 0; i < 100 && !fs.existsSync(frame1); i++) await new Promise(function (r) { setTimeout(r, 100); });
  assert.ok(fs.existsSync(frame1), 'step a should have settled and saved its frame before step b starts hanging');
  // a directory named captions.json where finalizeRun's own write would go - fs.writeFileSync on a directory throws
  // EISDIR, standing in for any write failure (full disk, unwritable out-dir) without needing root/permission tricks
  fs.mkdirSync(path.join(d, 'out', 'captions.json'));
  var work;
  var c = lines(path.join(d, 'collect.log'));
  if (c.length) work = path.dirname(c[0].tmpdir);
  assert.ok(work, 'the collector should have started and reported its work dir');
  child.kill('SIGINT');
  var exitInfo = await new Promise(function (resolve) { child.on('close', function (code, signal) { resolve({ code: code, signal: signal }); }); });
  assert.strictEqual(exitInfo.code, 130, JSON.stringify(exitInfo));
  assert.strictEqual(fs.existsSync(work), false, 'the work dir should still be removed even though finalizeRun itself failed');
  assert.ok(fs.statSync(path.join(d, 'out', 'captions.json')).isDirectory(), 'left alone - the failed write must not have been papered over');
});

test('a --settle/--interval/--timeout combination that can never settle is refused upfront', function () {
  var d = setup({ steps: [{ name: 'only', run: 'none' }] });
  var r = capture(d, ['--interval', '5', '--timeout', '3', '--settle', '2']);
  assert.strictEqual(r.code, 2, r.stderr);
  assert.match(r.stderr, /step 1 \("only"\) can never settle/);
  assert.deepStrictEqual(outFiles(d), []);
  // a step's own "settle" override is checked too
  d = setup({ steps: [{ name: 'a', run: 'none', settle: 10 }] });
  r = capture(d, ['--interval', '1', '--timeout', '3']);
  assert.strictEqual(r.code, 2, r.stderr);
  assert.match(r.stderr, /step 1 \("a"\) can never settle/);
});

test('--settle 1 (keep the first read) never needs the never-settle check, however small --timeout is', { skip: SH }, function () {
  var d = setup({ steps: [{ name: 'a', run: 'none', settle: 1 }] });
  var r = capture(d, ['--interval', '5', '--timeout', '1']);
  assert.notStrictEqual(r.code, 2, r.stderr);
});

test('a single slow collector round longer than --timeout is reported clearly, not as a broken lab', { skip: SH }, function () {
  var d = setup({ steps: [{ name: 'only', run: 'none' }] });
  var r = capture(d, ['--interval', '0.5', '--settle', '2', '--timeout', '1'], { FAKE_MODE: 'hang' });
  assert.strictEqual(r.code, 1, r.stderr);
  assert.match(r.stderr, /collector gave no answer within 1s \(raise --timeout.*not necessarily a broken lab\)/);
});

test('bad steps are refused before anything runs', function () {
  [
    [{ steps: [{ name: 'a', node: 'r9', run: 'true' }] }, /node "r9" is not in the topology/],
    [{ steps: [{ name: 'a', run: 'true' }] }, /a command needs a "node"/],
    [{ steps: [{ name: 'a', node: 'r1', run: 'none' }] }, /"node" is given but "run" is "none"/],
    [{ steps: [{ name: 'a', run: 'none' }, { name: 'a', run: 'none' }] }, /used twice/],
    [{ steps: [{ name: 'a', run: 'none', cmd: 'x' }] }, /unknown key "cmd"/],
    [{ steps: [] }, /non-empty "steps"/],
    [{ proto: 'isis', steps: [{ name: 'a', run: 'none' }] }, /proto must be one of/],
    [{ title: ' ', steps: [{ name: 'a', run: 'none' }] }, /"title" must be a text of 1 to 120 characters/],
    ['{ not json', /cannot read steps file/]
  ].forEach(function (c) {
    var d = setup(c[0]);
    var r = capture(d);
    assert.strictEqual(r.code, 2, JSON.stringify(c[0]));
    assert.match(r.stderr, c[1]);
    assert.deepStrictEqual(lines(path.join(d, 'docker.log')), []);
    assert.deepStrictEqual(lines(path.join(d, 'collect.log')), []);
    assert.ok(!fs.existsSync(path.join(d, 'out')));
  });
});

test('a step named "constructor" (or another Object.prototype property) is not mistaken for a duplicate name', { skip: SH }, function () {
  var d = setup({ steps: [{ name: 'constructor', run: 'none' }, { name: 'toString', run: 'none' }] });
  var r = capture(d);
  assert.strictEqual(r.code, 0, r.stderr);
  assert.deepStrictEqual(outFiles(d), ['captions.json', 'frame1.json', 'frame2.json']);
});

test('topology.nodes given as a list (not a mapping) is refused with a clear message, not silently read as indexes', function () {
  var d = setup({ steps: [{ name: 'a', run: 'none' }] });
  fs.writeFileSync(path.join(d, 'lab.clab.yml'), 'name: lab1\ntopology:\n  nodes:\n    - r1\n    - r2\n');
  var r = capture(d);
  assert.strictEqual(r.code, 2, r.stderr);
  assert.match(r.stderr, /topology\.nodes must be a mapping of node name to its settings, not a list/);
  assert.ok(!fs.existsSync(path.join(d, 'out')));
});

test('frames already in out-dir are kept unless --force', { skip: SH }, function () {
  var d = setup({ steps: [{ name: 'a', run: 'none' }] });
  fs.mkdirSync(path.join(d, 'out'));
  fs.writeFileSync(path.join(d, 'out', 'frame1.json'), 'old');
  var r = capture(d);
  assert.strictEqual(r.code, 2);
  assert.match(r.stderr, /already in out-dir \(use --force to replace\): frame1.json/);
  assert.strictEqual(fs.readFileSync(path.join(d, 'out', 'frame1.json'), 'utf8'), 'old');
  r = capture(d, ['--force']);
  assert.strictEqual(r.code, 0, r.stderr);
  assert.strictEqual(frame(d, 1).r1.applied, 0);
});

test('an INCOMPLETE.txt alone (no frames/captions) also blocks a rerun without --force', { skip: SH }, function () {
  var d = setup({ steps: [{ name: 'a', run: 'none' }] });
  fs.mkdirSync(path.join(d, 'out'));
  fs.writeFileSync(path.join(d, 'out', 'INCOMPLETE.txt'), 'old');
  var r = capture(d);
  assert.strictEqual(r.code, 2);
  assert.match(r.stderr, /already in out-dir \(use --force to replace\): INCOMPLETE\.txt/);
});

test('--force into a smaller run than before removes only this run\'s own stale frame*.json, and a stale INCOMPLETE.txt', { skip: SH }, function () {
  var d = setup(STEPS);
  var r = capture(d, [], { FAKE_DOCKER_EXIT: '1' });   // step 2's command fails -> stops after 1 frame, writes INCOMPLETE.txt
  assert.strictEqual(r.code, 1, r.stderr);
  assert.deepStrictEqual(outFiles(d), ['INCOMPLETE.txt', 'captions.json', 'frame1.json']);
  fs.writeFileSync(path.join(d, 'steps.json'), JSON.stringify({ steps: [{ name: 'a', run: 'none' }] }));
  r = capture(d, ['--force']);
  assert.strictEqual(r.code, 0, r.stderr);
  assert.deepStrictEqual(outFiles(d), ['captions.json', 'frame1.json']);
});

test('--force that captures no frame at all leaves the previous out-dir untouched', { skip: SH }, function () {
  var d = setup(STEPS);
  var r = capture(d, ['--walkthrough']);
  assert.strictEqual(r.code, 0, r.stderr);
  var before = outFiles(d);
  assert.deepStrictEqual(before, ['captions.json', 'frame1.json', 'frame2.json', 'frame3.json', 'walkthrough.json']);
  var beforeCaptions = fs.readFileSync(path.join(d, 'out', 'captions.json'), 'utf8');
  var beforeFrame3 = fs.readFileSync(path.join(d, 'out', 'frame3.json'), 'utf8');
  fs.writeFileSync(path.join(d, 'steps.json'), JSON.stringify({ steps: [{ name: 'a', run: 'none' }] }));
  r = capture(d, ['--force', '--timeout', '1'], { FAKE_MODE: 'fail' });
  assert.strictEqual(r.code, 1);
  assert.deepStrictEqual(outFiles(d), before, 'a run that captured 0 frames must not remove anything from the previous out-dir');
  assert.strictEqual(fs.readFileSync(path.join(d, 'out', 'captions.json'), 'utf8'), beforeCaptions);
  assert.strictEqual(fs.readFileSync(path.join(d, 'out', 'frame3.json'), 'utf8'), beforeFrame3);
});

test('--force never removes a previous captions.json entry that is not one of this tool\'s own frame<N>.json files', { skip: SH }, function () {
  var d = setup(STEPS);
  var r = capture(d, []);
  assert.strictEqual(r.code, 0, r.stderr);
  // a hand-edited captions.json can list anything - this tool itself only ever writes frameN.json entries
  var caps = JSON.parse(fs.readFileSync(path.join(d, 'out', 'captions.json'), 'utf8'));
  caps.push({ frame: 'notes.json', name: 'notes' }, { frame: 'walkthrough.json', name: 'walkthrough' });
  fs.writeFileSync(path.join(d, 'out', 'captions.json'), JSON.stringify(caps));
  fs.writeFileSync(path.join(d, 'out', 'notes.json'), 'my own notes');
  fs.writeFileSync(path.join(d, 'out', 'walkthrough.json'), '{"edited": true}');
  fs.writeFileSync(path.join(d, 'steps.json'), JSON.stringify({ steps: [{ name: 'a', run: 'none' }] }));
  r = capture(d, ['--force']);
  assert.strictEqual(r.code, 0, r.stderr);
  assert.strictEqual(fs.readFileSync(path.join(d, 'out', 'notes.json'), 'utf8'), 'my own notes');
  assert.strictEqual(fs.readFileSync(path.join(d, 'out', 'walkthrough.json'), 'utf8'), '{"edited": true}');
  assert.deepStrictEqual(outFiles(d), ['captions.json', 'frame1.json', 'notes.json', 'walkthrough.json']);
});

test('--walkthrough also writes a draft walkthrough of the frames, and keeps a walkthrough.json that is already there', { skip: SH }, function () {
  var d = setup(STEPS);
  var r = capture(d, ['--walkthrough']);
  assert.strictEqual(r.code, 0, r.stderr);
  assert.deepStrictEqual(outFiles(d), ['captions.json', 'frame1.json', 'frame2.json', 'frame3.json', 'walkthrough.json']);
  var s = JSON.parse(fs.readFileSync(path.join(d, 'out', 'walkthrough.json'), 'utf8'));
  assert.deepStrictEqual(s, { walkthrough: '0.1', title: 'lab1', lang: 'en', source: 'observed', topology: '../lab.clab.yml', scenes: [
    { id: 's1', title: 'steady', caption: '', state: 'frame1.json' },
    { id: 's2', title: 'lp 150', caption: '', state: 'frame2.json' },
    { id: 's3', title: 'r2 eth1 down', caption: '', state: 'frame3.json' }] });
  fs.writeFileSync(path.join(d, 'out', 'walkthrough.json'), '{"edited": true}');
  r = capture(d, ['--walkthrough', '--force']);
  assert.strictEqual(r.code, 0, r.stderr);
  assert.match(r.stderr, /walkthrough\.json is already in .*: kept as it is/);
  assert.strictEqual(fs.readFileSync(path.join(d, 'out', 'walkthrough.json'), 'utf8'), '{"edited": true}');
  // without --walkthrough nothing more is written
  d = setup(STEPS); r = capture(d);
  assert.deepStrictEqual(outFiles(d), ['captions.json', 'frame1.json', 'frame2.json', 'frame3.json']);
});

test('--dry-run prints the commands and runs nothing', function () {
  var d = setup(STEPS);
  var r = capture(d, ['--dry-run']);
  assert.strictEqual(r.code, 0, r.stderr);
  assert.match(r.stderr, /frame2 "lp 150": docker exec clab-lab1-r1 sh -c /);
  assert.match(r.stderr, /frame3 "r2 eth1 down": docker exec clab-lab1-r2 sh -c 'ip link set eth1 down'/);
  assert.deepStrictEqual(lines(path.join(d, 'docker.log')), []);
  assert.deepStrictEqual(lines(path.join(d, 'collect.log')), []);
  assert.ok(!fs.existsSync(path.join(d, 'out')));
});

test('the xray-ospf recording steps check out against their topology', function () {
  var out = fs.mkdtempSync(path.join(os.tmpdir(), 'nx-capture-test-'));
  var r = cp.spawnSync(process.execPath, [SCRIPT, path.join(ROOT, 'demo/capture/xray-ospf/xray-ospf.clab.yml'),
    path.join(ROOT, 'demo/capture/xray-ospf.steps.json'), path.join(out, 'o'), '--dry-run'], { encoding: 'utf8', env: Object.assign({}, process.env, { PATH: '' }) });
  assert.strictEqual(r.status, 0, r.stderr);
  assert.match(r.stderr, /lab=xray-ospf proto=ospf steps=4/);
  assert.strictEqual((r.stderr.match(/docker exec clab-xray-ospf-r2 sh -c /g) || []).length, 2);
});

test('the q21-bgp-lp example steps check out against its topology', function () {
  var out = fs.mkdtempSync(path.join(os.tmpdir(), 'nx-capture-test-'));
  var r = cp.spawnSync(process.execPath, [SCRIPT, path.join(ROOT, 'examples/q21-bgp-lp/q21.clab.yml'),
    path.join(ROOT, 'demo/capture/q21-bgp-lp.steps.json'), path.join(out, 'o'), '--dry-run'], { encoding: 'utf8', env: Object.assign({}, process.env, { PATH: '' }) });
  assert.strictEqual(r.status, 0, r.stderr);
  assert.match(r.stderr, /lab=q21-bgp-lp proto=bgp steps=4/);
  assert.strictEqual((r.stderr.match(/docker exec clab-q21-bgp-lp-r1 sh -c /g) || []).length, 3);
});

test('parseStates and stateKey', function () {
  assert.deepStrictEqual(cf.parseStates('window.LIVE_STATES = {"r1":{"a":1}};\nwindow.LIVE_WATCH = true;\n'), { r1: { a: 1 } });
  assert.strictEqual(cf.parseStates('window.OTHER = 1;\n'), null);
  assert.strictEqual(cf.stateKey({ b: 1, a: { y: 2, x: 1 } }), cf.stateKey({ a: { x: 1, y: 2 }, b: 1 }));
  assert.strictEqual(cf.stateKey({ r1: { a: 1, nx_stale_since: 5 } }), cf.stateKey({ r1: { a: 1, nx_stale_since: 9 } }));
  assert.notStrictEqual(cf.stateKey({ r1: { a: 1 } }), cf.stateKey({ r1: { a: 2 } }));
});

test('the draft Walkthrough\'s title: the steps file\'s title, else --title, else the lab name (a netlab lab: its folder\'s name)', function () {
  var d = fs.mkdtempSync(path.join(os.tmpdir(), 'nx-capture-title-'));
  var plain = path.join(d, 'q1', 'lab.clab.yml'), nl = path.join(d, '5-local-preference', 'clab.yml'), nl2 = path.join(d, 'policy-lab', 'clab.yml');
  [plain, nl, nl2].forEach(function (f) { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, TOPO); });
  fs.writeFileSync(path.join(path.dirname(nl2), 'topology.yml'), 'module: [ bgp ]\n');   // netlab's own file next to its clab.yml
  assert.strictEqual(cf.draftTitle('From the steps', 'From the argument', 'lab1', plain), 'From the steps');
  assert.strictEqual(cf.draftTitle(undefined, 'From the argument', 'ml-8', nl), 'From the argument');
  assert.strictEqual(cf.draftTitle(undefined, '', 'lab1', plain), 'lab1');
  assert.strictEqual(cf.draftTitle(undefined, '', 'ml-8', nl), '5-local-preference');   // netlab's inside name
  assert.strictEqual(cf.draftTitle(undefined, '', 'mylab', nl2), 'policy-lab');          // a netlab topology.yml next to it
  assert.strictEqual(cf.draftWalkthrough('T', 'lab.clab.yml', [{ frame: 'frame1.json', name: 'a', settled: true }]).title, 'T');
});

test('--title needs a text', function () {
  var r = cp.spawnSync(process.execPath, [SCRIPT, 'a.clab.yml', 'b.json', 'out', '--title'], { encoding: 'utf8', timeout: 10000 });
  assert.strictEqual(r.status, 2);
  assert.match(r.stderr, /--title needs a text of 1 to 120 characters/);
});
