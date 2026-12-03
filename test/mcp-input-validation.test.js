'use strict';
var test = require('node:test'), assert = require('node:assert');
var mcp = require('../scripts/xray-mcp.js');
function call(name, args) {
  return mcp.handle({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: name, arguments: args } }).result;
}
var Q15 = require('path').join(__dirname, 'fixtures', 'iosxe-q15');
test('every advertised argument (but collect) rejects a wrong type before file access; null is "not given"', function () {
  mcp.setAllowCollect(true); mcp.setUiClient(true);
  try {
    var listed = mcp.handle({ jsonrpc: '2.0', id: 1, method: 'tools/list' }).result.tools;
    listed.forEach(function (tool) {
      Object.keys(tool.inputSchema.properties).forEach(function (key) {
        var spec = tool.inputSchema.properties[key];
        var args = {}; args[key] = spec.type === 'string' ? 42 : 'true';
        if (tool.name !== 'collect') assert.match(call(tool.name, args).content[0].text, /must be a/, tool.name + '.' + key);   // collect checks its own (xray-mcp-collect.test.js)
        args[key] = null;
        assert.doesNotMatch(call(tool.name, args).content[0].text, /must be a/, tool.name + '.' + key + ' = null');
        if (spec.type === 'string') assert.strictEqual(spec.maxLength, key === 'lines' || key === 'requirements' ? 1048576 : 4096, tool.name + '.' + key);
      });
    });
  } finally { mcp.setAllowCollect(false); mcp.setUiClient(false); }
});
test('an argument the tool does not have is ignored and named, not an error', function () {
  var r = call('list_routers', { path: Q15, typo: true });
  assert.ok(!r.isError, r.content[0].text);
  assert.match(r.structuredContent.ignored_arguments, /ignored: typo/);
  assert.strictEqual(call('list_routers', { path: Q15 }).structuredContent.ignored_arguments, undefined);
  assert.match(call('list_routers', { path: 5, typo: true }).content[0].text, /must be a string/);
});
test('oversized strings, null bytes and invalid IPv4 subnet values are rejected', function () {
  assert.match(call('explain_plan', { lines: 'x'.repeat(1048577) }).content[0].text, /argument too long: lines \(max 1048576\)/);
  assert.doesNotMatch(call('explain_plan', { lines: 'x'.repeat(70000) }).content[0].text, /too long/);
  assert.match(call('lab_state', { path: 'x'.repeat(4097) }).content[0].text, /argument too long: path \(max 4096\)/);
  assert.match(call('lab_state', { path: 'a\u0000b' }).content[0].text, /null character/);
  ['state_diff', 'check_init', 'check_suggest'].forEach(function (name) {
    ['999.1.1.1/24', '192.0.2.0/33'].forEach(function (subnet) {
      assert.match(call(name, { mgmt_subnet: subnet }).content[0].text, /IPv4 subnet/);
    });
  });
});
test('router aliases must have valid types and agree', function () {
  assert.match(call('why_path', { router: 'r1', node: 5 }).content[0].text, /must be a string/);
  assert.match(call('why_path', { router: 'r1', node: 'r2' }).content[0].text, /different routers/);
});
test('oversized protocol messages are rejected before JSON parsing', function () {
  assert.strictEqual(mcp.handleLine(' '.repeat(8 * 1024 * 1024) + 'x').error.message, 'Request too large');
  // the limit is 8 MiB of UTF-8, not 8 Mi characters: 3 Mi three-byte characters (9 MiB) are too large
  assert.strictEqual(mcp.handleLine('あ'.repeat(3 * 1024 * 1024)).error.message, 'Request too large');
  // 2 Mi of them (6 MiB) are read (and are not JSON)
  assert.strictEqual(mcp.handleLine('あ'.repeat(2 * 1024 * 1024)).error.message, 'Parse error');
});
