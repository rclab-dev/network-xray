// xray-mcp-collect-previous-on-parse-failure.test.js - collect { keep_previous: true }: the collector child
// process can finish without an execFile error and still leave behind a state file query.summarize() cannot
// read (xray-mcp.js's own loadStates() wrapper throws). That throw is caught separately from the execFile
// failure branch (which already says "previous"), and was returning just { error } with no "previous" -
// same loss as the already-fixed execFile-failure case: the state this run just put aside as "previous"
// (renamed from the prior run's output) becomes unfindable, since the next collect of this lab reuses the
// same directory and overwrites it.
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
var plan = [];   // one entry consumed per execFile call: 'ok' writes a minimal state, 'bad' writes unparseable state
cp.execFile = function (file, args, opts, cb) {
  var dir = args[2];   // [clab-xray-collect.js, topo, dir, proto, '--exclude-mgmt']
  var step = plan.shift() || 'ok';
  setImmediate(function () {
    if (step === 'bad') {
      fs.writeFileSync(path.join(dir, 'xray-states.js'), 'window.LIVE_STATES = not-json;\n');
      return cb(null, '', '');
    }
    var states = { r1: { bgp_routes: [], ospf_neighbors: [], routing_table: [] } };
    fs.writeFileSync(path.join(dir, 'xray-states.js'), 'window.LIVE_STATES = ' + JSON.stringify(states) + ';\n');
    cb(null, '', '');
  });
};
test.after(function () { cp.execFile = realExecFile; });

test('a collect whose own state file cannot be read still says where the kept "previous" state is', async function () {
  var mcp = require(SERVER);
  mcp.setAllowCollect(true);
  var dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nx-f2-'));
  try {
    var yml = path.join(dir, 'lab.clab.yml');
    fs.writeFileSync(yml, 'name: lab\n');
    var go = async function (id, a) { var r = mcp.handle(JSON.parse(call(id, 'collect', a))); return typeof r.then === 'function' ? await r : r; };

    plan = ['ok'];
    var r1 = await go(1, { topology: yml, keep_previous: true });
    assert.ok(!r1.result.isError, JSON.stringify(r1));
    var first = payload(r1);
    var firstContent = fs.readFileSync(first.path, 'utf8');

    plan = ['bad'];
    var r2 = await go(2, { topology: yml, keep_previous: true });
    assert.strictEqual(r2.result.isError, true, JSON.stringify(r2));
    var err2 = payload(r2);
    assert.match(err2.error, /not a network-xray state file/);
    assert.ok('previous' in err2, 'the failed answer must say where collect #1\'s state is (or that there was none)');
    assert.ok(err2.previous, 'collect #1\'s state exists, so previous must not be null');
    assert.ok(fs.existsSync(err2.previous), 'and it is really still on disk, not just a remembered path');
    assert.strictEqual(path.basename(err2.previous), 'xray-states.previous.js', 'collect #2 renamed collect #1\'s output into its own "previous" slot before failing to read its own');
    assert.strictEqual(fs.readFileSync(err2.previous, 'utf8'), firstContent, 'it is really collect #1\'s state, not some other file');
  } finally { mcp.setAllowCollect(false); fs.rmSync(dir, { recursive: true, force: true }); }
});
