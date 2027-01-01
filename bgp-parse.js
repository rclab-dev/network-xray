// bgp-parse.js — throwaway prototype, BGP sibling of frr-parse.js.
// Parse FRR `show bgp summary` + `show ip bgp` TEXT (what you copy from the CLI) and reconstruct
// a config + state for xray-core.js. Scope: small eBGP from one router's perspective — self + its
// BGP neighbors, and the prefixes it has learned. The engine renders BGP as a binary
// (Established or not) + the route it installs + the session tunnel (see bgp-data.js), so that is
// what we target. iBGP / route-reflectors / large tables / multipath are out of scope here.

(function () {
  'use strict';

  // ---- parsers ----------------------------------------------------------------

  // `show bgp summary` -> { localAs, routerId, neighbors:[{ip, remoteAs, established, pfxRcvd, state, up}] }
  // nx_bgp_unnumbered_paste: an unnumbered neighbor (`neighbor eth1 interface`) has no IP in this column —
  // FRR prints the resolved peer name + the LOCAL interface instead, e.g. "spine1(eth1)". Both the peer's
  // name and our own interface are read directly off the paste (not guessed); only the peer's address stays
  // unknown (there isn't one).
  function parseSummary(text) {
    // Column-count-independent tokenize + Up/Down detection, PLUS terminal line-wrap join: a real FRR
    // neighbor row can wrap across 2 physical lines (V/AS on line 1, Up/Down/State on line 2). If a
    // start row (IP + V + AS) has no Up/Down token yet, fold in the following line(s) until it does,
    // stopping at the next neighbor. Robust to column shifts / prompt / never / Active. (tested)
    var raw = (text || '').split(/\r?\n/);
    var out = { localAs: null, routerId: null, neighbors: [], vrfNames: [] };
    var mAs = (text || '').match(/local AS(?: number)?\s+(\d+)/i); if (mAs) out.localAs = mAs[1];
    var mRid = (text || '').match(/(?:router identifier|local router ID is)\s+([0-9.]+)/i); if (mRid) out.routerId = mRid[1];
    // nx_bgp_multi_vrf_paste: `show bgp vrf all summary` repeats this same header line once per VRF
    // instance ("... VRF default vrf-id 0", then "... VRF CUSTOMER-RED vrf-id 2", ...) — this parser has
    // no VRF tracking (which neighbor is in which VRF isn't recorded), so it can't tell them apart; it
    // only counts how many DISTINCT VRF names appear, so build() can tell a single-VRF paste (unchanged)
    // from a multi-VRF one (same name in 2 VRFs must not merge into 1 box — see build()).
    var mVrf, vrfRe = /VRF\s+(\S+)\s+vrf-id/g, seenVrf = Object.create(null);
    while ((mVrf = vrfRe.exec(text || ''))) { if (!seenVrf[mVrf[1]]) { seenVrf[mVrf[1]] = true; out.vrfNames.push(mVrf[1]); } }
    var ipRe = /^\d{1,3}(?:\.\d{1,3}){3}$/;
    // "name(X)" — FRR's `bgp default show-hostname` prefixes a resolved neighbor with its name; X is
    // either our local interface (unnumbered, e.g. "spine1(eth1)") or the neighbor's own IP (numbered,
    // name just ALSO shown, e.g. "edge2(10.0.0.2)" — not unnumbered, read the IP as the real address).
    var hostParenRe = /^([A-Za-z0-9_.-]+)\(([A-Za-z0-9_./-]+)\)$/;
    var timeRe = /^(?:\d+:\d{2}:\d{2}|(?:\d+[ywdhms]){1,3}|never)$/i;  // Up/Down as FRR prints it: hh:mm:ss / 1d02h03m / 02w3d04h / 01y02w3d / never
    function looksLikeNeighborToken(tok) { return ipRe.test(tok) || hostParenRe.test(tok); }
    var rows = [], section = null;
    for (var i = 0; i < raw.length; i++) {
      var sh = raw[i].length < 80 && /^\s*([A-Za-z0-9 -]{3,40}?) Summary:?\s*$/.exec(raw[i]); if (sh) { section = sh[1]; continue; }   // "IPv4 Unicast Summary:" / "IPv6 Unicast Summary:" (a long line is never a header)
      if (section && !/^IPv4 Unicast$/i.test(section)) continue;   // other address families list the same neighbors again
      var t = raw[i].trim().split(/\s+/).filter(Boolean);
      if (t.length >= 3 && looksLikeNeighborToken(t[0]) && /^\d+$/.test(t[1]) && /^\d+$/.test(t[2])) {
        var joined = t.slice(), guard = 0;                       // fold wrapped continuation line(s)
        while (!joined.some(function (x) { return timeRe.test(x); }) && i + 1 < raw.length && guard < 2) {
          var nx = raw[i + 1].trim().split(/\s+/).filter(Boolean);
          if (nx.length && looksLikeNeighborToken(nx[0]) && /^\d+$/.test(nx[1] || '')) break;   // next row is another neighbor → stop
          joined = joined.concat(nx); i++; guard++;
        }
        rows.push(joined);
      }
    }
    var seenIp = Object.create(null);
    rows.forEach(function (t) {
      if (seenIp[t[0]]) return; seenIp[t[0]] = true;
      var si = -1; for (var k = 3; k < t.length; k++) { if (timeRe.test(t[k])) { si = k + 1; break; } }
      // no Up/Down column found: the state is not known (the last field could be PfxSnt or Desc)
      var state = si >= 0 && si < t.length ? t[si] : 'unknown';
      var policy = state === '(Policy)';   // Established, but nothing accepted: no policy for this eBGP neighbor (ebgp-requires-policy)
      var established = /^\d+$/.test(state) || policy;
      var common = { remoteAs: t[2], established: established,
        pfxRcvd: /^\d+$/.test(state) ? parseInt(state, 10) : 0, state: established ? 'Established' : state, up: si >= 1 ? t[si - 1] : '' };
      var hp = hostParenRe.exec(t[0]);
      var nb;
      if (hp && ipRe.test(hp[2])) {
        // numbered, hostname shown: name(ip) — a real address, just with its resolved name alongside.
        nb = Object.assign({ ip: hp[2], peerDisplayName: hp[1] }, common);
      } else if (hp) {
        nb = Object.assign({ ip: '', peerName: hp[1], localIface: hp[2] }, common);   // unnumbered: name(iface)
      } else {
        nb = Object.assign({ ip: t[0] }, common);   // plain numbered, no hostname shown
      }
      if (policy) nb.note = '(Policy)';
      out.neighbors.push(nb);
    });
    return out;
  }

  // nx_bgp_unresolved_unnumbered: FRR has not yet resolved an unnumbered neighbor to a name (interface
  // up but the BGP open / hostname exchange has not completed) — the Neighbor column is a bare
  // interface, no name, no parens (e.g. "swp1 ... Active"). parseSummary correctly can't read this (there
  // is no name to draw), but it is a different, more specific situation than an unparseable paste — this
  // only looks for it so bgp-paste.html can say so, it changes nothing about what gets parsed.
  function looksUnresolvedUnnumbered(text) {
    var ifaceOnlyRe = /^[A-Za-z][\w./-]*\d[\w./-]*$/;   // "swp1" / "eth1" — shaped like an interface, not an IP or name(X)
    return (text || '').split(/\r?\n/).some(function (ln) {
      var t = ln.trim().split(/\s+/).filter(Boolean);
      return t.length >= 3 && ifaceOnlyRe.test(t[0]) && /^\d+$/.test(t[1]) && /^\d+$/.test(t[2]);
    });
  }

  // `show ip bgp` -> { localAs, routerId, routes:[{prefix, nexthop, best, aspath:[..], origin}] }
  function parseBgpTable(text) {
    // Header-driven column slicing (robust to right-aligned numeric cols / blank cells / flags) +
    // multipath continuation rows (`*` / blank Network → previous prefix) + attribute extraction
    // (Metric / LocPrf[blank = the table's "Default local pref N", 100 when the header is not pasted] / Weight). (tested)
    var lines = (text || '').split(/\r?\n/);
    var out = { localAs: null, routerId: null, defaultLocalPref: null, routes: [] };
    var mDef = (text || '').match(/Default local pref\s+(\d+)/i); if (mDef) out.defaultLocalPref = parseInt(mDef[1], 10);
    var defLp = out.defaultLocalPref != null ? out.defaultLocalPref : 100;
    var mAs = (text || '').match(/local AS\s+(\d+)/i); if (mAs) out.localAs = mAs[1];
    var mRid = (text || '').match(/local router ID is\s+([0-9.]+)/i); if (mRid) out.routerId = mRid[1];
    var cols = null;   // column start offsets from the header row
    for (var i = 0; i < lines.length; i++) { var h = lines[i];
      if (/\bNetwork\b/.test(h) && /Next\s*Hop/i.test(h) && /\bPath\b/.test(h)) {
        cols = { network: h.indexOf('Network'), nexthop: h.search(/Next\s*Hop/i),
          metric: h.indexOf('Metric'), locprf: h.indexOf('LocPrf'), weight: h.indexOf('Weight'), path: h.indexOf('Path') };
        break; } }
    var ipRe = /^\d{1,3}(?:\.\d{1,3}){3}$/, pfxRe = /^\d{1,3}(?:\.\d{1,3}){3}\/\d+$/, lastPrefix = null, pending = null;
    // nx_bgp_unnumbered_paste: an unnumbered route's Next Hop column is our own local interface name
    // (e.g. "eth1"), not an address — FRR has nothing else to print. A self-originated route (own
    // loopback) prints "0.0.0.0(name)". Both are read as-is; build() resolves the interface against the
    // peer list from parseSummary (same paste), it does not guess an address for either.
    var nhIfaceRe = /^[A-Za-z][\w./-]*\d[\w./-]*$/, nhSelfRe = /^0\.0\.0\.0\([^)]*\)$/;   // "eth1" (needs a digit — rules out footer words like "Displayed")
    var nhIpHostRe = /^(\d{1,3}(?:\.\d{1,3}){3})\([A-Za-z0-9_.-]+\)$/;   // `show-nexthop-hostname`: "10.0.0.2(edge2)" -> the IP is the real next hop
    function nhToken(tok) {   // the next-hop value to use for matching/display, or null if this is not one of the 5 shapes we know
      if (ipRe.test(tok) || nhSelfRe.test(tok) || nhIfaceRe.test(tok) || tok === '::') return tok;   // "::" - FRR 8's own aggregate (self-originated, no real next hop) prints this, not "0.0.0.0"
      var ih = nhIpHostRe.exec(tok); return ih ? ih[1] : null;
    }
    function num(s, d) { s = (s || '').trim(); return s === '' ? d : (isNaN(parseInt(s, 10)) ? d : parseInt(s, 10)); }
    function words(ln, from) { var o = [], m, re = /\S+/g; while ((m = re.exec(ln))) if (m.index >= from) o.push({ s: m.index, e: m.index + m[0].length, t: m[0] }); return o; }
    function near(a, b) { return Math.abs(a - b) <= 2; }   // a wrapped row's next line sits one column to the left
    lines.forEach(function (ln) {
      if (!cols) return;
      if (ln.indexOf('Network') >= 0 && /Next\s*Hop/i.test(ln)) return;   // skip header
      var flags = ln.slice(0, cols.network).trim();
      var w = words(ln, cols.network - 1);
      if (!w.length) return;
      if (w.length === 1 && pfxRe.test(w[0].t) && flags) { pending = { prefix: w[0].t, flags: flags }; return; }   // a long prefix: the rest is on the next line
      var prefix, k;
      if (pfxRe.test(w[0].t)) { prefix = w[0].t; k = 1; pending = null; }
      else if (nhToken(w[0].t) != null) { k = 0; if (pending) { prefix = pending.prefix; flags = pending.flags; pending = null; } else prefix = lastPrefix; }   // blank Network = the wrapped prefix, or another path of the previous prefix
      else { if (/^[0-9a-f:.]*:[0-9a-f:.]*\/\d+$/i.test(w[0].t)) lastPrefix = pending = null; return; }   // not a route row (preamble/footer); an IPv6 prefix (not parsed into a route here) must not leave lastPrefix pointing at the IPv4 row above it - its own wrapped next-hop line would otherwise be misread as another path of that IPv4 prefix
      var nhw = w[k];
      var nh = nhw && nhToken(nhw.t);
      if (!prefix || !nhw || nh == null) return;
      lastPrefix = prefix;
      var rest = w.slice(k + 1), metric = '', locprf = '', weight = '', pathFrom = 0;
      rest.forEach(function (x, j) {   // the numbers end under the end of their header word
        if (!/^\d+$/.test(x.t) || pathFrom) return;
        if (near(x.e, cols.metric + 6)) metric = x.t;
        else if (near(x.e, cols.locprf + 6)) locprf = x.t;
        else if (near(x.e, cols.weight + 6)) { weight = x.t; pathFrom = j + 1; }
      });
      var pathRaw = rest.slice(pathFrom).map(function (x) { return x.t; }).join(' ');
      var mo = pathRaw.match(/([ie?])\s*$/); var origin = mo ? mo[1] : '';
      var aspath = pathRaw.replace(/\s*[ie?]\s*$/, '').trim();
      var best = />/.test(flags);
      var rt = { prefix: prefix, nexthop: nh, best: best, ibgp: /i/.test(flags.replace('>', '')),
        metric: num(metric, 0), local_pref: num(locprf, defLp), weight: num(weight, 0),   // LocPrf blank = the router's default
        as_path: aspath, origin: origin, status: flags.replace(/\s+/g, '') || (best ? '*>' : '*') };
      if (locprf === '') rt.local_pref_default = true;   // not printed: the default the router compares with
      out.routes.push(rt);
    });
    return out;
  }

  // ---- helpers ----------------------------------------------------------------

  function net24(ip) { return ip.split('.').slice(0, 3).join('.') + '.0'; }
  function sameNet24(a, b) { return a && b && net24(a) === net24(b); }

  // ---- reconstruct config + state --------------------------------------------

  function build(summaryText, tableText, selfName) {
    selfName = selfName || 'r1';
    var sum = parseSummary(summaryText);
    var tbl = parseBgpTable(tableText);
    var localAs = sum.localAs || tbl.localAs || '';
    var routerId = sum.routerId || tbl.routerId || '';

    // peers: one per BGP neighbor ROW (a peer can repeat a name — see the node-dedup step below).
    // Placed to the LEFT of self (cylinder-to-left), so self is last.
    var peers = [], estimates = [];   // peers: { name, ip, remoteAs, established, pfxRcvd, state, iface, selfIp, subnet, unnumbered }
    var ifaceByPeer = Object.create(null);
    // nx_bgp_synth_iface_collision: a numbered peer's synthetic self-side interface name (eth0/eth1/…,
    // assigned below purely by its position in the paste) must not reuse a REAL interface name an
    // unnumbered peer read straight off the paste ("spine1(eth1)") — 2 peers would then collapse onto 1
    // interfaces[]/topo entry. Collected up front (order-independent) so it doesn't matter whether the
    // real name appears before or after the numbered peer in the paste.
    var reservedIfaces = Object.create(null);
    sum.neighbors.forEach(function (n) { if (n.peerName) reservedIfaces[n.localIface] = true; });
    // nx_bgp_self_name_collision: a resolved peer name that happens to equal selfName can't be used for
    // the node (two nodes with the same id confuse the renderer's per-id lookups) — fall back to the
    // synthetic label and say so, rather than silently drawing a wrong/duplicate box.
    function safeName(resolved, syntheticName) {
      if (resolved === selfName) { estimates.push('a neighbor named "' + resolved + '" is the same as this router\'s own name (' + selfName + ') — shown as ' + syntheticName + ' instead, to avoid two nodes with the same name'); return syntheticName; }
      return resolved;
    }
    sum.neighbors.forEach(function (n, i) {
      var synthetic = 'r' + (i + 2);
      // nx_bgp_unnumbered_paste: an unnumbered neighbor's name AND local interface are both IN the paste
      // ("spine1(eth1)") — used as-is, not invented like the plain-numbered case's synthetic r2/eth0
      // labels below. There is no address on this link, so no subnet/selfIp is built (none to guess) —
      // subnet stays '' (same as any other no-address case), and `unnumbered: true` is the one flag the
      // topology renderer looks at to show the literal word "(unnumbered)" on the link in place of its
      // internal id, matching the DeepDive interface line's own "(unnumbered)" wording.
      if (n.peerName) {
        var uname = safeName(n.peerName, synthetic);
        peers.push({ name: uname, ip: '', remoteAs: n.remoteAs, established: n.established,
          pfxRcvd: n.pfxRcvd, state: n.state, iface: n.localIface, selfIp: '', subnet: '', unnumbered: true });
        ifaceByPeer[uname] = n.localIface;
        estimates.push(uname + ' (' + n.localIface + '): unnumbered BGP — no IPv4 address on this link (not in the paste, not drawn)');
        return;
      }
      // nx_bgp_show_hostname: numbered, but FRR's `bgp default show-hostname` also gave us the real name
      // ("edge2(10.0.0.2)") — use it instead of the synthetic r2 label; the address itself is still real,
      // so the subnet/selfIp guess below still applies exactly as the plain-numbered case.
      var name = n.peerDisplayName ? safeName(n.peerDisplayName, synthetic) : synthetic;
      var iface = i === 0 ? 'eth0' : 'eth' + i;
      if (reservedIfaces[iface]) { var k = 0; while (reservedIfaces['eth' + k]) k++; iface = 'eth' + k; }
      reservedIfaces[iface] = true;   // claim it so a later numbered peer can't pick the same synthetic name either
      var subnet = net24(n.ip) + '/24';
      // self's address on this link: router-id if it sits on the same /24, else .254 of the peer net
      var selfIp = sameNet24(routerId, n.ip) ? routerId : (net24(n.ip).replace(/\.0$/, '.254'));
      if (selfIp === n.ip) selfIp = net24(n.ip).replace(/\.0$/, '.253');
      if (selfIp !== routerId) estimates.push(selfName + ' toward ' + name + ': address ' + selfIp + ' is a guess (the paste has no interface addresses)');
      peers.push({ name: name, ip: n.ip, remoteAs: n.remoteAs, established: n.established,
        pfxRcvd: n.pfxRcvd, state: n.state, iface: iface, selfIp: selfIp, subnet: subnet });
      ifaceByPeer[name] = iface;
    });

    // nx_bgp_multi_vrf_paste: this parser can't tell which VRF each peer is in (see parseSummary above),
    // so when 2+ VRFs are in the paste, the safest thing is to stop the per-name merge below from running
    // at all — a repeated name might be the SAME device (one VRF, several sessions — the case the merge
    // was built for) or 2 DIFFERENT devices that just happen to share a name across VRFs (VRF-lite etc.),
    // and silently merging the latter turns a live session into a misreported "NOT established". Renaming
    // every repeat here — before dedupedPeerNodes/peerNameCount/establishedByName are built below — makes
    // all of them key off a unique name per session, so a 2+ VRF paste behaves exactly like it did before
    // the per-name merge existed (every session its own box). A single-VRF paste (named or not) takes
    // vrfNames.length <= 1 and is completely unaffected. Full per-VRF grouping (which peer is in which
    // VRF) is out of scope — not attempted here. A renamed suffix is checked against every name already
    // IN the paste (not just a counter), so it can't collide with a real, distinctly-named peer that
    // happens to already use that exact suffixed name (e.g. a real "core1-2" alongside 2 "core1"s).
    if (sum.vrfNames.length >= 2) {
      var usedPeerNames = Object.create(null);
      peers.forEach(function (p) { usedPeerNames[p.name] = true; });
      var vrfSeenName = Object.create(null);
      peers.forEach(function (p) {
        vrfSeenName[p.name] = (vrfSeenName[p.name] || 0) + 1;
        if (vrfSeenName[p.name] <= 1) return;
        var k = vrfSeenName[p.name], cand = p.name + '-' + k;
        while (usedPeerNames[cand]) { k++; cand = p.name + '-' + k; }
        p.name = cand; usedPeerNames[cand] = true;
      });
      // Only a fact, not a claim about how it is shown here (a same-IP numbered neighbor repeated across
      // VRFs is still deduped away earlier, in parseSummary, before this code ever sees it as 2 peers —
      // this note does not say "shown as separate boxes" because that would be wrong for that case).
      estimates.push('this paste has ' + sum.vrfNames.length + ' VRFs (' + sum.vrfNames.join(', ') +
        ') and this view cannot separate them — paste one VRF at a time for an accurate picture');
    }

    // learned best routes whose next-hop is a known peer → these are what self installs via BGP.
    var bestByPeer = Object.create(null);   // peer.name -> first best route via it
    var peerByNh = Object.create(null);
    // nx_bgp_unnumbered_paste: an unnumbered route's next hop IS the local interface name (e.g. "eth1"),
    // the same string parseSummary read off "spine1(eth1)" — so this join needs no address, either.
    peers.forEach(function (p) { peerByNh[p.unnumbered ? p.iface : p.ip] = p.name; });
    tbl.routes.forEach(function (r) {
      if (!r.best) return;
      var pn = peerByNh[r.nexthop];
      if (pn && !bestByPeer[pn]) bestByPeer[pn] = r;
    });
    // representative learned route (for the Routing Engine panel / FORWARD arrow / cylinder)
    var primaryPeer = peers.filter(function (p) { return p.established; })[0] || peers[0] || null;
    var primaryRoute = primaryPeer ? bestByPeer[primaryPeer.name] : null;
    if (!primaryRoute) { // fall back to any best route
      for (var i = 0; i < peers.length; i++) { if (bestByPeer[peers[i].name]) { primaryRoute = bestByPeer[peers[i].name]; primaryPeer = peers[i]; break; } }
    }

    // nx_bgp_multi_session_same_peer: 2+ BGP sessions can land on the SAME real device (e.g. 2 unnumbered
    // links to one neighbor) — peers[] still has one row per SESSION, but it must become ONE node, not
    // one per row (a repeated name is one box with several links, never two boxes of the same name).
    var dedupedPeerNodes = [], seenNodeName = Object.create(null);
    peers.forEach(function (p) {
      if (seenNodeName[p.name]) return; seenNodeName[p.name] = true;
      dedupedPeerNodes.push({ id: p.name, role: 'AS ' + p.remoteAs, type: 'router' });
    });

    // ---- config ----
    // A self with EXACTLY 2 BGP peers, to 2 DIFFERENT devices, is a dual-link apex: emit the engine's
    // inverted_v contract so the Overview draws r1 at the apex with both peer sessions as spokes
    // (inverted-V), and the DeepDive shows both tunnels (#de-tunnel-left / -right). others[] order
    // decides left/right, so peers are placed iface-ascending (eth0 = left, eth1 = right). Single-peer /
    // 3+ peers / 2 sessions to 1 device keep the linear layout ([peers…, self]) unchanged — no
    // regression. (inverted_v spec)
    var isDual = peers.length === 2 && dedupedPeerNodes.length === 2;
    var peerL = isDual ? peers[0] : null, peerR = isDual ? peers[1] : null;   // iface-ascending: eth0=left, eth1=right
    var selfNode = { id: selfName, role: 'AS ' + localAs, type: 'router', target: true };
    var nodes = isDual
      ? [dedupedPeerNodes[0], selfNode, dedupedPeerNodes[1]]   // [peerL(eth0), self(apex/target), peerR(eth1)]
      : dedupedPeerNodes.concat([selfNode]);                   // single peer / other: observed router last (right)

    // a repeated node name gets 2+ links: suffix each one's network name with its local interface so the
    // renderer (which looks links up by member-pair) does not get 2 distinctly-drawn links with the same name.
    var peerNameCount = Object.create(null);
    peers.forEach(function (p) { peerNameCount[p.name] = (peerNameCount[p.name] || 0) + 1; });
    var networks = peers.map(function (p) {
      var suffix = peerNameCount[p.name] > 1 ? '-' + p.iface : '';
      var nw = { name: 'net-' + selfName + p.name + suffix, subnet: p.subnet,
        members: [{ node: p.name }, { node: selfName }] };
      if (p.unnumbered) nw.unnumbered = true;   // only the unnumbered case carries this flag - a numbered network looks exactly as it always has
      return nw;
    });

    var config = {
      success: true, id: 'bgp-paste', topology_type: 'linear', layout: isDual ? 'inverted_v' : '',
      nodes: nodes, networks: networks,
      xray: { protocol: 'bgp', pattern: isDual ? 'bgp_multi' : 'bgp_linear', ping_mode: isDual ? 'from-r1' : 'cylinder-to-left',
        holo_fields: [
          { label: 'BGP Session', field: 'is_established', ok: 'Established', fallback: 'bgp_state' },
          { label: 'Prefixes received', field: 'pfx_rcvd', ok: '', err: '0' }
        ] }
    };

    // ---- state ----
    var anyEst = peers.some(function (p) { return p.established; });
    var totalPfx = peers.reduce(function (a, p) { return a + (p.pfxRcvd || 0); }, 0);
    var stIfaces = Object.create(null);
    // nx_bgp_unnumbered_paste: no selfIp to show for an unnumbered link — `ip: ""` + `unnumbered: true`
    // is the same shape the collector already uses for a borrowed-loopback IF (DATA-CONTRACT.md).
    peers.forEach(function (p) { stIfaces[p.iface] = p.unnumbered ? { up: true, ip: '', unnumbered: true } : { up: true, ip: p.selfIp + '/24' }; });

    var state = {
      success: true, scenario: 'bgp-paste',
      target_node: selfName, peer_node: primaryPeer ? primaryPeer.name : '', peer_id: primaryPeer ? primaryPeer.ip : '',
      interfaces: stIfaces,
      wan_iface: primaryPeer ? primaryPeer.iface : 'eth0',
      lan_iface: primaryPeer ? primaryPeer.iface : 'eth0',
      bgp_configured: !(sum.neighbors.length === 0 && /^%/m.test(summaryText || '')),   // "% BGP instance not found" = no BGP here
      is_established: anyEst,
      bgp_state: anyEst ? 'Established' : (primaryPeer ? primaryPeer.state : null),   // no summary pasted = not known (a table alone does not show the session)
      pfx_rcvd: totalPfx,
      // OSPF-family fields off (BGP has no hello/LSDB)
      neighbor_state: 'None', has_full: false, ospf_configured: false, ospf_active_on_interface: false,
      iface_hellos: {}, peer_hellos: {}, peer_sending_hello: false,
      route_resolution: primaryRoute
        ? { target: primaryRoute.prefix.split('/')[0], resolved: true, protocol: 'bgp',
            out_iface: primaryPeer.iface, next_hop: primaryRoute.nexthop, matched_prefix: primaryRoute.prefix }
        : { target: '', resolved: false, protocol: '', out_iface: '', next_hop: '', matched_prefix: '' },
      ping_ok: false, cleared: false, is_passive: false
    };
    // per-peer established flags (engine reads `<peerNode>_established`). 2+ sessions sharing one node
    // name collapse to a single per-node flag (the engine has no per-link established state — checked:
    // the Overview's generic multi-link renderer keys its one up/down lookup off wan_iface/lan_iface,
    // singular, so a 2nd+ link to the same box can't get its own colour there). "down" wins over "up" —
    // one failed session must not hide behind a healthy one — and which session is down is named in a note.
    var establishedByName = Object.create(null);
    peers.forEach(function (p) {
      establishedByName[p.name] = (p.name in establishedByName ? establishedByName[p.name] : true) && p.established;
    });
    Object.keys(establishedByName).forEach(function (nm) { state[nm + '_established'] = establishedByName[nm]; });
    Object.keys(peerNameCount).forEach(function (nm) {
      if (peerNameCount[nm] <= 1) return;
      var sessions = peers.filter(function (p) { return p.name === nm; });
      if (establishedByName[nm]) {
        estimates.push(nm + ': ' + sessions.length + ' BGP sessions to this device shown as one box — all established, its established/iface fields reflect any one of them');
      } else {
        var detail = sessions.map(function (p) { return p.iface + ': ' + (p.established ? 'Established' : p.state); }).join(', ');
        estimates.push(nm + ': ' + sessions.length + ' BGP sessions to this device shown as one box — shown as NOT established because at least one session is down (' + detail + ')');
      }
    });
    // dual-link apex (2 peers): the inverted-V DeepDive reads per-peer iface for the left/right tunnels
    // and best_path_via for the FORWARD arrow direction (tunnel colour comes from per-peer _established).
    if (isDual) {
      state[peerL.name + '_iface'] = peerL.iface;
      state[peerR.name + '_iface'] = peerR.iface;
      state.best_path_via = primaryRoute && primaryPeer ? primaryPeer.name : '';   // only a best route via a peer points the arrow (not a guess)
    }

    // ---- topology snapshot (Seam A) ----
    var subnets = Object.create(null);
    networks.forEach(function (nw) { subnets[nw.name] = nw.subnet; });
    var topo = { success: true, subnets: subnets, nodes: Object.create(null) };
    topo.nodes[selfName] = peers.map(function (p) {
      return p.unnumbered ? { name: p.iface, ip: '', unnumbered: true, state: 'UP' } : { name: p.iface, ip: p.selfIp, prefix: 24, state: 'UP' };
    });
    // one peer-side interface list PER NODE (not per session): 2 sessions to the same device get 2
    // entries in the SAME array (eth0, eth1, …), not 2 separate arrays where the later one erases the
    // earlier one. The stub-network guess (below) is likewise added once per node, not once per session.
    var peerIfs = Object.create(null), stubAdded = Object.create(null);
    peers.forEach(function (p) {
      var arr = peerIfs[p.name] || (peerIfs[p.name] = []);
      arr.push(p.unnumbered ? { name: 'eth' + arr.length, ip: '', unnumbered: true, state: 'UP' } : { name: 'eth' + arr.length, ip: p.ip, prefix: 24, state: 'UP' });
      // if this peer advertises the representative prefix, show it as a stub network on the peer
      if (bestByPeer[p.name] && !stubAdded[p.name]) {
        stubAdded[p.name] = true;
        var pfx = bestByPeer[p.name].prefix;
        arr.push({ name: 'eth' + arr.length, ip: pfx.split('/')[0].replace(/\.0$/, '.1'), prefix: parseInt(pfx.split('/')[1], 10) || 24, state: 'UP' });
        estimates.push(p.name + ': the network ' + pfx + ' is drawn on it with address .1 (a guess)');
      }
    });
    Object.keys(peerIfs).forEach(function (name) { topo.nodes[name] = peerIfs[name]; });

    // numbered peers' own interface name (self side, eth0/eth1/…) + the /24 link length are labels (not
    // from the paste). An unnumbered peer's own interface IS from the paste ("spine1(eth1)") — already
    // noted above, per peer. Either way, each NEIGHBOR's interface name (peer side, drawn above) is
    // always invented — the paste never says how the far end names its own ports.
    var numberedPeers = peers.filter(function (p) { return !p.unnumbered; });
    if (numberedPeers.length) estimates.push('interface names (' + numberedPeers.map(function (p) { return p.iface; }).join(', ') + ') and the /24 link lengths are labels, not from the paste');
    if (peers.length) estimates.push('each neighbor\'s own interface name(s) (eth0, eth1, …, on its side of the link) are labels, not from the paste');

    // nx_bgp_row_layout_note (v1.9.7): 3+ distinct neighbors are drawn in a single row (e.g. r2 - r3 -
    // r4 - r1), never a star around self - every link is really self-to-one-neighbor, so a reader can
    // otherwise misread it as neighbor-to-neighbor links too (isDual's 2-peer inverted-V, above, is the
    // only other layout and never reaches here: it requires exactly 2). Drawing fix is out of scope for
    // now; name the shape and any neighbor that is not established (a down one drawn in the row, with no
    // colour difference from the others, reads as if it were live).
    if (dedupedPeerNodes.length >= 3) {
      var rowNote = '3 or more neighbors are drawn in a row. Each one connects to ' + selfName + ', not to the box next to it.';
      var rowDownNames = dedupedPeerNodes.filter(function (node) { return establishedByName[node.id] === false; }).map(function (node) { return node.id; });
      if (rowDownNames.length) rowNote += ' Not established: ' + rowDownNames.join(', ') + '.';
      estimates.push(rowNote);
    }

    // trace (Seam B) suppressed — this is a session/route view, not a ping path
    var trace = { success: true, reached: false, hops: [] };

    // BGP table rows (Seam C) — ALL candidate routes + decision attributes (shown inside the cylinder).
    // Same-prefix ≥2 candidates → _bgpBuildView groups them → the Best-Path Decision fires. The other
    // build() consumers (bestByPeer / topology) filter r.best separately, so they are unaffected.
    var bgpRows = tbl.routes.map(function (r) {
      return { prefix: r.prefix, nexthop: r.nexthop, status: r.status || (r.best ? '*>' : '*'),
        local_pref: r.local_pref, weight: r.weight, metric: r.metric, as_path: r.as_path, origin: r.origin, best: r.best };
    });

    // nx_paste_bgp_routes (v1.4.2): the same routes in the state, in the collector's bgp_routes shape. The DeepDive's
    // BGP Table reads them there; without them it said "No routes received (BGP session is up)" next to the 2 it had.
    state.bgp_routes = tbl.routes.map(function (r) {
      var p = String(r.prefix || '').split('/');
      return { prefix: p[0], prefixlen: p[1] != null ? parseInt(p[1], 10) : undefined, next_hop: r.nexthop, as_path: r.as_path,
        best: !!r.best, status: r.status || (r.best ? '*>' : '*'), local_pref: r.local_pref, weight: r.weight, metric: r.metric, origin: r.origin };
    });

    return { config: config, state: state, topo: topo, trace: trace, bgpRows: bgpRows, estimates: estimates,
      _debug: { summary: sum, table: tbl, peers: peers } };
  }

  if (typeof window !== 'undefined') window.BGPFRR = { parseSummary: parseSummary, parseBgpTable: parseBgpTable, build: build, looksUnresolvedUnnumbered: looksUnresolvedUnnumbered };

  // Node self-test — real FRR fixture (live multipath data). Run: `node bgp-parse.js`.
  // Browser: typeof process is undefined → skipped. (Not fabricated: this is a captured FRR paste.)
  if (typeof process !== 'undefined' && process.argv && /bgp-parse\.js$/.test(process.argv[1] || '')) {
    var _a = process.argv.slice(2);
    if (_a.indexOf('-h') >= 0 || _a.indexOf('--help') >= 0) {
      console.log('usage: node bgp-parse.js\n  runs the self-test of the FRR BGP parser (no options)\n  -h, --help  show this help');
      process.exit(0);
    }
    if (_a.length) { console.error('bgp-parse.js: unknown option: ' + _a[0] + "\nTry 'node bgp-parse.js --help'."); process.exit(2); }
    var SUM = ["BGP router identifier 10.59.0.10, local AS number 65001 vrf-id 0","","Neighbor        V         AS   MsgRcvd   MsgSent   TblVer  InQ OutQ  Up/Down State/PfxRcd   PfxSnt Desc","10.58.0.20      4      65002        15        15        2    0    0 00:00:27            1        1 N/A","10.59.0.20      4      65003        12        13        2    0    0 00:00:26            1        1 N/A","Total number of neighbors 2"].join('\n');
    var TBL = ["BGP table version is 2, local router ID is 10.59.0.10, vrf id 0","   Network          Next Hop            Metric LocPrf Weight Path","*> 8.8.8.0/24       10.59.0.20               0             0 65003 i","*                   10.58.0.20               0     50      0 65002 i","Displayed 1 routes and 2 total paths"].join('\n');
    var s = parseSummary(SUM), t = parseBgpTable(TBL), r = build(SUM, TBL, 'r1');
    var checks = [];
    function ck(name, cond) { checks.push((cond ? 'PASS' : 'FAIL') + '  ' + name); }
    var bestR = t.routes.filter(function (x) { return x.best; })[0], otherR = t.routes.filter(function (x) { return !x.best; })[0];
    ck('summary: 2 neighbors', s.neighbors.length === 2);
    ck('summary: both established (pfxRcvd)', s.neighbors.length === 2 && s.neighbors.every(function (n) { return n.established; }));
    ck('table: 2 routes', t.routes.length === 2);
    ck('table: same prefix 8.8.8.0/24 (multipath continuation kept)', t.routes.length === 2 && t.routes[0].prefix === '8.8.8.0/24' && t.routes[1].prefix === '8.8.8.0/24');
    ck('table: best LocPrf 100 (blank=default) > other 50', !!bestR && !!otherR && bestR.local_pref === 100 && otherR.local_pref === 50);
    ck('build: bgpRows = 2 candidates same prefix', r.bgpRows.length === 2 && r.bgpRows[0].prefix === r.bgpRows[1].prefix);
    ck('build: bgpRows carry local_pref attribute', r.bgpRows.length === 2 && r.bgpRows.every(function (x) { return typeof x.local_pref === 'number'; }));
    ck('build: topology unaffected (≥2 nodes)', r.config.nodes.length >= 2);
    ck('state: bgp_routes = the same 2 routes in the collector shape (prefix + prefixlen, one best)', Array.isArray(r.state.bgp_routes) && r.state.bgp_routes.length === 2 && r.state.bgp_routes.every(function (x) { return x.prefix === '8.8.8.0' && x.prefixlen === 24; }) && r.state.bgp_routes.filter(function (x) { return x.best; }).length === 1);
    ck('config: dual-link apex (inverted_v / bgp_multi / nodes r2—r1—r3)', r.config.layout === 'inverted_v' && r.config.xray.pattern === 'bgp_multi' && r.config.nodes.map(function (n) { return n.id; }).join(',') === 'r2,r1,r3');
    ck('state: per-peer iface (eth0/eth1) + best_path_via = winner (r3, LP100)', r.state.r2_iface === 'eth0' && r.state.r3_iface === 'eth1' && r.state.best_path_via === 'r3');
    console.log('bgp-parse self-test (real FRR fixture — multipath / LocPrf decider):');
    checks.forEach(function (c) { console.log('  ' + c); });
    var pass = checks.filter(function (c) { return c.indexOf('PASS') === 0; }).length;
    console.log('SUMMARY: ' + pass + '/' + checks.length + ' PASS');

    // nx_bgp_unnumbered_paste self-test — real FRR fixture, unnumbered spine-leaf lab, 2026-12-27
    // (`neighbor eth1 interface` / `neighbor eth2 interface` — unnumbered eBGP, no interface addresses).
    var USUM = ["IPv4 Unicast Summary:","BGP router identifier 10.0.1.1, local AS number 65001 VRF default vrf-id 0","BGP table version 19","RIB entries 6, using 960 bytes of memory","Peers 2, using 46 KiB of memory","","Neighbor        V         AS   MsgRcvd   MsgSent   TblVer  InQ OutQ  Up/Down State/PfxRcd   PfxSnt Desc","spine1(eth1)    4      65000     57939     57945       19    0    0 00:07:22            4        6 FRRouting/10.7.1_git","spine2(eth2)    4      65000     57939     57942       19    0    0 2d00h19m            4        6 FRRouting/10.7.1_git","","Total number of neighbors 2"].join('\n');
    var UTBL = ["BGP table version is 19, local router ID is 10.0.1.1, vrf id 0","Default local pref 100, local AS 65001","Status codes:  s suppressed, d damped, h history, u unsorted, * valid, > best, = multipath,","               i internal, r RIB-failure, S Stale, R Removed","Nexthop codes: @NNN nexthop's vrf id, < announce-nh-self","Origin codes:  i - IGP, e - EGP, ? - incomplete","RPKI validation codes: V valid, I invalid, N Not found","","     Network          Next Hop            Metric LocPrf Weight Path"," *>  10.0.0.1/32      eth1                     0             0 65000 ?"," *>  10.0.0.2/32      eth2                     0             0 65000 ?"," *>  10.0.1.1/32      0.0.0.0(leaf1)           0         32768 ?"," *>  10.0.1.2/32      eth1                                   0 65000 65002 ?"," *=                   eth2                                   0 65000 65002 ?"," *>  10.0.1.3/32      eth2                                   0 65000 65003 ?"," *=                   eth1                                   0 65000 65003 ?"," *>  10.0.1.4/32      eth2                                   0 65000 65004 ?"," *=                   eth1                                   0 65000 65004 ?","","Displayed 6 routes and 9 total paths"].join('\n');
    var us = parseSummary(USUM), ut = parseBgpTable(UTBL), ur = build(USUM, UTBL, 'leaf1');
    var uchecks = [];
    function uck(name, cond) { uchecks.push((cond ? 'PASS' : 'FAIL') + '  ' + name); }
    uck('summary: 2 unnumbered neighbors read as spine1(eth1) / spine2(eth2)', us.neighbors.length === 2 && us.neighbors[0].peerName === 'spine1' && us.neighbors[0].localIface === 'eth1' && us.neighbors[1].peerName === 'spine2' && us.neighbors[1].localIface === 'eth2');
    uck('summary: no ip field invented for an unnumbered neighbor', us.neighbors.every(function (n) { return n.ip === ''; }));
    uck('table: all 9 paths kept (6 prefixes incl. self-originated + multipath continuations)', ut.routes.length === 9);
    uck('table: unnumbered next hop kept as the bare interface ("eth1"), continuation row too ("eth2")', ut.routes[3].nexthop === 'eth1' && ut.routes[4].nexthop === 'eth2');
    uck('table: self-originated route next hop kept as "0.0.0.0(leaf1)" (not dropped)', ut.routes.some(function (r) { return r.nexthop === '0.0.0.0(leaf1)' && r.prefix === '10.0.1.1/32'; }));
    uck('build: no longer "no BGP neighbors parsed" — 2 peer nodes + self', ur.config.nodes.length === 3 && ur.config.nodes.map(function (n) { return n.id; }).join(',') === 'spine1,leaf1,spine2');
    uck('build: peer names + local ifaces are the real paste values, not synthetic r2/eth0', ur.config.nodes[0].id === 'spine1' && ur.state.spine1_iface === 'eth1' && ur.state.spine2_iface === 'eth2');
    uck('build: no address guessed for the unnumbered link (empty ip, no subnet, flagged for the renderer)', ur.state.interfaces.eth1.ip === '' && ur.state.interfaces.eth1.unnumbered === true && !ur.config.networks[0].subnet && ur.config.networks[0].unnumbered === true);
    uck('build: unnumbered next hop resolves to the peer by interface, not by IP (best_path_via set)', ur.state.best_path_via === 'spine1');
    uck('build: estimates say "unnumbered BGP", not "is a guess", for these peers', ur.estimates.some(function (e) { return e.indexOf('spine1 (eth1): unnumbered BGP') === 0; }) && !ur.estimates.some(function (e) { return /spine[12].*is a guess/.test(e); }));
    console.log('bgp-parse self-test (real FRR fixture — unnumbered BGP, spine-leaf lab 2026-12-27):');
    uchecks.forEach(function (c) { console.log('  ' + c); });
    var upass = uchecks.filter(function (c) { return c.indexOf('PASS') === 0; }).length;
    console.log('SUMMARY: ' + upass + '/' + uchecks.length + ' PASS');

    // nx_bgp_unnumbered_edge_cases self-test — synthetic fixtures (not a real capture), covering 3 defects
    // found reviewing the first pass + 2 extra cases also worth covering. Minimal, built to isolate each
    // case rather than drawn from one real paste.
    var H = 'Neighbor        V         AS   MsgRcvd   MsgSent   TblVer  InQ OutQ  Up/Down State/PfxRcd   PfxSnt Desc';
    function sumTop(rid, as) { return 'IPv4 Unicast Summary:\nBGP router identifier ' + rid + ', local AS number ' + as + ' VRF default vrf-id 0\nBGP table version 3\n\n' + H + '\n'; }
    function sumRow(n, as, st) { return n + ' 4 ' + as + ' 20 21 3 0 0 00:10:11 ' + (st || '2') + ' 3 N/A\n'; }
    var tblTop = 'BGP table version is 3, local router ID is 10.9.9.1, vrf id 0\n\n     Network          Next Hop            Metric LocPrf Weight Path\n';
    var echecks = [];
    function eck(name, cond) { echecks.push((cond ? 'PASS' : 'FAIL') + '  ' + name); }

    // 1. name(IP) is a NUMBERED neighbor with its hostname shown (`bgp default show-hostname`), not unnumbered.
    var r1 = build(sumTop('10.9.9.1', 65010) + sumRow('edge2(10.0.0.2)', 65020),
      tblTop + ' *>  172.31.0.0/16    10.0.0.2(edge2)           0             0 65020 i\n', 'me');
    eck('name(IP) read as numbered (real address kept, hostname used as the name)',
      r1.config.nodes.map(function (n) { return n.id; }).join(',') === 'edge2,me' && !r1.state.interfaces.eth0.unnumbered && r1.config.networks[0].subnet === '10.0.0.0/24');
    eck('name(IP) next hop "10.0.0.2(edge2)" resolves to the peer (peer_node + route_resolution set)', r1.state.peer_node === 'edge2' && r1.state.route_resolution.resolved === true && r1.state.route_resolution.matched_prefix === '172.31.0.0/16');
    eck('name(IP) route_resolution next_hop is the plain IP (hostname annotation not left stuck on it)', r1.state.route_resolution.next_hop === '10.0.0.2');

    // 2. 2 unnumbered sessions to the SAME neighbor -> one node, 2 distinctly-named links, no duplicate estimate.
    var r2 = build(sumTop('10.9.9.1', 65010) + sumRow('core1(eth1)', 65020) + sumRow('core1(eth2)', 65020),
      tblTop + ' *>  172.31.0.0/16    eth1                     0             0 65020 i\n *=                   eth2                     0             0 65020 i\n', 'me');
    eck('2 sessions to 1 named peer = 1 node, not 2', r2.config.nodes.map(function (n) { return n.id; }).join(',') === 'core1,me');
    eck('2 sessions to 1 named peer = 2 distinctly-named links', r2.config.networks.length === 2 && r2.config.networks[0].name !== r2.config.networks[1].name);
    eck('2 sessions to 1 named peer = 1 stub-network estimate, not 2', r2.estimates.filter(function (e) { return e.indexOf('core1: the network') === 0; }).length === 1);
    eck('2 sessions to 1 named peer: the collapse itself is disclosed', r2.estimates.some(function (e) { return e.indexOf('2 BGP sessions to this device') >= 0; }));
    eck('2 sessions to 1 named peer: not the dual-apex layout (it assumes 2 distinct devices)', r2.config.layout !== 'inverted_v');

    // 3. peer-side interface-name disclosure must not disappear when there are no numbered peers at all.
    eck('peer-side iface-name label note present even with only unnumbered peers', r2.estimates.some(function (e) { return e.indexOf("each neighbor's own interface name") === 0; }));

    // mixed numbered + unnumbered in the same paste.
    var r3 = build(sumTop('10.9.9.1', 65010) + sumRow('core1(swp1)', 65020) + sumRow('10.0.0.6', 65030),
      tblTop + ' *>  172.31.0.0/16    swp1                     0             0 65020 i\n *>  172.30.0.0/16    10.0.0.6                 0             0 65030 i\n', 'me');
    eck('mixed numbered+unnumbered: both peers present, each with its own node', r3.config.nodes.map(function (n) { return n.id; }).join(',') === 'core1,me,r3');
    eck('mixed numbered+unnumbered: no address guessed for the unnumbered one, one guessed for the numbered one', r3.state.interfaces.swp1.ip === '' && r3.state.interfaces.swp1.unnumbered === true && r3.state.interfaces.eth1.ip !== '');

    // a resolved neighbor name colliding with the router's own name must not create 2 nodes of 1 name.
    var r4 = build(sumTop('10.9.9.1', 65010) + sumRow('core1(eth1)', 65020), tblTop, 'core1');
    eck('neighbor name == self name: falls back to a synthetic name, no duplicate "core1" node', r4.config.nodes.filter(function (n) { return n.id === 'core1'; }).length === 1);
    eck('neighbor name == self name: the fallback is disclosed', r4.estimates.some(function (e) { return e.indexOf('is the same as this router\'s own name') >= 0; }));

    // an unnumbered neighbor FRR has not yet resolved to a name: still correctly "unreadable" (not misread).
    var r5 = build(sumTop('10.9.9.1', 65010) + sumRow('eth1', 65020, 'Active'), tblTop, 'me');
    eck('unresolved unnumbered neighbor (bare "eth1", no name): still 0 neighbors (no misread)', r5.config.nodes.length === 1);
    eck('looksUnresolvedUnnumbered() flags that case for the bgp-paste.html hint', looksUnresolvedUnnumbered(sumTop('10.9.9.1', 65010) + sumRow('eth1', 65020, 'Active')));
    eck('looksUnresolvedUnnumbered() does not false-positive on a normal numbered paste', !looksUnresolvedUnnumbered(SUM));

    // 2 sessions to 1 named peer, ONE of them down: the down one must not hide behind the up one.
    var r6 = build(sumTop('10.9.9.1', 65010) + sumRow('core1(eth1)', 65020, '8') + sumRow('core1(eth2)', 65020, 'Active'),
      tblTop + ' *>  172.31.0.0/16    eth1                     0             0 65020 i\n', 'me');
    eck('mixed session health (eth1 up, eth2 down): the device shows NOT established, not masked by the healthy session', r6.state.core1_established === false);
    eck('mixed session health: the note names which interface is down ("eth2: Active")', r6.estimates.some(function (e) { return e.indexOf('eth2: Active') >= 0; }));

    console.log('bgp-parse self-test (synthetic edge cases — show-hostname, same-peer multi-session, mixed, name collision):');
    echecks.forEach(function (c) { console.log('  ' + c); });
    var epass = echecks.filter(function (c) { return c.indexOf('PASS') === 0; }).length;
    console.log('SUMMARY: ' + epass + '/' + echecks.length + ' PASS');

    // nx_bgp_multi_vrf_paste self-test: a `show bgp vrf all summary`-style paste with 2+ VRFs must not let
    // a same-named peer in a DIFFERENT VRF drag down (or merge with) one that is actually Established in
    // its own VRF; a single VRF (named or not) must be unaffected.
    function vsumTop(rid, as, vrfName, vrfId) {
      return 'IPv4 Unicast Summary:\nBGP router identifier ' + rid + ', local AS number ' + as + ' VRF ' + vrfName + ' vrf-id ' + vrfId + '\nBGP table version 3\n\n' + H + '\n';
    }
    var vchecks = [];
    function vck(name, cond) { vchecks.push((cond ? 'PASS' : 'FAIL') + '  ' + name); }

    // (a) 2 VRFs, same peer name ("core1"), one VRF's session up and the other's down.
    var vsum = vsumTop('10.9.9.1', 65010, 'CUSTOMER-RED', 1) + sumRow('core1(eth1)', 65020) +
      '\n' + vsumTop('10.9.9.1', 65010, 'CUSTOMER-BLUE', 2) + sumRow('core1(eth2)', 65020, 'Active');
    var vr = build(vsum, tblTop, 'me');
    vck('2 VRFs, same peer name, one down: NOT collapsed into 1 box (2 distinct "core1" nodes)', vr.config.nodes.filter(function (n) { return n.id.indexOf('core1') === 0; }).length === 2);
    vck('2 VRFs: the Established session is not dragged down by the other VRF\'s down session', vr.state.core1_established === true);
    vck('2 VRFs: no false "one box, NOT established" merge note', !vr.estimates.some(function (e) { return e.indexOf('shown as NOT established because at least one session is down') >= 0; }));
    vck('2 VRFs: exactly one "paste one VRF at a time" note', vr.estimates.filter(function (e) { return e.indexOf('paste one VRF at a time') >= 0; }).length === 1);

    // (b) regression — a SINGLE named VRF (not "default") with 2 sessions to 1 peer still merges, same as before.
    var vsumNamed = vsumTop('10.9.9.1', 65010, 'CUSTOMER-RED', 1) + sumRow('core1(eth1)', 65020) + sumRow('core1(eth2)', 65020, 'Active');
    var vr2 = build(vsumNamed, tblTop, 'me');
    vck('1 named VRF, 2 sessions to 1 peer: still merged into 1 box (no regression)', vr2.config.nodes.map(function (n) { return n.id; }).join(',') === 'core1,me');
    vck('1 named VRF, one session down: still the "NOT established, one box" note (unchanged behavior)', vr2.state.core1_established === false && vr2.estimates.some(function (e) { return e.indexOf('shown as NOT established because at least one session is down') >= 0; }));
    vck('1 named VRF: no "paste one VRF at a time" note (only 1 VRF present)', !vr2.estimates.some(function (e) { return e.indexOf('paste one VRF at a time') >= 0; }));

    // (c) regression — an unnamed ("VRF default") single-VRF paste is unaffected (same as r2 above).
    vck('VRF default (1 VRF), 2 sessions to 1 peer: still merged into 1 box (no regression)', r2.config.nodes.map(function (n) { return n.id; }).join(',') === 'core1,me' && !r2.estimates.some(function (e) { return e.indexOf('paste one VRF at a time') >= 0; }));

    // (d) name-collision: RED has 2 real, distinctly-named peers ("core1", "core1-2"); BLUE's own "core1"
    // must not be renamed to "core1-2" (that name is already taken by a real, different peer) — it must
    // keep advancing the suffix until it finds a name nothing else in the paste is using.
    var vsum3 = vsumTop('10.9.9.1', 65010, 'CUSTOMER-RED', 1) + sumRow('core1(eth1)', 65020) + sumRow('core1-2(eth2)', 65020) +
      '\n' + vsumTop('10.9.9.1', 65010, 'CUSTOMER-BLUE', 2) + sumRow('core1(eth3)', 65020, 'Active');
    var vr3 = build(vsum3, tblTop, 'me');
    vck('name-collision: 4 distinct nodes (core1, core1-2, core1-3, me) — no 2 peers share a name', vr3.config.nodes.map(function (n) { return n.id; }).join(',') === 'core1,core1-2,core1-3,me');
    vck('name-collision: RED\'s real "core1-2" is Established, unaffected by BLUE\'s unrelated "core1"', vr3.state['core1-2_established'] === true);
    vck('name-collision: RED\'s "core1" is Established; BLUE\'s renamed "core1-3" is not — neither affects the other', vr3.state.core1_established === true && vr3.state['core1-3_established'] === false);

    // (e) the VRF note must state a fact, not a claim: a same-IP numbered neighbor repeated across 2 VRFs
    // is already reduced to 1 row by the UNRELATED, pre-existing seenIp dedup in parseSummary (runs before
    // this code ever sees it) — so this code never gets a 2nd peer to rename, and the note must not say
    // "separate boxes" when there is, in fact, only ever 1 box here.
    var vsum4 = vsumTop('10.9.9.1', 65010, 'CUSTOMER-RED', 1) + sumRow('10.0.0.2', 65020) +
      '\n' + vsumTop('10.9.9.1', 65010, 'CUSTOMER-BLUE', 2) + sumRow('10.0.0.2', 65020, 'Active');
    var s4 = parseSummary(vsum4);
    vck('same-IP across VRFs: already 1 row (the earlier seenIp dedup, not this code, decided that)', s4.neighbors.length === 1 && s4.neighbors[0].established === true);
    var vr4 = build(vsum4, tblTop, 'me');
    vck('same-IP across VRFs: 1 node only, established reflects the row the earlier dedup kept', vr4.config.nodes.length === 2 && vr4.state[vr4.config.nodes[0].id + '_established'] === true);
    vck('same-IP across VRFs: the VRF note still fires (2 VRFs truly are in the paste) but never claims "separate boxes"', vr4.estimates.some(function (e) { return e.indexOf('this paste has 2 VRFs') >= 0 && e.indexOf('cannot separate them') >= 0; }) && !vr4.estimates.some(function (e) { return e.indexOf('separate boxes') >= 0; }));

    console.log('bgp-parse self-test (multi-VRF paste collision, 2026-12-27):');
    vchecks.forEach(function (c) { console.log('  ' + c); });
    var vpass = vchecks.filter(function (c) { return c.indexOf('PASS') === 0; }).length;
    console.log('SUMMARY: ' + vpass + '/' + vchecks.length + ' PASS');

    // nx_bgp_synth_iface_collision self-test (A.1, 2026-12-29) — a synthetic (numbered-peer) interface
    // name must never collide with a REAL interface name an unnumbered peer read straight off the paste.
    var ichecks = [];
    function ick(name, cond) { ichecks.push((cond ? 'PASS' : 'FAIL') + '  ' + name); }

    // unnumbered first (spine1 on the real "eth1"), numbered second — the numbered peer's synthetic name
    // must not reuse "eth1".
    var i1 = build(sumTop('10.9.9.1', 65010) + sumRow('spine1(eth1)', 65000) + sumRow('10.0.0.6', 65030),
      tblTop + ' *>  172.30.0.0/16    10.0.0.6                 0             0 65030 i\n', 'me');
    ick('unnumbered eth1 first, numbered second: 2 interfaces, eth1 stays the unnumbered one', Object.keys(i1.state.interfaces).length === 2 && !!i1.state.interfaces.eth1 && i1.state.interfaces.eth1.unnumbered === true);
    ick('unnumbered eth1 first, numbered second: the numbered peer got a DIFFERENT, non-colliding interface', !!i1.state.interfaces.eth0 && i1.state.interfaces.eth0.unnumbered !== true);

    // reverse order — numbered first, unnumbered (real "eth0") second. The pre-scan must see the real
    // iface before assigning any synthetic name, no matter which comes first in the paste.
    var i2 = build(sumTop('10.9.9.1', 65010) + sumRow('10.0.0.6', 65030) + sumRow('spine1(eth0)', 65000),
      tblTop + ' *>  172.30.0.0/16    10.0.0.6                 0             0 65030 i\n', 'me');
    ick('reverse order (numbered first, real eth0 second): still no collision, eth0 stays the unnumbered one', Object.keys(i2.state.interfaces).length === 2 && !!i2.state.interfaces.eth0 && i2.state.interfaces.eth0.unnumbered === true && !i2.state.interfaces.eth0.ip);

    // 3 unnumbered peers occupying eth1/eth2/eth3, plus 1 numbered peer: the synthetic name must fall
    // back to the smallest STILL-unused ethN (eth0 here), not just "skip the one colliding slot".
    var i3 = build(sumTop('10.9.9.1', 65010) + sumRow('spine1(eth1)', 65000) + sumRow('spine2(eth2)', 65000) + sumRow('spine3(eth3)', 65000) + sumRow('10.0.0.6', 65030),
      tblTop + ' *>  172.30.0.0/16    10.0.0.6                 0             0 65030 i\n', 'me');
    ick('eth1/eth2/eth3 all real (unnumbered), 1 numbered peer: no collision, 4 distinct interfaces', Object.keys(i3.state.interfaces).length === 4);
    ick('eth1/eth2/eth3 all real: the numbered peer takes the smallest free slot (eth0)', !!i3.state.interfaces.eth0 && i3.state.interfaces.eth0.unnumbered !== true);

    console.log('bgp-parse self-test (synthetic interface name vs. real interface name collision, 2026-12-29):');
    ichecks.forEach(function (c) { console.log('  ' + c); });
    var ipass = ichecks.filter(function (c) { return c.indexOf('PASS') === 0; }).length;
    console.log('SUMMARY: ' + ipass + '/' + ichecks.length + ' PASS');

    // nx_bgp_dict_proto_pollution self-test (A.2, 2026-12-29) — a peer NAME taken straight off the paste
    // that collides with an inherited Object.prototype key (constructor / toString / __proto__) must not
    // crash build() nor silently vanish from the topology — it is just a name, not a prototype key.
    var pchecks = [];
    function pck(name, cond) { pchecks.push((cond ? 'PASS' : 'FAIL') + '  ' + name); }
    ['constructor', 'toString', '__proto__'].forEach(function (nm) {
      var caught = null, r;
      try { r = build(sumTop('10.9.9.1', 65010) + sumRow(nm + '(eth1)', 65000), tblTop, 'me'); }
      catch (e) { caught = e; }
      pck('peer named "' + nm + '": build() does not throw', !caught);
      pck('peer named "' + nm + '": shows up as its own node (not silently dropped)', !caught && r.config.nodes.length === 2 && r.config.nodes.some(function (n) { return n.id === nm; }));
    });

    console.log('bgp-parse self-test (peer name collides with an Object.prototype key, 2026-12-29):');
    pchecks.forEach(function (c) { console.log('  ' + c); });
    var ppass = pchecks.filter(function (c) { return c.indexOf('PASS') === 0; }).length;
    console.log('SUMMARY: ' + ppass + '/' + pchecks.length + ' PASS');
  }
})();
