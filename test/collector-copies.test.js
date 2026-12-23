// collector-copies.test.js — the MCP server's collect, capture-frames.js and demo-locpref-flip.sh run the collector
// from a copy of it in another folder. Each copy list must hold every file the copied collectors require with a
// relative path ('./x.js'), or the copy fails (MODULE_NOT_FOUND) or silently loses a layer (a require in try).
// Static: reads the sources only, runs on any OS.
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var fs = require('fs');
var path = require('path');

var ROOT = path.join(__dirname, '..');
function read(f) { return fs.readFileSync(path.join(ROOT, f), 'utf8'); }
function jsList(src, name) {
  var m = new RegExp('var ' + name + ' = \\[([^\\]]*)\\]').exec(src);
  assert.ok(m, name + ' not found');
  return m[1].match(/'[^']+'/g).map(function (s) { return s.slice(1, -1); });
}

// every file reached from the list by relative requires, each one resolved in the repository root
function needed(list) {
  var seen = {}, todo = list.slice();
  while (todo.length) {
    var f = todo.pop();
    if (seen[f]) continue;
    seen[f] = true;
    var re = /require\((['"])\.\/([^'"]+)\1\)/g, m, src = read(f);
    while ((m = re.exec(src))) todo.push(/\.js$/.test(m[2]) ? m[2] : m[2] + '.js');
  }
  return Object.keys(seen);
}

var LISTS = {
  'scripts/xray-mcp.js': jsList(read('scripts/xray-mcp.js'), 'COLLECTOR_FILES'),
  'scripts/capture-frames.js': jsList(read('scripts/capture-frames.js'), 'COLLECTOR_SCRIPTS'),
  'scripts/demo-locpref-flip.sh': /^cp (.+) "\$OUT\/"/m.exec(read('scripts/demo-locpref-flip.sh'))[1].split(/\s+/)
};

Object.keys(LISTS).forEach(function (where) {
  test(where + ' copies every file its collectors require', function () {
    var list = LISTS[where];
    assert.ok(list.indexOf('clab-collect.js') >= 0, 'clab-collect.js is not in the list');
    var missing = needed(list).filter(function (f) { return list.indexOf(f) < 0; });
    assert.deepStrictEqual(missing, [], where + ' does not copy: ' + missing.join(', '));
  });
});

test('a copy of clab-collect.js without policy-parse.js next to it says so on stderr (the routes are still read)', function () {
  var os = require('os'), cp = require('child_process');
  var dir = fs.mkdtempSync(path.join(os.tmpdir(), 'collector-alone-'));
  try {
    fs.copyFileSync(path.join(ROOT, 'clab-collect.js'), path.join(dir, 'clab-collect.js'));
    var r = cp.spawnSync(process.execPath, ['-e', "require('./clab-collect.js')"], { cwd: dir, encoding: 'utf8' });
    assert.strictEqual(r.status, 0, r.stderr);
    assert.match(r.stderr, /policy-parse\.js not found next to clab-collect\.js/);
    var ok = cp.spawnSync(process.execPath, ['-e', "require('./clab-collect.js')"], { cwd: ROOT, encoding: 'utf8' });
    assert.strictEqual(ok.stderr, '', 'nothing is said when it is there');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
