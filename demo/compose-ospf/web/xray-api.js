// xray-api.js — a small, clean facade over the X-Ray render engine (xray-core.js).
//
// The engine itself is driven through a handful of window globals and a specific DOM
// setup. This wrapper hides that: you get one object, `xrayCore`, with a tidy API:
//
//   xrayCore.applyTheme('troubleshoot');
//   var view = xrayCore.renderTopology('#topo', config, { topology, trace });
//   view.applyState(state);                       // one snapshot
//   view.startPolling(() => fetch('/state').then(r=>r.json()), 3000);  // or live
//
// Load order: <script src="xray-core.js"></script> THEN <script src="xray-api.js"></script>.
// `config` / `state` shapes are documented in DATA-CONTRACT.md.

(function () {
  'use strict';

  /* nx_api_bracket_base: the folder this file was loaded from ("static/" under containerlab graph, "" on the gallery / GitHub Pages).
     decision-bracket.html ships next to it, so the Best-Path link is built from here, not from the page URL. */
  var _apiBase = (function () { try { var _s = (document.currentScript && document.currentScript.getAttribute('src')) || ''; _s = _s.split('?')[0]; return _s.slice(0, _s.lastIndexOf('/') + 1); } catch (e) { return ''; } })();
  var _pollTimer = null;
  var _bgpSrc = null;     // Seam C source (rows array or function(state) -> rows)
  var _lastState = null;  // last applied snapshot (so the BGP table can reflect it)
  var _lastConfig = null; // last rendered config (so openDeepDiveFor can re-target the cylinder)
  var _bgpSelPrefix = null; // per-prefix Best-Path Decision: which prefix's decision is expanded (accordion)
  var _bgpSelTgt = null;    // DeepDive target the selection belongs to (reset selection when target changes)
  var _topoHost = null;     // last renderTopology() container (so _fitHoloPanel can re-measure it)
  var _holoResizeWired = false; // window 'resize' listener for _fitHoloPanel, wired once

  function _need(name) {
    if (typeof window[name] !== 'function') {
      throw new Error('xrayCore: window.' + name + ' is missing — load xray-core.js before xray-api.js');
    }
  }

  // The engine disables ALL page buttons/links while is-xray-mode is on (it neutralizes
  // a host product's portal chrome). For a standalone library that would break the host
  // page's own controls, so we re-enable them (everything except the router→ttyd links).
  // Injected once; the repeated class out-specifies the engine's !important rule.
  function _ensureInteractive() {
    if (document.getElementById('xraycore-interactive')) return;
    var st = document.createElement('style');
    st.id = 'xraycore-interactive';
    var sel = 'body' + new Array(13).join('.is-xray-mode');
    // The engine's disable rule (.is-xray-mode button:not(...):not(#font-size-btn)) carries ID-level
    // specificity. Two !important rules are decided by specificity, so to win we must match its ID
    // tier: append two bogus :not(#id) (never match → selection unchanged) for ID specificity 2 > 1.
    var idBump = ':not(#_xcA):not(#_xcB)';
    st.textContent = sel + ' button:not(.topo-box-link)' + idBump + ',' + sel + ' a:not(.topo-box-link)' + idBump +
      '{pointer-events:auto!important;cursor:pointer!important}';
    (document.head || document.documentElement).appendChild(st);
  }

  // Set the CSS theme variables. mode: 'troubleshoot' | 'capture' | 'destroy'.
  function applyTheme(mode) {
    _need('xrayApplyTheme');
    window.xrayApplyTheme(mode || 'troubleshoot');
  }

  // Seam A — inject a static topology snapshot ({ subnets, nodes }) for per-link UP/DOWN.
  function setTopology(topo) {
    window._xrayTopologyData = topo;
    window._xrayEnsureTopology = function () { window._xrayTopologyData = topo; };
  }

  // Seam B — inject a static traceroute ({ success, reached, hops }) for the path arrows.
  function setTrace(trace) {
    window.__xcTrace = trace;
    window._xrayTraceFetcher = function () { return Promise.resolve(window.__xcTrace); };
  }

  // Seam C — the DeepDive "BGP Table" box (the control-plane RIB shown inside the cylinder,
  // next to the Routing Engine panel). The engine ships its CSS but in the full product the rows
  // come from the server; in a standalone page you supply them here. `src` is an array of
  // { prefix, nexthop, status } rows, or a function(state) -> rows so the table can reflect the
  // current snapshot (e.g. empty until the BGP session is Established). Repaints on applyState.
  function setBgpTable(src) { _bgpSrc = src; _paintBgpTable(); }
  function _bgpRows() {
    if (!_bgpSrc) return null;
    return (typeof _bgpSrc === 'function' ? _bgpSrc(_lastState) : _bgpSrc) || [];
  }
  // --- Best-Path Decision (best-path evaluation view) ---
  // Generic, hardcode-free: group candidate paths per prefix and explain WHY the best won (Weight →
  // LocPrf → AS-Path → Origin → MED tie-break). Reads the clab collector's bgp_routes shape.
  var _BGP_CRIT = [
    { key: 'weight', col: 'weight', label: 'Weight',  dir: 1,  val: function (r) { return _bnum(r.weight, 0); } },
    { key: 'locprf', col: 'locprf', label: 'LocPrf',  dir: 1,  val: function (r) { return _bnum(r.local_pref, 100); } },
    { key: 'aspath', col: 'path',   label: 'AS-Path', dir: -1, val: function (r) { return (typeof _xrayAsPathLen === 'function' ? _xrayAsPathLen(r.as_path) : (r.as_path ? r.as_path.split(/\s+/).filter(Boolean).length : 0))   /* nx_bestpath_fix */; } },
    { key: 'origin', col: 'path',   label: 'Origin',  dir: -1, val: function (r) { return _bgpOriginRank(r.origin); } },
    { key: 'metric', col: 'metric', label: 'MED',     dir: -1, val: function (r) { return _bnum(r.metric, 0); } },
    { key: 'peer',   col: null,     label: 'eBGP > iBGP', dir: -1, noVal: true, val: function (r) { var t = String(r && r.peer_type || '').toLowerCase(); return t === 'ebgp' ? 0 : (t === 'ibgp' || t === 'confed') ? 1 : null; } }   /* nx_peer_type (v1.8): same as xray-core.js */
  ];
  function _bnum(v, d) { var n = parseInt(v, 10); return isNaN(n) ? d : n; }
  /* nx_bgp_origin_rank (2026-10-27): IGP < EGP < incomplete. The collectors (FRR json and the IOS collector) write the
     word ("IGP" / "EGP" / "incomplete"); the old check only knew the one-letter code (i / e / ?), so every Origin step
     came out a tie. Both forms are read; anything else ranks last. _bgpOriginChar gives the one-letter code. */
  function _bgpOriginChar(o) {
    var s = String(o == null ? '' : o).trim().toLowerCase();
    if (s === 'i' || s === 'igp') return 'i';
    if (s === 'e' || s === 'egp') return 'e';
    if (s === '?' || s === 'incomplete') return '?';
    return '';
  }
  function _bgpOriginRank(o) { var c = _bgpOriginChar(o); return c === 'i' ? 0 : c === 'e' ? 1 : c === '?' ? 2 : 3; }
  function _bNbrAS(r) { var t = (r.as_path || '').split(/\s+/).filter(Boolean); return t.length ? t[0] : ''; }
  function _bIsBest(r) { return (r.status || '').indexOf('>') !== -1 || r.best === true; }
  function _bgpDecision(group) {
    if (!group || !group.length) return null;
    var best = null; for (var i = 0; i < group.length; i++) { if (_bIsBest(group[i])) { best = group[i]; break; } }
    if (!best) return { kind: 'nobest' };
    var localOrigin = _bnum(best.weight, 0) === 32768;
    if (group.length < 2) return { kind: localOrigin ? 'local' : 'single', best: best, col: null };
    // nx_bestpath_elim: compare only with the paths still in play (same as xray-core.js)
    var chain = [], medSkipped = false, alive = group;
    for (var c = 0; c < _BGP_CRIT.length; c++) {
      var crit = _BGP_CRIT[c];
      if (crit.key === 'peer' && alive.some(function (r) { return crit.val(r) === null; })) break;   /* nx_peer_type: not in the data -> assert nothing */
      var bv = crit.val(best), cohort = alive;
      if (crit.key === 'metric') {
        var bAS = _bNbrAS(best); cohort = alive.filter(function (r) { return _bNbrAS(r) === bAS; });
        if (cohort.length < 2) { var anyDiff = alive.some(function (r) { return r !== best && crit.val(r) !== bv; });
          chain.push({ crit: crit, bestVal: bv, cmpVal: anyDiff ? null : bv, status: anyDiff ? 'skip' : 'tie' }); if (anyDiff) medSkipped = true; continue; }
      }
      var cmp = null; cohort.forEach(function (r) { if (r === best) return; var v = crit.val(r); cmp = (cmp === null) ? v : (crit.dir > 0 ? Math.max(cmp, v) : Math.min(cmp, v)); });
      if (cohort.every(function (r) { return crit.val(r) === bv; })) { chain.push({ crit: crit, bestVal: bv, cmpVal: cmp, status: 'tie' }); continue; }
      if (!cohort.every(function (r) { return r === best || (crit.dir > 0 ? bv >= crit.val(r) : bv <= crit.val(r));   /* nx_bestpath_elim: only a better path makes it ambiguous */ })) {
        chain.push({ crit: crit, bestVal: bv, cmpVal: cmp, status: 'amb' }); return { kind: 'ambiguous', best: best, chain: chain, col: null };
      }
      if (cohort.some(function (r) { return r !== best && crit.val(r) === bv; })) {
        alive = cohort.filter(function (r) { return crit.val(r) === bv; }); chain.push({ crit: crit, bestVal: bv, cmpVal: bv, status: 'tie' }); continue; }
      chain.push({ crit: crit, bestVal: bv, cmpVal: cmp, status: 'win' });
      return { kind: 'decided', best: best, chain: chain, criterion: crit, bestVal: bv, cmpVal: cmp, col: crit.col };
    }
    return { kind: medSkipped ? 'medskip' : 'tie', best: best, chain: chain, col: null };
  }
  function _bgpChain(chain) {
    if (!chain || !chain.length) return '';
    var parts = chain.map(function (st) {
      var op = st.crit.dir > 0 ? '>' : '<';
      if (st.status === 'skip') return '<span class="bgp-step-tie">' + st.crit.label + ' (skipped: diff AS)</span>';
      if (st.status === 'tie') { var t = (st.crit.key === 'origin' || st.crit.noVal) ? (st.crit.label + ' (tie)') : (st.crit.label + ' ' + st.bestVal + '=' + st.cmpVal); return '<span class="bgp-step-tie">' + t + '</span>'; }
      var txt = (st.crit.key === 'origin' || st.crit.noVal) ? st.crit.label : (st.crit.label + ' ' + st.bestVal + op + st.cmpVal);
      return '<span class="bgp-step-' + (st.status === 'win' ? 'win' : 'amb') + '">' + txt + (st.status === 'win' ? ' ✅' : ' ?') + '</span>';
    });
    return '<div class="bgp-chain">' + parts.join(' → ') + '</div>';
  }
  function _esc(v) {   // router-supplied text (prefix, next hop, AS path, node name) -> HTML text / attribute value
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function _bgpReason(p, dec) {
    if (!dec) return '';
    var pH = _esc(p);
    if (dec.kind === 'nobest') return '<div class="bgp-reason bgp-reason-note">◦ ' + pH + ' → no valid path</div>';
    if (dec.kind === 'single') {
      var nxBadN = (dec._grp || []).filter(function (r) { return r && r.valid === false; }).length;   // nx_bgp_all_invalid: same wording as xray-core.js when invalid siblings are in the same table row group
      return nxBadN ? '<div class="bgp-reason bgp-reason-note">★ ' + pH + ' → <b>only usable path</b></div>' : '<div class="bgp-reason bgp-reason-note">★ ' + pH + ' → <b>only path</b> (no alternatives)</div>';
    }
    if (dec.kind === 'local') return '<div class="bgp-reason bgp-reason-note">★ ' + pH + ' → <b>locally originated</b> (always preferred)</div>';
    var ch = _bgpChain(dec.chain);
    if (dec.kind === 'decided') {
      var op = dec.criterion.dir > 0 ? '>' : '<';
      var cmp = (dec.criterion.key !== 'origin' && !dec.criterion.noVal && dec.cmpVal !== null) ? ' (' + dec.bestVal + ' ' + op + ' ' + dec.cmpVal + ')' : '';
      var href = _bgpTier3Href(p, (dec._grp || []));   // routes carried on dec._grp (set in _bgpBuildView)
      var btn = '<span class="bgp-crit-btn" role="button" tabindex="0" data-bgp-crit>' + dec.criterion.label + '</span>';
      // pop is the IMMEDIATE next sibling of .bgp-reason (the delegated handler resolves it that way);
      // the inline chain summary follows the pop.
      return '<div class="bgp-reason">★ ' + pH + ' → best path by ' + btn + cmp + '</div>' + _bgpBracketPop(dec, href) + ch;
    }
    // (iii) A visible-attribute tie is decided by a step the table does not show. FRR (bgp_path_info_cmp):
    //   Peer Type (eBGP > iBGP) -> IGP metric -> Older Path (RFC 5004; only when BOTH paths are eBGP, skipped with
    //   `bgp bestpath compare-routerid`) -> Router ID (always). The oldest path can't be derived from a snapshot,
    //   so we name the FRR rule rather than assert a specific winner.   /* nx_bp_tie_order (2026-11-09) */ (A backend that supplies selectionReason would
    //   state the exact reason.)
    // nx_frr_reason_small (2026-10-09): when the state carries FRR's own selectionReason for the best path
    //   (bgp_routes[].reason), name it instead of the generic tie-break rule. 'First path received' is not a decider.
    var _frB = dec.best || {}, _fr = (typeof _frB.reason === 'string' ? _frB.reason : (typeof _frB.sel_reason === 'string' ? _frB.sel_reason : '')).replace(/[<>&"']/g, '').trim();
    if (_fr && !/^(first path received|nothing to select)$/i.test(_fr)) {
      /* nx_ios_reason_label: IOS-XE prints no reason; the collector infers one from the printed columns -> say so, not "(FRR)" */
      var _frBy = _bgpIsIos() ? 'best path by <b>' + _fr + '</b> (inferred by network-xray from the IOS-XE table; IOS-XE does not report a reason)'
        : /^nothing left to compare$/i.test(_fr) ? 'no step decided (FRR: <b>' + _fr + '</b>)' : 'best path by <b>' + _fr + '</b> (FRR)';
      if (dec.kind === 'medskip') return '<div class="bgp-reason bgp-reason-note">★ ' + pH + ' → <b>MED not compared</b> (different neighbor AS) — ' + _frBy + '</div>' + ch;
      if (dec.kind === 'tie') return '<div class="bgp-reason bgp-reason-note">★ ' + pH + ' → all visible attributes equal — ' + _frBy + '</div>' + ch;
      return '<div class="bgp-reason bgp-reason-note">★ ' + pH + ' → ' + _frBy + '</div>' + ch;
    }
    var _rfc5004 = ' (<a class="bgp-rfc-link" href="https://www.rfc-editor.org/rfc/rfc5004" target="_blank" rel="noopener">RFC 5004</a>; Older Path is skipped with compare-routerid)';   /* nx_bp_tie_order */
    // nos_wording (2026-10-06): an IOS-XE node (state.nos = 'ios-xe', set by the IOS-XE collector) names
    //   IOS-XE. IOS-XE also runs eBGP > iBGP and IGP metric before Older Path, so it is worded like FRR:
    //   a step the table does not show, no single step asserted.   /* nx_ios_tie_unasserted (2026-11-12) */
    var _peerDone = (dec.chain || []).some(function (x) { return x.crit && x.crit.key === 'peer'; });   /* nx_peer_type: eBGP > iBGP compared and tied -> the next unshown step is IGP metric */
    var _tieBy = (_bgpIsIos() ? 'IOS-XE' : 'FRR') + ' decides by a step the table does not show (' + (_peerDone ? '' : 'eBGP &gt; iBGP &rarr; ') + 'IGP metric &rarr; Older Path, between eBGP paths only &rarr; Router ID)';   /* nx_bp_tie_order */
    if (dec.kind === 'medskip') return '<div class="bgp-reason bgp-reason-note">★ ' + pH + ' → <b>MED not compared</b> (different neighbor AS) — ' + _tieBy + _rfc5004 + '</div>' + ch;
    if (dec.kind === 'tie') return '<div class="bgp-reason bgp-reason-note">★ ' + pH + ' → all visible attributes equal — ' + _tieBy + _rfc5004 + '</div>' + ch;
    return '<div class="bgp-reason bgp-reason-note">★ ' + pH + ' → <b>no single decider</b> — lower-level tiebreak (a step the table does not show)</div>' + ch;
  }
  // --- Interactive decider: Tier2 popover (all decision steps) + Tier3 full-bracket link. ---
  // gallery is IIFE-private, so no inline onclick — the decision panel gets ONE delegated handler
  // (wired in _paintBgpTable); the HTML carries data-* attributes only.
  // Language: gallery has no lang variable (xrayI18nLang / _lang don't exist here); pages declare
  // <html lang>. Gallery pages are lang="en", so this returns 'en' for the OSS/Show HN default.
  function _bgpLang() {
    var l = (document.documentElement.getAttribute('lang') || 'en').toLowerCase();
    return l.indexOf('ja') === 0 ? 'ja' : 'en';
  }
  // nx_i18n_follow_page (2026-10-15): the engine (shared with a Japanese product) reads window._xrayLang in a few
  // places (e.g. the Best-Path popover's "See all decision steps" link). The product sets it; the OSS pages did not, so
  // those strings fell back to Japanese on English pages. Follow the page language (<html lang>, set by the toggle).
  try {
    if (!Object.getOwnPropertyDescriptor(window, '_xrayLang')) {
      Object.defineProperty(window, '_xrayLang', { configurable: true, get: function () { return _bgpLang(); }, set: function () {} });
    }
  } catch (e) {}
  // Tier3 link — relative URL to the standalone decision-bracket.html, data-driven via base64url.
  // Encoding matches decision-bracket.html's decoder exactly (btoa(unescape(encodeURIComponent))
  // + url-safe  ↔  decodeURIComponent(escape(atob(url-unsafe)))). Payload shape = Tier3 DEFAULT.
  function _bgpTier3Href(prefix, grp) {
    try {
      var routes = (grp || []).map(function (r, i) {
        return { id: String.fromCharCode(65 + i), via: 'via ' + (r.next_hop || r.nexthop || '?'), as: 'AS' + (_bNbrAS(r) || '?'),
          attrs: { weight: _bnum(r.weight, 0), localpref: _bnum(r.local_pref, 100),
            aspathlen: (typeof _xrayAsPathLen === 'function' ? _xrayAsPathLen(r.as_path) : (r.as_path ? r.as_path.split(/\s+/).filter(Boolean).length : 0))   /* nx_bestpath_fix */,
            origin: _bgpOriginChar(r.origin) || 'i', med: _bnum(r.metric, 0),
            ebgp: r.peer_type ? String(r.peer_type).toLowerCase() === 'ebgp' : (r.status || '').indexOf('i') < 0,   /* nx_peer_type: the collector's peer_type; else nx_bp_tie_order: 'i' in the status = learned over iBGP */
            routerid: r.router_id || '' } };   /* no made-up Router ID: the knockout stops instead */
      });
      var json = JSON.stringify({ prefix: prefix, routes: routes });
      var b64 = btoa(unescape(encodeURIComponent(json))).replace(/\+/g, '-').replace(/\//g, '_');
      return _apiBase + 'decision-bracket.html?d=' + b64 + '&lang=' + _bgpLang();   /* nx_api_bracket_base */
    } catch (e) { return _apiBase + 'decision-bracket.html?lang=' + _bgpLang(); }
  }
  // Tier2 popover markup — each decision step (win / tie / skipped) + a link to the Tier3 bracket.
  function _bgpBracketPop(dec, tier3Href) {
    var rows = (dec.chain || []).map(function (st) {
      var op = st.crit.dir > 0 ? '&gt;' : '&lt;';
      if (st.status === 'win') {
        var vv = (st.crit.key === 'origin' || st.crit.noVal) ? '' : ('<b>' + st.bestVal + ' ' + op + ' ' + st.cmpVal + '</b> ');
        return '<div class="bp-row win"><span class="k">' + st.crit.label + '</span><span class="v">' + vv + '✅</span></div>';
      }
      var vtxt = (st.crit.key === 'origin' || st.crit.noVal || st.status === 'skip') ? (st.status === 'skip' ? '(skipped)' : '=') : (st.bestVal + ' = ' + st.cmpVal);
      return '<div class="bp-row tie"><span class="k">' + st.crit.label + '</span><span class="v">' + vtxt + '</span></div>';
    }).join('');
    var head = dec.criterion.noVal ? dec.criterion.label : dec.criterion.label + ' (' + dec.bestVal + ' ' + (dec.criterion.dir > 0 ? '&gt;' : '&lt;') + ' ' + dec.cmpVal + ')';
    var more = _bgpLang() === 'en' ? 'See all decision steps' : '判定の全ステップを見る';
    return '<div class="de-bgp-bracket-pop" data-bgp-pop>' +
      '<div class="bp-h">' + head + '<button type="button" class="bp-x" data-bgp-x title="close (ESC)">✕</button></div>' +
      rows +
      '<a class="bp-more" href="' + tier3Href + '" target="_blank" rel="noopener" data-bgp-more>' + more + stepsMark() + '</a>' +
      '</div>';
  }
  /* nx_steps_in_frame (v1.7): "See all decision steps" opens decision-bracket.html in a new window. In a frame (an MCP Apps
     host, ?embed=1) a new window is not allowed or not wanted, so the steps open over the picture instead, and the link
     has no new-window mark. In an MCP Apps host there is no URL: the page carries decision-bracket.html as text
     (window.__nxBracketHtml) and passes the query to it. */
  function _inFrame() { return !!(window.__nxMcpApp || (document.documentElement && document.documentElement.classList && document.documentElement.classList.contains('nx-embed'))); }
  function stepsMark() { return _inFrame() ? '' : ' ⧉'; }
  function openDecisionSteps(href) {
    href = String(href || '');
    if (!_inFrame()) { window.open(href, '_blank', 'noopener'); return; }
    var old = document.getElementById('nx-steps');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var box = document.createElement('div');
    box.id = 'nx-steps';
    box.setAttribute('role', 'dialog');
    box.style.cssText = 'position:fixed;left:3%;top:3%;width:94%;height:94%;z-index:2147483600;background:#0f1318;border:1px solid #26c6da;border-radius:8px;box-shadow:0 6px 30px rgba(0,0,0,.6);display:flex;flex-direction:column';
    var x = document.createElement('button');
    x.type = 'button';
    x.textContent = _bgpLang() === 'ja' ? '✕ 閉じる' : '✕ Close';
    x.style.cssText = 'align-self:flex-end;margin:6px 8px;background:#1c2736;color:#e8ecf0;border:1px solid #455a64;border-radius:4px;padding:3px 10px;cursor:pointer;pointer-events:auto';
    var f = document.createElement('iframe');
    f.setAttribute('title', 'Best-Path decision steps');
    f.style.cssText = 'flex:1;width:100%;border:0;border-top:1px solid #26323f';
    if (typeof window.__nxBracketHtml === 'string' && window.__nxBracketHtml) {
      var q = href.indexOf('?') >= 0 ? href.slice(href.indexOf('?')) : '', tag = 'scr' + 'ipt';
      f.srcdoc = window.__nxBracketHtml.replace('<head>', '<head><' + tag + '>window.__nxBracketSearch = ' + JSON.stringify(q).replace(/</g, '\\u003c') + ';</' + tag + '>');
    } else f.src = href;
    function close() { if (box.parentNode) box.parentNode.removeChild(box); document.removeEventListener('keydown', onKey); }
    function onKey(ev) { if (ev.key === 'Escape') close(); }
    x.onclick = close;
    document.addEventListener('keydown', onKey);
    box.appendChild(x); box.appendChild(f);
    document.body.appendChild(box);
  }
  window.xrayOpenDecisionSteps = openDecisionSteps;
  window.xrayDecisionStepsMark = stepsMark;
  function _closeBgpPop() {
    var o = document.querySelectorAll('.de-bgp-bracket-pop.open');
    for (var i = 0; i < o.length; i++) o[i].classList.remove('open');
    document.removeEventListener('click', _bgpOutside);
    document.removeEventListener('keydown', _bgpEsc);
  }
  function _bgpOutside(e) {
    if (!e.target.closest || (!e.target.closest('.de-bgp-bracket-pop') && !e.target.closest('[data-bgp-crit]'))) _closeBgpPop();
  }
  function _bgpEsc(e) { if (e.key === 'Escape') _closeBgpPop(); }
  // Single delegated handler on the (stable) decision panel — toggles the pop, closes on ✕ / outside
  // / ESC, opens the Tier3 link in a new tab. The pop is the immediate next sibling of .bgp-reason.
  function _bgpPanelClick(e) {
    var t = e.target;
    if (t.closest('[data-bgp-x]')) { e.stopPropagation(); _closeBgpPop(); return; }
    if (t.closest('[data-bgp-more]')) { e.preventDefault(); e.stopPropagation(); var a = t.closest('[data-bgp-more]'); openDecisionSteps(a.getAttribute('href') || ''); return; }
    var crit = t.closest('[data-bgp-crit]');
    if (crit) {
      e.stopPropagation();
      var reason = crit.closest('.bgp-reason');
      var pop = reason && reason.nextElementSibling && reason.nextElementSibling.hasAttribute('data-bgp-pop') ? reason.nextElementSibling : null;
      if (!pop) return;
      var open = pop.classList.contains('open');
      _closeBgpPop();
      if (!open) { pop.classList.add('open'); document.addEventListener('click', _bgpOutside); document.addEventListener('keydown', _bgpEsc); }
      return;
    }
    // Per-prefix accordion (Layout A): click a BGP-table route row → expand THAT prefix's decision
    // below its group (the accordion row itself has no data-bgp-prefix, so it never re-triggers).
    var prow = t.closest('tr[data-bgp-prefix]');
    if (prow) {
      var pp = prow.getAttribute('data-bgp-prefix');
      if (pp && pp !== _bgpSelPrefix) { _bgpSelPrefix = pp; _paintBgpTable(); }
    }
  }
  function _bgpPanelKey(e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var crit = e.target && e.target.closest && e.target.closest('[data-bgp-crit]');
    if (crit) { e.preventDefault(); _bgpPanelClick({ target: crit, stopPropagation: function () {}, preventDefault: function () {} }); }
  }
  // (iii) The full FRR default best-path order, shown under the decision. It surfaces the deeper
  //   criteria the top-5 heuristic never reaches — Older Path (RFC 5004; between eBGP paths only, skipped with
  //   `bgp bestpath compare-routerid`) before Router ID (always compared). The
  //   deciding step (derived here; FRR's selectionReason when a backend supplies one) is highlighted.
  var _BGP_FRR_ORDER = ['Weight', 'LocPrf', 'Local route', 'AS-Path', 'Origin', 'MED', 'eBGP&gt;iBGP', 'IGP metric', 'Older Path*', 'Router ID', 'Neighbor IP'];   /* nx_bp_tie_order: FRR bgp_path_info_cmp */
  // nos_wording (2026-10-06): Cisco IOS-XE best-path order (Weight → Local Pref → locally originated →
  //   AIGP → AS_PATH → Origin → MED → eBGP over iBGP → IGP metric → oldest eBGP path → Router ID → cluster list →
  //   neighbor address). Used only when the node's state says nos = 'ios-xe'; FRR nodes keep the FRR legend as-is.
  var _BGP_IOS_ORDER = ['Weight', 'LocPrf', 'Local origin', 'AIGP', 'AS-Path', 'Origin', 'MED', 'eBGP&gt;iBGP', 'IGP metric', 'Older Path*', 'Router ID', 'Cluster list', 'Neighbor IP'];
  // FRR selectionReason -> the step it names in _BGP_FRR_ORDER (highlighted when the attributes alone do not decide)
  var _BGP_FRR_REASON_STEP = { 'Weight': 'Weight', 'Local Pref': 'LocPrf', 'AS Path': 'AS-Path', 'Confederation based AS Path': 'AS-Path',
    'Origin': 'Origin', 'MED': 'MED', 'Peer Type': 'eBGP&gt;iBGP', 'Confed Peer Type': 'eBGP&gt;iBGP', 'IGP Metric': 'IGP metric',
    'Older Path': 'Older Path*', 'Router ID': 'Router ID', 'Neighbor IP': 'Neighbor IP', 'Local Route': 'Local route' };
  function _bgpFrrReasonStep(dec) {
    var b = (dec && dec.best) || {}, r = typeof b.reason === 'string' ? b.reason : (typeof b.sel_reason === 'string' ? b.sel_reason : '');
    return (!_bgpIsIos() && _BGP_FRR_REASON_STEP.hasOwnProperty(r.trim())) ? _BGP_FRR_REASON_STEP[r.trim()] : '';
  }
  function _bgpIsIos() { return !!(_lastState && /^ios/i.test(String(_lastState.nos || ''))); }
  function _bgpOrderLegend(primaryLabel) {
    var ios = _bgpIsIos();
    /* nx_bgp_legend_nos: only the two orders we know (FRR / IOS-XE); another NOS (e.g. srlinux) gets no legend rather than a wrong one */
    var _nos = String((_lastState && _lastState.nos) || '');
    if (!ios && _nos && !/^frr/i.test(_nos)) return '';
    var parts = (ios ? _BGP_IOS_ORDER : _BGP_FRR_ORDER).map(function (lbl) {
      return (primaryLabel && lbl === primaryLabel) ? '<span style="color:#ffd54f;font-weight:700">' + lbl + '</span>' : lbl;
    });
    var note = ios
      ? ((_bgpLang() === 'ja')
        ? '* Older Path は eBGP の経路どうしのみ（`bgp bestpath compare-routerid` 設定時は省いて Router ID）'
        : '* Older Path only between eBGP paths (skipped with `bgp bestpath compare-routerid`)')
      : ((_bgpLang() === 'ja')
        ? '* Older Path は eBGP の経路どうしのみ（`bgp bestpath compare-routerid` 設定時は省いて Router ID）'
        : '* Older Path only between eBGP paths (skipped with `bgp bestpath compare-routerid`)');   /* nx_bp_tie_order: same rule as IOS-XE (FRR bgp_path_info_cmp step 12) */
    var rfc = ' <a class="bgp-rfc-link" href="https://www.rfc-editor.org/rfc/rfc4271#section-9.1.2.2" target="_blank" rel="noopener">[RFC 4271 §9.1.2.2]</a>';
    return '<div class="bgp-legend" style="overflow-wrap:anywhere">Best-path order (' + (ios ? 'IOS-XE' : 'FRR') + ' default): ' + parts.join(' &rarr; ') + rfc
      + '<br><span style="opacity:.7">' + note + '</span></div>';
  }
  // Default prefix for the per-prefix accordion. Priority: a sticky user/prior selection → the
  // meta `key_prefix` flag (a lesson/scenario with a known answer prefix) → auto-pick the most
  // interesting prefix (>1 candidate resolved by a real decider / deeper tiebreak) → the first row.
  function _bgpResolveSel(order, groups) {
    if (_bgpSelPrefix && groups[_bgpSelPrefix]) return _bgpSelPrefix;
    var kp = (_lastConfig && _lastConfig.xray && _lastConfig.xray.key_prefix) || (_lastConfig && _lastConfig.key_prefix);
    if (kp && !groups[kp]) kp = order.filter(function (o) { return o.split('/')[0] === String(kp).split('/')[0]; })[0] || kp;   /* nx_bgp_prefixlen: key_prefix without/with length */
    if (kp && groups[kp]) { _bgpSelPrefix = kp; return kp; }
    for (var i = 0; i < order.length; i++) {
      var g = groups[order[i]];
      if (g.length > 1) { var d = _bgpDecision(g); if (d && d.kind !== 'nobest' && d.kind !== 'single' && d.kind !== 'local') { _bgpSelPrefix = order[i]; return order[i]; } }
    }
    _bgpSelPrefix = order[0] || null;
    return _bgpSelPrefix;
  }
  // Build the BGP Table with clickable per-prefix rows, and inline the SELECTED prefix's Best-Path
  // Decision as an amber box below its group (Layout A / accordion). The full FRR-order legend + RFC
  // is returned separately so the caller can show it ONCE at the panel bottom (prefix-independent).
  /* nx_bgp_prefixlen (2026-10-23): FRR's json gives "prefix" without the length (+ prefixLen); the collector adds prefixlen.
     Show and group by "net/len" so 203.0.113.0/24 and /25 are two prefixes. r.prefix itself is unchanged (checks read it). */
  function _bPfx(r) {
    var p = String(r.prefix || '');
    return (p && p.indexOf('/') < 0 && r.prefixlen != null && r.prefixlen !== '') ? p + '/' + r.prefixlen : p;
  }
  /* nx_bgp_table_data: the BGP table's content as plain data - internal use (gate tests, future tooling)
     only. _bgpBuildView, the function every caller uses, reads it to build the same HTML as before; nothing
     here is unified with xray-core.js or xray-node-panel.js (each keeps its own answer - a later step). */
  function _bgpTableData(routes) {
    var order = [], groups = {};
    var noMet = routes.every(function (r) { return !(r && r.metric); });
    routes.forEach(function (r) { var p = _bPfx(r); if (!groups[p]) { groups[p] = []; order.push(p); } groups[p].push(r); });
    var sel = _bgpResolveSel(order, groups);
    var out = { noMet: noMet, order: order, sel: sel, groups: {} };
    order.forEach(function (p) {
      var grp = groups[p];
      var nxOk = grp.filter(function (r) { return !(r && r.valid === false); });   // decide among usable paths only (same as xray-core.js)
      var dec = nxOk.length ? _bgpDecision(nxOk) : { kind: 'nobest' };   // nx_bgp_all_invalid: say "no valid path", not silence, when every route here is invalid (same as xray-core.js)
      var decCol = (dec && dec.kind === 'decided') ? dec.col : null;
      if (dec) dec._grp = grp;   // Tier3 href needs the candidate routes (min-diff: carry on dec)
      var isSel = (p === sel);
      var ec = (typeof _xrayEcmpOf === 'function') ? _xrayEcmpOf(grp) : null;
      var rows = grp.map(function (rt, gi) {
        var isBest = _bIsBest(rt), w = (rt.weight === 0 || rt.weight) ? rt.weight : '';
        var nh = rt.next_hop || rt.nexthop || '';
        var pathDisp = (rt.as_path || '') + (rt.origin ? ((rt.as_path ? ' ' : '') + rt.origin) : '');
        var locprfShown = (rt.local_pref != null && rt.local_pref !== '') ? rt.local_pref : null;
        return { route: rt, gi: gi, isBest: isBest, weightDisp: w, nexthop: nh, pathDisp: pathDisp, locprfShown: locprfShown };
      });
      out.groups[p] = { grp: grp, dec: dec, decCol: decCol, isSel: isSel, ec: ec, rows: rows };
    });
    return out;
  }
  function _bgpBuildView(routes) {
    var data = _bgpTableData(routes);
    var noMet = data.noMet, sel = data.sel;
    var html = '<table class="de-bgp-table"><thead><tr><th>St</th><th>Network</th><th>Next-Hop</th>' + (noMet ? '' : '<th>Metric</th>') + '<th>LocPrf</th><th>Weight</th><th>Path</th><th class="de-bgp-cx"></th></tr></thead><tbody>';
    var _primaryLabel = '';   // (iii) deciding criterion of the SELECTED prefix, highlighted in the legend
    var _ecAny = '', _ecN = 0, _ecMix = false;   /* nx_ecmp (+ nx_ecmp_polish) */
    data.order.forEach(function (p) {
      var g = data.groups[p];
      var grp = g.grp, dec = g.dec, decCol = g.decCol, isSel = g.isSel, _ec = g.ec;
      /* nx_ecmp (2026-10-23): ECMP paths in their own colours, "*=" for the multipath ones, the representative mark on the selected best */
      if (_ec) { _xrayEcmpCss(); var _ecK = Object.keys(_ec).length; if (_ecN && _ecN !== _ecK) _ecMix = true; _ecN = Math.max(_ecN, _ecK); if (isSel) _ecAny = 'sel'; else if (!_ecAny) _ecAny = 'on'; }
      if (isSel && dec && dec.kind === 'decided' && dec.criterion) _primaryLabel = dec.criterion.label;
      else if (isSel && dec && !_ec && (dec.kind === 'tie' || dec.kind === 'medskip')) _primaryLabel = _bgpFrrReasonStep(dec);
      g.rows.forEach(function (rowData) {
        var rt = rowData.route, gi = rowData.gi, isBest = rowData.isBest, w = rowData.weightDisp, nh = rowData.nexthop, pathDisp = rowData.pathDisp;
        var lpDisp = rowData.locprfShown != null ? _esc(rowData.locprfShown) : '<span class="bgp-default">100</span>';
        // Only the selected prefix shows the amber decider-cell highlight (it ties to the shown decision).
        function cell(name, val) {   /* nx_bgp_path_sub: Path cell marked for _xrayBgpFitPath (xray-core); Metric left out when empty for every route */
          if (name === 'metric' && noMet) return '';
          var c = (isSel && isBest && decCol === name ? 'bgp-decider' : '') + (name === 'path' ? ' de-bgp-pathc' : '');
          return '<td' + (c.trim() ? ' class="' + c.trim() + '"' : '') + '>' + val + '</td>'; }
        var cls = (isBest ? 'bgp-best' : '') + (isSel ? ' bgp-sel' : '');
        var _ecC = _ec && _ec[nh];   /* nx_ecmp */
        if (_ecC) cls += ' bgp-ecmp' + (isBest && isSel ? ' bgp-ecmp-repd' : '');
        var chev = (gi === 0) ? (isSel ? '▾' : '▸') : '';   // affordance on the group's first row
        html += '<tr class="' + cls.replace(/^\s+/, '') + '"' + (_ecC ? ' style="--nx-ecmp:' + _ecC + ';--nx-ecmp-bg:' + _xrayEcmpRgba(_ecC, 0.08) + '"' : '') + ' data-bgp-prefix="' + _esc(p) + '">' +
          '<td><span class="bgp-st">' + (_ecC ? (isBest ? '*&gt;' : '*=') : _esc(rt.status || (rt.best ? '*>' : '* '))) + '</span>' +
            (_ecC && isBest && isSel ? '<span class="bgp-ecmp-rep">' + (_bgpLang() === 'ja' ? '代表' : 'rep.') + '</span>' : '') + '</td>' +
          '<td>' + _esc(_bPfx(rt)) + '</td>' +
          '<td>' + _esc(nh) + '</td>' +
          cell('metric', _esc(rt.metric || '')) + cell('locprf', lpDisp) + cell('weight', _esc(w)) + cell('path', _esc(pathDisp)) +
          '<td class="de-bgp-cx">' + chev + '</td>' +
          '</tr>';
      });
      // accordion: decision box AFTER the group's last row (never between best/alt of the same prefix)
      if (isSel) html += '<tr class="de-bgp-accd"><td colspan="' + (noMet ? 7 : 8) + '"><div class="de-bgp-accd-box">' + (_ec ? _xrayEcmpReasonHtml(p, dec, grp, _ec) : _bgpReason(p, dec)) + '</div></td></tr>';
    });
    html += '</tbody></table>';
    if (_ecAny && typeof _xrayEcmpLegendHtml === 'function') html += _xrayEcmpLegendHtml(_ecAny === 'sel', _ecN, _ecMix);   /* nx_ecmp */
    return { table: html, legend: _bgpOrderLegend(_primaryLabel) };
  }
  function _bgpInjectCss() {
    if (document.getElementById('xray-bgp-decision-css')) return;
    var s = document.createElement('style'); s.id = 'xray-bgp-decision-css';
    s.textContent = '.bgp-chain{margin-top:3px;font-size:10px;color:#888;line-height:1.6;letter-spacing:0.2px}'
      + '.bgp-chain .bgp-step-tie{color:#6b7b8c}.bgp-chain .bgp-step-win{color:#ffd54f;font-weight:700}.bgp-chain .bgp-step-amb{color:#e0a060;font-weight:700}'
      + '.de-bgp-decision-panel .bgp-reason.bgp-reason-note{color:#7facc9}'
      + '.de-bgp-panel .de-bgp-table,.de-bgp-panel .de-bgp-table td{font-size:calc(12px * var(--xbgp-fs,1))}'
      + '.de-bgp-panel .de-bgp-table th{font-size:calc(11px * var(--xbgp-fs,1))}'
      + '.de-bgp-decision-panel .bgp-reason{font-size:calc(12px * var(--xbgp-fs,1))}'
      + '.de-bgp-decision-panel .bgp-chain,.de-bgp-decision-panel .bgp-legend{font-size:calc(10px * var(--xbgp-fs,1))}'
      // (iii) RFC links in the decision/legend: cyan + clickable. The engine's is-xray-mode pointer-events
      //   guard would otherwise disable them; a higher-specificity override re-enables just these links.
      + '.de-bgp-decision-panel .bgp-rfc-link,.de-bgp-decision-panel .bgp-legend a{color:#22d3ee!important;text-decoration:underline;pointer-events:auto!important;cursor:pointer!important}'
      // (iii)/#3 compact the decision panel so the tall full-FRR-order legend does not push its top up
      //   over the BGP Table's key 8.8.8.0 (LocPref 100 vs 50) row. Older Path/RFC stay INLINE (no
      //   hide-toggle) — just tighter type + spacing to reclaim vertical height (option A).
      + '.de-bgp-decision-panel .bgp-legend{font-size:calc(9px * var(--xbgp-fs,1));line-height:1.3;margin-top:4px}'
      + '.de-bgp-decision-panel .bgp-legend span{font-size:calc(8.5px * var(--xbgp-fs,1))}'
      + '.de-bgp-decision-panel .bgp-reason{margin:2px 0}'
      + '.de-bgp-decision-panel .bgp-chain{margin-top:2px;line-height:1.4}'
      // Decision panel position: keep it clear of the BGP Table box (both default to
      // left:calc(50%+100px); table top-anchored, decision bottom-anchored).
      // !important so it wins over the engine default AND the older JS measurement below (now inert).
      + '.xray-deep-engine .de-bgp-decision-panel,.dd-engine .de-bgp-decision-panel{top:auto!important;bottom:64px!important;z-index:40!important;left:calc(50% + 110px);right:auto}'
      // When the BGP Table is tall (>=5 routes, e.g. the best-path hero) the bottom-anchored decision
      // panel would ride up into the table's last row. Drop it lower so the two panels stay clear.
      // Scoped to >=5 rows via :has() so the common 2-4 route demos are untouched. !important to win
      // over the bottom:64px rule above (both !important -> higher specificity of :has wins).
      + '.xray-deep-engine:has(.de-bgp-rows tr:nth-child(5)) .de-bgp-decision-panel,.dd-engine:has(.de-bgp-rows tr:nth-child(5)) .de-bgp-decision-panel{bottom:24px!important}'
      + '.xbgp-fs-ctl{float:right;font-weight:400}'
      + '.xbgp-fs-ctl button{background:#16202b;color:#9fb6c2;border:1px solid #2b3a44;border-radius:3px;font-size:11px;line-height:1;padding:1px 6px;margin-left:3px;cursor:pointer}'
      + '.xbgp-fs-ctl button:hover{color:#cfe8ee;border-color:#4dd0e1}'
      // --- interactive decider: clickable criterion + Tier2 bracket popover ---
      + '.de-bgp-decision-panel .bgp-crit-btn{color:#ffd54f;cursor:pointer;border-bottom:1.5px dashed #ffd54f;padding:0 1px;font-weight:800}'
      + '.de-bgp-decision-panel .bgp-crit-btn::after{content:" \\25BE";font-size:0.85em}'
      + '.de-bgp-decision-panel .bgp-crit-btn:hover,.de-bgp-decision-panel .bgp-crit-btn:focus-visible{background:rgba(255,213,79,0.16);border-radius:4px;outline:none}'
      + '.de-bgp-bracket-pop{position:relative;z-index:2;margin-top:8px;background:#0c1a28;border:1px solid rgba(255,213,79,0.55);border-radius:8px;padding:8px 10px;display:none;box-shadow:0 8px 24px -10px rgba(0,0,0,0.8)}'
      + '.de-bgp-bracket-pop.open{display:block}'
      + '.de-bgp-bracket-pop .bp-h{display:flex;align-items:center;font-size:11px;font-weight:700;color:#ffd54f;margin-bottom:6px}'
      + '.de-bgp-bracket-pop .bp-x{margin-left:auto;cursor:pointer;color:#8fb0c8;border:none;background:transparent;font-size:13px;line-height:1;padding:0 2px}'
      + '.de-bgp-bracket-pop .bp-x:hover{color:#ff4d4d}'
      + '.de-bgp-bracket-pop .bp-row{display:flex;justify-content:space-between;gap:14px;font-size:11px;padding:2px 2px;font-variant-numeric:tabular-nums}'
      + '.de-bgp-bracket-pop .bp-row .k{color:#8fb0c8}'
      + '.de-bgp-bracket-pop .bp-row.tie .v{color:#6b7b8c}'
      + '.de-bgp-bracket-pop .bp-row.win{background:rgba(57,255,20,0.08);border-radius:4px}'
      + '.de-bgp-bracket-pop .bp-row.win .v b{color:#00e5ff}'
      + '.de-bgp-bracket-pop .bp-more{display:block;margin-top:8px;padding-top:7px;border-top:1px dashed rgba(255,213,79,0.25);font-size:11px;color:#00e5ff;text-decoration:none;font-weight:700}'
      + '.de-bgp-bracket-pop .bp-more:hover{text-decoration:underline}'
      // belt-and-suspenders: _ensureInteractive already re-enables all a/button at (2,14,2); these
      // explicit rules document intent for the pop controls (the real cascade winner is that rule).
      + '.is-xray-mode .de-bgp-decision-panel a.bp-more{pointer-events:auto!important}'
      + '.is-xray-mode .de-bgp-decision-panel button.bp-x{pointer-events:auto!important}';
    // --- Layout A (per-prefix accordion): the decision now renders INSIDE the BGP Table panel. These
    //   rules (a) make route rows clickable + highlight the selected prefix, (b) draw the amber BOX
    //   around the expanded decision, (c) re-scope the decision text/crit-btn/legend styling (which was
    //   .de-bgp-decision-panel-only) to .de-bgp-panel. The old decision panel is now hidden/unused.
    s.textContent += '.de-bgp-panel .de-bgp-table tbody tr[data-bgp-prefix]{cursor:pointer}'
      + '.de-bgp-panel .de-bgp-table tbody tr[data-bgp-prefix]:hover td{background:rgba(var(--xto-link-rgb,0,229,255),0.08)}'
      + '.de-bgp-panel .de-bgp-table tr.bgp-sel td{background:rgba(255,213,79,0.08)}'
      + '.de-bgp-panel .de-bgp-table tr.bgp-sel td:first-child{box-shadow:inset 3px 0 0 #ffd54f}'
      + '.de-bgp-panel .de-bgp-table td.de-bgp-cx{color:rgba(var(--xto-link-rgb,0,229,255),0.4);text-align:right;padding-right:0;width:1em}'
      + '.de-bgp-panel .de-bgp-table tr.bgp-sel td.de-bgp-cx{color:#ffd54f}'
      + '.de-bgp-panel .de-bgp-table tr.de-bgp-accd td{padding:0!important;border:0!important;background:transparent!important;white-space:normal}'
      + '.de-bgp-panel .de-bgp-accd-box{border:1px solid #ffd54f;border-radius:6px;background:rgba(255,213,79,0.06);padding:7px 11px;margin:4px 0 7px;box-shadow:0 0 10px rgba(255,213,79,0.12)}'
      + '.de-bgp-panel .bgp-reason{font-size:calc(12px * var(--xbgp-fs,1));margin:1px 0;color:#dcefff}'
      + '.de-bgp-panel .bgp-reason.bgp-reason-note{color:#cfe6f2}'
      + '.de-bgp-panel .bgp-reason b{color:#fff}'
      + '.de-bgp-panel .bgp-chain{font-size:calc(10px * var(--xbgp-fs,1))}'
      + '.de-bgp-panel .bgp-crit-btn{color:#ffd54f;cursor:pointer;border-bottom:1.5px dashed #ffd54f;padding:0 1px;font-weight:800}'
      + '.de-bgp-panel .bgp-crit-btn::after{content:" \\25BE";font-size:0.85em}'
      + '.de-bgp-panel .bgp-crit-btn:hover,.de-bgp-panel .bgp-crit-btn:focus-visible{background:rgba(255,213,79,0.16);border-radius:4px;outline:none}'
      + '.de-bgp-panel .bgp-rfc-link,.de-bgp-panel .bgp-legend a{color:#22d3ee!important;text-decoration:underline;pointer-events:auto!important;cursor:pointer!important}'
      + '.de-bgp-panel .de-bgp-legend-host{margin-top:8px;padding-top:7px;border-top:1px dashed rgba(var(--xto-link-rgb,0,229,255),0.25)}'
      + '.de-bgp-panel .bgp-legend{font-size:calc(9px * var(--xbgp-fs,1));line-height:1.35;overflow-wrap:anywhere}'
      + '.de-bgp-panel .bgp-legend span{font-size:calc(8.5px * var(--xbgp-fs,1))}'
      + '.is-xray-mode .de-bgp-panel a.bp-more{pointer-events:auto!important}'
      + '.is-xray-mode .de-bgp-panel button.bp-x{pointer-events:auto!important}';
    document.head.appendChild(s);
  }
  function _paintBgpTable() {
    // Layout A: the per-prefix decision now lives INSIDE the BGP Table panel (accordion), so the old
    // standalone decision panel is no longer used — hide it if a prior render left one around.
    var dOld = document.getElementById('de-bgp-decision-panel');
    if (dOld) dOld.style.display = 'none';
    var panel0 = document.getElementById('de-bgp-panel');
    if (!_bgpSrc) { if (panel0) panel0.style.display = 'none'; return; }
    var re = document.getElementById('de-re-panel');
    if (!re || !re.parentElement) return;   // cylinder not rendered yet
    _bgpInjectCss();
    var tgt = (window._xrayTargetNode || 'topo-node-r1').replace('topo-node-', '');
    if (_bgpSelTgt !== tgt) { _bgpSelPrefix = null; _bgpSelTgt = tgt; }   // fresh selection per target
    var panel = panel0;
    if (!panel) { panel = document.createElement('div'); panel.className = 'de-panel de-bgp-panel'; panel.id = 'de-bgp-panel'; re.parentElement.appendChild(panel); }
    panel.style.display = '';
    // Delegated handler — decider popovers AND per-prefix row selection — wired once on the stable
    // table panel (both live here now, and it survives innerHTML repaints).
    if (!panel._bgpWired) { panel._bgpWired = true; panel.addEventListener('click', _bgpPanelClick); panel.addEventListener('keydown', _bgpPanelKey); }
    // Don't wipe an open decider popover on a poll tick (it now lives in this panel).
    if (document.querySelector('.de-bgp-bracket-pop.open')) { _bgpFontInit(); return; }
    var rows = _bgpRows(), body, legend = '';
    if (!rows || !rows.length) {
      body = (_lastState && _lastState.is_established === true)   /* nx_noroutes_up (2026-10-23): up but 0 routes != not established */
        ? '<div class="de-dim">no routes received<br>(BGP session is up)</div>'
        : '<div class="de-dim">no routes<br>(BGP session not established)</div>';
    } else {
      var view = _bgpBuildView(rows); body = view.table; legend = view.legend;   // table + inline decision
    }
    panel.innerHTML = '<div class="de-title">BGP Table (' + _esc(tgt) + ')<span class="xbgp-fs-ctl">'
      + '<button data-fs="dn" title="smaller text">A−</button><button data-fs="up" title="larger text">A+</button></span></div>'
      + '<div class="de-bgp-rows">' + body + '</div>'
      + (legend ? '<div class="de-bgp-legend-host">' + legend + '</div>' : '');
    _bgpFontInit();
    var de = document.querySelector('.xray-deep-engine'); if (de) de.style.setProperty('--xbgp-fs', window.__xbgpFs || 1);
    if (window._xrayBgpFitPath) window._xrayBgpFitPath();   /* nx_bgp_path_sub */
  }
  function _bgpFontInit() {
    if (window.__xbgpFsInit) return; window.__xbgpFsInit = true; if (window.__xbgpFs == null) window.__xbgpFs = 1;
    document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest && e.target.closest('.xbgp-fs-ctl button'); if (!b) return;
      window.__xbgpFs = Math.max(0.7, Math.min(1.5, (window.__xbgpFs || 1) + (b.getAttribute('data-fs') === 'up' ? 0.1 : -0.1)));
      var de = document.querySelector('.xray-deep-engine'); if (de) de.style.setProperty('--xbgp-fs', window.__xbgpFs);
      if (window._xrayBgpFitPath) window._xrayBgpFitPath();   /* nx_bgp_path_sub: re-fit at the new text size */
      // (decision panel position is CSS-driven now — no re-measure needed on font change)
    });
  }

  // DeepDive — the "inside the router" cylinder view (forwarding plane, OSPF/BGP
  // processor, hello/ping beams). The engine renders it from the same config; it stays
  // hidden until deep mode is on, and applyState() drives it just like the overview.
  /* nx_facade_deep_rebuild (2026-10-09): the engine builds the cylinder from the CURRENT state's protocols
     (__xrayDeriveProto(window._lastXrayState)). renderTopology() builds it before any state arrives, so it came
     out protocol-less (no OSPF/BGP tunnel, processor or LSDB). Remember what it was built with; applyState()
     rebuilds it once when the state's protocols differ. */
  var _deepBuilt = null;   // { config, targetId, sig }
  function _protoSig(st) {
    try { return typeof window.__xrayDeriveProto === 'function' ? JSON.stringify(window.__xrayDeriveProto(st || {})) : ''; } catch (e) { return ''; }
  }
  function _renderDeepEngine(config, targetId) {
    if (typeof window.xrayRenderDeepEngine !== 'function') return;
    var de = document.querySelector('.xray-deep-engine');
    if (de) de.innerHTML = window.xrayRenderDeepEngine(config, targetId);
    _deepBuilt = de ? { config: config, targetId: targetId, sig: _protoSig(window._lastXrayState) } : null;
  }
  function _rebuildDeepFor(state) {
    if (!_deepBuilt) return;
    var sig = _protoSig(state);
    if (!sig || sig === _deepBuilt.sig) return;
    var prev = window._lastXrayState;
    window._lastXrayState = state;           // the builder reads the protocols from here
    try { _renderDeepEngine(_deepBuilt.config, _deepBuilt.targetId); } finally { window._lastXrayState = prev; }
    _relabelClose();
    if (document.body.classList.contains('is-xray-deep')) _driveUnified();   // keep the radial overlay when already open
  }
  // Zoom from the topology overview into the target router's cylinder.
  // Notify host pages (e.g. to sync a toggle button) however the DeepDive was opened/closed
  // — explicit button, target-router click, or the cylinder's built-in ✕.
  function _emitDeep(open) {
    try { document.dispatchEvent(new CustomEvent('xraycore:deepdive', { detail: { open: open } })); }
    catch (e) {}
  }
  // The engine's built-in cylinder close button ships a Japanese label ("✕ 閉じる").
  // For a language-neutral standalone library, relabel it to English. (the full product is unaffected —
  // it doesn't use this facade.) Idempotent; safe to call whenever the cylinder (re)renders.
  function _relabelClose() {
    /* nx_close_lang (v1.9.3): English, or Japanese on a Japanese page (html lang / the page's switch) */
    var ja = (document.documentElement.getAttribute('lang') || '') === 'ja' || window._xrayLang === 'ja';
    var label = '&#10005; <span class="xfc-t">' + (ja ? '閉じる' : 'Close') + '</span>';
    var btns = document.querySelectorAll('.xray-focus-close');
    for (var i = 0; i < btns.length; i++) if (btns[i].innerHTML !== label) btns[i].innerHTML = label;
  }

  // --- i18n: translate the engine's remaining built-in Japanese UI to English at runtime.
  // The engine (xray-core.js) is shared with a Japanese product; this facade
  // replaces Japanese DOM text/title strings via the window.xrayI18n dictionary (load xray-i18n.js).
  // No-op if absent. The full product does not use this facade.
  var _i18nKeys = null, _i18nObserver = null;
  var _i18nRe = /[①-⓿★☆✕　-ヿ㐀-鿿＀-￯]/;
  function _i18nReplace(s) {
    var d = window.xrayI18n, i, k;
    for (i = 0; i < _i18nKeys.length; i++) { k = _i18nKeys[i]; if (s.indexOf(k) >= 0) s = s.split(k).join(d[k]); }
    return s;
  }
  /* nx_ja_headings (v1.4.2): the engine writes its panel headings in English in both languages (the Japanese product
     keeps them so). On the 日本語 toggle these pages show them in Japanese: only a text node that is exactly one of
     these (protocol words - OSPF, LSDB, Full, Established - stay English; router output is never a whole match). The
     English is kept on the node and put back on the English toggle. */
  var _JA_HEADINGS = [
    { en: 'Router — Internal View', ja: 'ルータの中' },
    { en: 'Routing table', ja: '経路表' }, { en: 'BGP Table', ja: 'BGP の表' }, { en: 'Best-Path Decision', ja: '最良経路の決め方' },
    { en: 'No routes', ja: '経路なし' }, { en: 'Skin preset', ja: 'スキン' },
    { en: 'Open full editor →', ja: 'エディタで細かく変える →' }, { en: '🎨 Skin', ja: '🎨 スキン' },   /* nx_skin_ja (v1.9.3): the Skin menu */
    { en: 'Flat / Docs', ja: 'フラット / 文書' }, { en: 'Accessible', ja: '見やすさ重視' }, { en: 'Light', ja: '明るい' }
  ];
  function _jaHeading(t) {
    var k = String(t == null ? '' : t).trim(), i;
    for (i = 0; i < _JA_HEADINGS.length; i++) if (_JA_HEADINGS[i].en === k) return String(t).replace(k, _JA_HEADINGS[i].ja);
    return null;
  }
  function _textNodes(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), out = [], n;
    while ((n = w.nextNode())) out.push(n);
    return out;
  }
  function _localizeHeadings(root, ja) {
    var nodes = _textNodes(root), i, j;
    for (i = 0; i < nodes.length; i++) {
      if (ja) { j = _jaHeading(nodes[i].nodeValue); if (j != null) { nodes[i].__nxEn = nodes[i].nodeValue; nodes[i].nodeValue = j; } }
      else if (nodes[i].__nxEn != null) { nodes[i].nodeValue = nodes[i].__nxEn; nodes[i].__nxEn = null; }
    }
  }
  function _localize(root) {
    var d = window.xrayI18n;
    if (!d) return;
    if (root !== null && (root || document.body) && (root || document.body).querySelectorAll) _localizeHeadings(root || document.body, _bgpLang() === 'ja');
    if (_bgpLang() === 'ja') return;   // nx_i18n_follow_page: the 日本語 toggle keeps the engine's own Japanese
    if (!_i18nKeys) _i18nKeys = Object.keys(d).sort(function (a, b) { return b.length - a.length; });
    root = root || document.body;
    if (!root || !root.querySelectorAll) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), nodes = [], n;
    while ((n = w.nextNode())) nodes.push(n);
    for (var i = 0; i < nodes.length; i++) {
      var t = nodes[i].nodeValue;
      if (t && _i18nRe.test(t)) { var nt = _i18nReplace(t); if (nt !== t) nodes[i].nodeValue = nt; }
    }
    var els = root.querySelectorAll('[title]');
    for (var j = 0; j < els.length; j++) {
      var ti = els[j].getAttribute('title');
      if (ti && _i18nRe.test(ti)) { var x = _i18nReplace(ti); if (x !== ti) els[j].setAttribute('title', x); }
    }
  }
  function _localizeLive() {
    if (!window.xrayI18n) return;
    _localize(document.body);
    if (_i18nObserver || typeof MutationObserver !== 'function') return;
    _i18nObserver = new MutationObserver(function () {
      _i18nObserver.disconnect();
      _localize(document.body);
      _i18nObserver.observe(document.body, { childList: true, subtree: true, characterData: true });
    });
    _i18nObserver.observe(document.body, { childList: true, subtree: true, characterData: true });
    // the language toggle only sets <html lang>: follow it (nx_ja_headings)
    try { new MutationObserver(function () { _localize(document.body); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] }); } catch (e) {}
  }

  // Drive the unified radial DeepDive overlay for radial-capable configs. A config is
  // radial-capable when it carries node positions (config.positions from a .clab.yml graph,
  // used for real per-link bearings) or is flagged deep_engine:'unified' (canonical even fan).
  // The full product drives this from a live poll; this static facade kicks it once, after the
  // zoom settles (is-xray-deep applied), so node-click DeepDive renders the radial engine.
  function _driveUnified() {
    try {
      var cfg = _lastConfig || window._scenarioConfig || {};
      var capable = (cfg.positions && Object.keys(cfg.positions).length) ||
        (cfg.xray && cfg.xray.deep_engine === 'unified') || cfg.deep_engine === 'unified';
      if (!capable) return;
      setTimeout(function () {
        try {
          // The engine helpers look the container up by id; demos mark it with the class only, so give it the id.
          var de = document.querySelector('.xray-deep-engine');
          if (de && !de.id) de.id = 'xray-deep-engine';
          if (typeof window._xrayUnifiedMount === 'function') window._xrayUnifiedMount(cfg);
          window._xrayUnifiedLastSig = null;
          if (typeof window._xrayRenderUnifiedLive === 'function') window._xrayRenderUnifiedLive(window._lastXrayState || {});
        } catch (e) {}
      }, 560);
    } catch (e) {}
  }

  function openDeepDive() {
    document.body.classList.add('is-xray-mode');
    if (typeof window.xrayDeepDiveZoomIn === 'function') window.xrayDeepDiveZoomIn();
    else document.body.classList.add('is-xray-deep');
    _relabelClose();    // English close label
    _paintBgpTable();   // Seam C: (re)inject the BGP table now the cylinder is open
    _localize(document.body);
    _driveUnified();    // radial engine for capable configs (positions / deep_engine:'unified')
    _emitDeep(true);
  }
  // Zoom back out to the overview.
  function closeDeepDive() {
    if (typeof window.xrayDeepDiveClose === 'function') window.xrayDeepDiveClose();
    else document.body.classList.remove('is-xray-deep');
    _emitDeep(false);
  }
  // The cylinder carries a built-in "✕ 閉じる" button that calls closeXrayDeep().
  window.closeXrayDeep = closeDeepDive;

  // Re-target the DeepDive cylinder to ANY node and open it (overview lives in another
  // graph tool, X-Ray provides per-node DeepDive). Lets a host page do node-click → look inside
  // that node, without re-rendering the overview. `state` is that node's snapshot (the caller
  // supplies it — e.g. a per-node collector or the clab bridge); pure, no server fetch.
  // The engine's deep renderer already takes a target id (xrayRenderDeepEngine(config, nodeId))
  // and reads window._xrayTargetNode, so this is a thin re-point + applyState + open.
  function openDeepDiveFor(nodeId, state) {
    if (!nodeId) return;
    if (!_lastConfig) throw new Error('xrayCore: call renderTopology() before openDeepDiveFor()');
    // The engine's deep renderer + zoom are target-centric: the cylinder must be built from a
    // config whose target IS this node (forceTarget), else the zoom can't bind and stays closed.
    var cfg = _lastConfig;
    if (!(cfg.nodes || []).some(function (n) { return n.id === nodeId && n.target; })) {
      cfg = JSON.parse(JSON.stringify(_lastConfig));
      (cfg.nodes || []).forEach(function (n) { n.target = (n.id === nodeId); });
    }
    window._xrayTargetNode = 'topo-node-' + nodeId;
    _renderDeepEngine(cfg, nodeId);           // (re)build the cylinder for this node
    if (state) applyState(state);             // drive its internals (also repaints BGP table + i18n)
    openDeepDive();
  }

  // nx_holo_panel_dodge: the [[Process]] panel (#xray-holo-panel) sits at a fixed spot (its page's own
  // CSS: top-right on the paste/gallery pages via #demo-wrap, top-left by default elsewhere) - that only
  // holds when the diagram stays narrow enough to clear it. A long link label, more neighbors, or a
  // narrow viewport alone can grow or shift a node box into it. Rather than guess a safe width or label
  // length in advance, re-measure the real boxes after every render/state update and on every resize,
  // and move the panel below the diagram (centered) whenever it would actually overlap - the fixed spot
  // only when it does not, and also the fixed spot when the diagram's own container cannot actually show
  // the panel once moved (see nx_holo_panel_revert_if_clipped below). One shared place for every page
  // that renders a topology through this facade (was duplicated per-page in frr-paste.html before
  // v1.9.7).
  // nx_holo_panel_inline_important: the move is applied as inline styles with 'important' priority, not
  // through a CSS class + rule - a page's own positioning rule (e.g. `#demo-wrap .xray-holo-panel{top:
  // 12px!important;right:14px!important;left:auto!important}`) is itself !important, and beats a class
  // rule on specificity alone (an ID beats any number of classes, !important or not) - checked: with a
  // class-based rule instead, the class got added but the panel visually stayed put. An inline
  // !important declaration always wins over any stylesheet rule regardless of specificity, so this is
  // the one way to move it that works on every page no matter what positioning CSS it ships with. The
  // 'holo-below' class is still added/removed as a plain marker (tests/future CSS can still key off it).
  function _fitHoloPanel() {
    var panel = document.getElementById('xray-holo-panel');
    var topoHost = _topoHost;
    if (!panel || !topoHost) return;
    // nx_holo_panel_freeze_measure: .xray-holo-panel carries `transition:all 0.5s` - toggling the class
    // and reading getBoundingClientRect() right after can return a position mid-transition instead of
    // where the panel will actually rest, both on the first render and on a later resize (e.g. rotating
    // a phone). Freeze the transition while measuring and deciding, then restore it so the real move
    // still animates for the reader.
    var prevTransition = panel.style.getPropertyValue('transition');
    panel.style.setProperty('transition', 'none');
    panel.classList.remove('holo-below');
    ['top', 'right', 'left', 'transform', 'max-width'].forEach(function (p) { panel.style.removeProperty(p); });
    // nx_holo_panel_clear_frame_first: also drop any extra room a previous call added below the topo
    // host before measuring the boxes - on a later resize/state update, measuring while that room is
    // still there would read stale geometry instead of the diagram's real, current one.
    var spacer = document.getElementById('xray-holo-spacer');
    if (spacer) spacer.style.height = '0px';
    void panel.offsetHeight;   // flush layout so the next read reflects settled, non-animating geometry
    var panelRect = panel.getBoundingClientRect();
    // nx_holo_panel_all_boxes: check every node box, not just the last one in DOM order - a narrower
    // viewport can stack or reorder boxes so the last one in markup is not the lowest-hanging one.
    var boxes = topoHost.querySelectorAll('.topo-box');
    var overlaps = false, maxBottom = null;
    for (var i = 0; i < boxes.length; i++) {
      var r = boxes[i].getBoundingClientRect();
      if (maxBottom == null || r.bottom > maxBottom) maxBottom = r.bottom;
      if (!(r.right <= panelRect.left || r.left >= panelRect.right || r.bottom <= panelRect.top || r.top >= panelRect.bottom)) overlaps = true;
    }
    if (overlaps && maxBottom != null) {
      var parent = panel.offsetParent || topoHost;
      var parentRect = parent.getBoundingClientRect();
      var newTop = Math.round(maxBottom - parentRect.top + 14);
      panel.classList.add('holo-below');
      panel.style.setProperty('top', newTop + 'px', 'important');
      panel.style.setProperty('right', 'auto', 'important');
      panel.style.setProperty('left', '50%', 'important');
      panel.style.setProperty('transform', 'translateX(-50%)', 'important');
      panel.style.setProperty('max-width', '92%', 'important');
      void panel.offsetHeight;   // panel's box now reflects its (still frozen) below-the-diagram size
      var panelH = panel.getBoundingClientRect().height;
      // nx_holo_panel_grow_frame: moving the panel below the diagram can push it past the bottom of its
      // own container, overlapping whatever comes after it on the page - add room for it below. The
      // topo host commonly centers its own content, so growing the host itself (min-height, padding, or
      // its own align-items) would recentre the diagram *lower* inside the taller box - pushing the same
      // boxes right back down into the panel, and shifting link lines/labels off their boxes' centers
      // along the way (they are centered the same way). A plain sibling spacer, placed after the topo
      // host and outside its flexbox, adds the room in normal document flow without touching the host's
      // own box or alignment at all, so the diagram (boxes, lines, labels) stays exactly as it was.
      if (!spacer) {
        spacer = document.createElement('div');
        spacer.id = 'xray-holo-spacer';
        spacer.style.width = '100%';
        topoHost.parentNode.insertBefore(spacer, topoHost.nextSibling);
      }
      var neededTotal = newTop + panelH + 14;
      spacer.style.height = Math.max(0, Math.round(neededTotal - topoHost.getBoundingClientRect().height)) + 'px';
      // nx_holo_panel_revert_if_clipped (v1.9.7): the spacer only adds room in normal document flow - if
      // some ancestor between the panel and the page clips its own content (a fixed height, or anything
      // not tall enough, with overflow hidden/clip), growing the spacer does not make the clipped area
      // any bigger, and the moved panel is cut off below that ancestor's edge instead of overlapping a
      // box - worse for the reader than the overlap this whole dodge exists to avoid (checked: an
      // embedding host that fixes the topology container's height clips the moved panel this way).
      // Undo the move in that case: back to the original spot, overlapping as v1.9.5 always did - the
      // one place this dodge cannot help, rather than silently hiding part of the panel instead.
      void panel.offsetHeight;
      var movedRect = panel.getBoundingClientRect();
      var clipped = false;
      for (var anc = panel.parentElement; anc && anc !== document.documentElement; anc = anc.parentElement) {
        var ov = getComputedStyle(anc);
        if (ov.overflowY === 'hidden' || ov.overflowY === 'clip' || ov.overflow === 'hidden' || ov.overflow === 'clip') {
          var ancRect = anc.getBoundingClientRect();
          if (movedRect.bottom > ancRect.bottom + 1) { clipped = true; break; }
        }
      }
      if (clipped) {
        panel.classList.remove('holo-below');
        ['top', 'right', 'left', 'transform', 'max-width'].forEach(function (p) { panel.style.removeProperty(p); });
        spacer.style.height = '0px';
      }
    }
    if (prevTransition) panel.style.setProperty('transition', prevTransition); else panel.style.removeProperty('transition');
  }

  // Apply one state snapshot to the rendered view (see DATA-CONTRACT.md §4).
  function applyState(state) {
    if (typeof window.applyXrayState !== 'function') {
      throw new Error('xrayCore: call renderTopology() before applyState()');
    }
    _rebuildDeepFor(state);   /* nx_facade_deep_rebuild */
    window.applyXrayState(state);
    _lastState = state;
    _fitHoloPanel();   // content can change the panel's height/estimate lines - re-check after every state
    _paintBgpTable();   // Seam C: keep the BGP table in sync with the snapshot
    _localize(document.body);
    _maybeDeepLink();   // nx_deeplink: ?node= / ?deepdive=1 / ?prefix= once, after the first state is on screen
  }

  // Poll a fetcher for fresh data and apply it on an interval. Returns a stop() fn.
  // fetcher() -> (state | {state, topology, trace}) | Promise<...>.
  //   - bare state object        → applyState(state)            (single-snapshot feed)
  //   - {state, topology, trace} → setTopology/setTrace/applyState as present (full live snapshot,
  //     so the overview links/arrows update too — e.g. a NOC telemetry feed).
  function startPolling(fetcher, ms) {
    stopPolling();
    ms = ms || 3000;
    function tick() {
      Promise.resolve(fetcher()).then(function (r) {
        if (!r) return;
        if (r.topology || r.trace || r.state) {
          if (r.topology) setTopology(r.topology);
          if (r.trace) setTrace(r.trace);
          if (r.state) applyState(r.state);
        } else {
          applyState(r);  // bare state (backward compatible)
        }
      }).catch(function () {});
    }
    tick();
    _pollTimer = setInterval(tick, ms);
    return stopPolling;
  }
  function stopPolling() {
    if (_pollTimer) { clearInterval(_pollTimer); _pollTimer = null; }
  }

  // Draw the topology into `selector` and wire the engine to it.
  //   config         — see DATA-CONTRACT.md §3 (nodes / networks / xray / topology_type)
  //   opts.theme     — 'troubleshoot' (default) | 'capture' | 'destroy'
  //   opts.topology  — Seam A static topology snapshot (optional)
  //   opts.trace     — Seam B static traceroute (optional)
  //   opts.interactive — keep router→terminal (ttyd) links live (default: false, links inert)
  // Returns a view: { applyState, setTopology, setTrace, startPolling, stopPolling, target }.
  function renderTopology(selector, config, opts) {
    _need('xrayRenderTopology'); _need('xrayBuildApplyState');
    opts = opts || {};
    var host = typeof selector === 'string' ? document.querySelector(selector) : selector;
    if (!host) throw new Error('xrayCore.renderTopology: container not found: ' + selector);
    _topoHost = host;   // nx_holo_panel_dodge: remembered so _fitHoloPanel can re-measure it
    if (!_holoResizeWired) { window.addEventListener('resize', _fitHoloPanel); _holoResizeWired = true; }

    applyTheme(opts.theme || 'troubleshoot');

    var nodes = config.nodes || [];
    var target = nodes.filter(function (n) { return n.target; })[0] || nodes[0] || {};
    _lastConfig = config;   // remembered so openDeepDiveFor() can re-target the cylinder later
    window._scenarioConfig = config;
    window._xrayTargetNode = 'topo-node-' + (target.id || 'r1');
    window._xrayLiveIfaceStates = window._xrayLiveIfaceStates || {};

    if (opts.topology) setTopology(opts.topology);
    if (opts.trace) setTrace(opts.trace);

    host.innerHTML = window.xrayRenderTopology(config);
    if (!opts.interactive) {
      // Router boxes may carry live-terminal (ttyd) links; inert by default.
      host.querySelectorAll('a.topo-box-link').forEach(function (a) {
        a.removeAttribute('href'); a.removeAttribute('target');
      });
    }

    window.xrayBuildApplyState(config);
    document.body.classList.add('is-xray-mode');
    _ensureInteractive();

    // Pre-render the DeepDive cylinder for the target router (hidden until openDeepDive()).
    // Add an empty <div class="xray-deep-engine"></div> next to your topo host to enable it.
    _renderDeepEngine(config, target.id);
    _relabelClose();   // English close label on the pre-rendered cylinder
    _localizeLive();

    // UX: click the target router box in the overview to zoom into its DeepDive
    // (in addition to any explicit button). Only when a cylinder host is present.
    if (host.querySelector('a.topo-box-link') && document.querySelector('.xray-deep-engine')) {
      var tnode = document.getElementById('topo-node-' + (target.id || 'r1'));
      if (tnode) {
        tnode.style.cursor = 'pointer';
        tnode.title = 'Open the router (DeepDive)';
        tnode.addEventListener('click', function (e) {
          if (e) e.preventDefault();
          if (!document.body.classList.contains('is-xray-deep')) openDeepDive();
        });
      }
    }

    _fitHoloPanel();   // nx_holo_panel_dodge: also check right after the initial paint (before any applyState)

    return {
      target: target.id,
      applyState: applyState,
      setTopology: setTopology,
      setTrace: setTrace,
      setBgpTable: setBgpTable,
      openDeepDive: openDeepDive,
      openDeepDiveFor: openDeepDiveFor,
      closeDeepDive: closeDeepDive,
      selectPrefix: selectPrefix,
      setSkin: setSkin,
      startPolling: startPolling,
      stopPolling: stopPolling
    };
  }

  /* nx_deeplink (v1.6): a link can say which router, whether to open the DeepDive and which prefix to pick:
       ?node=r1&deepdive=1&prefix=8.8.8.0/24   (or the same after #, which wins over ? and can change without a reload)
     Names are only used if the picture has them (a router in the config, a row in the Routing table / BGP table);
     anything else is ignored. A page that opens routers its own way can set window.xrayDeepLinkOpenNode(nodeId). */
  function parseDeepLink(search, hash) {
    var out = {}, i, parts = [String(search || '').replace(/^\?/, ''), String(hash || '').replace(/^#/, '')];
    for (i = 0; i < parts.length; i++) {
      parts[i].split('&').forEach(function (kv) {
        if (!kv) return;
        var j = kv.indexOf('='), k = j < 0 ? kv : kv.slice(0, j), v = j < 0 ? '' : kv.slice(j + 1);
        try { k = decodeURIComponent(k); v = decodeURIComponent(v.replace(/\+/g, ' ')); } catch (e) { return; }
        if (k === 'node' && /^[A-Za-z0-9_.:-]{1,64}$/.test(v)) out.node = v;
        else if (k === 'prefix' && /^[0-9A-Fa-f:.]{2,45}(\/\d{1,3})?$/.test(v)) out.prefix = v;
        else if (k === 'deepdive') out.deepdive = (v === '1' || v === 'true' || v === '');
        else if (k === 'embed') out.embed = (v === '1' || v === 'true' || v === '');
        else if (k === 'view' && (v === 'deepdive' || v === 'deepdive-frame')) out.view = v;
        else if (k === 'skin' && /^[A-Za-z0-9_-]{1,32}$/.test(v)) out.skin = v;
      });
    }
    return out;
  }
  // Pick a prefix the way a click on its Routing-table row does (purple arrow, ECMP arrows, decision follow), and open
  // its Best-Path decision when the BGP table has it. Only rows that are on the page are used. Returns true if picked.
  function selectPrefix(prefix) {
    if (!prefix) return false;
    var hit = false, i, rows = document.querySelectorAll('#de-routing-panel .de-rt-tbl tr[data-prefix]');
    for (i = 0; i < rows.length; i++) {
      if (rows[i].getAttribute('data-prefix') === prefix) { rows[i].click(); hit = true; break; }
    }
    var key = window._xrayBgpKey || function (r) { return r.prefix; };
    var bgp = (window._xrayLastBgpRoutes || []).some(function (r) { return r && key(r) === prefix; });
    if (bgp && typeof window.xrayBgpShowDecision === 'function') {
      try { window.xrayBgpShowDecision(prefix); hit = true; } catch (e) {}
    }
    return hit;
  }
  var _deepLinkDone = false;
  function applyDeepLink(link) {
    link = link || parseDeepLink(window.location && window.location.search, window.location && window.location.hash);
    if (!link.node && !link.deepdive && !link.prefix) return false;
    var known = function (id) { return !!(_lastConfig && (_lastConfig.nodes || []).some(function (n) { return n.id === id; })); };
    if (link.node && typeof window.xrayDeepLinkOpenNode === 'function') { try { window.xrayDeepLinkOpenNode(link.node); } catch (e) {} }
    else if (link.node && known(link.node)) openDeepDiveFor(link.node, _lastState || undefined);
    else if (link.deepdive && _lastConfig) openDeepDive();
    if (link.prefix) {
      var n = 0;
      (function tryPick() { if (selectPrefix(link.prefix) || ++n > 20) return; setTimeout(tryPick, 250); })();   // the table fills in after the DeepDive opens
    }
    if ((link.node || link.deepdive) && _embedOn()) { setTimeout(_placeDeepDive, 400); setTimeout(_placeDeepDive, 1200); }
    return true;
  }
  /* nx_embed_show_deep (v1.6.1): in an iframe (?embed=1) the DeepDive is drawn under the topology, below the frame's height.
     When a link opens a router there, scroll this frame (only this one: scrollIntoView would also scroll the embedding page)
     so the DeepDive's top is at the top. */
  function _embedOn() { return !!(document.documentElement && document.documentElement.classList && document.documentElement.classList.contains('nx-embed')); }
  /* nx_embed_view_deep (v1.6): ?embed=1&view=deepdive = the X-Ray answer first, for a dashboard panel 300-500 px high.
     Shrinking the drawn page moves the DeepDive's arrows and labels (the engine places them by measuring the screen), so
     the page is shown again in a frame of its own at its own size (?embed=1&deepdive=1, the same node= / prefix= ...),
     which opens the DeepDive and scrolls to it, and only that frame is scaled down (transform) to this frame's height.
     Inside it nothing is shrunk, so arrows and labels sit where they do at full size. embed.html is nested only when it
     reads ?state= (with the JavaScript embed the page talks to this frame). */
  var DEEP_H = 700;   // the replay bar, the DeepDive and its labels, at their own size
  var _nested = null;
  function _innerUrl() {
    var q = String(window.location.search || '').replace(/^\?/, '').split('&').filter(function (kv) { return kv && !/^(view|deepdive)=/.test(kv); });
    q.push('deepdive=1', 'view=deepdive-frame');   // the frame hides the overview as well, and does not nest again
    return window.location.pathname + '?' + q.join('&') + (window.location.hash || '');
  }
  function _sizeNested() {
    if (!_nested) return 0;
    var H = window.innerHeight || DEEP_H, W = window.innerWidth || 1200, k = Math.min(1, H / DEEP_H);
    _nested.style.width = Math.ceil(W / k) + 'px';
    _nested.style.height = Math.ceil(H / k) + 'px';
    _nested.style.transform = k < 0.995 ? 'scale(' + k.toFixed(3) + ')' : '';
    return k;
  }
  function _nestDeepView() {
    if (_nested || !document.body) return null;
    if (window.__nxEmbedFrame && !/(^|[?&])state=/.test(String(window.location.search || ''))) return null;   // the JavaScript embed
    var f = document.createElement('iframe');
    f.id = 'nx-deep-frame';
    f.setAttribute('title', 'network-xray DeepDive');
    f.style.cssText = 'position:fixed;left:0;top:0;border:0;margin:0;transform-origin:0 0;background:#0f1318;z-index:2147483000';
    f.src = _innerUrl();
    _nested = f;
    document.documentElement.classList.add('nx-embed-outer');
    _sizeNested();
    document.body.appendChild(f);
    window.addEventListener('resize', _sizeNested);
    window.addEventListener('hashchange', function () { try { f.contentWindow.location.hash = window.location.hash; } catch (e) {} });
    return f;
  }
  // the height a bar fixed at the top of the frame covers (the demos' RECORDED REPLAY bar), else 0
  function _fixedTop() {
    var b = document.getElementById('replaybar');
    if (!b || !b.getBoundingClientRect || typeof window.getComputedStyle !== 'function') return 0;
    try { return window.getComputedStyle(b).position === 'fixed' ? Math.max(0, b.getBoundingClientRect().bottom) : 0; } catch (e) { return 0; }
  }
  function _placeDeepDive() { return _showDeepDive(); }
  function _showDeepDive() {
    var de = document.querySelector('.xray-deep-engine');
    if (!de || !de.getBoundingClientRect || typeof window.scrollTo !== 'function') return false;
    var top = de.getBoundingClientRect().top + (window.pageYOffset || 0) - _fixedTop() - 4;
    window.scrollTo(0, Math.max(0, top));
    return true;
  }
  function _maybeDeepLink() {
    if (_deepLinkDone || !_lastConfig || !window.location || _nested) return;   // the frame opens the link, not this page
    _deepLinkDone = true;
    setTimeout(function () {
      try { var sk = parseDeepLink(window.location.search, window.location.hash).skin; if (sk) setSkin(sk); } catch (e) {}   // after the page's own default skin
      try { applyDeepLink(); } catch (e) {}
    }, 300);
  }
  /* nx_set_skin (v1.6): setSkin('containerlab') picks a preset by id; setSkin({colors:{...}, protocolOrder}) takes a skin
     object (SKIN-CONTRACT.md). Only the id (letters/digits), the #rrggbb colors, protocolOrder, surface (dark / light) and panelFigure (cylinder / box) are passed on, through
     XraySkin.apply (needs xray-skin.js), which does not write localStorage. ?skin=<id> does the same for a preset.
     Returns true if a skin was applied; an unknown id or no xray-skin.js does nothing. */
  var _inSetSkin = false;
  function setSkin(skin) {
    var XS = window.XraySkin;
    if (!XS || _inSetSkin) return false;   // XraySkin.apply calls xrayCore.setSkin when the engine is missing: no loop
    var raw = typeof skin === 'string' ? XS.presetById(skin) : skin;
    if (!raw || typeof raw !== 'object') return false;
    var safe = { id: (typeof raw.id === 'string' && /^[A-Za-z0-9_-]{1,32}$/.test(raw.id)) ? raw.id : 'custom',
                 colors: (raw.colors && typeof raw.colors === 'object') ? raw.colors : {}, protocolOrder: raw.protocolOrder,
                 surface: raw.surface === 'light' ? 'light' : 'dark', panelFigure: raw.panelFigure === 'box' ? 'box' : 'cylinder' };   /* nx_skin_surface / nx_panel_figure (v1.8.1) */
    _inSetSkin = true;
    try { XS.apply(safe); } finally { _inSetSkin = false; }
    return true;
  }
  /* nx_embed_mode (v1.6): ?embed=1 hides the page's own title, intro, top bar and footer (marked data-nx-chrome) so an
     iframe shows just the picture and the DeepDive. The replay buttons and the DeepDive's "Powered by" stay. */
  function applyEmbedMode(on, view) {
    var root = document.documentElement;
    if (!root || !root.classList) return false;
    if (on && !document.getElementById('nx-embed-css')) {
      var st = document.createElement('style');
      st.id = 'nx-embed-css';
      st.textContent = 'html.nx-embed [data-nx-chrome]{display:none!important}html.nx-embed-deep [data-nx-overview]{display:none!important}html.nx-embed-outer,html.nx-embed-outer body{overflow:hidden!important}';
      (document.head || root).appendChild(st);
    }
    if (on) root.classList.add('nx-embed'); else root.classList.remove('nx-embed');
    if (on && (view === 'deepdive' || view === 'deepdive-frame')) root.classList.add('nx-embed-deep'); else root.classList.remove('nx-embed-deep');
    return !!on;
  }
  try {
    var _el = window.location ? parseDeepLink(window.location.search, window.location.hash) : {};
    if (_el.embed) applyEmbedMode(true, _el.view);
    if (_el.embed && _el.view === 'deepdive') {
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', _nestDeepView); else _nestDeepView();
    }
  } catch (e) {}
  try {
    window.addEventListener('hashchange', function () { try { applyDeepLink(parseDeepLink('', window.location.hash)); } catch (e) {} });
  } catch (e) {}

  window.xrayCore = {
    applyTheme: applyTheme,
    renderTopology: renderTopology,
    applyState: applyState,
    setTopology: setTopology,
    setTrace: setTrace,
    setBgpTable: setBgpTable,
    openDeepDive: openDeepDive,
    openDeepDiveFor: openDeepDiveFor,
    closeDeepDive: closeDeepDive,
    selectPrefix: selectPrefix,
    setSkin: setSkin,
    applyDeepLink: applyDeepLink,
    parseDeepLink: parseDeepLink,
    applyEmbedMode: applyEmbedMode,
    _innerUrl: _innerUrl,
    startPolling: startPolling,
    stopPolling: stopPolling
  };

  // Drop the node "Ping:" overlay line on paste demos: a standalone paste tool can't know the ping
  // target (the full product knows its lab's destination, but arbitrary pasted output carries none), so ping_ok is
  // always false → a misleading "Ping: FAIL". Wrap the two CORE line generators (loaded before this
  // facade) to filter that line; the BGP/OSPF status lines stay. The full product never loads this file → unaffected.
  ['xrayBgpLogicLines', 'xrayOspfLogicLines'].forEach(function (fn) {
    var orig = window[fn];
    if (typeof orig === 'function') {
      window[fn] = function (s) {
        return (orig(s) || []).filter(function (l) { return !/^Ping:/.test((l && l.text) || ''); });
      };
    }
  });
})();
