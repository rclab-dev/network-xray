// output-schema-list-ospf.test.js - nx_output_schema_candidate (2026-12-24): list_routers and ospf_neighbors
// now publish an outputSchema (MCP tools/list). This checks every answer these two tools give for every
// fixture under test/fixtures that loads as a lab state against that outputSchema, so a future change to
// either tool's answer shape is caught here before it drifts from what is advertised.
//
// Run: node --test test/output-schema-list-ospf.test.js   (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var fs = require('fs');
var path = require('path');
var mcp = require('../scripts/xray-mcp.js');
var query = require('../scripts/xray-query.js');

var ROOT = path.join(__dirname, '..');
var FIXTURES = path.join(__dirname, 'fixtures');

function schemaOf(name) { return mcp.TOOLS.filter(function (t) { return t.name === name; })[0].outputSchema; }

// A small JSON-Schema (draft-07 subset) checker: type (string or array of strings, 'null' included),
// enum, properties/required/additionalProperties for objects, items for arrays. Enough for the two
// schemas below; not a general-purpose validator.
function typeOf(v) { return v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v; }
function check(schema, value, at, errs) {
  if (schema.type) {
    var want = Array.isArray(schema.type) ? schema.type : [schema.type];
    if (want.indexOf(typeOf(value)) < 0) { errs.push(at + ': expected ' + want.join('|') + ', got ' + typeOf(value)); return; }
  }
  if (schema.enum && schema.enum.indexOf(value) < 0) errs.push(at + ': ' + JSON.stringify(value) + ' not in ' + JSON.stringify(schema.enum));
  if (typeOf(value) === 'array' && schema.items) value.forEach(function (v, i) { check(schema.items, v, at + '[' + i + ']', errs); });
  if (typeOf(value) === 'object' && (schema.properties || schema.additionalProperties !== undefined)) {
    var props = schema.properties || {};
    (schema.required || []).forEach(function (k) { if (!Object.prototype.hasOwnProperty.call(value, k)) errs.push(at + '.' + k + ': missing (required)'); });
    Object.keys(value).forEach(function (k) {
      if (Object.prototype.hasOwnProperty.call(props, k)) { check(props[k], value[k], at + '.' + k, errs); return; }
      if (schema.additionalProperties === false) { errs.push(at + '.' + k + ': not in schema (additionalProperties: false)'); return; }
      if (schema.additionalProperties && typeof schema.additionalProperties === 'object') check(schema.additionalProperties, value[k], at + '.' + k, errs);
    });
  }
}
function validate(schema, value) { var errs = []; check(schema, value, '$', errs); return errs; }

// every fixture directory/file that loadStates() accepts and that yields at least one router: {name: states}
function discoverFixtures() {
  var out = [];
  fs.readdirSync(FIXTURES).forEach(function (f) {
    var full = path.join(FIXTURES, f), st;
    try { st = fs.statSync(full); } catch (e) { return; }
    var tryLoad = function (p, label) {
      var states;
      try { states = query.loadStates(p); } catch (e) { return; }   // not a lab state fixture (e.g. a single bgp-bestpath snippet) - out of scope here
      if (!states || typeof states !== 'object' || !Object.keys(states).length) return;
      out.push({ label: label, path: p, states: states });
    };
    if (st.isDirectory()) {
      tryLoad(full, f);
      // also try each file inside directly (lab-states.json, before.json, after.json, ... not matching state_*.json)
      fs.readdirSync(full).forEach(function (f2) {
        if (!/\.json$/i.test(f2) || /^state_/.test(f2)) return;   // state_*.json files are read together as the directory, above
        tryLoad(path.join(full, f2), f + '/' + f2);
      });
    }
  });
  return out;
}

var FIXTURE_SET = discoverFixtures();

test('discovered at least a few lab-state fixtures to check against the output schema', function () {
  assert.ok(FIXTURE_SET.length >= 5, 'only found ' + FIXTURE_SET.length + ': ' + FIXTURE_SET.map(function (x) { return x.label; }).join(', '));
});

test('list_routers: every fixture\'s answer matches its outputSchema', function () {
  var schema = schemaOf('list_routers'), checked = 0, errs = [];
  FIXTURE_SET.forEach(function (fx) {
    var ans; try { ans = query.listRouters(fx.states); } catch (e) { return; }   // a fixture list_routers itself refuses is not this test's concern
    checked++;
    validate(schema, ans).forEach(function (e) { errs.push(fx.label + ' ' + e); });
  });
  assert.ok(checked > 0, 'no fixture produced a list_routers answer to check');
  assert.deepStrictEqual(errs, [], errs.length + ' schema mismatch(es) across ' + checked + ' fixtures:\n' + errs.join('\n'));
});

test('ospf_neighbors: every fixture\'s answer matches its outputSchema', function () {
  var schema = schemaOf('ospf_neighbors'), checked = 0, errs = [];
  FIXTURE_SET.forEach(function (fx) {
    var ans; try { ans = query.ospfNeighbors(fx.states); } catch (e) { return; }
    checked++;
    validate(schema, ans).forEach(function (e) { errs.push(fx.label + ' ' + e); });
  });
  assert.ok(checked > 0, 'no fixture produced an ospf_neighbors answer to check');
  assert.deepStrictEqual(errs, [], errs.length + ' schema mismatch(es) across ' + checked + ' fixtures:\n' + errs.join('\n'));
});

// nx_output_schema_unknown_arg (2026-12-24): an unknown argument makes the server add `ignored_arguments` to the
// top-level answer (xray-mcp.js noteIgnored()). Until this fix, both outputSchemas had `additionalProperties: false`
// at the top level, so that answer no longer matched its own outputSchema - a strict client would fail only on
// this call. The outputSchemas no longer close the top level, so this must still validate.
test('an unknown argument still produces an answer that matches the outputSchema (ignored_arguments is unschemaed)', function () {
  var checked = 0, errs = [];
  [['list_routers', schemaOf('list_routers')], ['ospf_neighbors', schemaOf('ospf_neighbors')]].forEach(function (pair) {
    var name = pair[0], schema = pair[1];
    FIXTURE_SET.forEach(function (fx) {
      var res = mcp.handle({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: name, arguments: { path: fx.path, this_argument_does_not_exist: 'x' } } });
      if (!res || !res.result || res.result.isError) return;   // a fixture this tool itself refuses is not this test's concern
      checked++;
      var sc = res.result.structuredContent;
      assert.ok(typeof sc.ignored_arguments === 'string' && sc.ignored_arguments.indexOf('this_argument_does_not_exist') >= 0,
        name + ' on ' + fx.label + ': expected ignored_arguments to name the unknown argument, got ' + JSON.stringify(sc.ignored_arguments));
      validate(schema, sc).forEach(function (e) { errs.push(name + ' ' + fx.label + ' (with unknown argument) ' + e); });
    });
  });
  assert.ok(checked > 0, 'no fixture produced an answer to check');
  assert.deepStrictEqual(errs, [], errs.length + ' schema mismatch(es) across ' + checked + ' calls:\n' + errs.join('\n'));
});

// nx_list_routers_no_state_yet: list_routers' early return for "no state here yet" (no path given, or a path
// with no state files) goes through callTool() -> handle(), not query.listRouters() directly, so the tests
// above (which call query.listRouters() on fixtures) never exercise it. It must match the outputSchema too.
test('list_routers: the "no state here yet" early answer (no path) matches the outputSchema too', function () {
  var schema = schemaOf('list_routers');
  var res = mcp.handle({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'list_routers', arguments: {} } });
  assert.ok(res && res.result && !res.result.isError, 'expected a non-error result, got ' + JSON.stringify(res));
  var sc = res.result.structuredContent;
  assert.deepStrictEqual(sc.routers, []);
  assert.deepStrictEqual(validate(schema, sc), [], 'the "no state yet" answer must match its own outputSchema: ' + JSON.stringify(sc));
});

// nx_output_schema_candidate: how much tools/list grows when these two tools publish an outputSchema (asked
// before deciding whether to extend this to the other MCP tools too; see .coord notes for the full write-up).
test('how much tools/list grows (list_routers + ospf_neighbors outputSchema only)', function () {
  var withSchema = JSON.stringify(mcp.TOOLS);
  var without = JSON.stringify(mcp.TOOLS.map(function (t) {
    if (t.name !== 'list_routers' && t.name !== 'ospf_neighbors') return t;
    var c = Object.assign({}, t); delete c.outputSchema; return c;
  }));
  console.log('tools/list (TOOLS only, no collect/view_data) chars: before ' + without.length + ', after ' + withSchema.length +
    ', +' + (withSchema.length - without.length) + ' (' + (Math.round((withSchema.length - without.length) / without.length * 1000) / 10) + '%)');
  assert.ok(withSchema.length > without.length);
});
