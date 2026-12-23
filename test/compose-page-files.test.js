// compose-page-files.test.js — the docker compose bundles' page (demo/compose-*/web/index.html) loads the same
// engine files as xray-graph.html, and every one of them is in the bundle. The page goes on when a file is missing
// (onerror -> next), so a file left out only makes a feature disappear without a word.
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var fs = require('fs');
var path = require('path');

var ROOT = path.join(__dirname, '..');
function files(html) {
  var m = /var FILES = (\[[^\]]*\])/.exec(html);
  assert.ok(m, 'var FILES = [...] not found');
  return JSON.parse(m[1].replace(/\/\*[\s\S]*?\*\//g, '').replace(/'/g, '"'));   // a note inside the list is not a file
}

test('each compose bundle page loads the files xray-graph.html loads, in the same order, and ships them', function () {
  var want = files(fs.readFileSync(path.join(ROOT, 'xray-graph.html'), 'utf8'));
  var bundles = fs.readdirSync(path.join(ROOT, 'demo')).filter(function (d) { return /^compose-/.test(d); });
  assert.ok(bundles.length > 0, 'no demo/compose-* bundle');
  bundles.forEach(function (b) {
    var web = path.join(ROOT, 'demo', b, 'web');
    assert.deepStrictEqual(files(fs.readFileSync(path.join(web, 'index.html'), 'utf8')), want, b + '/web/index.html');
    want.forEach(function (f) { assert.ok(fs.existsSync(path.join(web, f)), b + '/web/' + f + ' is missing'); });
  });
});
