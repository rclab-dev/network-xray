#!/usr/bin/env node
// capture-frames.js — record replay frames from a running containerlab lab (Node built-ins only)
//
//   node scripts/capture-frames.js <topo.clab.yml> <steps.json> <out-dir> [options]
//
// For each step in <steps.json>, in order:
//   1. run the step's command on its node (docker exec clab-<lab>-<node> sh -c '<run>'), or nothing for "none"
//   2. read the lab with the collector (clab-xray-collect.js, one round) every --interval seconds until the
//      state has been the same --settle reads in a row (or --timeout passes)
//   3. write <out-dir>/frame<N>.json (the window.LIVE_STATES object the replay pages use)
// At the end <out-dir>/captions.json lists each frame with its step name. With --walkthrough, <out-dir>/walkthrough.json is a draft
// walkthrough (WALKTHROUGH-CONTRACT.md: one scene per frame, labelled observed) to edit and play with scripts/xray-walkthrough.js.
//
// The only commands that change the lab are the ones in the steps file. To read the state, the collector also runs
// its own read-only commands on every node (FRR: vtysh show ...; Cisco IOS: an SSH login, terminal settings and
// show ...). Everything is checked (steps, nodes, out-dir) before the first command runs. The collector writes into
// a private temporary folder that is removed afterwards; nothing else is written. A step that does not settle in
// time (--timeout, collector reads included) is saved as the best read seen (an earlier genuinely-read state over
// a later one the collector could not read at all), marked "settled": false, and the next step still runs; the
// exit code is 1 at the end. If the lab cannot be read at all, no further step is run (exit 1).
//
// steps.json:
//   { "proto": "bgp",
//     "steps": [ { "name": "steady", "run": "none" },
//                { "name": "r1 eth1 down", "node": "r1", "run": "ip link set eth1 down", "wait": 3 } ] }
//   wait = seconds to wait before the first read: after the command, or on a "none" step from its start
//          (default: --min-wait after a command, 0 on a "none" step)
//   settle = this step's --settle (e.g. 1 = keep the first read: a state that lasts only a few seconds, such as an
//            OSPF adjacency that is coming back; the caption should then say "the first read", not a settled state)
'use strict';
var fs = require('fs');
var os = require('os');
var path = require('path');
var cp = require('child_process');
var parseYaml = require('./check-example-topologies.js').parseYaml;

var ROOT = path.resolve(__dirname, '..');
var ME = 'capture-frames.js';
var SAFE_NAME = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,62}$/;
var FRAME_FILE_NAME = /^frame\d+\.json$/;   // the only name shape this tool itself ever writes as a frame
var PROTOS = ['ospf', 'bgp', 'static'];
// the collectors and the parsers clab-collect.js requires next to itself (test/collector-copies.test.js checks the list)
var COLLECTOR_SCRIPTS = ['clab-collect.js', 'clab-srl-collect.js', 'clab-iosxe-collect.js', 'policy-parse.js'];
var IGNORE_KEYS = ['nx_stale_since', 'up_down'];   // change on every read, not part of the state: a router's stale time /
                                                    // a BGP session's up / down timer (bgp_neighbors[].up_down "00:02:09")

var USAGE = 'usage: node scripts/capture-frames.js <topo.clab.yml> <steps.json> <out-dir> [options]\n' +
  '  record one replay frame (frameN.json) per step from a running lab, plus captions.json\n' +
  '  --proto <p>         ospf | bgp | static (default: "proto" in the steps file, else ospf)\n' +
  '  --interval <secs>   seconds between reads while waiting for the state to settle (default: 2)\n' +
  '  --settle <n>        the same state this many reads in a row = settled (default: 3)\n' +
  '  --timeout <secs>    longest wait for one step to settle, collector reads included (default: 90);\n' +
  '                      a step that does not settle is saved as the best read seen (an earlier genuinely-read\n' +
  '                      state over a later one that could not be read at all), the next step still runs,\n' +
  '                      and the exit code is 1 at the end\n' +
  '  --min-wait <secs>   wait after a step\'s command before the first read (default: 3; a step\'s "wait" wins)\n' +
  '  --collector <cmd>   collector command, run as <cmd> <topo> <dir> <proto> --exclude-mgmt\n' +
  '                      (default: node clab-xray-collect.js)\n' +
  '  --force             replace frame*.json / captions.json already in <out-dir>; a frame left over from a\n' +
  '                      longer previous run is only removed once this run has captured a frame of its own,\n' +
  '                      and only a name the previous captions.json itself listed - never any other file\n' +
  '                      (if there is a stale-looking frame*.json but no readable previous captions.json to\n' +
  '                      say so, this refuses rather than guess; move or delete <out-dir> by hand instead);\n' +
  '                      a --force run that itself stops early still removes the previous run\'s frames for any\n' +
  '                      step this run did not reach, since its own (shorter) captions.json no longer lists them\n' +
  '  --walkthrough       also write walkthrough.json, a draft Walkthrough to play with scripts/xray-walkthrough.js\n' +
  '                      (one scene per frame); a walkthrough.json already in <out-dir> is kept (your edits stay)\n' +
  '  --title <text>      the draft\'s title (a "title" in the steps file wins; default: the lab\'s name, or for a\n' +
  '                      netlab lab the name of the folder its clab.yml is in)\n' +
  '  --dry-run           check everything and print the commands, run nothing\n' +
  '  -h, --help          show this help\n' +
  '  note: a step\'s "run" command is expected to finish and exit before the next read; this tool does not\n' +
  '        detect or clean up anything it leaves running in the background (e.g. a backgrounded process)';
var HINT = "Try 'node scripts/" + ME + " --help'.";

function die(msg, code) { process.stderr.write(ME + ': ' + msg + '\n'); process.exit(code == null ? 2 : code); }
function log(msg) { process.stderr.write(msg + '\n'); }

function parseArgs(argv) {
  var o = { pos: [], proto: '', interval: 2, settle: 3, timeout: 90, minWait: 3, collector: '', force: false, dryRun: false, walkthrough: false, title: '' };
  var VALUED = ['--proto', '--interval', '--settle', '--timeout', '--min-wait', '--collector', '--title'];
  for (var i = 0; i < argv.length; i++) {
    if (argv[i] === '-h' || argv[i] === '--help') return { help: true };
    if (VALUED.indexOf(argv[i]) >= 0) i++;
  }
  function num(flag, v, min) {
    var n = Number(v);
    if (v == null || v === '' || !isFinite(n) || n < min) die(flag + ' needs a number >= ' + min + '\n' + HINT);
    return n;
  }
  for (i = 0; i < argv.length; i++) {
    var a = argv[i];
    if (a === '--proto') o.proto = argv[++i] || '';
    else if (a === '--interval') o.interval = num(a, argv[++i], 0.1);
    else if (a === '--settle') o.settle = Math.floor(num(a, argv[++i], 2));
    else if (a === '--timeout') o.timeout = num(a, argv[++i], 1);
    else if (a === '--min-wait') o.minWait = num(a, argv[++i], 0);
    else if (a === '--collector') { o.collector = argv[++i] || ''; if (!o.collector) die('--collector needs a command\n' + HINT); }
    else if (a === '--force') o.force = true;
    else if (a === '--dry-run') o.dryRun = true;
    else if (a === '--walkthrough') o.walkthrough = true;
    else if (a === '--title') { o.title = (argv[++i] || '').trim(); if (!o.title || o.title.length > 120) die('--title needs a text of 1 to 120 characters\n' + HINT); }
    else if (a.charAt(0) === '-' && a.length > 1) die('unknown option: ' + a + '\n' + HINT);
    else o.pos.push(a);
  }
  return o;
}

// the lab name and node names from the topology; the container of node n is clab-<lab>-<n>
function readTopology(file) {
  var y;
  try { y = parseYaml(fs.readFileSync(file, 'utf8')); } catch (e) { die('cannot read topology ' + file + ': ' + e.message); }
  if (!y || typeof y.name !== 'string' || !SAFE_NAME.test(y.name)) die('topology ' + file + ': no usable lab name (name:)');
  if (y.prefix != null && y.prefix !== 'clab') die('topology ' + file + ': only the default container names (clab-<lab>-<node>) are supported, not prefix: ' + JSON.stringify(y.prefix));
  if (y.topology && Array.isArray(y.topology.nodes)) die('topology ' + file + ': topology.nodes must be a mapping of node name to its settings, not a list');
  var nodes = y.topology && y.topology.nodes && typeof y.topology.nodes === 'object' ? Object.keys(y.topology.nodes) : [];
  if (!nodes.length) die('topology ' + file + ': no nodes under topology.nodes');
  return { lab: y.name, nodes: nodes };
}

function readSteps(file, nodes) {
  var j;
  try { j = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { die('cannot read steps file ' + file + ': ' + e.message); }
  var steps = Array.isArray(j) ? j : (j && j.steps);
  if (!Array.isArray(steps) || !steps.length) die('steps file ' + file + ': needs a non-empty "steps" list');
  var seen = Object.create(null);
  steps.forEach(function (s, i) {
    var where = 'steps file ' + file + ', step ' + (i + 1) + ': ';
    if (!s || typeof s !== 'object') die(where + 'must be an object');
    Object.keys(s).forEach(function (k) { if (['name', 'node', 'run', 'wait', 'settle'].indexOf(k) < 0) die(where + 'unknown key "' + k + '"'); });
    if (typeof s.name !== 'string' || !s.name.trim()) die(where + 'needs a "name"');
    if (seen[s.name]) die(where + 'the name "' + s.name + '" is used twice');
    seen[s.name] = true;
    if (typeof s.run !== 'string' || !s.run.trim()) die(where + '"run" must be a command or "none"');
    if (s.wait != null && !(typeof s.wait === 'number' && s.wait >= 0)) die(where + '"wait" must be a number of seconds');
    if (s.settle != null && !(Number.isInteger(s.settle) && s.settle >= 1)) die(where + '"settle" must be a whole number (1 or more)');
    if (s.run === 'none') { if (s.node != null) die(where + '"node" is given but "run" is "none"'); return; }
    if (typeof s.node !== 'string' || !s.node) die(where + 'a command needs a "node"');
    if (nodes.indexOf(s.node) < 0) die(where + 'node "' + s.node + '" is not in the topology (' + nodes.join(', ') + ')');
    if (!SAFE_NAME.test(s.node)) die(where + 'node name "' + s.node + '" is not a plain name');
  });
  var title = j && !Array.isArray(j) ? j.title : undefined;
  if (title != null && !(typeof title === 'string' && title.trim() && title.length <= 120)) die('steps file ' + file + ': "title" must be a text of 1 to 120 characters');
  return { proto: j && !Array.isArray(j) ? j.proto : undefined, title: title, steps: steps };
}

// window.LIVE_STATES = {...};  -> the object (null when the file holds no such line)
function parseStates(text) {
  var line = String(text).split('\n').filter(function (l) { return l.indexOf('window.LIVE_STATES = ') === 0; })[0];
  if (!line) return null;
  var v = JSON.parse(line.slice('window.LIVE_STATES = '.length).replace(/;\s*$/, ''));
  return v && typeof v === 'object' && !Array.isArray(v) ? v : null;
}

// a stable text for comparing two reads: keys sorted, IGNORE_KEYS dropped
function stateKey(v) {
  return JSON.stringify(v, function (k, x) {
    if (x && typeof x === 'object' && !Array.isArray(x)) {
      var o = {};
      Object.keys(x).sort().forEach(function (kk) { if (IGNORE_KEYS.indexOf(kk) < 0) o[kk] = x[kk]; });
      return o;
    }
    return x;
  });
}
// a read that could not get an answer at all is not a settled picture of the lab: nx_unread:'timeout' (no answer
// this round), 'error' (the collector itself failed to read it, for no specific reason) and 'unavailable' (the
// container runtime itself could not be reached - every node on the host fails the same way, not one container
// being down) are always a transient collection problem, never settled. 'stopped' (the container is not running)
// and 'device' (a node kind this tool intentionally never reads, e.g. a switch - or, from the state alone,
// indistinguishably, a node still booting) are NOT included: a deliberately-stopped router is a real, intentional
// lab state (e.g. recording a failure scenario) and must be capturable as settled, not treated as a failure forever.
var UNREAD_ALWAYS_FAILS = ['timeout', 'error', 'unavailable'];
function hasTimeout(v) { return Object.keys(v).some(function (n) { return v[n] && UNREAD_ALWAYS_FAILS.indexOf(v[n].nx_unread) >= 0; }); }
// which node(s), by name, are the reason a read is never treated as settled - some of these (an SSH login the
// node itself refuses, an answer so large the collector gives up on it) never clear up no matter how long this
// waits, so a frame that ends up saved still carrying one of these says which node, not just that one does.
function unreadNodes(v) { return Object.keys(v).filter(function (n) { return v[n] && UNREAD_ALWAYS_FAILS.indexOf(v[n].nx_unread) >= 0; }); }

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

// POSIX: spawn the child as its own process-group leader (detached) so a timeout can kill that whole group (the
// child and anything *it* spawned), not just the one process - found by the group this run itself made, never by
// name, so it only ever touches processes this run itself started. Windows has no process-group signal equivalent
// (process.kill with a negative pid is POSIX-only): kill just the child there, as before.
var GROUP_KILL = process.platform !== 'win32';
// the work dir of the run currently in flight, and the one child process currently running (collector or docker
// exec) - both null between steps. A SIGINT/SIGTERM/SIGHUP handler uses these to clean up exactly what this run
// itself started, the same thing the normal finally{} path already does when nothing interrupts it. currentRun
// (also null between steps) carries everything finalizeRun() needs, so that same handler runs the very same
// finalize - captions.json, --force's stale-frame cleanup, INCOMPLETE.txt - a signal-stopped run would otherwise
// miss or only partly do.
var currentWork = null, currentChild = null, currentRun = null;

function writeIncomplete(outDir, incompleteFile, done, total) {
  try {
    fs.writeFileSync(incompleteFile,
      'this run stopped after ' + done + ' of ' + total + ' step(s) (see the log above); a frame' +
      ' file numbered higher than ' + done + ' here, if any, is left over from an earlier --force run and is not part of this one\n');
  } catch (e) { /* best effort */ }
}

// shared by a normal end-of-run and a SIGINT/SIGTERM/SIGHUP mid-run - whichever route gets here, once this run has
// saved at least one frame of its own, the out-dir's captions.json, any stale --force leftovers and INCOMPLETE.txt
// all have to agree with what this run actually captured, not be left part-updated. A run that saved nothing
// leaves the out-dir exactly as it was (no captions.json, no stale-frame cleanup, no marker).
function finalizeRun(ctx) {
  if (!ctx.captions.length) return;
  if (ctx.oldCaptions) {
    var kept = {}; ctx.captions.forEach(function (c) { kept[c.frame] = true; });
    var removed = [];
    ctx.oldCaptions.forEach(function (c) {
      if (c && typeof c.frame === 'string' && FRAME_FILE_NAME.test(c.frame) && !kept[c.frame]) {
        try { fs.unlinkSync(path.join(ctx.outDir, c.frame)); removed.push(c.frame); } catch (e) { /* already gone, or never there */ }
      }
    });
    if (removed.length) log('--force: removed ' + removed.length + ' frame(s) from the previous run no longer in this one: ' + removed.join(', '));
  }
  try { fs.unlinkSync(ctx.incompleteFile); } catch (e) { /* not there, or already gone */ }   // our own marker, never a user file
  fs.writeFileSync(ctx.capFile, JSON.stringify(ctx.captions, null, 2) + '\n');
  // additive to captions.json above, never replacing it; written fresh whenever this run itself stops short, by
  // either route, so an older or already-complete out-dir never keeps a stale one and a signal-stopped run is no
  // longer the one case missing it
  if (ctx.stoppedEarly) writeIncomplete(ctx.outDir, ctx.incompleteFile, ctx.captions.length, ctx.stepsTotal);
}

// execFile (what this used before it needed to kill a whole process group) refused past this much stdout+stderr
// each; moving to spawn + manual buffering dropped that cap by accident - a runaway command would otherwise be
// free to fill memory instead of being killed the same way a hung one already is.
var MAX_OUTPUT = 64 * 1024 * 1024;

function run(cmd, args, opts) {
  opts = opts || {};
  return new Promise(function (resolve) {
    var child = cp.spawn(cmd, args, { env: opts.env, detached: GROUP_KILL });
    currentChild = child;
    var killed = false, overflow = false, timer = null, out = [], err = [], outBytes = 0, errBytes = 0;
    function killNow(sig) {
      try { GROUP_KILL ? process.kill(-child.pid, sig) : child.kill(sig); } catch (e) { /* already gone */ }
    }
    if (opts.timeout) {
      timer = setTimeout(function () { killed = true; killNow(opts.killSignal || 'SIGTERM'); }, opts.timeout);
    }
    child.stdout.on('data', function (c) {
      if (overflow) return;
      outBytes += c.length;
      if (outBytes > MAX_OUTPUT) { overflow = true; killNow('SIGKILL'); } else out.push(c);
    });
    child.stderr.on('data', function (c) {
      if (overflow) return;
      errBytes += c.length;
      if (errBytes > MAX_OUTPUT) { overflow = true; killNow('SIGKILL'); } else err.push(c);
    });
    child.on('error', function (e) {
      if (timer) clearTimeout(timer);
      if (currentChild === child) currentChild = null;
      resolve({ code: 1, err: e, killed: killed, stdout: '', stderr: '' });
    });
    // same caveat as the old execFile-based version: a surviving grandchild that still holds this child's stdout/
    // stderr pipe open (most likely on Windows, where only the one process above is signalled) can delay 'close'
    // indefinitely - this was already true before (execFile waits for the same event), so it is not a regression
    child.on('close', function (code, signal) {
      if (timer) clearTimeout(timer);
      if (currentChild === child) currentChild = null;
      resolve({ code: signal ? 1 : code, killed: killed, overflow: overflow, stdout: Buffer.concat(out).toString('utf8'), stderr: Buffer.concat(err).toString('utf8') });
    });
  });
}

// SIGINT (Ctrl-C) / SIGTERM / SIGHUP: clean up the one child and work dir this run started, the same as the normal
// finally{} path, before actually exiting (Node's default handling for these signals does neither). Conventional
// exit codes (128 + signal number), same as a shell would report for a process these signals actually killed.
var SIGNAL_EXIT_CODE = { SIGHUP: 129, SIGINT: 130, SIGTERM: 143 };
function cleanupAndExit(signal) {
  if (currentChild) { try { GROUP_KILL ? process.kill(-currentChild.pid, 'SIGKILL') : currentChild.kill('SIGKILL'); } catch (e) { /* already gone */ } }
  // best effort only here: a normal end-of-run lets a finalizeRun failure (e.g. disk full) propagate and fail the
  // whole run, but a signal handler must still clean up the work dir and exit with the conventional signal code
  // even when finalizeRun itself cannot write - losing those on top of whatever stopped the write would be worse
  if (currentRun) { try { finalizeRun(Object.assign({}, currentRun, { stoppedEarly: true })); } catch (e) { log('!! could not finalize the run on ' + signal + ': ' + (e && e.message || e)); } }
  if (currentWork) { try { fs.rmSync(currentWork, { recursive: true, force: true }); } catch (e) { /* best effort */ } }
  process.exit(SIGNAL_EXIT_CODE[signal] || 1);
}

// the collector writes <work>/xray-states.js and looks for the per-node collectors next to it: <work> holds links
// to the repository's copies. TMPDIR=<work>/tmp keeps its per-node files away from a collector already running.
function makeWorkDir() {
  var work = fs.mkdtempSync(path.join(os.tmpdir(), 'nx-capture-'));
  fs.mkdirSync(path.join(work, 'tmp'));
  COLLECTOR_SCRIPTS.forEach(function (f) {
    var src = path.join(ROOT, f);
    if (!fs.existsSync(src)) return;
    // a link where the system allows it; Windows without developer mode refuses symlinks (EPERM): copy instead
    try { fs.symlinkSync(src, path.join(work, f)); } catch (e) { fs.copyFileSync(src, path.join(work, f)); }
  });
  return work;
}

function collectorCommand(o, topo, work, proto) {
  var args = [topo, work, proto, '--exclude-mgmt'];
  return o.collector ? { cmd: o.collector, args: args } : { cmd: process.execPath, args: [path.join(ROOT, 'clab-xray-collect.js')].concat(args) };
}

async function readLab(o, topo, work, proto, deadline) {
  var c = collectorCommand(o, topo, work, proto), dest = path.join(work, 'xray-states.js');
  try { fs.unlinkSync(dest); } catch (e) { /* not there yet */ }
  var env = Object.assign({}, process.env, { TMPDIR: path.join(work, 'tmp') });
  // one collector round may take up to 120 s, but never past the step's --timeout
  var left = deadline ? Math.max(1000, Math.min(120000, deadline - Date.now())) : 120000;
  var r = await run(c.cmd, c.args, { env: env, timeout: left, killSignal: 'SIGKILL' });
  if (r.overflow) return { error: 'collector produced more than ' + (MAX_OUTPUT / (1024 * 1024)) + 'MB of output and was killed (its own output, not necessarily the lab, is the problem)' };
  if (r.killed) return { error: 'collector gave no answer within ' + Math.round(left / 1000) + 's (raise --timeout if one read normally takes this long - this is not necessarily a broken lab)' };
  if (r.code !== 0) return { error: 'collector exited ' + r.code + (r.stderr.trim() ? ': ' + r.stderr.trim().split('\n').pop() : '') };
  try {
    var v = parseStates(fs.readFileSync(dest, 'utf8'));
    if (!v) return { error: 'collector output has no window.LIVE_STATES' };
    if (!Object.keys(v).length) return { error: 'collector output has no nodes (an empty {}) - never treated as a settled read' };
    return { states: v };
  } catch (e) { return { error: 'cannot read collector output: ' + e.message }; }
}

// read until the same state comes back o.settle times in a row; {states, settled, reads} or {error}
async function waitSettled(o, topo, work, proto, settle) {
  var t0 = Date.now(), last = null, lastGood = null, lastKey = '', same = 0, reads = 0, lastErr = '';
  for (;;) {
    var r = await readLab(o, topo, work, proto, t0 + o.timeout * 1000);
    reads++;
    if (r.error) { lastErr = r.error; same = 0; }
    else {
      var k = stateKey(r.states);
      if (last && k === lastKey && !hasTimeout(r.states)) same++; else same = hasTimeout(r.states) ? 0 : 1;
      last = r.states; lastKey = k;
      if (!hasTimeout(r.states)) lastGood = r.states;
      if (same >= (settle || o.settle)) return { states: last, settled: true, reads: reads };
    }
    if (Date.now() - t0 + o.interval * 1000 > o.timeout * 1000) {
      // on timeout, a read carrying nx_unread (timeout/error) is never preferred over an earlier read that
      // genuinely read the lab - it would otherwise save as "the last read" an answer that is itself broken
      if (lastGood) return { states: lastGood, settled: false, reads: reads };
      return last ? { states: last, settled: false, reads: reads, unreadInLast: true, unreadNodes: unreadNodes(last) } : { error: lastErr || 'no read' };
    }
    await sleep(o.interval * 1000);
  }
}

function shq(s) { return /^[A-Za-z0-9_.\/:=@%+-]+$/.test(s) ? s : "'" + String(s).replace(/'/g, "'\\''") + "'"; }

async function main() {
  var o = parseArgs(process.argv.slice(2));
  if (o.help) { console.log(USAGE); process.exit(0); }   // release-check: ok (the --help text)
  if (o.pos.length !== 3) die('needs <topo.clab.yml> <steps.json> <out-dir>\n' + HINT);
  var topo = path.resolve(o.pos[0]), outDir = path.resolve(o.pos[2]);
  var t = readTopology(topo), s = readSteps(o.pos[1], t.nodes);
  var proto = o.proto || s.proto || 'ospf';
  if (PROTOS.indexOf(proto) < 0) die('proto must be one of ' + PROTOS.join(' | ') + ', not ' + JSON.stringify(proto));
  // --interval/--settle/--timeout (or a step's own "settle") that can never settle, even with an instant collector and
  // a perfectly steady lab: reaching N identical reads needs at least (N-1) waits of --interval before --timeout is up
  s.steps.forEach(function (st, i) {
    var settle = st.settle || o.settle;
    var minSecs = (settle - 1) * o.interval;
    if (settle > 1 && minSecs >= o.timeout) {
      die('step ' + (i + 1) + ' ("' + st.name + '") can never settle: ' + settle + ' reads in a row need at least ' +
        minSecs + 's of --interval waits alone, but --timeout is ' + o.timeout + 's; raise --timeout or lower --settle/--interval\n' + HINT);
    }
  });

  var outFiles = s.steps.map(function (_, i) { return path.join(outDir, 'frame' + (i + 1) + '.json'); });
  var capFile = path.join(outDir, 'captions.json');
  var incompleteFile = path.join(outDir, 'INCOMPLETE.txt');
  if (fs.existsSync(outDir) && !fs.statSync(outDir).isDirectory()) die('out-dir is not a directory: ' + outDir);
  if (!o.force) {
    var there = outFiles.concat(capFile, incompleteFile).filter(function (f) { return fs.existsSync(f); });
    if (there.length) die('already in out-dir (use --force to replace): ' + there.map(function (f) { return path.basename(f); }).join(', '));
  }

  var execs = s.steps.map(function (st) { return st.run === 'none' ? null : ['exec', 'clab-' + t.lab + '-' + st.node, 'sh', '-c', st.run]; });
  log('lab=' + t.lab + ' proto=' + proto + ' steps=' + s.steps.length + ' out=' + outDir);
  if (o.dryRun) {
    s.steps.forEach(function (st, i) {
      log('  frame' + (i + 1) + ' "' + st.name + '": ' + (execs[i] ? 'docker ' + execs[i].map(shq).join(' ') : '(no command)'));
    });
    var c = collectorCommand(o, topo, '<tmp>', proto);
    log('  read after each step: ' + [c.cmd].concat(c.args).map(shq).join(' '));
    return 0;
  }

  fs.mkdirSync(outDir, { recursive: true });
  // --force: read the previous run's captions.json now (its frame names are the only ones this run is ever
  // allowed to delete - never a bare frame<N>.json filename match, which would also catch a name the user put
  // there themselves, e.g. a frame0099.json of their own). The actual cleanup happens only once this run has
  // captured at least one frame of its own (see below) - a run that reads nothing leaves the previous out-dir
  // exactly as it was, rather than discarding part of it for nothing.
  var oldCaptions = null;
  if (o.force) {
    // only a frame*.json numbered beyond this run's own step count needs captions.json to say it is safe to
    // remove (see below) - one within range is simply overwritten by this run's own write, captions.json or not
    var hasStaleFrame = fs.readdirSync(outDir).some(function (f) {
      var m = /^frame(\d+)\.json$/.exec(f);
      return m && Number(m[1]) > s.steps.length;
    });
    if (fs.existsSync(capFile)) {
      try { oldCaptions = JSON.parse(fs.readFileSync(capFile, 'utf8')); if (!Array.isArray(oldCaptions)) oldCaptions = null; }
      catch (e) { oldCaptions = null; }
    }
    if (hasStaleFrame && !oldCaptions) die('--force: ' + outDir + ' has frame*.json file(s) numbered beyond this run\'s ' + s.steps.length + ' step(s), but its captions.json cannot be read - nothing was removed; move or delete the old out-dir by hand first\n' + HINT);
  }
  var work = makeWorkDir(), captions = [], unsettled = 0, code = 0, stoppedEarly = false, uncapturedChange = false;
  currentWork = work;   // so a SIGINT/SIGTERM/SIGHUP in the middle of this run can still find it to remove
  currentRun = { outDir: outDir, capFile: capFile, incompleteFile: incompleteFile, oldCaptions: oldCaptions, captions: captions, stepsTotal: s.steps.length };
  try {
    for (var i = 0; i < s.steps.length; i++) {
      var st = s.steps[i], name = 'frame' + (i + 1) + '.json';
      if (execs[i]) {
        log('[' + (i + 1) + '/' + s.steps.length + '] ' + st.name + ': ' + st.node + '$ ' + st.run);
        var r = await run('docker', execs[i], { timeout: 120000, killSignal: 'SIGKILL' });
        if (r.code !== 0) {
          // r.err means docker itself never started (e.g. ENOENT) - nothing reached the node. Anything else
          // (a non-zero exit, or the 120s kill) means the command was already running against the node, so the
          // lab may already differ from its last captured frame even though this step's own frame never got saved.
          var reachedNode = !r.err;
          log('!! the command ' + (r.overflow ? 'produced more than ' + (MAX_OUTPUT / (1024 * 1024)) + 'MB of output and was killed' : r.killed ? 'took longer than 120s and was killed' : 'failed on ' + st.node + ' (exit ' + r.code + ')' + (r.stderr.trim() ? ': ' + r.stderr.trim() : '')) +
            ' - stopping, no further step is run' + (reachedNode ? ' (the lab may already have changed - the command reached ' + st.node + ')' : ''));
          code = 1; stoppedEarly = true; uncapturedChange = reachedNode; break;
        }
        var wait = st.wait != null ? st.wait : o.minWait;
        if (wait > 0) await sleep(wait * 1000);
      } else {
        log('[' + (i + 1) + '/' + s.steps.length + '] ' + st.name + ' (no command)');
        // a step with no command may still wait before its first read (e.g. OSPF's 40 s wait timer before the DR election)
        if (st.wait > 0) await sleep(st.wait * 1000);
      }
      var w = await waitSettled(o, topo, work, proto, st.settle);
      if (w.error) {
        log('!! cannot read the lab: ' + w.error + ' - stopping, no further step is run' +
          (execs[i] ? ' (its command already ran against the lab)' : ''));
        code = 1; stoppedEarly = true; uncapturedChange = !!execs[i]; break;
      }
      fs.writeFileSync(outFiles[i], JSON.stringify(w.states) + '\n');
      var caption = { frame: name, name: st.name, settled: w.settled };
      if (w.unreadInLast) caption.unreadInLast = true;   // every read seen carried nx_unread - no better one to prefer
      captions.push(caption);
      if (!w.settled) unsettled++;
      log('   ' + name + (w.settled ? ' settled' : ' NOT settled within ' + o.timeout + 's (saved the best read seen' + (w.unreadInLast ? ', itself unread on ' + w.unreadNodes.join(', ') : '') + '; going on with the next step, exit 1 at the end)') + ' after ' + w.reads + ' read(s)');
    }
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
    currentWork = null; currentRun = null;
  }
  finalizeRun({ outDir: outDir, capFile: capFile, incompleteFile: incompleteFile, oldCaptions: oldCaptions, captions: captions, stepsTotal: s.steps.length, stoppedEarly: stoppedEarly });
  log('wrote ' + captions.length + ' frame(s)' + (captions.length ? ' + captions.json' : '') + ' to ' + outDir);
  if (uncapturedChange) {
    log('!! 1 step(s)\' command already ran against the lab (it is not back to its starting state), even though only ' +
      captions.length + ' frame(s) could be read and saved');
  }
  if (o.walkthrough && captions.length) {
    var walkthroughFile = path.join(outDir, 'walkthrough.json');
    if (fs.existsSync(walkthroughFile)) log('walkthrough.json is already in ' + outDir + ': kept as it is (not replaced)');
    else {
      fs.writeFileSync(walkthroughFile, JSON.stringify(draftWalkthrough(draftTitle(s.title, o.title, t.lab, topo), path.relative(outDir, topo), captions), null, 2) + '\n');
      log('wrote walkthrough.json (a draft: edit its titles and captions, then node scripts/xray-walkthrough.js ' + walkthroughFile + ')');
    }
  }
  if (unsettled) { log('!! ' + unsettled + ' frame(s) did not settle'); code = 1; }
  return code;
}

// a draft walkthrough (WALKTHROUGH-CONTRACT.md) of the frames: one scene per frame with the step name as its title; a frame that
// did not settle is labelled observed-unsettled
function draftWalkthrough(title, topoRel, captions) {
  return {
    walkthrough: '0.1', title: title, lang: 'en', source: 'observed', topology: topoRel.split(path.sep).join('/'),
    scenes: captions.map(function (c, i) {
      var s = { id: 's' + (i + 1), title: String(c.name).slice(0, 120), caption: '', state: c.frame };
      if (!c.settled) s.source = 'observed-unsettled';
      return s;
    }),
  };
}

// the draft's title: the steps file's "title", else --title, else the lab's name - except a lab netlab made (its
// name is an inside name such as ml-8; a netlab topology.yml next to the clab.yml), which takes its folder's name
function draftTitle(stepsTitle, argTitle, lab, topoFile) {
  if (stepsTitle) return stepsTitle.trim();
  if (argTitle) return argTitle;
  var dir = path.dirname(path.resolve(topoFile));
  if (/^ml-\d+$/.test(lab) || fs.existsSync(path.join(dir, 'topology.yml'))) return path.basename(dir);
  return lab;
}

module.exports = { parseStates: parseStates, stateKey: stateKey, draftWalkthrough: draftWalkthrough, draftTitle: draftTitle };

if (require.main === module) {
  process.on('SIGINT', function () { cleanupAndExit('SIGINT'); });
  process.on('SIGTERM', function () { cleanupAndExit('SIGTERM'); });
  process.on('SIGHUP', function () { cleanupAndExit('SIGHUP'); });
  main().then(function (c) { process.exit(c); }, function (e) { die(e && e.stack || String(e), 1); });
}
