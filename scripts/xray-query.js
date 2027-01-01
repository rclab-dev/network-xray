#!/usr/bin/env node
/*
 * xray-query.js - read-only questions about a lab's state, without a browser.
 *
 * Reads the state the collectors already write and prints ONE JSON object to stdout, so a script or an
 * AI assistant can ask "what is up?" and "why did this router pick that BGP path?".
 *
 *   node scripts/xray-query.js state <input>
 *   node scripts/xray-query.js why   <input> <node> <prefix>
 *   node scripts/xray-query.js diff  <before> <after> [node]   (what changed from a baseline you kept, heaviest first)
 *   node scripts/xray-query.js check run    <problem.json> <input>             (SolvedKit: is the lab solved now?)
 *   node scripts/xray-query.js check verify <problem.json> <broken> <solved>   (does the check tell them apart?)
 *   node scripts/xray-query.js check suggest <broken> <solved> [--focus <node>] [--prefix <p>] [--max <n>]
 *                                         (candidate conditions from what the fix changed, verified on both)
 *   node scripts/xray-query.js check init <broken> <solved> [--out <problem.json>]   (a problem.json draft)
 *   node scripts/xray-query.js check to-procedure <problem.json> [--vendor frr|ios] [--lang en|ja]   (the check as show commands)
 *
 * <input> is one of:
 *   - a per-node state JSON (frr-collect.js / clab-collect.js --out, test/fixtures/<lab>/state_<node>.json)
 *   - a JSON object { <node>: <state>, ... }
 *   - the xray-states.js that clab-xray-collect.js writes (window.LIVE_STATES = {...};)
 *   - a directory with state_<node>.json files (test/fixtures/<lab>/), or an xray-states.js
 *   - a directory of saved FRR `show ... json` files (frr-collect.js --from-dir layout; node = directory name),
 *     or a directory whose sub-directories are such node directories
 *
 * Options (anywhere on the line):
 *   --format json   the default: one JSON object, as above
 *   --format table  compact aligned tables for people (state: routers, OSPF neighbors, BGP neighbors;
 *                   why: the best path and its candidates); lines stay under 100 characters
 *   --color         colors in table output, only when stdout is a terminal
 *
 * check run exits 0 when solved, 1 when not solved, 2 when it cannot judge (no check, a node it cannot read);
 * check verify exits 0 when the check fails on <broken> and holds on <solved>, 1 when not, 2 when it cannot judge.
 * check suggest / init exit 0 with a verified check, 1 when no condition the check can use tells the two apart.
 * Errors (missing file, unknown node / prefix, unreadable input) -> {"error": "..."} and exit code 2
 * (with --format table: "error: ..." on stderr, exit code 2).
 * Nothing is sent anywhere; no router is contacted.
 */
'use strict';
var fs = require('fs');
var path = require('path');

function QueryError(msg) { this.message = msg; }

function isState(o) {
  return !!(o && typeof o === 'object' && !Array.isArray(o) &&
    (o.target_node != null || o.interfaces != null || o.bgp_routes != null || o.ospf_neighbors != null));
}
function nodeName(st, fallback) { return String(st.target_node || st.id || fallback || ''); }

// a parsed object -> { <node>: state }
function statesFromObject(obj, fallbackName) {
  if (isState(obj)) { var one = Object.create(null); one[nodeName(obj, fallbackName)] = obj; return one; }
  if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
    var out = Object.create(null);   // node names are data: "__proto__" / "constructor" stay plain keys
    Object.keys(obj).forEach(function (k) { if (isState(obj[k])) out[k] = obj[k]; });
    if (Object.keys(out).length) return out;
  }
  throw new QueryError('no node state found in input');
}

// the xray-states.js written by clab-xray-collect.js: first line is `window.LIVE_STATES = {...};`
function parseText(text, fallbackName) {
  var m = /window\.LIVE_STATES\s*=\s*(.*?);\s*$/m.exec(text);
  var obj;
  try { obj = JSON.parse(m ? m[1] : text); } catch (e) { throw new QueryError('not valid JSON: ' + e.message); }
  return statesFromObject(obj, fallbackName);
}

var FRR_SHOW = /^show_.*\.json$|^(ospf-neighbor|ospf-interface|interface|route|bgp-summary|bgp)\.json$/;
function isFrrDir(dir) {
  try { return fs.readdirSync(dir).some(function (f) { return FRR_SHOW.test(f); }); } catch (e) { return false; }
}
function collectFrrDir(dir) {
  var frr = require('../frr-collect.js');
  var name = path.basename(path.resolve(dir));
  return frr.collectFromDir({ node: name, id: name, fromDir: dir, proto: 'auto', adjacency: [] }).state;
}

var MAX_STATE_BYTES = 64 * 1024 * 1024;   /* nx_state_size_cap (v1.4.3): a state file larger than this is not read */
function readCapped(f) {
  var st = fs.statSync(f);
  if (st.size > MAX_STATE_BYTES) throw new QueryError('too large to read (over 64 MB): ' + f);
  return fs.readFileSync(f, 'utf8');
}
/* nx_state_guard (v1.4.3): what a folder holds is checked before anything in it is read - each file or folder goes
   through opts.check (the MCP server's folder limit: a link inside cannot lead outside) and no file is over 64 MB. */
var MAX_GUARD_ENTRIES = 5000;
function guardTree(dir, chk, depth, count) {
  count = count || { n: 0 };
  fs.readdirSync(dir).forEach(function (f) {
    if (++count.n > MAX_GUARD_ENTRIES) throw new QueryError('too many files to read in ' + dir);
    var full = path.join(dir, f), st;
    if (chk) chk(full);
    try { st = fs.statSync(full); } catch (e) { return; }
    if (st.isFile() && st.size > MAX_STATE_BYTES) throw new QueryError('too large to read (over 64 MB): ' + full);
    if (st.isDirectory() && depth > 0) guardTree(full, chk, depth - 1, count);
  });
}
function loadStates(input, opts) {
  var chk = opts && typeof opts.check === 'function' ? opts.check : null;
  if (!input) throw new QueryError('missing input (a state JSON file or a directory)');
  var stat;
  try { stat = fs.statSync(input); } catch (e) { throw new QueryError('not found: ' + input); }
  if (!stat.isDirectory() && !stat.isFile()) throw new QueryError('not a regular file or a directory: ' + input);
  if (!stat.isDirectory()) {
    var text;
    if (stat.size > MAX_STATE_BYTES) throw new QueryError('too large to read (over 64 MB): ' + input);
    try { text = fs.readFileSync(input, 'utf8'); } catch (e) { throw new QueryError('cannot read: ' + input); }
    var base = path.basename(input).replace(/\.json$/, '').replace(/^state_/, '');
    return parseText(text, base);
  }
  var files = fs.readdirSync(input).sort();
  var out = Object.create(null);
  guardTree(input, chk, 2);   /* nx_state_guard: before any file in the folder is read */
  var isFile = function (f) { try { return fs.statSync(path.join(input, f)).isFile(); } catch (e) { return false; } };
  files.filter(function (f) { return /^state_.+\.json$/.test(f) && isFile(f); }).forEach(function (f) {
    var s = parseText(readCapped(path.join(input, f)), f.slice(6, -5));
    Object.keys(s).forEach(function (k) { out[k] = s[k]; });
  });
  if (Object.keys(out).length) return out;
  if (files.indexOf('xray-states.js') >= 0 && isFile('xray-states.js')) return parseText(readCapped(path.join(input, 'xray-states.js')));
  if (isFrrDir(input)) { var st = collectFrrDir(input); out[nodeName(st)] = st; return out; }
  files.forEach(function (f) {
    var sub = path.join(input, f);
    var st2;
    try { st2 = fs.statSync(sub); } catch (e) { return; }
    if (st2.isDirectory() && isFrrDir(sub)) { var s2 = collectFrrDir(sub); out[nodeName(s2, f)] = s2; }
  });
  if (Object.keys(out).length) return out;
  var genie = require('../genie-to-xray.js');
  if (files.some(function (f) {
    var sub = path.join(input, f);
    try { return fs.statSync(sub).isDirectory() && genie.isGenieDir(sub); } catch (e) { return false; }
  })) return genie.collectGenieDir(input);
  throw new QueryError('no state files (state_<node>.json, xray-states.js or FRR show_*.json) in ' + input);
}

// ---- state ----------------------------------------------------------------------------------
// ---- what is wrong -------------------------------------------------------------------------
// The first key of lab_state / ospf_interfaces / ospf_neighbors / bgp_neighbors: an interface that is down, an OSPF interface
// that faces a neighbour and has no adjacency (with the values both ends must share and do not), a Full adjacency whose ends
// still differ, a BGP session that is not Established. Same reading as the page's "What's wrong". Rows keep the node-name order.
var OSPF_WRONG_LABEL = { area: 'area', mtu: 'MTU', hello: 'hello', dead: 'dead', network_type: 'network type', auth: 'auth', passive: 'passive' };
function ospfFullOn(st, iface) {
  return (Array.isArray(st.ospf_neighbors) ? st.ospf_neighbors : []).some(function (x) { return x && x.iface === iface && /^full/i.test(x.state || ''); });
}
// the neighbour on an OSPF interface: the row says it, else the link rows (peer_links) of that interface
function ospfPeer(st, iface, r) {
  if (r && r.peer) return r.peer;
  var l = (Array.isArray(st.peer_links) ? st.peer_links : []).filter(function (x) { return x && x.iface === iface && x.peer; })[0];
  return l ? l.peer : '';
}
/* nx_host_link: an interface towards a device that is not a router (peer_not_router, set where the two ends are paired) has no
   neighbour to wait for = not counted */
function ospfFacing(st, iface, r) { return !!(r && r.passive !== true && r.peer_not_router !== true && ospfPeer(st, iface, r)); }
function ospfExpected(states) {
  var out = { expected: 0, full: 0 };
  Object.keys(states).forEach(function (n) {
    var o = ospfIfRows(states[n]);
    Object.keys(o).forEach(function (i) { if (!ospfFacing(states[n], i, o[i])) return; out.expected++; if (ospfFullOn(states[n], i)) out.full++; });
  });
  return out;
}
/* nx_wrong_rule_id: wrongListBase / ospfDbWrong / nhWrong tag each row with the rule that found it (ruleId), for
   internal use (gate tests, future tooling) only - it never reaches the CLI / MCP JSON. wrongList, the one function
   other code calls, strips it before returning, so today's output is unchanged. */
function _stripRuleId(row) {
  if (!row || row.ruleId === undefined) return row;
  var o = {}; Object.keys(row).forEach(function (k) { if (k !== 'ruleId') o[k] = row[k]; }); return o;
}
function wrongList(states, names) {
  return wrongListBase(states, names).concat(ospfDbWrong(states, names), nhWrong(states, names)).map(_stripRuleId);
}
/* nx_nh_wrong (v1.8): routes that cannot be used because the next hop is not reachable - read from what the state already has.
   - a BGP prefix whose paths are all marked not valid by the router (FRR / IOS: the next hop is inaccessible) and that has no
     route in the routing table either. The router's valid flag already counts a next hop it resolves recursively (through OSPF,
     a static route ...), so such a path is valid and not listed here.
   - a static route that is not installed while nothing else is installed for that prefix, and whose outgoing interface is not
     down (an interface that is down is already its own line)
   - an installed route whose recursive next hop is resolved only through the containerlab management network (warn)
   - a BGP path marked damped: the next hop IS reachable (only the path is suppressed by route dampening), so this gets
     its own line and wording, not "next hop not reachable" (warn: dampening is the router itself withholding a path
     by design, not a reachability failure - the same distinction route_via_mgmt_only already draws) */
function nhWrong(states, names) {
  var out = [];
  names.forEach(function (n) {
    var st = states[n], rt = Array.isArray(st.routing_table) ? st.routing_table : [];
    var ifs = st.interfaces && typeof st.interfaces === 'object' ? st.interfaces : {};
    var inRib = Object.create(null);
    rt.forEach(function (r) { if (r && r.selected && r.prefix) inRib[(r.vrf || '') + '|' + r.prefix] = true; });
    var byPfx = Object.create(null);
    (Array.isArray(st.bgp_routes) ? st.bgp_routes : []).forEach(function (r) {
      if (!r || !r.prefix) return;
      var p = /\//.test(r.prefix) || r.prefixlen == null ? String(r.prefix) : r.prefix + '/' + r.prefixlen, k = (r.vrf || '') + '|' + p;
      (byPfx[k] = byPfx[k] || { prefix: p, vrf: r.vrf || '', rows: [] }).rows.push(r);
    });
    Object.keys(byPfx).sort().forEach(function (k) {
      var g = byPfx[k];
      if (inRib[k] || g.rows.some(function (r) { return r.valid !== false; })) return;
      g.rows.forEach(function (r) {
        var row = r.damped
          ? { kind: 'warn', protocol: 'bgp', node: n, prefix: g.prefix, next_hop: r.next_hop || '', ruleId: 'bgp_path_damped' }
          : { kind: 'down', protocol: 'bgp', node: n, prefix: g.prefix, next_hop: r.next_hop || '', ruleId: 'bgp_next_hop_unreachable' };
        if (g.vrf) row.vrf = g.vrf;
        row.text = r.damped
          ? n + ' ' + g.prefix + ' via ' + (r.next_hop || '?') + ': BGP path is suppressed by route dampening (the path is not used)'
          : n + ' ' + g.prefix + ' via ' + (r.next_hop || '?') + ': BGP next hop not reachable (the path is not used)';
        out.push(row);
      });
    });
    rt.forEach(function (r) {
      if (!r || !r.prefix || !/^static$/i.test(r.protocol || '')) return;
      var k = (r.vrf || '') + '|' + r.prefix;
      if (!r.selected) {
        if (inRib[k] || (r.out_iface && ifs[r.out_iface] && ifs[r.out_iface].up === false)) return;
        var row = { kind: 'down', protocol: 'route', node: n, prefix: r.prefix, next_hop: r.next_hop || '', ruleId: 'static_route_not_installed' };
        if (r.vrf) row.vrf = r.vrf;
        row.text = n + ' ' + r.prefix + (r.next_hop ? ' via ' + r.next_hop : '') + ': static route not installed (next hop not reachable)';
        out.push(row);
      }
    });
    rt.forEach(function (r) {
      if (!r || !r.selected || !r.resolved_via || !r.resolved_via.via_mgmt) return;
      var row = { kind: 'warn', protocol: 'route', node: n, prefix: r.prefix, next_hop: r.next_hop || '', ruleId: 'route_via_mgmt_only' };
      if (r.vrf) row.vrf = r.vrf;
      row.text = n + ' ' + r.prefix + ' via ' + (r.next_hop || '?') + ': the next hop is reached only through the containerlab management network (not inside the lab)';
      out.push(row);
    });
  });
  return out;
}
/* nx_unread_wrong (2026-12-16): a router that cannot be read (stopped, no answer, failed) is itself a problem to say - its
   sessions drop out of the lists, so without this line an answer of only wrong + counts read "nothing is wrong" */
var UNREAD_WRONG = { stopped: 'the container is not running', timeout: 'no answer in time (what is shown is its last state)',
  error: 'reading it failed', device: 'this kind of device is not read',
  unavailable: 'the container runtime itself cannot be used on this host (every node will say the same)' };
function unreadWrong(n, st) {
  var w = String(st.nx_unread), row = { kind: w === 'device' ? 'warn' : 'down', protocol: 'node', node: n, unread: w, ruleId: 'node_unread' };
  row.text = n + ': cannot be read - ' + (UNREAD_WRONG[w] || w) + (w === 'timeout' ? '' : '; its interfaces and sessions are not known');
  return row;
}
/* nx_wrong_cause: the cause next to a "no adjacency" / "not Established" line when the other states already say it.
   - OSPF: the other end runs no OSPF at all (ospf_configured false), or has no OSPF on the interface the link ends on. Not said
     when that router could not be read, or its OSPF parts were not read (nx_unread_parts).
   - BGP: the router that owns the peer address is in another AS than `remote-as` says; or no router in the data has that
     address (a mistyped neighbor address). The second is said only when more than one router is in the data and all of them
     were read, and only for an address in the subnet of one of the router's own links: `interfaces` does not list every
     loopback, so an address farther away may exist. Never for a peer that is not an address (unnumbered peers). */
function ospfPeerNoOspf(states, peer, peerIface) {
  var ps = peer && Object.prototype.hasOwnProperty.call(states, peer) ? states[peer] : null;
  if (!ps || ps.nx_unread) return '';
  var u = unreadParts(ps) || {};
  if (u.ospf_ifaces || u.ospf_neighbors) return '';
  if (ps.ospf_configured === false) return peer + ' runs no OSPF';
  var po = ospfIfRows(ps);
  if (peerIface && Object.keys(po).length && !po[peerIface]) return peer + ' has no OSPF on ' + peerIface;
  return '';
}
function routersByAddress(states, self, ip) {
  var a = String(ip || '').split('/')[0];
  return Object.keys(states).filter(function (m) {
    if (m === self) return false;
    var ifs = states[m] && states[m].interfaces;
    return !!ifs && typeof ifs === 'object' && Object.keys(ifs).some(function (i) { var x = ifs[i]; return !!x && String(x.ip || '').split('/')[0] === a; });
  });
}
function bgpPeerCause(states, n, x) {
  var ip = x && x.ip ? String(x.ip).split('/')[0] : '';
  if (!ip || !parseAddr(ip)) return null;
  var owners = routersByAddress(states, n, ip);
  if (owners.length === 1) {
    var las = states[owners[0]].bgp_local_as;
    if (las != null && las !== '' && x.remote_as != null && Number(x.remote_as) !== 0 && String(las) !== String(x.remote_as))
      return { router: owners[0], local_as: las, text: owners[0] + ' is AS ' + las + ' (remote-as differs)' };
    return null;
  }
  var all = Object.keys(states), mine = (states[n] && states[n].interfaces) || {};
  if (!owners.length && all.length > 1 && !all.some(function (m) { return states[m].nx_unread; }) &&
      Object.keys(mine).some(function (i) { return mine[i] && mine[i].ip && covers(mine[i].ip, parseAddr(ip)); }))
    return { text: 'no router in the data has the address ' + ip };
  return null;
}
function wrongListBase(states, names) {
  var out = [], seen = Object.create(null);
  names.forEach(function (n) {
    var st = states[n], ifs = st.interfaces && typeof st.interfaces === 'object' ? st.interfaces : {}, down = Object.create(null);
    if (st.nx_unread) out.push(unreadWrong(n, st));   /* nx_unread_wrong */
    var ospfSaid = Object.create(null);   /* nx_nbr_nolink: interfaces whose OSPF state is already said from both ends */
    Object.keys(ifs).sort().forEach(function (i) {
      if (/^lo/i.test(i) || !ifs[i] || ifs[i].up !== false) return;
      down[i] = true;
      out.push({ kind: 'down', protocol: 'interface', node: n, iface: i, ruleId: 'iface_down', text: n + ' ' + i + ': interface down' });
    });
    var o = ospfIfRows(st);
    Object.keys(o).sort().forEach(function (i) {
      var r = o[i];
      if (!ospfFacing(st, i, r) || down[i]) return;
      ospfSaid[i] = true;
      var peer = ospfPeer(st, i, r);
      var mm = Array.isArray(r.mismatch) ? r.mismatch : [], full = ospfFullOn(st, i);
      if (!mm.length && full) return;
      var back = [peer, r.peer_iface || '', n, i].join('\u0000');
      if (seen[back]) return;
      seen[[n, i, peer, r.peer_iface || ''].join('\u0000')] = true;
      var rem = r.remote && typeof r.remote === 'object' ? r.remote : {};
      var pairs = mm.map(function (f) { return (OSPF_WRONG_LABEL[f] || f) + ' ' + ospfIfValue(f, r[f]) + ' \u21d4 ' + ospfIfValue(f, rem[f]); }).join(', ');
      var ends = n + ' ' + i + (r.peer_iface ? ' \u21d4 ' + peer + ' ' + r.peer_iface : ' \u2192 ' + peer);
      var nst = ospfIfNbrState(st, i);
      var row = { kind: mm.length && full ? 'warn' : 'down', protocol: 'ospf', node: n, iface: i, peer: peer };
      row.ruleId = row.kind === 'warn' ? 'ospf_mismatch' : 'ospf_no_adjacency';
      if (r.peer_iface) row.peer_iface = r.peer_iface;
      if (mm.length) row.mismatch = mm.slice();
      /* nx_dup_rid: no adjacency and both ends have the same OSPF router ID = that is why (said on the line) */
      var _rid = !full && st.ospf_router_id && states[peer] && states[peer].ospf_router_id === st.ospf_router_id ? String(st.ospf_router_id) : '';
      if (_rid) row.same_router_id = _rid;
      /* nx_wrong_cause: no adjacency and the other end runs no OSPF (there) = that is why */
      var _noOspf = !full ? ospfPeerNoOspf(states, peer, r.peer_iface) : '';
      if (_noOspf) row.peer_no_ospf = _noOspf;
      row.text = ends + ': OSPF ' + (mm.length && full ? 'Full, but ' + pairs + (mm.length > 1 ? ' differ' : ' differs')
        : 'no adjacency' + (nst ? ' (' + nst.split('/')[0] + ')' : '') + (pairs ? ' \u2014 ' + pairs : '') + (_rid ? ' \u2014 the same router ID ' + _rid + ' on both' : '') +
          (_noOspf ? ' \u2014 ' + _noOspf : ''));
      out.push(row);
    });
    /* nx_nbr_nolink: when the other end of an interface is not known (no link in the topology), a neighbour in the router's own
       table that is not Full is still a problem to say. 2-Way is normal between two DROthers, so it is not listed. */
    (Array.isArray(st.ospf_neighbors) ? st.ospf_neighbors : []).forEach(function (x) {
      if (!x || !x.iface || ospfSaid[x.iface] || down[x.iface] || /^(full|2-?way)/i.test(x.state || '')) return;
      out.push({ kind: 'down', protocol: 'ospf', node: n, iface: x.iface, neighbor_id: x.router_id || '', state: x.state || '', ruleId: 'ospf_neighbor_not_full',
        text: n + ' ' + x.iface + ': OSPF neighbor ' + (x.router_id || x.address || '?') + ' is ' + String(x.state || '?').split('/')[0] + ', not Full (the other end is not known)' });
    });
    (Array.isArray(st.bgp_neighbors) ? st.bgp_neighbors : []).forEach(function (x) {
      if (!x || /^established$/i.test(x.state || '')) return;
      var row = { kind: 'down', protocol: 'bgp', node: n, peer_ip: x.ip || '', state: x.state || '', ruleId: 'bgp_not_established' };
      var asKnown = x.remote_as != null && Number(x.remote_as) !== 0;   /* nx_as0: AS 0 = not known yet (a session that is coming up) */
      if (asKnown) row.remote_as = x.remote_as;
      if (x.vrf) row.vrf = x.vrf;
      var cause = bgpPeerCause(states, n, x);   /* nx_wrong_cause */
      if (cause && cause.router) { row.peer_router = cause.router; row.peer_local_as = cause.local_as; }
      row.text = n + ' \u2192 ' + (x.ip || '?') + (asKnown ? ' (AS ' + x.remote_as + ')' : '') + ': BGP ' + (x.state || 'not established') +
        (cause ? ' \u2014 ' + cause.text : '');
      out.push(row);
    });
  });
  return out;
}
/* nx_ospf_lsdb (v1.4): what the OSPF database adds to wrong - two routers with the same router ID (one router LSA replaces the
   other, so the prefixes of one of them disappear), and an OSPF route that the RIB did not take although nothing better is there */
function ospfDbWrong(states, names) {
  var out = [], byRid = Object.create(null);
  names.forEach(function (n) { var rid = states[n].ospf_router_id; if (rid) (byRid[rid] = byRid[rid] || []).push(n); });
  Object.keys(byRid).sort().forEach(function (rid) {
    var ns = byRid[rid]; if (ns.length < 2) return;
    out.push({ kind: 'down', protocol: 'ospf', node: ns[0], nodes: ns.slice(), router_id: rid, ruleId: 'ospf_duplicate_router_id',
      text: ns.join(' and ') + ': the same OSPF router ID ' + rid + ' (one router LSA replaces the other, so the prefixes of one of them are lost)' });
  });
  names.forEach(function (n) {
    var st = states[n], or = st.ospf_routes, rt = Array.isArray(st.routing_table) ? st.routing_table : [];
    if (!or || typeof or !== 'object') return;
    Object.keys(or).sort().forEach(function (p) {
      // nx_ospf_db_vrf: ospf_routes (`show ip ospf route` via vtysh, no vrf argument) is always about the
      // default VRF - a routing_table row of the same prefix string in another VRF is not this router's OSPF
      // comparison and must not be read as if it were.
      var rows = rt.filter(function (r) { return r && r.prefix === p && (r.vrf || 'default') === 'default'; });
      var ospf = rows.filter(function (r) { return /^ospf$/i.test(r.protocol || ''); })[0];
      if (!ospf || ospf.selected !== false || rows.some(function (r) { return r.selected; })) return;
      out.push({ kind: 'warn', protocol: 'ospf', node: n, prefix: p, ruleId: 'ospf_route_filtered',
        text: n + ' ' + p + ': OSPF has this route but it is not in the routing table (no better route either: filtered)' });
    });
  });
  return out;
}
function wrongFor(list, protocols, node) {
  return list.filter(function (w) { return protocols.indexOf(w.protocol) >= 0 && (!node || w.node === node || (Array.isArray(w.nodes) && w.nodes.indexOf(node) >= 0)); });
}

/* nx_unread_parts (2026-11-27): a router can be read while one part of it is not (the command gave nothing, or an answer
   in a shape this version does not read). That part is "not read" - an answer must never present it as "none". */
var NOT_READ_WHY = { noanswer: 'no answer from the router for this part', shape: 'the router answered in a shape this version does not read' };
function unreadParts(s) { var u = s && s.nx_unread_parts; return u && typeof u === 'object' && !Array.isArray(u) ? u : null; }
// [{router, part, why, note}] for the given routers (and parts, when given)
function notRead(states, names, parts) {
  var out = [];
  names.forEach(function (n) {
    var u = unreadParts(states[n]); if (!u) return;
    Object.keys(u).sort().forEach(function (k) {
      if (parts && parts.indexOf(k) < 0) return;
      var w = String(u[k]);
      out.push({ router: n, part: k, why: w, note: (NOT_READ_WHY[w] || 'not read') + ' - not read, not empty' });
    });
  });
  return out;
}
function withNotRead(o, list) { if (o && typeof o === 'object' && !Array.isArray(o) && list.length) o.not_read = list; return o; }

/* nx_unread_wrong: the BGP sessions of a router that cannot be read (and has no last state) are not in its own list - counted
   here from the other ends that face it, so bgp_total is what should be there and they count as not Established */
function bgpUnreadEnds(states, names) {
  var k = 0;
  names.forEach(function (u) {
    var su = states[u]; if (!su.nx_unread || (Array.isArray(su.bgp_neighbors) && su.bgp_neighbors.length)) return;
    names.forEach(function (m) {
      if (m === u) return;
      var sm = states[m], links = (sm.peer_links || []).filter(function (r) { return r && r.peer === u; });
      (Array.isArray(sm.bgp_neighbors) ? sm.bgp_neighbors : []).forEach(function (x) {
        if (x && links.some(function (r) { return (x.iface && x.iface === r.iface) || (r.peer_ip && x.ip === r.peer_ip); })) k++;
      });
    });
  });
  return k;
}
function summarize(states) {
  var names = Object.keys(states).sort();
  var nodes = names.map(function (n) {
    var s = states[n], o = { name: n };
    if (s.nos) o.nos = s.nos;
    if (s.protocol) o.protocol = s.protocol;
    if (s.nx_unread) o.unread = s.nx_unread;
    if (unreadParts(s)) o.unread_parts = Object.assign({}, unreadParts(s));   /* nx_unread_parts */
    o.interfaces = Object.keys(s.interfaces || {}).map(function (i) {
      var x = s.interfaces[i] || {};
      return { name: i, up: !!x.up, ip: x.ip || '' };
    });
    return o;
  });

  // links: one row per peer_links entry; the two ends of the same cable are paired in order
  var links = [], pending = {};
  names.forEach(function (n) {
    (states[n].peer_links || []).forEach(function (r) {
      if (!r || !r.peer) return;
      var back = n + '>' + r.peer, fwd = r.peer + '>' + n;
      var row = { a: n, a_iface: r.iface || '', b: r.peer, b_iface: null, up: !!r.up };
      var ospfState = r.ospf_state || (r.proto === 'ospf' ? r.state : '');   // SR Linux rows: proto + state
      if (ospfState) row.ospf_state = ospfState;
      if (pending[back] && pending[back].length) {
        var other = pending[back].shift();
        other.b_iface = row.a_iface;
        other.up = other.up && row.up;
        return;
      }
      (pending[fwd] = pending[fwd] || []).push(row);
      links.push(row);
    });
  });

  pairOspfEnds(states, links);   // the two ends of each OSPF interface (remote / mismatch) for the wrong list below
  var ospf = [], bgp = [];
  names.forEach(function (n) {
    var s = states[n], peerOf = Object.create(null);   // interface names are data (an interface named "constructor")
    (s.peer_links || []).forEach(function (r) { if (r && r.iface && r.peer) peerOf[r.iface] = r.peer; });
    (s.ospf_neighbors || []).forEach(function (x) {
      var o = { node: n, neighbor_id: x.router_id || '', address: x.address || '', iface: x.iface || '', state: x.state || '' };
      if (x.role) o.role = x.role;
      if (peerOf[x.iface]) o.peer = peerOf[x.iface];
      if (x.af) o.af = x.af;
      if (x.vrf) o.vrf = x.vrf;
      ospf.push(o);
    });
    (s.bgp_neighbors || []).forEach(function (x) {
      var o = { node: n, peer_ip: x.ip || '', remote_as: x.remote_as != null ? x.remote_as : null,
        type: x.ibgp === true ? 'iBGP' : x.ibgp === false ? 'eBGP' : null, state: x.state || '', established: /^established$/i.test(x.state || '') };
      if (x.pfx_rcvd != null) o.pfx_rcvd = x.pfx_rcvd;
      if (x.vrf) o.vrf = x.vrf;
      /* nx_nbr_device_name: an unnumbered BGP neighbor's "ip" is really its own local interface
         name (no neighbor IP configured) - add the device name as a NEW field (peer_ip itself is never
         changed) when peer_links names exactly one device on that interface; none, or more than one
         (a shared segment), leaves it off rather than guess. */
      if (x.ip && s.interfaces && Object.prototype.hasOwnProperty.call(s.interfaces, x.ip)) {
        var devHits = (s.peer_links || []).filter(function (r) { return r && r.iface === x.ip && r.peer; });
        if (devHits.length === 1) o.peer_device = devHits[0].peer;
      }
      bgp.push(o);
    });
  });
  var exp = ospfExpected(states);
  var sel = selectedRoutes(states, names);
  var out = withNotRead({
    wrong: wrongList(states, names), nodes: nodes, links: links, ospf_adjacencies: ospf, bgp_sessions: bgp,
    selected_routes: sel.rows,
    counts: {
      nodes: nodes.length, links: links.length,
      ospf_full: ospf.filter(function (x) { return /^full$/i.test(x.state); }).length, ospf_total: ospf.length,
      // an adjacency that never came up is not in the neighbour table, so ospf_full / ospf_total alone can read "all Full":
      // these count the OSPF interfaces that face a neighbour (not passive) and those of them with a Full neighbour
      ospf_ifaces_expected: exp.expected, ospf_ifaces_full: exp.full, ospf_ifaces_without_adjacency: exp.expected - exp.full,
      bgp_established: bgp.filter(function (x) { return x.established; }).length, bgp_total: bgp.length + bgpUnreadEnds(states, names)
    }
  }, notRead(states, names));   /* nx_unread_parts: the counts above are of what was read */
  if (sel.truncated) out.selected_routes_truncated = sel.truncated;
  return out;
}

/* nx_selected_routes (v1.9.2): the routes each router selected (static / connected / OSPF / BGP best and others; the router's
   own /32 "local" rows left out), so a reader (or an AI) can compare them side by side - a static route with the wrong mask
   or a next hop outside every connected network shows up here without knowing which destination to ask about.
   At most SEL_PER_ROUTER rows per router and SEL_TOTAL in all; what was left out is counted in selected_routes_truncated. */
var SEL_PER_ROUTER = 60, SEL_TOTAL = 600;
function selectedRoutes(states, names) {
  var rows = [], cut = { routers: [], rows: 0 };
  names.forEach(function (n) {
    var rt = Array.isArray(states[n].routing_table) ? states[n].routing_table : [];
    var mine = rt.filter(function (r) { return r && r.prefix && r.selected !== false && String(r.protocol || '') !== 'local'; });
    var room = Math.max(0, Math.min(SEL_PER_ROUTER, SEL_TOTAL - rows.length));
    mine.slice(0, room).forEach(function (r) {
      var o = { router: n, prefix: String(r.prefix), protocol: String(r.protocol || '') };
      if (r.next_hop) o.next_hop = String(r.next_hop);
      if (r.out_iface) o.out_iface = String(r.out_iface);
      if (Array.isArray(r.nexthops) && r.nexthops.length > 1) o.next_hops = r.nexthops.map(function (h) { return (h && (h.ip || h.next_hop)) || ''; }).filter(Boolean);
      if (r.vrf) o.vrf = String(r.vrf);
      rows.push(o);
    });
    if (mine.length > room) { cut.routers.push(n); cut.rows += mine.length - room; }
  });
  return { rows: rows, truncated: cut.rows ? cut : null };
}

// ---- why ------------------------------------------------------------------------------------
// bgp_routes[].prefix is "8.8.8.0" (+ prefixlen 24) or "203.0.113.0/24"; the question may carry a length or not
function splitPrefix(p) {
  var m = /^(.*?)(?:\/(\d+))?$/.exec(String(p).trim());
  return { net: m[1], len: m[2] != null ? +m[2] : null };
}
function routeLen(r) {
  if (r.prefixlen != null) return +r.prefixlen;
  var m = /\/(\d+)$/.exec(String(r.prefix || ''));
  return m ? +m[1] : null;
}
function pathOut(r) {
  var o = { next_hop: r.next_hop || '', as_path: r.as_path || '', status: r.status || '' };
  ['local_pref', 'weight', 'metric', 'origin', 'peer_type'].forEach(function (k) { if (r[k] != null) o[k] = r[k]; });   /* nx_peer_type: peer_type for the eBGP > iBGP step */
  if (r.best) o.best = true;
  if (r.multipath) o.multipath = true;
  if (r.valid === false) o.valid = false;
  if (r.damped) o.damped = true;   /* nx_damp_exclude: the row stays, shown as damped - not deleted */
  if (r.vrf) o.vrf = r.vrf;
  return o;
}

// the same address however it is written (case, leading zeros, ::); text compare when it is not an address
function sameNet(a, b) {
  var x = parseAddr(a), y = parseAddr(b);
  return x && y ? x.bits === y.bits && x.n === y.n : String(a).toLowerCase() === String(b).toLowerCase();
}
function why(states, node, prefix, vrf) {
  if (!node) throw new QueryError('missing node');
  if (!prefix) throw new QueryError('missing prefix');
  var s = Object.prototype.hasOwnProperty.call(states, node) ? states[node] : null;
  if (!s) throw new QueryError('unknown node: ' + node + ' (known: ' + Object.keys(states).sort().join(', ') + ')');
  var q = splitPrefix(prefix);
  var vrfOf = function (r) { return r.vrf || 'default'; };
  var paths = (s.bgp_routes || []).filter(function (r) {
    var rp = splitPrefix(r.prefix || '');
    if (!sameNet(rp.net, q.net)) return false;
    if (vrf && vrfOf(r) !== vrf) return false;
    return q.len == null || routeLen(r) === q.len;
  });
  var vrfs = paths.map(vrfOf).filter(function (v, i, a) { return a.indexOf(v) === i; });
  if (!vrf && vrfs.length > 1) {
    throw new QueryError('prefix ' + prefix + ' on ' + node + ' is in several VRFs (' + vrfs.join(', ') + '): give one as vrf');
  }
  if (!paths.length) {
    var known = (s.bgp_routes || []).map(function (r) { var l = routeLen(r); return splitPrefix(r.prefix).net + (l != null ? '/' + l : ''); });
    known = known.filter(function (k, i) { return known.indexOf(k) === i; });
    throw new QueryError('unknown prefix on ' + node + ': ' + prefix + (vrf ? ' in VRF ' + vrf : '') + (s.bgp_routes ? ' (BGP table has: ' + (known.join(', ') || 'none') + ')' : ' (no BGP table in the data for this node)'));
  }
  var lens = paths.map(routeLen).filter(function (l, i, a) { return a.indexOf(l) === i; });
  if (q.len == null && lens.length > 1) {
    throw new QueryError('prefix ' + prefix + ' on ' + node + ' has several lengths (' + lens.join(', ') + '): give one, e.g. ' + q.net + '/' + lens[0]);
  }
  var bests = paths.filter(function (r) { return r.best; });
  var len = lens[0], best = bests[0] || null;
  var out = { node: node, prefix: q.net + (len != null ? '/' + len : ''), paths: paths.length, best: best ? pathOut(best) : null };
  if (vrfs.length === 1 && vrfs[0] !== 'default') out.vrf = vrfs[0];
  if (bests.length > 1) out.also_best = bests.slice(1).map(pathOut);   // multipath / more than one marked best: all of them, not just the first
  if (!best) {
    out.reason = null;
    out.note = 'none of the ' + paths.length + ' path(s) is marked best in the data' +
      (paths.every(function (r) { return r.damped; }) ? ' - every path is suppressed by route dampening (see "damped" on the candidates)' : '');
  } else if (storedReason(best)) {
    var field = typeof best.reason === 'string' && best.reason ? 'reason' : 'sel_reason';   // DATA-CONTRACT 4.4: `reason`; `sel_reason` is read as a synonym
    out.reason = storedReason(best);
    out.reason_source = s.nos === 'ios-xe' ? 'bgp_routes[].' + field + ' (IOS-XE: derived by the collector from the printed columns)'
      : !s.nos || s.nos === 'frr' ? 'bgp_routes[].' + field + ' (FRR selectionReason)' : 'bgp_routes[].' + field + ' (' + s.nos + ' collector)';
  } else {
    out.reason = null;
    out.note = 'the reason is not in the data (no reason stored for the best path)';
  }
  /* nx_why_lp_note: a path with no local_pref - the router did not print one (FRR and IOS-XE leave the default out);
     no value is filled in, the note says the default applies */
  var noLp = paths.filter(function (r) { return r.local_pref == null || r.local_pref === ''; }).length;
  if (noLp) out.local_pref_note = noLp + ' of ' + paths.length + ' path(s) ' + (noLp === 1 ? 'has' : 'have') + ' no local_pref: the router did not print one. ' +
    'BGP then uses the default local preference (100, unless the router is configured with another default); network-xray does not fill it in.';
  /* nx_why_ecmp_note: reason/deciding_step name the step that made ONE path the representative (FRR's ">");
     when 2+ paths are multipath (ECMP), that step did not decide which paths carry traffic - all of them do.
     The BGP Table / node-panel already say so (xrayBgpReasonHtml / reasonHtml's ecmp branch); why()/whyPath()
     only carried candidates[].multipath, with no sentence saying so - reason alone read as a 1-path pick. */
  var mpCount = paths.filter(function (r) { return r.multipath; }).length;
  if (out.reason && best.multipath && mpCount > 1) {
    /* nx_ecmp_note_device (12-29): the sentence must read correctly on every nos, not just FRR - "maximum-paths"
       already appears unqualified on the BGP Table / node-panel screens (xray-core.js / xray-node-panel.js), and
       "the device marks" replaces "FRR marks" the same way; every nos (FRR, IOS-XE, SR Linux, ...) has some form
       of equal-cost multipath, so the sentence does not need to name one. */
    out.multipath_note = mpCount + ' of ' + paths.length + ' path(s) are used equally in the forwarding table (ECMP, maximum-paths); ' +
      out.reason + ' only decided which one the device marks as the representative (best=true), not which path(s) carry traffic.';
  }
  out.candidates = paths.map(pathOut);
  return out;
}

// ---- why_path -------------------------------------------------------------------------------
// The Best-Path Decision panel's comparison (xrayBgpDecision in xray-core.js). xray-core.js is a browser file, so the
// functions are cut out of it by name and run in a vm context, as test/bestpath-frr.test.js does. Loaded on first use.
var BP_NAMES = ['XRAY_BGP_CRITERIA', 'xrayBgpOriginChar', 'xrayBgpOriginRank', 'xrayBgpNum', 'xrayBgpNeighborAS',
  '_xrayAsPathLen', 'xrayBgpDecision'];
var bpCtx = null;
function bestPathDecision(rows) {
  if (!bpCtx) {
    var vm = require('vm');
    var src = fs.readFileSync(path.join(__dirname, '..', 'xray-core.js'), 'utf8');
    var cut = function (name) {
      var m = new RegExp('^(function ' + name + '\\(|var ' + name + ' = )', 'm').exec(src);
      if (!m) throw new QueryError('xray-core.js: ' + name + ' not found');
      var start = m.index, end;
      if (m[1].indexOf('function') === 0) end = src.indexOf('\n}', start) + 2;
      else {
        var depth = 0, i = src.indexOf('=', start) + 1;
        for (; i < src.length; i++) {
          var c = src[i];
          if (c === '[' || c === '{' || c === '(') depth++;
          else if (c === ']' || c === '}' || c === ')') depth--;
          else if (c === ';' && depth === 0) break;
        }
        end = i + 1;
      }
      return src.slice(start, end);
    };
    var ctx = { String: String, Math: Math, parseInt: parseInt, isNaN: isNaN };
    vm.createContext(ctx);
    vm.runInContext(BP_NAMES.map(cut).join('\n'), ctx, { filename: 'xray-core.js (Best-Path functions)' });
    bpCtx = ctx;
  }
  return bpCtx.xrayBgpDecision(rows);
}

/* a bare address that is not itself a BGP prefix -> the longest BGP prefix on the node that contains it (or null).
   nx_vrf_bare_addr: without a vrf argument this is scoped per VRF - a VRF that matches is never silently picked
   over another VRF that also matches (an ambiguous address answered with one VRF's path, with nothing saying
   so, is as wrong as why()'s own "prefix is in several VRFs" guard is meant to prevent). With exactly one VRF
   matching, the answer is unchanged. */
function bgpPrefixFor(s, destination, vrf) {
  var addr = parseAddr(destination);
  if (!addr) return null;
  var byVrf = Object.create(null);
  (s.bgp_routes || []).forEach(function (r) {
    var v = r.vrf || 'default';
    if (vrf && v !== vrf) return;
    var l = routeLen(r), net = splitPrefix(r.prefix || '').net;
    var p = parsePrefix(l != null ? net + '/' + l : net);
    if (!p || !inPrefix(addr, p)) return;
    var cur = byVrf[v];
    if (!cur || p.len > cur.len) byVrf[v] = { best: net + '/' + p.len, len: p.len };
  });
  var vrfs = Object.keys(byVrf);
  if (!vrfs.length) return null;
  if (vrf) return byVrf[vrf] ? byVrf[vrf].best : null;
  if (vrfs.length > 1) throw new QueryError('address ' + destination + ' matches a BGP prefix in several VRFs (' + vrfs.sort().join(', ') + '): give one as vrf');
  return byVrf[vrfs[0]].best;
}

// the reason stored for a best path (DATA-CONTRACT 4.4 `reason`; `sel_reason` is read as a synonym), '' when none.
// nx_ecmp_no_step_name (12-29): "Nothing left to compare" (every attribute tied) names no step - xray-node-panel.js's
// own storedReason() and xray-core.js's _xrayEcmpReasonHtml already drop it the same way; kept in step here so
// why()/whyPath() do not disagree with the BGP Table / node-panel about the same best path. "First path received" /
// "Nothing to select" are deliberately NOT excluded here: why() shows them as-is for a genuine single-path pick
// (test/xray-query.test.js), and why_path() already excludes them from deciding_step itself while keeping the raw
// text in device_reason (line below, test/why-path-reason-source.test.js) - excluding them here too would erase
// device_reason before that check ever runs.
function storedReason(best) {
  if (!best) return '';
  var r = typeof best.reason === 'string' && best.reason ? best.reason : (typeof best.sel_reason === 'string' ? best.sel_reason : '');
  r = String(r).trim();
  return /^nothing left to compare$/i.test(r) ? '' : r;
}

/* nx_plain_line (v1.8): the router (other than `self`) with an interface address equal to `ip`; null when none or more than one */
function routerByAddress(states, self, ip) {
  if (!ip) return null;
  var a = String(ip).split('/')[0];
  var hits = Object.keys(states).filter(function (n) {
    if (n === self) return false;
    var ifs = states[n] && states[n].interfaces;
    return !!ifs && typeof ifs === 'object' && Object.keys(ifs).some(function (i) { var x = ifs[i]; return !!x && String(x.ip || '').split('/')[0] === a; });
  });
  return hits.length === 1 ? hits[0] : null;
}
// one line for a why_path answer: which path, and the step that chose it with the two values
function plainLine(out, dec, rows) {
  var sel = out.selected, head = out.router + ' ' + out.prefix + (out.vrf ? ' (VRF ' + out.vrf + ')' : '');
  if (!sel) return head + ': no usable path in the data';
  function via(c) { return 'via ' + (c.peer ? c.peer + ' (' + c.next_hop + ')' : (c.next_hop || '?')); }
  function nbrAs(c) { var t = String(c.as_path || '').replace(/[(){}]/g, ' ').split(/\s+/).filter(Boolean); return t.length ? ', AS ' + t[0] : ''; }
  var own = +sel.weight === 32768;   // a route the router originates itself (FRR / IOS give it weight 32768; FRR names the win "Weight")
  var line = own ? head + ': ' + out.router + ' originates it itself' : head + ' uses the path ' + via(sel) + nbrAs(sel);
  /* nx_why_ecmp_summary: reason/deciding_step stay unchanged (read by code), but `summary` is the line a
     person (or an AI relaying it) actually reads - on an ECMP group it must not read as a 1-path pick. */
  var mpRows = [sel].concat(out.candidates || []).filter(function (c) { return c && c.multipath; });
  if (mpRows.length > 1) {
    var ecmpLead = (mpRows.length === 2 ? 'Both paths are used' : 'All ' + mpRows.length + ' paths are used') + ' (ECMP, ' + mpRows.length + ' next hops): ';
    var ecmpTail = out.deciding_step ? out.deciding_step + ' only picks which one is marked best.' : 'no single path is preferred.';
    return ecmpLead + line + ': ' + ecmpTail;
  }
  if (out.deciding_step === 'Only path' || out.comparison === 'Only path') return line + ': the only path';
  if (out.deciding_step === 'Locally originated' || out.comparison === 'Locally originated') return line + ': originated by ' + out.router + ' itself';
  var FRR_WORD = { 'Weight': 'weight', 'LocPrf': 'local pref', 'AS-Path': 'as path', 'Origin': 'origin', 'MED': 'med', 'eBGP > iBGP': 'peer type' };
  var agrees = dec && dec.kind === 'decided' && (out.reason_source === 'comparison' ||
    (out.comparison === dec.criterion.label && String(out.deciding_step || '').toLowerCase() === FRR_WORD[dec.criterion.label]));
  if (agrees) {   // the router's reason (when it gave one) and the comparison name the same step -> show the values
    var crit = dec.criterion, other = null;
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].best) continue;
      if (crit.val(rows[i]) === dec.cmpVal) { other = rows[i]; break; }
    }
    var oc = other && [sel].concat(out.candidates).filter(function (c) { return c.next_hop === other.next_hop && c.as_path === other.as_path; })[0];
    var vs = oc ? ' (' + via(oc) + ')' : '';
    if (crit.key === 'origin') return line + ': Origin ' + (sel.origin || '?') + ' beats ' + ((other && other.origin) || '?') + vs;
    if (crit.key === 'peer') return line + ': eBGP beats iBGP' + vs;
    return line + ': ' + crit.label + ' ' + dec.bestVal + ' ' + (crit.dir > 0 ? '>' : '<') + ' ' + dec.cmpVal + vs;
  }
  if (out.deciding_step) return line + ': ' + (out.reason_source === 'device' ? 'the router reports ' : out.reason_source === 'derived' ? 'the collector worked out ' : 'decided by ') + out.deciding_step;
  return line + ': the deciding step is not in the data';
}

// router + prefix (or address) -> the selected BGP path, the other candidates, the deciding step and where it came from:
//   reason_source "device"     - the router reported it (FRR selectionReason, stored as bgp_routes[].reason / sel_reason)
//   reason_source "derived"    - the collector worked it out from what the router printed (IOS-XE prints no reason; the
//                                same reason `why` returns), not the router's own word
//   reason_source "comparison" - network-xray compared the attributes in the data (the Best-Path Decision panel's order)
//   reason_source null         - neither says (deciding_step null + a note)
// With "device" / "derived", `comparison` carries what the attribute comparison says when it names a step (a cross-check).
function whyPath(states, router, destination, vrf) {
  var s = getNode(states, router);
  if (!destination) throw new QueryError('missing prefix');
  var w, matched = null;
  try { w = why(states, router, destination, vrf); }
  catch (e) {
    // nx_whypath_ambiguous_length: why()'s bare-address path only matches routes whose network portion
    // is literally the given address; two such routes at different lengths (e.g. 10.0.0.0/24 and
    // 10.0.0.0/32) make it throw "has several lengths", not just "unknown prefix" - both must fall back
    // to bgpPrefixFor's longest-match (most specific) search.
    var ambiguous = /^unknown prefix/.test(e.message) || /has several lengths/.test(e.message);
    if (!(e instanceof QueryError) || !ambiguous || /\//.test(destination)) throw e;
    matched = bgpPrefixFor(s, destination, vrf);
    if (!matched) throw e;
    w = why(states, router, matched, vrf);
  }
  var out = { router: router, prefix: w.prefix };
  if (w.vrf) out.vrf = w.vrf;
  if (matched) { out.destination = String(destination).trim(); out.destination_note = 'answered with the BGP prefix that contains the address; the router may forward it by a longer route from another protocol (route_lookup shows the routing table)'; }
  var bestIdx = w.candidates.findIndex(function (c) { return c.best; });
  out.selected = bestIdx >= 0 ? w.candidates[bestIdx] : null;
  out.candidates = w.candidates.filter(function (c, i) { return i !== bestIdx; });
  if (w.also_best) out.note = 'more than one path is marked best (multipath); selected is the first';

  // what the panel compares: usable paths only, LocPrf read from local_pref
  var rows = w.candidates.filter(function (c) { return c.valid !== false; }).map(function (c) {
    var o = JSON.parse(JSON.stringify(c));
    if (o.local_pref != null) o.locprf = String(o.local_pref);
    if (o.best && o.status.indexOf('>') < 0) o.status = '*>';   // the panel finds the best path by its '>' mark
    if (!o.best) o.status = o.status.replace('>', ' ');
    return o;
  });
  var dec = out.selected ? bestPathDecision(rows) : null;
  var steps = dec && dec.chain ? dec.chain.map(function (st) {
    return { step: st.crit.label, selected: st.bestVal, other: st.cmpVal, result: st.status };
  }) : null;
  var inferred = null, why2 = null;
  if (dec) {
    if (dec.kind === 'decided') inferred = dec.criterion.label;
    else if (dec.kind === 'single') inferred = 'Only path';
    else if (dec.kind === 'local') inferred = 'Locally originated';
    else if (dec.kind === 'tie') why2 = 'every compared attribute ties; a later step not in the data decided (e.g. Older Path, Router ID)';
    else if (dec.kind === 'medskip') why2 = 'MED is not compared across neighbor ASes and every other compared attribute ties';
    else if (dec.kind === 'ambiguous') why2 = 'the attributes in the data do not explain the best mark at ' + dec.chain[dec.chain.length - 1].crit.label;
  }

  var best = (s.bgp_routes || []).filter(function (r) {
    return r.best && splitPrefix(r.prefix || '').net === splitPrefix(w.prefix).net && routeLen(r) === routeLen({ prefix: w.prefix }) &&
      (r.vrf || 'default') === (w.vrf || 'default');
  })[0];
  var stored = storedReason(best);
  // "First path received" / "Nothing to Select" are not a step that decided between paths (FRR prints them when
  // nothing was compared) -> not a deciding_step; the attribute comparison says what it is (e.g. "Only path")
  if (/^(First path received|Nothing to Select)$/i.test(stored)) { out.device_reason = stored; stored = ''; }
  var devReason = (s.nos == null || s.nos === 'frr') ? stored : '';   // FRR reported it
  var derived = s.nos === 'ios-xe' ? stored : '';                     // the IOS-XE collector worked it out (IOS prints none)
  if (!out.selected) {
    out.deciding_step = null;
    out.reason_source = null;
    out.note = w.note;
  } else if (devReason || derived) {
    out.deciding_step = devReason || derived;
    out.reason_source = devReason ? 'device' : 'derived';
    if (inferred) out.comparison = inferred;   // what the attribute comparison says, for a cross-check
  } else if (inferred) {
    out.deciding_step = inferred;
    out.reason_source = 'comparison';
  } else {
    out.deciding_step = null;
    out.reason_source = null;
    out.note = why2 || 'the deciding step is not in the data';
  }
  if (steps) out.steps = steps;
  /* nx_plain_line (v1.8): each path names the router its next hop belongs to (when exactly one router in the data has that
     address), and `summary` says the answer in one line */
  [out.selected].concat(out.candidates).forEach(function (c) { var pr = c && routerByAddress(states, router, c.next_hop); if (pr) c.peer = pr; });
  out.summary = plainLine(out, dec, rows);
  if (out.selected && out.selected.multipath) out.multipath = true;
  if (w.local_pref_note) out.local_pref_note = w.local_pref_note;   /* nx_why_lp_note (v1.7.0): the comparison takes a missing local_pref as the default - say so, as why_best_path does */
  /* nx_why_ecmp_note: same gap as why() - deciding_step/summary name a device-reported tie-breaker (e.g.
     "Older Path"); on an ECMP group that step only picked the representative, not which paths carry traffic. */
  if (out.multipath && out.deciding_step && (out.reason_source === 'device' || out.reason_source === 'derived')) {
    var mpCount2 = w.candidates.filter(function (r) { return r.multipath; }).length;
    if (mpCount2 > 1) out.multipath_note = mpCount2 + ' of ' + w.candidates.length + ' path(s) are used equally in the forwarding table (ECMP, maximum-paths); ' +   /* nx_ecmp_note_device */
      out.deciding_step + ' only decided which one the device marks as the representative, not which path(s) carry traffic.';
  }
  return out;
}

// ---- per-router views -----------------------------------------------------------------------
function getNode(states, node) {
  if (!node) throw new QueryError('missing router');
  if (!Object.prototype.hasOwnProperty.call(states, node)) {
    throw new QueryError('unknown router: ' + node + ' (known: ' + Object.keys(states).sort().join(', ') + ')');
  }
  return states[node];
}
// node names to report: all of them, or the one asked for (checked)
function pickNodes(states, node) {
  if (node == null) return Object.keys(states).sort();
  getNode(states, node);
  return [node];
}
function nonEmpty(a) { return Array.isArray(a) && a.length > 0; }

// router names and which protocols have state in the data
function listRouters(states) {
  var routers = Object.keys(states).sort().map(function (n) {
    var s = states[n], o = { name: n };
    if (s.nos) o.nos = s.nos;
    if (s.nx_unread) { o.unread = s.nx_unread; if (s.nx_stale_since) o.stale_since = s.nx_stale_since; }   // could not be read: the counts below are its last state or empty
    var protocols = [];
    if (nonEmpty(s.ospf_neighbors) || nonEmpty(s.lsdb_prefixes)) protocols.push('ospf');
    if (nonEmpty(s.bgp_neighbors) || nonEmpty(s.bgp_routes)) protocols.push('bgp');
    o.protocols = protocols;
    o.routing_table = Array.isArray(s.routing_table);
    o.counts = {
      ospf_neighbors: (s.ospf_neighbors || []).length,
      bgp_neighbors: (s.bgp_neighbors || []).length,
      bgp_routes: (s.bgp_routes || []).length,
      routes: (s.routing_table || []).length
    };
    var _u = unreadParts(s);   /* nx_unread_parts: a part that was not read has no count (null), not 0 */
    if (_u) { o.unread_parts = Object.assign({}, _u); Object.keys(_u).forEach(function (k) { if (k in o.counts) o.counts[k] = null; }); }
    return o;
  });
  return { routers: routers, count: routers.length };
}

function ospfNeighbors(states, node) {
  var names = pickNodes(states, node), adj = summarize(states).ospf_adjacencies;
  var routers = names.map(function (n) {
    return { router: n, neighbors: adj.filter(function (x) { return x.node === n; }).map(function (x) {
      var o = { neighbor: x.neighbor_id, address: x.address, state: x.state, interface: x.iface };
      ['role', 'peer', 'af', 'vrf'].forEach(function (k) { if (x[k]) o[k] = x[k]; });
      return o;
    }) };
  });
  var all = [].concat.apply([], routers.map(function (r) { return r.neighbors; }));
  var sm = summarize(states);
  return { wrong: wrongFor(sm.wrong, ['ospf', 'interface'], node), routers: routers, counts: { total: all.length, full: all.filter(function (x) { return /^full$/i.test(x.state); }).length,
    ifaces_expected: sm.counts.ospf_ifaces_expected, ifaces_without_adjacency: sm.counts.ospf_ifaces_without_adjacency } };
}

// ---- OSPF interfaces ---------------------------------------------------------------------------
// state.ospf_ifaces (DATA-CONTRACT 4.3): each OSPF interface's values, and for a link the other end (remote) and the fields
// that must be equal for an adjacency but are not (mismatch). clab-xray-collect.js pairs the ends in xray-states.js; for
// per-node files the ends are paired here from the links. null = the router did not report it (not compared).
var OSPF_IF_FIELDS = ['area', 'mtu', 'hello', 'dead', 'network_type', 'cost', 'role', 'priority', 'passive', 'auth', 'neighbors', 'neighbors_adjacent'];
var OSPF_IF_LABEL = { area: 'area', mtu: 'MTU', hello: 'hello', dead: 'dead', network_type: 'network type', auth: 'auth', passive: 'passive' };
function ospfIfValue(f, v) { return v == null ? '?' : f === 'passive' ? (v ? 'yes' : 'no') : String(v); }
// the rows that are objects (a state with another shape here gives no rows instead of an error)
function ospfIfRows(st) {
  var o = st && st.ospf_ifaces, out = Object.create(null);
  if (!o || typeof o !== 'object' || Array.isArray(o)) return out;
  Object.keys(o).forEach(function (i) { if (o[i] && typeof o[i] === 'object' && !Array.isArray(o[i])) out[i] = o[i]; });
  return out;
}
function pairFromLinks(states) { pairOspfEnds(states, null); }
function pairOspfEnds(states, links) {
  var needs = Object.keys(states).some(function (n) {
    var o = ospfIfRows(states[n]); return Object.keys(o).some(function (i) { return o[i].peer_iface == null; });
  });
  if (!needs) return;
  var adj = Object.create(null);
  (links || summarize(states).links).forEach(function (l) {
    if (!l.a_iface || !l.b_iface) return;
    (adj[l.a] = adj[l.a] || []).push({ iface: l.a_iface, peer: l.b, peerIface: l.b_iface });
    (adj[l.b] = adj[l.b] || []).push({ iface: l.b_iface, peer: l.a, peerIface: l.a_iface });
  });
  require('../clab-collect.js').pairOspfIfaces(states, adj);
}
// the OSPF neighbour state the router reports on that interface (the first row; null when no neighbour is listed there)
function ospfIfNbrState(st, iface) {
  var l = Array.isArray(st && st.ospf_neighbors) ? st.ospf_neighbors : [];
  for (var k = 0; k < l.length; k++) { var x = l[k]; if (x && x.iface === iface && x.state) return String(x.state); }
  return null;
}
var OSPF_MUST_MATCH_Q = ['area', 'mtu', 'hello', 'dead', 'network_type', 'auth'];
// Which end of a link is the odd one for a value both ends must share: the end whose value differs from the same
// router's other OSPF interfaces, while the other end matches its own. An inference, not something the routers say:
// it names the end only when one side agrees with its router and the other does not (null otherwise, and for area,
// which differs per interface by design on an area border router).
function oddEnd(states, n, i, peer, peerIface, field) {
  if (field === 'area') return null;
  function others(node, iface) {
    var o = ospfIfRows(states[node] || {});
    return Object.keys(o).filter(function (k) { return k !== iface && !/^lo/i.test(k) && o[k][field] != null; }).map(function (k) { return String(o[k][field]); });
  }
  var a = ospfIfRows(states[n] || {})[i], b = ospfIfRows(states[peer] || {})[peerIface];
  var va = a && a[field] != null ? String(a[field]) : null;
  var vb = b && b[field] != null ? String(b[field]) : (a && a.remote && a.remote[field] != null ? String(a.remote[field]) : null);
  if (va == null || vb == null || va === vb) return null;
  var oa = others(n, i), ob = others(peer, peerIface);
  var aFits = oa.length > 0 && oa.every(function (v) { return v === va; }), bFits = ob.length > 0 && ob.every(function (v) { return v === vb; });
  var aOff = oa.length > 0 && oa.every(function (v) { return v !== va; }), bOff = ob.length > 0 && ob.every(function (v) { return v !== vb; });
  if (aFits && bOff) return { router: peer, interface: peerIface, value: vb, usual: ob[0] };
  if (bFits && aOff) return { router: n, interface: i, value: va, usual: oa[0] };
  return null;
}

function ospfInterfaces(states, node) {
  pairFromLinks(states);
  var names = pickNodes(states, node), seen = Object.create(null), mismatches = [], details = [], hints = [];
  var routers = names.map(function (n) {
    var o = ospfIfRows(states[n]);
    return { router: n, interfaces: Object.keys(o).sort().map(function (i) {
      var x = o[i], r = { interface: i };
      if (x.peer) r.peer = x.peer;
      if (x.peer_iface) r.peer_interface = x.peer_iface;
      if (x.peer_not_router === true) r.peer_not_router = true;   /* nx_host_link */
      OSPF_IF_FIELDS.forEach(function (f) { r[f] = x[f] == null ? null : x[f]; });
      if (x.vrf) r.vrf = x.vrf;
      r.neighbor_state = ospfIfNbrState(states[n], i);
      var rem = x.remote && typeof x.remote === 'object' ? x.remote : null;
      if (rem) r.unknown = OSPF_MUST_MATCH_Q.filter(function (f) { return x[f] == null || rem[f] == null; });
      // ExStart / Exchange is where an MTU difference stops two routers; say so when the MTU of an end is not known
      if (/^(exstart|exchange)/i.test(r.neighbor_state || '') && (x.mtu == null || (rem && rem.mtu == null)))
        hints.push('hint: ' + n + ' ' + i + ' ' + r.neighbor_state.split('/')[0] + ': MTU differences stop here; MTU of ' +
          (x.mtu == null ? n + ' ' + i : x.peer + ' ' + x.peer_iface) + ' not reported');
      // Full is not the end of it: a network type difference lets the adjacency come up, but the two routers describe the
      // link differently in their LSAs and routes from that neighbour can be missing (the routers say nothing about it)
      if (/^full/i.test(r.neighbor_state || '') && Array.isArray(x.mismatch) && x.mismatch.length && rem && !seen[[x.peer, x.peer_iface, n, i].join('\u0000')])
        hints.push('hint: ' + n + ' ' + i + ' Full, but ' + x.mismatch.map(function (f) { return OSPF_IF_LABEL[f]; }).join(', ') + (x.mismatch.length > 1 ? ' differ' : ' differs') +
          (x.mismatch.indexOf('network_type') >= 0 ? ' (' + ospfIfValue('network_type', x.network_type) + ' \u21d4 ' +
            ospfIfValue('network_type', rem.network_type) + '): routes from ' + x.peer + ' can be missing' : ''));
      if (Array.isArray(x.mismatch)) {
        r.mismatch = x.mismatch.slice();
        var key = [n, i, x.peer, x.peer_iface].join('\u0000'), back = [x.peer, x.peer_iface, n, i].join('\u0000');
        if (!seen[back] && x.remote && typeof x.remote === 'object') x.mismatch.forEach(function (f) {
          mismatches.push(n + ' ' + i + ' ' + OSPF_IF_LABEL[f] + ' ' + ospfIfValue(f, x[f]) + ' \u21d4 ' +
            x.peer + ' ' + x.peer_iface + ' ' + OSPF_IF_LABEL[f] + ' ' + ospfIfValue(f, x.remote[f]));
          var d = { router: n, interface: i, peer: x.peer, peer_interface: x.peer_iface, field: f,
            value: x[f] == null ? null : x[f], peer_value: x.remote[f] == null ? null : x.remote[f], odd_end: null };
          var odd = oddEnd(states, n, i, x.peer, x.peer_iface, f);
          if (odd) {
            d.odd_end = odd.router;
            d.note = 'inferred: ' + odd.router + ' ' + odd.interface + ' has ' + OSPF_IF_LABEL[f] + ' ' + odd.value + ', its other OSPF interfaces ' + odd.usual;
          }
          details.push(d);
        });
        seen[key] = true;
      }
      return r;
    }) };
  });
  var all = [].concat.apply([], routers.map(function (r) { return r.interfaces; }));
  // only ospf_ifaces / interfaces / neighbours are read here (not the whole lab_state), so an odd field elsewhere is not an error
  return { wrong: wrongFor(wrongList(states, Object.keys(states).sort()), ['ospf', 'interface'], node), mismatches: mismatches, hints: hints, routers: routers,
    counts: { interfaces: all.length, compared: all.filter(function (x) { return x.mismatch; }).length,
      with_mismatch: all.filter(function (x) { return x.mismatch && x.mismatch.length; }).length },
    mismatch_details: details };
}

function bgpNeighbors(states, node) {
  var names = pickNodes(states, node), sess = summarize(states).bgp_sessions;
  var routers = names.map(function (n) {
    return { router: n, peers: sess.filter(function (x) { return x.node === n; }).map(function (x) {
      var o = { peer: x.peer_ip, remote_as: x.remote_as, type: x.type, state: x.state, established: x.established,
        prefixes_received: x.pfx_rcvd != null ? x.pfx_rcvd : null };
      if (x.vrf) o.vrf = x.vrf;
      if (x.peer_device) o.peer_device = x.peer_device;   /* nx_nbr_device_name */
      return o;
    }) };
  });
  var all = [].concat.apply([], routers.map(function (r) { return r.peers; }));
  return { wrong: wrongFor(summarize(states).wrong, ['bgp'], node), routers: routers, counts: { total: all.length, established: all.filter(function (x) { return x.established; }).length } };
}

// ---- route lookup ---------------------------------------------------------------------------
// an IPv4 / IPv6 address -> { bits: 32|128, n: BigInt }, or null
function parseAddr(s) {
  s = String(s).trim();
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(s)) {
    if (/(^|\.)0\d/.test(s)) return null;   // 010 is octal to inet_aton (ping), decimal elsewhere
    var o = s.split('.').map(Number);
    if (o.some(function (x) { return x > 255; })) return null;
    return { bits: 32, n: o.reduce(function (a, x) { return a * 256n + BigInt(x); }, 0n) };
  }
  s = s.replace(/%[^%]+$/, '');   // zone index (fe80::1%eth0)
  if (!/^[0-9a-fA-F:.]+$/.test(s) || s.indexOf(':') < 0) return null;
  var tail = [];
  var m4 = /^(.*:)(\d{1,3}(?:\.\d{1,3}){3})$/.exec(s);   // ::ffff:192.0.2.1
  if (m4) {
    var v4 = parseAddr(m4[2]);
    if (!v4) return null;
    tail = [Number(v4.n >> 16n), Number(v4.n & 0xffffn)];
    s = /::$/.test(m4[1]) ? m4[1] : m4[1].slice(0, -1);   // keep a trailing '::', drop a single ':'
  }
  var halves = s.split('::');
  if (halves.length > 2) return null;
  var grp = function (h) { return h === '' ? [] : h.split(':'); };
  var head = grp(halves[0]), rest = halves.length === 2 ? grp(halves[1]) : [];
  if (head.concat(rest).some(function (g) { return !/^[0-9a-fA-F]{1,4}$/.test(g); })) return null;
  var groups = head.concat(rest).length + tail.length;
  if (halves.length === 2 ? groups > 7 : groups !== 8) return null;
  var fill = [];
  for (var i = groups; i < 8; i++) fill.push('0');
  var all = head.concat(halves.length === 2 ? fill : [], rest).map(function (g) { return parseInt(g, 16); }).concat(tail);
  return { bits: 128, n: all.reduce(function (a, x) { return a * 65536n + BigInt(x); }, 0n) };
}
// "10.0.0.0/24" -> { bits, n, len }, or null; a bare address is a host route
function parsePrefix(p) {
  var m = /^([^/]+)(?:\/(\d{1,3}))?$/.exec(String(p || '').trim());
  if (!m) return null;
  var a = parseAddr(m[1]);
  if (!a) return null;
  var len = m[2] != null ? +m[2] : a.bits;
  if (len > a.bits) return null;
  a.len = len;
  return a;
}
function inPrefix(addr, pfx) {
  if (addr.bits !== pfx.bits) return false;
  var shift = BigInt(pfx.bits - pfx.len);
  return (addr.n >> shift) === (pfx.n >> shift);
}

// longest-prefix match of an address in a router's collected routing_table (installed rows only)
/* nx_ospf_lsdb (v1.4): why a destination has no OSPF route here (or a different one), from the OSPF database of every router:
   OSPF has the route but the RIB did not install it / prefers another protocol; a router advertises it but shares its router ID;
   a router has it on an interface or as a static route but does not advertise it. Each answer is one text line. */
function covers(prefix, addr) { var p = parsePrefix(prefix); return !!(p && inPrefix(addr, p)); }
function longestCover(keys, addr) {
  var best = null, bl = -1;
  keys.forEach(function (k) { var p = parsePrefix(k); if (p && inPrefix(addr, p) && p.len > bl) { best = k; bl = p.len; } });
  return best;
}
function ospfWhy(states, node, addr, dest, installed) {
  var s = states[node], why = [];
  if (!s || !(s.ospf_routes || s.ospf_stubs || s.ospf_router_id)) return why;   // no OSPF database in the data (older collector)
  var names = Object.keys(states).sort();
  var rt = Array.isArray(s.routing_table) ? s.routing_table : [];
  var or = s.ospf_routes && typeof s.ospf_routes === 'object' ? s.ospf_routes : {};
  var op = longestCover(Object.keys(or), addr);
  if (op && (!installed || parsePrefix(installed.prefix).len < parsePrefix(op).len || !/^ospf$/i.test(installed.protocol || ''))) {
    // nx_ospf_db_vrf: ospf_routes is always about the default VRF (see ospfDbWrong) - likewise here.
    var rows = rt.filter(function (r) { return r && r.prefix === op && (r.vrf || 'default') === 'default'; });
    var win = rows.filter(function (r) { return r.selected && !/^ospf$/i.test(r.protocol || ''); })[0];
    var o = or[op];
    if (win) why.push(node + ' has the OSPF route ' + op + ' (' + (o.type || 'OSPF') + (o.cost != null ? ', cost ' + o.cost : '') + ') but uses its ' + (win.protocol || '?') +
      ' route' + (win.distance != null ? ' (distance ' + win.distance + ' < 110)' : ''));
    else if (rows.some(function (r) { return /^ospf$/i.test(r.protocol || '') && r.selected === false; }))
      why.push(node + ' has the OSPF route ' + op + ' but it is not in the routing table (no better route either: filtered)');
    return why;
  }
  if (op) {
    var t = or[op];
    if (/IA/.test(t.type || '')) why.push(op + ' is an inter-area route here (' + t.type + (t.adv ? ', advertised by ' + t.adv.join(', ') : '') + ')');
    return why;
  }
  // OSPF has no route for it here: who advertises it, and who has it without advertising it
  // nx_ospf_why_uncollected: n can be the fallback label for a router LSA's adv_router that was not
  // collected (nodeOfRid finds no name for it) - not a real key of `states`.
  var ridOf = function (n) { return (states[n] && states[n].ospf_router_id) || ''; };
  var dupOf = function (n) { var r = ridOf(n); return r ? names.filter(function (m) { return m !== n && ridOf(m) === r; }) : []; };
  var origin = [], seenO = Object.create(null);
  var nodeOfRid = function (rid) { return names.filter(function (m) { return ridOf(m) === rid; })[0] || ''; };
  var addO = function (n, p, area) { var k = n + ' ' + p + ' ' + area; if (seenO[k]) return; seenO[k] = true; origin.push({ n: n, p: p, area: area }); };
  names.forEach(function (n) { (states[n] && Array.isArray(states[n].ospf_stubs) ? states[n].ospf_stubs : []).forEach(function (x) { if (x && covers(x.prefix, addr)) addO(n, x.prefix, x.area); }); });
  /* every router LSA this router holds (show ip ospf database router): a stub of a router that was not collected is named by its router ID */
  (Array.isArray(s.ospf_router_lsas) ? s.ospf_router_lsas : []).forEach(function (L) {
    (Array.isArray(L.stubs) ? L.stubs : []).forEach(function (p) { if (covers(p, addr) && !origin.some(function (o) { return o.p === p && ridOf(o.n) === L.adv_router; })) addO(nodeOfRid(L.adv_router) || ('router ' + L.adv_router), p, L.area); });
  });
  var ext = [];
  names.forEach(function (n) { (states[n] && Array.isArray(states[n].ospf_lsdb) ? states[n].ospf_lsdb : []).forEach(function (l) { if (l && l.type === 'external' && l.prefix && covers(l.prefix, addr)) ext.push(l); }); });
  origin.forEach(function (o) {
    var d = dupOf(o.n);
    if (d.length) why.push(o.n + ' advertises ' + o.p + ' (area ' + o.area + '), but ' + o.n + ' and ' + d.join(', ') + ' have the same OSPF router ID ' + ridOf(o.n) +
      ': one router LSA replaces the other, so ' + o.p + ' is lost');
    else why.push(o.n + ' advertises ' + o.p + ' in area ' + o.area + ', but ' + node + ' has no OSPF route to it');
  });
  if (origin.length || ext.length) return why;
  names.forEach(function (n) {
    var st = states[n];
    if (!st || !(st.ospf_router_id || st.ospf_stubs)) return;   // not a node, or it does not run OSPF (or the data has no OSPF database)
    var ifs = st.interfaces && typeof st.interfaces === 'object' ? st.interfaces : {}, oif = st.ospf_ifaces && typeof st.ospf_ifaces === 'object' ? st.ospf_ifaces : {};
    // the router's own networks: interface addresses, and the connected rows of its routing table (same thing, when interfaces were not read)
    var own = Object.create(null);
    // nx_ospf_db_vrf: an interface in another VRF (customer VRF) is not a network this (default-VRF-only)
    // OSPF "failed to advertise" - same reasoning as the routing_table fallback just below.
    Object.keys(ifs).forEach(function (i) { if (ifs[i] && ifs[i].ip && (ifs[i].vrf || 'default') === 'default') own[i + '|' + ifs[i].ip] = [i, ifs[i].ip]; });
    (Array.isArray(st.routing_table) ? st.routing_table : []).forEach(function (r) {
      // nx_ospf_db_vrf: this (default-VRF-only) OSPF cannot run on another VRF's interface - its connected
      // route is not a network this router "failed to advertise" here.
      if (r && /^connected$/i.test(r.protocol || '') && (r.vrf || 'default') === 'default' && r.out_iface && r.prefix && !Object.keys(own).some(function (k) { return own[k][0] === r.out_iface; })) own[r.out_iface + '|' + r.prefix] = [r.out_iface, r.prefix];
    });
    Object.keys(own).sort().forEach(function (key) {
      var i = own[key][0], ip = own[key][1]; if (!covers(ip, addr)) return;
      var lo = /^lo/i.test(i);
      if (!lo && oif[i]) return;   // an OSPF interface: its network is in a router or network LSA
      if (lo && (st.ospf_stubs || []).some(function (x) { return covers(x.prefix, addr); })) return;
      why.push(n + ' has ' + ip + ' on ' + i + ' but does not advertise it in OSPF (no network statement or ip ospf area for ' + i + ')');
    });
    (Array.isArray(st.routing_table) ? st.routing_table : []).forEach(function (r) {
      // nx_ospf_db_vrf: redistribution into this (default-VRF-only) OSPF is not a thing another VRF's static
      // route is missing from.
      if (!r || !/^(static|kernel|blackhole)$/i.test(r.protocol || '') || (r.vrf || 'default') !== 'default' || !r.prefix || !covers(r.prefix, addr) || r.prefix === '0.0.0.0/0') return;
      why.push(n + ' has a ' + r.protocol + ' route ' + r.prefix + ' but no AS-external LSA for it is in the OSPF database (not redistributed)');
    });
  });
  if (!why.length) why.push('no router in the data advertises a route to ' + dest + ' in OSPF');
  return why;
}
function routeLookup(states, node, destination, vrf) {
  var res = routeLookupBase(states, node, destination, vrf);
  var addr = parseAddr(destination);
  var why = addr && !vrf ? ospfWhy(states, node, addr, res.destination, res.route) : [];
  if (!why.length) return res;
  var out = { why: why };
  Object.keys(res).forEach(function (k) { out[k] = res[k]; });   // why first: the reason before the table row
  return out;
}
function routeLookupBase(states, node, destination, vrf) {
  var s = getNode(states, node);
  if (!destination || !String(destination).trim()) throw new QueryError('missing destination');
  var addr = parseAddr(destination);
  if (!addr) {
    var lz = /^\s*\d+(\.\d+){3}\s*$/.test(destination) && /(^|\.)0\d/.test(String(destination).trim());
    throw new QueryError('destination is not an IPv4 or IPv6 address: ' + destination +
      (lz ? ' (an octet with a leading zero is ambiguous: write it without the zero)' : ''));
  }
  var v = vrf || 'default';
  var out = { router: node, destination: String(destination).trim(), vrf: v, route: null, next_hop: null, out_iface: null };
  if (!Array.isArray(s.routing_table)) {
    out.note = 'no routing table in the data for this router';
    return out;
  }
  var best = [], bestLen = -1;
  s.routing_table.forEach(function (r) {
    if (!r || r.selected === false || (r.vrf || 'default') !== v) return;
    var p = parsePrefix(r.prefix);
    if (!p || !inPrefix(addr, p) || p.len < bestLen) return;
    if (p.len > bestLen) { best = []; bestLen = p.len; }
    best.push(r);
  });
  /* nx_selected_null: a row whose `selected` the collector could not read (genie-to-xray.js writes null, not
     false, when Genie's output has no "active" field) is not excluded above - a silent "no route" would be
     its own kind of wrong answer. But among rows tied at the longest matching prefix, one the collector DID
     confirm selected (true, or the field absent altogether in an older state file) is preferred over one it
     could not. */
  if (best.some(function (r) { return r.selected !== null; })) best = best.filter(function (r) { return r.selected !== null; });
  if (!best.length) {
    out.note = 'no installed route in the routing table matches ' + out.destination + (vrf ? ' in VRF ' + v : '');
    return out;
  }
  var rowOut = function (r) {
    var o = { prefix: r.prefix, protocol: r.protocol || '', next_hop: r.next_hop || '', out_iface: r.out_iface || '' };
    if (r.selected === null) o.selected_unknown = true;   /* nx_selected_null: not confirmed selected, not confirmed not */
    if (r.resolved_via && typeof r.resolved_via === 'object') o.resolved_via = r.resolved_via;   /* nx_resolved_via */
    if (Array.isArray(r.nexthops)) o.nexthops = r.nexthops.map(function (h) { return { ip: h.ip || '', iface: h.iface || '' }; });
    return o;
  };
  out.route = rowOut(best[0]);
  out.next_hop = out.route.next_hop || null;   // null: directly connected (no gateway)
  out.out_iface = out.route.out_iface || null;
  if (best.length > 1) out.also = best.slice(1).map(rowOut);   // more than one installed row with the same prefix length
  /* nx_resolved_via (2026-11-12): a recursive next hop is reached through what FRR resolved it to; via the management network = not inside the lab */
  var rv = out.route.resolved_via;
  if (rv) {
    out.resolved_via = rv;
    out.note = 'next hop ' + (out.route.next_hop || '?') + ' is recursive; FRR resolves it via ' + (rv.ip || '?') + (rv.iface ? ' on ' + rv.iface : '') +
      (rv.via_mgmt ? ' (the management network, left out of this view) - inside the lab topology it is not reachable' : '');
  }
  return out;
}

// ---- table output (--format table) ----------------------------------------------------------
var MAX_LINE = 99;   // every printed line stays under 100 characters
var SGR = { bold: '1', green: '32', yellow: '33', red: '31', dim: '2' };

function plain(s) { return String(s).replace(/[\u0000-\u001f\u007f-\u009f]/g, '?'); }   // router-supplied text: no terminal control characters
function cell(v) { return v == null || v === '' ? '-' : plain(v); }
function clip(s, w) { return s.length <= w ? s : (w <= 1 ? s.slice(0, w) : s.slice(0, w - 1) + '~'); }
function paint(s, style, color) { return color && style ? '\x1b[' + SGR[style] + 'm' + s + '\x1b[0m' : s; }

// cols: [{ head, key, right?, style?(value) }]; rows: plain objects. Columns are shrunk (widest first) to fit MAX_LINE.
function renderTable(cols, rows, color, indent) {
  indent = indent || '';
  var gap = 2;
  var text = rows.map(function (r) { return cols.map(function (c) { return cell(r[c.key]); }); });
  var w = cols.map(function (c, i) {
    return text.reduce(function (m, t) { return Math.max(m, t[i].length); }, c.head.length);
  });
  var total = function () { return indent.length + w.reduce(function (a, x) { return a + x; }, 0) + gap * (w.length - 1); };
  while (total() > MAX_LINE) {
    var i = w.indexOf(Math.max.apply(null, w));
    if (w[i] <= 3) break;
    w[i]--;
  }
  var line = function (vals, styleOf) {
    return (indent + vals.map(function (v, i) {
      var s = clip(v, w[i]), pad = new Array(w[i] - s.length + 1).join(' ');
      var styled = paint(s, styleOf(i, v), color);
      return cols[i].right ? pad + styled : (i === vals.length - 1 ? styled : styled + pad);
    }).join(new Array(gap + 1).join(' '))).replace(/\s+$/, '');
  };
  var out = [line(cols.map(function (c) { return c.head; }), function () { return 'bold'; })];
  text.forEach(function (t) {
    out.push(line(t, function (i, v) { return cols[i].style ? cols[i].style(v) : null; }));
  });
  return out;
}
function hasAny(rows, key) { return rows.some(function (r) { return r[key] != null && r[key] !== ''; }); }
function title(s, color) { return paint(clip(plain(s), MAX_LINE), 'bold', color); }
function textLine(s) { return clip(plain(s), MAX_LINE); }

function ospfStyle(v) { return /^full/i.test(v) ? 'green' : /^(2-?way|-)$/i.test(v) ? null : 'yellow'; }
function bgpStyle(v) { return /^established$/i.test(v) ? 'green' : 'red'; }

// what is wrong, first, when there is something (an all-good lab prints the tables as before)
function wrongTable(list, color) {
  if (!list || !list.length) return [];
  return [title("What's wrong (" + list.length + ")", color)].concat(list.map(function (w) {
    return textLine('  ' + paint(w.kind === 'warn' ? '!' : 'x', w.kind === 'warn' ? 'yellow' : 'red', color) + ' ' + w.text);
  })).concat(['']);
}
function ospfIfTable(res, color) {
  var out = wrongTable(res.wrong, color).concat([title('OSPF interfaces (' + res.counts.interfaces + ')', color)]), rows = [];
  res.routers.forEach(function (r) {
    r.interfaces.forEach(function (i) {
      var bad = {}; (i.mismatch || []).forEach(function (f) { bad[f] = true; });
      var v = function (f) { return ospfIfValue(f, i[f]) + (bad[f] ? '!' : ''); };
      var nt = { broadcast: 'bcast', 'point-to-point': 'p2p', 'point-to-multipoint': 'p2mp', nbma: 'nbma' }[i.network_type] || i.network_type;
      rows.push({ router: r.router, iface: i.interface, peer: i.peer || null,
        area: v('area'), mtu: v('mtu'), hello: v('hello'), dead: v('dead'), type: ospfIfValue('network_type', nt) + (bad.network_type ? '!' : ''),
        cost: ospfIfValue('cost', i.cost),
        role: ospfIfValue('role', i.role), passive: v('passive'), auth: v('auth'),
        nbrs: (i.neighbors_adjacent == null ? '?' : i.neighbors_adjacent) + '/' + (i.neighbors == null ? '?' : i.neighbors) });
    });
  });
  if (!rows.length) out.push('  none');
  else out = out.concat(renderTable([{ head: 'ROUTER', key: 'router' }, { head: 'INTERFACE', key: 'iface' }, { head: 'PEER', key: 'peer' },
    { head: 'AREA', key: 'area' }, { head: 'MTU', key: 'mtu', right: true }, { head: 'HELLO', key: 'hello', right: true },
    { head: 'DEAD', key: 'dead', right: true }, { head: 'TYPE', key: 'type' }, { head: 'COST', key: 'cost', right: true },
    { head: 'ROLE', key: 'role' }, { head: 'PASSIVE', key: 'passive' }, { head: 'AUTH', key: 'auth' }, { head: 'NBRS', key: 'nbrs', right: true }
  ], rows, color, '  '));
  out.push('', title('Must match for an adjacency, but do not (' + res.mismatches.length + ')', color));
  if (!res.mismatches.length) out.push('  none' + (res.counts.compared ? '' : ' (no link had both ends reported)'));
  else res.mismatches.forEach(function (m, k) {
    out.push('  ' + paint(textLine(m), 'red', color));
    var d = (res.mismatch_details || [])[k];
    if (d && d.odd_end) out.push('    ' + paint(textLine('odd end: ' + d.odd_end + ' (' + d.note + ')'), 'yellow', color));
  });
  (res.hints || []).forEach(function (h) { out.push('  ' + paint(textLine(h), 'yellow', color)); });
  out.push('', textLine('? = not reported by the router (not compared); ! = differs from the other end; NBRS = adjacent/seen'));
  return out.join('\n') + '\n';
}

function stateTable(states, color) {
  var lr = listRouters(states), on = ospfNeighbors(states), bn = bgpNeighbors(states);
  var out = wrongTable(summarize(states).wrong, color).concat([title('Routers (' + lr.count + ')', color)]);
  var rrows = lr.routers.map(function (r) {
    var ifs = states[r.name].interfaces || {}, names = Object.keys(ifs);
    var up = names.filter(function (i) { return ifs[i] && ifs[i].up; }).length;
    return { name: r.name, nos: r.nos, unread: r.unread, protocols: r.protocols.join(','), ifaces: up + '/' + names.length,
      ospf: r.counts.ospf_neighbors, bgp: r.counts.bgp_neighbors, bgp_routes: r.counts.bgp_routes,
      routes: r.routing_table ? r.counts.routes : null };
  });
  out = out.concat(renderTable([
    { head: 'ROUTER', key: 'name' }, { head: 'NOS', key: 'nos' }].concat(hasAny(rrows, 'unread') ? [{ head: 'UNREAD', key: 'unread' }] : []).concat([{ head: 'PROTOCOLS', key: 'protocols' },
    { head: 'IFACES UP', key: 'ifaces', right: true }, { head: 'OSPF NBRS', key: 'ospf', right: true },
    { head: 'BGP PEERS', key: 'bgp', right: true }, { head: 'BGP ROUTES', key: 'bgp_routes', right: true },
    { head: 'RIB ROUTES', key: 'routes', right: true }
  ]), rrows, color, '  '));
  notRead(states, Object.keys(states).sort()).forEach(function (x) {   /* nx_unread_parts: '-' above = not read, said once in words */
    out.push(textLine('  ' + paint('not read:', 'yellow', color) + ' ' + x.router + ' ' + x.part + ' - ' + x.note));
  });

  var orows = [];
  on.routers.forEach(function (r) {
    r.neighbors.forEach(function (n) {
      orows.push({ router: r.router, neighbor: n.neighbor, address: n.address, iface: n.interface, state: n.state,
        role: n.role, peer: n.peer, vrf: n.vrf, af: n.af });
    });
  });
  out.push('', title('OSPF neighbors (' + on.counts.full + '/' + on.counts.total + ' Full)', color));
  if (!orows.length) out.push('  none');
  else {
    var ocols = [{ head: 'ROUTER', key: 'router' }, { head: 'NEIGHBOR ID', key: 'neighbor' },
      { head: 'ADDRESS', key: 'address' }, { head: 'INTERFACE', key: 'iface' },
      { head: 'STATE', key: 'state', style: ospfStyle }];
    if (hasAny(orows, 'role')) ocols.push({ head: 'ROLE', key: 'role' });
    if (hasAny(orows, 'peer')) ocols.push({ head: 'PEER', key: 'peer' });
    if (hasAny(orows, 'af')) ocols.push({ head: 'AF', key: 'af' });
    if (hasAny(orows, 'vrf')) ocols.push({ head: 'VRF', key: 'vrf' });
    out = out.concat(renderTable(ocols, orows, color, '  '));
  }

  var brows = [];
  bn.routers.forEach(function (r) {
    r.peers.forEach(function (p) {
      brows.push({ router: r.router, peer: p.peer, remote_as: p.remote_as, type: p.type, state: p.state,
        pfx: p.prefixes_received, vrf: p.vrf });
    });
  });
  out.push('', title('BGP neighbors (' + bn.counts.established + '/' + bn.counts.total + ' Established)', color));
  if (!brows.length) out.push('  none');
  else {
    var bcols = [{ head: 'ROUTER', key: 'router' }, { head: 'PEER', key: 'peer' },
      { head: 'REMOTE AS', key: 'remote_as', right: true }, { head: 'TYPE', key: 'type' },
      { head: 'STATE', key: 'state', style: bgpStyle }, { head: 'PFX RCVD', key: 'pfx', right: true }];
    if (hasAny(brows, 'vrf')) bcols.push({ head: 'VRF', key: 'vrf' });
    out = out.concat(renderTable(bcols, brows, color, '  '));
  }
  return out.join('\n') + '\n';
}

function whyTable(w, color) {
  var out = [title('Best path: ' + w.node + ' ' + w.prefix + (w.vrf ? ' (VRF ' + w.vrf + ')' : '') +
    ', ' + w.paths + ' path' + (w.paths === 1 ? '' : 's'), color)];
  var bests = w.best ? [w.best].concat(w.also_best || []) : [];
  bests.forEach(function (b, i) {
    out.push(textLine('  ' + (i ? 'also best: ' : 'best:      ') + 'via ' + cell(b.next_hop) + '  as-path ' + cell(b.as_path)));
  });
  if (!w.best) out.push('  best:      ' + paint('none', 'yellow', color));
  if (w.reason) {
    out.push(textLine('  reason:    ' + w.reason));
    if (w.reason_source) out.push(textLine('  source:    ' + w.reason_source));
  }
  if (w.note) out.push(textLine('  note:      ' + w.note));
  (w.not_read || []).forEach(function (x) { out.push(textLine('  ' + paint('not read:', 'yellow', color) + '  ' + x.router + ' ' + x.part + ' - ' + x.note)); });   /* nx_unread_parts */
  out.push('', title('Candidates', color));
  var rows = w.candidates.map(function (c) {
    return { mark: c.best ? '*' : ' ', next_hop: c.next_hop, as_path: c.as_path, lp: c.local_pref, weight: c.weight,
      med: c.metric, origin: c.origin, status: c.status, vrf: c.vrf };
  });
  var cols = [{ head: 'B', key: 'mark', style: function (v) { return v === '*' ? 'green' : null; } },
    { head: 'NEXT HOP', key: 'next_hop' }, { head: 'AS PATH', key: 'as_path' },
    { head: 'LOCPRF', key: 'lp', right: true }, { head: 'WEIGHT', key: 'weight', right: true },
    { head: 'MED', key: 'med', right: true }, { head: 'ORIGIN', key: 'origin' }];
  if (hasAny(rows, 'status')) cols.push({ head: 'STATUS', key: 'status' });
  out = out.concat(renderTable(cols, rows, color, '  '));
  return out.join('\n') + '\n';
}

// ---- CLI ------------------------------------------------------------------------------------
// ---- diff ------------------------------------------------------------------------------------
// nx_mgmt_subnet_len_review: a plain /\d{1,2}$/ for the prefix length accepts up to 99, not just
// 0-32; a length above 32 then reaches xray-diff.js's inNet()/netLen(), where "32 - len" goes negative and
// the << shift wraps instead of refusing cleanly.
function validMgmtSubnet(s) { var m = /^\d{1,3}(\.\d{1,3}){3}\/(\d{1,2})$/.exec(String(s)); return !!m && +m[2] <= 32; }
// What changed between a baseline the user kept and the state now (xray-diff.js: the same answer as the MCP tool
// state_diff and the page). The changes come first; when nothing changed, `none: true` and a note say so.
function diff(before, after, node, mgmtSubnet) {
  if (node && !before[node] && !after[node]) throw new QueryError('unknown node: ' + node + ' (in neither state)');
  // the lab's management network when it is not containerlab's default (netlab: 192.168.121.0/24), as the collector's --mgmt-subnet
  if (mgmtSubnet != null && !validMgmtSubnet(mgmtSubnet)) throw new QueryError('the management subnet must be an IPv4 subnet like 192.168.121.0/24: ' + mgmtSubnet);
  var d = require('../xray-diff.js').diffStates(before, after, { node: node, mgmtSubnet: mgmtSubnet || undefined });
  var out = { changes: d.changes, none: d.none, counts: d.counts, unchanged: d.unchanged };
  if (d.none) out.note = 'no change from the baseline' + (node ? ' on ' + node : '');
  return out;
}
function diffTable(res, color) {
  var out = [title('Changed from the baseline (' + res.counts.changes + ')', color)];
  if (res.none) out.push('  (none) - no change from the baseline');
  else out = out.concat(renderTable([{ head: 'ROUTER', key: 'node' }, { head: 'WHAT', key: 'kind' }, { head: 'ITEM', key: 'item' },
    { head: 'BASELINE', key: 'before' }, { head: 'NOW', key: 'after' }, { head: 'FROM', key: 'from' }],
    res.changes.map(function (c) {
      return { node: c.node, kind: c.kind.replace(/_/g, ' '), item: c.item, before: c.before == null ? '-' : String(c.before),
        after: c.after == null ? '-' : String(c.after), from: (c.originated_by || []).join(',') || (c.reason || '') };
    }), color, '  '));
  if (res.unchanged.length) out.push('', textLine('unchanged: ' + res.unchanged.join(', ')));
  out.push('', textLine('FROM = where the prefix is directly connected, or the reason given for a best path'));
  return out.join('\n') + '\n';
}

// ---- check (SolvedKit) ----------------------------------------------------------------------
// The page's Solved rules (solved-check.js) on saved states, without the page: run = one state, verify = the
// broken and the solved lab of the same problem. <problem.json> may be the file or the folder that has it.
function loadProblem(input, opts) {
  var chk = opts && typeof opts.check === 'function' ? opts.check : null;   /* nx_state_guard: the same hook as loadStates */
  if (!input) throw new QueryError('missing problem.json');
  var p = input, stat;
  try { stat = fs.statSync(p); } catch (e) { throw new QueryError('not found: ' + input); }
  if (stat.isDirectory()) { p = path.join(p, 'problem.json'); try { stat = fs.statSync(p); } catch (e) { throw new QueryError('no problem.json in ' + input); } }
  if (!stat.isFile()) throw new QueryError('not a regular file: ' + p);
  if (chk) chk(p);   // the problem.json inside a folder is checked too (a link in it cannot lead outside)
  var obj;
  var text = readCapped(p);   /* nx_state_size_cap: the same 64 MB limit as a state file */
  try { obj = JSON.parse(text.replace(/^\uFEFF/, '')); } catch (e) {
    /* nx_check_arg_order: a state file where the problem.json goes = the two arguments swapped */
    if (/^\s*window\./.test(text)) throw new QueryError(input + ' is a state file (xray-states.js), not a problem.json - the problem.json comes first: check run <problem.json> <state>');
    throw new QueryError('problem.json is not valid JSON: ' + e.message);
  }
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) throw new QueryError('problem.json is not a JSON object');
  return obj;
}
function check(argv, opts) {
  var kit = require('../solvedkit.js'), sub = argv[1];
  if (sub === 'run') { if (argv.length !== 4) throw new QueryError(USAGE); return kit.run(loadProblem(argv[2]), loadStates(argv[3])); }
  if (sub === 'to-procedure') {   /* nx_to_procedure */
    if (argv.length !== 3) throw new QueryError(USAGE);
    var po = opts || {};
    if (po.vendor != null && po.vendor !== 'frr' && po.vendor !== 'ios') throw new QueryError('--vendor must be frr or ios');
    if (po.lang != null && po.lang !== 'en' && po.lang !== 'ja') throw new QueryError('--lang must be en or ja');
    return kit.toProcedure(loadProblem(argv[2]), { vendor: po.vendor, lang: po.lang });
  }
  if (sub === 'verify') { if (argv.length !== 5) throw new QueryError(USAGE); return kit.verify(loadProblem(argv[2]), loadStates(argv[3]), loadStates(argv[4])); }
  if (sub === 'suggest' || sub === 'init') {
    if (argv.length !== 4) throw new QueryError(USAGE);
    var o = opts || {}, so = { mgmtSubnet: o.mgmtSubnet || undefined };
    if (o.mgmtSubnet != null && !validMgmtSubnet(o.mgmtSubnet)) throw new QueryError('the management subnet must be an IPv4 subnet like 192.168.121.0/24: ' + o.mgmtSubnet);
    if (o.focus != null || o.prefix != null) so.focus = { node: o.focus || undefined, prefix: o.prefix || undefined };
    if (o.max != null) { if (!/^[1-9]\d?$/.test(String(o.max))) throw new QueryError('--max must be a number from 1 to 99'); so.max = +o.max; }
    if (o.for != null) { if (o.for !== 'change') throw new QueryError('--for takes change (check suggest / init for a change rehearsal)'); so.forChange = true; }
    var b = loadStates(argv[2]), a = loadStates(argv[3]);
    if (so.focus && so.focus.node && !a[so.focus.node]) throw new QueryError('unknown node: ' + so.focus.node + ' (not in the solved state)');
    if (sub === 'suggest') return kit.suggest(b, a, so);
    var res = kit.init(b, a, so);
    if (o.out && res.status === 'ok') {
      if (fs.existsSync(o.out)) throw new QueryError('not written: ' + o.out + ' already exists (SolvedKit does not overwrite a problem.json)');
      var outDir = path.dirname(path.resolve(o.out));   /* nx_init_out_dir: a folder that is not there yet is made (the lab folder of a new problem) */
      if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
      fs.writeFileSync(o.out, JSON.stringify(res.problem, null, 2) + '\n');
      res.written = o.out;
    }
    return res;
  }
  throw new QueryError(sub ? 'unknown check command: ' + sub + ' (run, verify, suggest, init, to-procedure)' : USAGE);
}
// the exit code a script reads: 0 solved / ok, 1 not, 2 cannot judge
function checkExit(res) {
  return res.status === 'solved' || res.status === 'ok' ? 0 : res.status === 'not_solved' || res.status === 'not_ok' || res.status === 'none' ? 1 : 2;
}
function condText(c) {
  if (!Array.isArray(c)) return JSON.stringify(c);
  return c[0] + ' ' + c[1] + ' ' + c[2] + (c[3] === undefined ? '' : ' ' + JSON.stringify(c[3]));
}
function mark(v) { return v === true ? 'yes' : v === false ? 'no' : '?'; }
function checkTable(argv, res, color) {
  var out = [];
  if (argv[1] === 'to-procedure') return res.markdown || (title('To procedure: ' + res.status.replace('_', ' '), color) + '\n' + textLine('  ' + res.reason) + '\n');
  if (argv[1] === 'suggest' || argv[1] === 'init') {
    var sg = argv[1] === 'init' ? res.suggest : res;
    out.push(title((argv[1] === 'init' ? 'problem.json draft: ' : 'Suggested check: ') + (res.status === 'ok' ? 'ok (fails on broken, holds on solved)' : 'none'), color));
    if (res.reason) out.push(textLine('  ' + res.reason));
    (sg.warnings || []).forEach(function (w) { out.push(textLine('  warning: ' + w)); });
    if (sg.candidates.length) out = out.concat(renderTable([{ head: 'USE', key: 'use' }, { head: 'KIND', key: 'kind' }, { head: 'TELLS APART', key: 't' }, { head: 'CONDITION', key: 'cond' }],
      sg.candidates.map(function (c) { return { use: c.in_check ? '*' : '', kind: c.kind, t: c.tells ? 'yes' : 'no', cond: condText(c.cond) + (c.binds_method ? ' (names how)' : '') }; }), color, '  '));
    if (sg.skipped.length) {
      out.push('', textLine('not used: ' + sg.skipped.length + (sg.skipped.length === 1 ? ' change' : ' changes') + ' of the fix (--format json: "skipped")'));
      if (sg.skipped.every(function (k) { return k.why === sg.skipped[0].why; }) && sg.skipped[0].why) out.push(textLine('  why: ' + sg.skipped[0].why));
    }
    if (argv[1] === 'init' && res.status === 'ok') out.push('', textLine(res.written ? 'written: ' + res.written : 'use --out <problem.json> to write it, or --format json'), textLine('still to fill in by hand: ' + res.todo.join('; ')));
    out.push('', textLine('* = in the proposed check; TELLS APART yes = fails on broken, holds on solved (no = holds on both)'));
    return out.join('\n') + '\n';
  }
  if (argv[1] === 'run') {
    out.push(title('Solved: ' + res.status.replace('_', ' '), color));
    if (res.reason) out.push(textLine('  ' + res.reason));
    if (res.results.length) out = out.concat(renderTable([{ head: 'HOLDS', key: 'ok' }, { head: 'CONDITION', key: 'cond' }],
      res.results.map(function (r) { return { ok: mark(r.ok), cond: condText(r.cond) + (r.unread ? ' (' + r.unread + ')' : '') }; }), color, '  '));
  } else {
    out.push(title('Check: ' + res.status.replace('_', ' ') + ' (broken: ' + res.broken.status.replace('_', ' ') + ', solved: ' + res.solved.status.replace('_', ' ') + ')', color));
    res.problems.forEach(function (p) { out.push(textLine('  ' + p)); });
    if (res.conditions.length) out = out.concat(renderTable([{ head: 'BROKEN', key: 'b' }, { head: 'SOLVED', key: 's' }, { head: 'VERDICT', key: 'v' }, { head: 'CONDITION', key: 'cond' }],
      res.conditions.map(function (c) { return { b: mark(c.broken), s: mark(c.solved), v: c.verdict, cond: condText(c.cond) }; }), color, '  '));
    out.push('', textLine('tells = fails on broken, holds on solved; both = holds on both; wrong = fails on solved'), textLine('both is fine next to a tells (a backup line); wrong = the fixed lab would never be marked solved'));
  }
  return out.join('\n') + '\n';
}

var USAGE = 'usage: xray-query.js state <state.json|dir> | why <state.json|dir> <node> <prefix> [vrf] | ospf-if <state.json|dir> [node]' +
  ' | diff <before> <after> [node] [--mgmt-subnet <cidr>] | check run <problem.json> <input> | check verify <problem.json> <broken> <solved>' +
  ' | check suggest <broken> <solved> [--focus <node>] [--prefix <p>] [--max <n>] | check init <broken> <solved> [--out <file>]' +
  ' | check to-procedure <problem.json> [--vendor frr|ios] [--lang en|ja]' +
  ' [--format json|table] [--color]';

// pull --format / --color out of argv; the rest are the positional arguments
function parseOptions(argv) {
  var o = { format: 'json', color: false, args: [] };
  for (var i = 0; i < argv.length; i++) {
    var a = argv[i], m = /^--format(?:=(.*))?$/.exec(a);
    if (m) {
      var v = m[1] != null ? m[1] : argv[++i];
      if (v !== 'json' && v !== 'table') throw new QueryError('--format must be json or table');
      o.format = v;
    } else if (a === '--color') o.color = true;
    else if ((m = /^--mgmt-subnet(?:=(.*))?$/.exec(a))) o.mgmtSubnet = m[1] != null ? m[1] : (argv[++i] || '');
    else if ((m = /^--(focus|prefix|max|out|for|vendor|lang)(?:=(.*))?$/.exec(a))) o[m[1]] = m[2] != null ? m[2] : (argv[++i] || '');
    else o.args.push(a);
  }
  return o;
}

function run(argv, o) {
  var cmd = argv[0], mg = o && o.mgmtSubnet != null ? o.mgmtSubnet : null;
  var sgi = cmd === 'check' && (argv[1] === 'suggest' || argv[1] === 'init');
  if (mg != null && cmd !== 'diff' && !sgi) throw new QueryError('--mgmt-subnet is for diff only (and check suggest / init)');
  if (o && (o.focus != null || o.prefix != null || o.max != null || o.for != null) && !sgi) throw new QueryError('--focus / --prefix / --max / --for are for check suggest / init only');
  if (o && o.out != null && !(cmd === 'check' && argv[1] === 'init')) throw new QueryError('--out is for check init only');
  if (o && (o.vendor != null || o.lang != null) && !(cmd === 'check' && argv[1] === 'to-procedure')) throw new QueryError('--vendor / --lang are for check to-procedure only');
  if (cmd === 'state') { if (argv.length !== 2) throw new QueryError(USAGE); return summarize(loadStates(argv[1])); }
  if (cmd === 'why') { if (argv.length < 4 || argv.length > 5) throw new QueryError(USAGE); return whyNR(loadStates(argv[1]), argv[2], argv[3], argv[4]); }
  if (cmd === 'diff') { if (argv.length < 3 || argv.length > 4) throw new QueryError(USAGE); return diff(loadStates(argv[1]), loadStates(argv[2]), argv[3], mg); }
  if (cmd === 'check') return check(argv, o);
  if (cmd === 'ospf-if') { if (argv.length < 2 || argv.length > 3) throw new QueryError(USAGE); return ospfInterfacesNR(loadStates(argv[1]), argv[2]); }
  throw new QueryError(cmd ? 'unknown command: ' + cmd + ' (' + USAGE + ')' : USAGE);
}

// the text for --format table (same checks and errors as run())
function runTable(argv, color, o) {
  var res = run(argv, o);
  runTable.last = res;   /* nx_table_once: the exit code reads this result; running again would write check init's --out twice */
  if (argv[0] === 'diff') return diffTable(res, color);
  if (argv[0] === 'check') return checkTable(argv, res, color);
  return argv[0] === 'state' ? stateTable(loadStates(argv[1]), color) : argv[0] === 'ospf-if' ? ospfIfTable(res, color) : whyTable(res, color);
}

if (require.main === module) {
  var res, code = 0, opts = null, _cli = process.argv.slice(2);
  if (_cli.indexOf('-h') >= 0 || _cli.indexOf('--help') >= 0) {
    console.log(USAGE + '\n' +
      '  state <path>                        nodes, links, OSPF adjacencies, BGP sessions, counts\n' +
      '  why <path> <node> <prefix> [vrf]    BGP best path and the reason stored with it\n' +
      '  ospf-if <path> [node]               OSPF interface values, both ends of each link, what must match but does not\n' +
      '  diff <before> <after> [node]        what changed from a state you kept (the baseline) to now, heaviest first\n' +
      '  check run <problem.json> <path>     SolvedKit: is the lab solved now (exit 0 solved, 1 not, 2 cannot judge)\n' +
      '  check verify <problem.json> <broken> <solved>  does the check fail on broken and hold on solved (exit 0 / 1 / 2)\n' +
      '  check suggest <broken> <solved>     candidate conditions from what the fix changed, verified on both (exit 0, 1 none)\n' +
      '  check init <broken> <solved>        a problem.json draft with that check (--out <file>: write it; never overwrites)\n' +
      '  --focus <node> --prefix <p> --max <n>  check suggest / init: the router and destination to start from, how many conditions (3)\n' +
      '  --for change                       check suggest / init for a change rehearsal: every changed path, there and back, and the adjacencies that must stay up\n' +
      '  check to-procedure <problem.json>  the check as show commands to type and what each must show (Markdown with --format table)\n' +
      '  --vendor frr|ios --lang en|ja      check to-procedure: the routers\' commands (frr) and the language (en)\n' +
      '  --mgmt-subnet <cidr>  diff: the lab\'s management network, left out (default 172.20.20.0/24; netlab: 192.168.121.0/24)\n' +
      '  <path>: a state_<node>.json, a directory of them, an xray-states.js, or a directory of saved FRR / Genie captures\n' +
      '  --format json|table  default: json\n' +
      '  --color              colors in table output (only on a terminal)\n' +
      '  -h, --help           show this help');
    process.exit(0);
  }
  for (var _i = 0; _i < _cli.length; _i++) {
    if (['--format', '--mgmt-subnet', '--focus', '--prefix', '--max', '--out', '--for', '--vendor', '--lang'].indexOf(_cli[_i]) >= 0) _i++;
    else if (_cli[_i] !== '--color' && !/^--(format|mgmt-subnet|focus|prefix|max|out|for|vendor|lang)=/.test(_cli[_i]) && _cli[_i].charAt(0) === '-' && _cli[_i].length > 1) {
      console.error('xray-query.js: unknown option: ' + _cli[_i] + "\nTry 'node scripts/xray-query.js --help'.");
      process.exit(2);
    }
  }
  try {
    opts = parseOptions(process.argv.slice(2));
    if (opts.format === 'table') res = runTable(opts.args, opts.color && !!process.stdout.isTTY, opts);
    else res = run(opts.args, opts);
  } catch (e) {
    res = { error: (e && e.message) || String(e) }; code = 2;
  }
  if (!code && opts && opts.args[0] === 'check') code = checkExit(opts.format === 'table' ? runTable.last : res);
  if (typeof res === 'string') process.stdout.write(res);
  else if (code && opts && opts.format === 'table') process.stderr.write('error: ' + plain(res.error) + '\n');
  else process.stdout.write(JSON.stringify(res, null, 2) + '\n');
  process.exitCode = code;
}

/* nx_unread_parts: the per-router answers say which part they could not read (not_read), and a one-line summary starts with it,
   so a reader (or an AI) does not take "no route / no neighbor" from a part that was never read */
function notReadCall(fn, parts, all, args) {   // function declarations: the CLI (require.main above) calls them before this line runs
  var r = fn.apply(null, args), states = args[0], node = args[1];
  var names = all || node == null ? Object.keys(states).sort() : (states[node] ? [node] : []);
  var nr = notRead(states, names, parts);
  if (nr.length && r && typeof r === 'object' && !Array.isArray(r)) {
    withNotRead(r, nr);
    if (typeof r.summary === 'string') r.summary = 'Not read: ' + nr.map(function (x) { return x.router + ' ' + x.part; }).join(', ') + ' (the answer below may miss them). ' + r.summary;
  }
  return r;
}
function whyNR() { return notReadCall(why, ['bgp_routes', 'bgp_neighbors'], false, arguments); }
function whyPathNR() { return notReadCall(whyPath, ['routes', 'bgp_routes', 'bgp_neighbors', 'ospf_neighbors'], true, arguments); }
function routeLookupNR() { return notReadCall(routeLookup, ['routes', 'bgp_routes'], false, arguments); }
function ospfNeighborsNR() { return notReadCall(ospfNeighbors, ['ospf_neighbors', 'interfaces'], false, arguments); }
function ospfInterfacesNR() { return notReadCall(ospfInterfaces, ['ospf_neighbors', 'interfaces'], false, arguments); }
function bgpNeighborsNR() { return notReadCall(bgpNeighbors, ['bgp_neighbors'], false, arguments); }
module.exports = { diff: diff, loadStates: loadStates, loadProblem: loadProblem, summarize: summarize, why: whyNR, run: run,
  listRouters: listRouters, ospfNeighbors: ospfNeighborsNR, ospfInterfaces: ospfInterfacesNR, ospfIfTable: ospfIfTable, bgpNeighbors: bgpNeighborsNR, routeLookup: routeLookupNR, whyPath: whyPathNR, notRead: notRead,
  parseOptions: parseOptions, runTable: runTable, stateTable: stateTable, whyTable: whyTable };
