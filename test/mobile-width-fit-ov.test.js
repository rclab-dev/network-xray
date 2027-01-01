// mobile-width-fit-ov.test.js — on a narrow screen (a phone) the 560px topology overview box ("#ov")
// must shrink to fit the page, instead of spilling sideways. The fit() function measures its OWN
// parent element's width (the real available space inside the page's padded wrapper), not the whole
// document's width - a page with side padding was still mismeasured and could overflow. A parent that
// has not been laid out yet (clientWidth 0, e.g. hidden) must never produce a negative zoom.
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var fs = require('fs');
var path = require('path');
var vm = require('vm');

var ROOT = path.join(__dirname, '..');
var PAGES = ['clab-paste.html', 'xray-graph.html', 'demo/index.html', 'demo/compose-bgp-lp/web/index.html', 'demo/compose-ospf/web/index.html'];

// text from `marker` up to its matching closing brace (quotes skipped, same technique as graph-a11y.test.js)
function block(src, marker) {
  var at = src.indexOf(marker);
  assert.ok(at >= 0, 'not found: ' + marker);
  var i = src.indexOf('{', at), depth = 0;
  for (; i < src.length; i++) {
    var c = src[i];
    if (c === '"' || c === "'") { var q = c; i++; while (i < src.length && src[i] !== q) { if (src[i] === '\\') i++; i++; } continue; }
    if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return src.slice(at, i + 1);
  }
  throw new Error('unbalanced: ' + marker);
}

function fit(page, ov) {
  var src = fs.readFileSync(path.join(ROOT, page), 'utf8');
  var body = block(src, 'function fit(');
  var ctx = { document: { getElementById: function (id) { return id === 'ov' ? ov : null; } } };
  vm.createContext(ctx);
  vm.runInContext('var f = ' + body + '; f();', ctx, { filename: page + ' (fit)' });
}

PAGES.forEach(function (page) {
  test(page + ': fit() measures the box\'s own parent, not the whole document', function () {
    var src = fs.readFileSync(path.join(ROOT, page), 'utf8');
    assert.match(src, /o\.parentNode\.clientWidth/, 'reads the parent element\'s real width');
    assert.doesNotMatch(src, /document\.documentElement\.clientWidth/, 'no longer guesses from the whole document');
  });

  test(page + ': fit() shrinks the box on a narrow parent', function () {
    var ov = { style: {}, parentNode: { clientWidth: 400 } };   // a phone-width container
    fit(page, ov);
    assert.strictEqual(ov.style.zoom, '0.655', '(400 - 32) / 562');
  });

  test(page + ': fit() leaves the box full-size on a wide parent', function () {
    var ov = { style: { zoom: 'stale' }, parentNode: { clientWidth: 900 } };
    fit(page, ov);
    assert.strictEqual(ov.style.zoom, '', 'wide enough: no zoom, and any stale value is cleared');
  });

  test(page + ': fit() never produces a negative zoom when the parent has not been laid out yet (clientWidth 0)', function () {
    var ov = { style: {}, parentNode: { clientWidth: 0 } };
    fit(page, ov);
    assert.strictEqual(ov.style.zoom, '', 'clientWidth 0 must not be read as "very narrow"');
  });

  test(page + ': fit() does nothing (and does not throw) when the box is not on the page', function () {
    assert.doesNotThrow(function () { fit(page, null); });
  });
});

test('clab-paste.html: the overview box is a fixed 560x360 (no CSS max-width:100% fighting the JS zoom)', function () {
  var src = fs.readFileSync(path.join(ROOT, 'clab-paste.html'), 'utf8');
  var rule = /\.ov\{[^}]*\}/.exec(src);
  assert.ok(rule, '.ov CSS rule found');
  assert.match(rule[0], /width:560px/);
  assert.doesNotMatch(rule[0], /max-width/, 'the JS zoom-fit, not a CSS max-width, handles narrow screens');
});
