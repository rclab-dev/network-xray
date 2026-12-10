/* xray-skin.js — X-Ray Core skin layer (Phase 1: colors + protocolOrder + surface)
 *
 * The representation layer for the X-Ray gallery. A "skin" is a small plain object
 * (frozen shape = SKIN-CONTRACT.md) that picks colors + process stacking order.
 *
 * Two ways it is used:
 *   1. Gallery demos: include this script (one line). On load it reads the user's chosen
 *      skin from localStorage['xray.skin'] and applies it — via xrayCore.setSkin() when the
 *      engine hook is present, and always by setting the --xto-* CSS variables on :root
 *      (so overlays/pages that already read --xto-* pick up the colors immediately).
 *   2. The skin editor (skin.html): imports XraySkin.* to normalize / persist / export / import.
 *
 * Contract rules honored here (see SKIN-CONTRACT.md §5/§6):
 *   - The UI normalizes; the engine trusts. normalize() always returns a complete, valid object.
 *   - Presets are DATA ONLY. Nothing here (and nothing in the engine) switches on `id`.
 *   - Missing keys fall back to the signature default; unknown keys are ignored (reserved keys
 *     are preserved for Phase-2 forward-compat but never invented).
 */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'xray.skin';
  var COLOR_KEYS = ['ospf', 'bgp', 'static', 'link', 'idle', 'down'];
  /* nx_skin_surface (v1.8.1): the ground the single-node panel (xray-node-panel.js, the 2D picture and its tables) is
     drawn on. 'dark' = the panel's own defaults; 'light' = these structural tokens. Since v1.9.3 a light surface also lights
     the DeepDive (applyLightDeep below); the topology picture stays as the page draws it. SKIN-CONTRACT.md §2b. */
  var SURFACES = {
    dark: null,
    light: { fg: '#1e2430', bg: '#ffffff', border: '#d3d9e2', accent: '#5b3fc4', 'route-fg': '#333b4a', 'sel-bg': '#edf8f0',
             decider: '#e08a00', 'decider-strong': '#b86e00', note: '#4f5f7a',
             scheme: 'light', shade: 'rgba(91,63,196,.18)', 'down-text': '#c62828', 'scroll-thumb': '#b3bcc8', 'scroll-track': '#eef1f5' }   /* the browser's scroll bar and the more-below shade */
  };
  // The last skin actually applied this session. May differ from localStorage when a page applies a
  // default view without persisting it (e.g. the containerlab drop-in). UIs that highlight "the current
  // skin" should read current() so the highlight tracks what's on screen, not just what's stored.
  var _applied = null;

  // ── the signature (default) skin = the engine's built-in look ──
  var SIGNATURE = {
    id: 'signature',
    colors: { ospf: '#39ff14', bgp: '#a855f7', static: '#888888', link: '#00e5ff', idle: '#ff8c00', down: '#555555' },
    protocolOrder: 'bgp-top', surface: 'dark', panelFigure: 'cylinder',
    engineShape: 'cylinder', processGlyph: 'double-circle', rules: {}
  };

  // Bundled presets (default + 2). Data only — adding one is a data change, no engine code.
  var PRESETS = [
    SIGNATURE,
    {
      // containerlab — the drop-in default. containerlab's signature cyan (#00c9ff) on link + chrome
      // accent; OSPF green / BGP purple stay at the signature values so recorded GIFs stay identical.
      id: 'containerlab',
      colors: { ospf: '#39ff14', bgp: '#a855f7', static: '#888888', link: '#00c9ff', idle: '#ff8c00', down: '#555555' },
      protocolOrder: 'bgp-top', engineShape: 'cylinder', processGlyph: 'double-circle', rules: {}
    },
    {
      // Flat / Docs — calm palette for slides/blog embeds. (Phase 1 = colors only; box shape is Phase 2.)
      id: 'flat-docs',
      colors: { ospf: '#2e7d32', bgp: '#6a1b9a', static: '#757575', link: '#0277bd', idle: '#ef6c00', down: '#9e9e9e' },
      protocolOrder: 'bgp-top', engineShape: 'cylinder', processGlyph: 'double-circle', rules: {}
    },
    {
      // Accessible — Okabe-Ito CVD-safe hues; idle/down also easily distinguishable, not color-only.
      id: 'accessible',
      colors: { ospf: '#009e73', bgp: '#cc79a7', static: '#000000', link: '#56b4e9', idle: '#e69f00', down: '#999999' },
      protocolOrder: 'bgp-top', engineShape: 'cylinder', processGlyph: 'double-circle', rules: {}
    },
    {
      // Light — a white ground for the single-node panel AND the DeepDive (white x blue: the panels white, the text dark,
      // the cylinder lightly filled blue). The id stays 'slate-light' so a stored choice keeps working. Every colour used as
      // text is 4.5:1 or more on white (nx_skin_light, v1.9.3).
      id: 'slate-light',
      colors: { ospf: '#1e7b3a', bgp: '#1d66c9', static: '#556677', link: '#7a8ca3', idle: '#a35a00', down: '#556677' },
      protocolOrder: 'bgp-top', surface: 'light', engineShape: 'cylinder', processGlyph: 'double-circle', rules: {}
    }
  ];

  function isHex(v) { return typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v); }

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  // Normalize any raw input into a complete, valid skin. This is where "the UI normalizes" lives.
  function normalize(raw) {
    raw = (raw && typeof raw === 'object') ? raw : {};
    var out = {
      id: (typeof raw.id === 'string' && raw.id) ? raw.id : 'custom',
      colors: {},
      protocolOrder: raw.protocolOrder === 'ospf-top' ? 'ospf-top' : 'bgp-top',
      surface: raw.surface === 'light' ? 'light' : 'dark',   /* nx_skin_surface: anything else = dark (older skins have none) */
      panelFigure: raw.panelFigure === 'box' ? 'box' : 'cylinder',   /* nx_panel_figure: the single-node panel's picture (default the cylinder) */
      engineShape: SIGNATURE.engineShape,
      processGlyph: SIGNATURE.processGlyph,
      rules: {}
    };
    var c = (raw.colors && typeof raw.colors === 'object') ? raw.colors : {};
    COLOR_KEYS.forEach(function (k) {
      out.colors[k] = isHex(c[k]) ? c[k].toLowerCase() : SIGNATURE.colors[k];
    });
    // preserve reserved keys if the incoming object already carries them (Phase-2 forward-compat),
    // but never invent values — Phase 1 does not read these.
    if (typeof raw.engineShape === 'string') out.engineShape = raw.engineShape;
    if (typeof raw.processGlyph === 'string') out.processGlyph = raw.processGlyph;
    if (raw.rules && typeof raw.rules === 'object') out.rules = clone(raw.rules);
    return out;
  }

  function presetById(id) {
    for (var i = 0; i < PRESETS.length; i++) if (PRESETS[i].id === id) return clone(PRESETS[i]);
    return null;
  }

  // Is `skin` identical (in Phase-1 fields) to a known preset? Used by the editor to show
  // "Custom" once the user edits away from a preset.
  function matchPresetId(skin) {
    var s = normalize(skin);
    for (var i = 0; i < PRESETS.length; i++) {
      var p = normalize(PRESETS[i]);
      if (p.protocolOrder !== s.protocolOrder || p.surface !== s.surface || p.panelFigure !== s.panelFigure) continue;
      var same = true;
      for (var j = 0; j < COLOR_KEYS.length; j++) {
        if (p.colors[COLOR_KEYS[j]] !== s.colors[COLOR_KEYS[j]]) { same = false; break; }
      }
      if (same) return PRESETS[i].id;
    }
    return null;
  }

  function load() {
    try {
      var s = global.localStorage.getItem(STORAGE_KEY);
      return s ? normalize(JSON.parse(s)) : normalize(SIGNATURE);
    } catch (e) { return normalize(SIGNATURE); }
  }

  function save(skin) {
    try { global.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalize(skin))); } catch (e) {}
  }

  function hexToRgb(hex) {
    var m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex || '');
    return m ? (parseInt(m[1], 16) + ',' + parseInt(m[2], 16) + ',' + parseInt(m[3], 16)) : '';
  }

  // Drive the color tokens as CSS variables on :root. Inline style on documentElement beats the
  // page's own :root rule, so this makes the color axis effective even before the engine's literal
  // migration lands (and it powers the skin.html editor preview, which reads --xto-* directly).
  // Emits both forms the engine uses: hex (--xto-ospf) and an rgb triplet (--xto-ospf-rgb) for
  // rgba() shadows — matching the engine token set (<style id="xray-skin-vars">).
  function applyCssVars(s) {
    var doc = global.document; if (!doc || !doc.documentElement) return;
    var r = doc.documentElement.style;
    COLOR_KEYS.forEach(function (k) {
      r.setProperty('--xto-' + k, s.colors[k]);
      var rgb = hexToRgb(s.colors[k]);
      if (rgb) r.setProperty('--xto-' + k + '-rgb', rgb);
    });
  }

  // Namespace bridge (universal skin): the SR-Linux node panel / topo-explorer use their own
  // --xnp-* "Network Palette" namespace. Map the skin's 6 colors onto the --xnp-* SEMANTIC tokens so
  // one skin JSON drives both --xto-* (engine) and --xnp-* (panel/graph). Decision 2026-07-16:
  //   - unify defaults to the skin canonical (a); idle → --xnp-decider is deferred (decider stays independent).
  //   - structural chrome (bg/fg/border/accent/sel/note/font) is NOT a skin color — left untouched.
  function applyXnpVars(s) {
    var doc = global.document; if (!doc || !doc.documentElement) return;
    // xray-node-panel.js sets its --xnp-* defaults via a `.xnp-root{...}` STYLESHEET rule, so a value
    // set on :root is overridden by .xnp-root's own declaration for the panel subtree. Inject a
    // higher-priority `.xnp-root{... !important}` rule instead — it wins for all panels (present and
    // future) with no timing/observer. Only the semantic tokens are mapped; structural chrome and
    // --xnp-decider / --xnp-route-fg stay at the panel defaults (deferred).
    var st = doc.getElementById('xnp-skin-vars');
    if (!st) { st = doc.createElement('style'); st.id = 'xnp-skin-vars'; (doc.head || doc.documentElement).appendChild(st); }
    var sf = SURFACES[s.surface] || null, chrome = '';   /* nx_skin_surface: a light ground also sets the structural tokens */
    if (sf) Object.keys(sf).forEach(function (k) { chrome += '--xnp-' + k + ':' + sf[k] + ' !important;'; });
    st.textContent = '.xnp-root{' + chrome + '--xnp-figure:' + s.panelFigure + ' !important;' +   /* nx_panel_figure: read by the panel when it draws */
      '--xnp-ospf:' + s.colors.ospf + ' !important;' +
      '--xnp-ok:' + s.colors.ospf + ' !important;' +
      '--xnp-bgp:' + s.colors.bgp + ' !important;' +
      '--xnp-bgp-header:' + s.colors.bgp + ' !important;' +
      '--xnp-phys:' + s.colors.link + ' !important;' +
      '--xnp-muted:' + s.colors.down + ' !important;' +
      '--xnp-idle:' + s.colors.idle + ' !important;' +   /* nx_link_rules: the forming OSPF states (Init / 2-Way) */
    '}';
  }

  /* nx_skin_light (v1.9.3): a light surface also gives the DeepDive a white ground (the panels, the hint window, the cylinder,
     the buttons); the state colours become the dark ones that read on white. body.nx-surface-light carries it. */
  var LIGHT_DEEP_CSS = "body.nx-surface-light .topology,body.nx-surface-light .xray-deep-engine{background:#ffffff !important;--xto-bg:#ffffff !important}body.nx-surface-light .xray-deep-engine .de-box-svg rect,body.nx-surface-light .xray-deep-engine .de-box-svg line{stroke:#cfd8e3 !important}body.nx-surface-light .xray-deep-engine [fill=\"rgba(6,20,34,0.72)\"]{fill:#eaf2fd !important}body.nx-surface-light .xray-deep-engine .de-cyl-svg ellipse[fill=\"none\"],body.nx-surface-light .xray-deep-engine .de-occ ellipse[fill=\"none\"]{stroke:#2b7ce9 !important}body.nx-surface-light .xray-deep-engine .de-panel,body.nx-surface-light #de-routing-panel,body.nx-surface-light #de-lsdb,body.nx-surface-light #de-bgp-panel,body.nx-surface-light #de-bgp-decision-panel{background:#ffffff !important;color:#1c2b3a !important;border-color:#cfd8e3 !important;box-shadow:0 1px 3px rgba(28,43,58,.10) !important}body.nx-surface-light .xray-deep-engine .de-panel *,body.nx-surface-light #de-routing-panel *,body.nx-surface-light #de-lsdb *,body.nx-surface-light #de-bgp-panel *{text-shadow:none !important}body.nx-surface-light .xray-deep-engine [style*=\"39ff14\" i]{color:#1e7b3a !important}body.nx-surface-light .xray-deep-engine [style*=\"ff4444\" i],body.nx-surface-light .xray-deep-engine [style*=\"ff5252\" i]{color:#c62828 !important}body.nx-surface-light .xray-deep-engine [style*=\"ff8c00\" i],body.nx-surface-light .xray-deep-engine [style*=\"ffcc00\" i],body.nx-surface-light .xray-deep-engine [style*=\"e0a84d\" i]{color:#a35a00 !important}body.nx-surface-light .xray-deep-engine [style*=\"90a4ae\" i],body.nx-surface-light .xray-deep-engine [style*=\"8fb3c4\" i],body.nx-surface-light #de-re-panel .re-k,body.nx-surface-light #de-re-panel .re-state-h{color:#556677 !important}body.nx-surface-light .xray-deep-engine [style*=\"7facc9\" i],body.nx-surface-light .xray-deep-engine [style*=\"00e5ff\" i],body.nx-surface-light .xray-deep-engine [style*=\"4dd0e1\" i]{color:#1d66c9 !important}body.nx-surface-light .xray-deep-engine .de-rt-pfx,body.nx-surface-light .xray-deep-engine .de-rt-out,body.nx-surface-light .xray-deep-engine .de-rt-hd,body.nx-surface-light .xray-deep-engine .de-title,body.nx-surface-light .xray-deep-engine .de-label,body.nx-surface-light #de-re-panel{color:#1c2b3a !important;text-shadow:none !important}body.nx-surface-light .xray-deep-engine .de-sl-label,body.nx-surface-light .xray-deep-engine .de-tunnel-label{background:#ffffff !important;color:#1c2b3a !important;border-color:#cfd8e3 !important;text-shadow:none !important}body.nx-surface-light .xray-deep-engine svg text{fill:#1c2b3a}body.nx-surface-light #de-lsdb div{color:#1e7b3a !important}body.nx-surface-light #de-lsdb .lsdb-hd{color:#a35a00 !important}body.nx-surface-light #de-re-panel .nx-re-more{background:#f4f8fd !important;color:#1d66c9 !important;border-top-color:#cfd8e3 !important}body.nx-surface-light #xray-deep-mode-toggle,body.nx-surface-light #de-skin-btn{background:#ffffff !important;color:#1c2b3a !important;border-color:#a9b8cc !important}body.nx-surface-light .xray-focus-close{background:#ffffff !important;color:#c62828 !important;border-color:#c62828 !important}body.nx-surface-light #nx-hint-tg{background:#ffffff !important;color:#1d66c9 !important;border-color:#1d66c9 !important}body.nx-surface-light #nx-hint-tg.nx-off{color:#556677 !important;border-color:#a9b8cc !important}body.nx-surface-light #nx-hint-win{background:#f4f8fd !important;color:#1c2b3a !important;border-color:#b9cdea !important;box-shadow:0 2px 8px rgba(28,43,58,.12) !important}body.nx-surface-light #nx-hint-win .nx-hw-hd{color:#1d66c9 !important;background:#e8f0fb !important;border-bottom-color:#b9cdea !important}body.nx-surface-light #nx-hint-win .nx-hw-b{color:#1d66c9 !important;border-color:#1d66c9 !important}body.nx-surface-light #nx-hint-win .nx-hw-how{color:#556677 !important}body.nx-surface-light #nx-hint-win [style*=\"ff4444\" i]{color:#c62828 !important}body.nx-surface-light #nx-hint-win [style*=\"90a4ae\" i]{color:#556677 !important}body.nx-surface-light #nx-hint-win [style*=\"7facc9\" i]{color:#1d66c9 !important}body.nx-surface-light #nx-hint-win [style*=\"ffcc00\" i],body.nx-surface-light #nx-hint-win [style*=\"e0a84d\" i],body.nx-surface-light #nx-hint-win [style*=\"ff8c00\" i]{color:#a35a00 !important}body.nx-surface-light #nx-hint-win [style*=\"39ff14\" i]{color:#1e7b3a !important}body.nx-surface-light #de-skin-pop{background:#ffffff !important;color:#1c2b3a !important;border-color:#cfd8e3 !important}body.nx-surface-light #de-skin-pop .de-skin-item{color:#1c2b3a !important}body.nx-surface-light .xu-fig > rect[stroke^=\"var(--xto-ok\"]{stroke:#cfd8e3 !important}body.nx-surface-light #de-lsdb .lsdb-bar{background:#e3e9f1 !important}";
  function applyLightDeep(s) {
    var doc = global.document; if (!doc || !doc.body || !doc.body.classList || typeof doc.body.classList.toggle !== 'function') return;
    var on = s.surface === 'light';
    doc.body.classList.toggle('nx-surface-light', on);
    var st = doc.getElementById('nx-skin-light-deep');
    if (on && !st) { st = doc.createElement('style'); st.id = 'nx-skin-light-deep'; st.textContent = LIGHT_DEEP_CSS; (doc.head || doc.documentElement).appendChild(st); }
  }

  // Apply a skin: hand it to the engine, and always set the CSS vars (both namespaces).
  // Engine global (canonical) = window.xraySetSkin(skin). The xrayCore.setSkin facade (present only
  // when the OSS wrapper is loaded) is a 1:1 shim over it — call whichever is available.
  function apply(skin) {
    var s = normalize(skin);
    _applied = s;
    if (typeof global.xraySetSkin === 'function') { try { global.xraySetSkin(s); } catch (e) {} }
    else if (global.xrayCore && typeof global.xrayCore.setSkin === 'function') { try { global.xrayCore.setSkin(s); } catch (e) {} }
    applyCssVars(s);   // --xto-* (X-Ray engine + gallery demos)
    applyXnpVars(s);   // --xnp-* (SR-Linux node panel / topo-explorer) — universal bridge
    try { applyLightDeep(s); } catch (e) {}   // nx_skin_light: a light skin lights the DeepDive too
    /* nx_panel_figure: tell drawn views (the single-node panel redraws when its picture changes: the colours follow the
       CSS variables by themselves, the shape is fixed when it draws) */
    try { var _d = global.document; if (_d && typeof global.CustomEvent === 'function') _d.dispatchEvent(new global.CustomEvent('xray:skin', { detail: clone(s) })); } catch (e) {}
    return s;
  }

  // The skin currently applied on screen (falls back to the stored/normalized skin if nothing applied yet).
  function current() { return _applied ? clone(_applied) : load(); }

  // Reader entry point: read stored skin and apply it. Called automatically on DOM ready.
  function init() { return apply(load()); }

  // export/import helpers (the editor uses these; the UI owns validation).
  function toJson(skin) { return JSON.stringify(normalize(skin), null, 2); }
  function fromJson(text) {
    var raw = JSON.parse(text);           // may throw — caller shows the error
    return normalize(raw);
  }

  global.XraySkin = {
    STORAGE_KEY: STORAGE_KEY,
    COLOR_KEYS: COLOR_KEYS,
    SURFACES: SURFACES,
    SIGNATURE: SIGNATURE,
    PRESETS: PRESETS,
    isHex: isHex,
    normalize: normalize,
    presetById: presetById,
    matchPresetId: matchPresetId,
    load: load,
    save: save,
    current: current,
    apply: apply,
    applyCssVars: applyCssVars,
    applyXnpVars: applyXnpVars,
    toJson: toJson,
    fromJson: fromJson,
    init: init
  };

  // Auto-apply on load (the "one line per demo" behavior). The editor page can re-drive via apply().
  if (global.document) {
    if (global.document.readyState === 'loading') {
      global.document.addEventListener('DOMContentLoaded', init);
    } else { init(); }
  }
})(typeof window !== 'undefined' ? window : this);
