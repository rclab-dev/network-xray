// adj-parse.test.js — --adj "eth1:r2, eth2:r3" (a space after the comma) gives the same links as "eth1:r2,eth2:r3".
// Before, " eth2" kept its space, the link to r3 was not found and r3 showed as an extra Down link.
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var path = require('path');

var ROOT = path.join(__dirname, '..');
var WANT = [{ iface: 'eth1', peer: 'r2' }, { iface: 'eth2', peer: 'r3' }];

['clab-collect.js', 'frr-collect.js'].forEach(function (f) {
  var parse = require(path.join(ROOT, f))._parseAdj;
  test(f + ': spaces around the --adj parts are dropped', function () {
    assert.deepStrictEqual(parse('eth1:r2,eth2:r3'), WANT);
    assert.deepStrictEqual(parse('eth1:r2, eth2:r3'), WANT);
    assert.deepStrictEqual(parse(' eth1 : r2 ,eth2:r3, '), WANT);
    assert.deepStrictEqual(parse(true), []);
  });
});
