// why-ecmp-note-device-wording.test.js — the multipath_note sentence (why() / why_path(), scripts/xray-query.js)
// said "FRR's maximum-paths" / "FRR marks" even when the router is not FRR (e.g. nos: 'ios-xe' or 'srlinux') - every
// nos has some form of equal-cost multipath, so the sentence names no device and matches the unqualified
// "(maximum-paths)" wording the BGP Table / node-panel screens already use (xray-core.js / xray-node-panel.js).
// Run: node --test        (from the repo root; Node >= 18, no dependencies)
'use strict';
var test = require('node:test');
var assert = require('node:assert');
var q = require('../scripts/xray-query.js');

function state(nos, routes) {
  var s = { target_node: 'r1', interfaces: {}, bgp_routes: routes };
  if (nos) s.nos = nos;
  return { r1: s };
}
function row(o) {
  return Object.assign({ prefix: '203.0.113.0', prefixlen: 24, next_hop: '10.0.0.1', as_path: '65002', local_pref: 100, weight: 0, metric: 0, origin: 'IGP', best: false, status: '* ' }, o);
}

// why(): out.reason comes straight from the stored reason field, with no nos gating - the wording holds for any nos.
['ios-xe', 'srlinux', undefined].forEach(function (nos) {
  test('why: ' + (nos || 'FRR (nos unset)') + ' ECMP pair - multipath_note names no device, says "(ECMP, maximum-paths)" and "the device marks"', function () {
    var st = state(nos, [
      row({ next_hop: '10.0.0.1', best: true, status: '*>', reason: 'Router ID', multipath: true }),
      row({ next_hop: '10.0.0.2', status: '*=', multipath: true })
    ]);
    var w = q.why(st, 'r1', '203.0.113.0/24');
    assert.ok(w.multipath_note, 'expected a multipath_note: ' + JSON.stringify(w));
    assert.doesNotMatch(w.multipath_note, /FRR/, w.multipath_note);
    assert.match(w.multipath_note, /2 of 2 path\(s\) are used equally in the forwarding table \(ECMP, maximum-paths\); /, w.multipath_note);
    assert.match(w.multipath_note, /only decided which one the device marks as the representative \(best=true\)/, w.multipath_note);
  });
});

// why_path(): deciding_step/multipath_note only surface for nos values whyPath() already recognizes as reporting a
// device reason ('frr'/unset) or deriving one ('ios-xe') - a pre-existing gap for other nos (e.g. srlinux, which
// falls back to the attribute comparison, no multipath_note at all) is unrelated to this wording fix and out of scope here.
['ios-xe', undefined].forEach(function (nos) {
  test('why_path: ' + (nos || 'FRR (nos unset)') + ' ECMP pair - multipath_note names no device either', function () {
    var st = state(nos, [
      row({ next_hop: '10.0.0.1', best: true, status: '*>', reason: 'Router ID', multipath: true }),
      row({ next_hop: '10.0.0.2', status: '*=', multipath: true })
    ]);
    var p = q.whyPath(st, 'r1', '203.0.113.0/24');
    assert.ok(p.multipath_note, 'expected a multipath_note: ' + JSON.stringify(p));
    assert.doesNotMatch(p.multipath_note, /FRR/, p.multipath_note);
    assert.match(p.multipath_note, /\(ECMP, maximum-paths\); /, p.multipath_note);
    assert.match(p.multipath_note, /only decided which one the device marks as the representative/, p.multipath_note);
  });
});
