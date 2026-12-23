// markdown-tables.test.js — no row of a Markdown table has more cells than its header. On GitHub a | ends a cell even
// inside backticks (write \| there), and the rest of the row is cut off without a word.
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var fs = require('fs');
var path = require('path');

var ROOT = path.join(__dirname, '..');
function cells(l) { return l.replace(/\\\|/g, '').replace(/^\s*\|/, '').replace(/\|\s*$/, '').split('|').length; }
function isRule(l) { return /^\s*\|?\s*:?-{3,}/.test(l); }
function mdFiles(d, out) {
  fs.readdirSync(d, { withFileTypes: true }).forEach(function (e) {
    if (e.name === '.git' || e.name === 'node_modules') return;
    var p = path.join(d, e.name);
    if (e.isDirectory()) mdFiles(p, out); else if (/\.md$/.test(e.name)) out.push(p);
  });
  return out;
}
function tooWide(src) {
  var L = src.split('\n'), fence = false, head = 0, bad = [];
  L.forEach(function (l, i) {
    if (/^\s*```/.test(l)) { fence = !fence; head = 0; return; }
    if (fence) return;
    if (!/^\s*\|/.test(l)) { head = 0; return; }
    if (!head && L[i + 1] !== undefined && isRule(L[i + 1])) { head = cells(l); return; }
    if (isRule(l)) return;
    if (head && cells(l) > head) bad.push((i + 1) + ': ' + cells(l) + ' cells, header ' + head);
  });
  return bad;
}

test('the check finds a | inside backticks in a table cell, and not an escaped one', function () {
  var t = '| a | b |\n|---|---|\n| x | `p | q` |\n| y | `p \\| q` |\n';
  assert.deepStrictEqual(tooWide(t), ['3: 3 cells, header 2']);
});

test('no Markdown table row in the repository has more cells than its header', function () {
  var bad = [];
  mdFiles(ROOT, []).forEach(function (f) {
    tooWide(fs.readFileSync(f, 'utf8')).forEach(function (b) { bad.push(path.relative(ROOT, f) + ':' + b); });
  });
  assert.deepStrictEqual(bad, []);
});
