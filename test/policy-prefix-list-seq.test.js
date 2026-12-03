'use strict';
var test = require('node:test'), assert = require('node:assert');
var policy = require('../policy-parse.js');
test('prefix-list entries are evaluated by seq, not by the order they were written', function () {
  var p = policy.parse(['ip prefix-list PL seq 20 permit 10.0.0.0/8 le 24', 'ip prefix-list PL seq 10 deny 10.1.2.0/24']);
  var r = policy.plEval(p.prefix_lists, 'PL', '10.1.2.0/24');
  assert.strictEqual(r.verdict, 'deny'); assert.strictEqual(r.seq, 10);
  assert.strictEqual(policy.plEval(p.prefix_lists, 'PL', '10.9.0.0/16').verdict, 'permit');
});
test('an entry without seq gets the highest seq so far + 5 (as FRR numbers it)', function () {
  var p = policy.parse(['ip prefix-list PL seq 20 permit 10.0.0.0/8', 'ip prefix-list PL seq 10 deny 10.1.0.0/16', 'ip prefix-list PL deny 10.0.0.0/8']);
  assert.deepStrictEqual(p.prefix_lists.PL.map(function (e) { return e.seq; }), [20, 10, 25]);
  assert.strictEqual(policy.plEval(p.prefix_lists, 'PL', '10.0.0.0/8').seq, 20);
  var q = policy.parse(['ip prefix-list A permit 10.0.0.0/8', 'ip prefix-list A deny 11.0.0.0/8']);
  assert.deepStrictEqual(q.prefix_lists.A.map(function (e) { return e.seq; }), [5, 10]);
});
