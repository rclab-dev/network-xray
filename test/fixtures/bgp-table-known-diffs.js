// bgp-table-known-diffs.js — xray-core.js (_xrayBgpTableData), xray-api.js (_bgpTableData) and
// xray-node-panel.js (_bgpTableData) each compute the BGP best-path table's content; they are not
// unified, by design (see the comment above each of the three). This file is the list of what is
// known to differ between them today, found by running them all through the same scenes and
// comparing (test/bgp-table-gate.test.js). That gate test fails on two things, not one:
//   - a difference NOT in this list (a new, unnoticed divergence between the three);
//   - an entry in this list the scenes no longer reproduce (something changed; update this file by
//     hand instead of leaving a stale row - removing a row only once the scenes agree on it is
//     itself how a fix gets noticed, not silently lost).
// CI is not red for the rows below as they stand; it goes red only for a change in the set.
'use strict';

module.exports = [
  // ---- VRF grouping: core and api group routes by prefix only - a prefix in two VRFs is one group
  // (its routes merged, as if they were alternatives for the same destination). node-panel groups by
  // VRF + prefix, keeping each VRF's routes separate. A scene with the same prefix in two VRFs shows
  // this plainly: core/api's merged group has all 4 routes (2 per VRF) and reads as "no single
  // decider" (comparing routes from unrelated VRFs); node-panel's per-VRF group of 2 correctly decides
  // by Weight within each VRF.
  // Checked and left as-is, not a bug to fix here: xray-core.js already guarantees one VRF at a time
  // reaches these two data functions (window.applyXrayState always runs the state through
  // _xrayVrfView first - see its "nx_vrf_view: one VRF at a time in the tables" comment), so this
  // scene's two-VRF mix can only happen by calling the data function directly, as this gate test
  // does, never through the real page. node-panel has no such upstream filter (its caller hands it
  // the raw per-node state with every VRF's routes in one array - see xray-topo-overlay.js /
  // node-panel.html / topo-explorer.html), so its VRF+prefix grouping is the one that is actually
  // exercised and is the correct behavior for the input it really receives.
  { scene: "synth-two-vrfs", dest: "203.0.113.0/24", item: "decision", core: {"kind":"ambiguous","col":null,"criterion":null,"bestVal":null,"cmpVal":null}, api: {"kind":"ambiguous","col":null,"criterion":null,"bestVal":null,"cmpVal":null}, node_panel: {"kind":"decided","col":"weight","criterion":"weight","bestVal":100,"cmpVal":0} },
  { scene: "synth-two-vrfs", dest: "blue|203.0.113.0/24", item: "decision", core: {"kind":"ambiguous","col":null,"criterion":null,"bestVal":null,"cmpVal":null}, api: {"kind":"ambiguous","col":null,"criterion":null,"bestVal":null,"cmpVal":null}, node_panel: {"kind":"decided","col":"weight","criterion":"weight","bestVal":200,"cmpVal":0} },
  { scene: "synth-two-vrfs", dest: "203.0.113.0/24", item: "row-count", core: 4, api: 4, node_panel: 2 },
  { scene: "synth-two-vrfs", dest: "blue|203.0.113.0/24", item: "row-count", core: 4, api: 4, node_panel: 2 },

  // ---- Metric column: core and api drop the Metric column entirely when no route in the group has one
  // (it would be an empty column); node-panel always shows it. A real, visible layout difference - not
  // a value difference, since every route's metric is empty in these scenes either way. One row per
  // scene/destination that has no metric at all (most of the fixtures, since they are built to decide at
  // an earlier step than MED).
  { scene: "bestpath-frr-real/frr-10.7/as-path", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "bestpath-frr-real/frr-10.7/base", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "bestpath-frr-real/frr-10.7/local-pref", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "bestpath-frr-real/frr-10.7/local-route", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "bestpath-frr-real/frr-10.7/multipath", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "bestpath-frr-real/frr-10.7/neighbor-ip", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "bestpath-frr-real/frr-10.7/origin", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "bestpath-frr-real/frr-10.7/peer-type", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "bestpath-frr-real/frr-10.7/router-id", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "bestpath-frr-real/frr-10.7/weight", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "bestpath-frr-real/frr-8.4/as-path", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "bestpath-frr-real/frr-8.4/base", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "bestpath-frr-real/frr-8.4/local-pref", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "bestpath-frr-real/frr-8.4/local-route", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "bestpath-frr-real/frr-8.4/multipath", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "bestpath-frr-real/frr-8.4/neighbor-ip", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "bestpath-frr-real/frr-8.4/origin", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "bestpath-frr-real/frr-8.4/peer-type", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "bestpath-frr-real/frr-8.4/router-id", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "bestpath-frr-real/frr-8.4/weight", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "bestpath-frr/as-path", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "bestpath-frr/as-path-confed", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "bestpath-frr/as-path-set", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "bestpath-frr/ebgp-over-ibgp", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "bestpath-frr/igp-metric", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "bestpath-frr/local-pref", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "bestpath-frr/local-route", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "bestpath-frr/multipath", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "bestpath-frr/neighbor-ip", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "bestpath-frr/older-path", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "bestpath-frr/origin", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "bestpath-frr/reason-in-bestpath-object", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "bestpath-frr/router-id", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "bestpath-frr/weight", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "synth-all-invalid", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "synth-bestpath-vs-weight", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "synth-ipv6", dest: "2001:db8:1::/48", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "synth-no-router-id", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "synth-origin-missing-key", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "synth-two-prefixes", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "synth-two-prefixes", dest: "198.51.100.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "synth-two-vrfs", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "synth-two-vrfs", dest: "blue|203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true },
  { scene: "synth-valid-and-invalid", dest: "203.0.113.0/24", item: "metric-column", core: false, api: false, node_panel: true }
];
