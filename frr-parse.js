// frr-parse.js — throwaway prototype.
// Parse FRR `show ip route` + `show ip ospf neighbor` TEXT (what you copy from the CLI)
// and reconstruct a config + state for xray-core.js, inferring the local topology from
// one router's perspective (self + directly-connected neighbors + peer-peer links found
// via equal-cost routes). Tested against a 2-node and a triangle sample.

(function () {
  'use strict';

  // ---- parsers ----------------------------------------------------------------

  // Returns { ifaces: {eth0:{ip,prefix,subnet}}, localIps:Set, routes:[{proto,prefix,nexthops:[{ip,iface}],connected,local,selected}] }
  function parseRoutes(text) {
    var lines = text.split(/\r?\n/);
    var routes = [];
    var last = null;
    var reMain = /^([A-Za-z])([ >*qrbto]{0,4}?)\s*(\d{1,3}(?:\.\d{1,3}){3}\/\d+)\s+(?:\[\d+\/\d+\]\s+)?(.*)$/;
    var reVia = /via\s+([0-9.]+),\s*([A-Za-z0-9._\/-]+)/;
    var reConn = /is\s+directly\s+connected,\s*([A-Za-z0-9._\/-]+)/;
    var reCont = /^\s+[*>]*\s*via\s+([0-9.]+),\s*([A-Za-z0-9._\/-]+)/; // ECMP continuation
    lines.forEach(function (ln) {
      var mc = ln.match(reCont);
      if (mc && last) { last.nexthops.push({ ip: mc[1], iface: mc[2] }); return; }
      if (!mc) last = null;   // any other row ends the previous route's next hops
      var m = ln.match(reMain);
      if (!m) return;
      var proto = m[1];
      var flags = (m[2] || '').replace(/\s+/g, '');
      var prefix = m[3];
      var rest = m[4] || '';
      var r = { proto: proto, prefix: prefix, nexthops: [], connected: false, local: false,
                selected: />/.test(flags) };
      var mv = rest.match(reVia);
      var mn = rest.match(reConn);
      if (mv) r.nexthops.push({ ip: mv[1], iface: mv[2] });
      else if (mn) { r.connected = true; r.nexthops.push({ ip: null, iface: mn[1] }); }
      if (proto === 'L') r.local = true;
      if (proto === 'C' || proto === 'L') r.connected = true;
      routes.push(r);
      last = r;
    });
    return routes;
  }

  // Returns [{ rid, state, address, iface, localAddr }]
  function parseNeighbors(text) {
    var lines = text.split(/\r?\n/);
    // A real CLI often WRAPS a long neighbor row across several lines (narrow terminal).
    // So: a NEW record is a line that has "rid + priority + state/role"; any following
    // line WITHOUT that signature is a wrapped continuation and is joined onto it.
    var reNew  = /^([0-9.]+)\s+\d+\s+\S+\/\S+/;
    var reFull = /^([0-9.]+)\s+\d+\s+(\S+?)\/\S+\s+\S+\s+\S+\s+([0-9.]+)\s+([A-Za-z0-9._-]+):([0-9.]+)/;
    var out = [], buf = null;
    function flush() {
      if (buf == null) return;
      var joined = buf.replace(/\s+/g, ' ').trim();
      var m = joined.match(reFull);
      if (m) out.push({ rid: m[1], state: m[2], address: m[3], iface: m[4], localAddr: m[5] });
      buf = null;
    }
    lines.forEach(function (ln) {
      if (reNew.test(ln)) { flush(); buf = ln; }
      else if (buf != null && ln.trim()) { buf += ' ' + ln; }
    });
    flush();
    return out;
  }

  // ---- helpers ----------------------------------------------------------------

  function subnetOf(ip, prefix) { // crude /24 assumption for proto; uses route prefix when present
    return ip.split('.').slice(0, 3).join('.') + '.0';
  }

  // nx_frr_secondary: does ip fall inside cidr ("a.b.c.d/len")?
  function subnetContains(cidr, ip) {
    var m = String(cidr).split('/'), net = m[0].split('.'), a = String(ip).split('.'), len = +m[1];
    if (net.length !== 4 || a.length !== 4 || !(len >= 0 && len <= 32)) return false;
    var netNum = 0, ipNum = 0, ok = true;
    net.forEach(function (o) { var n = +o; if (!(n >= 0 && n <= 255)) ok = false; netNum = netNum * 256 + n; });
    a.forEach(function (o) { var n = +o; if (!(n >= 0 && n <= 255)) ok = false; ipNum = ipNum * 256 + n; });
    if (!ok) return false;
    var mask = len === 0 ? 0 : (0xFFFFFFFF << (32 - len)) >>> 0;
    return ((ipNum & mask) >>> 0) === ((netNum & mask) >>> 0);
  }

  // ---- reconstruct config + state --------------------------------------------

  // selfName: label for the router whose output this is (e.g. 'r1')
  function build(routeText, neiText, selfName) {
    selfName = selfName || 'r1';
    var routes = parseRoutes(routeText);
    var neighbors = parseNeighbors(neiText);

    // self interfaces from connected (C) + local (L) routes
    var ifaces = {};      // iface -> { ip, subnet }
    var localIps = {};    // ip -> true (this router's own addresses)
    var estimates = [];
    var connCands = {};   // iface -> [subnet, ...] every C row's subnet seen for it (nx_frr_secondary)
    routes.forEach(function (r) {
      if (r.local) { var ip = r.prefix.split('/')[0]; localIps[ip] = true;
        var ifn = r.nexthops[0] && r.nexthops[0].iface;
        if (ifn) { ifaces[ifn] = ifaces[ifn] || {}; ifaces[ifn].ip = ip; } }
      if (r.proto === 'C') { var ifn2 = r.nexthops[0] && r.nexthops[0].iface;
        if (ifn2) { ifaces[ifn2] = ifaces[ifn2] || {}; (connCands[ifn2] = connCands[ifn2] || []).push(r.prefix);
          if (/\/32$/.test(r.prefix) && !ifaces[ifn2].ip) ifaces[ifn2].ip = r.prefix.split('/')[0]; } }
    });
    // nx_frr_secondary: a C row's subnet may set .subnet only when it actually contains the IF's own
    // address (the L row above gave it) - a secondary address's subnet must not overwrite the primary's,
    // whichever order the two C rows were pasted in. With no known address yet (no L row for this IF),
    // the first C row is kept, same as before (there is nothing to tell the candidates apart by).
    Object.keys(connCands).forEach(function (ifn) {
      var cands = connCands[ifn], ip = ifaces[ifn].ip;
      if (!ip) { ifaces[ifn].subnet = cands[0]; return; }
      var hit = cands.filter(function (c) { return subnetContains(c, ip); });
      var uniq = hit.filter(function (c, i) { return hit.indexOf(c) === i; });
      if (uniq.length === 1) ifaces[ifn].subnet = uniq[0];
      else {
        ifaces[ifn].ip = '';   // unknown, not a guessed /24 (see the stateIfaces fallback below)
        estimates.push(ifn + ': the mask for ' + ip + ' could not be matched to one connected subnet (' + cands.join(', ') + ') - paste only one address per interface');
      }
    });

    // peers: one per OSPF neighbor. name them sequentially r2, r3, ...
    // map iface -> peer
    var peers = [];           // { name, rid, address, iface, state }
    var ifacePeer = {};       // iface -> peer.name (the first one)
    var ifacePeers = {};      // iface -> [peer.name] (a LAN: several)
    var addrPeer = {};        // neighbor address -> peer.name
    var nextIdx = 2;
    var peerByRid = {};
    neighbors.forEach(function (n) {
      var seen = n.rid && peerByRid[n.rid];
      var name = seen ? seen.name : 'r' + (nextIdx++);
      if (seen) seen.full = seen.full || /full/i.test(n.state);   // the same router on another link
      else {
        var p = { name: name, rid: n.rid, address: n.address, iface: n.iface, full: /full/i.test(n.state), state: n.state };
        peers.push(p);
        if (n.rid) peerByRid[n.rid] = p;
      }
      if (!ifacePeer[n.iface]) ifacePeer[n.iface] = name;
      ifacePeers[n.iface] = ifacePeers[n.iface] || [];
      if (ifacePeers[n.iface].indexOf(name) < 0) ifacePeers[n.iface].push(name);
      if (n.address) addrPeer[n.address] = name;
    });

    // nodes
    var nodes = [{ id: selfName, role: 'router', type: 'router', target: true }];
    peers.forEach(function (p) {
      var node = { id: p.name, role: 'router', type: 'router' };
      // remote loopback (rid that also appears as a /32 OSPF route) → mark loopback
      routes.forEach(function (r) {
        if (r.proto === 'O' && r.prefix === p.rid + '/32') node.loopback = p.rid;
      });
      nodes.push(node);
    });

    // networks: self<->peer per directly-connected subnet
    // nx_ospf_unnumbered: an OSPF point-to-point interface that borrows a loopback /32 (`ip address
    // 10.x.x.x/32` on the physical interface itself, `ip ospf network point-to-point`) has its OWN
    // connected route read as a /32 "subnet" above - but a /32 can only ever contain that one address,
    // never the peer's, so it is not a real shared subnet at all and must not be drawn as one (same
    // problem bgp-parse.js already solved for an unnumbered BGP neighbor: no subnet, say so instead).
    var unnumberedIf = {};
    Object.keys(ifaces).forEach(function (ifn) {
      if ((ifacePeers[ifn] || []).length && /\/32$/.test(ifaces[ifn].subnet || '')) unnumberedIf[ifn] = true;
    });
    var networks = [];
    Object.keys(ifaces).forEach(function (ifn) {
      var onIf = ifacePeers[ifn] || [];
      if (!onIf.length) return;
      var subnet = unnumberedIf[ifn] ? '' : (ifaces[ifn].subnet || (ifaces[ifn].ip ? subnetOf(ifaces[ifn].ip) + '/24' : null));
      if (unnumberedIf[ifn]) estimates.push(ifn + ': no shared subnet in the paste - its own address (' + ifaces[ifn].ip + '/32) looks like a borrowed loopback (OSPF unnumbered point-to-point); shown on the link as "(unnumbered)", not a real subnet');
      else if (!ifaces[ifn].subnet && subnet) estimates.push(ifn + ': prefix length /24 is assumed (no connected route for it in the paste)');
      if (onIf.length > 1) estimates.push(ifn + ': a LAN with ' + onIf.length + ' neighbors (' + onIf.join(', ') + '), drawn as a link from ' + selfName + ' to each');
      onIf.forEach(function (peerName) {
        var nname = 'net-' + selfName + peerName;
        if (networks.some(function (x) { return x.name === nname; })) nname += '-' + ifn;   // a second link to the same router
        var nw = { name: nname, subnet: subnet, members: [{ node: selfName }, { node: peerName }] };
        if (unnumberedIf[ifn]) nw.unnumbered = true;   // only the unnumbered case carries this flag - a numbered network looks exactly as it always has
        if (onIf.length > 1) nw.lan = ifn;
        networks.push(nw);
      });
    });

    // infer peer<->peer link: an OSPF subnet reachable via 2+ different next-hops
    // whose next-hop ifaces map to 2 different peers = the link between those peers.
    routes.forEach(function (r) {
      if (r.proto !== 'O' || r.connected || !r.selected) return;
      var viaPeers = {};
      r.nexthops.forEach(function (nh) {
        var pn = (nh.ip && addrPeer[nh.ip]) || ((ifacePeers[nh.iface] || []).length === 1 ? ifacePeers[nh.iface][0] : null);
        if (pn) viaPeers[pn] = true;
      });
      var pn = Object.keys(viaPeers);
      if (pn.length >= 2) {
        networks.push({ name: 'net-' + pn[0] + pn[1], subnet: r.prefix,
          members: [{ node: pn[0] }, { node: pn[1] }], inferred: true });
      }
    });

    var topology_type = peers.length >= 2 ? 'triangle' : 'linear';
    // the triangle picture has room for this router + 2 neighbors (left / right) and always joins those two
    if (peers.length > 2) estimates.push('only ' + peers[0].name + ' and ' + peers[1].name + ' of the ' + peers.length + ' neighbors are drawn (the picture has room for 3 routers)');
    if (peers.length >= 2 && !networks.some(function (n) {
      var m = n.members.map(function (x) { return x.node; });
      return m.indexOf(peers[0].name) >= 0 && m.indexOf(peers[1].name) >= 0;
    })) estimates.push('the dashed ' + peers[0].name + '-' + peers[1].name + ' line is the picture\'s layout, not a link in the paste');

    var config = {
      id: 'frr-paste', topology_type: topology_type, layout: '',
      nodes: nodes, networks: networks,
      xray: { protocol: 'ospf', pattern: topology_type === 'triangle' ? 'ospf_triangle' : 'ospf_linear',
        ping_mode: 'from-r1',
        holo_fields: [
          { label: 'Neighbors', field: 'full_count', ok: '', err: '0' },
          { label: 'Route', field: 'has_ospf_route', ok: 'OK', err: 'NONE' },
          { label: 'Ping', field: 'ping_ok', format: 'Ping: ? (not in the paste)' }   // no ping was run: unknown, not OK (the engine reads field on every row)
        ] }
    };

    // ---- state ----
    // pick a target: first /32 OSPF route (a remote loopback)
    var target = null, targetNh = null;
    routes.forEach(function (r) {
      if (!target && r.proto === 'O' && r.selected && /\/32$/.test(r.prefix) && r.nexthops[0] && r.nexthops[0].ip) {
        target = r.prefix.split('/')[0]; targetNh = r.nexthops[0];
      }
    });

    var stateIfaces = {};
    Object.keys(ifaces).forEach(function (ifn) {
      var ln = ifaces[ifn].subnet ? ifaces[ifn].subnet.split('/')[1] : '24';
      stateIfaces[ifn] = { up: true, ip: ifaces[ifn].ip ? ifaces[ifn].ip + '/' + ln : '' };
      // nx_ospf_unnumbered: the real address (the borrowed loopback /32) stays in `ip` - only the
      // `unnumbered` flag is new - matching the bundled collector's own shape for the same case
      // (DATA-CONTRACT.md: "an unnumbered interface that borrows a loopback /32 also has unnumbered: true").
      if (unnumberedIf[ifn]) stateIfaces[ifn].unnumbered = true;
      if (!ifaces[ifn].ip) estimates.push(ifn + ': its own address is ? (no L route in the paste, e.g. FRR 10.0) - paste `show interface brief` too to fill it');
    });

    var fullCount = peers.filter(function (p) { return p.full; }).length;
    var state = {
      success: true, id: 'frr-paste',
      interfaces: stateIfaces,
      wan_iface: targetNh ? targetNh.iface : (peers[0] && peers[0].iface),
      lan_iface: peers[0] ? peers[0].iface : '',
      neighbor_state: (peers[0] && peers[0].full) ? 'Full' : 'None',
      has_full: fullCount > 0, full_count: fullCount,
      ospf_active_on_interface: neighbors.length > 0 || routes.some(function (r) { return r.proto === 'O'; }),
      peer_sending_hello: neighbors.length > 0,
      has_ospf_route: !!target,
      ping_ok: !!target,
      route_resolution: target ? {
        target: target, resolved: true, protocol: 'ospf',
        out_iface: targetNh.iface, next_hop: targetNh.ip, matched_prefix: target + '/32'
      } : { target: '', resolved: false, protocol: '', out_iface: '', next_hop: '', matched_prefix: '' },
      target_on_path: false, cleared: !!target
    };
    // per-peer fields (multi-node) + dual-link DeepDive 用の per-side フィールド。
    // engine の dual-link 描画は各側 (peer ノード) の neighbor_state / has_full / IF の
    // Hello で「各ビーム=各IF自身の状態」を描く。貼付データ (show ip route + ospf neighbor)
    // に Hello interval は無いため既定 10s（正確な値が要るなら `show ip ospf interface`
    // も貼れるよう拡張する）。
    var ifaceHellos = {}, peerHellos = {};
    peers.forEach(function (p) {
      state[p.name + '_has_full'] = p.full;
      state[p.name + '_iface'] = p.iface;
      state[p.name + '_neighbor_state'] = p.state || (p.full ? 'Full' : 'None');
      if (p.iface) ifaceHellos[p.iface] = 10;   // 各IF自身の Hello (送信オーブ)
      peerHellos[p.name] = 10;                   // peer の Hello (受信オーブ)
    });
    state.iface_hellos = ifaceHellos;            // {ifName: Hello秒}
    state.peer_hellos = peerHellos;              // {peerNode: Hello秒}

    // topology snapshot (Seam A): subnets + per-node iface states
    var subnets = {};
    networks.forEach(function (nw) { if (nw.subnet) subnets[nw.name] = nw.subnet; });
    var topo = { success: true, subnets: subnets, nodes: {} };
    topo.nodes[selfName] = Object.keys(ifaces).map(function (ifn) {
      return { name: ifn, ip: ifaces[ifn].ip || '', prefix: ifaces[ifn].subnet ? parseInt(ifaces[ifn].subnet.split('/')[1], 10) : 24, state: 'UP' };
    });

    // traceroute (Seam B): hops toward target (direct = 1 hop)
    var trace = target ? { success: true, reached: true, hops: [ ((targetNh.ip && addrPeer[targetNh.ip]) || ifacePeer[targetNh.iface] || 'peer') ], estimated: true }
                       : { success: true, reached: false, hops: [] };
    if (target) estimates.push('the path to ' + target + ' is the next hop of its route only (no traceroute in the paste)');

    return { config: config, state: state, topo: topo, trace: trace, estimates: estimates,
             _debug: { routes: routes, neighbors: neighbors, peers: peers, ifaces: ifaces } };
  }

  window.FRR = { parseRoutes: parseRoutes, parseNeighbors: parseNeighbors, build: build };
})();
