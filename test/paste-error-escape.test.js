'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

for (const [page, parser] of [['frr-paste.html', 'FRR'], ['bgp-paste.html', 'BGPFRR']]) {
  test(page + ' displays renderer errors as text', () => {
    const source = fs.readFileSync(page, 'utf8');
    const script = source.match(/<script>\s*\(function \(\) \{[\s\S]*?<\/script>/)[0].replace(/^<script>/, '').replace(/<\/script>$/, '');
    const elements = {};
    const document = { readyState: 'complete', addEventListener() {}, getElementById(id) { return elements[id] ||= { style: {}, value: '' }; } };
    const payload = '<img src=x onerror=alert(1)>';
    const window = { console: null, addEventListener() {}, [parser]: { build() { throw new Error(payload); } } };
    vm.runInNewContext(script, { window, document });
    assert.ok(elements.err.innerHTML.includes('&lt;img src=x onerror=alert(1)&gt;'));
    assert.ok(!elements.err.innerHTML.includes(payload));
  });
}
