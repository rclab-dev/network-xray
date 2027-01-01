// bgp-parse-row-layout-note.test.js — with 3+ BGP neighbors, the parser names the row layout (every
// link is really self-to-one-neighbor, never neighbor-to-neighbor) and any neighbor that is not
// established, since a down one drawn in the row reads as if it were live (v1.9.7). With exactly 2
// neighbors (the inverted-V layout), no such note is added. Run: node --test
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var fs = require('fs');
var path = require('path');
var vm = require('vm');

function load() {
  var ctx = { window: {}, console: console };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'bgp-parse.js'), 'utf8'), ctx, { filename: 'bgp-parse.js' });
  return ctx.window.BGPFRR;
}

function summary(rows) {
  var lines = ['BGP router identifier 10.59.0.10, local AS number 65001 vrf-id 0', '',
    'Neighbor        V         AS   MsgRcvd   MsgSent   TblVer  InQ OutQ  Up/Down State/PfxRcd   PfxSnt Desc'];
  rows.forEach(function (r) {
    lines.push(r.ip + '      4      ' + r.as + '        12        13        2    0    0 ' + (r.up || '00:00:26') + '            ' + (r.pfx || '1') + '        1 N/A');
  });
  lines.push('Total number of neighbors ' + rows.length);
  return lines.join('\n');
}
var table =
  'BGP table version is 2, local router ID is 10.59.0.10, vrf id 0\n' +
  '   Network          Next Hop            Metric LocPrf Weight Path\n' +
  '*> 8.8.8.0/24       10.59.0.20               0             0 65003 i\n' +
  'Displayed 1 routes and 1 total paths\n';

var rowNoteRe = /^3 or more neighbors are drawn in a row\. Each one connects to r1, not to the box next to it\./;

test('3 neighbors, all established: the row note names the layout, no "Not established" sentence', function () {
  var r = load().build(summary([
    { ip: '10.58.0.20', as: 65002 },
    { ip: '10.59.0.20', as: 65003 },
    { ip: '10.60.0.20', as: 65004 }
  ]), table, 'r1');
  var note = r.estimates.filter(function (e) { return rowNoteRe.test(e); })[0];
  assert.ok(note, 'row note present: ' + JSON.stringify(r.estimates));
  assert.ok(!/Not established/.test(note), 'no down neighbors -> no "Not established" sentence: ' + note);
});

test('3 neighbors, 1 down (never up): named as the down one', function () {
  var r = load().build(summary([
    { ip: '10.58.0.20', as: 65002 },
    { ip: '10.59.0.20', as: 65003 },
    { ip: '10.60.0.20', as: 65004, up: '00:01:26', pfx: '0' }
  ].map(function (row, i) { if (i === 2) row.up = 'Active'; return row; })), table, 'r1');
  var note = r.estimates.filter(function (e) { return rowNoteRe.test(e); })[0];
  assert.ok(note, 'row note present: ' + JSON.stringify(r.estimates));
  assert.ok(/Not established: r4\.$/.test(note), 'names r4 as the down one: ' + note);
});

test('4 neighbors, 2 down: both named, comma-separated', function () {
  var rows = [
    { ip: '10.58.0.20', as: 65002 },
    { ip: '10.59.0.20', as: 65003 },
    { ip: '10.60.0.20', as: 65004, up: 'Active' },
    { ip: '10.61.0.20', as: 65005, up: 'Idle' }
  ];
  var r = load().build(summary(rows), table, 'r1');
  var note = r.estimates.filter(function (e) { return rowNoteRe.test(e); })[0];
  assert.ok(note, 'row note present: ' + JSON.stringify(r.estimates));
  assert.ok(/Not established: r4, r5\.$/.test(note), 'names both down neighbors in order: ' + note);
});

test('2 neighbors (inverted-V layout): no row note at all', function () {
  var r = load().build(summary([
    { ip: '10.58.0.20', as: 65002 },
    { ip: '10.59.0.20', as: 65003, up: 'Active' }
  ]), table, 'r1');
  var note = r.estimates.filter(function (e) { return rowNoteRe.test(e); })[0];
  assert.ok(!note, 'no row note with only 2 neighbors: ' + JSON.stringify(r.estimates));
});
