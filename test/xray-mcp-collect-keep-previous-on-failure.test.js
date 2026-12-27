// xray-mcp-collect-keep-previous-on-failure.test.js - collect { keep_previous: true }: when the run this
// call makes fails, the state it just put aside as "previous" (renamed from the prior run's output, still
// on disk) must still be named in the error answer. Without this, the caller has no way to learn where it
// is, and the very next collect of the same lab reuses the same directory and overwrites it.
// The collector child process is stubbed (no docker/ssh), so this runs on any platform.
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var fs = require('fs');
var os = require('os');
var path = require('path');
var cp = require('child_process');

var ROOT = path.join(__dirname, '..');
var SERVER = path.join(ROOT, 'scripts', 'xray-mcp.js');

function req(id, method, params) { return JSON.stringify({ jsonrpc: '2.0', id: id, method: method, params: params }); }
function call(id, name, args) { return req(id, 'tools/call', { name: name, arguments: args }); }
function payload(reply) { return JSON.parse(reply.result.content[0].text); }

var realExecFile = cp.execFile;
var plan = [];   // one entry consumed per execFile call: 'ok' writes a minimal state, 'fail' fails the run
cp.execFile = function (file, args, opts, cb) {
  var dir = args[2];   // [clab-xray-collect.js, topo, dir, proto, '--exclude-mgmt']
  var step = plan.shift() || 'ok';
  setImmediate(function () {
    if (step === 'fail') return cb(Object.assign(new Error('failed'), { code: 1 }), '', '!! stub: made to fail\n');
    var states = { r1: { bgp_routes: [], ospf_neighbors: [], routing_table: [] } };
    fs.writeFileSync(path.join(dir, 'xray-states.js'), 'window.LIVE_STATES = ' + JSON.stringify(states) + ';\n');
    cb(null, '', '');
  });
};
test.after(function () { cp.execFile = realExecFile; });

test('a failed collect still says where the state it just kept as previous is', async function () {
  var mcp = require(SERVER);
  mcp.setAllowCollect(true);
  var dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nx-f1-'));
  try {
    var yml = path.join(dir, 'lab.clab.yml');
    fs.writeFileSync(yml, 'name: lab\n');
    var go = async function (id, a) { var r = mcp.handle(JSON.parse(call(id, 'collect', a))); return typeof r.then === 'function' ? await r : r; };

    plan = ['ok'];
    var r1 = await go(1, { topology: yml, keep_previous: true });
    assert.ok(!r1.result.isError, JSON.stringify(r1));

    plan = ['ok'];
    var r2 = await go(2, { topology: yml, keep_previous: true });
    assert.ok(!r2.result.isError, JSON.stringify(r2));
    var second = payload(r2);
    assert.ok(fs.existsSync(second.path), 'collect #2 wrote a state');
    var secondContent = fs.readFileSync(second.path, 'utf8');

    plan = ['fail'];
    var r3 = await go(3, { topology: yml, keep_previous: true });
    assert.strictEqual(r3.result.isError, true, JSON.stringify(r3));
    var err3 = payload(r3);
    assert.match(err3.error, /failed/);
    assert.ok('previous' in err3, 'the failed answer must say where collect #2\'s state is (or that there was none)');
    assert.ok(err3.previous, 'collect #2\'s state exists, so previous must not be null');
    assert.ok(fs.existsSync(err3.previous), 'and it is really still on disk, not just a remembered path');
    assert.strictEqual(path.basename(err3.previous), 'xray-states.previous.js', 'collect #3 renamed collect #2\'s output into its own "previous" slot before failing');
    assert.strictEqual(path.dirname(err3.previous), path.dirname(second.path), 'same own directory as collect #2 wrote into');
    assert.strictEqual(fs.readFileSync(err3.previous, 'utf8'), secondContent, 'it is really collect #2\'s state, not some other file');
  } finally { mcp.setAllowCollect(false); fs.rmSync(dir, { recursive: true, force: true }); }
});

test('without keep_previous, a failed collect says nothing about a previous state either (unchanged)', async function () {
  var mcp = require(SERVER);
  mcp.setAllowCollect(true);
  var dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nx-f1b-'));
  try {
    var yml = path.join(dir, 'lab.clab.yml');
    fs.writeFileSync(yml, 'name: lab\n');
    var go = async function (id, a) { var r = mcp.handle(JSON.parse(call(id, 'collect', a))); return typeof r.then === 'function' ? await r : r; };

    plan = ['ok'];
    var r1 = await go(1, { topology: yml });
    assert.ok(!r1.result.isError, JSON.stringify(r1));

    plan = ['fail'];
    var r2 = await go(2, { topology: yml });
    assert.strictEqual(r2.result.isError, true, JSON.stringify(r2));
    var err2 = payload(r2);
    assert.ok(!('previous' in err2), 'no keep_previous was asked, so no previous field either way');
  } finally { mcp.setAllowCollect(false); fs.rmSync(dir, { recursive: true, force: true }); }
});
