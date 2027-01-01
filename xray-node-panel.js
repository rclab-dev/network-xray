/*
 * xray-node-panel.js — drop-in, dependency-free "single-node" X-Ray panel.
 *
 * Renders ONE router's control-plane tables — Routing table + BGP table + Best-Path Decision —
 * as position-INDEPENDENT text panels (no graph, no coordinates, no D3). Made for embedding beside
 * any topology GUI whose node layout you don't control, e.g. a containerlab / vscode-containerlab
 * "Node Properties" tab: the user picks a node, you drop that node's state in here.
 *
 *   XrayNodePanel.render(containerEl, nodeState);   // containerEl = element or "#id" / selector
 *   opts.figure: true draws the node picture: the router as a cylinder (default) or as a box with a circle
 *   (opts.figureStyle 'box', or the CSS variable --xnp-figure: box, which a skin's panelFigure sets)
 *
 * `nodeState` = the object clab-collect.js emits per node (see DATA-CONTRACT.md). Fields used:
 *   routing_table [{prefix,out_iface,next_hop,protocol,selected}]   -> Routing table
 *   bgp_routes    [{prefix,prefixlen?,vrf?,next_hop,as_path,local_pref,weight,metric,origin,best,status,reason?}]
 *                 -> BGP table + Best-Path (one destination = prefix/length in one VRF; `reason` = the reason the
 *                    collector stored for the best path: FRR's selectionReason, or what the IOS-XE collector worked out)
 *   route_resolution.matched_prefix  -> highlights the forwarding-decision row in the routing table
 *   target_node / protocol / bgp_configured / nos  -> labels & empty-state text (nos = 'ios-xe' words the reason)
 *
 * Zero dependencies: plain DOM + one injected <style>. Nothing here reads window geometry, so the
 * output is identical no matter where the node sits in the graph. Best-Path logic is ported verbatim
 * from this gallery's xray-api.js facade (Weight -> LocPrf -> AS-Path -> Origin -> MED, each step among the
 * paths still in play), so the "why this path won" explanation matches the DeepDive exactly.  MIT — reuse freely.
 */
(function (root) {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function attr(s) { return esc(s).replace(/'/g, '&#39;'); }   // an attribute value: quotes of both kinds escaped
  function panel(title, bodyHtml) {
    return '<div class="xnp-panel"><div class="xnp-title">' + esc(title) + '</div>' + bodyHtml + '</div>';
  }

  // ---------- Best-Path decision (ported verbatim from xray-api.js — generic, hardcode-free) ----------
  var BGP_CRIT = [
    { key: 'weight', col: 'weight', label: 'Weight',  dir: 1,  val: function (r) { return bnum(r.weight, 0); } },
    { key: 'locprf', col: 'locprf', label: 'LocPrf',  dir: 1,  val: function (r) { return bnum(r.local_pref, 100); } },
    { key: 'aspath', col: 'path',   label: 'AS-Path', dir: -1, val: function (r) { return asPathLen(r.as_path); } },
    { key: 'origin', col: 'path',   label: 'Origin',  dir: -1, val: function (r) { var m = { i: 0, e: 1, '?': 2, igp: 0, egp: 1, incomplete: 2 }; var o = String(r.origin == null ? '' : r.origin).trim().toLowerCase(); return (o in m) ? m[o] : 3; } },   /* nx_readme_audit_v2: the collectors write IGP / EGP / incomplete */
    { key: 'metric', col: 'metric', label: 'MED',     dir: -1, val: function (r) { return bnum(r.metric, 0); } },
    { key: 'peer',   col: null,     label: 'eBGP > iBGP', dir: -1, noVal: true, val: function (r) { var t = String(r && r.peer_type || '').toLowerCase(); return t === 'ebgp' ? 0 : (t === 'ibgp' || t === 'confed') ? 1 : null; } }   /* nx_peer_type (v1.8): same as xray-api.js */
  ];
  function bnum(v, d) { var n = parseInt(v, 10); return isNaN(n) ? d : n; }
  function nbrAS(r) { var t = (r.as_path || '').split(/\s+/).filter(Boolean); return t.length ? t[0] : ''; }
  // AS_PATH length for the best-path step: a confederation segment "( ... )" does not count (RFC 5065 5.3),
  // an AS_SET "{ ... }" counts as 1 (RFC 4271 9.1.2.2) — same rule as xray-core.js's _xrayAsPathLen.
  function asPathLen(p) {
    if (!p) return 0;
    var s = String(p).replace(/\([^)]*\)/g, ' ').replace(/\{[^}]*\}/g, ' {set} ');
    return s.split(/\s+/).filter(Boolean).length;
  }
  function isBest(r) { return (r.status || '').indexOf('>') !== -1 || r.best === true; }
  // ECMP: -> { next-hop: true } when 2+ paths of this destination are multipath, else null. FRR's table json marks
  // multipath only on the non-best equal paths, so the best (status ">") joins them too — same rule as xray-core.js's
  // _xrayEcmpOf / xray-api.js's _xrayEcmpOf.
  function ecmpOf(grp) {
    var anyMp = (grp || []).some(function (r) { return r && r.multipath; });
    var mp = (grp || []).filter(function (r) { return r && (r.multipath || (anyMp && String(r.status || '').indexOf('>') !== -1)) && (r.nexthop || r.next_hop); });
    if (mp.length < 2) return null;
    var out = {};
    mp.forEach(function (r) { out[r.nexthop || r.next_hop] = true; });
    return out;
  }
  function decide(group) {
    if (!group || !group.length) return null;
    var best = null, i; for (i = 0; i < group.length; i++) { if (isBest(group[i])) { best = group[i]; break; } }
    if (!best) return { kind: 'nobest' };
    var localOrigin = bnum(best.weight, 0) === 32768;
    if (group.length < 2) return { kind: localOrigin ? 'local' : 'single', best: best, col: null };
    // Each step compares the best only with the paths still in play after the earlier steps (a path cut at LocPrf no
    // longer counts at AS-Path), the same as xray-api.js / xray-core.js. MED is compared only among the remaining paths
    // of the best's neighbor AS. Before, every step compared the whole group again, so three paths where a step cut
    // some but not all came out "no single decider".
    var chain = [], medSkipped = false, alive = group, c;
    for (c = 0; c < BGP_CRIT.length; c++) {
      var crit = BGP_CRIT[c];
      if (crit.key === 'peer' && alive.some(function (r) { return crit.val(r) === null; })) break;   /* nx_peer_type: not in the data -> assert nothing */
      var bv = crit.val(best), cohort = alive;
      if (crit.key === 'metric') {
        var bAS = nbrAS(best); cohort = alive.filter(function (r) { return nbrAS(r) === bAS; });
        if (cohort.length < 2) {
          var anyDiff = alive.some(function (r) { return r !== best && crit.val(r) !== bv; });
          chain.push({ crit: crit, bestVal: bv, cmpVal: anyDiff ? null : bv, status: anyDiff ? 'skip' : 'tie' });
          if (anyDiff) medSkipped = true; continue;
        }
      }
      var cmp = null; cohort.forEach(function (r) { if (r === best) return; var v = crit.val(r); cmp = (cmp === null) ? v : (crit.dir > 0 ? Math.max(cmp, v) : Math.min(cmp, v)); });
      if (cohort.every(function (r) { return crit.val(r) === bv; })) { chain.push({ crit: crit, bestVal: bv, cmpVal: cmp, status: 'tie' }); continue; }
      if (!cohort.every(function (r) { return r === best || (crit.dir > 0 ? bv >= crit.val(r) : bv <= crit.val(r)); })) {   // only a better path makes it ambiguous
        chain.push({ crit: crit, bestVal: bv, cmpVal: cmp, status: 'amb' }); return { kind: 'ambiguous', best: best, chain: chain, col: null };
      }
      if (cohort.some(function (r) { return r !== best && crit.val(r) === bv; })) {   // some tie, the rest fall out
        alive = cohort.filter(function (r) { return crit.val(r) === bv; }); chain.push({ crit: crit, bestVal: bv, cmpVal: bv, status: 'tie' }); continue;
      }
      chain.push({ crit: crit, bestVal: bv, cmpVal: cmp, status: 'win' });
      return { kind: 'decided', best: best, chain: chain, criterion: crit, bestVal: bv, cmpVal: cmp, col: crit.col };
    }
    return { kind: medSkipped ? 'medskip' : 'tie', best: best, chain: chain, col: null };
  }
  function chainHtml(chain) {
    if (!chain || !chain.length) return '';
    var parts = chain.map(function (st) {
      var op = st.crit.dir > 0 ? '>' : '<';
      if (st.status === 'skip') return '<span class="xnp-step-tie">' + st.crit.label + ' (skipped: diff AS)</span>';
      if (st.status === 'tie') { var t = (st.crit.key === 'origin' || st.crit.noVal) ? (st.crit.label + ' (tie)') : (st.crit.label + ' ' + st.bestVal + '=' + st.cmpVal); return '<span class="xnp-step-tie">' + t + '</span>'; }
      var txt = (st.crit.key === 'origin' || st.crit.noVal) ? st.crit.label : (st.crit.label + ' ' + st.bestVal + op + st.cmpVal);
      return '<span class="xnp-step-' + (st.status === 'win' ? 'win' : 'amb') + '">' + txt + (st.status === 'win' ? ' ✅' : ' ?') + '</span>';
    });
    return '<div class="xnp-chain">' + parts.join(' → ') + '</div>';
  }
  // The reason the collector stored for the best path (DATA-CONTRACT 4.4 `reason`; `sel_reason` is read as a synonym):
  // FRR's own selectionReason, or the step the IOS-XE collector worked out from the printed columns. "First path
  // received" / "Nothing to select" name no step, so they are not used; nor does "Nothing left to compare" (every
  // attribute tied - xray-core.js drops it the same way: the ECMP box must not show it as if it were a named
  // tie-breaker).
  function storedReason(best) {
    var r = best && (typeof best.reason === 'string' ? best.reason : (typeof best.sel_reason === 'string' ? best.sel_reason : ''));
    r = String(r || '').trim();
    return /^(first path received|nothing to select|nothing left to compare)$/i.test(r) ? '' : r;
  }
  // nx_nbr_device_name (n:54): a fe80 (link-local, unnumbered) next hop has no IPv4 subnet to find its
  // interface by - routing_table's own nexthops (ip + iface pairs) already pair them up (DATA-CONTRACT).
  // Only called when the caller passed routingTable / peerLinks (opts.routingTable / opts.peerLinks); old
  // callers that don't pass them see exactly the same text as before (no annotation).
  function ifaceForNexthop(routingTable, nh) {
    if (!/^fe80:/i.test(String(nh || '')) || !Array.isArray(routingTable)) return null;
    for (var i = 0; i < routingTable.length; i++) {
      var nhs = routingTable[i] && routingTable[i].nexthops;
      if (!Array.isArray(nhs)) continue;
      for (var j = 0; j < nhs.length; j++) { if (nhs[j] && nhs[j].ip === nh && nhs[j].iface) return nhs[j].iface; }
    }
    return null;
  }
  // exactly one device on that interface (peer_links) -> its name; none, or more than one (a shared
  // segment) -> null, so the caller leaves the text as it was rather than guess.
  function ifaceDevice(peerLinks, iface) {
    if (!iface || !Array.isArray(peerLinks)) return null;
    var hits = peerLinks.filter(function (l) { return l && l.iface === iface && l.peer; });
    return hits.length === 1 ? hits[0].peer : null;
  }
  function reasonHtml(p, dec, nos, ec, nxBadN, peerLinks, routingTable) {
    if (!dec) return '';
    if (ec) {
      var nhs = Object.keys(ec).sort(), n = nhs.length;
      var labeled = nhs.map(function (nh) {
        var iface = ifaceForNexthop(routingTable, nh), dev = iface ? ifaceDevice(peerLinks, iface) : null;
        var suffix = iface ? (' (' + esc(iface) + (dev ? ' = ' + esc(dev) : '') + ')') : '';
        return esc(nh) + suffix;
      });
      var joined = n === 2 ? (labeled[0] + ' and ' + labeled[1]) : labeled.slice(0, -1).join(', ') + ' and ' + labeled[n - 1];
      var fr = storedReason(dec.best);
      var by = fr ? (' was picked by <b>' + esc(fr) + '</b> (the tie-breaker FRR reported).') : ' was picked by FRR.';
      return '<div class="xnp-reason"><b>ECMP — ' + n + ' paths forward traffic equally</b> (maximum-paths): ' + esc(p) + ' via ' + joined + ' are equal up to the multipath step. <b>&gt;</b> only marks the representative —' + by + '</div>' + chainHtml(dec.chain);
    }
    if (dec.kind === 'nobest') return '<div class="xnp-reason xnp-note">◦ ' + esc(p) + ' → no valid path</div>';
    if (dec.kind === 'single') return nxBadN ? '<div class="xnp-reason xnp-note">★ ' + esc(p) + ' → <b>only usable path</b></div>' : '<div class="xnp-reason xnp-note">★ ' + esc(p) + ' → <b>only path</b> (no alternatives)</div>';
    if (dec.kind === 'local') return '<div class="xnp-reason xnp-note">★ ' + esc(p) + ' → <b>locally originated</b> (always preferred)</div>';
    var ch = chainHtml(dec.chain);
    if (dec.kind === 'decided') {
      var op = dec.criterion.dir > 0 ? '>' : '<';
      var cmp = (dec.criterion.key !== 'origin' && !dec.criterion.noVal && dec.cmpVal !== null) ? ' (' + dec.bestVal + ' ' + op + ' ' + dec.cmpVal + ')' : '';
      return '<div class="xnp-reason">★ ' + esc(p) + ' → best path by <b>' + dec.criterion.label + '</b>' + cmp + '</div>' + ch;
    }
    // The visible attributes do not decide. A stored reason names the step; without one, the tie is decided by a step
    // the table does not show (FRR: eBGP > iBGP -> IGP metric -> Older Path -> Router ID) and no single step is asserted.
    var fr = storedReason(dec.best);
    var peerDone = (dec.chain || []).some(function (x) { return x.crit && x.crit.key === 'peer'; });   /* nx_peer_type: eBGP > iBGP compared and tied */
    var by = fr ? 'best path by <b>' + esc(fr) + '</b>' + (nos === 'ios-xe' ? ' (derived by the collector from the IOS-XE table; IOS-XE reports no reason)' : ' (reported by FRR)')
      : 'decided by <b>a step the table does not show</b> (' + (peerDone ? '' : 'eBGP &gt; iBGP → ') + 'IGP metric → Older Path → Router ID)';
    if (dec.kind === 'medskip') return '<div class="xnp-reason xnp-note">★ ' + esc(p) + ' → <b>MED not compared</b> (different neighbor AS) — ' + by + '</div>' + ch;
    if (dec.kind === 'tie') return '<div class="xnp-reason xnp-note">★ ' + esc(p) + ' → all visible attributes equal — ' + by + '</div>' + ch;
    return '<div class="xnp-reason xnp-note">★ ' + esc(p) + ' → <b>no single decider</b> — ' + (fr ? by : 'a later step not in the data') + '</div>' + ch;
  }
  // one destination = the prefix with its length (FRR gives `prefix` without it and `prefixlen` beside it) in one VRF
  function destOf(r) {
    var p = String(r.prefix || ''), len = r.prefixlen;
    if (p.indexOf('/') < 0 && len != null && len !== '') p += '/' + len;
    var v = r.vrf; v = (v == null || v === '' || v === 'default') ? '' : String(v);
    return { label: p, vrf: v, key: v + '|' + p };
  }
  // bgpView(routes, opts?)  —  opts.nos = the node's OS ('ios-xe' words a stored reason as the collector's, not FRR's)
  /* nx_bgp_table_data: the BGP table's content as plain data - internal use (gate tests, future tooling)
     only. bgpView, the function every caller uses, reads it to build the same HTML as before; nothing here is
     unified with xray-core.js or xray-api.js (each keeps its own answer - a later step). */
  function _bgpTableData(routes) {
    var order = [], groups = {};
    routes.forEach(function (r) { var d = destOf(r); if (!groups[d.key]) { groups[d.key] = { dest: d, rows: [] }; order.push(d.key); } groups[d.key].rows.push(r); });
    var out = { order: order, groups: {} };
    order.forEach(function (k) {
      var grp = groups[k].rows, d = groups[k].dest;
      var nxOk = grp.filter(function (r) { return !(r && r.valid === false); });   // decide among usable paths only (same as xray-core.js)
      var nxBadN = grp.length - nxOk.length;
      var dec = nxOk.length ? decide(nxOk) : { kind: 'nobest' };   // nx_bgp_all_invalid: say "no valid path", not silence, when every route here is invalid (same as xray-core.js)
      var decCol = (dec && dec.kind === 'decided') ? dec.col : null;
      var ec = ecmpOf(grp);   // ECMP is checked on every route of the group, same as xray-core.js / xray-api.js
      var rows = grp.map(function (rt) {
        var best = isBest(rt), w = (rt.weight === 0 || rt.weight) ? rt.weight : '';
        var nh = rt.next_hop || rt.nexthop || '';
        var pathDisp = (rt.as_path || '') + (rt.origin ? ((rt.as_path ? ' ' : '') + rt.origin) : '');
        var locprfShown = (rt.local_pref != null && rt.local_pref !== '') ? rt.local_pref : null;
        return { route: rt, best: best, weightDisp: w, nexthop: nh, pathDisp: pathDisp, locprfShown: locprfShown };
      });
      out.groups[k] = { dest: d, dec: dec, decCol: decCol, ecmp: ec, nxBadN: nxBadN, rows: rows };
    });
    return out;
  }
  function bgpView(routes, opts) {
    var nos = opts && opts.nos, peerLinks = (opts && opts.peerLinks) || null, routingTable = (opts && opts.routingTable) || null;
    var data = _bgpTableData(routes);
    var html = '<table class="xnp-bgp"><thead><tr><th>St</th><th>Network</th><th>Next-Hop</th><th>Metric</th><th>LocPrf</th><th>Weight</th><th>Path</th></tr></thead><tbody>';
    var reasons = '';
    data.order.forEach(function (k) {
      var g = data.groups[k], d = g.dest, dec = g.dec, decCol = g.decCol, ec = g.ecmp;
      var nxBadN = g.nxBadN;
      var vrfTag = d.vrf ? ' <span class="xnp-vrf">[vrf ' + esc(d.vrf) + ']</span>' : '';
      g.rows.forEach(function (rowData) {
        var rt = rowData.route, best = rowData.best, w = rowData.weightDisp, nh = rowData.nexthop, pathDisp = rowData.pathDisp;
        var lpDisp = rowData.locprfShown != null ? esc(rowData.locprfShown) : '<span class="xnp-default">100</span>';
        function cell(name, val) { return '<td' + (best && decCol === name ? ' class="xnp-decider"' : '') + '>' + val + '</td>'; }
        html += '<tr' + (best ? ' class="xnp-best"' : '') + '>' +
          '<td><span class="xnp-st">' + esc(rt.status || (rt.best ? '*>' : '* ')) + '</span></td>' +
          '<td>' + esc(d.label) + vrfTag + '</td>' +
          '<td>' + esc(nh) + '</td>' +
          cell('metric', esc(rt.metric == null || rt.metric === '' ? '' : rt.metric)) + cell('locprf', lpDisp) + cell('weight', esc(w)) + cell('path', esc(pathDisp)) +
          '</tr>';
      });
      reasons += reasonHtml(d.label + (d.vrf ? ' [vrf ' + d.vrf + ']' : ''), dec, nos, ec, nxBadN, peerLinks, routingTable);
    });
    html += '</tbody></table>';
    if (reasons) reasons += '<div class="xnp-legend">Best-path order: Weight → LocPrf → AS-Path → Origin → MED → eBGP &gt; iBGP</div>';
    return { table: html, decision: reasons };
  }

  // ---------- Routing table (prefix -> out-iface) ----------
  function routingHtml(state, sel, clickable) {
    var rt = state.routing_table || [];
    if (!rt.length) return '';
    var rows = rt.map(function (r) {
      var on = sel && r.prefix === sel;
      var dst = r.out_iface || r.next_hop || '—';
      return '<tr' + (on ? ' class="xnp-sel"' : '') + (clickable ? ' data-prefix="' + esc(r.prefix) + '"' : '') +
        ' data-find="' + attr([r.prefix, dst, r.protocol || ''].join(' ').toLowerCase()) + '">' +
        '<td>' + esc(r.prefix) + '</td>' +
        '<td>→ ' + esc(dst) + '</td>' +
        '<td class="xnp-proto">' + esc(r.protocol || '') + '</td></tr>';
    }).join('');
    // a filter (prefix / interface / protocol, typed text kept across re-renders) and the count per exit interface
    var byIf = {}; rt.forEach(function (r) { var k = r.out_iface || r.next_hop || '—'; byIf[k] = (byIf[k] || 0) + 1; });
    var counts = Object.keys(byIf).sort(function (a, b) { return byIf[b] - byIf[a] || (a < b ? -1 : 1); })
      .map(function (k) { return '<span class="xnp-cnt" data-find="' + attr(k.toLowerCase()) + '">' + esc(k) + ' ' + byIf[k] + '</span>'; }).join(' ');
    var tools = rt.length > 8 ? '<div class="xnp-tools"><input class="xnp-find" type="search" placeholder="filter: prefix, interface, protocol" aria-label="filter the routing table">' +
      '<div class="xnp-counts">' + rt.length + ' routes · ' + counts + '</div></div>' : '';
    // the table scrolls inside its own box (as in the Full DeepDive): a long table never pushes the figure out of view
    return panel('Routing table', tools + '<div class="xnp-scroll xnp-rt-box"><table class="xnp-rt' + (clickable ? ' xnp-click' : '') + '"><tbody>' + rows + '</tbody></table></div>');
  }

  // ---------- Node figure (position-INDEPENDENT: own fan layout, never reads graph coords) ----------
  function ifaceMap(state) {
    var ifs = state.interfaces || {}, out = {};
    Object.keys(ifs).forEach(function (ifn) {
      var peer = '';
      Object.keys(state).forEach(function (k) { var m = /^(.+)_iface$/.exec(k); if (m && state[k] === ifn) peer = m[1]; });
      var link = (state.peer_links || []).filter(function (l) { return l.iface === ifn; })[0];
      if (link) peer = link.peer;
      out[ifn] = { peer: peer, ip: (ifs[ifn] && ifs[ifn].ip) || '' };
    });
    // if the collector gave no interface list, fall back to the out-ifaces seen in the routing table
    if (!Object.keys(out).length) {
      (state.routing_table || []).forEach(function (r) { if (r.out_iface && r.out_iface !== 'lo' && !out[r.out_iface]) out[r.out_iface] = { peer: '', ip: '' }; });
    }
    return out;
  }
  function selOutIface(state, sel) {
    var row = (state.routing_table || []).filter(function (r) { return r.prefix === sel; })[0];
    return row ? (row.out_iface || '') : '';
  }
  // positions (optional) = { nodeName: {x,y} } straight from the topology JSON / annotations. When
  // given, each interface link is drawn at the REAL angle toward its peer (matches the graph); without
  // them it falls back to a fixed fan (still works, just position-independent).
  function ifaceAngles(state, names, ifm, positions) {
    var self = (positions && state.target_node) ? positions[state.target_node] : null, ang = {};
    if (self) {
      names.forEach(function (ifn) {
        var pp = ifm[ifn].peer && positions[ifm[ifn].peer];
        ang[ifn] = pp ? Math.atan2(pp.y - self.y, pp.x - self.x) : null;   // screen coords (y down) = graph dir
      });
      var miss = names.filter(function (n) { return ang[n] == null; });     // peers without a position: spread
      miss.forEach(function (ifn, i) { ang[ifn] = -Math.PI / 2 + (i + 1) * (Math.PI / (miss.length + 1)); });
    } else {
      names.forEach(function (ifn, i) { ang[ifn] = names.length === 1 ? 0 : (-0.62 + i * (1.24 / (names.length - 1))); });
    }
    return ang;
  }
  // is the adjacency/session on this interface up? (OSPF Full / BGP Established -> colour the tunnel)
  // A physically up interface alone is not an adjacency: without <peer>_has_full there is no tunnel colour.
  function adjUp(state, ifn, peer) {
    var i = state.interfaces && state.interfaces[ifn];
    if (i && i.up === false) return false;
    if (peer && state[peer + '_has_full'] != null) return !!state[peer + '_has_full'];
    return false;
  }
  /* nx_link_rules: the protocols on one interface, styled as the DeepDive styles them (xray-core.js protoStyle). */
  function ospfWord(st) {
    var w = String(st || '').split('/')[0].trim().toLowerCase().replace(/[^a-z0-9]/g, '');
    return { full: 'Full', exstart: 'ExStart', exchange: 'Exchange', loading: 'Loading', '2way': '2-Way', twoway: '2-Way', init: 'Init', attempt: 'Attempt' }[w] || '';
  }
  function ip4n(a) { var m = /^(\d+)\.(\d+)\.(\d+)\.(\d+)/.exec(String(a || '')); return m ? ((+m[1] << 24) >>> 0) + (+m[2] << 16) + (+m[3] << 8) + +m[4] : null; }
  function onSubnet(state, ifn, ip) {
    var x = state.interfaces && state.interfaces[ifn] && state.interfaces[ifn].ip, m = /^([\d.]+)\/(\d+)$/.exec(String(x || '')), a = ip4n(ip);
    if (!m || a == null) return false;
    var len = +m[2], mask = len === 0 ? 0 : len === 32 ? 0xffffffff : ((0xffffffff << (32 - len)) >>> 0);
    return ((a & mask) >>> 0) === ((ip4n(m[1]) & mask) >>> 0);
  }
  var ORANGE = 'var(--xnp-idle,#ff8c00)';
  function linkTunnels(state, ifn, peer) {
    var out = [], nb = (Array.isArray(state.ospf_neighbors) ? state.ospf_neighbors : []).filter(function (n) { return n && n.iface === ifn; })[0];
    var st = nb ? ospfWord(nb.state) : (peer && state[peer + '_has_full'] === true && linkProto(state, peer) === 'ospf' ? 'Full' : '');
    if (st === 'Full') out.push({ proto: 'ospf', col: 'var(--xnp-ospf)', dash: false, op: 1 });
    else if (st === 'ExStart' || st === 'Exchange' || st === 'Loading') out.push({ proto: 'ospf', col: 'var(--xnp-ospf)', dash: true, op: 1 });
    else if (st === '2-Way') out.push({ proto: 'ospf', col: ORANGE, dash: false, op: 1 });
    else if (st === 'Init' || st === 'Attempt') out.push({ proto: 'ospf', col: ORANGE, dash: true, op: 1 });
    var bn = (Array.isArray(state.bgp_neighbors) ? state.bgp_neighbors : []).filter(function (n) { return n && onSubnet(state, ifn, n.ip); });
    var bgpUp = bn.some(function (n) { return /^established$/i.test(n.state || ''); }) || (peer && linkProto(state, peer) === 'bgp' && state[peer + '_has_full'] === true);
    if (bgpUp) out.push({ proto: 'bgp', col: 'var(--xnp-bgp)', dash: false, op: 1 });
    else if (bn.length || (peer && state[peer + '_proto'] === 'bgp')) out.push({ proto: 'bgp', col: 'var(--xnp-bgp)', dash: true, op: 0.42 });
    return out;
  }
  // one interface's link and its tunnels, from p to q: the link in the middle, each tunnel a pair of lines beside it
  function linkSvg(state, ifn, peer, p, q, lw, gap) {
    var up = !(state.interfaces && state.interfaces[ifn] && state.interfaces[ifn].up === false);
    var a = Math.atan2(q[1] - p[1], q[0] - p[0]), px = -Math.sin(a), py = Math.cos(a), n = function (v) { return v.toFixed(1); };
    function ln(off, col, w, dash, op) {
      return '<line x1="' + n(p[0] + px * off) + '" y1="' + n(p[1] + py * off) + '" x2="' + n(q[0] + px * off) + '" y2="' + n(q[1] + py * off) + '" stroke="' + col +
        '" stroke-width="' + w + '" stroke-linecap="round"' + (dash ? ' stroke-dasharray="6 5"' : '') + (op < 1 ? ' opacity="' + op + '"' : '') + ' data-xnp-link="' + esc(ifn) + '"/>';
    }
    if (!up) return { svg: ln(0, 'var(--xnp-down-text,#ff6b6b)', lw + 1, true, 1), tunnels: [] };
    var t = linkTunnels(state, ifn, peer), s2 = ln(0, 'var(--xnp-phys)', lw, false, 1);
    t.forEach(function (x, i) { var off = lw + gap + i * (lw + 2); s2 += ln(off, x.col, lw, x.dash, x.op) + ln(-off, x.col, lw, x.dash, x.op); });
    return { svg: s2, tunnels: t };
  }
  // the legend: the same rules in words (3 rows at the foot of the picture)
  function legendSvg(H) {
    var t = function (x, y, col, txt, dash) {
      // a path, not a line: the legend's swatches are not links or tunnels of the picture
      return '<path class="xnp-legend-swatch" d="M' + x + ',' + (y - 4) + ' h16" stroke="' + col + '" stroke-width="2.5"' + (dash ? ' stroke-dasharray="4 3"' : '') + '/>' +
        '<text x="' + (x + 20) + '" y="' + y + '" fill="' + col + '" font-size="10.5" font-family="monospace">' + txt + '</text>';
    };
    return t(14, H - 41, 'var(--xnp-phys)', 'link up') + t(86, H - 41, 'var(--xnp-down-text,#ff6b6b)', 'link shut down', true) +
      t(14, H - 26, 'var(--xnp-ospf)', 'OSPF Full') + t(98, H - 26, 'var(--xnp-ospf)', 'ExStart…Loading', true) + t(222, H - 26, ORANGE, '2-Way') + t(282, H - 26, ORANGE, 'Init', true) +
      t(14, H - 11, 'var(--xnp-bgp)', 'BGP Established') + t(146, H - 11, 'var(--xnp-bgp)', 'BGP not established', true);
  }
  // tunnel colour is a PER-LINK property (the adjacency/session on that link), not a per-node one:
  // read <peer>_proto for this interface's neighbour, falling back to the node's overall protocol.
  // Both ends carry the same <peer>_proto, so the same link is coloured identically from either side.
  function linkProto(state, peer) { var p = (peer && state[peer + '_proto']) || state.protocol; return p === 'bgp' ? 'bgp' : 'ospf'; }
  function pcolOf(state, peer) { return linkProto(state, peer) === 'bgp' ? 'var(--xnp-bgp)' : 'var(--xnp-ospf)'; }
  function figureSvg(state, sel, positions, marks) {
    var ifm = ifaceMap(state);
    var names = Object.keys(ifm).filter(function (n) { return n !== 'lo'; });
    var W = 420, H = 340, CX = W / 2, CY = H / 2, HW = 70, HH = 52, RER = 38, R = 132;
    var ang = ifaceAngles(state, names, ifm, positions);
    function edge(a) { var dx = Math.cos(a), dy = Math.sin(a), t = Math.min(dx ? HW / Math.abs(dx) : 1e9, dy ? HH / Math.abs(dy) : 1e9); return [CX + dx * t, CY + dy * t]; }
    function re(a) { return [CX + Math.cos(a) * RER, CY + Math.sin(a) * RER]; }   // point on the white RE circle
    marks = marks || {};
    var num = function (v) { return v.toFixed(1); };
    var s = '<svg class="xnp-fig" viewBox="0 0 ' + W + ' ' + H + '" width="100%" preserveAspectRatio="xMidYMid meet">';
    // node box (rounded rect) — drawn first so links/circle sit on top
    s += '<rect x="' + (CX - HW) + '" y="' + (CY - HH) + '" width="' + (HW * 2) + '" height="' + (HH * 2) + '" rx="12" fill="var(--xnp-bg)" stroke="var(--xnp-ok)" stroke-width="2"/>';
    // interface links: run from the white RE circle all the way out to the peer — gray PHYSICAL wire +
    // a protocol-coloured TUNNEL overlay when the adjacency is up (green=OSPF Full, purple=BGP Established)
    names.forEach(function (ifn) {
      var a = ang[ifn], r0 = re(a), ex = CX + Math.cos(a) * R, ey = CY + Math.sin(a) * R, bp = edge(a), up = adjUp(state, ifn, ifm[ifn].peer);
      var pcol = pcolOf(state, ifm[ifn].peer);   // colour THIS link by ITS adjacency protocol
      var anchor = Math.cos(a) < -0.35 ? 'end' : (Math.cos(a) > 0.35 ? 'start' : 'middle');
      var lx = CX + Math.cos(a) * (R + 8), ly = CY + Math.sin(a) * (R + 8) + 4;
      var L = linkSvg(state, ifn, ifm[ifn].peer, r0, [ex, ey], 2.5, 3);   // nx_link_rules
      s += L.svg;
      s += '<rect x="' + num(bp[0] - 5) + '" y="' + num(bp[1] - 5) + '" width="10" height="10" fill="var(--xnp-bg)" stroke="' + (L.tunnels.length ? L.tunnels[0].col : 'var(--xnp-phys)') + '" stroke-width="1.5"/>' +
        '<text x="' + num(lx) + '" y="' + num(ly) + '" fill="var(--xnp-accent)" font-size="13" font-family="monospace" text-anchor="' + anchor + '">' + esc(ifn) + (ifm[ifn].peer ? ' — ' + esc(ifm[ifn].peer) : '') +
        (marks[ifn] ? '<tspan fill="' + markFill(marks[ifn]) + '" font-weight="700">' + markText(marks[ifn]) + '</tspan>' : '') + '</text>';
    });
    // white RoutingEngine circle on top (links terminate at its edge)
    s += '<circle cx="' + CX + '" cy="' + CY + '" r="' + RER + '" fill="var(--xnp-bg)" stroke="var(--xnp-fg)" stroke-width="2.5"/>';
    // forwarding arrow INSIDE the white circle, pointing toward the selected out-iface.
    // Colour it by the forwarding protocol so it stays coherent with the BGP/OSPF tunnel (was fixed green).
    var oif = selOutIface(state, sel);
    var _selRow = (state.routing_table || []).filter(function (r) { return r.prefix === sel; })[0];
    var _fwdBgp = (_selRow && _selRow.protocol === 'bgp') || (state.route_resolution && state.route_resolution.protocol === 'bgp');
    var _fwdCol = _fwdBgp ? 'var(--xnp-bgp)' : 'var(--xnp-ok)';
    if (oif && ang[oif] != null) {
      var a2 = ang[oif], ti = [CX + Math.cos(a2) * (RER - 9), CY + Math.sin(a2) * (RER - 9)], hs = 9;
      s += '<line x1="' + CX + '" y1="' + CY + '" x2="' + num(ti[0]) + '" y2="' + num(ti[1]) + '" stroke="' + _fwdCol + '" stroke-width="4"/>' +
        '<polygon fill="' + _fwdCol + '" points="' + num(ti[0]) + ',' + num(ti[1]) + ' ' + num(ti[0] - Math.cos(a2 - 0.5) * hs) + ',' + num(ti[1] - Math.sin(a2 - 0.5) * hs) + ' ' + num(ti[0] - Math.cos(a2 + 0.5) * hs) + ',' + num(ti[1] - Math.sin(a2 + 0.5) * hs) + '"/>';
    } else {
      s += '<circle cx="' + CX + '" cy="' + CY + '" r="5" fill="#a678e0"/>' +
        (oif === 'lo' ? '<text x="' + CX + '" y="' + (CY - HH - 8) + '" fill="var(--xnp-ok)" font-size="11" text-anchor="middle">→ lo (self)</text>' : '');
    }
    // legend + caption (a node can now have both OSPF and BGP links, so show both tunnel swatches)
    s += legendSvg(H);   // nx_link_rules
    var cap = (state.target_node || 'node') + (sel ? '  ' + sel + (oif ? ' → ' + oif : '') : '');
    s += '<text x="' + (W - 14) + '" y="' + (H - 41) + '" fill="var(--xnp-ok)" font-size="12" text-anchor="end" font-family="monospace">' + esc(cap) + '</text></svg>';
    return '<div class="xnp-panel xnp-figpanel">' + s + '</div>';
  }

  /* nx_panel_figure (v1.8.1): the router as a see-through cylinder (the project's logo), drawn with thick flat strokes:
     the process inside as a dot in its protocol's colour, the chosen route as a thick arrow leaving the cylinder toward
     its out-interface, each link from the cylinder's side (grey physical wire + the protocol tunnel when the adjacency is
     up). Same data and the same meaning as the box figure; only the drawing differs. */
  function figureCylSvg(state, sel, positions, marks) {
    var ifm = ifaceMap(state);
    var names = Object.keys(ifm).filter(function (n) { return n !== 'lo'; });
    var W = 420, H = 340, CX = W / 2, CY = H / 2 - 6, RX = 54, RY = 16, HH = 66, R = 150;
    var TOP = CY - HH, BOT = CY + HH;
    var ang = ifaceAngles(state, names, ifm, positions);
    var num = function (v) { return v.toFixed(1); };
    marks = marks || {};
    function side(a) {   // where a link at angle a leaves the cylinder's outline (its side, or the top / bottom rim)
      var dx = Math.cos(a), dy = Math.sin(a), t = Math.min(dx ? RX / Math.abs(dx) : 1e9, dy ? (HH + RY * 0.6) / Math.abs(dy) : 1e9);
      return [CX + dx * t, CY + dy * t];
    }
    var s = '<svg class="xnp-fig xnp-fig-cyl" viewBox="0 0 ' + W + ' ' + H + '" width="100%" preserveAspectRatio="xMidYMid meet">';
    var protos = {};
    names.forEach(function (ifn) {
      var a = ang[ifn], p0 = side(a), ex = CX + Math.cos(a) * R, ey = CY + Math.sin(a) * R, up = adjUp(state, ifn, ifm[ifn].peer);
      var pcol = pcolOf(state, ifm[ifn].peer);
      if (up) protos[linkProto(state, ifm[ifn].peer)] = true;
      var anchor = Math.cos(a) < -0.35 ? 'end' : (Math.cos(a) > 0.35 ? 'start' : 'middle');
      var lx = CX + Math.cos(a) * (R + 10), ly = CY + Math.sin(a) * (R + 10) + 4;
      s += linkSvg(state, ifn, ifm[ifn].peer, p0, [ex, ey], 3.5, 4).svg;   // nx_link_rules: the link, and each protocol's tunnel beside it
      s += '<text x="' + num(lx) + '" y="' + num(ly) + '" fill="var(--xnp-accent)" font-size="13" font-family="monospace" text-anchor="' + anchor + '">' + esc(ifn) + (ifm[ifn].peer ? ' — ' + esc(ifm[ifn].peer) : '') +
        (marks[ifn] ? '<tspan fill="' + markFill(marks[ifn]) + '" font-weight="700">' + markText(marks[ifn]) + '</tspan>' : '') + '</text>';
    });
    // the cylinder: body (side walls + bottom rim) then the top rim, filled with the ground so the links stop at its edge
    s += '<g fill="var(--xnp-bg)" stroke="var(--xnp-accent)" stroke-width="6" stroke-linejoin="round">' +
      '<path d="M' + (CX - RX) + ',' + TOP + ' L' + (CX - RX) + ',' + BOT + ' A' + RX + ',' + RY + ' 0 0 0 ' + (CX + RX) + ',' + BOT + ' L' + (CX + RX) + ',' + TOP + '"/>' +
      '<ellipse cx="' + CX + '" cy="' + TOP + '" rx="' + RX + '" ry="' + RY + '"/></g>';
    // the process (dot) and the chosen route (arrow out of the cylinder toward the out-interface)
    var oif = selOutIface(state, sel);
    var _selRow = (state.routing_table || []).filter(function (r) { return r.prefix === sel; })[0];
    var _fwdBgp = (_selRow && _selRow.protocol === 'bgp') || (state.route_resolution && state.route_resolution.protocol === 'bgp');
    var _fwdCol = _fwdBgp ? 'var(--xnp-bgp)' : 'var(--xnp-ok)';
    var procBgp = state.protocol === 'bgp' || state.bgp_configured === true;
    var dotCol = procBgp ? 'var(--xnp-bgp)' : 'var(--xnp-ospf)', PX = CX, PY = CY - 10;
    s += '<circle cx="' + PX + '" cy="' + PY + '" r="14" fill="' + dotCol + '"/>';
    if (oif && ang[oif] != null) {
      var a2 = ang[oif], e2 = side(a2), tip = [e2[0] - Math.cos(a2) * 7, e2[1] - Math.sin(a2) * 7], hs = 20;   // the tip stops at the inside of the cylinder wall (it does not reach the link)
      var base = [tip[0] - Math.cos(a2) * hs * 0.9, tip[1] - Math.sin(a2) * hs * 0.9];
      s += '<line x1="' + PX + '" y1="' + PY + '" x2="' + num(base[0]) + '" y2="' + num(base[1]) + '" stroke="' + _fwdCol + '" stroke-width="7" stroke-linecap="round"/>' +
        '<polygon fill="' + _fwdCol + '" points="' + num(tip[0]) + ',' + num(tip[1]) + ' ' + num(tip[0] - Math.cos(a2 - 0.45) * hs) + ',' + num(tip[1] - Math.sin(a2 - 0.45) * hs) + ' ' + num(tip[0] - Math.cos(a2 + 0.45) * hs) + ',' + num(tip[1] - Math.sin(a2 + 0.45) * hs) + '"/>';
    } else if (oif === 'lo') {
      s += '<text x="' + CX + '" y="' + (TOP - RY - 8) + '" fill="var(--xnp-ok)" font-size="11" text-anchor="middle">→ lo (self)</text>';
    }
    // the protocols that run here, under the cylinder
    if (procBgp) protos.bgp = true; else if (state.protocol === 'ospf') protos.ospf = true;
    var pl = ['ospf', 'bgp'].filter(function (k) { return protos[k]; }).map(function (k) { return k.toUpperCase(); }).join(' · ');
    if (pl) s += '<text x="' + CX + '" y="' + (BOT + RY + 22) + '" fill="var(--xnp-accent)" font-size="12" text-anchor="middle" font-family="monospace">' + pl + '</text>';
    s += legendSvg(H);   // nx_link_rules
    var cap = (state.target_node || 'node') + (sel ? '  ' + sel + (oif ? ' → ' + oif : '') : '');
    s += '<text x="' + (W - 14) + '" y="' + (H - 41) + '" fill="var(--xnp-ok)" font-size="12" text-anchor="end" font-family="monospace">' + esc(cap) + '</text></svg>';
    return '<div class="xnp-panel xnp-figpanel">' + s + '</div>';
  }
  // which figure: opts.figureStyle ('cylinder' | 'box'), else the CSS variable --xnp-figure on the container (a skin sets
  // it), else the cylinder
  function figureStyleOf(container, opts) {
    var v = opts && opts.figureStyle;
    if (v !== 'box' && v !== 'cylinder') {
      try { v = String(getComputedStyle(container).getPropertyValue('--xnp-figure') || '').trim().replace(/^["']|["']$/g, ''); } catch (e) { v = ''; }
    }
    return v === 'box' ? 'box' : 'cylinder';
  }

  /* nx_plan_lines: a proposed fix (the answer of scripts/xray-plan.js / MCP explain_plan) as one panel */
  var PLAN_WORD = { fixes: 'fixes', requirement: 'for a requirement', not_linked: 'no link found', '?': '?' };
  function planHtml(plan) {
    if (!plan || !Array.isArray(plan.lines) || !plan.lines.length) return '';
    var req = plan.requirements && plan.requirements.text ? '<div class="xnp-plan-req">Requirement (as given): ' + esc(plan.requirements.text) + '</div>' : '';
    /* the check now: each condition met or not, and which lines of the plan are tied to it */
    if (Array.isArray(plan.checks) && plan.checks.length) {
      var lineNo = {}; plan.lines.forEach(function (x) { lineNo[x.n] = x.line; });
      req += '<div class="xnp-plan-checks"><div class="xnp-plan-why">The check now</div>' + plan.checks.map(function (c) {
        var cond = Array.isArray(c.condition) ? c.condition : [];
        var items = Array.isArray(cond[3]) ? cond[3].map(function (x) { return Array.isArray(x) ? x[0] + (x[1] === 'eq' ? '=' : ' ' + x[1] + ' ') + String(x[2]) : String(x); }).join(' ') : '';
        return '<div class="xnp-plan-chk ' + (c.met_now ? 'xnp-plan-met' : 'xnp-plan-unmet') + '"><span class="xnp-plan-tag">' + (c.met_now ? '✓ met' : '✕ not met') + '</span> ' +
          esc([cond[0], cond[1], cond[2], items].join(' ')) +
          (c.lines && c.lines.length ? ' <span class="xnp-plan-why">← ' + c.lines.map(function (n) { return esc(lineNo[n] || ('line ' + n)); }).join(' / ') + '</span>' : '') + '</div>';
      }).join('') + '</div>';
    }
    var rows = plan.lines.map(function (x) {
      var cls = x.tag === '?' ? 'q' : esc(x.tag || 'not_linked');
      if (x.header) return '<div class="xnp-plan-row xnp-plan-hd"><span class="xnp-plan-tag" style="visibility:hidden">-</span><span class="xnp-plan-line">' + esc(x.line) + '</span></div>';
      return '<div class="xnp-plan-row xnp-plan-' + cls + '"><span class="xnp-plan-tag">' + esc(PLAN_WORD[x.tag] || x.tag) + '</span><span><span class="xnp-plan-line">' +
        esc(x.line) + '</span><br><span class="xnp-plan-why">' + esc(x.because || '') + '</span></span></div>';
    }).join('');
    return panel('Proposed fix: what each line is for', req + rows + (plan.note ? '<div class="xnp-plan-why">' + esc(plan.note) + '</div>' : ''));
  }
  // the interfaces the plan's lines touch, with the strongest tag: { eth2: 'fixes', eth1: 'requirement' }
  function planMarks(plan) {
    var rank = { fixes: 4, requirement: 3, '?': 2, not_linked: 1 }, out = {};
    ((plan && plan.lines) || []).forEach(function (x) { (x.touches || []).forEach(function (i) { if (!out[i] || rank[x.tag] > rank[out[i]]) out[i] = x.tag; }); });
    return out;
  }
  function markText(tag) { return tag === 'fixes' ? ' · fix' : tag === 'requirement' ? ' · for a requirement' : ''; }
  function markFill(tag) { return tag === 'fixes' ? 'var(--xnp-down-text,#ff6b6b)' : 'var(--xnp-bgp)'; }

  function noOspfLinks(s, all) {   /* nx_no_ospf_link: the same rule as xray-core.js _xrayNoOspfLinks */
    if (!s || !all || typeof all !== 'object') return [];
    var o = s.ospf_ifaces; if (!o || typeof o !== 'object' || Array.isArray(o)) return [];
    var me = String(s.target_node || ''), ifs = s.interfaces || {}, out = [];
    (Array.isArray(s.peer_links) ? s.peer_links : []).forEach(function (r) {
      if (!r || !r.iface || !r.peer || o[r.iface] || (ifs[r.iface] && ifs[r.iface].up === false)) return;
      var ps = all[r.peer]; if (!ps || typeof ps !== 'object' || ps.nx_unread) return;
      var pu = ps.nx_unread_parts && typeof ps.nx_unread_parts === 'object' ? ps.nx_unread_parts : {};   /* the far end's OSPF was read (as xray-core.js _xrayPeerOspfRead) */
      if (pu.ospf_neighbors || pu.ospf_ifaces || !(ps.ospf_configured === false || (ps.ospf_ifaces && typeof ps.ospf_ifaces === 'object' && !Array.isArray(ps.ospf_ifaces)))) return;
      var po = ps.ospf_ifaces && typeof ps.ospf_ifaces === 'object' ? ps.ospf_ifaces : {};
      var back = (Array.isArray(ps.peer_links) ? ps.peer_links : []).filter(function (x) { return x && x.peer === me; });
      var ip0 = function (v) { return String(v || '').split('/')[0]; };
      var mine = back.filter(function (x) { return (r.peer_ip && ip0(x.ip) === ip0(r.peer_ip)) || (r.ip && x.peer_ip && ip0(x.peer_ip) === ip0(r.ip)); });
      if (mine.length) back = mine;
      if (!back.length || back.some(function (x) { return po[x.iface]; })) return;
      var bgpHere = (Array.isArray(s.bgp_neighbors) ? s.bgp_neighbors : []).some(function (b) {   /* a BGP link without OSPF is meant (as xray-core.js _xrayBgpOnLink) */
        if (!b || !/^established/i.test(String(b.state || ''))) return false;
        var ip = ip0(b.ip || b.peer_ip);
        return (b.iface && b.iface === r.iface) || (ip && (ip === ip0(r.peer_ip) || back.some(function (x) { return ip0(x.ip) === ip; })));
      });
      if (bgpHere) return;
      out.push({ iface: r.iface, peer: r.peer });
    });
    return out;
  }
  /* nx_wrong_rule_id: the row data for What's wrong, each row tagged with the rule that found it (ruleId) -
     internal use (gate tests, future tooling) only. wrongHtml strips it before building the same HTML as before. */
  function _wrongRowsRuleId(state) {
    var ifs = state.interfaces || {}, o = state.ospf_ifaces, nb = Array.isArray(state.bgp_neighbors) ? state.bgp_neighbors : null;
    var items = [];
    Object.keys(ifs).forEach(function (k) { if (!/^lo/i.test(k) && ifs[k] && ifs[k].up === false) items.push({ kind: 'down', ruleId: 'iface_down', text: esc(k) + ': interface down' }); });
    var nbrState = function (ifn) { var l = Array.isArray(state.ospf_neighbors) ? state.ospf_neighbors : []; for (var i = 0; i < l.length; i++) if (l[i] && l[i].iface === ifn && l[i].state) return String(l[i].state).split('/')[0]; return ''; };
    var lbl = { mtu: 'MTU', hello: 'hello', dead: 'dead', network_type: 'network type', area: 'area', auth: 'auth', passive: 'passive' };
    var val = function (f, v) { return v == null || v === '' ? '?' : f === 'passive' ? (v ? 'yes' : 'no') : String(v); };
    if (o && typeof o === 'object' && !Array.isArray(o)) Object.keys(o).forEach(function (ifn) {
      var r = o[ifn]; if (!r || typeof r !== 'object' || Array.isArray(r) || (ifs[ifn] && ifs[ifn].up === false)) return;
      var mm = Array.isArray(r.mismatch) ? r.mismatch : [], st = nbrState(ifn), adj = r.neighbors_adjacent > 0 || /^full/i.test(st);
      var rem = r.remote && typeof r.remote === 'object' ? r.remote : {};
      var pairs = mm.map(function (f) { return (lbl[f] || f) + ' ' + val(f, r[f]) + ' \u21d4 ' + val(f, rem[f]); }).join(' · ');
      var head = esc(ifn) + (r.peer ? ' \u2192 ' + esc(r.peer) : '') + ': OSPF ';
      if (mm.length && adj) items.push({ kind: 'warn', ruleId: 'ospf_mismatch', text: head + 'Full, but ' + esc(pairs) });
      else if (mm.length) items.push({ kind: 'down', ruleId: 'ospf_no_adjacency', text: head + 'no adjacency \u2014 ' + esc(pairs) });
      else if (!adj && r.peer && r.passive !== true && (r.neighbors_adjacent === 0 || (st && !/^full/i.test(st)))) items.push({ kind: 'down', ruleId: 'ospf_no_adjacency', text: head + 'no adjacency' + (st ? ' (' + esc(st) + ')' : '') });
    });
    (nb || []).forEach(function (b) {
      if (!b || /^established/i.test(String(b.state || ''))) return;
      items.push({ kind: 'down', ruleId: 'bgp_not_established', text: 'BGP ' + esc(b.ip || b.peer_ip || '?') + (b.remote_as ? ' (AS ' + esc(b.remote_as) + ')' : '') + ': ' + esc(b.state || 'not established') });
    });
    return items;
  }
  function _stripRuleId(row) {
    var o = {}; Object.keys(row).forEach(function (k) { if (k !== 'ruleId') o[k] = row[k]; }); return o;
  }
  function wrongHtml(state, opts) {
    var ifs = state.interfaces || {}, o = state.ospf_ifaces, nb = Array.isArray(state.bgp_neighbors) ? state.bgp_neighbors : null;
    var hasO = !!(o && typeof o === 'object' && !Array.isArray(o));
    if (!hasO && !nb) return '';
    var items = _wrongRowsRuleId(state).map(_stripRuleId);
    var body = items.length ? items.map(function (it) { return '<div class="xnp-wrong-' + it.kind + '">' + (it.kind === 'warn' ? '\u26a0 ' : '\u2715 ') + it.text + '</div>'; }).join('')
      : '<div class="xnp-wrong-clear">No adjacency or value mismatch (check the routes and BGP attributes)</div>';   /* grey words, not a green tick (as the Full DeepDive) */
    /* nx_no_ospf_link: a link where neither end runs OSPF, in grey under the list (not a wrong) - as the Full DeepDive */
    noOspfLinks(state, labStates(opts)).forEach(function (l) { body += '<div class="xnp-wrong-noospf" style="color:#90a4ae">\u00b7 ' + esc(l.iface) + ' \u2192 ' + esc(l.peer) + ': neither end runs OSPF on this link</div>'; });
    // v1.4 nx_ospf_nbr_counts: how many OSPF interfaces facing a neighbor are Full / not (as the Full DeepDive's Neighbor line)
    if (hasO) {
      var links = Array.isArray(state.peer_links) ? state.peer_links : [], nl = Array.isArray(state.ospf_neighbors) ? state.ospf_neighbors : [], cf = 0, cn = 0;
      Object.keys(o).forEach(function (ifn) {
        var r = o[ifn]; if (!r || typeof r !== 'object' || Array.isArray(r) || r.passive === true) return;
        if (!r.peer && !links.some(function (x) { return x && x.iface === ifn && x.peer; })) return;
        var mine = nl.filter(function (x) { return x && x.iface === ifn; });
        if (mine.length ? mine.some(function (x) { return x.full || /^full/i.test(String(x.state || '')); }) : r.neighbors_adjacent > 0) cf++; else cn++;
      });
      if (cf + cn) body = '<div class="xnp-wrong-count" title="OSPF interfaces facing a neighbor: with a Full adjacency / without">OSPF neighbor: <span class="xnp-wrong-none">Full ' + cf + '</span>' +
        (cn ? ' \u00b7 <span class="xnp-wrong-down">no adjacency ' + cn + '</span>' : '') + '</div>' + body;
    }
    return panel("What's wrong", body);
  }
  // v1.4 nx_state_diff_page: under What's wrong, what changed for this router since a baseline kept on the page (xray-diff.js,
  // in memory only). The whole lab is compared: opts.states, or the page's window.LIVE_STATES. Nothing without xray-diff.js.
  function labStates(opts) { return (opts && opts.states) || (typeof window !== 'undefined' && window.LIVE_STATES) || null; }
  function diffHtml(state, opts) {
    var xd = typeof window !== 'undefined' && window.xrayDiff, now = labStates(opts);
    if (!xd || !now || !state.target_node) return '';
    var res; try { res = xd.changeLines(now, String(state.target_node), 'en'); } catch (e) { return ''; }
    var btn = function (act, label) { return '<span class="xnp-diff-btn" data-xnp-diff="' + act + '">' + esc(label) + '</span>'; };
    if (!res) return '<div class="xnp-diff-keep">' + btn('keep', '◎ Snapshot the state now (change the config, then see the diff)') + '</div>';
    var t = res.at, hh = ('0' + t.getHours()).slice(-2) + ':' + ('0' + t.getMinutes()).slice(-2) + ':' + ('0' + t.getSeconds()).slice(-2);
    // folded when there are many (as the Full DeepDive): the first FEW, then "▸ N more"; open / closed kept while the page is open
    var FEW = 3, MAX = 50, open = !!window._xrayDiffOpen, rest = res.items.length - FEW;
    var body = res.none ? '<div class="xnp-diff-none">(none) no change since the snapshot</div>'
      : res.items.slice(0, res.items.length <= FEW ? FEW : open ? MAX : FEW).map(function (it) { return '<div class="xnp-diff-' + esc(it.tone) + '">' + esc(it.text) + '</div>'; }).join('') +
        (rest > 0 ? '<div>' + btn('more', open ? '▾ fewer' : '▸ ' + rest + ' more') + '</div>' : '') +
        (open && res.items.length > MAX ? '<div class="xnp-dim">(and ' + (res.items.length - MAX) + ' more: see xray-query diff / MCP state_diff)</div>' : '');
    return panel('Diff since the snapshot (' + hh + ')', body + '<div class="xnp-diff-acts">' + btn('keep', 'retake') + ' · ' + btn('clear', 'clear') + '</div>');
  }
  function bgpHtml(state) {
    var routes = state.bgp_routes;
    if (!routes || !routes.length) {
      // only show an empty BGP box for nodes that actually run BGP (avoid noise on pure-OSPF nodes)
      if (state.protocol !== 'bgp' && !state.bgp_configured) return '';
      return panel('BGP Table', '<div class="xnp-dim">no routes (BGP session not established)</div>');
    }
    var v = bgpView(routes, { nos: state.nos, peerLinks: state.peer_links, routingTable: state.routing_table });
    var tgt = state.target_node ? ' (' + state.target_node + ')' : '';
    return panel('BGP Table — show ip bgp' + tgt, '<div class="xnp-scroll xnp-bgp-box">' + v.table + '</div>') +
      (v.decision ? panel('Best-Path Decision', v.decision) : '');
  }

  /* nx_render (v1.8.1): the stylesheet as text, so a static page (scripts/xray-render.js) carries the same look */
  function cssText() {
    var s = { textContent: '' };
    // Every colour/size is a CSS custom property with a default, so a host can re-theme the panel by
    // overriding the variables on .xnp-root (or any ancestor) — e.g. map them to VS Code theme vars.
    s.textContent =
      '.xnp-root{' +
        '--xnp-fg:#cfe8ee;--xnp-bg:#0b141c;--xnp-border:#1f3a2a;--xnp-accent:#4dd0e1;' +
        '--xnp-route-fg:#bfe8c8;--xnp-muted:#5f7d8a;--xnp-sel-bg:#12331f;--xnp-ok:#39e639;' +
        '--xnp-bgp-header:#9a7fd1;--xnp-decider:#e0a84d;--xnp-decider-strong:#ffd54f;--xnp-note:#7facc9;' +
        '--xnp-ospf:#39e639;--xnp-bgp:#9a7fd1;--xnp-phys:#46586a;' +
        '--xnp-font:12px/1.45 "Cascadia Code",Consolas,Menlo,monospace;' +
        'font:var(--xnp-font);color:var(--xnp-fg)}' +
      '.xnp-panel{background:var(--xnp-bg);border:1px solid var(--xnp-border);border-radius:6px;padding:8px 10px;margin:0 0 10px 0}' +
      '.xnp-title{color:var(--xnp-accent);font-weight:700;letter-spacing:.3px;margin-bottom:6px}' +
      '.xnp-rt{border-collapse:collapse;width:100%}' +
      '.xnp-rt td{padding:2px 8px 2px 0;color:var(--xnp-route-fg);white-space:nowrap}' +
      '.xnp-rt td.xnp-proto{color:var(--xnp-muted);font-size:11px;text-align:right;width:100%}' +
      '.xnp-rt tr.xnp-sel td{background:var(--xnp-sel-bg);color:var(--xnp-ok)}' +
      '.xnp-bgp{border-collapse:collapse;width:100%}' +
      '.xnp-bgp th{color:var(--xnp-bgp-header);font-weight:600;text-align:left;padding:2px 10px 4px 0;border-bottom:1px solid var(--xnp-border)}' +
      '.xnp-bgp td{padding:2px 10px 2px 0;white-space:nowrap;color:var(--xnp-fg)}' +
      '.xnp-bgp tr.xnp-best td{color:var(--xnp-ok)}' +
      '.xnp-bgp .xnp-st{color:var(--xnp-ok);font-weight:700}' +
      '.xnp-bgp td.xnp-decider{outline:1px solid var(--xnp-decider);outline-offset:-1px;border-radius:2px}' +
      '.xnp-bgp .xnp-default{color:var(--xnp-muted)}' +
      '.xnp-bgp .xnp-vrf{color:var(--xnp-muted);font-size:10px}' +
      '.xnp-reason{color:var(--xnp-fg);margin-top:4px}.xnp-reason b{color:var(--xnp-decider-strong)}' +
      '.xnp-reason.xnp-note{color:var(--xnp-note)}' +
      '.xnp-chain{margin-top:3px;font-size:10px;color:var(--xnp-muted);line-height:1.6}' +
      '.xnp-chain .xnp-step-tie{color:var(--xnp-muted)}.xnp-chain .xnp-step-win{color:var(--xnp-decider-strong);font-weight:700}.xnp-chain .xnp-step-amb{color:var(--xnp-decider);font-weight:700}' +
      '.xnp-legend{margin-top:6px;font-size:10px;color:var(--xnp-muted)}' +
      '.xnp-dim{color:var(--xnp-muted)}' +
      '.xnp-figpanel{padding:6px 8px;position:sticky;top:0;z-index:2}.xnp-fig{display:block;max-height:360px}' +
      // the scroll bar is always shown (overflow-y: scroll = the browser's own bar, dark with color-scheme; Firefox: thin), and a soft
      // shade at the top / bottom edge says there is more (also where the system hides the bar until touched: macOS, phones)
      '.xnp-scroll{max-height:var(--xnp-scroll-h,240px);overflow-y:scroll;overscroll-behavior:contain;color-scheme:var(--xnp-scheme,dark);' +   /* nx_skin_surface: a light skin sets --xnp-scheme light */
        'background:linear-gradient(var(--xnp-bg) 30%,rgba(11,20,28,0)) center top,linear-gradient(rgba(11,20,28,0),var(--xnp-bg) 70%) center bottom,' +
        'radial-gradient(farthest-side at 50% 0,var(--xnp-shade,rgba(77,208,225,.35)),rgba(0,0,0,0)) center top,radial-gradient(farthest-side at 50% 100%,var(--xnp-shade,rgba(77,208,225,.35)),rgba(0,0,0,0)) center bottom;' +
        'background-repeat:no-repeat;background-size:100% 28px,100% 28px,100% 10px,100% 10px;background-attachment:local,local,scroll,scroll}' +
      '@supports (-moz-appearance:none){.xnp-scroll{scrollbar-width:thin;scrollbar-color:var(--xnp-scroll-thumb,#3a9aa8) var(--xnp-scroll-track,#12232e)}}' +
      '.xnp-tools{margin:0 0 6px 0}.xnp-find{width:100%;box-sizing:border-box;background:var(--xnp-bg);color:var(--xnp-fg);border:1px solid var(--xnp-border);border-radius:4px;padding:3px 6px;font:inherit}' +
      '.xnp-counts{margin-top:4px;font-size:10px;color:var(--xnp-muted);line-height:1.6}.xnp-cnt{cursor:pointer;white-space:nowrap}.xnp-cnt:hover{color:var(--xnp-accent)}' +
      '.xnp-wrong-down{color:var(--xnp-down-text,#ff6b6b)}.xnp-wrong-warn{color:var(--xnp-decider-strong)}.xnp-wrong-none{color:var(--xnp-ok)}.xnp-wrong-clear{color:#90a4ae}' +
      '.xnp-diff-bad{color:#ff6b6b}.xnp-diff-good{color:var(--xnp-ok)}.xnp-diff-note{color:var(--xnp-decider-strong)}.xnp-diff-none{color:var(--xnp-ok)}' +
      '.xnp-diff-btn{cursor:pointer;text-decoration:underline dotted;color:var(--xnp-accent)}.xnp-diff-acts{margin-top:4px}' +
      '.xnp-rt.xnp-click tr[data-prefix]{cursor:pointer}' +
      '.xnp-rt.xnp-click tr[data-prefix]:hover td{background:var(--xnp-sel-bg)}' +
      /* nx_plan_lines: the proposed fix, one row per line with its tag (a word as well as a colour) */
      '.xnp-plan-row{display:flex;gap:8px;align-items:baseline;padding:2px 0}.xnp-plan-row.xnp-plan-hd{opacity:.7}' +
      '.xnp-plan-tag{flex:0 0 auto;font-size:10px;font-weight:700;border:1px solid;border-radius:3px;padding:0 4px;min-width:64px;text-align:center}' +
      '.xnp-plan-fixes .xnp-plan-tag{color:var(--xnp-down-text,#ff6b6b)}.xnp-plan-requirement .xnp-plan-tag{color:var(--xnp-bgp)}' +
      '.xnp-plan-not_linked .xnp-plan-tag{color:var(--xnp-muted)}.xnp-plan-q .xnp-plan-tag{color:var(--xnp-note);border-style:dashed}' +
      '.xnp-plan-checks{margin:0 0 6px}.xnp-plan-chk{font-size:11px;padding:1px 0}.xnp-plan-met .xnp-plan-tag{color:var(--xnp-ok)}.xnp-plan-unmet .xnp-plan-tag{color:var(--xnp-down-text,#ff6b6b)}' +
      '.xnp-plan-line{font-weight:600}.xnp-plan-why{color:var(--xnp-muted);font-size:11px}.xnp-plan-req{color:var(--xnp-note);margin:0 0 4px}';
    return s.textContent;
  }
  function injectCss() {
    if (document.getElementById('xray-node-panel-css')) return;
    var s = document.createElement('style'); s.id = 'xray-node-panel-css';
    s.textContent = cssText();
    document.head.appendChild(s);
  }

  // the routing table filter: hide the rows that do not contain the text; a count (an exit interface) fills the box
  function applyFind(container, text) {
    var t = String(text || '').trim().toLowerCase();
    var rows = container.querySelectorAll('.xnp-rt tr[data-find]');
    Array.prototype.forEach.call(rows, function (tr) { tr.style.display = !t || tr.getAttribute('data-find').indexOf(t) >= 0 ? '' : 'none'; });
  }
  function wireFind(container, focus) {
    var inp = container.querySelector('.xnp-find'); if (!inp) return;
    inp.value = container._xnpFind || '';
    applyFind(container, inp.value);
    inp.addEventListener('input', function () { container._xnpFind = inp.value; applyFind(container, inp.value); });
    Array.prototype.forEach.call(container.querySelectorAll('.xnp-cnt'), function (c) {
      c.addEventListener('click', function () { inp.value = c.getAttribute('data-find'); container._xnpFind = inp.value; applyFind(container, inp.value); });
    });
    if (focus) { try { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); } catch (e) {} }
  }
  // scroll only the box (not the page or the host) so that the row is inside it; scrollIntoView would move every scroller
  function boxShow(box, row) {
    if (!box || !row || !box.getBoundingClientRect) return;
    var b = box.getBoundingClientRect(), r = row.getBoundingClientRect();
    if (r.top < b.top) box.scrollTop -= (b.top - r.top);
    else if (r.bottom > b.bottom) box.scrollTop += (r.bottom - b.bottom);
  }
  function defaultSel(state) {
    if (state.route_resolution && state.route_resolution.matched_prefix) return state.route_resolution.matched_prefix;
    var rt = state.routing_table || [];
    var nonLocal = rt.filter(function (r) { return r.out_iface && r.out_iface !== 'lo'; })[0];
    return (nonLocal || rt[0] || {}).prefix || '';
  }
  /* nx_render (v1.8.1): one node's panel as an HTML string, the same markup render() writes (without the click wiring).
     opts.figure / opts.figureStyle ('cylinder' default | 'box') / opts.positions / opts.prefix (the route the arrow shows;
     default = the one the state resolved) / opts.tables (false = the picture and What's wrong only). */
  function toHtml(state, opts) {
    opts = opts || {}; state = state || {};
    var fig = !!opts.figure, sel = opts.prefix || defaultSel(state);
    var figStyle = opts.figureStyle === 'box' ? 'box' : 'cylinder';
    return '<div class="xnp-root">' + wrongHtml(state, opts) + (fig ? (figStyle === 'box' ? figureSvg : figureCylSvg)(state, sel, opts.positions, planMarks(opts.plan)) : '') + planHtml(opts.plan) +
      (opts.tables === false ? '' : routingHtml(state, sel, false) + bgpHtml(state)) + '</div>';
  }
  // render(container, state, opts?)  —  opts.figure:true adds the node figure with a clickable route arrow
  function render(container, state, opts) {
    if (typeof document === 'undefined') return;
    if (typeof container === 'string') container = document.getElementById(container.replace(/^#/, '')) || document.querySelector(container);
    if (!container) return;
    injectCss();
    opts = opts || {};
    state = state || {};
    container.classList.add('xnp-root');
    if (container._xnpNode !== state.target_node) container._xnpSel = '';
    container._xnpNode = state.target_node;
    var fig = !!opts.figure;
    var sel = fig ? (container._xnpSel || defaultSel(state)) : ((state.route_resolution && state.route_resolution.matched_prefix) || '');
    if (fig) container._xnpSel = sel;
    var keep = {}, same = container._xnpBoxNode === state.target_node;   // the boxes are rebuilt below: keep where the reader had scrolled them (same node only)
    ['.xnp-rt-box', '.xnp-bgp-box'].forEach(function (q) { var b = container.querySelector(q); if (b && same) keep[q] = b.scrollTop; });
    container._xnpBoxNode = state.target_node;
    var _f0 = container.querySelector('.xnp-find'), _hadFocus = !!(_f0 && typeof document !== 'undefined' && document.activeElement === _f0);
    if (!same) container._xnpFind = ''; else if (_f0) container._xnpFind = _f0.value;
    var figStyle = fig ? figureStyleOf(container, opts) : '';
    container._xnpLast = { state: state, opts: opts, figStyle: figStyle };   // nx_panel_figure: redrawn when a skin changes the picture
    if (drawn.indexOf(container) < 0) drawn.push(container);
    container.innerHTML = wrongHtml(state, opts) + diffHtml(state, opts) + (fig ? (figStyle === 'box' ? figureSvg : figureCylSvg)(state, sel, opts.positions, planMarks(opts.plan)) : '') + planHtml(opts.plan) + routingHtml(state, sel, fig) + bgpHtml(state);
    wireFind(container, _hadFocus);
    Array.prototype.forEach.call(container.querySelectorAll('[data-xnp-diff]'), function (b) {   // keep / clear the baseline, then draw again
      b.addEventListener('click', function () {
        var xd = window.xrayDiff, act = b.getAttribute('data-xnp-diff');
        if (!xd) return;
        if (act === 'more') window._xrayDiffOpen = !window._xrayDiffOpen;
        else if (act === 'keep') xd.setBaseline(labStates(opts)); else xd.clearBaseline();
        render(container, state, opts);
      });
    });
    Object.keys(keep).forEach(function (q) { var b = container.querySelector(q); if (b) b.scrollTop = keep[q]; });
    boxShow(container.querySelector('.xnp-rt-box'), container.querySelector('.xnp-rt tr.xnp-sel'));
    if (fig) {   // click a routing row -> move the arrow to that prefix's out-iface (interactive)
      var rows = container.querySelectorAll('.xnp-rt.xnp-click tr[data-prefix]');
      Array.prototype.forEach.call(rows, function (tr) {
        tr.addEventListener('click', function () { container._xnpSel = tr.getAttribute('data-prefix'); render(container, state, opts); });
      });
    }
  }

  /* nx_panel_figure: xray-skin.js sends 'xray:skin' when it applies a skin. A panel drawn before (a page draws at once,
     the stored skin comes on DOMContentLoaded) is drawn again when its picture style changed. */
  var drawn = [];
  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('xray:skin', function () {
      drawn = drawn.filter(function (c) { return c && c.isConnected !== false; });
      drawn.forEach(function (c) {
        var l = c._xnpLast;
        if (l && l.opts && l.opts.figure && figureStyleOf(c, l.opts) !== l.figStyle) render(c, l.state, l.opts);
      });
    });
  }
  var api = { render: render, buildBgpView: bgpView, toHtml: toHtml, cssText: cssText };   // buildBgpView exposed for custom layouts
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.XrayNodePanel = api;
})(typeof window !== 'undefined' ? window : this);
