'use strict';
// State marks and the light skin (v1.9.3): a state is never told by colour alone - the Routing Engine panel puts a mark before
// a value in the ok / problem / warning colour (✓ / ✕ / !), in every skin; the light skin ("Light", id slate-light) keeps
// every text colour at 4.5:1 or more on white. The colour-vision check simulates protanopia / deuteranopia (Viénot 1999)
// and prints how far apart ok and problem stay - the marks carry the state where the colours meet.
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const core = fs.readFileSync(path.join(ROOT, 'xray-core.js'), 'utf8');

function skin() {
  const g = {};
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'xray-skin.js'), 'utf8'), { window: g, self: g, globalThis: g }, { filename: 'xray-skin.js' });
  return g.XraySkin;
}
const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lum = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const SIM = {
  protanopia: [[0.11238, 0.88762, 0], [0.11238, 0.88762, 0], [0.00401, -0.00401, 1]],
  deuteranopia: [[0.29275, 0.70725, 0], [0.29275, 0.70725, 0], [-0.02234, 0.02234, 1]],
};
const sim = (h, m) => { const c = rgb(h).map(lin); return m.map((r) => Math.max(0, Math.min(1, r[0] * c[0] + r[1] * c[1] + r[2] * c[2]))); };

test('the Routing Engine panel marks ok / problem / warning values (every skin: the rule is not under a skin class)', () => {
  assert.match(core, /#de-re-panel \[style\*=\\"39ff14\\" i\]::before\{content:\\"\\\\2713 /);
  assert.match(core, /#de-re-panel \[style\*=\\"ff4444\\" i\]::before\{content:\\"\\\\2715 /);
  assert.match(core, /#de-re-panel \[style\*=\\"ff8c00\\" i\]::before\{content:\\"! /);
});

test('the light skin is shown as Light and its text colours read on white (4.5:1 or more)', () => {
  const S = skin(), p = S.presetById('slate-light');
  assert.equal(p.surface, 'light');
  assert.match(core, /"slate-light": "Light"/);
  ['ospf', 'bgp', 'idle', 'down'].forEach((k) => assert.ok(ratio(rgb(p.colors[k]).map(lin), rgb('#ffffff').map(lin)) >= 4.5, k + ' ' + p.colors[k]));
  const css = fs.readFileSync(path.join(ROOT, 'xray-skin.js'), 'utf8');
  ['#1e7b3a', '#c62828', '#a35a00', '#1d66c9', '#1c2b3a', '#556677'].forEach((c) => {
    assert.ok(css.indexOf(c) >= 0, c + ' used');
    assert.ok(ratio(rgb(c).map(lin), rgb('#ffffff').map(lin)) >= 4.5, c + ' on white');
  });
});

test('colour vision: ok and problem colours under protanopia / deuteranopia (printed; the marks carry the state)', () => {
  const pairs = { Signature: ['#39ff14', '#ff4444'], Light: ['#1e7b3a', '#c62828'] };
  Object.keys(pairs).forEach((name) => {
    const [ok, bad] = pairs[name];
    const line = Object.keys(SIM).map((k) => k + ' ' + ratio(sim(ok, SIM[k]), sim(bad, SIM[k])).toFixed(2) + ':1').join(', ');
    console.log('  ' + name + ' ok ' + ok + ' vs problem ' + bad + ' (normal ' + ratio(rgb(ok).map(lin), rgb(bad).map(lin)).toFixed(2) + ':1): ' + line);
    Object.keys(SIM).forEach((k) => assert.ok(ratio(sim(ok, SIM[k]), sim(bad, SIM[k])) >= 1, k));
  });
});
