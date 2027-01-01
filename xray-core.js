/* nx_bgp_see_all: the folder this engine was loaded from ("static/" under containerlab graph, "" on the gallery / GitHub Pages).
   decision-bracket.html always ships next to xray-core.js, so links to it are built from here. */
var _nxEngineBase = (function () { try { var _s = (typeof document !== "undefined" && document.currentScript && document.currentScript.getAttribute("src")) || ""; _s = _s.split("?")[0]; return _s.slice(0, _s.lastIndexOf("/") + 1); } catch (e) { return ""; } })();
window.xrayApplyTheme = function(labMode) {
  var themes = {
    troubleshoot: {
      accent: "#0f0",
      border: "#27ae60",
      bg: "#1a1a1a",
      headerBg: "#2a2a2a",
      btn: "#3498db",
      btnHover: "#2980b9",
      target: "#e74c3c",
      topoBg: "#2a2a2a",
      topoBoxBg: "#1a1a1a",
      topoBoxBorder: "#444",
      topoIfaceBg: "#0a0a0a",
      topoIfaceColor: "#aaa",
      topoIp: "#0f0",
      topoLinkLine: "linear-gradient(90deg,#444,#666,#444)",
      captBg: "#2a2a2a",
      captHeaderBg: "#333",
      captBorder: "#444",
      explBg: "#1a2a1a"
    },
    capture: {
      accent: "#4dd0e1",
      border: "#26c6da",
      bg: "#0f1318",
      headerBg: "#1c2736",
      btn: "#00acc1",
      btnHover: "#00838f",
      target: "#e74c3c",
      topoBg: "#1e2a38",
      topoBoxBg: "#141b24",
      topoBoxBorder: "#455a64",
      topoIfaceBg: "#0f1318",
      topoIfaceColor: "#b0bec5",
      topoIp: "#80deea",
      topoLinkLine: "linear-gradient(90deg,#37474f,#607d8b,#37474f)",
      captBg: "#1a2530",
      captHeaderBg: "#253545",
      captBorder: "#37474f",
      explBg: "#172230"
    },
    destroy: {
      accent: "#e74c3c",
      border: "#e74c3c",
      bg: "#1a1a1a",
      headerBg: "#333",
      btn: "#e74c3c",
      btnHover: "#c0392b",
      target: "#e74c3c",
      topoBg: "#2a2a2a",
      topoBoxBg: "#1a1a1a",
      topoBoxBorder: "#444",
      topoIfaceBg: "#0a0a0a",
      topoIfaceColor: "#aaa",
      topoIp: "#0f0",
      topoLinkLine: "linear-gradient(90deg,#444,#666,#444)",
      captBg: "#2a2a2a",
      captHeaderBg: "#333",
      captBorder: "#444",
      explBg: "#2a1a1a"
    }
  };
  var t = themes[labMode] || themes.capture;
  var r = document.documentElement.style;
  r.setProperty("--rc-accent", t.accent);
  r.setProperty("--rc-border", t.border);
  r.setProperty("--rc-bg", t.bg);
  r.setProperty("--rc-header-bg", t.headerBg);
  r.setProperty("--rc-btn", t.btn);
  r.setProperty("--rc-btn-hover", t.btnHover);
  r.setProperty("--rc-target", t.target);
  r.setProperty("--rc-topo-bg", t.topoBg);
  r.setProperty("--rc-topo-box-bg", t.topoBoxBg);
  r.setProperty("--rc-topo-box-border", t.topoBoxBorder);
  r.setProperty("--rc-topo-iface-bg", t.topoIfaceBg);
  r.setProperty("--rc-topo-iface-color", t.topoIfaceColor);
  r.setProperty("--rc-topo-ip", t.topoIp);
  r.setProperty("--rc-topo-link-line", t.topoLinkLine);
  r.setProperty("--rc-capt-bg", t.captBg);
  r.setProperty("--rc-capt-header-bg", t.captHeaderBg);
  r.setProperty("--rc-capt-border", t.captBorder);
  r.setProperty("--rc-expl-bg", t.explBg);
  document.documentElement.setAttribute("data-mode", labMode);
};

(function() {
  if (document.getElementById("xray-core-css")) return;
  var s = document.createElement("style");
  s.id = "xray-core-css";
  s.textContent = [ ".is-xray-deep:not(.xray-state-ready) .de-beam," + ".is-xray-deep:not(.xray-state-ready) .de-energy," + ".is-xray-deep:not(.xray-state-ready) .de-label," + ".is-xray-deep:not(.xray-state-ready) .de-tunnel," + ".is-xray-deep:not(.xray-state-ready) .de-hello-orb," + ".is-xray-deep:not(.xray-state-ready) .de-ping-orb," + ".is-xray-deep:not(.xray-state-ready) .de-packet," + ".is-xray-deep:not(.xray-state-ready) .de-panel{visibility:hidden!important}", ".is-xray-deep.xray-switching .de-beam," + ".is-xray-deep.xray-switching .de-energy," + ".is-xray-deep.xray-switching .de-label," + ".is-xray-deep.xray-switching .de-tunnel," + ".is-xray-deep.xray-switching .de-hello-orb," + ".is-xray-deep.xray-switching .de-ping-orb," + ".is-xray-deep.xray-switching .de-packet," + ".is-xray-deep.xray-switching .de-panel{visibility:hidden!important}", '.xray-deep-engine::before{content:"✖";position:absolute;left:1.7%;top:50%;transform:translate(-50%,-50%);width:28px;height:28px;background:rgba(220,40,40,0.85);border:2px solid #ef5350;border-radius:50%;color:#fff;font-size:14px;line-height:28px;text-align:center;z-index:10;box-shadow:0 0 12px rgba(239,83,80,0.7),0 0 30px rgba(239,83,80,0.3);opacity:0;transition:opacity 0.3s;pointer-events:none}', ".is-input-down.is-xray-deep .de-if-marker.left,.is-output-down.is-xray-deep .de-if-marker.right{z-index:11}", '.is-input-down.is-xray-deep .de-if-marker.left::after,.is-output-down.is-xray-deep .de-if-marker.right::after{content:"✖";position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:28px;height:28px;background:rgba(220,40,40,0.85);border:2px solid #ef5350;border-radius:50%;color:#fff;font-size:14px;line-height:24px;text-align:center;box-shadow:0 0 12px rgba(239,83,80,0.7),0 0 30px rgba(239,83,80,0.3);pointer-events:none;z-index:11}', ".is-input-down .de-beam.in{background:repeating-linear-gradient(90deg,rgba(255,60,60,0.5) 0,rgba(255,60,60,0.5) 8px,transparent 8px,transparent 16px)!important;box-shadow:none!important}", ".is-input-down .de-label.in{color:#ef5350!important;text-shadow:0 0 6px rgba(239,83,80,0.5)!important}", ".is-input-down .de-energy.el{background:radial-gradient(circle,rgba(255,80,60,0.6) 0%,rgba(255,60,60,0.2) 40%,transparent 70%)!important;box-shadow:0 0 10px rgba(255,60,60,0.3)!important;animation:none!important}", ".is-input-down.is-xray-deep .de-packet,.is-input-down.is-xray-deep .de-packet.p2{animation:none!important;opacity:0!important}", '.xray-deep-engine::after{content:"✖";position:absolute;right:1.7%;top:50%;transform:translate(50%,-50%);width:28px;height:28px;background:rgba(220,40,40,0.85);border:2px solid #ef5350;border-radius:50%;color:#fff;font-size:14px;line-height:28px;text-align:center;z-index:10;box-shadow:0 0 12px rgba(239,83,80,0.7),0 0 30px rgba(239,83,80,0.3);opacity:0;transition:opacity 0.3s;pointer-events:none}', ".is-output-down.is-xray-deep .xray-deep-engine::after{opacity:0}", ".is-output-down.is-xray-deep .de-beam.out{background:repeating-linear-gradient(90deg,rgba(255,60,60,0.5) 0,rgba(255,60,60,0.5) 8px,transparent 8px,transparent 16px)!important;box-shadow:none!important}", ".is-output-down.is-xray-deep .de-energy.er{background:radial-gradient(circle,rgba(255,80,60,0.6) 0%,rgba(255,60,60,0.2) 40%,transparent 70%);box-shadow:0 0 10px rgba(255,60,60,0.3);animation:none}", ".is-output-down.is-xray-deep .de-label.out{color:#ef5350;text-shadow:0 0 6px rgba(239,83,80,0.5)}", ".is-cleared .de-beam.out{background:var(--xto-link,#00e5ff);box-shadow:0 0 20px rgba(var(--xto-link-rgb,0,229,255),0.7),0 0 50px rgba(var(--xto-link-rgb,0,229,255),0.3)}", ".is-cleared .de-energy.er{background:radial-gradient(circle,#fff 0%,rgba(var(--xto-link-rgb,0,229,255),0.9) 25%,rgba(var(--xto-link-rgb,0,229,255),0.3) 50%,transparent 70%);box-shadow:0 0 25px 10px rgba(var(--xto-link-rgb,0,229,255),0.5),0 0 60px rgba(var(--xto-link-rgb,0,229,255),0.25);animation:xrayEnergyPulse 1.5s ease-in-out infinite alternate}", ".is-cleared .de-label.out{color:rgba(var(--xto-link-rgb,0,229,255),0.95);text-shadow:0 0 10px rgba(var(--xto-link-rgb,0,229,255),0.6)}", ".de-packet{position:absolute;top:50%;width:8px;height:8px;border-radius:50%;background:#fff;box-shadow:0 0 10px 4px rgba(255,255,255,0.7),0 0 20px rgba(var(--xto-link-rgb,0,229,255),0.8);transform:translateY(-50%);z-index:6;opacity:0;display:none}", ".xray-state-ready .de-packet{display:block}", ":not(.ping-ok).is-xray-deep.ping-through .de-packet{animation:xrayDeepPacketStop 2s ease-in-out infinite}", ":not(.ping-ok).is-xray-deep.ping-through .de-packet.p2{animation-delay:1s}", ":not(.ping-ok).is-xray-deep.ping-from-r1 .de-packet{display:none}", ".is-xray-deep.ping-from-r1 .de-beam.in{display:none!important}", ".is-xray-deep.ping-from-r1 .de-energy.el{display:none!important}", ".is-xray-deep.ping-from-r1 .de-label.in{display:none!important}", ":not(.ping-ok).is-xray-deep.ping-cylinder-to-left .de-packet{display:none}", ".is-xray-deep.ping-cylinder-to-left .de-beam.out,.is-xray-deep.ping-cylinder-to-left .de-if-marker.right{display:none!important}", ".is-xray-deep.ping-cylinder-to-left .de-energy.er{display:none!important}", ".is-xray-deep.ping-cylinder-to-left .de-label.out{display:none!important}", ".xray-advertiser-view .de-beam.out,.xray-advertiser-view .de-tunnel:not(.left-side),.xray-advertiser-view .de-energy.er,.xray-advertiser-view .de-label.out,.xray-advertiser-view #de-ping-req,.xray-advertiser-view .de-ping-orb.reply,.xray-advertiser-view .de-if-marker.right{display:none!important}", ".xray-advertiser-view .de-packet,.xray-advertiser-view .de-packet.p2{display:none!important}", ".is-xray-deep.ping-from-r1 .de-beam.in,.is-xray-deep:not(.ping-through):not(.ping-from-r1):not(.ping-cylinder-to-left) .de-beam.in,.is-xray-deep.ping-from-r1 .de-if-marker.left,.is-xray-deep:not(.ping-through):not(.ping-from-r1):not(.ping-cylinder-to-left) .de-if-marker.left{display:none}", "body[data-topo-triangle].is-xray-deep .de-beam.in,body[data-topo-triangle].is-xray-deep .de-if-marker.left,body[data-topo-triangle].is-xray-deep .de-label.in{display:block!important}", "body[data-topo-triangle].is-single-link-edge.is-xray-deep .de-beam.in,body[data-topo-triangle].is-single-link-edge.is-xray-deep .de-if-marker.left,body[data-topo-triangle].is-single-link-edge.is-xray-deep .de-label.in{display:block!important}", ".is-xray-deep.ping-from-r1 .de-energy.el,.is-xray-deep:not(.ping-through):not(.ping-from-r1):not(.ping-cylinder-to-left) .de-energy.el{display:none}", ".is-xray-deep.ping-from-r1 .de-label.in,.is-xray-deep:not(.ping-through):not(.ping-from-r1):not(.ping-cylinder-to-left) .de-label.in{display:none}", "[data-topo-triangle].is-xray-deep .de-beam.in,[data-topo-triangle].is-xray-deep .de-if-marker.left{display:block!important}", "[data-topo-triangle].is-xray-deep .de-energy.el{display:block!important}", "[data-topo-triangle].is-xray-deep .de-label.in{display:block!important}", "[data-topo-triangle].is-xray-deep .de-hello-orb.out{display:none!important}", "[data-topo-triangle].is-xray-deep .de-hello-orb.in{display:none!important}", ".is-single-link-edge.is-xray-deep:not(.ping-cylinder-to-left) .de-beam.in,.is-single-link-edge.is-xray-deep:not(.ping-cylinder-to-left) .de-if-marker.left,.is-single-link-edge.is-xray-deep:not(.ping-cylinder-to-left) .de-hello-orb.in,.is-single-link-edge.is-xray-deep:not(.ping-cylinder-to-left) .de-tunnel.left-side,.is-single-link-edge.is-xray-deep:not(.ping-cylinder-to-left) .de-side-left,.is-single-link-edge.is-xray-deep:not(.ping-cylinder-to-left) .de-label.in{display:none!important}body:not([data-topo-triangle]).is-single-link-edge.is-xray-deep:not(.ping-cylinder-to-left) .de-if-marker.left{display:none!important}/*nx_single_link_left_marker*/body.xray-oss-deep.is-single-link-edge.is-xray-deep:not(.ping-cylinder-to-left) .xray-deep-engine .de-if-marker.left,body.xray-oss-deep.is-single-link-edge.is-xray-deep:not(.ping-cylinder-to-left) .xray-deep-engine .de-beam.in,body.xray-oss-deep.is-single-link-edge.is-xray-deep:not(.ping-cylinder-to-left) .xray-deep-engine .de-label.in{display:none!important}#xray-deep-engine.xray-unified-mode .de-beam,#xray-deep-engine.xray-unified-mode .de-if-marker,#xray-deep-engine.xray-unified-mode .de-label,#xray-deep-engine.xray-unified-mode .de-energy{display:none!important}/*nx_oss_single_link_left_side*/.is-single-link-edge.is-xray-deep.ping-cylinder-to-left #de-re-panel{top:4%!important;bottom:auto!important;min-height:0!important;height:auto!important;z-index:12!important;background:rgba(0,8,16,0.97)!important}", "[data-topo-triangle].is-xray-deep.hello-out .de-hello-orb.left-out{display:block!important}", "[data-topo-triangle].is-xray-deep.hello-in .de-hello-orb.left-in{display:block!important}", "@keyframes xrayDeepPacketStop{0%{left:3%;opacity:0;transform:translateY(-50%) scale(0.4)}10%{opacity:1;transform:translateY(-50%) scale(1)}40%{left:calc(50% - 60px);transform:translateY(-50%) scale(1.3)}55%{left:calc(50% - 60px);opacity:0.5;transform:translateY(-50%) scale(0.7)}80%{left:calc(50% - 60px);opacity:0}100%{left:calc(50% - 60px);opacity:0}}", ".ping-ok.is-xray-deep .de-packet{animation:xrayDeepPacket 2.8s ease-in-out infinite}", ".ping-ok.is-xray-deep .de-packet.p2{animation-delay:1.4s}", "@keyframes xrayDeepPacket{0%{left:3%;opacity:0;transform:translateY(-50%) scale(0.4)}8%{opacity:1;transform:translateY(-50%) scale(1)}42%{left:47%;transform:translateY(-50%) scale(1.5)}58%{left:53%;transform:translateY(-50%) scale(1.5)}92%{opacity:1;transform:translateY(-50%) scale(1)}100%{left:97%;opacity:0;transform:translateY(-50%) scale(0.4)}}", "@keyframes xrayEnergyPulse{0%{transform:translate(-50%,-50%) scale(0.7);opacity:0.6}100%{transform:translate(-50%,-50%) scale(1.3);opacity:1}}", ".de-ping-orb{position:absolute;top:50%;width:12px;height:12px;border-radius:50%;background:radial-gradient(circle,#fff,rgba(var(--xto-link-rgb,0,229,255),0.8));box-shadow:0 0 12px rgba(var(--xto-link-rgb,0,229,255),0.7);transform:translateY(-50%);z-index:8;opacity:0;display:none}", ".ping-ok.is-xray-deep .de-ping-orb{display:block}", ".ping-ok.is-xray-deep .de-packet{display:none}", ".ping-ok.is-xray-deep .de-packet.p2{display:none}", ":not(.ping-ok).is-xray-deep .de-ping-orb{display:none!important}", ".xray-target-bypassed.is-xray-deep .de-ping-orb{display:none!important;animation:none!important}", "body.xray-no-target.is-xray-deep .de-ping-orb,body.xray-no-target.is-xray-deep .de-packet{display:none!important;animation:none!important}", "body.xray-no-target.is-xray-deep:not(.xray-rt-live) .de-fwd-a,body.xray-no-target.is-xray-deep:not(.xray-rt-live) .de-fwd-b,body.xray-no-target.is-xray-deep:not(.xray-rt-live) #de-cyl-fwd-arrow{display:none!important}", "body.xray-no-target.is-xray-mode .topo-box.target,body.xray-no-target.is-xray-mode .topo-box.deepdive-target{border-color:var(--xto-link,#00e5ff)!important;box-shadow:none!important;animation:none!important}", "body.xray-no-target.is-xray-mode .topo-box.target h4{color:var(--xto-link,#00e5ff)!important;text-shadow:none!important}", "body.is-xray-deep .de-bgp-panel,body.dd-engine .de-bgp-panel{top:30px!important;bottom:auto!important;left:auto!important;right:16px!important;max-width:calc(50% - 110px)!important;min-width:0!important;--de-bgp-fs:0.9}/*oss-bgptable-cyl-avoid-20260925: a populated (wide) BGP Table must not slide behind the cylinder: clamp max-width to the right zone, compress font to 0.9, min-width:0 (overflow-x:auto comes from base). oss-reposition-oss-wide-20260925: place the BGP Table top-right for every OSS DeepDive (with or without a target). CSS is OSS-engine only.*/ body.is-xray-deep #de-re-panel,body.dd-engine #de-re-panel{max-height:calc(96% - 58px);overflow-y:auto}/* nx_re_scroll: a long Routing Engine (OSPF opened) scrolls inside the DeepDive frame */body.is-xray-deep .de-lsdb,body.dd-engine .de-lsdb{left:auto!important;right:22%!important;bottom:2%!important;top:auto!important;transform:none!important;max-height:70%;overflow-y:auto}/* nx_lsdb_scroll: a long LSDB scrolls inside (like the Routing table) instead of growing up to the Close button *//* nx_state_driven_tab: right-bottom [Best-Path|LSDB] tab (dual-stack only) */.de-br-tabs{position:absolute;right:22%;bottom:2%;z-index:41;display:none;gap:3px}.xray-de-dualbr .de-br-tabs{display:flex}.de-br-tab{cursor:pointer;font:700 9px 'Courier New',monospace;border-radius:0 0 4px 4px;padding:2px 8px;border:1px solid rgba(120,144,156,0.4);background:rgba(10,26,36,0.9);color:#78909c}.de-br-tab.on{color:#39ff14;border-color:rgba(57,255,20,0.5);background:rgba(10,26,16,0.9)}.xray-de-dualbr #de-lsdb{bottom:calc(2% + 32px)!important}.xray-de-dualbr #de-bgp-decision-panel{display:none}.xray-de-dualbr.show-bestpath #de-lsdb{display:none}.xray-de-dualbr.show-bestpath #de-bgp-decision-panel{display:block}/*oss-reposition-oss-wide-20260925 + oss-lsdb-pos-tune-20260925: align the LSDB bottom with the routing table (.de-routing bottom:2%) and move it toward the middle of the r1-r2 link (right:22%, first cut).*/", ".xray-target-bypassed.is-xray-deep .de-packet{display:none!important;animation:none!important}", ".xray-target-bypassed.is-xray-deep .de-packet.p2{display:none!important;animation:none!important}", ".xray-target-bypassed:not(.xray-input-session-up).is-xray-deep .de-tunnel.left-side{height:0!important;opacity:0!important}", ".ping-ok.is-xray-deep.ping-from-r1 .de-ping-orb{animation:dePingR1Req 4s ease-in-out infinite}", ".ping-ok.is-xray-deep.ping-from-r1 .de-ping-orb.reply{animation:dePingR1Rep 4s ease-in-out infinite;animation-delay:2s}", "@keyframes dePingR1Req{0%{left:calc(50% + 10px);opacity:0}6%{opacity:1}40%{left:calc(100% - 14px);opacity:0.8}44%{left:calc(100% - 14px);opacity:0}100%{opacity:0}}", "@keyframes dePingR1Rep{0%{left:calc(100% - 14px);opacity:0}6%{opacity:1}40%{left:calc(50% + 10px);opacity:0.8}44%{left:calc(50% + 10px);opacity:0}100%{opacity:0}}", ".ping-ok.is-xray-deep.ping-through .de-ping-orb{animation:dePingThruReq 4s ease-in-out infinite}", ".ping-ok.is-xray-deep.ping-through .de-ping-orb.reply{animation:dePingThruRep 4s ease-in-out infinite;animation-delay:2s}", "@keyframes dePingThruReq{0%{left:3%;opacity:0}4%{opacity:1}20%{left:calc(50% - 10px);opacity:1;transform:translateY(-50%) scale(1.3)}25%{left:calc(50% + 10px);transform:translateY(-50%) scale(1.3)}45%{left:calc(100% - 14px);opacity:0.8}48%{left:calc(100% - 14px);opacity:0}100%{opacity:0}}", "@keyframes dePingThruRep{0%{left:calc(100% - 14px);opacity:0}4%{opacity:1}20%{left:calc(50% + 10px);opacity:1;transform:translateY(-50%) scale(1.3)}25%{left:calc(50% - 10px);transform:translateY(-50%) scale(1.3)}45%{left:3%;opacity:0.8}48%{left:3%;opacity:0}100%{opacity:0}}", ".de-hello-orb{position:absolute;width:10px;height:10px;border-radius:50%;background:radial-gradient(circle,#fff,rgba(var(--xto-idle-rgb,255,140,0),0.9));box-shadow:0 0 10px rgba(var(--xto-idle-rgb,255,140,0),0.7);z-index:7;opacity:0;display:none}", ".de-hello-orb.out{top:calc(50% + 10px)}", ".de-hello-orb.in{top:calc(50% - 18px)}", ".is-xray-deep.hello-out .de-hello-orb.out{display:block;animation:deHelloOut 10s ease-in-out infinite}", ".is-xray-deep.hello-in .de-hello-orb.in{display:block;animation:deHelloIn 10s ease-in-out 5s infinite}" + ".is-single-link-edge.is-xray-deep.hello-in:not(.ping-cylinder-to-left) .de-hello-orb.in{display:block!important}", "@keyframes deHelloOut{0%{left:calc(50% + 10px);opacity:0}2%{opacity:1}15%{left:calc(100% - 12px);opacity:0.8}18%{left:calc(100% - 12px);opacity:0}100%{opacity:0}}", "@keyframes deHelloIn{0%{left:calc(100% - 12px);opacity:0}2%{opacity:1}15%{left:calc(50% + 10px);opacity:0.8}18%{left:calc(50% + 10px);opacity:0}100%{opacity:0}}", ".de-hello-orb.left-out{top:calc(50% + 10px)}", ".de-hello-orb.left-in{top:calc(50% - 18px)}", ".is-xray-deep.hello-left-out .de-hello-orb.left-out{display:block;animation:deHelloLeftOut 10s ease-in-out infinite}", ".is-xray-deep.hello-left-in .de-hello-orb.left-in{display:block;animation:deHelloLeftIn 10s ease-in-out 5s infinite}", "@keyframes deHelloLeftOut{0%{left:calc(50% - 10px);opacity:0}2%{opacity:1}15%{left:12px;opacity:0.8}18%{left:12px;opacity:0}100%{opacity:0}}", "@keyframes deHelloLeftIn{0%{left:12px;opacity:0}2%{opacity:1}15%{left:calc(50% - 10px);opacity:0.8}18%{left:calc(50% - 10px);opacity:0}100%{opacity:0}}", ".is-input-down .de-hello-orb.left-out{display:none!important}", ".is-input-down .de-hello-orb.left-in{display:none!important}", '.de-panel{position:absolute;z-index:8;background:rgba(0,8,16,0.92);border:1px solid rgba(var(--xto-link-rgb,0,229,255),0.4);border-radius:5px;padding:12px 14px;font-family:"Courier New",monospace;font-size:11px;line-height:1.8;color:rgba(var(--xto-link-rgb,0,229,255),0.95);box-shadow:0 0 20px rgba(var(--xto-link-rgb,0,229,255),0.1);backdrop-filter:blur(8px);min-width:220px;max-width:280px;opacity:0;transition:opacity 0.5s ease 0.3s}', ".xray-deep-engine .de-panel{top:30px;right:calc(50% + 100px);left:auto}", ".is-xray-deep .de-panel{opacity:1}", ".dd-engine .de-panel{top:30px;right:calc(50% + 100px);left:auto;opacity:1}", ".xray-deep-engine .de-bgp-panel,.dd-engine .de-bgp-panel{top:30px;bottom:auto;left:calc(50% + 100px);right:auto;min-width:280px;max-width:560px;max-height:360px;overflow-y:auto;overflow-x:auto}", "body.trace-active .xray-deep-engine .de-bgp-panel,body.trace-active .xray-deep-engine .de-bgp-decision-panel{max-width:calc(50% - 120px)}", "body.trace-active .de-bgp-panel{min-width:0}", "body.trace-active .de-bgp-panel .de-bgp-table{font-size:calc(10px * var(--de-bgp-fs,1))}", "body.trace-active .de-bgp-panel .de-bgp-table th{padding:2px 6px 3px 0;font-size:calc(9px * var(--de-bgp-fs,1));letter-spacing:0}", "body.trace-active .de-bgp-panel .de-bgp-table td{padding:2px 6px 2px 0}", ".de-bgp-panel .de-title{color:#bb86fc;text-shadow:0 0 8px rgba(187,134,252,0.55)}", ".de-bgp-panel .de-title,.de-bgp-decision-panel .de-title{font-size:calc(12px * var(--de-bgp-fs,1))}", ".de-bgp-panel .de-bgp-table{width:100%;border-collapse:collapse;font-size:calc(12px * var(--de-bgp-fs,1));margin-top:4px}", ".de-bgp-panel .de-bgp-table th{color:#bb86fc;text-align:left;font-weight:700;padding:2px 11px 4px 0;border-bottom:1px solid rgba(187,134,252,0.3);font-size:calc(11px * var(--de-bgp-fs,1));letter-spacing:0.3px}", ".de-bgp-fs-ctl{float:right;display:inline-flex;gap:3px;margin-left:8px}", ".de-bgp-fs-ctl button{background:rgba(187,134,252,0.12);border:1px solid rgba(187,134,252,0.4);color:#bb86fc;font-size:11px;line-height:1.1;padding:1px 6px;border-radius:4px;cursor:pointer;pointer-events:auto!important}", ".de-bgp-fs-ctl button:hover{background:rgba(187,134,252,0.28)}", ".de-bgp-panel .de-bgp-table td{color:rgba(var(--xto-link-rgb,0,229,255),0.9);padding:2px 11px 2px 0;white-space:nowrap}.de-bgp-panel .de-bgp-table tr.de-bgp-pathsub td{white-space:normal;opacity:0.72;font-size:calc(11px * var(--xbgp-fs,1));padding:0 0 4px 1.6em;overflow-wrap:break-word}", ".de-bgp-panel .bgp-st{color:var(--xto-ospf,#39ff14);font-weight:700}", ".de-bgp-panel .de-bgp-table tr.bgp-best td{color:#aef5b0;background:rgba(var(--xto-ospf-rgb,57,255,20),0.10)}tr.bgp-best{cursor:pointer}tr.bgp-best.de-bgp-pfx-active td{box-shadow:inset 0 1px 0 rgba(255,213,79,0.7),inset 0 -1px 0 rgba(255,213,79,0.7)}.de-bgp-panel .de-bgp-table tr.bgp-best.de-bgp-pfx-active td:first-child{box-shadow:inset 1px 0 0 rgba(255,213,79,0.7),inset 0 1px 0 rgba(255,213,79,0.7),inset 0 -1px 0 rgba(255,213,79,0.7)}.de-bgp-panel .de-bgp-table tr.bgp-best.de-bgp-pfx-active td:last-child{box-shadow:inset -1px 0 0 rgba(255,213,79,0.7),inset 0 1px 0 rgba(255,213,79,0.7),inset 0 -1px 0 rgba(255,213,79,0.7)}.de-bgp-panel .de-bgp-table tr.bgp-best.de-bgp-pfx-active td.bgp-decider{background:rgba(var(--xto-ospf-rgb,57,255,20),0.10);box-shadow:inset 0 1px 0 rgba(255,213,79,0.7),inset 0 -1px 0 rgba(255,213,79,0.7)}.de-bgp-panel .de-bgp-table tr.bgp-best.de-bgp-pfx-active td.bgp-decider:last-child{box-shadow:inset -1px 0 0 rgba(255,213,79,0.7),inset 0 1px 0 rgba(255,213,79,0.7),inset 0 -1px 0 rgba(255,213,79,0.7)}/*bgp_best_row_frame*//*bgp_best_row_frame_lr*/", ".de-bgp-panel .de-bgp-table tr.bgp-best .bgp-st{color:var(--xto-ospf,#39ff14);text-shadow:0 0 6px rgba(var(--xto-ospf-rgb,57,255,20),0.6)}", ".de-bgp-panel .de-bgp-table td.bgp-decider{background:rgba(255,193,7,0.22);color:#ffd54f;font-weight:700;box-shadow:inset 0 0 0 1px rgba(255,193,7,0.55)}", ".de-bgp-panel .de-bgp-table .bgp-default{color:rgba(var(--xto-link-rgb,0,229,255),0.45);font-style:italic}", ".de-bgp-panel .de-bgp-table td.bgp-decider .bgp-default{color:#ffd54f;font-style:normal}", ".xray-deep-engine .de-bgp-decision-panel,.dd-engine .de-bgp-decision-panel{top:auto;bottom:64px;left:calc(50% + 100px);right:auto;min-width:280px;max-width:560px;z-index:40}", ".xray-deep-engine.xray-unified-mode .de-bgp-decision-panel{top:calc(50% + 64px);bottom:auto;max-height:calc(50% - 84px);overflow-y:auto}", ".de-bgp-decision-panel .de-title{color:#ffd54f;text-shadow:0 0 8px rgba(255,193,7,0.5)}", ".de-bgp-decision-panel .bgp-reason{margin-top:6px;font-size:calc(12px * var(--de-bgp-fs,1));color:#66bb6a;line-height:1.5}", ".de-bgp-decision-panel .bgp-reason b{color:#ffd54f}", ".de-bgp-decision-panel .bgp-reason.bgp-reason-note{color:#7facc9}", ".de-bgp-decision-panel .bgp-chain{margin-top:3px;font-size:calc(10px * var(--de-bgp-fs,1));color:var(--xto-static,#888);line-height:1.6;letter-spacing:0.2px}", ".de-bgp-decision-panel .bgp-chain .bgp-step-tie{color:#6b7b8c}", ".de-bgp-decision-panel .bgp-chain .bgp-step-win{color:#ffd54f;font-weight:700}", ".de-bgp-decision-panel .bgp-chain .bgp-step-amb{color:#e0a060;font-weight:700}", ".de-bgp-decision-panel .bgp-legend{margin-top:5px;font-size:calc(10px * var(--de-bgp-fs,1));color:#999;letter-spacing:0.3px}", ".de-bgp-decision-panel .bgp-crit-btn{color:#ffd54f;cursor:pointer;border-bottom:1.5px dashed #ffd54f;padding:0 1px;font-weight:800;pointer-events:auto}", '.de-bgp-decision-panel .bgp-crit-btn::after{content:" \\25BE";font-size:0.85em}', ".de-bgp-decision-panel .bgp-crit-btn:hover,.de-bgp-decision-panel .bgp-crit-btn:focus-visible{background:rgba(255,213,79,0.16);border-radius:4px;outline:none}", ".de-bgp-bracket-pop{position:relative;z-index:2;margin-top:8px;background:#0c1a28;border:1px solid rgba(255,213,79,0.55);border-radius:8px;padding:8px 10px;display:none;box-shadow:0 8px 24px -10px rgba(0,0,0,0.8)}", ".de-bgp-bracket-pop.open{display:block}", ".de-bgp-bracket-pop .bp-h{display:flex;align-items:center;font-size:calc(11px * var(--de-bgp-fs,1));font-weight:700;color:#ffd54f;margin-bottom:6px}", ".de-bgp-bracket-pop .bp-x{margin-left:auto;cursor:pointer;color:#8fb0c8;border:none;background:transparent;font-size:13px;line-height:1;padding:0 2px;pointer-events:auto!important}", ".de-bgp-bracket-pop .bp-x:hover{color:#ff4d4d}", ".de-bgp-bracket-pop .bp-row{display:flex;justify-content:space-between;gap:14px;font-size:calc(11px * var(--de-bgp-fs,1));padding:2px 2px;font-variant-numeric:tabular-nums}", ".de-bgp-bracket-pop .bp-row .k{color:#8fb0c8}", ".de-bgp-bracket-pop .bp-row.tie .v{color:#6b7b8c}", ".de-bgp-bracket-pop .bp-row.win{background:rgba(57,255,20,0.08);border-radius:4px}", ".de-bgp-bracket-pop .bp-row.win .v b{color:#00e5ff}", ".de-bgp-bracket-pop .bp-more{display:block;margin-top:8px;padding-top:7px;border-top:1px dashed rgba(255,213,79,0.25);font-size:calc(11px * var(--de-bgp-fs,1));color:#00e5ff;text-decoration:none;font-weight:700;pointer-events:auto!important}", ".de-bgp-bracket-pop .bp-more:hover{text-decoration:underline}", ".de-panel .de-title{color:var(--xto-link,#00e5ff);font-weight:700;font-size:12px;margin-bottom:6px;letter-spacing:1px;text-shadow:0 0 8px rgba(var(--xto-link-rgb,0,229,255),0.6)}", ".de-panel .de-hl{color:var(--xto-ospf,#39ff14);font-weight:700}", ".de-panel .de-dim{color:rgba(var(--xto-link-rgb,0,229,255),0.35);font-size:10px}", ".de-panel .de-err{color:#ff4444;font-weight:700}", ".de-panel .de-warn{color:var(--xto-idle,#ff8c00);font-weight:700}", ".de-tunnel{position:absolute;top:50%;left:calc(50% + 60px);right:0;height:0;transform:translateY(-50%);z-index:1;pointer-events:none;overflow:hidden;opacity:0;transition:none}", ".is-xray-deep.xray-state-full .de-tunnel:not(.left-side){height:36px;opacity:1}", ".is-xray-deep.xray-state-full.ping-through .de-tunnel.left-side{height:36px;opacity:1}", ".is-xray-deep.xray-bgp-established .de-tunnel:not(.left-side){height:36px;opacity:1}", ".is-xray-deep.xray-bgp-established.ping-cylinder-to-left .de-tunnel.left-side{height:36px;opacity:1}", ".is-xray-deep.xray-bgp-established.ping-through .de-tunnel.left-side{height:36px;opacity:1}", ".is-xray-deep.xray-bgp-established .de-tunnel-wall{background:var(--xto-bgp,#a855f7);box-shadow:0 0 6px rgba(var(--xto-bgp-rgb,168,85,247),0.5),0 0 14px rgba(var(--xto-bgp-rgb,168,85,247),0.2)}", ".is-xray-deep.xray-bgp-established .de-tunnel-fill{opacity:1;background:linear-gradient(180deg,rgba(var(--xto-bgp-rgb,168,85,247),0.34) 0%,rgba(var(--xto-bgp-rgb,168,85,247),0.20) 30%,rgba(var(--xto-bgp-rgb,168,85,247),0.20) 70%,rgba(var(--xto-bgp-rgb,168,85,247),0.34) 100%)}", ".is-xray-deep.xray-bgp-established .de-tunnel-label{opacity:1;color:var(--xto-bgp,#a855f7);text-shadow:0 0 8px rgba(var(--xto-bgp-rgb,168,85,247),0.5);animation:xBgpTunnelPulse 2s ease-in-out infinite alternate}", "@keyframes xBgpTunnelPulse{0%{text-shadow:0 0 8px rgba(var(--xto-bgp-rgb,168,85,247),0.5)}100%{text-shadow:0 0 18px rgba(var(--xto-bgp-rgb,168,85,247),0.8)}}", ".is-xray-deep.xray-bgp-idle .de-tunnel:not(.left-side){height:36px;opacity:1}", ".is-xray-deep.xray-bgp-idle.ping-cylinder-to-left .de-tunnel.left-side{height:36px;opacity:1}", ".is-xray-deep.xray-bgp-idle.ping-through .de-tunnel.left-side{height:36px;opacity:1}", ".is-xray-deep.xray-bgp-idle .de-tunnel > .de-tunnel-wall{background:repeating-linear-gradient(90deg,var(--xto-bgp,#a855f7) 0 6px,transparent 6px 11px);opacity:0.42;box-shadow:none}", ".is-xray-deep.xray-bgp-idle .de-tunnel-fill{opacity:1;background:linear-gradient(180deg,rgba(var(--xto-bgp-rgb,168,85,247),0.05) 0%,rgba(var(--xto-bgp-rgb,168,85,247),0.02) 30%,rgba(var(--xto-bgp-rgb,168,85,247),0.02) 70%,rgba(var(--xto-bgp-rgb,168,85,247),0.05) 100%)}", ".is-xray-deep.xray-bgp-idle .de-tunnel-label{opacity:0.55;color:var(--xto-bgp,#a855f7);text-shadow:0 0 6px rgba(var(--xto-bgp-rgb,168,85,247),0.3)}", ".de-tunnel-wall{position:absolute;left:0;right:0;height:1.5px;background:var(--xto-idle,#ff8c00);box-shadow:0 0 6px rgba(var(--xto-idle-rgb,255,140,0),0.5),0 0 14px rgba(var(--xto-idle-rgb,255,140,0),0.2)}", ".de-tunnel-wall.top{top:0}", ".de-tunnel-wall.bot{bottom:0}", ".de-tunnel-fill{position:absolute;top:0;left:0;width:100%;height:100%;background:linear-gradient(180deg,rgba(var(--xto-idle-rgb,255,140,0),0.08) 0%,rgba(var(--xto-idle-rgb,255,140,0),0.03) 30%,rgba(var(--xto-idle-rgb,255,140,0),0.03) 70%,rgba(var(--xto-idle-rgb,255,140,0),0.08) 100%);opacity:0;transition:opacity 0.6s ease 0s}", ".is-xray-deep.xray-state-full .de-tunnel-fill{opacity:1;background:linear-gradient(180deg,rgba(var(--xto-ospf-rgb,57,255,20),0.08) 0%,rgba(var(--xto-ospf-rgb,57,255,20),0.03) 30%,rgba(var(--xto-ospf-rgb,57,255,20),0.03) 70%,rgba(var(--xto-ospf-rgb,57,255,20),0.08) 100%)}", ".is-xray-deep.xray-state-full .de-tunnel-wall{background:var(--xto-ospf,#39ff14);box-shadow:0 0 6px rgba(var(--xto-ospf-rgb,57,255,20),0.5),0 0 14px rgba(var(--xto-ospf-rgb,57,255,20),0.2)}", '.de-tunnel-label{position:absolute;bottom:-18px;left:50%;transform:translateX(-50%);font-family:"Courier New",monospace;font-size:9px;font-weight:700;color:var(--xto-idle,#ff8c00);text-shadow:0 0 8px rgba(var(--xto-idle-rgb,255,140,0),0.5);letter-spacing:1px;opacity:0;white-space:nowrap;transition:opacity 0.6s ease 0s}/* deepdive_tunnel_instant: render the DeepDive tunnel at its final angle instantly with the cyan link on a node switch (no angle-move animation); linear (de-tunnel/.left-side/xray-tunnel-body/fill/label) + angle view (de-angle-active #de-tunnel-left/right); pulse/content/color/state unchanged. */', ".is-xray-deep.xray-state-full .de-tunnel-label{opacity:1;color:var(--xto-ospf,#39ff14);text-shadow:0 0 8px rgba(var(--xto-ospf-rgb,57,255,20),0.5);animation:xtunnelLabelPulse 2s ease-in-out infinite alternate}", ".is-xray-deep.xray-ospftun-init .de-tunnel:not(.left-side),.is-xray-deep.xray-ospftun-2way .de-tunnel:not(.left-side),.is-xray-deep.xray-ospftun-exchange .de-tunnel:not(.left-side){height:36px;opacity:1}", ".is-xray-deep.xray-ospftun-init.ping-through .de-tunnel.left-side,.is-xray-deep.xray-ospftun-2way.ping-through .de-tunnel.left-side,.is-xray-deep.xray-ospftun-exchange.ping-through .de-tunnel.left-side{height:36px;opacity:1}", ".is-xray-deep.xray-ospftun-init .de-tunnel > .de-tunnel-wall{background:repeating-linear-gradient(90deg,var(--xto-idle,#ff8c00) 0 6px,transparent 6px 11px);box-shadow:0 0 5px rgba(var(--xto-idle-rgb,255,140,0),0.35)}", ".is-xray-deep.xray-ospftun-2way .de-tunnel > .de-tunnel-wall{background:var(--xto-idle,#ff8c00);box-shadow:0 0 6px rgba(var(--xto-idle-rgb,255,140,0),0.5),0 0 14px rgba(var(--xto-idle-rgb,255,140,0),0.2)}", ".is-xray-deep.xray-ospftun-exchange .de-tunnel > .de-tunnel-wall{background:repeating-linear-gradient(90deg,var(--xto-ospf,#39ff14) 0 6px,transparent 6px 11px);box-shadow:0 0 5px rgba(var(--xto-ospf-rgb,57,255,20),0.35)}", ".is-xray-deep.xray-ospftun-init .de-tunnel-fill,.is-xray-deep.xray-ospftun-2way .de-tunnel-fill{opacity:1;background:linear-gradient(180deg,rgba(var(--xto-idle-rgb,255,140,0),0.06) 0%,rgba(var(--xto-idle-rgb,255,140,0),0.03) 50%,rgba(var(--xto-idle-rgb,255,140,0),0.06) 100%)}", ".is-xray-deep.xray-ospftun-exchange .de-tunnel-fill{opacity:1;background:linear-gradient(180deg,rgba(var(--xto-ospf-rgb,57,255,20),0.06) 0%,rgba(var(--xto-ospf-rgb,57,255,20),0.03) 50%,rgba(var(--xto-ospf-rgb,57,255,20),0.06) 100%)}", ".is-xray-deep.xray-ospftun-init .de-tunnel-label,.is-xray-deep.xray-ospftun-2way .de-tunnel-label{opacity:0.85;color:var(--xto-idle,#ff8c00);text-shadow:0 0 6px rgba(var(--xto-idle-rgb,255,140,0),0.4)}", ".is-xray-deep.xray-ospftun-exchange .de-tunnel-label{opacity:0.85;color:var(--xto-ospf,#39ff14);text-shadow:0 0 6px rgba(var(--xto-ospf-rgb,57,255,20),0.4)}", ".is-xray-deep:not(.de-angle-active).xray-ospftun-init .de-tunnel-fill,.is-xray-deep:not(.de-angle-active).xray-ospftun-2way .de-tunnel-fill{opacity:1;background:linear-gradient(180deg,rgba(var(--xto-idle-rgb,255,140,0),0.42) 0%,rgba(var(--xto-idle-rgb,255,140,0),0.28) 50%,rgba(var(--xto-idle-rgb,255,140,0),0.42) 100%)}", ".is-xray-deep:not(.de-angle-active).xray-ospftun-exchange .de-tunnel-fill{opacity:1;background:linear-gradient(180deg,rgba(var(--xto-ospf-rgb,57,255,20),0.42) 0%,rgba(var(--xto-ospf-rgb,57,255,20),0.28) 50%,rgba(var(--xto-ospf-rgb,57,255,20),0.42) 100%)}", ".is-xray-deep:not(.de-angle-active).xray-state-full .de-tunnel-fill{opacity:1;background:linear-gradient(180deg,rgba(var(--xto-ospf-rgb,57,255,20),0.42) 0%,rgba(var(--xto-ospf-rgb,57,255,20),0.28) 50%,rgba(var(--xto-ospf-rgb,57,255,20),0.42) 100%)}", ".de-tunnel-inner{position:absolute;top:calc(50% - 8px);bottom:calc(50% - 8px);left:0;right:0;display:none;pointer-events:none}", ".is-xray-deep .de-tunnel.de-coexist .de-tunnel-wall{height:3px}", ".de-tunnel.de-coexist .de-tunnel-inner{display:block}", ".de-tunnel.de-coexist-init .de-tunnel-inner .de-tunnel-wall{background:repeating-linear-gradient(90deg,var(--xto-idle,#ff8c00) 0 6px,transparent 6px 11px)!important;box-shadow:0 0 5px rgba(var(--xto-idle-rgb,255,140,0),0.35)!important}", ".de-tunnel.de-coexist-2way .de-tunnel-inner .de-tunnel-wall{background:var(--xto-idle,#ff8c00)!important;box-shadow:0 0 6px rgba(var(--xto-idle-rgb,255,140,0),0.5)!important}", ".de-tunnel.de-coexist-exchange .de-tunnel-inner .de-tunnel-wall{background:repeating-linear-gradient(90deg,var(--xto-ospf,#39ff14) 0 6px,transparent 6px 11px)!important;box-shadow:0 0 5px rgba(var(--xto-ospf-rgb,57,255,20),0.35)!important}", ".de-tunnel.de-coexist-full .de-tunnel-inner .de-tunnel-wall{background:var(--xto-ospf,#39ff14)!important;box-shadow:0 0 6px rgba(var(--xto-ospf-rgb,57,255,20),0.5),0 0 14px rgba(var(--xto-ospf-rgb,57,255,20),0.2)!important}" + ".is-xray-deep .de-tunnel.de-coexist-2way .de-tunnel-inner,.is-xray-deep .de-tunnel.de-coexist-exchange .de-tunnel-inner{background:rgba(var(--xto-idle-rgb,255,140,0),0.42)!important}" + ".is-xray-deep .de-tunnel.de-coexist-full .de-tunnel-inner{background:rgba(var(--xto-ospf-rgb,57,255,20),0.42)!important}", ".is-xray-deep .de-tunnel.de-coexist .de-tunnel-inner{display:block!important}", ".is-xray-deep .de-tunnel.de-coexist.de-side-bgp > .de-tunnel-fill{opacity:1!important;background:linear-gradient(180deg,rgba(var(--xto-bgp-rgb,168,85,247),0.42) 0%,rgba(var(--xto-bgp-rgb,168,85,247),0.30) 26%,transparent 27%,transparent 73%,rgba(var(--xto-bgp-rgb,168,85,247),0.30) 74%,rgba(var(--xto-bgp-rgb,168,85,247),0.42) 100%)!important}", ".is-xray-deep .de-tunnel.de-coexist > .de-tunnel-fill{position:relative}", '.is-xray-deep .de-tunnel.de-coexist > .de-tunnel-fill::after{content:none;position:absolute;left:0;right:0;top:calc(50% + 2px);height:10px;transform:translateY(-50%);pointer-events:none;z-index:1}', ".is-xray-deep .de-tunnel.de-coexist-full > .de-tunnel-fill::after{background:rgba(var(--xto-ospf-rgb,57,255,20),0.9);box-shadow:0 0 8px rgba(var(--xto-ospf-rgb,57,255,20),0.5)}", ".is-xray-deep .de-tunnel.de-coexist-exchange > .de-tunnel-fill::after{background:repeating-linear-gradient(90deg,rgba(var(--xto-ospf-rgb,57,255,20),0.9) 0 6px,transparent 6px 11px)}", ".is-xray-deep .de-tunnel.de-coexist-2way > .de-tunnel-fill::after{background:rgba(var(--xto-idle-rgb,255,140,0),0.9);box-shadow:0 0 8px rgba(var(--xto-idle-rgb,255,140,0),0.5)}", ".is-xray-deep .de-tunnel.de-coexist-init > .de-tunnel-fill::after{background:repeating-linear-gradient(90deg,rgba(var(--xto-idle-rgb,255,140,0),0.9) 0 6px,transparent 6px 11px)}", ".is-xray-deep .de-tunnel.de-side-show{height:36px!important;opacity:1!important}", ".is-xray-deep .de-tunnel.de-side-show > .de-tunnel-fill{opacity:0!important}", ".is-xray-deep .de-tunnel.de-side-bgp > .de-tunnel-wall{background:var(--xto-bgp,#a855f7)!important;box-shadow:0 0 6px rgba(var(--xto-bgp-rgb,168,85,247),0.5),0 0 14px rgba(var(--xto-bgp-rgb,168,85,247),0.2)!important}", ".is-xray-deep .de-tunnel.de-side-bgp > .de-tunnel-fill{opacity:1!important;background:linear-gradient(180deg,rgba(var(--xto-bgp-rgb,168,85,247),0.34) 0%,rgba(var(--xto-bgp-rgb,168,85,247),0.20) 50%,rgba(var(--xto-bgp-rgb,168,85,247),0.34) 100%)!important}", ".is-xray-deep .de-tunnel.de-side-bgp-idle > .de-tunnel-wall{background:repeating-linear-gradient(90deg,var(--xto-bgp,#a855f7) 0 6px,transparent 6px 11px)!important;opacity:0.42!important;box-shadow:none!important}", ".is-xray-deep .de-tunnel.de-side-ospf-full > .de-tunnel-wall{background:var(--xto-ospf,#39ff14)!important;box-shadow:0 0 6px rgba(var(--xto-ospf-rgb,57,255,20),0.5),0 0 14px rgba(var(--xto-ospf-rgb,57,255,20),0.2)!important}", ".is-xray-deep .de-tunnel.de-side-ospf-full > .de-tunnel-fill{opacity:1!important;background:linear-gradient(180deg,rgba(var(--xto-ospf-rgb,57,255,20),0.42) 0%,rgba(var(--xto-ospf-rgb,57,255,20),0.28) 50%,rgba(var(--xto-ospf-rgb,57,255,20),0.42) 100%)!important}", ".is-xray-deep .de-tunnel.de-side-ospf-exchange > .de-tunnel-wall{background:repeating-linear-gradient(90deg,var(--xto-ospf,#39ff14) 0 6px,transparent 6px 11px)!important;box-shadow:0 0 5px rgba(var(--xto-ospf-rgb,57,255,20),0.35)!important}", ".is-xray-deep .de-tunnel.de-side-ospf-2way > .de-tunnel-wall{background:var(--xto-idle,#ff8c00)!important;box-shadow:0 0 6px rgba(var(--xto-idle-rgb,255,140,0),0.5)!important}", ".is-xray-deep .de-tunnel.de-side-ospf-init > .de-tunnel-wall{background:repeating-linear-gradient(90deg,var(--xto-idle,#ff8c00) 0 6px,transparent 6px 11px)!important;box-shadow:0 0 5px rgba(var(--xto-idle-rgb,255,140,0),0.35)!important}", ".is-xray-deep .xray-deep-engine .de-tunnel.left-side.de-side-show{height:36px!important;opacity:1!important}", ".is-xray-deep .xray-deep-engine .de-tunnel:not(.left-side).de-side-show{height:36px!important;opacity:1!important}", "@keyframes xtunnelLabelPulse{0%{text-shadow:0 0 8px rgba(var(--xto-ospf-rgb,57,255,20),0.5)}100%{text-shadow:0 0 18px rgba(var(--xto-ospf-rgb,57,255,20),0.8)}}", ".de-panel-initial{display:block}", ".de-panel-cleared{display:none}", ".is-cleared .de-panel-initial{display:none}", ".is-cleared .de-panel-cleared{display:block}", ".is-xray-deep.xray-state-inactive .xray-deep-engine .de-energy.er{animation:none}", ".is-xray-deep.xray-bgp-idle .xray-deep-engine .de-beam.out{background:var(--xto-link,#00e5ff);box-shadow:0 0 10px rgba(var(--xto-link-rgb,0,229,255),0.5)}", ".is-xray-deep.xray-bgp-idle .xray-deep-engine .de-energy.er{background:radial-gradient(circle,#fff 0%,rgba(var(--xto-link-rgb,0,229,255),0.9) 25%,rgba(var(--xto-link-rgb,0,229,255),0.3) 50%,transparent 70%);box-shadow:0 0 25px 10px rgba(var(--xto-link-rgb,0,229,255),0.5);animation:xrayEnergyPulse 1.5s ease-in-out infinite alternate}", ".is-xray-deep.xray-bgp-idle .xray-deep-engine .de-label.out{color:var(--xto-idle,#ff8c00)}", ".is-xray-deep.xray-bgp-established .xray-deep-engine .de-beam.out{background:var(--xto-link,#00e5ff);box-shadow:0 0 20px rgba(var(--xto-link-rgb,0,229,255),0.7),0 0 50px rgba(var(--xto-link-rgb,0,229,255),0.3)}", ".is-xray-deep.xray-bgp-established .xray-deep-engine .de-energy.er{background:radial-gradient(circle,#fff 0%,rgba(var(--xto-link-rgb,0,229,255),0.9) 25%,rgba(var(--xto-link-rgb,0,229,255),0.3) 50%,transparent 70%);box-shadow:0 0 25px 10px rgba(var(--xto-link-rgb,0,229,255),0.5);animation:xrayEnergyPulse 1.5s ease-in-out infinite alternate}", ".is-xray-deep.xray-bgp-established .xray-deep-engine .de-label.out{color:rgba(var(--xto-link-rgb,0,229,255),0.95);text-shadow:0 0 10px rgba(var(--xto-link-rgb,0,229,255),0.6)}", ".xray-deep-engine{position:relative;width:100%;height:0;overflow:hidden;opacity:0;transition:opacity 0.4s,height 0.4s;border-radius:6px;margin-top:10px;display:none}", ".xray-deep-engine::before,.xray-deep-engine::after{display:none!important}", ".is-xray-deep .xray-deep-engine{display:block}", ".is-xray-deep .xray-deep-engine::before,.is-xray-deep .xray-deep-engine::after{display:block!important}", ".is-xray-deep .xray-deep-engine{opacity:1;height:400px}", ".is-xray-deep .topo-diagram{display:none!important}", ".is-xray-deep .topo-header{display:none!important}", ".is-xray-deep .topology{background:transparent!important;padding:0!important;border-radius:0!important}", ".is-xray-deep .btn-xray{display:none!important}", ".is-xray-deep .neighbor-panel,.is-xray-deep .link-status,.is-xray-deep .topo-tri-arrows,.is-replaying .neighbor-panel,.is-replaying .link-status,.is-replaying .topo-tri-arrows,.is-replaying .panels-row{display:none!important}", ".de-box-svg{position:absolute;top:0;left:0;width:100%;height:100%;z-index:1}", ".de-cyl-svg{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:160px;height:320px;z-index:3}", ".de-beam{position:absolute;top:50%;height:4px;z-index:2;box-shadow:0 0 12px rgba(var(--xto-link-rgb,0,229,255),0.6),0 0 30px rgba(var(--xto-link-rgb,0,229,255),0.2)}", ".de-beam.out{left:calc(50% + 60px);right:0;background:var(--xto-link,#00e5ff)}", ".de-energy{position:absolute;top:50%;width:20px;height:20px;border-radius:50%;transform:translate(-50%,-50%);z-index:4;background:radial-gradient(circle,#fff 0%,rgba(var(--xto-link-rgb,0,229,255),0.9) 25%,rgba(var(--xto-link-rgb,0,229,255),0.3) 50%,transparent 70%);box-shadow:0 0 15px 6px rgba(var(--xto-link-rgb,0,229,255),0.5),0 0 40px rgba(var(--xto-link-rgb,0,229,255),0.2);animation:xrayEnergyPulse 1.5s ease-in-out infinite alternate}", ".de-energy.er{left:calc(50% + 60px)}", '.de-label{position:absolute;top:50%;z-index:5;font-family:"Courier New",monospace;font-size:12px;font-weight:700;color:rgba(var(--xto-link-rgb,0,229,255),0.95);text-shadow:0 0 8px rgba(var(--xto-link-rgb,0,229,255),0.5);white-space:nowrap}', ".de-label.out{right:10px;transform:translateY(14px)}", ".de-r1-label{position:absolute;top:24px;left:60px;z-index:7;text-align:left;opacity:0;transition:opacity 0.4s ease 0.2s}", ".is-xray-deep .de-r1-label{opacity:1}", ".de-r1-name{font-size:22px;font-weight:700;color:var(--xto-ospf,#39ff14);text-shadow:0 0 12px rgba(var(--xto-ospf-rgb,57,255,20),0.5);letter-spacing:3px}", ".de-r1-sub{font-size:10px;color:rgba(var(--xto-ospf-rgb,57,255,20),0.4);margin-top:2px}", ".is-xray-deep.xray-state-init .de-beam.out,.is-xray-deep.xray-state-exchange .de-beam.out{background:var(--xto-link,#00e5ff)!important;box-shadow:0 0 10px rgba(var(--xto-link-rgb,0,229,255),0.5)!important}", ".is-xray-deep.xray-state-init .de-energy.er,.is-xray-deep.xray-state-exchange .de-energy.er{background:radial-gradient(circle,#fff 0%,rgba(var(--xto-link-rgb,0,229,255),0.9) 25%,rgba(var(--xto-link-rgb,0,229,255),0.3) 50%,transparent 70%);box-shadow:0 0 25px 10px rgba(var(--xto-link-rgb,0,229,255),0.5);animation:xrayEnergyPulse 1.5s ease-in-out infinite alternate}", ".is-xray-deep.xray-state-init .de-label.out,.is-xray-deep.xray-state-exchange .de-label.out{color:var(--xto-idle,#ff8c00)!important;text-shadow:0 0 6px rgba(var(--xto-idle-rgb,255,140,0),0.4)!important}", ".is-xray-deep.xray-state-full .de-beam.out{background:var(--xto-link,#00e5ff);box-shadow:0 0 20px rgba(var(--xto-link-rgb,0,229,255),0.7),0 0 50px rgba(var(--xto-link-rgb,0,229,255),0.3)}", ".is-xray-deep.xray-state-full .de-energy.er{background:radial-gradient(circle,#fff 0%,rgba(var(--xto-link-rgb,0,229,255),0.9) 25%,rgba(var(--xto-link-rgb,0,229,255),0.3) 50%,transparent 70%);box-shadow:0 0 25px 10px rgba(var(--xto-link-rgb,0,229,255),0.5);animation:xrayEnergyPulse 1.5s ease-in-out infinite alternate}", ".is-xray-deep.xray-state-full .de-label.out{color:rgba(var(--xto-link-rgb,0,229,255),0.95);text-shadow:0 0 10px rgba(var(--xto-link-rgb,0,229,255),0.6)}", ".de-ospf{position:absolute;top:16%;left:50%;transform:translateX(-50%);z-index:5;text-align:center}", ".de-ospf-core{width:50px;height:50px;border-radius:50%;border:2px solid var(--xto-down,#555);background:rgba(40,40,40,0.4);margin:0 auto;transition:all 0.6s;position:relative}", ".de-ospf-core .inner{width:16px;height:16px;border-radius:50%;background:#333;position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);transition:all 0.6s}", ".is-xray-deep.xray-state-init .de-ospf-core,.is-xray-deep.xray-state-exchange .de-ospf-core,.is-xray-deep.xray-state-full .de-ospf-core{border-color:var(--xto-idle,#ff8c00);box-shadow:0 0 20px rgba(var(--xto-idle-rgb,255,140,0),0.5)}", '.de-ospf-label{font-family:"Courier New",monospace;font-size:8px;color:#666;margin-top:4px;transition:color 0.5s}', ".is-xray-deep.xray-state-init .de-ospf-label,.is-xray-deep.xray-state-exchange .de-ospf-label{color:var(--xto-idle,#ff8c00)}", ".is-xray-deep.xray-state-full .de-ospf-label{color:var(--xto-ospf,#39ff14)}", ".de-ospf-coexist{display:none;top:auto;bottom:18%}", "body.de-coexist-glyph .de-ospf-coexist{display:flex;flex-direction:column-reverse;align-items:center}", ".de-ospf-coexist .de-ospf-label{margin-top:0;margin-bottom:3px}", ".de-bgp-proc{position:absolute;top:16%;left:50%;transform:translateX(-50%);z-index:5;text-align:center}", ".de-bgp-proc.de-bgp-proc-nonbr{top:auto;bottom:18%}", ".de-bgp-proc-nonbr .de-bgp-proc-core{border-color:#c4b5fd;border-style:dashed;box-shadow:0 0 12px rgba(196,181,253,0.35)}", ".de-bgp-proc-nonbr .de-bgp-proc-core .inner{background:#c4b5fd}", ".de-bgp-proc-nonbr .de-bgp-proc-label{color:#c4b5fd}", ".de-bgp-proc-core{width:50px;height:50px;border-radius:50%;border:2px solid var(--xto-down,#555);background:rgba(40,40,40,0.4);margin:0 auto;transition:all 0.6s;position:relative}", ".de-bgp-proc-core .inner{width:16px;height:16px;border-radius:50%;background:#333;position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);transition:all 0.6s}", ".is-xray-deep.xray-bgpproc-up .de-bgp-proc-core{border-color:#c4b5fd;box-shadow:0 0 20px rgba(196,181,253,0.55)}", ".is-xray-deep.xray-bgpproc-up .de-bgp-proc-core .inner{background:#c4b5fd}", ".is-xray-deep.xray-bgpproc-est .de-bgp-proc-core{border-color:var(--xto-bgp,#a855f7);box-shadow:0 0 20px rgba(var(--xto-bgp-rgb,168,85,247),0.6)}", ".is-xray-deep.xray-bgpproc-est .de-bgp-proc-core .inner{background:var(--xto-bgp,#a855f7)}", '.de-bgp-proc-label{font-family:"Courier New",monospace;font-size:8px;color:#666;margin-top:4px;transition:color 0.5s}', ".is-xray-deep.xray-bgpproc-up .de-bgp-proc-label{color:#c4b5fd}", ".is-xray-deep.xray-bgpproc-est .de-bgp-proc-label{color:var(--xto-bgp,#a855f7)}", '.de-lsdb{position:absolute;bottom:14%;left:50%;transform:translateX(-50%);z-index:40;width:180px;background:rgba(0,8,16,0.9);border:1px solid rgba(var(--xto-idle-rgb,255,140,0),0.3);border-radius:5px;padding:10px 12px;font-family:"Courier New",monospace;font-size:9px;color:rgba(var(--xto-idle-rgb,255,140,0),0.7);backdrop-filter:blur(4px);transition:all 0.5s}', ".de-lsdb .lsdb-hd{font-weight:700;font-size:10px;color:var(--xto-idle,#ff8c00);margin-bottom:4px;letter-spacing:1px;text-shadow:0 0 6px rgba(var(--xto-idle-rgb,255,140,0),0.4)}", ".de-lsdb .lsdb-bar{height:4px;background:#1a1a1a;border-radius:3px;overflow:hidden;margin-bottom:6px}", ".de-lsdb .lsdb-bar-fill{height:100%;width:0;background:linear-gradient(90deg,var(--xto-idle,#ff8c00),#ffb347);border-radius:3px;transition:width 0.4s}", ".de-lsdb .lsdb-row{padding:2px 0;border-bottom:1px solid rgba(var(--xto-idle-rgb,255,140,0),0.1)}", ".de-lsdb .lsdb-row .type{color:var(--xto-idle,#ff8c00);font-weight:700}", '.de-loading-ind{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);z-index:20;display:none;align-items:center;gap:8px;font-family:"Courier New",monospace;font-size:12px;color:var(--xto-idle,#ff8c00);letter-spacing:1px;text-shadow:0 0 8px rgba(var(--xto-idle-rgb,255,140,0),0.5)}', ".is-xray-deep.de-loading .de-loading-ind{display:flex}", ".de-loading-ind .de-load-spin{width:14px;height:14px;border:2px solid rgba(var(--xto-idle-rgb,255,140,0),0.25);border-top-color:var(--xto-idle,#ff8c00);border-radius:50%;animation:deLoadSpin 0.8s linear infinite}", "@keyframes deLoadSpin{to{transform:rotate(360deg)}}", ".is-xray-deep.de-loading .xray-deep-engine .de-cyl-svg,.is-xray-deep.de-loading .xray-deep-engine .de-ospf,.is-xray-deep.de-loading .xray-deep-engine .de-bgp-proc,.is-xray-deep.de-loading .xray-deep-engine .de-lsdb,.is-xray-deep.de-loading .xray-deep-engine .de-panel,.is-xray-deep.de-loading .xray-deep-engine .de-bgp-panel,.is-xray-deep.de-loading .xray-deep-engine .de-bgp-decision-panel,.is-xray-deep.de-loading .xray-deep-engine .de-tunnel,.is-xray-deep.de-loading .xray-deep-engine .de-beam,.is-xray-deep.de-loading .xray-deep-engine .de-energy,.is-xray-deep.de-loading .xray-deep-engine .de-label,.is-xray-deep.de-loading .xray-deep-engine .de-if-marker,.is-xray-deep.de-loading .xray-deep-engine .de-ping-orb,.is-xray-deep.de-loading .xray-deep-engine .de-hello-orb,.is-xray-deep.de-loading .xray-deep-engine .de-packet,.is-xray-deep.de-loading .xray-deep-engine .de-lsa-container,.is-xray-deep.de-loading .xray-deep-engine #xray-deep-unified{visibility:hidden!important}", ".de-beam.in{left:0;right:calc(50% + 60px);background:var(--xto-link,#00e5ff);box-shadow:0 0 12px rgba(var(--xto-link-rgb,0,229,255),0.6),0 0 30px rgba(var(--xto-link-rgb,0,229,255),0.2)}", ".de-if-marker{position:absolute;top:calc(50% + 2px);width:8px;height:8px;background:var(--xto-bg,#0d1620);border:1.5px solid var(--xto-link,#00e5ff);box-sizing:border-box;z-index:4;pointer-events:none}", ".de-if-marker.left{left:1.67%;transform:translate(-50%,-50%)}", ".de-if-marker.right{right:1.67%;transform:translate(50%,-50%)}", ".is-input-down .de-if-marker.left,.is-output-down .de-if-marker.right{border-color:var(--xto-linkDown,#ff4d4d)}", ".de-energy.el{left:calc(50% - 60px);right:auto}", ".de-label.in{left:1.7%;transform:translateY(20px);text-align:left}", ".de-tunnel.left-side{position:absolute;top:50%;left:0;right:calc(50% + 60px);height:0;transform:translateY(-50%);z-index:1;pointer-events:none;overflow:hidden;opacity:0;transition:none}", ".de-tunnel.left-side.tunnel-active{height:36px;opacity:1}", "#de-tunnel-left:not(.tunnel-active):not(.tunnel-2way),#de-tunnel-right:not(.tunnel-active):not(.tunnel-2way){height:0!important;opacity:0!important}", "#de-tunnel-left.tunnel-active,#de-tunnel-right.tunnel-active{height:36px!important;opacity:1!important}", "#de-tunnel-left.tunnel-active .de-tunnel-fill,#de-tunnel-right.tunnel-active .de-tunnel-fill{opacity:1}", "#de-tunnel-left.tunnel-active .de-tunnel-wall,#de-tunnel-right.tunnel-active .de-tunnel-wall{background:var(--xto-ospf,#39ff14);box-shadow:0 0 6px rgba(var(--xto-ospf-rgb,57,255,20),0.5),0 0 14px rgba(var(--xto-ospf-rgb,57,255,20),0.2)}", "#de-tunnel-left.tunnel-active .de-tunnel-label,#de-tunnel-right.tunnel-active .de-tunnel-label{opacity:1;color:var(--xto-ospf,#39ff14);text-shadow:0 0 8px rgba(var(--xto-ospf-rgb,57,255,20),0.5);animation:xtunnelLabelPulse 2s ease-in-out infinite alternate}", "#de-tunnel-left.tunnel-2way,#de-tunnel-right.tunnel-2way{height:36px!important;opacity:1!important}", "#de-tunnel-left.tunnel-2way .de-tunnel-fill,#de-tunnel-right.tunnel-2way .de-tunnel-fill{opacity:1}", "#de-tunnel-left.tunnel-2way .de-tunnel-wall,#de-tunnel-right.tunnel-2way .de-tunnel-wall{background:#ffcc80;box-shadow:0 0 6px rgba(255,204,128,0.5),0 0 14px rgba(255,204,128,0.2)}", "#de-tunnel-left.tunnel-2way .de-tunnel-label,#de-tunnel-right.tunnel-2way .de-tunnel-label{opacity:1;color:#ffcc80;text-shadow:0 0 8px rgba(255,204,128,0.5);animation:xtunnelLabelPulse 2s ease-in-out infinite alternate}", ".is-xray-deep.xray-bgp-established #de-tunnel-left.tunnel-active .de-tunnel-wall,.is-xray-deep.xray-bgp-established #de-tunnel-right.tunnel-active .de-tunnel-wall{background:var(--xto-bgp,#a855f7);box-shadow:0 0 6px rgba(var(--xto-bgp-rgb,168,85,247),0.5),0 0 14px rgba(var(--xto-bgp-rgb,168,85,247),0.2)}", ".is-xray-deep.xray-bgp-established #de-tunnel-left.tunnel-active .de-tunnel-fill,.is-xray-deep.xray-bgp-established #de-tunnel-right.tunnel-active .de-tunnel-fill{opacity:1;background:linear-gradient(180deg,rgba(var(--xto-bgp-rgb,168,85,247),0.34) 0%,rgba(var(--xto-bgp-rgb,168,85,247),0.20) 30%,rgba(var(--xto-bgp-rgb,168,85,247),0.20) 70%,rgba(var(--xto-bgp-rgb,168,85,247),0.34) 100%)}", ".is-xray-deep.xray-bgp-established #de-tunnel-left.tunnel-active .de-tunnel-label,.is-xray-deep.xray-bgp-established #de-tunnel-right.tunnel-active .de-tunnel-label{opacity:1;color:var(--xto-bgp,#a855f7);text-shadow:0 0 8px rgba(var(--xto-bgp-rgb,168,85,247),0.5);animation:xBgpTunnelPulse 2s ease-in-out infinite alternate}", ".is-xray-deep.xray-bgp-idle #de-tunnel-left.tunnel-active .de-tunnel-wall,.is-xray-deep.xray-bgp-idle #de-tunnel-right.tunnel-active .de-tunnel-wall{background:repeating-linear-gradient(90deg,var(--xto-bgp,#a855f7) 0 6px,transparent 6px 11px);opacity:0.42;box-shadow:none}", ".is-xray-deep.xray-bgp-idle #de-tunnel-left.tunnel-active .de-tunnel-fill,.is-xray-deep.xray-bgp-idle #de-tunnel-right.tunnel-active .de-tunnel-fill{opacity:1;background:linear-gradient(180deg,rgba(var(--xto-bgp-rgb,168,85,247),0.05) 0%,rgba(var(--xto-bgp-rgb,168,85,247),0.02) 30%,rgba(var(--xto-bgp-rgb,168,85,247),0.02) 70%,rgba(var(--xto-bgp-rgb,168,85,247),0.05) 100%)}", ".is-xray-deep.xray-bgp-idle #de-tunnel-left.tunnel-active .de-tunnel-label,.is-xray-deep.xray-bgp-idle #de-tunnel-right.tunnel-active .de-tunnel-label{opacity:0.55;color:var(--xto-bgp,#a855f7);text-shadow:0 0 6px rgba(var(--xto-bgp-rgb,168,85,247),0.3)}", ".de-tunnel.left-side .de-tunnel-fill{opacity:1}", ".de-tunnel.left-side .de-tunnel-label{opacity:1;animation:xtunnelLabelPulse 2s ease-in-out infinite alternate}", ".de-ping-orb.left-req{animation:none;display:none}", ".de-ping-orb.left-rep{animation:none;display:none}", ".ping-left.ping-ok.is-xray-deep .de-ping-orb.left-req{display:block;animation:dePingLeftReq 4s ease-in-out infinite}", ".ping-left.ping-ok.is-xray-deep .de-ping-orb.left-rep{display:block;animation:dePingLeftRep 4s ease-in-out 2s infinite}", ".ping-left.ping-ok.is-xray-deep .de-ping-orb:not(.left-req):not(.left-rep){display:none}", "@keyframes dePingLeftReq{0%{left:calc(50% - 10px);opacity:0}6%{opacity:1}40%{left:14px;opacity:0.8}44%{left:14px;opacity:0}100%{opacity:0}}", "@keyframes dePingLeftRep{0%{left:14px;opacity:0}6%{opacity:1}40%{left:calc(50% - 10px);opacity:0.8}44%{left:calc(50% - 10px);opacity:0}100%{opacity:0}}", ".xray-ospf-unit{position:absolute;bottom:-6px;right:-6px;width:28px;height:28px;border-radius:50%;border:2px solid var(--xto-down,#555);background:rgba(var(--xto-down-rgb,85,85,85),0.3);transition:all 0.6s;z-index:2;display:none}", ".is-xray-mode .xray-ospf-unit{display:none!important}", ".is-xray-mode .xray-ospf-unit{display:none!important}", ".xray-ospf-unit .xray-ospf-dot{width:10px;height:10px;border-radius:50%;background:var(--xto-down,#555);position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);transition:all 0.6s}", ".xray-ospf-unit.ospf-active{border-color:var(--xto-idle,#ff8c00);box-shadow:0 0 12px rgba(var(--xto-idle-rgb,255,140,0),0.5)}", ".xray-ospf-unit.ospf-active .xray-ospf-dot{background:var(--xto-idle,#ff8c00);box-shadow:0 0 8px var(--xto-idle,#ff8c00)}", ".is-xray-deep.xray-state-inactive .xray-deep-engine .de-packet{top:calc(50% - 18px)}", ".is-output-down .de-hello-orb.out{display:none!important}", ".is-output-down .de-hello-orb.in{display:none!important}", ".is-output-down:not(.ping-ok) .de-ping-orb{display:none!important}", ".is-output-down:not([data-topo-triangle]) .de-tunnel{opacity:0!important;height:0!important}", ".is-input-down .de-hello-orb.in{display:none!important}", ".is-input-down .de-hello-orb.out{display:none!important}", ".is-input-down:not(.ping-ok) .de-ping-orb{display:none!important}", ".is-input-down .de-packet{display:none!important}", ".is-input-down .de-packet.p2{display:none!important}", ".is-input-down.is-output-down .de-hello-orb{display:none!important}", ".is-output-down.hello-out .de-hello-orb.out{display:block!important}", ".is-output-down.hello-in .de-hello-orb.in{display:block!important}", ".is-input-down.hello-left-out .de-hello-orb.left-out{display:block!important}", ".is-input-down.hello-left-in .de-hello-orb.left-in{display:block!important}", /* nx_hello_ospf_output_down_override */ ".is-input-down.is-output-down .de-packet{display:none!important}", ".btn-xray{position:absolute;top:16px;right:16px;z-index:12;background:rgba(var(--xto-ospf-rgb,57,255,20),0.12);color:var(--xto-ospf,#39ff14);border:1px solid rgba(var(--xto-ospf-rgb,57,255,20),0.3);font-size:11px;padding:6px 12px;border-radius:4px;cursor:pointer;font-weight:bold;transition:all 0.3s;animation:xrayBtnBlink 1.5s ease-in-out infinite alternate}", ".btn-xray:hover{background:rgba(var(--xto-ospf-rgb,57,255,20),0.22)}", ".btn-xray.active{background:rgba(var(--xto-ospf-rgb,57,255,20),0.35);border-color:var(--xto-ospf,#39ff14);box-shadow:0 0 12px rgba(var(--xto-ospf-rgb,57,255,20),0.4);animation:xrayBtnActive 0.8s ease-in-out infinite alternate}", "@keyframes xrayBtnBlink{0%{box-shadow:0 0 4px rgba(var(--xto-ospf-rgb,57,255,20),0.2)}100%{box-shadow:0 0 16px rgba(var(--xto-ospf-rgb,57,255,20),0.6),0 0 30px rgba(var(--xto-ospf-rgb,57,255,20),0.2)}}", "@keyframes xrayBtnActive{0%{box-shadow:0 0 8px rgba(var(--xto-ospf-rgb,57,255,20),0.4);transform:scale(1)}100%{box-shadow:0 0 24px rgba(var(--xto-ospf-rgb,57,255,20),0.8),0 0 50px rgba(var(--xto-ospf-rgb,57,255,20),0.3);transform:scale(1.08)}}", ".xray-packet-orb{position:absolute;width:10px;height:10px;border-radius:50%;background:#fff;box-shadow:0 0 12px 4px rgba(255,255,255,0.7),0 0 30px rgba(var(--xto-link-rgb,0,229,255),0.8);top:50%;transform:translateY(-50%);opacity:0;pointer-events:none;z-index:5}", ".is-xray-mode:not(.ping-through):not(.ping-from-r1):not(.ping-cylinder-to-left) .xray-packet-orb{animation:none!important;opacity:0!important}", ".is-xray-mode.ping-through .xray-packet-orb{animation:xrayPktDyn 2.4s ease-in-out infinite;animation-delay:2s}", ".is-xray-mode .xray-packet-orb.orb2{animation-delay:3.2s;width:7px;height:7px;box-shadow:0 0 8px 3px rgba(255,255,255,0.5),0 0 20px rgba(var(--xto-ospf-rgb,57,255,20),0.6)}", ":not(.is-cleared).is-xray-mode.ping-through .xray-packet-orb{animation:none!important;opacity:0!important}", ":not(.is-cleared).is-xray-mode.ping-from-r1 .xray-packet-orb{animation:none!important;opacity:0!important}", ":not(.is-cleared).is-xray-mode.ping-cylinder-to-left .xray-packet-orb{animation:none!important;opacity:0!important}", ".is-xray-deep.ping-cylinder-to-left .de-tunnel:not(.left-side){display:none!important}", ".is-xray-deep.xray-state-full.ping-cylinder-to-left .de-tunnel.left-side{height:36px;opacity:1}", ".is-xray-deep.xray-state-full.ping-cylinder-to-left .de-tunnel.left-side .de-tunnel-fill{opacity:1;background:linear-gradient(180deg,rgba(var(--xto-ospf-rgb,57,255,20),0.08) 0%,rgba(var(--xto-ospf-rgb,57,255,20),0.03) 30%,rgba(var(--xto-ospf-rgb,57,255,20),0.03) 70%,rgba(var(--xto-ospf-rgb,57,255,20),0.08) 100%)}", ".is-xray-deep.xray-state-full.ping-cylinder-to-left .de-tunnel.left-side .de-tunnel-wall{background:var(--xto-ospf,#39ff14);box-shadow:0 0 6px rgba(var(--xto-ospf-rgb,57,255,20),0.5),0 0 14px rgba(var(--xto-ospf-rgb,57,255,20),0.2)}", ".is-xray-deep.xray-state-full.ping-cylinder-to-left .de-tunnel.left-side .de-tunnel-label{opacity:1;color:var(--xto-ospf,#39ff14);text-shadow:0 0 8px rgba(var(--xto-ospf-rgb,57,255,20),0.5);animation:xtunnelLabelPulse 2s ease-in-out infinite alternate}", ".is-xray-deep.ping-cylinder-to-left .de-hello-orb.out{display:none!important}", ".is-xray-deep.ping-cylinder-to-left .de-hello-orb.in{display:none!important}", ".is-xray-deep.ping-cylinder-to-left.hello-out .de-hello-orb.left-out{display:block!important;animation:deHelloLeftOut 10s ease-in-out infinite}", ".is-xray-deep.ping-cylinder-to-left.hello-in .de-hello-orb.left-in{display:block!important;animation:deHelloLeftIn 10s ease-in-out 5s infinite}", ".is-input-down.is-xray-mode .xray-packet-orb{animation:none!important;opacity:0!important}", ".ping-ok.is-xray-mode:not(.is-xray-deep) .xray-packet-orb{animation:xrayOvPingReq 4s ease-in-out infinite!important;animation-delay:0s!important}", ".ping-ok.is-xray-mode:not(.is-xray-deep) .xray-packet-orb.orb2{animation:xrayOvPingRep 4s ease-in-out infinite!important;animation-delay:2s!important}", ".is-xray-mode .topology{background:rgba(5,15,25,0.4)!important;border:1px solid rgba(var(--xto-link-rgb,0,229,255),0.2)!important;overflow:hidden}", ".is-xray-mode .topo-box{background:rgba(0,15,30,0.95)!important;border-color:var(--xto-link,#00e5ff)!important;box-shadow:0 0 15px rgba(var(--xto-link-rgb,0,229,255),0.3),inset 0 0 20px rgba(var(--xto-link-rgb,0,229,255),0.08)!important;position:relative;z-index:1}", ".is-xray-mode .topo-box:not(.target) h4{color:var(--xto-link,#00e5ff)!important;text-shadow:0 0 8px rgba(var(--xto-link-rgb,0,229,255),0.5)}", ".is-xray-mode .topo-box:not(.target) .role{color:rgba(var(--xto-link-rgb,0,229,255),0.6)!important}", ".is-xray-mode .topo-box:not(.target) .terminal-hint{visibility:hidden}", ".is-xray-mode .topo-iface .ip,.is-xray-mode .topo-link-subnet{pointer-events:auto!important;cursor:pointer!important}", ".is-xray-mode a.topo-box-link{pointer-events:none!important;cursor:default!important}", ".is-xray-mode .topo-box.target .role,.is-xray-mode .topo-box.target .topo-iface,.is-xray-mode .topo-box.target .terminal-hint{visibility:hidden}", ".is-xray-mode .xray-logic .label{color:#78909c!important}", ".is-xray-mode .xray-logic .ip{color:var(--rc-topo-ip)!important;cursor:pointer;border-radius:2px;padding:0 2px;pointer-events:auto;position:relative;z-index:6}", ".is-xray-mode .xray-logic .ip.copied{background:#27ae60!important;color:#fff!important}", ".is-xray-mode .topo-box.target{border-color:var(--xto-ospf,#39ff14)!important;border-width:2px!important;box-shadow:none!important;outline:none;animation:xrayR1Blink 1.5s ease-in-out infinite alternate}", ".is-xray-mode .topo-box.target h4{visibility:visible!important;color:var(--xto-ospf,#39ff14)!important;text-shadow:0 0 10px rgba(var(--xto-ospf-rgb,57,255,20),0.6);position:relative;z-index:8}", ".is-xray-mode .topo-box.deepdive-target:not(.target){border-color:var(--xto-ospf,#39ff14)!important;border-width:2px!important;box-shadow:0 0 12px rgba(var(--xto-ospf-rgb,57,255,20),0.35)!important;cursor:pointer}", ".is-xray-mode .topo-box.deepdive-target:not(.target) h4{color:var(--xto-ospf,#39ff14)!important;text-shadow:0 0 8px rgba(var(--xto-ospf-rgb,57,255,20),0.5)}", ".is-xray-mode a.topo-box-link:has(> .topo-box.deepdive-target){cursor:pointer;pointer-events:auto!important}", ".is-xray-mode .topo-link-line{background:#607d8b!important;box-shadow:none!important;height:4px!important;position:relative;z-index:1}", ".is-xray-mode .topo-link-label{color:rgba(var(--xto-link-rgb,0,229,255),0.8)!important;text-shadow:0 0 6px rgba(var(--xto-link-rgb,0,229,255),0.4)}", ".is-xray-mode .topo-link-subnet{color:rgba(var(--xto-link-rgb,0,229,255),0.6)!important}", "@keyframes xrayR1Blink{from{outline:2px solid transparent;outline-offset:2px;filter:drop-shadow(0 0 4px rgba(var(--xto-ospf-rgb,57,255,20),0.2))}to{outline:3px solid var(--xto-ospf,#39ff14);outline-offset:4px;filter:drop-shadow(0 0 20px rgba(var(--xto-ospf-rgb,57,255,20),0.8)) drop-shadow(0 0 40px rgba(var(--xto-ospf-rgb,57,255,20),0.4))}}", ".is-xray-mode .topo-link-line{transition:stroke 0.5s,stroke-width 0.3s,filter 0.5s}", ".is-xray-mode .topo-link-line{align-self:stretch!important;width:auto!important;margin-left:-5px!important;margin-right:-5px!important}", ".is-xray-mode{background:#03030a!important;color:#b0d4e8!important}", ".is-xray-mode .header{background:rgba(3,5,12,0.98)!important;border-bottom-color:rgba(var(--xto-link-rgb,0,229,255),0.3)!important}", ".is-xray-mode .header h1,.is-xray-mode .header h1 a{color:var(--xto-link,#00e5ff)!important}", ".is-xray-mode .scenario-title{color:rgba(var(--xto-link-rgb,0,229,255),0.7)!important}", ".is-xray-mode .difficulty{background:rgba(var(--xto-link-rgb,0,229,255),0.15)!important;color:var(--xto-link,#00e5ff)!important}", ".is-xray-mode .lab-timer{background:rgba(0,15,30,0.8)!important;color:var(--xto-link,#00e5ff)!important;border-color:rgba(var(--xto-link-rgb,0,229,255),0.3)!important}", ".is-xray-mode .lab-plan{color:rgba(var(--xto-link-rgb,0,229,255),0.4)!important}", ".is-xray-mode .user-info{border-left-color:rgba(var(--xto-link-rgb,0,229,255),0.2)!important}", ".is-xray-mode .user-name{color:var(--xto-link,#00e5ff)!important}", ".is-xray-mode .user-rank-ja,.is-xray-mode .user-rank-en{color:rgba(var(--xto-link-rgb,0,229,255),0.5)!important}", ".is-xray-mode .question-map{background:rgba(3,5,12,0.95)!important;border-bottom-color:rgba(var(--xto-link-rgb,0,229,255),0.15)!important}", ".is-xray-mode .qmap-sep{color:rgba(var(--xto-link-rgb,0,229,255),0.2)!important}", ".is-xray-mode .topo-target-label{color:var(--xto-ospf,#39ff14)!important;text-shadow:0 0 8px rgba(var(--xto-ospf-rgb,57,255,20),0.5)}", ".rcl-refonly-badge{position:absolute;top:3px;right:3px;background:rgba(255,183,77,0.18);color:#ffb74d;border:1px solid rgba(255,183,77,0.5);border-radius:3px;font-size:9px;font-weight:bold;padding:1px 5px;z-index:9;pointer-events:none;line-height:1.3}", ".is-xray-mode .xray-grid-overlay{opacity:1}", ".is-xray-mode .xray-logic{opacity:1;transition:none}", ".is-cleared .xray-initial{display:none}", ".is-cleared .xray-cleared{display:flex}", ".xray-focus-close{position:absolute;top:8px;right:26px;z-index:20;background:rgba(255,100,60,0.15);color:#f96;border:1px solid rgba(255,100,60,0.4);border-radius:6px;padding:5px 12px;font-size:12px;font-weight:600;cursor:pointer;opacity:0;pointer-events:none;transition:opacity 0.3s}", ".is-xray-deep .xray-holo-panel{display:none!important}", ".is-xray-deep .xray-focus-close{opacity:1;pointer-events:auto}", ".trace-active .xray-focus-close{opacity:0!important;pointer-events:none!important}", ".is-xray-mode .topo-diagram{position:relative;overflow:visible!important}", ".is-xray-mode .xray-flash-scene{display:block}", ".is-cleared .xray-trace{display:none}", ".is-xray-mode .topo-box.target{cursor:pointer}", ".is-xray-mode a.topo-box-link:has(> .topo-box.target){cursor:pointer}", ".is-xray-mode .capture-panel,.is-xray-mode .hint,.is-xray-mode .problem,.is-xray-mode .explanation,.is-xray-mode .info,.is-xray-mode .result-panel,.is-xray-mode .link-status,.is-xray-mode .neighbor-panel{background:rgba(3,8,16,0.9)!important;border-color:rgba(var(--xto-link-rgb,0,229,255),0.2)!important;color:#b0d4e8!important}", ".is-xray-mode .capture-header{background:rgba(0,15,30,0.7)!important}", ".is-xray-mode .capture-header h3{color:var(--xto-link,#00e5ff)!important}", ".is-xray-mode .capture-body{background:rgba(3,8,16,0.6)!important}", ".is-xray-mode .tab-btn{background:rgba(0,15,30,0.6)!important;color:rgba(var(--xto-link-rgb,0,229,255),0.5)!important}", ".is-xray-mode .tab-btn.active{background:rgba(var(--xto-link-rgb,0,229,255),0.12)!important;color:var(--xto-link,#00e5ff)!important}", ".is-xray-mode .tab-content{background:rgba(3,8,16,0.8)!important}", ".is-xray-mode .hint h3{color:rgba(var(--xto-link-rgb,0,229,255),0.7)!important}", ".is-xray-mode .problem h3{color:rgba(var(--xto-link-rgb,0,229,255),0.7)!important}", ".is-xray-mode .hint code,.is-xray-mode .problem code{background:rgba(var(--xto-link-rgb,0,229,255),0.08)!important;color:var(--xto-link,#00e5ff)!important}", ".is-xray-mode .hint-level{background:rgba(0,15,30,0.5)!important;border-left-color:rgba(var(--xto-link-rgb,0,229,255),0.3)!important;color:#b0d4e8!important}", ".is-xray-mode .hint-level.standard-tier{background:rgba(123,44,191,0.1)!important;border-left-color:rgba(167,139,250,0.5)!important}", ".is-xray-mode .hint-level.standard-tier strong{color:#a78bfa!important}", ".is-xray-mode .hint-btn{background:rgba(var(--xto-link-rgb,0,229,255),0.1)!important;border-color:rgba(var(--xto-link-rgb,0,229,255),0.3)!important;color:var(--xto-link,#00e5ff)!important}", ".is-xray-mode .topo-flow-node{background:rgba(0,15,30,0.6)!important;border-color:rgba(var(--xto-link-rgb,0,229,255),0.3)!important;color:var(--xto-link,#00e5ff)!important}", ".is-xray-mode .seg-label,.is-xray-mode .seg-arrow,.is-xray-mode .arrow-line{color:rgba(var(--xto-link-rgb,0,229,255),0.5)!important}", ".is-xray-mode .ttyd-card{background:rgba(3,8,16,0.9)!important;border:1px solid rgba(var(--xto-link-rgb,0,229,255),0.2)!important}", ".is-xray-mode .ttyd-card-header{background:rgba(0,15,30,0.7)!important}", ".is-xray-mode .ttyd-card-header h3{color:#0f0!important}", ".is-xray-mode .ttyd-toggle{color:#0f0!important}", ".is-xray-mode .ttyd-radios label{color:rgba(0,255,0,0.7)!important}", '.is-xray-mode .ttyd-radios input[type="radio"]{accent-color:var(--xto-link,#00e5ff)!important}', ".is-xray-mode .ttyd-card,.is-xray-mode .ttyd-card *{pointer-events:auto!important;cursor:auto!important}", ".is-xray-mode .ttyd-card a,.is-xray-mode .ttyd-card button{pointer-events:auto!important;cursor:pointer!important;opacity:1!important}", ".is-xray-mode .floating-action button{background:rgba(var(--xto-link-rgb,0,229,255),0.15)!important;color:var(--xto-link,#00e5ff)!important;box-shadow:0 0 15px rgba(var(--xto-link-rgb,0,229,255),0.2)!important}", ".is-xray-mode .scroll-top button{background:rgba(0,15,30,0.8)!important;color:var(--xto-link,#00e5ff)!important;border-color:rgba(var(--xto-link-rgb,0,229,255),0.3)!important}", ".is-xray-mode a:not(.critical-tl-btn):not(.unlock-btn):not(.logo-link):not(.bp-more),.is-xray-mode button:not(.btn-xray):not(.xray-focus-close):not(.xray-deep-mode-toggle):not(.xray-trace-btn):not(.topo-zoom button):not(.trace-close):not(.trace-back):not(.trace-next):not(.critical-btn):not(.end-mode):not(.replay-skip):not(.shutdown-btn):not(#font-size-btn):not(.bp-x){pointer-events:none!important;cursor:default!important}", ".is-xray-mode .controls .btn,.is-xray-mode .floating-action .check-float,.is-xray-mode .floating-action .reset-mode,.is-xray-mode .floating-action .fb-float-btn{opacity:0.3!important}", ".is-xray-mode .capture-btn,.is-xray-mode .hint-btn,.is-xray-mode .check-btn,.is-xray-mode .reset-btn{opacity:0.3!important}", ".is-xray-mode .header h1 a,.is-xray-mode .logo-link{pointer-events:auto!important;cursor:pointer!important}", ".is-xray-mode .qmap-item,.is-xray-mode .qmap-nav{pointer-events:none!important;cursor:default!important;opacity:0.4!important}", ".is-xray-mode .capture-header{pointer-events:none!important}", ".is-xray-mode .tab-btn{pointer-events:none!important;opacity:0.4!important}", ".is-xray-mode .scroll-top button{pointer-events:none!important;opacity:0.3!important}", ".is-xray-mode .help-guide-btn{pointer-events:none!important;opacity:0.3!important}", ".xray-flash{position:fixed;top:0;left:0;right:0;bottom:0;pointer-events:none;z-index:9999;opacity:0}", ".xray-flash.active{animation:xrayFlashBang 0.8s ease-out}", "@keyframes xrayFlashBang{0%{opacity:0.9;background:radial-gradient(circle,rgba(255,200,100,0.95),rgba(var(--xto-idle-rgb,255,140,0),0.7) 40%,transparent 70%)}30%{opacity:0.6;background:linear-gradient(90deg,transparent 15%,rgba(var(--xto-idle-rgb,255,140,0),0.6) 35%,rgba(255,200,100,0.9) 50%,rgba(var(--xto-idle-rgb,255,140,0),0.6) 65%,transparent 85%)}100%{opacity:0}}", ".is-xray-deep .capture-panel,.is-xray-deep .hint,.is-xray-deep .hint-level,.is-xray-deep .problem,.is-xray-deep .explanation,.is-xray-deep .result-panel,.is-xray-deep .next-question,.is-xray-deep .question-map,.is-xray-deep .floating-action,.is-xray-deep .scroll-top{display:none!important}", ".is-xray-deep .mode-title{display:none!important}", ".is-xray-deep .xray-spark-container{display:none!important}", ".is-xray-deep .xray-hello-container{display:none!important}", ".is-xray-deep .xray-packet-orb{display:none!important}", ".is-xray-deep .xray-ping-orb{display:none!important}", ".is-xray-deep .xray-fib-entry{display:none!important}", "body.trace-active .main{margin-left:370px;transition:margin-left 0.3s}", "body.trace-active .header{margin-left:370px;transition:margin-left 0.3s}", "@media (max-width:800px){body.trace-active .main,body.trace-active .header{margin-left:0}}", ".is-xray-deep .xray-ospf-tunnel{display:none!important}", '.xray-logic{position:absolute;top:0;left:0;right:0;bottom:0;display:flex;flex-direction:column;justify-content:center;padding:8px 10px;font-family:"Courier New",monospace;font-size:11px;line-height:1.7;color:rgba(var(--xto-link-rgb,0,229,255),0.85);text-align:left;opacity:0;pointer-events:none;z-index:5;overflow:hidden}', ".xray-logic .hl{color:var(--xto-ospf,#39ff14);font-weight:700}", ".xray-logic .warn{color:#ff6b35}", ".xray-logic .dim{color:rgba(var(--xto-link-rgb,0,229,255),0.4);font-size:11px}", ".xray-logic .off{color:#78909c;font-weight:700}", ".is-xray-mode .xray-logic{background:rgba(0,15,30,0.95)!important;border-radius:6px!important}", ".is-xray-mode .xray-ospf-unit{z-index:8!important}", ".is-xray-mode .xray-spark{background:var(--xto-idle,#ff8c00)!important;box-shadow:0 0 6px var(--xto-idle,#ff8c00)!important}", ".is-xray-mode .xray-spark-container{opacity:0!important}", ".is-xray-mode .route-arrow{display:none!important}", ".is-xray-mode .topo-link-subnet{display:none!important}", ".is-xray-mode .topo-tri-label{color:rgba(100,100,100,0.5)!important}", ".is-xray-mode .anim-status{display:none!important}", '.xray-holo-panel{position:absolute;top:50px;left:16px;z-index:10;background:rgba(0,8,16,0.92);border:1px solid rgba(var(--xto-idle-rgb,255,140,0),0.35);border-radius:6px;padding:14px 18px;font-family:"Courier New",monospace;font-size:11px;line-height:1.9;color:rgba(var(--xto-idle-rgb,255,140,0),0.9);box-shadow:0 0 20px rgba(var(--xto-idle-rgb,255,140,0),0.08);backdrop-filter:blur(8px);min-width:240px;max-width:280px;transition:all 0.5s;display:none}', ".is-xray-mode .xray-holo-panel{display:block}", ".xray-holo-panel .title{font-weight:700;font-size:12px;letter-spacing:1px;margin-bottom:6px;color:var(--xto-idle,#ff8c00);text-shadow:0 0 8px rgba(var(--xto-idle-rgb,255,140,0),0.5)}", ".xray-holo-panel .ok{color:var(--xto-ospf,#39ff14);font-weight:700}", ".xray-holo-panel .err{color:#ff4444;font-weight:700}", ".xray-holo-panel .dim{color:rgba(var(--xto-idle-rgb,255,140,0),0.35);font-size:10px}", ".xray-holo-panel .warn{color:var(--xto-idle,#ff8c00);font-weight:700}", ".topo-diagram:has(.topo-triangle) .xray-holo-panel{left:10px;top:10px}", ".topo-diagram:has(.topo-multi-node) ~ .xray-holo-panel{top:auto!important;bottom:16px!important;right:auto!important;left:16px!important}", ".xray-deep-engine{transition:none!important}", ":not(.ping-ok) .xray-ping-orb{display:none!important}", ".xray-flash-scene{position:absolute;top:0;left:0;width:100%;height:100%;z-index:50;pointer-events:none;opacity:0;display:none}", ".is-xray-mode .xray-flash-scene{display:block}", ".xray-flash-scene.fire{animation:xflashFire 0.8s ease-out forwards}", ".xray-flash-scene.full{animation:xflashFull 1.2s ease-out forwards}", "@keyframes xflashFull{0%{opacity:0.8;background:linear-gradient(90deg,transparent 20%,rgba(var(--xto-idle-rgb,255,140,0),0.6) 35%,rgba(255,200,100,0.9) 50%,rgba(var(--xto-idle-rgb,255,140,0),0.6) 65%,transparent 80%)}40%{opacity:0.4}100%{opacity:0}}", ".xray-hello-container{position:absolute;top:0;left:0;width:100%;height:100%;z-index:4;pointer-events:none;display:none}", ".xray-hello-pkt{position:absolute;width:8px;height:8px;border-radius:50%;background:var(--xto-idle,#ff8c00);box-shadow:0 0 10px 3px rgba(var(--xto-idle-rgb,255,140,0),0.7),0 0 25px rgba(var(--xto-idle-rgb,255,140,0),0.3);top:50%;transform:translateY(-50%);opacity:0;z-index:4}", ".xray-spark-container{position:absolute;top:calc(50% - 10px);transform:translate(50%,-50%);z-index:5;pointer-events:none;opacity:0;display:none}", ".xray-spark{position:absolute;width:3px;height:3px;border-radius:50%;background:#ff4444;box-shadow:0 0 6px #ff4444}", ".xray-spark:nth-child(1){top:-8px;left:0;animation:xsparkFly1 0.4s ease-out infinite}", ".xray-spark:nth-child(2){top:0;left:8px;animation:xsparkFly2 0.4s ease-out infinite}", ".xray-spark:nth-child(3){top:8px;left:2px;animation:xsparkFly3 0.4s ease-out infinite}", ".xray-spark:nth-child(4){top:-4px;left:-6px;animation:xsparkFly4 0.4s ease-out infinite}", ".xray-ospf-tunnel{position:absolute;top:0;left:0;width:100%;height:100%;z-index:0;pointer-events:none;overflow:hidden;display:none}", ".xray-bgp-established .xray-ospf-tunnel{display:block!important}", ".xray-bgp-established .xray-tunnel-wall{background:var(--xto-bgp,#a855f7);box-shadow:0 0 6px rgba(var(--xto-bgp-rgb,168,85,247),0.5),0 0 14px rgba(var(--xto-bgp-rgb,168,85,247),0.2)}", ".xray-bgp-established .xray-tunnel-fill{background:linear-gradient(180deg,rgba(var(--xto-bgp-rgb,168,85,247),0.34) 0%,rgba(var(--xto-bgp-rgb,168,85,247),0.20) 30%,rgba(var(--xto-bgp-rgb,168,85,247),0.20) 70%,rgba(var(--xto-bgp-rgb,168,85,247),0.34) 100%)}", ".xray-bgp-established .xray-tunnel-portal{background:linear-gradient(180deg,transparent,rgba(var(--xto-bgp-rgb,168,85,247),0.7),transparent)!important;box-shadow:0 0 12px rgba(var(--xto-bgp-rgb,168,85,247),0.4)!important}", ".xray-bgp-established .xray-tunnel-ring{background:rgba(var(--xto-bgp-rgb,168,85,247),0.12);box-shadow:0 0 3px rgba(var(--xto-bgp-rgb,168,85,247),0.08)}", ".xray-bgp-established .xray-tunnel-label{color:var(--xto-bgp,#a855f7);text-shadow:0 0 8px rgba(var(--xto-bgp-rgb,168,85,247),0.5)}", "#topo-diagram:not(.xray-overview-ready) .xray-tunnel-body,#topo-diagram:not(.xray-overview-ready) .xray-tunnel-portal,#topo-diagram:not(.xray-overview-ready) .xray-tunnel-label,#topo-diagram:not(.xray-overview-ready) .xray-ospf-tunnel{opacity:0!important;visibility:hidden!important;transition:none!important}", ".xray-tunnel-body{position:absolute;top:50%;left:var(--xr1,38%);right:var(--xr2r,30%);height:0;transform:translateY(-50%);border-radius:3px;overflow:hidden;opacity:0;transition:none}", ".xray-tunnel-wall{position:absolute;left:0;right:0;height:1.5px;background:var(--xto-idle,#ff8c00);box-shadow:0 0 6px rgba(var(--xto-idle-rgb,255,140,0),0.5),0 0 14px rgba(var(--xto-idle-rgb,255,140,0),0.2)}", ".xray-tunnel-wall.top{top:0}", ".xray-tunnel-wall.bot{bottom:0}", ".xray-tunnel-fill{position:absolute;top:0;left:0;width:100%;height:100%;background:linear-gradient(180deg,rgba(var(--xto-idle-rgb,255,140,0),0.08) 0%,rgba(var(--xto-idle-rgb,255,140,0),0.03) 30%,rgba(var(--xto-idle-rgb,255,140,0),0.03) 70%,rgba(var(--xto-idle-rgb,255,140,0),0.08) 100%);opacity:0;transition:opacity 0.6s ease 0s}", ".xray-tunnel-ring{position:absolute;top:50%;height:100%;width:1px;background:rgba(var(--xto-idle-rgb,255,140,0),0.12);transform:translateY(-50%);box-shadow:0 0 3px rgba(var(--xto-idle-rgb,255,140,0),0.08);opacity:0;transition:opacity 0.4s}", ".xray-tunnel-portal{position:absolute;top:50%;width:4px;height:36px;transform:translateY(-50%);border-radius:2px;opacity:0;transition:all 0.6s ease 0.2s;z-index:3}", ".xray-tunnel-portal.entry{left:var(--xr1,38%);background:linear-gradient(180deg,transparent,rgba(var(--xto-idle-rgb,255,140,0),0.7),transparent);box-shadow:0 0 12px rgba(var(--xto-idle-rgb,255,140,0),0.4)}", ".xray-tunnel-portal.exit{right:var(--xr2r,30%);background:linear-gradient(180deg,transparent,rgba(var(--xto-idle-rgb,255,140,0),0.7),transparent);box-shadow:0 0 12px rgba(var(--xto-idle-rgb,255,140,0),0.4)}", '.xray-tunnel-label{position:absolute;top:calc(50% + 28px);left:50%;transform:translateX(-50%);font-family:"Courier New",monospace;font-size:11px;font-weight:700;color:var(--xto-idle,#ff8c00);text-shadow:0 0 8px rgba(var(--xto-idle-rgb,255,140,0),0.5);letter-spacing:2px;opacity:0;z-index:4;transition:opacity 0.6s ease 0.8s;white-space:nowrap}', ".xray-state-full .xray-tunnel-wall{background:var(--xto-ospf,#39ff14)!important;box-shadow:0 0 6px rgba(var(--xto-ospf-rgb,57,255,20),0.5),0 0 14px rgba(var(--xto-ospf-rgb,57,255,20),0.2)!important}", ".xray-state-full .xray-tunnel-fill{background:linear-gradient(180deg,rgba(var(--xto-ospf-rgb,57,255,20),0.08) 0%,rgba(var(--xto-ospf-rgb,57,255,20),0.03) 30%,rgba(var(--xto-ospf-rgb,57,255,20),0.03) 70%,rgba(var(--xto-ospf-rgb,57,255,20),0.08) 100%)!important}", ".xray-state-full .xray-tunnel-portal{background:linear-gradient(180deg,transparent,rgba(var(--xto-ospf-rgb,57,255,20),0.7),transparent)!important;box-shadow:0 0 12px rgba(var(--xto-ospf-rgb,57,255,20),0.4)!important}", ".xray-state-full .xray-tunnel-ring{background:rgba(var(--xto-ospf-rgb,57,255,20),0.12)!important;box-shadow:0 0 3px rgba(var(--xto-ospf-rgb,57,255,20),0.08)!important}", ".xray-state-full .xray-tunnel-label{color:var(--xto-ospf,#39ff14)!important;text-shadow:0 0 8px rgba(var(--xto-ospf-rgb,57,255,20),0.5)!important}", ".xray-ping-orb{position:absolute;width:8px;height:8px;border-radius:50%;background:radial-gradient(circle,#fff 30%,rgba(255,255,255,0.6) 60%,transparent 100%);box-shadow:0 0 10px 3px rgba(255,255,255,0.6),0 0 20px rgba(var(--xto-idle-rgb,255,140,0),0.4);top:50%;transform:translateY(-50%);z-index:8;opacity:0;pointer-events:none;display:none}", '.xray-fib-entry{position:absolute;bottom:16px;left:50%;transform:translateX(-50%);z-index:10;font-family:"Courier New",monospace;font-size:14px;font-weight:700;color:var(--xto-link,#00e5ff);text-shadow:0 0 12px rgba(var(--xto-link-rgb,0,229,255),0.6);opacity:0;pointer-events:none;white-space:nowrap;transition:opacity 0.3s;display:none}', ".is-xray-mode .topo-triangle .topo-box{background:rgba(0,15,30,0.95)!important}", ".is-xray-mode .topo-triangle .topo-box.target{background:rgba(0,20,10,0.95)!important}", ".topo-triangle svg line{transition:stroke 0.5s,stroke-width 0.3s,filter 0.5s}", ".topo-link{position:relative}", ".topo-link-pipe{position:absolute;top:0;left:0;right:0;height:4px;display:none;pointer-events:none;z-index:0}", ".topo-link-pipe.pipe-full,.topo-link-pipe.pipe-2way,.topo-link-pipe.pipe-exchange,.topo-link-pipe.pipe-init,.topo-link-pipe.pipe-bgp,.topo-link-pipe.pipe-bgp-idle{display:block}", ".topo-link-pipe.pipe-full,.topo-link-pipe.pipe-exchange{--pipe-col:var(--xto-ospf,#39ff14);--pipe-glow:rgba(var(--xto-ospf-rgb,57,255,20),0.6)}", ".topo-link-pipe.pipe-2way,.topo-link-pipe.pipe-init{--pipe-col:var(--xto-idle,#ff8c00);--pipe-glow:rgba(var(--xto-idle-rgb,255,140,0),0.6)}", ".topo-link-pipe.pipe-bgp,.topo-link-pipe.pipe-bgp-idle{--pipe-col:var(--xto-bgp,#a855f7);--pipe-glow:rgba(var(--xto-bgp-rgb,168,85,247),0.6)}", '.topo-link-pipe::before,.topo-link-pipe::after{content:"";position:absolute;left:0;right:0;height:2.5px;background:repeating-linear-gradient(90deg,var(--pipe-col) 0 10px,transparent 10px 16px);background-size:16px 100%;filter:drop-shadow(0 0 6px var(--pipe-glow))}', ".topo-link-pipe.pipe-full::before,.topo-link-pipe.pipe-full::after,.topo-link-pipe.pipe-2way::before,.topo-link-pipe.pipe-2way::after,.topo-link-pipe.pipe-bgp::before,.topo-link-pipe.pipe-bgp::after{animation:pipeFlow 1.2s linear infinite}", ".topo-link-pipe.pipe-bgp-idle::before,.topo-link-pipe.pipe-bgp-idle::after{opacity:0.42}", ".topo-link-pipe::before{top:-4px}", ".topo-link-pipe::after{bottom:-4px}", ".topo-link-pipe.pipe-inner{z-index:2}", ".topo-link-pipe.pipe-inner::before,.topo-link-pipe.pipe-inner::after{height:2px}", ".topo-link-pipe.pipe-inner::before{top:-3px}", ".topo-link-pipe.pipe-inner::after{bottom:-3px}", ".topo-link-pipe.pipe-coexist::before{top:-7px}", ".topo-link-pipe.pipe-coexist::after{bottom:-7px}", "@keyframes pipeFlow{to{background-position:16px 0}}", ".topo-diagram:has(.topo-link-pipe) .xray-ping-orb,.topo-diagram:has(.topo-link-pipe) .xray-packet-orb,.topo-diagram:has(.topo-link-pipe) .xray-hello-pkt{top:calc(50% - 9px)}", ".is-xray-mode .topo-diagram:has(.topo-link-pipe) .xray-ospf-tunnel{display:none!important}", ".is-xray-mode .topo-diagram:has(.topo-triangle) .xray-ospf-tunnel,.is-xray-mode .topo-diagram:has(.topo-multi-node) .xray-ospf-tunnel,.is-xray-mode .topo-diagram:has(.topo-inverted-v) .xray-ospf-tunnel{display:none!important}", ".is-xray-mode .topo-diagram:has(.topo-triangle) .xray-packet-orb,.is-xray-mode .topo-diagram:has(.topo-multi-node) .xray-packet-orb,.is-xray-mode .topo-diagram:has(.topo-inverted-v) .xray-packet-orb{display:none!important}", ".is-xray-mode .topo-diagram:has(.topo-triangle) .xray-hello-container,.is-xray-mode .topo-diagram:has(.topo-multi-node) .xray-hello-container,.is-xray-mode .topo-diagram:has(.topo-inverted-v) .xray-hello-container{display:none!important}", ".is-xray-mode .topo-diagram:has(.topo-triangle) .xray-ping-orb,.is-xray-mode .topo-diagram:has(.topo-multi-node) .xray-ping-orb,.is-xray-mode .topo-diagram:has(.topo-inverted-v) .xray-ping-orb{display:none!important}", ".is-xray-mode .topo-diagram:has(.topo-triangle) .xray-spark-container,.is-xray-mode .topo-diagram:has(.topo-multi-node) .xray-spark-container,.is-xray-mode .topo-diagram:has(.topo-inverted-v) .xray-spark-container{display:none!important}", ".is-xray-mode .topo-diagram:has(.topo-triangle) .xray-lsa-container,.is-xray-mode .topo-diagram:has(.topo-multi-node) .xray-lsa-container,.is-xray-mode .topo-diagram:has(.topo-inverted-v) .xray-lsa-container{display:none!important}", ".is-xray-mode .topo-diagram:has(.topo-triangle) .xray-fib-entry,.is-xray-mode .topo-diagram:has(.topo-multi-node) .xray-fib-entry,.is-xray-mode .topo-diagram:has(.topo-inverted-v) .xray-fib-entry{display:none!important}", "@keyframes triRouteDash{to{stroke-dashoffset:-28}}", ".de-lsa-container{position:absolute;top:0;left:0;width:100%;height:100%;z-index:6;pointer-events:none}", ".de-routing{position:absolute;bottom:2%;left:90px;z-index:8;max-height:70%;overflow-y:auto;background:rgba(0,8,16,0.92);border:1px solid rgba(var(--xto-link-rgb,0,229,255),0.4);border-radius:5px;padding:9px 11px;font-family:\"Courier New\",monospace;font-size:10.5px;color:rgba(var(--xto-link-rgb,0,229,255),0.92);box-shadow:0 0 18px rgba(var(--xto-link-rgb,0,229,255),0.1);backdrop-filter:blur(6px);min-width:220px;max-width:280px;pointer-events:auto}", ".de-routing:empty{display:none!important}", ".de-rt-hd{font-size:11px;letter-spacing:0.5px;opacity:0.9;margin-bottom:7px;font-weight:700}", ".de-rt-tbl{border-collapse:collapse;width:100%}", ".de-rt-note{margin-top:5px;font-size:10px;line-height:1.4;color:#b0bec5;white-space:normal}", ".de-rt-note-warn{color:#ffcc80}", ".de-rt-tbl td{padding:2px 8px 2px 0;white-space:nowrap;color:rgba(var(--xto-link-rgb,0,229,255),0.92)}", ".de-rt-tbl td.de-rt-proto{color:#78909c;font-size:9px;text-align:right;width:100%}", ".de-rt-tbl tr[data-prefix]{cursor:pointer}", ".de-rt-tbl tr[data-prefix]:hover td{background:rgba(var(--xto-link-rgb,0,229,255),0.12)}", ".de-rt-tbl tr.de-rt-sel td{background:rgba(57,255,20,0.18);color:#5fe38a}", ".de-skin-wrap{position:absolute;left:30px;bottom:2.5%;z-index:9;pointer-events:auto}" + ".de-skin-wrap:empty{display:none}" + ".de-skin-btn{cursor:pointer;font:700 9px monospace;background:rgba(0,8,16,0.92);color:rgba(var(--xto-link-rgb,0,229,255),0.95);border:1px solid rgba(var(--xto-link-rgb,0,229,255),0.5);border-radius:5px;padding:3px 7px;backdrop-filter:blur(6px)}" + ".de-skin-btn:hover{background:rgba(var(--xto-link-rgb,0,229,255),0.14)}" + ".de-skin-pop{position:absolute;left:0;bottom:100%;margin-bottom:6px;background:rgba(0,8,16,0.96);border:1px solid rgba(var(--xto-link-rgb,0,229,255),0.5);border-radius:6px;padding:7px;min-width:158px;box-shadow:0 0 18px rgba(0,0,0,0.5)}" + ".de-skin-pop[hidden]{display:none}" + ".de-skin-pop-hd{font:700 9.5px monospace;color:#78909c;letter-spacing:0.5px;margin:0 2px 5px;text-transform:uppercase}" + ".de-skin-item{display:block;width:100%;text-align:left;cursor:pointer;font:12px monospace;background:transparent;color:rgba(var(--xto-link-rgb,0,229,255),0.92);border:1px solid transparent;border-radius:4px;padding:4px 8px;margin:1px 0}" + ".de-skin-item:hover{background:rgba(var(--xto-link-rgb,0,229,255),0.12)}" + ".de-skin-item.de-skin-on{background:rgba(var(--xto-link-rgb,0,229,255),0.18);border-color:rgba(var(--xto-link-rgb,0,229,255),0.5);font-weight:700}" + ".de-skin-full{display:block;margin-top:5px;padding:5px 8px 2px;font:11px monospace;color:#78909c;text-decoration:none;border-top:1px solid rgba(120,144,156,0.3)}" + ".de-skin-full:hover{color:rgba(var(--xto-link-rgb,0,229,255),0.95)}", "body.xray-rt-noarrow .de-fwd-a,body.xray-rt-noarrow .de-fwd-b,body.xray-rt-noarrow .de-flow,body.xray-rt-noarrow #de-cyl-fwd-arrow,body.xray-topo-preview .de-fwd-a,body.xray-topo-preview .de-fwd-b,body.xray-topo-preview .de-flow,body.xray-topo-preview #de-cyl-fwd-arrow{display:none!important}", "body.xray-oss-deep .de-ping-orb,body.xray-oss-deep .de-packet,body.xray-oss-deep .de-ping-ball,body.xray-oss-deep .de-conn-ball{display:none!important}", ".de-lsa{position:absolute;width:8px;height:4px;border-radius:2px;background:var(--xto-idle,#ff8c00);box-shadow:0 0 8px rgba(var(--xto-idle-rgb,255,140,0),0.7);opacity:0}", ".is-xray-deep.xray-state-exchange .de-lsa{animation:deLsaGather var(--dur) ease-in var(--delay) infinite}", "@keyframes deLsaGather{0%{opacity:0;transform:scale(0.4)}8%{opacity:1;transform:scale(1)}60%{opacity:1;transform:scale(1)}80%{left:calc(50% + 10px);top:70%;opacity:0.8;transform:scale(0.5)}100%{left:50%;top:76%;opacity:0;transform:scale(0.2)}}", "@keyframes deLsaGatherLeft{0%{opacity:0;transform:scale(0.4)}8%{opacity:1;transform:scale(1)}60%{opacity:1;transform:scale(1)}80%{left:calc(50% - 10px);top:70%;opacity:0.8;transform:scale(0.5)}100%{left:50%;top:76%;opacity:0;transform:scale(0.2)}}", "@keyframes deLsaGatherRight{0%{opacity:0;transform:scale(0.4)}8%{opacity:1;transform:scale(1)}60%{opacity:1;transform:scale(1)}80%{left:calc(82% - 10px);top:70%;opacity:0.8;transform:scale(0.5)}100%{left:82%;top:76%;opacity:0;transform:scale(0.2)}}", ".is-xray-deep.xray-state-inactive .de-packet{background:var(--xto-idle,#ff8c00);box-shadow:0 0 10px 4px rgba(var(--xto-idle-rgb,255,140,0),0.7),0 0 20px rgba(var(--xto-idle-rgb,255,140,0),0.3);animation:deHelloReject 3s ease-in-out infinite!important;opacity:0}", ".is-xray-deep:not(.xray-state-init):not(.xray-state-exchange):not(.xray-state-full) .de-packet.p2{animation-delay:1.5s!important}", "@keyframes deHelloReject{0%{left:96%;opacity:0;transform:translateY(-50%) scale(0.4)}8%{opacity:1;transform:translateY(-50%) scale(1)}40%{left:calc(50% + 70px);opacity:1;transform:translateY(-50%) scale(1)}50%{left:calc(50% + 65px);opacity:1;transform:translateY(-50%) scale(1.5)}55%{left:calc(50% + 70px);opacity:0.5;transform:translateY(-50%) scale(0.5)}65%{left:calc(50% + 80px);opacity:0}100%{left:calc(50% + 80px);opacity:0}}", ".is-xray-deep.xray-state-init .de-packet,.is-xray-deep.xray-state-exchange .de-packet{animation:none!important;opacity:0!important}", "@keyframes ospfCorePulse{0%{transform:translate(-50%,-50%) scale(0.8);box-shadow:0 0 6px var(--xto-idle,#ff8c00)}100%{transform:translate(-50%,-50%) scale(1.3);box-shadow:0 0 16px var(--xto-idle,#ff8c00)}}", ".is-xray-mode.xray-state-init .topo-box.target .xray-ospf-unit,.is-xray-mode.xray-state-exchange .topo-box.target .xray-ospf-unit,.is-xray-mode.xray-state-full .topo-box.target .xray-ospf-unit{border-color:var(--xto-idle,#ff8c00);box-shadow:0 0 12px rgba(var(--xto-idle-rgb,255,140,0),0.5)}", ".is-xray-mode.xray-state-init .topo-box.target .xray-ospf-unit .xray-ospf-dot,.is-xray-mode.xray-state-exchange .topo-box.target .xray-ospf-unit .xray-ospf-dot{background:var(--xto-idle,#ff8c00);box-shadow:0 0 8px var(--xto-idle,#ff8c00);animation:ospfCorePulse 0.8s ease-in-out infinite alternate}", ".is-xray-mode.xray-state-full .topo-box.target .xray-ospf-unit .xray-ospf-dot{background:var(--xto-idle,#ff8c00);box-shadow:0 0 10px var(--xto-idle,#ff8c00)}", ".xray-fib-entry{display:none!important}", "@keyframes xlinkPulse{0%{box-shadow:0 0 10px rgba(var(--xto-idle-rgb,255,140,0),0.4)}100%{box-shadow:0 0 20px rgba(var(--xto-idle-rgb,255,140,0),0.8)}}", "@keyframes xlineBlink{0%{opacity:1}100%{opacity:0.35}}", ".xray-hello-container{position:absolute;top:0;left:0;width:100%;height:100%;z-index:4;pointer-events:none;display:none}", ".is-xray-mode.hello-out .xray-hello-container,.is-xray-mode.hello-in .xray-hello-container{display:block}", ".xray-hello-pkt{position:absolute;width:8px;height:8px;border-radius:50%;background:var(--xto-idle,#ff8c00);box-shadow:0 0 10px 3px rgba(var(--xto-idle-rgb,255,140,0),0.7),0 0 25px rgba(var(--xto-idle-rgb,255,140,0),0.3);top:50%;transform:translateY(-50%);opacity:0;z-index:4}", ".xray-iface-dot,.xray-if-dot{display:none}", ".is-xray-mode .xray-iface-dot,.is-xray-mode .xray-if-dot{display:inline-block}", ".is-xray-mode .topo-box:not(.target) .xray-logic{display:none!important}", ".is-replaying .btn-xray{display:none!important}", ".is-replaying .xray-focus-close{opacity:0!important;pointer-events:none!important}", ".is-replaying .xray-holo-panel{display:none!important}", ".replay-skip{position:fixed;bottom:24px;right:24px;z-index:9999;background:rgba(255,255,255,0.12);color:#ccc;border:1px solid rgba(255,255,255,0.3);padding:10px 22px;border-radius:24px;font-size:13px;font-weight:bold;cursor:pointer;pointer-events:auto;transition:all 0.3s;backdrop-filter:blur(6px);display:none}", ".replay-skip:hover{background:rgba(255,255,255,0.25);color:#fff;transform:translateY(-2px)}", ".is-replaying .replay-skip{display:block}", '[data-mode="troubleshoot"] .xray-trace-btn{color:#ccc;background:rgba(255,255,255,0.1);border-color:rgba(255,255,255,0.25);box-shadow:none}', '[data-mode="troubleshoot"] .xray-trace-btn:hover{background:rgba(255,255,255,0.2);color:#fff}', '[data-mode="destroy"] .xray-trace-btn{color:#fff;background:#e74c3c!important;border-color:#c0392b;box-shadow:0 0 25px rgba(231,76,60,0.6);z-index:8200!important;opacity:1!important;pointer-events:auto!important}', '[data-mode="destroy"] .xray-trace-btn:hover{background:rgba(231,76,60,0.2);color:#ff6b6b;box-shadow:0 0 30px rgba(231,76,60,0.3)}', ".capture-toggle{order:-1!important}", "#next-question-content a{color:var(--rc-accent,#4dd0e1);text-decoration:underline;font-weight:600}", "#next-question-content a:hover{color:#fff}",
    /* nx_state_marks (v1.9.3): a state is never told by colour alone - in the Routing Engine panel a value in the ok / problem /
       warning colour gets a mark before it (in every skin): \u2713 ok, \u2715 problem, ! warning */
    "#de-re-panel [style*=\"39ff14\" i]::before{content:\"\\2713  \";font-weight:700}", "#de-re-panel [style*=\"ff4444\" i]::before{content:\"\\2715  \";font-weight:700}", "#de-re-panel [style*=\"ff8c00\" i]::before{content:\"! \";font-weight:700}" ].join("\n");
  var target = document.head || document.documentElement || document.body;
  if (target) {
    target.appendChild(s);
  } else {
    document.addEventListener("DOMContentLoaded", function() {
      document.head.appendChild(s);
    });
  }
})();

window._xrayActiveSkin = null;

window._XRAY_SKIN_DEFAULT_COLORS = {
  ospf: {
    hex: "#39ff14",
    rgb: "57,255,20"
  },
  bgp: {
    hex: "#a855f7",
    rgb: "168,85,247"
  },
  link: {
    hex: "#00e5ff",
    rgb: "0,229,255"
  },
  idle: {
    hex: "#ff8c00",
    rgb: "255,140,0"
  },
  down: {
    hex: "#555555",
    rgb: "85,85,85"
  },
  static: {
    hex: "#888888",
    rgb: "136,136,136"
  }
};

function _xrayHexToRgb(hex) {
  var m = /^#?([0-9a-fA-F]{2})([0-9a-fA-F]{2})([0-9a-fA-F]{2})$/.exec(String(hex || "").trim());
  if (!m) return null;
  return parseInt(m[1], 16) + "," + parseInt(m[2], 16) + "," + parseInt(m[3], 16);
}

function _xrayApplySkinColors(skin) {
  var colors = skin && skin.colors || {};
  var defs = window._XRAY_SKIN_DEFAULT_COLORS;
  var css = ":root{";
  for (var key in defs) {
    if (!defs.hasOwnProperty(key)) continue;
    var hex = colors[key] || defs[key].hex;
    var rgb = _xrayHexToRgb(hex) || defs[key].rgb;
    css += "--xto-" + key + ":" + hex + ";--xto-" + key + "-rgb:" + rgb + ";";
  }
  css += "}";
  var el = document.getElementById("xray-skin-vars");
  if (!el) {
    el = document.createElement("style");
    el.id = "xray-skin-vars";
    var tgt = document.head || document.documentElement || document.body;
    if (tgt) {
      tgt.appendChild(el);
    } else {
      el = null;
    }
  }
  if (el) el.textContent = css;
}

function xraySetSkin(skin) {
  window._xrayActiveSkin = skin || null;
  _xrayApplySkinColors(window._xrayActiveSkin);
  return window._xrayActiveSkin;
}

function _escapeHtml(text) {
  return String(text == null ? "" : text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
/* a value as a quoted JS string literal for an inline on* handler attribute (JSON quoting, then HTML-escaped) */
function _xrayJsArg(v) {
  return _escapeHtml(JSON.stringify(String(v == null ? "" : v)));
}

if (typeof window._getIface !== "function") {
  window._getIface = function() {
    return "...";
  };
}

if (typeof window._xrayEnsureTopology !== "function") {
  window._xrayEnsureTopology = function() {};
}

// _xrayOspfFull(s): REAL OSPF full (proto non-dependent). Under --proto bgp collect the primary neighbor
// fields (neighbor_state/has_full) are BGP-oriented, so read the true OSPF neighbor full. Canonical SoT
// reviewed (2026-09-25) — single source for every OSPF-full decision (ball/tunnel/phase/LSDB/holo)
// to kill the one-site-at-a-time drift (Q15 tunnel regression proved the risk). nx_ospf_full_helper.
// nx_ospf_specific_fields (2026-10-01): a state that carries OSPF-specific fields (clab-collect always emits
// ospf_neighbor_full bool + ospf_neighbors[]) must be judged by THEM only — under --proto bgp the primary
// has_full / neighbor_state are the BGP session (BGP Established + OSPF down read as OSPF Full). Others
// (RCL / old collectors) keep the original fallback.
// nx_rtsel_arrow_color: colour of the FORWARD arrow for the selected routing-table row (null = no selection).
function _xrayRtSelArrowCol() {
  try {
    var _sel = window._xrayRtSel; if (!_sel || !_sel.prefix) return null;
    var _rt = (window._lastXrayState && window._lastXrayState.routing_table) || [];
    var _row = null;
    for (var i = 0; i < _rt.length; i++) { if ((_rt[i].prefix || "") === _sel.prefix) { if (_rt[i].selected) { _row = _rt[i]; break; } if (!_row) _row = _rt[i]; } }
    if (!_row) return null;
    var _p = String(_row.protocol || "").toLowerCase();
    return _p === "ospf" ? "#39ff14" : _p === "bgp" ? "#a855f7" : _p === "static" ? "#ffb347" : "#b0bec5";  /* connected etc. = gray (2026-10-02; Loser arrow is #8a97a6 dashed) */
  } catch (e) { return null; }
}
function _xrayOspfSpecific(s) {
  return !!(s && (typeof s.ospf_neighbor_full === "boolean" || Array.isArray(s.ospf_neighbors)));
}
function _xrayOspfNbrState(s) {
  if (_xrayOspfSpecific(s)) return s.ospf_neighbor_state || (_xrayOspfFull(s) ? "Full" : "None");
  return s && s.neighbor_state || "None";
}
function _xrayOspfFull(s) {
  if (_xrayOspfSpecific(s)) return !!(s.ospf_neighbor_full === true ||
    (Array.isArray(s.ospf_neighbors) && s.ospf_neighbors.some(function (n) { return n.full || n.state === "Full"; })));
  return !!(s && (s.ospf_neighbor_full || s.has_full || s.neighbor_state === "Full" ||
    (Array.isArray(s.ospf_neighbors) && s.ospf_neighbors.some(function (n) { return n.full || n.state === "Full"; }))));
}
// nx_link_state_only (2026-09-26, link-state display principle): the red link state
// (is-output-down / is-input-down, red-dash beam, ✖ marker) is decided ONLY by whether a real topology link
// interface is explicitly down. Route presence, route_resolution.out_iface, and interfaces missing from the
// state (e.g. the clab mgmt eth0 excluded by --exclude-mgmt) never make a link red. Single SoT for every
// red decision on the Standard single/linear view (reviewed).
function _xrayIsLinkIf(s, n) {
  var ifs = (s && s.interfaces) || {};
  if (!n || /^lo/i.test(n) || /^system\d/.test(n) || !ifs[n]) return false;
  return !/^172\.20\.20\./.test(String(ifs[n].ip || ""));   // clab mgmt (same test as the Simple radial)
}
function _xrayLinkDown(s, n) {
  return _xrayIsLinkIf(s, n) && s.interfaces[n].up === false;
}
// nx_link_sides_topo (2026-09-26): node position for side assignment. SAME source
// and order as the single-link tunnel angle (rendered overview via _xrayOvXY, then cfg.positions), so the red
// side can never disagree with where the link/tunnel is drawn.
function _xrayNodeXY(id) {
  if (!id) return null;
  var p = typeof _xrayOvXY === "function" ? _xrayOvXY(id) : null;
  if (p) return p;
  var P = (typeof window !== "undefined" && window._scenarioConfig || {}).positions;
  return P && P[id] && typeof P[id].x === "number" ? { x: P[id].x, y: P[id].y } : null;
}
// Left/right link sides for red — TOPOLOGY + LAYOUT only (never the route, never wan_iface/lan_iface, which the
// collector derives from the route/neighbors: q1 WAN shut had wan=mgmt, lan=the shut WAN IF -> red on the wrong
// side). Links = the per-peer *_iface the collector emits from clab.yml links. Side = is the peer drawn right or
// left of this node. Every link lands on exactly one side (an unassigned down link would be a missed fault):
// ambiguous x (no position / vertical) -> deterministic declared order (single link -> output/right; otherwise
// first -> left, rest -> right). States without per-peer hints (demo/static) keep the wan/lan hints, real links only.
function _xrayLinkSides(s) {
  s = s || {};
  var skip = { wan_iface: 1, lan_iface: 1, out_iface: 1 };
  var links = [];
  Object.keys(s).forEach(function (k) {
    if (skip[k] || !/_iface$/.test(k)) return;
    var ifn = s[k];
    if (typeof ifn !== "string" || !_xrayIsLinkIf(s, ifn)) return;
    if (links.some(function (l) { return l.iface === ifn; })) return;
    links.push({ peer: k.replace(/_iface$/, ""), iface: ifn });
  });
  var right = [], left = [];
  if (links.length === 1) {
    // nx_link_sides_single_out: a single-link node is drawn as ONE output beam tilted toward its peer (same
    // _xrayOvXY/positions source as the single-link tunnel angle), whichever side the peer is on -> output.
    right.push(links[0].iface);
  } else if (links.length) {
    var me = _xrayNodeXY(s.target_node || s.id), amb = [];
    links.forEach(function (l) {
      var p = me && _xrayNodeXY(l.peer);
      if (p && Math.abs(p.x - me.x) >= 8) (p.x > me.x ? right : left).push(l.iface);
      else amb.push(l);
    });
    amb.forEach(function (l) {
      if (links.length === 1) right.push(l.iface);
      else if (!left.length) left.push(l.iface);
      else right.push(l.iface);
    });
  } else {
    var o = _xrayIsLinkIf(s, s.wan_iface) ? s.wan_iface : "";
    var i = _xrayIsLinkIf(s, s.lan_iface) ? s.lan_iface : "";
    if (o) right.push(o);
    if (i && i !== o) left.push(i);
  }
  var anyDown = function (a) { return a.some(function (n) { return _xrayLinkDown(s, n); }); };
  return {
    outIfs: right,
    inIfs: left,
    outDown: anyDown(right),
    inDown: anyDown(left) || s.sv_link_up === false
  };
}
function xrayEvaluateState(s) {
  var protocol = window._xrayProtocol || "static";
  var ifaces = s.interfaces || {};
  var ifKeys = Object.keys(ifaces);
  var rr = s.route_resolution || {};
  var wanIf = s.wan_iface || rr.out_iface || ifKeys[0] || "";
  var lanIf = s.lan_iface || ifKeys[ifKeys.length - 1] || wanIf;
  // Count only REAL topology-link interfaces (those a wan/lan/peer *_iface field points at),
  // excluding lo AND non-link ifaces such as the containerlab mgmt eth0. A raw non-lo count treats
  // the clab mgmt iface as a second link, so singleLinkEdge stays false on a genuine single-link
  // leaf and the Input IF label/marker fall back to the frame's left edge (float + name clip).
  // Canonical: single-link-edge is judged by the real link-iface count, not the raw non-lo count
  // (memory reference_rcl_single_link_edge_nonlo_iface_count_not_wan_eq_lan). Falls back to the
  // legacy non-lo count when a state carries no *_iface hints, so demo states stay byte-identical.
  var _linkIf = {};
  Object.keys(s).forEach(function(k) {
    if (/_iface$/.test(k) && typeof s[k] === "string" && s[k] && s[k] !== "lo") _linkIf[s[k]] = 1;
  });
  var _linkKeys = Object.keys(_linkIf).filter(function(k) {
    return ifaces[k];
  });
  var _nonLoCount = _linkKeys.length ? _linkKeys.length : ifKeys.filter(function(k) {
    return k !== "lo";
  }).length;
  var state = {
    ifUp: false,
    inputIfUp: false,
    singleIf: lanIf === wanIf,
    singleLinkEdge: lanIf === wanIf && _nonLoCount <= 1,
    wanIf: wanIf,
    lanIf: lanIf,
    helloIn: false,
    helloOut: false,
    ospfFull: false,
    ospfPhase: "inactive",
    bgpEstablished: false,
    routeInstalled: false,
    pingOk: false,
    canForward: false,
    cleared: false,
    protocol: protocol
  };
  state.ifUp = !!(ifaces[wanIf] && ifaces[wanIf].up);
  state.inputIfUp = state.singleIf ? true : !!(ifaces[lanIf] && ifaces[lanIf].up);
  if (s.sv_link_up === false) {
    state.inputIfUp = false;
  }
  if (!state.ifUp && rr.out_iface && ifaces[rr.out_iface] && ifaces[rr.out_iface].up) {
    state.ifUp = true;
  }
  // nx_link_state_only: red is link-state only; state.ifUp/inputIfUp above remain the FORWARDING gate
  // (routeInstalled/ping/canForward), unchanged.
  var _ls = _xrayLinkSides(s);
  state.outLinkDown = _ls.outDown;
  state.inLinkDown = _ls.inDown;
  // nx_hello_discard: an incoming Hello is link-level. If the peer sends Hello on this link and the link is up,
  // the Hello reaches this interface even when this node does not run OSPF; it is then discarded (not processed).
  // (protocol === "ospf" keeps its own helloIn below.) Collector fills peer_sending_hello from the PEER's state.
  // nx_hello_recv_perlink: per link — some peer sends Hello on a link that is up here.
  var _pshL = s.peer_sending_hellos || {}, _pshK = Object.keys(_pshL);
  var _recvAny = _pshK.length ? _pshK.some(function (p) { var ifn = s[p + "_iface"]; return !!_pshL[p] && !(ifn && _xrayLinkDown(s, ifn)); })
                              : (!!s.peer_sending_hello && !_ls.outDown && !_ls.inDown);
  /* nx_std_ospf_branch_live (2026-10-01): OSPF branch follows LIVE OSPF too (config protocol may be bgp) */
  var _dpO = (typeof window !== "undefined" && typeof window.__xrayDeriveProto === "function") ? window.__xrayDeriveProto(s) : { ospf: false };
  state.helloDiscard = protocol !== "ospf" && !_dpO.ospf && _recvAny;
  if (state.helloDiscard) state.helloIn = true;
  if (protocol === "ospf" || _dpO.ospf) {
    var ns = _xrayOspfNbrState(s);  /* OSPF FSM (BGP-primary neighbor_state under --proto bgp) */
    state.helloIn = !!s.peer_sending_hello;
    state.helloOut = !!s.ospf_active_on_interface;
    var nsLower = ns.toLowerCase();
    /* nx_ospf_single_line_states: a neighbor in Init or later = OSPF runs here even without the collector's flag */
    if (!state.helloOut && _xrayOspfBucket(ns) === "none" && !_xrayOspfFull(s)) {
      state.ospfPhase = "inactive";
    } else if (_xrayOspfFull(s)) {  /* nx_ospf_full_helper */
      state.ospfPhase = "full";
    } else if (nsLower === "exstart" || nsLower === "exchange" || nsLower === "loading") {
      state.ospfPhase = "exchange";
    } else {
      state.ospfPhase = "init";
    }
    var _otb = _xrayOspfBucket(ns);
    if (_otb === "none" && _xrayOspfFull(s)) _otb = "full";  /* nx_ospf_full_helper: tunnel bucket from real OSPF full */
    /* nx_ospf_single_line_states (2026-11-06): a neighbor in Init or later means OSPF runs on that interface, even when the
       collector's ospf_active_on_interface is false (clab-xray-bridge / clab-srl-collect set it only with a Full neighbor) ->
       the single-link line shows Init / 2-Way / ExStart like the two-link tunnels instead of a bare line. */
    state.ospfTunBucket = (state.helloOut || _otb !== "none") ? _otb : "none";
    state.lsdbSyncing = nsLower === "exchange" || nsLower === "loading";
    state.ospfFull = state.helloIn && state.helloOut && _xrayOspfFull(s);  /* nx_ospf_full_helper */
    var _hp = _xrayOssHelloPair(s);   /* nx_hello_iface_first */
    state._r1Hello = (_hp && _hp[0]) || s.r1_hello || 10;
    state._r2Hello = (_hp && (_hp[1] || _hp[0])) || s.r2_hello || 10;
    state._r1Area = s.r1_area || "";
    state._r2Area = s.r2_area || "";
  }
  /* nx_std_bgp_branch_independent (2026-10-01): was `else if` - with nx_std_ospf_branch_live a BGP-config node that
     ALSO runs OSPF enters the OSPF branch and skipped this one (bgpEstablished undefined = xray-bgp-undefined). */
  if (protocol === "bgp") {
    state.bgpEstablished = !!s.is_established;
    state.bgpPhase = state.bgpEstablished ? "established" : "idle";
    /* the state is not in the data (e.g. only the table was pasted): say "?" rather than a state the router did not report */
    state.bgpStatus = state.bgpEstablished ? "Established" : s.bgp_state ? s.bgp_state : s.bgp_configured === false ? "NOT CONFIGURED" : "?";
    state.bgpConfigured = s.bgp_configured !== false;
  }
  // nx_hello_ifup_moved (2026-09-25): the ifUp early-return was BEFORE the ospf/bgp block,
  // so a node whose forwarding OUTPUT is down (e.g. pure OSPF-peering lab with no destination route)
  // got no OSPF Hello orbs even with a Full adjacency. OSPF Hello/phase (and BGP session) are
  // CONTROL-PLANE, independent of data-plane forwarding, so compute them first; gate only the
  // forwarding state (route/ping/canForward) below on ifUp.
  if (!state.ifUp) return state;
  state.routeInstalled = !!rr.resolved;
  state.pingOk = state.routeInstalled && s.ping_ok === true;
  if (protocol === "static" && typeof s.nh_reachable === "boolean") {
    state.canForward = state.routeInstalled && s.nh_reachable;
  } else if (protocol === "static" && s.r1_ping_ok !== undefined) {
    state.canForward = state.routeInstalled && !!s.r1_ping_ok;
  } else {
    state.canForward = state.routeInstalled;
  }
  state.cleared = state.pingOk;
  window._lastXrayHierarchy = state;
  if (protocol === "ospf") {
    state.ospfStatus = _xrayOspfHeadWord(s);  /* nx_ospf_running_wording: Running / no interfaces / "" (no router ospf = no line) */
  }
  // BGP uses TCP keepalives, not Hello packets — the OSPF Hello orb is an OSPF-adjacency visual and
  // must NOT appear on a BGP DeepDive. The clab/BGP collector reuses OSPF-style fields
  // (neighbor_state:"Full" / peer_sending_hello / iface_hellos) for the BGP session, so a prior block
  // here lit the Hello orb for any established BGP peer. Leave helloIn/helloOut false for BGP; the BGP
  // session is already represented by the tunnel + Best-Path. (OSPF Hello is set in the ospf branch
  // above and is unaffected.) reference_rcl_ospf_state_carries_bgp_state_idle_truthy_trap
  return state;
}

function _xrayApplyPingModeClasses(bcl, mode) {
  var KNOWN_PING_MODES = [ "cylinder-to-right", "cylinder-to-left", "through-right", "through-left", "from-r1", "through" ];
  if (KNOWN_PING_MODES.indexOf(mode) === -1) {
    console.warn("[xray] unknown ping_mode:", mode, "→ falling back to default (layout will break). meta.json で既存値 grep 推奨");
  }
  if (mode === "from-r1") mode = "cylinder-to-right"; else if (mode === "through") mode = "through-right";
  bcl.remove("ping-from-r1", "ping-through", "ping-left", "ping-cylinder-to-left");
  if (mode === "cylinder-to-right") {
    bcl.add("ping-from-r1");
  } else if (mode === "cylinder-to-left") {
    bcl.add("ping-cylinder-to-left");
    bcl.add("ping-left");
  } else if (mode === "through-right") {
    bcl.add("ping-through");
  } else if (/^[A-Za-z0-9_-]+$/.test(String(mode))) {   /* nx_ping_mode_token: only a value that can be a class name */
    bcl.add("ping-" + mode);
  }
}

/* nx_sel_escape: an id put into a CSS selector (a node name from the user's data may hold a quote or a space) */
function _xrayCssEsc(v) {
  v = String(v == null ? "" : v);
  if (typeof CSS !== "undefined" && CSS && typeof CSS.escape === "function") return CSS.escape(v);
  return v.replace(/[^A-Za-z0-9_-]/g, function(c) { return "\\" + c.charCodeAt(0).toString(16) + " "; });
}

function xrayCurrentPingMode() {
  if (document.body.classList.contains("trace-active")) {
    var cfg = window._scenarioConfig || {};
    var declared = cfg.xray && cfg.xray.ping_mode;
    if (declared) return declared;
  }
  return window._xrayPingMode || "from-r1";
}

function xrayApplyHierarchy(state) {
  var b = document.body.classList;
  b.add("xray-state-ready");
  var _adv = b.contains("xray-advertiser-view");
  var _cylLeft = typeof xrayCurrentPingMode === "function" && xrayCurrentPingMode() === "cylinder-to-left";
  // nx_link_state_only: red = link state only (fallback to the legacy fields for a state object that
  // was not built by xrayEvaluateState).
  var _od = state.outLinkDown !== undefined ? state.outLinkDown : !state.ifUp;
  var _id = state.inLinkDown !== undefined ? state.inLinkDown : !state.inputIfUp;
  if (_adv) {
    (_od || _id) ? b.add("is-input-down") : b.remove("is-input-down");
    b.remove("is-output-down");
  } else if (_cylLeft) {
    (_od || _id) ? b.add("is-input-down") : b.remove("is-input-down");
    b.remove("is-output-down");
  } else {
    _od ? b.add("is-output-down") : b.remove("is-output-down");
    _id ? b.add("is-input-down") : b.remove("is-input-down");
  }
  b.remove("xray-state-inactive", "xray-state-init", "xray-state-exchange", "xray-state-full", "xray-bgp-idle", "xray-bgp-established", "xray-ospftun-none", "xray-ospftun-init", "xray-ospftun-2way", "xray-ospftun-exchange", "xray-ospftun-full");
  if (state.protocol === "ospf") {
    b.add("xray-state-" + state.ospfPhase);
    b.add("xray-ospftun-" + (state.ospfTunBucket || "none"));
  } else if (state.protocol === "bgp") {
    b.add("xray-bgp-" + state.bgpPhase);
  }
  b.remove("xray-bgpproc-down", "xray-bgpproc-up", "xray-bgpproc-est");
  if (state.protocol === "bgp") {
    var _bgpProc = state.bgpEstablished ? "est" : state.bgpConfigured ? "up" : "down";
    b.add("xray-bgpproc-" + _bgpProc);
  }
  var _useLeft = state.helloSide ? state.helloSide === "left" : _adv;
  var _hi = _useLeft ? "hello-left-in" : "hello-in";
  var _ho = _useLeft ? "hello-left-out" : "hello-out";
  state.helloIn ? b.add(_hi) : b.remove(_hi);
  state.helloOut ? b.add(_ho) : b.remove(_ho);
  b.toggle("hello-discard", !!state.helloDiscard);  /* nx_hello_discard */
  b.remove(_useLeft ? "hello-in" : "hello-left-in");
  b.remove(_useLeft ? "hello-out" : "hello-left-out");
  state.cleared ? b.add("is-cleared") : b.remove("is-cleared");
  state.pingOk ? b.add("ping-ok") : b.remove("ping-ok");
  if (state.protocol === "ospf") {
    var _lsaC = document.getElementById("de-lsa-container");
    if (_lsaC) {
      var _lsaG = window._xrayLsaGather;
      var _lsaActive = _lsaG ? _lsaG.left || _lsaG.right : !!state.lsdbSyncing;
      if (_lsaActive && !window._deepLsaInterval) {
        _lsaC.innerHTML = "";
        var _spawnLsa = function() {
          var g = window._xrayLsaGather;
          var sides;
          if (g) {
            sides = [];
            if (g.left) sides.push("left");
            if (g.right) sides.push("right");
          } else {
            if (!document.body.classList.contains("xray-state-exchange")) return;
            sides = [ "right" ];
          }
          if (!sides.length) return;
          sides.forEach(function(side) {
            var el = document.createElement("div");
            el.className = "de-lsa";
            var dur = 1.5 + Math.random();
            if (side === "left") {
              el.style.left = 5 + Math.random() * 25 + "%";
              el.style.animation = "deLsaGatherLeft " + dur + "s ease-in 0s infinite";
            } else {
              el.style.left = 70 + Math.random() * 25 + "%";
              var _rkf = ((window._scenarioConfig || {}).xray || {}).trace_pattern === "dual_static_rid" ? "deLsaGatherRight" : "deLsaGather";
              // OSS linear DeepDive (e.g. ccna-ospf) shows the LSDB panel off-center (bottom-right); the

              // gathering LSAs land on the empty center, not the LSDB. Redirect OSS LSAs to the panel.
              // Gated on window.xrayCore (OSS facade) so RCL keeps the default deLsaGather (byte-identical).
              if (!g && typeof window !== "undefined" && window.xrayCore) el.style.animation = "deLsaGatherRight " + dur + "s ease-in 0s infinite";
              else if (g) el.style.animation = _rkf + " " + dur + "s ease-in 0s infinite";
            }
            el.style.top = 30 + Math.random() * 30 + "%";
            el.style.setProperty("--dur", dur + "s");
            el.style.setProperty("--delay", "0s");
            _lsaC.appendChild(el);
            if (_lsaC.children.length > 15) _lsaC.removeChild(_lsaC.firstChild);
          });
        };
        for (var _li = 0; _li < 6; _li++) setTimeout(_spawnLsa, _li * 200);
        window._deepLsaInterval = setInterval(_spawnLsa, 400);
      } else if (!_lsaActive && window._deepLsaInterval) {
        clearInterval(window._deepLsaInterval);
        window._deepLsaInterval = null;
        _lsaC.innerHTML = "";
      }
    }
  }
  var isDestroy = !!window._xrayDestroyMode;
  isDestroy ? b.add("is-destroy-mode") : b.remove("is-destroy-mode");
  document.body.classList.toggle("is-single-link-edge", !!state.singleLinkEdge);
  var inLabel = document.querySelector(".de-label.in");
  if (inLabel) {
    if (state.singleLinkEdge) {
      inLabel.textContent = "";
    } else {
      inLabel.textContent = "Input: " + state.lanIf;
      inLabel.style.display = "";
    }
  }
  var outLabel = document.querySelector(".de-label.out");
  if (outLabel) outLabel.textContent = "Output: " + state.wanIf;
  var fwd = document.getElementById("de-cyl-fwd-arrow");
  if (fwd) {
    var rr = window._lastXrayState && window._lastXrayState.route_resolution || {};

    var _fwdRp = rr.protocol || "";
    var _fwdSelCol = (typeof _xrayRtSelArrowCol === "function") ? _xrayRtSelArrowCol() : null;  /* nx_rtsel_arrow_color */
    if (_fwdSelCol || _fwdRp === "ospf" || _fwdRp === "bgp") {
      var _fwdCol2 = _fwdSelCol || ((_fwdRp === "bgp") ? "#a855f7" : "#39ff14");
      var _fwl = fwd.querySelector("line"); if (_fwl) _fwl.setAttribute("stroke", _fwdCol2);
      var _fwp = fwd.querySelector("polygon"); if (_fwp) _fwp.setAttribute("fill", _fwdCol2);
      var _fwtC = fwd.querySelector("text"); if (_fwtC) _fwtC.setAttribute("fill", _fwdCol2);
      var _flA = document.querySelector(".de-fwd-a"), _flB = document.querySelector(".de-fwd-b"), _flH = document.querySelector("#de-fwd-head polygon");
      if (_flA) _flA.setAttribute("stroke", _fwdCol2);
      if (_flB) _flB.setAttribute("stroke", _fwdCol2);
      if (_flH) _flH.setAttribute("fill", _fwdCol2);
      if (typeof _XRAY_DE !== "undefined") _XRAY_DE.fwdArrowCol = _fwdCol2;
    }
    var fwdText = fwd.querySelector("text");
    if (fwdText && rr.matched_prefix) {
      fwdText.textContent = rr.matched_prefix;
    }
    var _selR = window._xraySelectedRoute;
    var _selIf = _selR && _selR.out_ifaces && _selR.out_ifaces[0];
    var _dirForSelIface = function(ifn) {
      if (!ifn || ifn === "lo") return null;
      if (xrayCurrentPingMode() === "cylinder-to-left") return "left";
      if (state.singleIf) return "right";
      var _g = window._xrayDirDbg || {};
      if (ifn === _g.lIf) return "left";
      if (ifn === _g.rIf) return "right";
      if (ifn === (_g.lan || state.lanIf)) return "left";
      return "right";
    };
    var dir = _selIf ? _dirForSelIface(_selIf) : window._xrayFwdDirection;
    var dirKnown = true;
    if (!dir) {
      if (xrayCurrentPingMode() === "cylinder-to-left") {
        dir = "left";
      } else if (state.singleIf) {
        dir = "right";
      } else if (rr.out_iface) {
        dir = rr.out_iface === state.lanIf ? "left" : "right";
      } else {
        dirKnown = false;
      }
    }
    if (dirKnown) {
      fwd.setAttribute("transform", dir === "left" ? "translate(200, 0) scale(-1, 1)" : "");
      if (fwdText) {
        fwdText.setAttribute("transform", dir === "left" ? "translate(200, 0) scale(-1, 1)" : "");
      }
    }
    fwd.style.display = state.canForward && dirKnown ? "inline" : "none";
  }
  var tunnelLabel = document.querySelector(".de-tunnel-label");
  if (tunnelLabel) {
    tunnelLabel.textContent = state.protocol === "bgp" ? "BGP SESSION" : "OSPF ADJACENCY";
  }
  var fibEl = document.getElementById("xray-fib-entry");
  if (fibEl) {
    var _fibRr = window._lastXrayState && window._lastXrayState.route_resolution || {};
    if (_fibRr.resolved && _fibRr.matched_prefix) {
      var protoMap = {
        ospf: "O",
        static: "S",
        bgp: "B",
        connected: "C"
      };
      var protoChar = protoMap[_fibRr.protocol] || _fibRr.protocol || "?";
      var fibText = "FIB: " + protoChar + " " + _fibRr.matched_prefix;
      if (_fibRr.next_hop) fibText += " via " + _fibRr.next_hop;
      fibEl.textContent = fibText;
    }
  }
  var pingMode = xrayCurrentPingMode();
  _xrayApplyPingModeClasses(b, pingMode);
  var _rr = window._lastXrayState && window._lastXrayState.route_resolution || {};
  if (!window._xrayIsTransit && _rr.out_iface && _rr.out_iface === state.lanIf && !state.singleIf) {
    b.add("ping-left");
  }
  _xrayApplyHelloTiming(state);
  var protoCore = document.querySelector(".de-ospf:not(.de-ospf-coexist) .de-ospf-core");
  var protoInner = protoCore ? protoCore.querySelector(".inner") : null;
  var protoLbl = document.querySelector(".de-ospf:not(.de-ospf-coexist) .de-ospf-label");
  if (protoCore && protoInner && protoLbl) {
    protoLbl.textContent = state.protocol === "bgp" ? "BGP" : "OSPF";
    if (state.protocol === "bgp") {
      if (state.bgpEstablished) {
        protoCore.style.borderColor = "var(--xto-bgp,#a855f7)";
        protoCore.style.boxShadow = "0 0 20px rgba(var(--xto-bgp-rgb,168,85,247),0.5)";
        protoInner.style.background = "var(--xto-bgp,#a855f7)";
        protoInner.style.boxShadow = "0 0 10px var(--xto-bgp,#a855f7)";
        protoInner.style.animation = "";
        protoLbl.style.color = "var(--xto-bgp,#a855f7)";
      } else if (state.bgpPhase === "idle") {
        protoCore.style.borderColor = "var(--xto-idle,#ff8c00)";
        protoCore.style.boxShadow = "0 0 15px rgba(var(--xto-idle-rgb,255,140,0),0.4)";
        protoInner.style.background = "var(--xto-idle,#ff8c00)";
        protoInner.style.boxShadow = "0 0 8px var(--xto-idle,#ff8c00)";
        protoInner.style.animation = "xrayEnergyPulse 1s ease-in-out infinite alternate";
        protoLbl.style.color = "var(--xto-idle,#ff8c00)";
      } else {
        protoCore.style.borderColor = "var(--xto-down,#555)";
        protoCore.style.boxShadow = "none";
        protoInner.style.background = "#333";
        protoInner.style.boxShadow = "none";
        protoInner.style.animation = "";
        protoLbl.style.color = "var(--xto-down,#555)";
      }
    } else {
      if (state.ospfFull) {
        protoCore.style.borderColor = "var(--xto-ospf,#39ff14)";
        protoCore.style.boxShadow = "0 0 20px rgba(var(--xto-ospf-rgb,57,255,20),0.5)";
        protoInner.style.background = "var(--xto-ospf,#39ff14)";
        protoInner.style.boxShadow = "0 0 10px var(--xto-ospf,#39ff14)";
        protoInner.style.animation = "";
        protoLbl.style.color = "var(--xto-ospf,#39ff14)";
      } else if (_xrayOspfCoreLook(state)) {   /* nx_ospf_core_state: process circle = line color; Init / 2-Way orange, ExStart..Loading green, pulsing */
        var _bl = _xrayOspfCoreLook(state);
        protoCore.style.borderColor = "var(" + _bl.v + "," + _bl.color + ")";
        protoCore.style.boxShadow = "0 0 15px rgba(var(" + _bl.v + "-rgb," + _bl.rgb + "),0.4)";
        protoInner.style.background = "var(" + _bl.v + "," + _bl.color + ")";
        protoInner.style.boxShadow = "0 0 8px var(" + _bl.v + "," + _bl.color + ")";
        protoInner.style.animation = _bl.pulse ? "xrayEnergyPulse 1s ease-in-out infinite alternate" : "";
        protoLbl.style.color = "var(" + _bl.v + "," + _bl.color + ")";
      } else {
        protoCore.style.borderColor = "var(--xto-down,#555)";
        protoCore.style.boxShadow = "none";
        protoInner.style.background = "#333";
        protoInner.style.boxShadow = "none";
        protoInner.style.animation = "";
        protoLbl.style.color = "var(--xto-down,#555)";
      }
    }
  }
  (function() {
    var _cxCfg = window._scenarioConfig || {}, _cxSt = window._lastXrayState || {};
    // nx_state_driven_emit (review finding 1): gate the dual OSPF-ball styling on the EMIT RESULT (the ball
    // actually carries de-ospf-coexist = engine decided dual) rather than config.deep_coexist_ospf (narrow,
    // template-set) so styling stays in lockstep with emit. Same _dualBr drives the right-bottom dual tab.
    var _dualBr = !!document.querySelector(".de-ospf.de-ospf-coexist");
    var _isCoex = _dualBr;
    document.body.classList.toggle("de-coexist-glyph", _isCoex);
    document.body.classList.toggle("xray-de-dualbr", _dualBr);
    var _cxCore = document.querySelector(".de-ospf-coexist .de-ospf-core");
    var _cxInner = _cxCore ? _cxCore.querySelector(".inner") : null;
    var _cxLbl = document.querySelector(".de-ospf-coexist .de-ospf-label");
    if (_isCoex && _cxCore && _cxInner && _cxLbl) {
      _cxLbl.textContent = "OSPF";
      var _cxFull = !!(_cxSt.ospf_neighbor_full || _cxSt.ospf_neighbor_state === "Full");
      var _cxUp = _cxFull || !!(_cxSt.ospf_active_on_interface || _cxSt.ospf_configured || state.helloOut);
      if (_cxFull) {
        _cxCore.style.borderColor = "var(--xto-ospf,#39ff14)";
        _cxCore.style.boxShadow = "0 0 20px rgba(var(--xto-ospf-rgb,57,255,20),0.5)";
        _cxInner.style.background = "var(--xto-ospf,#39ff14)";
        _cxInner.style.boxShadow = "0 0 10px var(--xto-ospf,#39ff14)";
        _cxInner.style.animation = "";
        _cxLbl.style.color = "var(--xto-ospf,#39ff14)";
      } else if (_cxUp) {
        _cxCore.style.borderColor = "var(--xto-idle,#ff8c00)";
        _cxCore.style.boxShadow = "0 0 15px rgba(var(--xto-idle-rgb,255,140,0),0.4)";
        _cxInner.style.background = "var(--xto-idle,#ff8c00)";
        _cxInner.style.boxShadow = "0 0 8px var(--xto-idle,#ff8c00)";
        _cxInner.style.animation = "xrayEnergyPulse 1s ease-in-out infinite alternate";
        _cxLbl.style.color = "var(--xto-idle,#ff8c00)";
      } else {
        _cxCore.style.borderColor = "var(--xto-down,#555)";
        _cxCore.style.boxShadow = "none";
        _cxInner.style.background = "#333";
        _cxInner.style.boxShadow = "none";
        _cxInner.style.animation = "";
        _cxLbl.style.color = "var(--xto-down,#555)";
      }
    }
  })();
  var _ps = window._lastXrayState || {};
  var _targetNodeId = window._xrayTargetNode || "topo-node-r1";
  document.querySelectorAll(".xray-ospf-unit").forEach(function(unit) {
    var node = unit.closest('.topo-node, .topo-multi-node, [id^="topo-node-"]');
    var nodeId = node ? node.id : "";
    var isTarget = nodeId === _targetNodeId;
    var dot = unit.querySelector(".xray-ospf-dot");
    if (!dot) return;
    if (state.protocol === "static") {
      unit.style.display = "none";
    } else if (state.protocol === "bgp") {
      unit.style.display = "";
      var bgpEst = false;
      if (isTarget) {
        bgpEst = !!_ps.is_established;
      } else {
        var nodeName = nodeId.replace("topo-node-", "");
        var estField = nodeName + "_established";
        bgpEst = _ps[estField] !== undefined ? !!_ps[estField] : !!_ps.is_established;
      }
      unit.classList.toggle("ospf-active", bgpEst);
      if (bgpEst) {
        dot.style.setProperty("background", "#a855f7", "important");
        dot.style.setProperty("box-shadow", "0 0 8px #a855f7", "important");
        unit.style.setProperty("border-color", "#a855f7", "important");
        unit.style.setProperty("box-shadow", "0 0 8px rgba(168,85,247,0.5)", "important");
      } else {
        dot.style.setProperty("background", "#ff8c00", "important");
        dot.style.setProperty("box-shadow", "0 0 6px #ff8c00", "important");
        unit.style.setProperty("border-color", "#ff8c00", "important");
        unit.style.setProperty("box-shadow", "0 0 8px rgba(255,140,0,0.3)", "important");
      }
    } else {
      unit.style.display = "";

      var _pnm = nodeId.replace("topo-node-", "");
      var ospfActive = isTarget ? !!(_ps.ospf_neighbor_full || _ps.ospf_active_on_interface) : !!(_ps[_pnm + "_ospf_full"] !== undefined ? _ps[_pnm + "_ospf_full"] : _ps.peer_sending_hello);
      unit.classList.toggle("ospf-active", ospfActive);
      dot.style.removeProperty("background");
      dot.style.removeProperty("box-shadow");
      unit.style.removeProperty("border-color");
      unit.style.removeProperty("box-shadow");
    }
  });
  var _s = window._lastXrayState || {};
  var _ifaces = _s.interfaces || {};
  var _ifKeys = Object.keys(_ifaces);
  if (_ifKeys.length > 0) {
    var targetId = window._xrayTargetNode || "topo-node-r1";
    var targetNode = document.getElementById(targetId);
    if (targetNode) {
      var ifaceEls = targetNode.querySelectorAll(".topo-iface");
      _ifKeys.forEach(function(ifName, idx) {
        var info = _ifaces[ifName];
        var el = ifaceEls[idx];
        if (el) {
          var labelEl = el.querySelector(".label");
          var ipEl = el.querySelector(".ip");
          if (labelEl) labelEl.textContent = ifName + ":";
          if (ipEl) ipEl.textContent = info.ip || "";
        }
      });
      if (!window._xrayUserToggled) {
        ifaceEls.forEach(function(el) {
          if (el) el.querySelectorAll(".xray-if-dot").forEach(function(d) {
            d.remove();
          });
        });
      } else {
        _ifKeys.forEach(function(ifName, idx) {
          var info = _ifaces[ifName];
          var el = ifaceEls[idx];
          if (!el) return;
          el.querySelectorAll(".xray-if-dot").forEach(function(d) {
            d.remove();
          });
          var dot = document.createElement("span");
          dot.className = "xray-if-dot";
          dot.style.cssText = "display:inline-block;width:6px;height:6px;border-radius:50%;margin-left:4px;vertical-align:middle;position:relative;z-index:10;" + "background:" + (info.up ? "#39ff14" : "#ff4444") + ";" + "box-shadow:0 0 4px " + (info.up ? "rgba(57,255,20,0.6)" : "rgba(255,68,68,0.6)");
          el.appendChild(dot);
        });
      }
    }
    var allLinks = document.querySelectorAll(".topo-link");
    allLinks.forEach(function(linkEl) {
      var subnetEl = linkEl.querySelector(".topo-link-subnet");
      var lineEl = linkEl.querySelector(".topo-link-line");
      var prev = linkEl.previousElementSibling;
      var next = linkEl.nextElementSibling;
      if (!prev || !next) return;
      var hasTarget = function(el) {
        return el.id === targetId || !!(el.querySelector && el.querySelector("#" + _xrayCssEsc(targetId)));   /* nx_sel_escape */
      };
      var isTargetPrev = hasTarget(prev);
      var isTargetNext = hasTarget(next);
      if (!isTargetPrev && !isTargetNext) return;
      var linkIdx = Array.from(allLinks).indexOf(linkEl);
      var ifName;
      if (isTargetNext) {
        ifName = _s.lan_iface || _ifKeys[0] || "";
      } else {
        ifName = _s.wan_iface || _ifKeys[_ifKeys.length - 1] || "";
      }
      if (subnetEl) {
        var netName = linkEl.getAttribute("data-net");
        var topoSubnets = window._xrayTopologyData && window._xrayTopologyData.subnets || null;
        var _netCfgList = (window._scenarioConfig && window._scenarioConfig.networks) || [];
        var _isUnnumberedNet = !!(netName && _netCfgList.some(function(nw) {
          return nw.name === netName && nw.unnumbered;
        }));
        if (_isUnnumberedNet) {
          // no real subnet for this link - leave its placeholder as drawn (blank), never derive one
          // from the interface's own (borrowed) address the way the fallback branch below would.
        } else if (netName && topoSubnets && topoSubnets[netName]) {
          subnetEl.textContent = topoSubnets[netName];
        } else if (netName && !topoSubnets) {
          window._xrayEnsureTopology();
        } else if (ifName && _ifaces[ifName] && _ifaces[ifName].ip) {
          var ip = _ifaces[ifName].ip;
          subnetEl.textContent = ip.replace(/\.\d+\//, ".0/");
        }
      }
      var xMark = linkEl.querySelector(".xray-link-x");
      if (xMark) xMark.remove();
      var _isXray = document.body.classList.contains("is-xray-mode");
      var _linkUp = null;
      if (_isXray && lineEl) {
        var _linkNetName = linkEl.getAttribute("data-net");
        var _topoData = window._xrayTopologyData;
        if (_linkNetName && _topoData && _topoData.subnets && _topoData.nodes) {
          var _linkSubnet = _topoData.subnets[_linkNetName];
          if (_linkSubnet) {
            var _linkPrefix = _linkSubnet.replace(/\/\d+$/, "").split(".").slice(0, 3).join(".");
            var _foundAny = false, _allLinkUp = true;
            for (var _nodeName in _topoData.nodes) {
              var _nodeIfs = _topoData.nodes[_nodeName] || [];
              for (var _ifi = 0; _ifi < _nodeIfs.length; _ifi++) {
                if (_nodeIfs[_ifi].name === "lo") continue;
                var _ifIp = _nodeIfs[_ifi].ip || "";
                if (_ifIp.indexOf(_linkPrefix + ".") === 0) {
                  _foundAny = true;
                  var _effState = _xrayEffectiveIfaceState(_nodeName, _nodeIfs[_ifi].name, _nodeIfs[_ifi].state);
                  if (_effState !== "UP") _allLinkUp = false;
                }
              }
            }
            if (_foundAny) _linkUp = _allLinkUp;
          }
        }
        if (_linkUp === null && ifName && _ifaces[ifName]) {
          _linkUp = !!_ifaces[ifName].up;
        }
      }
      if (_isXray && lineEl && _linkUp !== null) {
        if (!_linkUp) {
          lineEl.style.setProperty("background", "repeating-linear-gradient(90deg,rgba(255,60,60,0.5) 0,rgba(255,60,60,0.5) 8px,transparent 8px,transparent 16px)", "important");
          lineEl.style.setProperty("box-shadow", "none", "important");
          lineEl.style.setProperty("height", "3px", "important");
          xMark = document.createElement("div");
          xMark.className = "xray-link-x";
          xMark.textContent = "✖";
          xMark.style.cssText = "position:absolute;top:-18px;left:50%;transform:translateX(-50%);width:22px;height:22px;background:rgba(220,40,40,0.85);border:2px solid #ef5350;border-radius:50%;color:#fff;font-size:11px;line-height:22px;text-align:center;z-index:10;box-shadow:0 0 12px rgba(239,83,80,0.7),0 0 30px rgba(239,83,80,0.3);pointer-events:none";
          linkEl.style.position = "relative";
          linkEl.appendChild(xMark);
        } else {
          lineEl.style.removeProperty("background");
          lineEl.style.removeProperty("box-shadow");
          lineEl.style.removeProperty("height");
        }
      }
    });
  }
  var ovTunnel = document.querySelector(".xray-ospf-tunnel");
  if (ovTunnel) {
    var isXrayMode = document.body.classList.contains("is-xray-mode");
    var showTunnel = isXrayMode && (state.ospfFull || state.bgpEstablished);
    var tBody = ovTunnel.querySelector(".xray-tunnel-body");
    var tPortals = ovTunnel.querySelectorAll(".xray-tunnel-portal");
    var tRings = ovTunnel.querySelectorAll(".xray-tunnel-ring");
    var tFill = ovTunnel.querySelector(".xray-tunnel-fill");
    var tLabel = ovTunnel.querySelector(".xray-tunnel-label");
    if (showTunnel) {
      ovTunnel.style.display = "block";
      var _diag = document.querySelector(".topo-diagram");
      var _tNodes = _diag ? _diag.querySelectorAll(".topo-node") : [];
      if (_diag && _tNodes.length >= 2) {
        var _dRect = _diag.getBoundingClientRect();
        var _dW = _dRect.width;
        if (_dW > 0) {
          var _first = _tNodes[0].getBoundingClientRect();
          var _last = _tNodes[_tNodes.length - 1].getBoundingClientRect();
          var _l = Math.min(_first.left, _last.left) - _dRect.left;
          var _r = Math.max(_first.right, _last.right) - _dRect.left;
          ovTunnel.style.left = _l / _dW * 100 + "%";
          ovTunnel.style.width = (_r - _l) / _dW * 100 + "%";
        }
      }
      if (tBody) {
        tBody.style.height = "36px";
        tBody.style.opacity = "1";
      }
      tPortals.forEach(function(p) {
        p.style.opacity = "1";
      });
      tRings.forEach(function(r) {
        r.style.opacity = "1";
      });
      if (tFill) tFill.style.opacity = "1";
      if (tLabel) {
        tLabel.style.opacity = "1";
        tLabel.textContent = state.protocol === "bgp" ? "Established" : "Full";
      }
    } else {
      if (tBody) {
        tBody.style.height = "0";
        tBody.style.opacity = "0";
      }
      tPortals.forEach(function(p) {
        p.style.opacity = "0";
      });
      tRings.forEach(function(r) {
        r.style.opacity = "0";
      });
      if (tFill) tFill.style.opacity = "0";
      if (tLabel) tLabel.style.opacity = "0";
    }
  }
  var _phase = state.protocol === "bgp" ? state.bgpPhase || "idle" : state.protocol === "ospf" ? state.ospfPhase || "inactive" : "";
  var _prevPhase = window._xrayCurrentPhase || "";
  window._xrayCurrentPhase = _phase;
  var holoContent = window._xrayHoloContent;
  if (holoContent && _phase) {
    var hBody = document.getElementById("xray-holo-body");
    if (hBody) hBody.innerHTML = holoContent[_phase] || "";
  }
  if (_phase && _phase !== _prevPhase && _prevPhase !== "__activating__") {
    var flash = document.getElementById("xray-flash-scene");
    if (flash) {
      if (_phase === "init" && _prevPhase === "inactive") {
        flash.className = "xray-flash-scene fire";
        setTimeout(function() {
          flash.className = "xray-flash-scene";
        }, 900);
      }
    }
    if (typeof window._xrayOnPhaseChange === "function") {
      window._xrayOnPhaseChange(_phase, _prevPhase);
    }
  }
  var s = window._lastXrayState;
  if (s && !window._xrayCustomDeep && document.body.classList.contains("is-xray-deep")) {
    var rr = s.route_resolution || {};
    var opts = {
      target: rr.target || "2.2.2.2"
    };
    var lines;


    var _presProto = window._xrayProtocol || ((s.ospf_configured !== undefined || s.bgp_configured !== undefined) ? (s.bgp_configured ? "bgp" : (s.ospf_configured ? "ospf" : "static")) : (state.protocol || "ospf"));
    if (_presProto === "ospf") {
      lines = xrayOspfDeepLines(s, opts);
    } else if (_presProto === "bgp") {
      lines = xrayBgpDeepLines(s, opts);
    } else {
      lines = xrayStaticDeepLines(s, opts);
    }
    /* rcl_oss_no_target_hasgate: OSS/containerlab labs without a target show only the real state, no forwarding decision. rr.target='' or no ping_dst => _ossHasTgt=false => filter. q1 (target 8.8.8.8) is unaffected. */
    var _ossHasTgt = !!((window._scenarioConfig && window._scenarioConfig.capture && window._scenarioConfig.capture.ping_dst) || (rr && rr.target));
    try { document.body.classList.toggle('xray-no-target', !_ossHasTgt); } catch (_eNT) {}
    if (lines && !_ossHasTgt) {
      lines = lines.filter(function (_l) { var _t = ((_l && _l.text) || '').replace(/^(&gt;|>|\u30fb)\s*/, ''); return !/^(Lookup|Route:|Route to |Next-Hop|Out:|Action|RIB|Config)/.test(_t); });
    }
    if (lines) {
      var rePanel = document.getElementById("de-re-panel");
      if (rePanel) {
        xraySetDeepDive("#de-re-panel", lines);
      }
      _xrayPaintRoutingPanel(s);
      _xrayPaintSkinPanel();
      var oldInit = document.querySelector(".de-panel-initial");
      if (oldInit) oldInit.style.display = "none";
      var oldClr = document.querySelector(".de-panel-cleared");
      if (oldClr) oldClr.style.display = "none";
    }
  }
  if (document.body.classList.contains("is-xray-mode")) {
    xrayUpdateNonTargetLogic();
    if (!_ovPingKfValid) _xrayComputeOvPingKf();
  }
}

var _xrayTopoFetching = false;

function _xrayEffectiveIfaceState(nodeName, ifaceName, fallback) {
  var live = window._xrayLiveIfaceStates;
  if (live && live[nodeName] && live[nodeName][ifaceName]) {
    return live[nodeName][ifaceName];
  }
  return fallback || "UP";
}

function xrayUpdateNonTargetLogic() {
  var topo = window._xrayTopologyData;
  if (!topo) {
    window._xrayEnsureTopology();
    return;
  }
  var targetId = window._xrayTargetNode || "topo-node-r1";
  var s = window._lastXrayState || {};
  var rr = s.route_resolution || {};
  var pingTarget = rr.target || "";
  document.querySelectorAll('[id^="topo-node-"]').forEach(function(node) {
    if (node.id === targetId) return;
    var nodeId = node.id.replace("topo-node-", "");
    var box = node.querySelector(".topo-box");
    if (!box) return;
    var logic = box.querySelector(".xray-logic:not(.xray-initial):not(.xray-cleared)");
    if (!logic) {
      if (box.classList.contains("target") && box.dataset.secIfaceBuilt !== "1") {
        var _tgtIfs = topo.nodes && topo.nodes[nodeId] || [];
        if (_tgtIfs.length) {
          var _rows = [];
          _tgtIfs.forEach(function(_if) {
            if (_if.name === "lo") return;
            _rows.push({
              lbl: _if.name,
              ip: _if.ip
            });
          });
          var _tlo = _tgtIfs.find(function(i) {
            return i.name === "lo";
          });
          if (_tlo) _rows.push({
            lbl: "Lo",
            ip: _tlo.ip
          });
          var _ipH = _rows.map(function(r) {
            var _ipShow = (r.ip || "...").replace(/\/\d+$/, "");
            return '<div class="xr-if-row"><span class="label">' + _escapeHtml(r.lbl) + ':</span> <span class="ip">' + _escapeHtml(_ipShow) + "</span></div>";
          }).join("");
          box.querySelectorAll(".xray-logic.xray-initial, .xray-logic.xray-cleared").forEach(function(sl) {
            sl.innerHTML = _ipH;
          });
          box.dataset.secIfaceBuilt = "1";
        }
      }
      return;
    }
    var isServer = box.classList.contains("server");
    var isIsp = box.classList.contains("isp");
    var nodeIfaces = topo.nodes && topo.nodes[nodeId] || [];
    var lines;
    if (isServer) {
      lines = _xrayServerLines(nodeId, nodeIfaces, topo, s, pingTarget);
    } else if (isIsp) {
      lines = _xrayIspLines(nodeId, nodeIfaces, pingTarget);
    } else {
      lines = _xrayPeerRouterLines(nodeId, nodeIfaces, s);
    }
    if (lines && lines.length > 0) {
      logic.innerHTML = lines.map(function(l) {
        return "<span" + (l.cls ? ' class="' + l.cls + '"' : "") + ">" + l.text + "</span>";
      }).join("");
    }
  });
}

function _xrayServerLines(nodeId, nodeIfaces, topo, s, pingTarget) {
  var svIface = nodeIfaces.find(function(i) {
    return i.name !== "lo";
  });
  var svIp = svIface ? svIface.ip : "...";
  var gwIp = "...";
  var targetNodeId = (window._xrayTargetNode || "topo-node-r1").replace("topo-node-", "");
  var targetIfaces = topo.nodes && topo.nodes[targetNodeId] || [];
  if (svIface && targetIfaces.length > 0) {
    var svPrefix = svIface.ip.split(".").slice(0, 3).join(".");
    var gwIface = targetIfaces.find(function(i) {
      return i.name !== "lo" && i.ip && i.ip.split(".").slice(0, 3).join(".") === svPrefix;
    });
    if (gwIface) gwIp = gwIface.ip;
  }
  return [ {
    text: "$ ping " + _escapeHtml(pingTarget || "..."),
    cls: "dim"
  }, {
    text: "SRC: " + _escapeHtml(svIp)
  }, {
    text: "DST: " + _escapeHtml(pingTarget || "...")
  }, {
    text: "&rarr; GW " + _escapeHtml(gwIp),
    cls: "hl"
  } ];
}

function _xrayIspLines(nodeId, nodeIfaces, pingTarget) {
  var inIface = nodeIfaces.find(function(i) {
    return i.name !== "lo";
  });
  var inName = inIface ? inIface.name : "...";
  return [ {
    text: "IN: " + _escapeHtml(inName)
  }, {
    text: "DST: " + _escapeHtml(pingTarget || "...")
  }, {
    text: '&nbsp; (<span class="hl">LOCAL</span>)'
  }, {
    text: "&rarr; ICMP Reply",
    cls: "hl"
  }, {
    text: "TTL=64, seq=1",
    cls: "dim"
  } ];
}

function _xrayPeerRouterLines(nodeId, nodeIfaces, s) {
  var protocol = window._xrayProtocol || s.protocol || (s.bgp_configured ? "bgp" : (s.ospf_configured ? "ospf" : "static"));
  var lines = [];
  if (protocol === "ospf") {
    var nodeHello = s[nodeId + "_hello"];
    var nodeHasFull = s[nodeId + "_has_full"];
    var nodeNeighborState = s[nodeId + "_neighbor_state"];
    var peerHello = nodeHello !== undefined ? nodeHello > 0 : !!s.peer_sending_hello;
    var hasFull = nodeHasFull !== undefined ? !!nodeHasFull : !!s.has_full;
    var neighborState = nodeNeighborState || s.neighbor_state || "";
    if (hasFull || neighborState === "Full") {
      lines.push({
        text: 'OSPF: <span class="hl">Running</span> \u00b7 <span class="hl">Full</span>'  /* nx_ospf_running_wording */
      });
    } else if (peerHello) {
      lines.push({
        text: 'OSPF: <span class="hl">Running</span>'
      });
    }  /* neither: no line (the peer's router ospf is unknown) */
    if (peerHello) {
      lines.push({
        text: "Hello: sending",
        cls: "hl"
      });
    }
    var lo = nodeIfaces.find(function(i) {
      return i.name === "lo";
    });
    if (lo) lines.push({
      text: "Lo: " + _escapeHtml(lo.ip)
    });
    var area = s[nodeId + "_area"];   /* this node's own area only (another node's area is not this one's) */
    if (area !== undefined && area !== null) {
      lines.push({
        text: "area " + _escapeHtml(area),
        cls: "dim"
      });
    }
  } else if (protocol === "bgp") {
    var estField = nodeId + "_established";
    var est = s[estField] !== undefined ? !!s[estField] : !!s.is_established;
    lines.push({
      text: "BGP: " + (est ? '<span class="hl">Established</span>' : s.bgp_state ? '<span class="warn">' + _escapeHtml(s.bgp_state) + "</span>" : '<span class="dim">?</span>')   /* not in the data: "?" (neither OK nor a fault) */
    });
    var lo = nodeIfaces.find(function(i) {
      return i.name === "lo";
    });
    if (lo) lines.push({
      text: "Lo: " + _escapeHtml(lo.ip)
    });
  } else {
    nodeIfaces.forEach(function(iface) {
      if (iface.name === "lo") return;
      var st = _xrayEffectiveIfaceState(nodeId, iface.name, iface.state);
      lines.push({
        text: _escapeHtml(iface.name) + ": " + _escapeHtml(st),
        cls: st === "UP" ? "hl" : "warn"
      });
    });
    var lo = nodeIfaces.find(function(i) {
      return i.name === "lo";
    });
    if (lo) lines.push({
      text: "Lo: " + _escapeHtml(lo.ip),
      cls: "dim"
    });
  }
  return lines;
}

var _ovPingKfValid = false;

function _xrayComputeOvPingKf() {
  var diag = document.querySelector(".topo-diagram");
  if (!diag) return;
  if (diag.querySelector(".topo-triangle") || diag.querySelector(".topo-multi-node") || diag.querySelector(".topo-inverted-v")) return;
  var nodes = Array.from(diag.querySelectorAll(".topo-node"));
  if (nodes.length < 2) return;
  var dRect = diag.getBoundingClientRect();
  var dW = dRect.width;
  if (dW < 1) return;
  function pct(el) {
    var r = el.getBoundingClientRect();
    return (r.left + r.width / 2 - dRect.left) / dW * 100;
  }
  var targetId = window._xrayTargetNode || "topo-node-r1";
  var pingMode = window._xrayPingMode || "from-r1";
  var positions = nodes.map(function(n) {
    return {
      id: n.id,
      p: pct(n)
    };
  });
  var srcP, dstP, midP;
  if (pingMode === "through" && positions.length >= 3) {
    srcP = positions[0].p;
    dstP = positions[positions.length - 1].p;
    var tgt = positions.find(function(p) {
      return p.id === targetId;
    });
    midP = tgt ? tgt.p : positions[Math.floor(positions.length / 2)].p;
  } else {
    var tgt = positions.find(function(p) {
      return p.id === targetId;
    });
    if (tgt) {
      srcP = tgt.p;
      dstP = positions[0].p;
      positions.forEach(function(p) {
        if (Math.abs(p.p - srcP) > Math.abs(dstP - srcP)) dstP = p.p;
      });
    } else {
      srcP = positions[0].p;
      dstP = positions[positions.length - 1].p;
    }
  }
  var old = document.getElementById("xray-ov-ping-kf");
  if (old) old.remove();
  var style = document.createElement("style");
  style.id = "xray-ov-ping-kf";
  if (midP !== undefined) {
    style.textContent = "@keyframes xrayPktDyn{" + "0%{left:" + srcP + "%;opacity:0;transform:translateY(-50%) scale(0.6)}" + "8%{opacity:1;transform:translateY(-50%) scale(1)}" + "45%{left:" + midP + "%;transform:translateY(-50%) scale(1.3)}" + "55%{left:" + (midP + 2) + "%;transform:translateY(-50%) scale(1.2)}" + "92%{opacity:1;transform:translateY(-50%) scale(1)}" + "100%{left:" + dstP + "%;opacity:0;transform:translateY(-50%) scale(0.6)}" + "}" + "@keyframes xrayPktStop{" + "0%{left:" + srcP + "%;opacity:0;transform:translateY(-50%) scale(0.6)}" + "8%{opacity:1;transform:translateY(-50%) scale(1)}" + "40%{left:" + (midP - 1) + "%;transform:translateY(-50%) scale(1.3)}" + "50%{left:" + midP + "%;opacity:1;transform:translateY(-50%) scale(1.1)}" + "70%{left:" + midP + "%;opacity:0.3;transform:translateY(-50%) scale(0.8)}" + "100%{left:" + midP + "%;opacity:0;transform:translateY(-50%) scale(0.5)}" + "}";
  } else {
    style.textContent = "@keyframes xrayPktDyn{" + "0%{left:" + srcP + "%;opacity:0;transform:translateY(-50%) scale(0.6)}" + "8%{opacity:1;transform:translateY(-50%) scale(1)}" + "85%{left:" + dstP + "%;opacity:1;transform:translateY(-50%) scale(1)}" + "100%{left:" + dstP + "%;opacity:0;transform:translateY(-50%) scale(0.6)}" + "}" + "@keyframes xrayPktStop{" + "0%{left:" + srcP + "%;opacity:0;transform:translateY(-50%) scale(0.6)}" + "8%{opacity:1;transform:translateY(-50%) scale(1)}" + "40%{left:" + (srcP + dstP) / 2 + "%;transform:translateY(-50%) scale(1.3)}" + "50%{left:" + (srcP + dstP) / 2 + "%;opacity:1;transform:translateY(-50%) scale(1.1)}" + "70%{left:" + (srcP + dstP) / 2 + "%;opacity:0.3;transform:translateY(-50%) scale(0.8)}" + "100%{left:" + (srcP + dstP) / 2 + "%;opacity:0;transform:translateY(-50%) scale(0.5)}" + "}";
  }
  if (midP !== undefined) {
    style.textContent += "@keyframes xrayOvPingReq{" + "0%{left:" + srcP + "%;opacity:0;transform:translateY(-50%) scale(0.6)}" + "4%{opacity:1;transform:translateY(-50%) scale(1)}" + "20%{left:" + midP + "%;transform:translateY(-50%) scale(1.3)}" + "25%{left:" + (midP + 1) + "%;transform:translateY(-50%) scale(1.2)}" + "45%{left:" + dstP + "%;opacity:0.8;transform:translateY(-50%) scale(1)}" + "50%{left:" + dstP + "%;opacity:0}" + "100%{opacity:0}" + "}" + "@keyframes xrayOvPingRep{" + "0%{left:" + dstP + "%;opacity:0;transform:translateY(-50%) scale(0.6)}" + "4%{opacity:1;transform:translateY(-50%) scale(1)}" + "20%{left:" + midP + "%;transform:translateY(-50%) scale(1.3)}" + "25%{left:" + (midP - 1) + "%;transform:translateY(-50%) scale(1.2)}" + "45%{left:" + srcP + "%;opacity:0.8;transform:translateY(-50%) scale(1)}" + "50%{left:" + srcP + "%;opacity:0}" + "100%{opacity:0}" + "}";
  } else {
    style.textContent += "@keyframes xrayOvPingReq{" + "0%{left:" + srcP + "%;opacity:0;transform:translateY(-50%) scale(0.6)}" + "6%{opacity:1;transform:translateY(-50%) scale(1)}" + "40%{left:" + dstP + "%;opacity:0.8;transform:translateY(-50%) scale(1)}" + "44%{left:" + dstP + "%;opacity:0}" + "100%{opacity:0}" + "}" + "@keyframes xrayOvPingRep{" + "0%{left:" + dstP + "%;opacity:0;transform:translateY(-50%) scale(0.6)}" + "6%{opacity:1;transform:translateY(-50%) scale(1)}" + "40%{left:" + srcP + "%;opacity:0.8;transform:translateY(-50%) scale(1)}" + "44%{left:" + srcP + "%;opacity:0}" + "100%{opacity:0}" + "}";
  }
  document.head.appendChild(style);
  if (document.body.classList.contains("ping-ok")) {
    diag.querySelectorAll(".xray-packet-orb").forEach(function(orb) {
      orb.style.animation = "none";
      void orb.offsetHeight;
      orb.style.animation = "";
    });
  }
  _ovPingKfValid = true;
}

document.addEventListener("DOMContentLoaded", function() {
  setTimeout(function() {
    _xrayComputeOvPingKf();
  }, 200);
});

window.addEventListener("resize", function() {
  _ovPingKfValid = false;
});

var _ovHelloPosValid = false;

function _xrayEnsureOvHelloElements() {
  var diag = document.querySelector(".topo-diagram");
  if (!diag) return;
  diag.style.position = "relative";
  if (diag.querySelector(".xray-hello-container")) return;
  var c = document.createElement("div");
  c.className = "xray-hello-container";
  c.innerHTML = '<div class="xray-hello-pkt"></div><div class="xray-hello-pkt"></div>';
  diag.appendChild(c);
}

function _xrayComputeOvHelloPos() {
  var diag = document.querySelector(".topo-diagram");
  if (!diag) return;
  var r1 = document.getElementById("topo-node-r1");
  var r2 = document.getElementById("topo-node-r2");
  if (!r1 || !r2) return;
  var dRect = diag.getBoundingClientRect();
  var dW = dRect.width, dH = dRect.height;
  if (dW < 1) return;
  function rightPct(el) {
    var r = el.getBoundingClientRect();
    return 100 - (r.left + r.width / 2 - dRect.left) / dW * 100;
  }
  function topPct(el) {
    var r = el.getBoundingClientRect();
    if (dH < 1) return 50;
    return (r.top + r.height / 2 - dRect.top) / dH * 100;
  }
  window._xrayHelloPos = {
    r1R: rightPct(r1),
    r2R: rightPct(r2),
    r1Y: topPct(r1),
    r2Y: topPct(r2)
  };
  _ovHelloPosValid = true;
}

window.addEventListener("resize", function() {
  _ovHelloPosValid = false;
});

var _HELLO_TRAVEL_TIME = 1.5;

var _helloKfCache = {};

/* nx_hello_orange: every Hello orb keeps the normal colour; a discarded incoming Hello differs only in motion
   (it stops at the interface and fades, see the "in-discard" keyframe positions). */
function _xrayBuildHelloKf(name, interval, direction) {
  var key = name + "_" + interval;
  if (_helloKfCache[key]) return _helloKfCache[key];
  var tPct = Math.max(8, Math.min(80, _HELLO_TRAVEL_TIME / interval * 100));  /* same 8%..80% clamp as _mkKf (dual-link) */
  var fadeIn = Math.min(tPct * .13, 3);
  var fadeOut = Math.min(tPct + tPct * .2, 99);
  var positions = {
    out: {
      start: "calc(50% + 10px)",
      end: "calc(100% - 12px)"
    },
    in: {
      start: "calc(100% - 12px)",
      end: "calc(50% + 10px)"
    },
    "left-out": {
      start: "calc(50% - 10px)",
      end: "12px"
    },
    "left-in": {
      start: "12px",
      end: "calc(50% - 10px)"
    },
    // nx_hello_discard: stop at the interface (cylinder surface) and fade there
    "in-discard": {
      start: "calc(100% - 12px)",
      end: "calc(50% + 70px)"
    },
    "left-in-discard": {
      start: "12px",
      end: "calc(50% - 70px)"
    }
  };
  var pos = positions[direction] || positions["out"];
  var startPos = pos.start;
  var endPos = pos.end;
  var kfName = name + "_" + interval;
  var rule = "@keyframes " + kfName + "{" + "0%{left:" + startPos + ";opacity:0}" + fadeIn.toFixed(1) + "%{opacity:1}" + tPct.toFixed(1) + "%{left:" + endPos + ";opacity:0.8}" + fadeOut.toFixed(1) + "%{left:" + endPos + ";opacity:0}" + "100%{opacity:0}}";
  var el = document.getElementById("xray-hello-kf") || function() {
    var s = document.createElement("style");
    s.id = "xray-hello-kf";
    (document.head || document.documentElement).appendChild(s);
    return s;
  }();
  el.textContent += rule + "\n";
  _helloKfCache[key] = kfName;
  return kfName;
}

function _xrayBuildOvReach(name, interval, startR, endR, yOff) {
  var key = name + "_" + interval;
  if (_helloKfCache[key]) return _helloKfCache[key];
  var movePct = _HELLO_TRAVEL_TIME / interval * 100;
  var p1 = Math.min(movePct * .2, 5);
  var p2 = Math.min(movePct, 40);
  var p3 = Math.min(p2 + movePct * .3, 50);
  var ty = "translateY(calc(-50% " + yOff + "))";
  var rule = "@keyframes " + key + "{" + "0%{right:" + startR + "%;opacity:0;transform:" + ty + " scale(0.5)}" + p1.toFixed(1) + "%{opacity:1;transform:" + ty + " scale(1)}" + p2.toFixed(1) + "%{right:" + endR + "%;opacity:1;transform:" + ty + " scale(1)}" + p3.toFixed(1) + "%{right:" + endR + "%;opacity:0.4;transform:" + ty + " scale(0.3)}" + "100%{right:" + endR + "%;opacity:0}}";
  var el = document.getElementById("xray-hello-kf") || function() {
    var s = document.createElement("style");
    s.id = "xray-hello-kf";
    (document.head || document.documentElement).appendChild(s);
    return s;
  }();
  el.textContent += rule + "\n";
  _helloKfCache[key] = key;
  return key;
}

function _xrayApplyHelloTiming(state) {
  var _unifiedH = (typeof _xrayUnifiedActive === "function" && _xrayUnifiedActive(window._scenarioConfig || {}));
  if (_unifiedH) {
    // unified: hello is drawn by the unified engine SVG path (tri-p-hello); hide legacy hello els + return.
    var _uh = document.querySelectorAll(".xray-hello-pkt, .de-hello-orb, .xray-hello-container");
    for (var _u = 0; _u < _uh.length; _u++) {
      if (_uh[_u].style && _uh[_u].style.setProperty) {
        _uh[_u].style.setProperty("animation", "none", "important");
        _uh[_u].style.setProperty("display", "none", "important");
        _uh[_u]._helloSig = null;  /* nx_hello_sig_reset: Simple->Standard re-applies the Hello animation */
      }
    }
    return;
  }
  // OSS-deep (standard render, non-unified): de-hello-orb IS the hello representation, so do NOT hide it;
  //   hide only the legacy overview hello, strip any stale inline display on de-hello-orb, and fall through
  //   (no return) to the per-orb / dual-link hello render below so .de-hello-orb.out/in light up.
  if (document.body && document.body.classList.contains("xray-oss-deep")) {
    var _legH = document.querySelectorAll(".xray-hello-pkt, .xray-hello-container");
    for (var _lg = 0; _lg < _legH.length; _lg++) {
      if (_legH[_lg].style && _legH[_lg].style.setProperty) {
        _legH[_lg].style.setProperty("animation", "none", "important");
        _legH[_lg].style.setProperty("display", "none", "important");
      }
    }
    var _orbH = document.querySelectorAll(".de-hello-orb");
    for (var _ob = 0; _ob < _orbH.length; _ob++) {
      if (_orbH[_ob].style && !(_orbH[_ob].classList && (_orbH[_ob].classList.contains("de-x-hout") || _orbH[_ob].classList.contains("de-x-hin")))) { _orbH[_ob].style.removeProperty("display");   /* nx_de_extra_hello: not the extra orbs */
        /* nx_hello_sig_reset: Simple left animation:none!important inline -> it masked the CSS (hello-out/in) Hello in Standard */
        if (_orbH[_ob].style.getPropertyValue("animation-name") === "none") { _orbH[_ob].style.removeProperty("animation"); _orbH[_ob]._helloSig = null; } }
    }
  }
  var r1Hello = state._r1Hello || 10;
  var r2Hello = state._r2Hello || 10;
  var _triDeepH = !!window._triNodes || ((window._scenarioConfig || {}).xray || {}).pattern === "ospf_triangle" || !!document.querySelector("[data-topo-triangle]");
  var outOrb = document.querySelector(".de-hello-orb.out");
  var inOrb = document.querySelector(".de-hello-orb.in");
  if (!_triDeepH && outOrb && state.helloOut) {
    var kf = _xrayBuildHelloKf("deHOut", r1Hello, "out");
    outOrb.style.animation = kf + " " + r1Hello + "s ease-in-out infinite";
  }
  if (!_triDeepH && inOrb && state.helloIn) {
    var kf = state.helloDiscard ? _xrayBuildHelloKf("deHInDiscard", r2Hello, "in-discard") : _xrayBuildHelloKf("deHIn", r2Hello, "in");  /* nx_hello_discard */
    inOrb.style.animation = kf + " " + r2Hello + "s ease-in-out " + Math.floor(r2Hello / 2) + "s infinite";
  }
  _xrayEnsureOvHelloElements();
  if (!_ovHelloPosValid) _xrayComputeOvHelloPos();
  var pos = window._xrayHelloPos;
  var helloPkts = document.querySelectorAll(".xray-hello-pkt");
  if (helloPkts.length >= 2 && pos) {
    if (Math.abs((pos.r1Y || 50) - (pos.r2Y || 50)) > 10) {} else if (state.protocol === "ospf") {
      var yUp = "- 10px", yDown = "+ 10px";
      if (state.helloOut) {
        var kf0 = _xrayBuildOvReach("ovR1R2", r1Hello, pos.r1R, pos.r2R, yDown);
        helloPkts[0].style.animation = kf0 + " " + r1Hello + "s ease-in-out infinite";
      } else {
        helloPkts[0].style.animation = "none";
      }
      if (state.helloIn) {
        var kf1 = _xrayBuildOvReach("ovR2R1", r2Hello, pos.r2R, pos.r1R, yUp);
        helloPkts[1].style.animation = kf1 + " " + r2Hello + "s ease-in-out " + (r2Hello / 2).toFixed(1) + "s infinite";
      } else {
        helloPkts[1].style.animation = "none";
      }
    } else {
      helloPkts[0].style.animation = "none";
      helloPkts[1].style.animation = "none";
    }
  }
  var leftOut = document.querySelector(".de-hello-orb.left-out");
  var leftIn = document.querySelector(".de-hello-orb.left-in");
  if (!_triDeepH && leftOut) {
    var kfLO = _xrayBuildHelloKf("deHLO", r1Hello, "left-out");
    leftOut.style.animation = kfLO + " " + r1Hello + "s ease-in-out infinite";
  }
  if (!_triDeepH && leftIn) {
    var kfLI = state.helloDiscard ? _xrayBuildHelloKf("deHLIDiscard", r2Hello, "left-in-discard") : _xrayBuildHelloKf("deHLI", r2Hello, "left-in");  /* nx_hello_discard */
    leftIn.style.animation = kfLI + " " + r2Hello + "s ease-in-out " + Math.floor(r2Hello / 2) + "s infinite";
  }
}

function _xrayOssHelloPair(s) { /* nx_hello_iface_first (2026-10-06 #30b) */ if (typeof window === "undefined" || !window.xrayCore || !s) return null; var f = function (o) { if (!o) return 0; for (var k in o) { if (o.hasOwnProperty(k) && o[k] > 0) return +o[k]; } return 0; }; var a = f(s.iface_hellos), b = f(s.peer_hellos); return (a || b) ? [a, b] : null; }
function xrayIsCleared(s) {
  if (s.route_resolution && s.route_resolution.resolved !== undefined) {
    return s.route_resolution.resolved && s.ping_ok !== false;
  }
  return !!s.cleared;
}

function xrayCanForward(s) {
  var rr = s.route_resolution || {};
  var ifaces = s.interfaces || {};
  var outIf = rr.out_iface || s.wan_iface || "";
  var routeAndIfUp = !!(rr.resolved && ifaces[outIf] && ifaces[outIf].up);
  if (typeof s.nh_reachable === "boolean") {
    return routeAndIfUp && s.nh_reachable;
  }
  var _staticBest = rr.protocol === "static" || !!(s.has_static && s.static_is_best);
  if (_staticBest && s.static_nh_valid === false) {
    return false;
  }
  if (s.r1_ping_ok !== undefined) {
    return routeAndIfUp && s.r1_ping_ok;
  }
  if (_staticBest && s.ping_ok !== undefined) {
    return routeAndIfUp && !!s.ping_ok;
  }
  return routeAndIfUp;
}

function xrayUpdateCleared(s) {
  var resolved = xrayIsCleared(s);
  if (resolved) {
    document.body.classList.add("is-cleared");
  } else {
    document.body.classList.remove("is-cleared");
  }
  return resolved;
}

function xrayActivateFlash() {
  if (window._xrayTraceClosing) return;
  var fullFlash = document.getElementById("xray-flash");
  if (fullFlash) {
    fullFlash.classList.add("active");
    setTimeout(function() {
      fullFlash.classList.remove("active");
    }, 600);
  }
  var flash = document.getElementById("xray-flash-scene");
  if (flash) {
    flash.style.cssText = "";
    flash.className = "xray-flash-scene";
    flash.style.opacity = "0.9";
    flash.style.background = "radial-gradient(circle at 50% 50%, rgba(255,200,100,0.95), rgba(255,140,0,0.7) 40%, transparent 70%)";
    flash.style.transition = "none";
    setTimeout(function() {
      flash.style.transition = "all 0.3s";
      flash.style.background = "linear-gradient(90deg, transparent 15%, rgba(255,140,0,0.6) 35%, rgba(255,200,100,0.9) 50%, rgba(255,140,0,0.6) 65%, transparent 85%)";
      flash.style.opacity = "0.6";
    }, 200);
    setTimeout(function() {
      flash.style.transition = "all 0.4s";
      flash.style.background = "linear-gradient(90deg, transparent 20%, rgba(255,140,0,0.4) 35%, rgba(255,200,100,0.6) 50%, rgba(255,140,0,0.4) 65%, transparent 80%)";
      flash.style.opacity = "0.3";
    }, 500);
    setTimeout(function() {
      flash.style.transition = "opacity 0.6s";
      flash.style.opacity = "0";
    }, 800);
    setTimeout(function() {
      flash.style.cssText = "";
      flash.className = "xray-flash-scene";
    }, 1500);
  }
  window._xrayCurrentPhase = "__activating__";
}

if (typeof stopDeepLsa !== "function") {
  window.stopDeepLsa = function() {};
}

function xrayDeactivateFlash() {
  var flash = document.getElementById("xray-flash-scene");
  if (!flash) return;
  flash.style.cssText = "";
  flash.className = "xray-flash-scene";
  flash.style.display = "block";
  flash.style.background = "#000";
  flash.style.opacity = "0.7";
  flash.style.transition = "none";
  setTimeout(function() {
    flash.style.transition = "background 1s ease";
    flash.style.background = "rgba(255,200,50,0.6)";
  }, 50);
  setTimeout(function() {
    flash.style.transition = "none";
    flash.style.opacity = "0.9";
    flash.style.background = "rgba(255,215,0,0.8)";
    setTimeout(function() {
      flash.style.transition = "opacity 0.5s ease-out";
      flash.style.opacity = "0";
    }, 50);
  }, 1100);
  setTimeout(function() {
    flash.style.cssText = "";
    flash.className = "xray-flash-scene";
  }, 1800);
}

function xrayDeepDiveReset() {
  document.body.classList.remove("is-xray-deep");
  var diagram = document.querySelector(".topo-diagram");
  if (diagram) {
    diagram.style.display = "";
    diagram.style.transform = "";
    diagram.style.opacity = "";
    diagram.style.transition = "";
    diagram.style.transformOrigin = "";
  }
}


window.xrayCfDraw = function() {
  var de = document.querySelector(".xray-deep-engine");
  if (!de || !de._deFlow || !de._deCfGeom) return;
  var g = de._deCfGeom, C = g.C, q = g.q;
  /* nx_de_extra_loser (2026-10-11, DeepDive N links U4): "if:<iface>" = an extra link (3+ peers) -> its end point from g.X (U2b). left / right as before. */
  var _cfPt = function(sd) { if (sd && sd.indexOf("if:") === 0 && g.X && g.X[sd.slice(3)]) return g.X[sd.slice(3)]; return (sd === "left") ? g.L : g.R; };
  var fb = de._deFlow.querySelector(".de-fwd-b");
  var cfP = de._deFlow.querySelector(".de-fwd-cf"), cfLd = de._deFlow.querySelector(".de-cf-leader");
  var cf = window._xrayCf, side = cf && cf.side ? cf.side : null;
  var isBest = cf && cf.kind === "best", isLoser = cf && cf.kind === "loser";
  var arw = function(cn){ var ax = C[0] + (cn[0] - C[0]) * 0.90, ay = C[1] + (cn[1] - C[1]) * 0.90; return { d: q(C, [ (C[0]+ax)/2, (C[1]+ay)/2 ], [ax, ay]), x: ax, y: ay }; };

  if (fb && window._xrayArrowClickDriven) {
    if (isBest && side) {
      var _ba = arw(_cfPt(side));
      fb.setAttribute("d", _ba.d); fb.style.display = ""; fb.style.stroke = "var(--xto-bgp,#a855f7)";
      var _mk = de._deFlow.querySelector("#de-fwd-head polygon"); if (_mk) _mk.style.fill = "#a855f7";
    } else { fb.style.display = "none"; }
  }

  if (isLoser && side && cfP) { var _la = arw(_cfPt(side)); cfP.setAttribute("d", _la.d); cfP.style.opacity = "0.95"; }
  else if (cfP) { cfP.style.opacity = "0"; }

  var badge = de._deCfBadge;
  if (cf && side && cf.badge) {
    var _aa = arw(_cfPt(side)), bay = _aa.y - 42;
    if (!badge) { badge = document.createElement("div"); badge.className = "de-cf-badge"; de.appendChild(badge); de._deCfBadge = badge; }
    badge.textContent = cf.badge;
    var tone = isBest ? "color:#a7f3d0;border:1px solid rgba(74,222,128,0.6);box-shadow:0 0 8px rgba(74,222,128,0.3)" : "color:#c3ccd6;border:1px solid rgba(138,151,166,0.6);box-shadow:0 0 8px rgba(138,151,166,0.35)";
    badge.style.cssText = "position:absolute;left:" + _aa.x.toFixed(1) + "px;top:" + bay.toFixed(1) + "px;transform:translate(-50%,-100%);background:rgba(20,26,33,0.94);border-radius:5px;padding:2px 8px;font:700 12px ui-monospace,monospace;white-space:nowrap;z-index:16;pointer-events:none;" + tone;
    badge.style.display = "block";
    if (cfLd) { cfLd.setAttribute("x1", _aa.x.toFixed(1)); cfLd.setAttribute("y1", _aa.y.toFixed(1)); cfLd.setAttribute("x2", _aa.x.toFixed(1)); cfLd.setAttribute("y2", bay.toFixed(1)); cfLd.style.opacity = "0.7"; cfLd.style.stroke = isBest ? "#4ade80" : "#8a97a6"; }
  } else {
    if (badge) badge.style.display = "none";
    if (cfLd) cfLd.style.opacity = "0";
  }
  if (window._xrayEcmpArrows) window._xrayEcmpArrows();   /* nx_ecmp_arrows */
};
window.xrayCfShow = function(kind, side, badge) { window._xrayCf = { kind: kind, side: side, badge: badge, bestVia: (window._lastXrayState && window._lastXrayState.best_path_via) || "" }; window.xrayCfDraw(); };
// Loser-Path: click a non-best BGP row -> grey dashed arrow toward the loser peer + "why it lost" badge.
// The loser side comes from the row's next hop (mapped to the apex peer iface the same way the live
// arrow follow maps the winner), not from the current arrow direction. Ephemeral: cleared on re-click,
// when the best path changes, and on DeepDive close. Not shown during TRACE.
function _xrayCfIfaceForNh(nh) {
  var s = window._lastXrayState;
  if (!s || !nh) return null;
  var ifs = s.interfaces || {}, base3 = String(nh).split(".").slice(0, 3).join("."), wif = null;
  Object.keys(ifs).forEach(function(k) { if (k !== "lo") { var ip = (ifs[k].ip || "").split("/")[0]; if (ip && ip.split(".").slice(0, 3).join(".") === base3) wif = k; } });
  return wif;
}
/* nx_nbr_device_name: an unnumbered BGP neighbor's "ip" / a fe80 (link-local) next hop names no
   device by itself - only the local interface. When state.peer_links says exactly one device sits on that
   interface, add its name; peer_links missing, or more than one device on the same interface (a shared
   segment), leaves the caller's text exactly as it was - never guess. */
function _xrayIfaceDevice(s, iface) {
  if (!s || !iface || !Array.isArray(s.peer_links)) return null;
  var hits = s.peer_links.filter(function (l) { return l && l.iface === iface && l.peer; });
  return hits.length === 1 ? hits[0].peer : null;
}
// _xrayCfIfaceForNh only matches an IPv4 next hop to its interface by subnet - an unnumbered (fe80) next
// hop has no such subnet. routing_table's own nexthops (ip + iface pairs, DATA-CONTRACT) already pair
// them up for the routing-table ECMP cells (_xrayEcmpRtCells / _xrayEcmpPaintBeams) - the same source here.
function _xrayFe80Iface(s, nh) {
  if (!s || !/^fe80:/i.test(String(nh || "")) || !Array.isArray(s.routing_table)) return null;
  for (var i = 0; i < s.routing_table.length; i++) {
    var nhs = s.routing_table[i] && s.routing_table[i].nexthops;
    if (!Array.isArray(nhs)) continue;
    for (var j = 0; j < nhs.length; j++) { if (nhs[j] && nhs[j].ip === nh && nhs[j].iface) return nhs[j].iface; }
  }
  return null;
}
// Best-row click: point the purple FORWARD arrow (with its prefix label) at this prefix's winner, using the
// same selection state as a Routing-table row click, so the two stay consistent (the last click wins).
function _xrayBestArrowFor(pfx) {
  var s = window._lastXrayState, grp = (window._xrayLastBgpRoutes || []).filter(function(r) { return r && _xrayBgpKey(r) === pfx; });   /* nx_bgp_prefixlen */
  var best = grp.filter(function(r) { return (r.status || "").indexOf(">") !== -1; })[0];
  var oif = best && _xrayCfIfaceForNh(best.nexthop || best.next_hop);
  // no peer-side winner (e.g. a locally originated prefix, next hop 0.0.0.0): no arrow rather than a stale one
  if (!oif || typeof window.xraySetForwardIface !== "function") { window._xrayRtSel = null; document.body.classList.add("xray-rt-noarrow"); return false; }
  var rtp = pfx;
  ((s && s.routing_table) || []).some(function(r) { if (r && r.prefix && (r.prefix === pfx || r.prefix.indexOf(pfx + "/") === 0)) { rtp = r.prefix; return true; } return false; });
  window._xrayRtSel = { prefix: rtp, iface: oif };
  var dir = window.xraySetForwardIface(oif);
  if (!dir) { window._xrayRtSel = null; return false; }
  document.body.classList.remove("xray-rt-noarrow");
  if (typeof _xrayDeAngleView === "function" && s) _xrayDeAngleView(s);
  return true;
}
window._xrayBestArrowFor = _xrayBestArrowFor;
// Hide the Best-Path Decision (and drop the selected best-row highlight) — used when the current selection
// is not a BGP best path, so the panel never explains a different prefix than the one on screen.
function _xrayDecisionHide() {
  window._xrayBgpSelPrefix = null;
  var rs = window._xrayLastBgpRoutes;
  if (Array.isArray(rs) && typeof xrayBuildBgpView === "function") {
    var v = xrayBuildBgpView(rs), tbl = document.querySelector(".de-bgp-panel .de-bgp-table");
    if (tbl && tbl.parentNode) { var tmp = document.createElement("div"); tmp.innerHTML = v.table; var nt = tmp.querySelector("table"); if (nt) tbl.parentNode.replaceChild(nt, tbl); }
    if (window._xrayBgpFitPath) window._xrayBgpFitPath();   /* nx_bgp_path_sub */
  }
  var drows = document.querySelector(".de-bgp-decision-panel .de-bgp-decision-rows"); if (drows) drows.innerHTML = "";
  var dbox = document.getElementById("de-bgp-decision-panel"); if (dbox) dbox.style.display = "none";
}
window._xrayDecisionHide = _xrayDecisionHide;
// RT-row click: the Decision follows the row when that prefix is in the BGP table, otherwise it is hidden.
function _xrayDecisionFollow(pfx) {
  if (!pfx || typeof window.xrayBgpShowDecision !== "function") return;
  var bare = String(pfx).replace(/\/\d+$/, ""), rs = window._xrayLastBgpRoutes || [];
  var hit = rs.filter(function(r) { return r && _xrayBgpKey(r) === pfx; })[0]   /* nx_bgp_prefixlen: /24 vs /25 */
    || rs.filter(function(r) { return r && (r.prefix === pfx || r.prefix === bare) && (r.prefixlen == null || r.prefixlen === ""); })[0];
  if (!hit) { _xrayDecisionHide(); return; }
  window._xrayDecOnly = true;
  try { window.xrayBgpShowDecision(_xrayBgpKey(hit)); } finally { window._xrayDecOnly = false; }
}
window._xrayDecisionFollow = _xrayDecisionFollow;
function _xrayCfSideForNh(nh) {
  var s = window._lastXrayState, tn = window._triNodes;
  if (!s || !nh || !tn) return null;
  var wif = _xrayCfIfaceForNh(nh);
  var dbg = window._xrayDirDbg || {};
  var lIf = s[tn.left + "_iface"] || dbg.lIf, rIf = s[tn.right + "_iface"] || dbg.rIf;
  var _sd = wif && wif === lIf ? "left" : wif && wif === rIf ? "right" : null;
  if (!_sd && wif) {  /* nx_de_extra_loser: the loser leaves through an extra link -> "if:<iface>" when that link has an end point */
    var _deX = document.querySelector(".xray-deep-engine"), _gX = _deX && _deX._deCfGeom && _deX._deCfGeom.X;
    if (_gX && _gX[wif] && _deX.querySelector(".de-x")) _sd = "if:" + wif;   /* only when extra links exist (3+ peers): with <=2 peers X may hold the main ends -> null as before */
  }
  return _sd;
}
window.xrayCfToggle = function(rowEl, pfx, nh) {
  if (document.body.classList.contains("trace-active")) return;
  var cur = window._xrayCf;
  if (cur && cur.kind === "loser" && cur.pfx === pfx && cur.nh === nh) { window.xrayCfClear(); if (window._xrayCfRestoreBest) window._xrayCfRestoreBest(pfx); return; }   /* nx_simple_loser_arrow: second click = back to the best path */
  var info = (window._xrayCfRows || {})[pfx + "|" + nh], side = _xrayCfSideForNh(nh);
  /* nx_simple_loser_arrow: in Simple the left/right side may be unknown - the out-interface of the loser's next hop is enough there */
  var _cfIfT = _xrayCfIfaceForNh(nh), _uniT = document.body.classList.contains("xray-unified-active");
  if (!info || (!side && !(_uniT && _cfIfT))) return;
  window._xrayCfQuiet = true; try { window.xrayCfClear(); } finally { window._xrayCfQuiet = false; }
  // Loser shown alone: drop the purple arrow + prefix label (back to the no-arrow state) before drawing the grey one.
  window._xrayRtSel = null; document.body.classList.add("xray-rt-noarrow");
  window.xrayCfShow("loser", side, info.reason);
  window._xrayCf.pfx = pfx; window._xrayCf.nh = nh; window._xrayCf.bestNh = info.bestNh; window._xrayCf.iface = _cfIfT;   /* nx_simple_loser_arrow */
  if (rowEl && rowEl.classList) rowEl.classList.add("cf-on");
  if (window._xrayDecisionHide) window._xrayDecisionHide();   // loser shown alone: no Decision, no purple arrow, no prefix label
  document.body.classList.add("xray-cf-on");   // un-hide svg.de-flow under xray-rt-noarrow (only .de-fwd-cf shows)
  if (window._xrayCfSimpleRedraw) window._xrayCfSimpleRedraw();   /* nx_simple_loser_arrow */
};
window.xrayCfClear = function() { window._xrayCf = null; document.body.classList.remove("xray-cf-on"); if (window.xrayCfDraw) window.xrayCfDraw(); var _lr = document.querySelectorAll(".de-bgp-table tr.cf-on"); for (var i = 0; i < _lr.length; i++) _lr[i].classList.remove("cf-on"); if (!window._xrayCfQuiet && window._xrayCfSimpleRedraw) window._xrayCfSimpleRedraw(); };   /* nx_simple_loser_arrow */
/* nx_simple_loser_arrow: Simple only redraws when its data changes -> redraw it when the Loser-Path is shown / cleared */
window._xrayCfSimpleRedraw = function() {
  if (!document.body.classList.contains("xray-unified-active") || typeof _xrayRenderUnifiedLive !== "function") return;
  try { _xrayRenderUnifiedLive(window._lastXrayState); } catch (e) {}
};
/* nx_simple_loser_arrow: clicking the shown loser again -> the prefix's best path again (same as clicking its best row: arrow + Decision) */
window._xrayCfRestoreBest = function(pfx) {
  if (!pfx || document.body.classList.contains("trace-active") || typeof window.xrayBgpShowDecision !== "function") return;
  try { window.xrayBgpShowDecision(pfx); } catch (e) {}
  if (window._xrayCfSimpleRedraw) window._xrayCfSimpleRedraw();
};
(function(){ if (document.getElementById("xray-cf-css")) return; var st = document.createElement("style"); st.id = "xray-cf-css"; st.textContent = "body:not(.trace-active) .de-bgp-panel .de-bgp-table tr.de-bgp-loser{cursor:pointer}body.xray-rt-noarrow.xray-cf-on .de-flow{display:block!important}body.xray-rt-noarrow.xray-cf-on .de-flow .de-fwd-dest{display:none!important}.de-bgp-panel .de-bgp-table tr.cf-on td{background:rgba(200,212,224,0.10)!important;box-shadow:inset 0 1px 0 rgba(200,212,224,0.55),inset 0 -1px 0 rgba(200,212,224,0.55)}.de-bgp-panel .de-bgp-table tr.cf-on td:first-child{box-shadow:inset 3px 0 0 #8a97a6,inset 0 1px 0 rgba(200,212,224,0.55),inset 0 -1px 0 rgba(200,212,224,0.55)}"; (document.head||document.documentElement).appendChild(st); })();

function xrayDeepDiveClose() {
  if (window.xrayCfClear) window.xrayCfClear();
  if (typeof xrayStopBgpTablePoll === "function") xrayStopBgpTablePoll();
  var diagram = document.querySelector(".topo-diagram");
  var engine = document.querySelector(".xray-deep-engine");
  if (engine) {
    engine.style.transition = "opacity 0.3s ease";
    engine.style.opacity = "0";
  }
  setTimeout(function() {
    document.body.classList.remove("is-xray-deep");
    document.body.classList.remove("de-loading", "de-applied");
    var _deClose = document.querySelector(".xray-deep-engine");   // tear down the DeepDive tilt on close so
    if (_deClose && typeof _xrayDeAngleTeardown === "function") _xrayDeAngleTeardown(_deClose); //   de-angle-active does not leak onto the overview body
    if (window._xrayDeRevealTimer) {
      clearTimeout(window._xrayDeRevealTimer);
      window._xrayDeRevealTimer = null;
    }
    var _defIds = typeof _xrayGetTargetIds === "function" ? _xrayGetTargetIds() : [];
    if (_defIds.length && window._xrayTargetNode !== "topo-node-" + _defIds[0]) {
      window._xrayTargetNode = "topo-node-" + _defIds[0];
      if (typeof xrayFetchState === "function") xrayFetchState();
    }
    if (diagram) {
      var nodeId = window._xrayTargetNode || "topo-node-r1";
      diagram.style.display = "";
      diagram.style.opacity = "0";
      diagram.style.transform = "scale(3)";
      diagram.style.transition = "none";
      var node = document.getElementById(nodeId);
      if (node) {
        var dRect = diagram.getBoundingClientRect();
        var rect = node.getBoundingClientRect();
        if (dRect.width > 0) {
          var cx = (rect.left + rect.width / 2 - dRect.left) / dRect.width * 100;
          var cy = (rect.top + rect.height / 2 - dRect.top) / dRect.height * 100;
          diagram.style.transformOrigin = cx + "% " + cy + "%";
        }
      }
      requestAnimationFrame(function() {
        diagram.style.transition = "transform 0.6s cubic-bezier(0.23,1,0.32,1), opacity 0.4s ease";
        diagram.style.transform = "scale(1)";
        diagram.style.opacity = "1";
      });
      setTimeout(function() {
        diagram.style.transform = "";
        diagram.style.opacity = "";
        diagram.style.transition = "";
        diagram.style.transformOrigin = "";
        if (typeof window._triRedrawSVG === "function") window._triRedrawSVG();
        // the tri-redraw recreates the overview tunnels stroke-less; re-apply the last snapshot so
        //   their OSPF-green / BGP-purple stroke is restored (applyXrayState → xraySetSvgTunnel).
        if (window._lastXrayState && typeof window.applyXrayState === "function" && !document.body.classList.contains("trace-active")) {
          try { window.applyXrayState(window._lastXrayState); } catch (e) {}
        }
      }, 700);
    }
    if (engine) {
      engine.style.transition = "";
      engine.style.opacity = "";
    }
    var topo = document.querySelector(".topology");
    if (topo) {
      topo.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }
  }, 300);
}

function _xrayArmDeepLoading() {
  document.body.classList.add("de-loading");
  document.body.classList.remove("de-applied");
  try {
    var _deArm = document.getElementById("xray-deep-engine");
    if (_deArm && typeof _XRAY_DE !== "undefined" && _XRAY_DE.deEngineH) _deArm.style.minHeight = _XRAY_DE.deEngineH;
  } catch (e) {}
  if (window._xrayDeRevealTimer) clearTimeout(window._xrayDeRevealTimer);
  window._xrayDeRevealTimer = setTimeout(function() {
    document.body.classList.remove("de-loading");
    document.body.classList.add("de-applied");
  }, 12e3);
}

function _xrayReangleAfterDeepOpen() {
  try {
    if (window._lastXrayState && typeof window.applyXrayState === "function" && !document.body.classList.contains("trace-active")) {
      window.applyXrayState(window._lastXrayState);
    }
  } catch (_e) {}
}

function xrayDeepDiveZoomIn() {
  var nodeId = window._xrayTargetNode || "topo-node-r1";
  var node = document.getElementById(nodeId);
  var diagram = document.querySelector(".topo-diagram");
  if (node && diagram) {
    var rect = node.getBoundingClientRect();
    var dRect = diagram.getBoundingClientRect();
    var cx = (rect.left + rect.width / 2 - dRect.left) / dRect.width * 100;
    var cy = (rect.top + rect.height / 2 - dRect.top) / dRect.height * 100;
    diagram.style.transformOrigin = cx + "% " + cy + "%";
    diagram.style.transition = "transform 0.5s cubic-bezier(0.4,0,0.2,1), opacity 0.4s ease";
    diagram.style.transform = "scale(3)";
    diagram.style.opacity = "0";
    setTimeout(function() {
      diagram.style.display = "none";
      diagram.style.transform = "";
      diagram.style.opacity = "";
      diagram.style.transition = "";
      diagram.style.transformOrigin = "";
      document.body.classList.add("is-xray-deep");
      _xrayReangleAfterDeepOpen();
    }, 500);
  } else {
    document.body.classList.add("is-xray-deep");
    _xrayReangleAfterDeepOpen();
  }
  if (typeof xrayStartBgpTablePoll === "function") xrayStartBgpTablePoll(window._scenarioConfig || {});
  var _liveDeep = document.body.classList.contains("is-xray-mode") && !window._replayLock && !document.body.classList.contains("trace-active") && !document.body.classList.contains("is-replaying");
  if (_liveDeep) {
    _xrayArmDeepLoading();
    window._xrayActive = true;
    window._xrayDeepReady = false;
    if (window._xrayDeepReadyTimer) clearTimeout(window._xrayDeepReadyTimer);
    window._xrayDeepReadyTimer = setTimeout(function() {
      window._xrayDeepReady = true;
    }, 12e3);
    if (typeof xrayFetchState === "function") xrayFetchState();
    if (typeof xrayStartPoll === "function") xrayStartPoll();
  }
}

function xrayUpdateIfaceIndicators(interfaces) {}

var _svgLineColors = {
  up: {
    stroke: "#607d8b",
    width: "2",
    filter: "none",
    dasharray: "none"
  },
  "if-down": {
    stroke: "#ff3c3c",
    width: "3",
    filter: "drop-shadow(0 0 6px rgba(255,60,60,0.6))",
    dasharray: "6,4"
  },
  "ospf-full": {
    stroke: "#607d8b",
    width: "2",
    filter: "none",
    dasharray: "6,4"
  },
  active: {
    stroke: "#607d8b",
    width: "2",
    filter: "none",
    dasharray: "6,4"
  },
  connected: {
    stroke: "#607d8b",
    width: "2",
    filter: "none",
    dasharray: "6,4"
  },
  muted: {
    stroke: "#607d8b",
    width: "2",
    filter: "none",
    dasharray: "none"
  },
  inactive: {
    stroke: "#607d8b",
    width: "2",
    filter: "none",
    dasharray: "none"
  }
};

window.xrayGetTargetRouterId = function() {
  var cfg = window._scenarioConfig;
  if (cfg && cfg.nodes) {
    for (var i = 0; i < cfg.nodes.length; i++) {
      if (cfg.nodes[i].target) return cfg.nodes[i].id;
    }
  }
  return "r1";
};

function xraySetSvgLine(id, state) {
  var el = document.getElementById(id);
  if (!el) return;
  var c = _svgLineColors[state] || _svgLineColors.inactive;
  el.setAttribute("stroke", c.stroke);
  el.setAttribute("stroke-width", c.width);
  el.style.filter = c.filter;
  if (c.dasharray === "none") {
    el.removeAttribute("stroke-dasharray");
  } else if (c.dasharray) {
    el.setAttribute("stroke-dasharray", c.dasharray);
  }
  el.style.animation = "";
}

// OSS-only: derive whether the base-to-base (bottom) triangle link is down from the STATIC topology
// data, not just window._xrayLiveLinks. The apex→base links (tl/tr) read the target's own iface state
// (s.interfaces), but the bottom link is between the two non-target nodes, so a snapshot-driven page
// (e.g. failover.html setTopology(detour.topo) with net-r3r1 DOWN) has no live-links entry and the
// bottom line never went red. Gated on window.xrayCore (the OSS facade) so RCL — which polls and fills
// _xrayLiveLinks — is byte-identical (RCL never enters here). Returns true if either endpoint iface on
// the shared subnet is not UP.
function _xrayTriBottomLinkDownStatic(aId, bId) {
  if (typeof window === "undefined" || !window.xrayCore) return false;
  var topo = window._xrayTopologyData;
  if (!topo || !topo.nodes) return false;
  var aIfs = topo.nodes[aId] || [], bIfs = topo.nodes[bId] || [];
  var net24 = function(ip) { return ip ? ip.replace(/\/\d+$/, "").split(".").slice(0, 3).join(".") : ""; };
  for (var i = 0; i < aIfs.length; i++) {
    if (aIfs[i].name === "lo") continue;
    var aNet = net24(aIfs[i].ip);
    if (!aNet) continue;
    for (var j = 0; j < bIfs.length; j++) {
      if (bIfs[j].name === "lo") continue;
      if (net24(bIfs[j].ip) !== aNet) continue;
      var aUp = _xrayEffectiveIfaceState(aId, aIfs[i].name, aIfs[i].state) === "UP";
      var bUp = _xrayEffectiveIfaceState(bId, bIfs[j].name, bIfs[j].state) === "UP";
      if (!aUp || !bUp) return true;
    }
  }
  return false;
}

function _xrayDrawTunnelPipe(svg, a, b, id) {
  if (!svg) return;
  var dx = b.x - a.x, dy = b.y - a.y;
  var len = Math.sqrt(dx * dx + dy * dy) || 1;
  var nx = -dy / len, ny = dx / len;
  var off = 3;
  [ 1, -1 ].forEach(function(sgn, i) {
    var t = document.createElementNS("http://www.w3.org/2000/svg", "line");
    t.setAttribute("x1", a.x + nx * off * sgn);
    t.setAttribute("y1", a.y + ny * off * sgn);
    t.setAttribute("x2", b.x + nx * off * sgn);
    t.setAttribute("y2", b.y + ny * off * sgn);
    t.setAttribute("stroke-linecap", "round");
    t.setAttribute("stroke-width", "2.5");
    t.setAttribute("stroke-dasharray", "10,6");
    t.setAttribute("class", "tri-tunnel");
    t.id = id + (i === 0 ? "-a" : "-b");
    t.style.display = "none";
    svg.appendChild(t);
  });
}

function xraySetSvgTunnel(id, nbrState, kind) {
  var els = [ document.getElementById(id + "-a"), document.getElementById(id + "-b") ];
  var col = null, animated = false, pale = false;
  if (kind === "bgp") {
    col = "var(--xto-bgp,#a855f7)";
    animated = true;
  } else if (kind === "bgp-idle") {
    col = "var(--xto-bgp,#a855f7)";
    pale = true;
  } else {
    var b = _xrayOspfBucket(nbrState);
    if (b === "full") {
      col = "var(--xto-ospf,#39ff14)";
      animated = true;
    } else if (b === "exchange") {
      col = "var(--xto-ospf,#39ff14)";
    } else if (b === "2way") {
      col = "var(--xto-idle,#ff8c00)";
      animated = true;
    } else if (b === "init") {
      col = "var(--xto-idle,#ff8c00)";
    }
  }
  els.forEach(function(el) {
    if (!el) return;
    if (!col) {
      el.style.display = "none";
      el.style.animation = "";
      el.style.opacity = "";
      return;
    }
    var _wasHidden = el.style.display === "none";
    el.style.display = "";
    el.setAttribute("stroke", col);
    el.setAttribute("stroke-dasharray", "10,6");
    el.style.opacity = pale ? "0.42" : "";
    el.style.filter = "drop-shadow(0 0 6px " + col + ")";
    if (animated) {
      if (_wasHidden || !el.style.animation) el.style.animation = "triRouteDash 1.2s linear infinite";
    } else {
      el.style.animation = "";
    }
  });
}

function _xraySetCssPipe(el, nbrState, kind) {
  if (!el) return;
  el.classList.remove("pipe-full", "pipe-2way", "pipe-exchange", "pipe-init", "pipe-bgp", "pipe-bgp-idle");
  if (kind === "bgp") {
    el.classList.add("pipe-bgp");
    return;
  }
  if (kind === "bgp-idle") {
    el.classList.add("pipe-bgp-idle");
    return;
  }
  var b = _xrayOspfBucket(nbrState);
  if (b !== "none") el.classList.add("pipe-" + b);
}

function xrayLinkState(hasFull, nbrState, helloActive, ifDown) {
  if (ifDown) return "if-down";
  var ns = (nbrState || "None").toLowerCase();
  if (hasFull || ns === "full" || ns === "dr" || ns === "bdr") return "ospf-full";
  if (ns === "init" || ns === "2-way" || ns === "2way" || ns === "exstart" || ns === "exchange" || ns === "loading" || ns === "attempt") return "active";
  if (helloActive && (ns === "none" || ns === "")) return "active";
  return "connected";
}

function xrayUpdateLinkLines(interfaces, linkIfaceMap) {
  if (!interfaces || !linkIfaceMap) return;
  Object.keys(linkIfaceMap).forEach(function(linkId) {
    var el = document.getElementById(linkId);
    if (!el) return;
    var ifaces = linkIfaceMap[linkId];
    var allUp = ifaces.every(function(name) {
      var info = interfaces[name];
      return info && info.up;
    });
    var line = el.querySelector(".topo-link-line");
    if (!line) return;
    if (allUp) {
      line.style.background = "";
      line.style.boxShadow = "";
      line.style.height = "";
    } else {
      line.style.background = "repeating-linear-gradient(90deg,rgba(255,60,60,0.5) 0,rgba(255,60,60,0.5) 8px,transparent 8px,transparent 16px)";
      line.style.boxShadow = "none";
      line.style.height = "3px";
    }
  });
}

function xrayUpdateLsdb(s, opts) {
  var lsdbEl = document.getElementById("de-lsdb");
  if (!lsdbEl) return;
  opts = opts || {};
  if (_xrayOspfSpecific(s) ? (!s.ospf_active_on_interface && !_xrayOspfFull(s) && _xrayOspfNbrState(s) === "None") : (!s.ospf_active_on_interface && !(s.has_full || s.full_count > 0 || s.neighbor_state && s.neighbor_state !== "None"))) {  /* nx_ospf_specific_fields *//*lsdb-gate-fullcount-align-20260925: make the LSDB panel visibility gate match the RE panel's Full test (has_full || full_count>0 || neighbor_state===Full). Fixes the LSDB panel being hidden while RE shows Full when a solved state reports Full via full_count. Adds a show condition only (no regression).*/
    lsdbEl.style.display = "none";
    return;
  }
  lsdbEl.style.display = "";
  var ifaces = s.interfaces || {};
  var rr = s.route_resolution || {};
  var fullCount = s.full_count !== undefined ? s.full_count : s.has_full ? 1 : 0;
  var synced = _xrayOspfSpecific(s) ? _xrayOspfFull(s) : fullCount > 0;  /* nx_ospf_specific_fields */
  var ns = (_xrayOspfSpecific(s) ? _xrayOspfNbrState(s) : (s.neighbor_state || "")).toLowerCase();
  var isExchange = ns === "exchange" || ns === "loading";
  var isNeighborInit = ns === "init" || ns === "2-way" || ns === "twoway";
  var progress = synced ? 100 : isExchange ? 40 : s.ospf_active_on_interface ? 20 : 0;
  var hd = lsdbEl.querySelector(".lsdb-hd");
  if (hd) {
    hd.style.color = synced ? "#39ff14" : "#ff8c00";
    hd.style.textShadow = synced ? "0 0 8px rgba(57,255,20,0.4)" : "0 0 6px rgba(255,140,0,0.4)";
  }
  lsdbEl.style.borderColor = synced ? "rgba(57,255,20,0.4)" : "rgba(255,140,0,0.3)";
  var fill = document.getElementById("de-lsdb-fill");
  if (fill) {
    fill.style.width = progress + "%";
    fill.style.background = synced ? "linear-gradient(90deg,#39ff14,#80ff80)" : "linear-gradient(90deg,#ff8c00,#ffb347)";
  }
  lsdbEl.querySelectorAll(".lsdb-row").forEach(function(r) {
    r.remove();
  });
  var rows = [];
  /* nx_ospf_lsdb_panel (v1.4): with the OSPF database in the state (collector 1.4+), the panel lists the LSAs themselves:
     each stub prefix of every router LSA with the router that advertises it, the inter-area summaries and the AS-external
     prefixes, and the header counts the LSAs by type. Without it (older states, RCL) the panel is as before. */
  var _rl = Array.isArray(s.ospf_router_lsas) ? s.ospf_router_lsas : null, _db = Array.isArray(s.ospf_lsdb) ? s.ospf_lsdb : null;
  if (_rl && _rl.length) {
    var _me = s.ospf_router_id || "", _seen = {}, _cols = [];
    /* the router that advertises an LSA, in words: "own", or the node name when the page has that node's state, with its router ID */
    var _from = function (rid) {
      if (rid === _me) return "own";
      var all = (typeof window !== "undefined" && window.LIVE_STATES && typeof window.LIVE_STATES === "object") ? window.LIVE_STATES : {};
      var n = Object.keys(all).filter(function (k) { return all[k] && all[k].ospf_router_id === rid; })[0];
      return n || rid;   // the node name when the page has it (narrow panel); the router ID is in the row's tooltip
    };
    var _add = function (prefix, kind, rid, title) {
      var k = prefix + "|" + kind + "|" + rid; if (_seen[k]) return; _seen[k] = true;
      _cols.push({ c: [prefix, kind, _from(rid)], own: rid === _me, title: title + " (router ID " + rid + ")" });
    };
    _rl.forEach(function (L) {
      (Array.isArray(L.stubs) ? L.stubs : []).forEach(function (p) { _add(p, "router", L.adv_router, "stub network in the router LSA of " + L.adv_router + ", area " + L.area); });
    });
    /* network LSAs: a network with a DR (every broadcast network with two or more OSPF routers) is in the database as a network
       LSA, not as a stub of a router LSA. Its link state ID is the DR's address and the summary has no mask, so the prefix is the
       OSPF network route (or this router's own interface) that holds that address - the longest one; else the DR's address */
    var _ip4 = function (a) { var p = String(a || "").split("."); if (p.length !== 4 || p.some(function (x) { return x === "" || isNaN(+x) || +x < 0 || +x > 255 || +x % 1; })) return null; return +p[0] * 16777216 + +p[1] * 65536 + +p[2] * 256 + +p[3]; };
    var _ip4s = function (v) { return [Math.floor(v / 16777216) % 256, Math.floor(v / 65536) % 256, Math.floor(v / 256) % 256, v % 256].join("."); };
    var _netOf = function (ip, len) { var v = _ip4(ip), sz = Math.pow(2, 32 - len); return v === null || !(len >= 0 && len <= 32) ? null : _ip4s(v - v % sz) + "/" + len; };
    var _nr = s.ospf_routes && typeof s.ospf_routes === "object" ? s.ospf_routes : {};
    var _netPrefix = function (ip) {
      var c = Object.keys(_nr).filter(function (p) { var r = _nr[p], t = String(p).split("/"); return r && !/IA|E/.test(r.type || "") && t.length === 2 && _netOf(ip, +t[1]) === _netOf(t[0], +t[1]); });
      Object.keys(ifaces).forEach(function (k) {
        var f = ifaces[k] || {}, a = String(f.ip || "").split("/"), len = a.length === 2 ? +a[1] : +f.prefix;
        if (a[0] && len > 0 && len < 32 && _netOf(ip, len) && _netOf(ip, len) === _netOf(a[0], len)) c.push(_netOf(a[0], len));
      });
      c.sort(function (x, y) { return +y.split("/")[1] - +x.split("/")[1]; });
      return c.length ? _netOf(c[0].split("/")[0], +c[0].split("/")[1]) : null;
    };
    (_db || []).forEach(function (l) {
      if (l.type !== "network" || !l.ls_id) return;
      var np = _netPrefix(l.ls_id);
      _add(np || l.ls_id + " (DR)", "network", l.adv_router, "network LSA of the network whose DR is " + l.ls_id + (l.area ? ", area " + l.area : "") + ", from the DR");
    });
    /* inter-area: only the summaries OSPF uses for a route here (an ABR sees the other ABRs' copies of every area-0 network too) */
    var _or = s.ospf_routes && typeof s.ospf_routes === "object" ? s.ospf_routes : {};
    Object.keys(_or).forEach(function (p) {
      var r = _or[p]; if (!r || !/IA/.test(r.type || "")) return;
      (r.adv && r.adv.length ? r.adv : ["?"]).forEach(function (a) { _add(p, "inter-area", a, "summary LSA used for an inter-area route" + (r.area ? ", area " + r.area : "")); });
    });
    (_db || []).forEach(function (l) {
      if (l.type === "external") _add(l.prefix || l.ls_id, "external " + (l.metric_type || ""), l.adv_router, "AS-external LSA from " + l.adv_router);
    });
    /* a small table in the monospace panel: the columns are padded to the widest cell, with a heading row */
    if (_cols.length) {
      var _hdRow = ["Prefix", "LSA", "From"], _w = [0, 1, 2].map(function (i) { return Math.max(_hdRow[i].length, Math.max.apply(null, _cols.map(function (r) { return String(r.c[i]).length; }))); });
      var _line = function (c) { return c.map(function (v, i) { return i < 2 ? String(v) + new Array(_w[i] - String(v).length + 1).join(" ") : String(v); }).join("  "); };
      rows.push({ text: _line(_hdRow), own: true, head: true, title: "LSAs in this router's database (at MaxAge left out)" });
      _cols.forEach(function (r) { rows.push({ text: _line(r.c), own: r.own, title: r.title }); });
    }
    if (hd) {
      var _cnt = {}; (_db || []).forEach(function (l) { _cnt[l.type] = (_cnt[l.type] || 0) + 1; });
      var _parts = [["router", "R"], ["network", "N"], ["summary", "S"], ["external", "E"]].filter(function (k) { return _cnt[k[0]]; }).map(function (k) { return k[1] + _cnt[k[0]]; });   // compact: the header is one short line in a narrow panel
      hd.textContent = "LSDB" + (_parts.length ? " " + _parts.join("·") : "");
      hd.title = "LSAs by type: R router, N network, S summary, E AS-external (LSAs at MaxAge left out)";
    }
  } else if (Array.isArray(s.lsdb_prefixes) && s.lsdb_prefixes.length) {
    if (hd && hd.textContent !== "LSDB") hd.textContent = "LSDB";
    s.lsdb_prefixes.forEach(function(p) {
      if (p && p.text) rows.push({
        text: p.text,
        own: !!p.own
      });
    });
  } else {
    var wanIf = s.wan_iface || "";
    if (s.ospf_active_on_interface && wanIf && ifaces[wanIf] && ifaces[wanIf].ip) {
      var wanInfo = ifaces[wanIf];
      if (wanInfo.up) {
        var subnet = wanInfo.ip.indexOf("/") >= 0 ? wanInfo.ip.replace(/\.\d+\//, ".0/") : wanInfo.ip.replace(/\.\d+$/, ".0/24");
        rows.push({
          text: subnet,
          own: true
        });
      }
    }
    if (synced && (rr.resolved || s.lsa_in_db) && rr.matched_prefix) {
      var alreadyHas = rows.some(function(r) {
        return r.text === String(rr.matched_prefix);   /* nx_lsdb_text_once: the rows go in as textContent, not HTML */
      });
      if (!alreadyHas) {
        rows.push({
          text: String(rr.matched_prefix),
          own: false
        });
      }
    }
  }
  if (opts.extraRows) {
    opts.extraRows.forEach(function(r) {
      rows.push({
        text: r.text || r,
        own: false
      });
    });
  }
  rows.forEach(function(row) {
    var div = document.createElement("div");
    var visible = row.own || synced;
    div.className = visible ? "lsdb-row show" : "lsdb-row";
    div.textContent = row.text;
    if (row.title) div.title = row.title;   /* nx_ospf_lsdb_panel */
    if (row.head) { div.className += " lsdb-colhd"; div.style.opacity = "0.75"; }
    if (_rl) div.style.whiteSpace = "pre";   /* the table columns line up (monospace panel) */
    if (visible) div.style.color = row.head ? "#7facc9" : (row.own || !_rl ? "#39ff14" : "#9fe8a8");
    lsdbEl.appendChild(div);
  });
  _xrayRtFindApply();   /* nx_rt_find */
}

/* nx_rt_find: hide the routing table rows and LSDB rows that do not contain the filter text */
function _xrayRtFindApply() {
  if (typeof document === "undefined") return;
  var t = String((typeof window !== "undefined" && window._xrayRtFind) || "").trim().toLowerCase();
  try {
    var hit = function (r) { return !t || String(r.textContent || "").toLowerCase().indexOf(t) >= 0; };
    document.querySelectorAll("#de-routing-panel .de-rt-tbl tr").forEach(function (r) { r.style.display = hit(r) ? "" : "none"; });
    /* the LSDB rows are prefixes only: narrowed when the text is found there (a prefix), left whole for an interface or a protocol */
    var lsdb = Array.prototype.slice.call(document.querySelectorAll("#de-lsdb .lsdb-row:not(.lsdb-colhd)"));
    var any = lsdb.some(hit);
    lsdb.forEach(function (r) { r.style.display = !any || hit(r) ? "" : "none"; });
  } catch (_e) {}
}
function xraySetLogicBlock(elementId, lines) {
  var el = document.getElementById(elementId);
  if (!el) return;
  el.innerHTML = lines.map(function(l) {
    return "<span" + (l.cls ? ' class="' + l.cls + '"' : "") + ">" + l.text + "</span>";
  }).join("");
}


// request: the ×Close is removed in the containerlab/OSS context). Because the engine ships NO Esc
// or backdrop close of its own — only the × button calls closeXrayDeep — we MUST provide a way out
// before hiding ×, or the user gets trapped. Registered once (idempotent); the listeners no-op
// unless a DeepDive is open (body.is-xray-deep) AND we are in OSS mode (body.xray-oss-deep), so RCL
// (which never adds xray-oss-deep) is completely unaffected and keeps its ×Close.
// Paste/preview pages (bgp-paste/clab-paste/frr-paste/srl-paste/skin) intentionally drop the ×Close

// failover/noc-live/demo/index-bgp*) MUST keep it so the user can return to the overview. Detected
// engine-side so pages need no signal: paste/preview flows carry a paste <textarea>; showcase/hero
// pages have none. A page may force the outcome with window.xrayOssHideClose = true|false (overrides).
function _xrayOssIsPreviewPage() {
  if (typeof window !== "undefined" && typeof window.xrayOssHideClose === "boolean") return window.xrayOssHideClose;
  return !!(typeof document !== "undefined" && document.querySelector && document.querySelector("textarea"));
}

function _xrayWireOssDeepClose() {
  if (typeof document === "undefined" || window._xrayOssCloseWired) return;
  window._xrayOssCloseWired = true;
  // CSS: hide the built-in ×Close only on OSS paste/preview pages (body.xray-oss-hideclose). RCL never
  // gets body.xray-oss-deep and Overview→DeepDive OSS pages never get body.xray-oss-hideclose → × stays.
  if (!document.getElementById("xray-oss-close-css")) {
    var st = document.createElement("style");
    st.id = "xray-oss-close-css";
    st.textContent = "body.xray-oss-hideclose .xray-focus-close{display:none!important}";
    (document.head || document.documentElement).appendChild(st);
  }
  function _canClose() {
    return document.body &&
      document.body.classList.contains("is-xray-deep") &&
      document.body.classList.contains("xray-oss-deep") &&
      typeof window.closeXrayDeep === "function";
  }
  // Esc — the guaranteed way out.
  document.addEventListener("keydown", function(e) {
    if ((e.key === "Escape" || e.keyCode === 27) && _canClose()) { window.closeXrayDeep(); }
  });

  // space to close was error-prone). Close is via Esc (guaranteed above) or clicking another node to
  // switch views. RCL never had a backdrop-close listener, so this removal is zero-regression there.
}

// Skin preset popover for the DeepDive (OSS gallery / drop-in only). OSS-GATED: only renders when the
// facade window.xrayCore AND the skin layer window.XraySkin are both present. RCL loads the bare engine
// (neither is defined) so the affordance never appears and RCL colors/DeepDive are untouched (zero
// regression). The container #de-skin-wrap is emitted by xrayRenderDeepEngine for every DeepDive view,
// so the Skin button is a global affordance (OSPF and BGP alike) — not tied to routing_table presence.
function _xrayPaintSkinPanel() {
  var el = document.getElementById("de-skin-wrap");
  if (!el) return;
  if (typeof window === "undefined" || !window.xrayCore) {
    el.innerHTML = ""; el._xraySkinWired = false;
    // Not OSS (RCL / bare engine): keep the built-in ×Close and never touch RCL's close path.
    if (typeof document !== "undefined" && document.body) {
      document.body.classList.remove("xray-oss-deep");
      document.body.classList.remove("xray-oss-hideclose");
    }
    return;
  }
  // OSS facade present (drop-in / gallery / BGP+OSPF replay demos — including ones that DON'T load
  // xray-skin.js such as index-bgp-lp.html): mark oss-deep + wire the alternative close FIRST. This is
  // gated on window.xrayCore ALONE (not the skin layer) so the moving-ball hide, ×Close-hide and

  // (no facade), so RCL keeps its ×Close, its balls, and gets no extra listeners.
  if (document.body) {
    document.body.classList.add("xray-oss-deep");
    // Keep ×Close on Overview→DeepDive pages, suppress on paste/preview (see _xrayOssIsPreviewPage).
    document.body.classList.toggle("xray-oss-hideclose", _xrayOssIsPreviewPage());
  }
  _xrayWireOssDeepClose();
  // The Skin picker UI itself needs the skin layer — render it only when window.XraySkin is present.
  if (!window.XraySkin) { el.innerHTML = ""; el._xraySkinWired = false; return; }
  if (el._xraySkinWired) { _xraySkinSyncSel(); return; }
  el._xraySkinWired = true;
  var LABELS = { signature: "Signature", containerlab: "containerlab", "flat-docs": "Flat / Docs", accessible: "Accessible", "slate-light": "Light" };   /* nx_skin_light: the light skin is shown as Light */
  var ids = (window.XraySkin.PRESETS || []).map(function(p) { return p.id; });
  var items = ids.map(function(id) {
    return '<button type="button" class="de-skin-item" data-skin="' + id + '">' + (LABELS[id] || id) + "</button>";
  }).join("");
  var editorUrl = (window._xraySkinEditorUrl || "skin.html");
  el.innerHTML = '<button type="button" class="de-skin-btn" id="de-skin-btn">&#127912; Skin</button>' +
    '<div class="de-skin-pop" id="de-skin-pop" hidden><div class="de-skin-pop-hd">Skin preset</div>' + items +
    '<a class="de-skin-full" href="' + editorUrl + '" target="_blank" rel="noopener">Open full editor &rarr;</a></div>';
  var btn = el.querySelector("#de-skin-btn");
  var pop = el.querySelector("#de-skin-pop");
  function closePop() {
    if (pop) pop.hidden = true;
    el.classList.remove("de-skin-open");
    document.removeEventListener("click", _onDocClick, true);
  }
  function _onDocClick(ev) {
    if (!el.contains(ev.target)) closePop();
  }
  btn.addEventListener("click", function(ev) {
    ev.stopPropagation();
    if (pop.hidden) {
      pop.hidden = false;
      el.classList.add("de-skin-open");   /* nx_skin_pop_on_top: the open list stacks above the Routing Engine panel and the hint window */
      _xraySkinSyncSel();
      document.addEventListener("click", _onDocClick, true);
    } else { closePop(); }
  });
  // Capture phase so the deep-engine's own click handling doesn't swallow the preset choice.
  pop.addEventListener("click", function(ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest(".de-skin-item") : null;
    if (!b) { ev.stopPropagation(); return; }
    ev.stopPropagation();
    var id = b.getAttribute("data-skin");
    var preset = window.XraySkin.presetById(id);
    if (!preset) return;
    try { window.XraySkin.apply(preset); } catch (e) {}
    try { if (typeof window.XraySkin.save === "function") window.XraySkin.save(preset); } catch (e) {}
    _xraySkinSyncSel();
    closePop();   /* nx_skin_pop_close (v1.9.3): chosen = the list closes (it no longer stays over the Routing table) */
  }, true);
  _xraySkinSyncSel();
}

// Highlight the preset that matches the currently-applied skin (or none if the user has a custom skin).
function _xraySkinSyncSel() {
  var el = document.getElementById("de-skin-wrap");
  if (!el || typeof window === "undefined" || !window.XraySkin) return;
  var curId = null;
  try {
    var cur = typeof window.XraySkin.current === "function" ? window.XraySkin.current() : window.XraySkin.load();
    curId = window.XraySkin.matchPresetId(cur);
  } catch (e) {}
  var items = el.querySelectorAll(".de-skin-item");
  for (var i = 0; i < items.length; i++) {
    items[i].classList.toggle("de-skin-on", items[i].getAttribute("data-skin") === curId);
  }
}

// Routing Table panel for the OSPF Standard DeepDive. Rendered ONLY when the state carries a live
// routing table (s.routing_table, containerlab graph --template). Each row `prefix -> out_iface proto`;
// clicking a row snaps the DeepDive FORWARD arrow to that out-iface via xraySetForwardIface. Initial
// state = no row selected = no arrow (body.xray-rt-noarrow hides the forward arrow group). local/lo
// rows keep no arrow. States without routing_table (RCL OSPF Q) clear the panel + class = no change.

if (typeof window !== "undefined" && !window._xrayPositionRtPanel) { window._xrayPositionRtPanel = function () { try { var rt = document.getElementById("de-routing-panel"); var re = document.getElementById("de-re-panel"); if (!rt) return; rt.style.top = ""; rt.style.bottom = ""; } catch (e) {} }; }
function _xrayPaintRoutingPanel(s) {
  // Topology-preview context (e.g. clab-paste): OSS facade present but NO live routing_table → the
  // forwarding route/arrow are synthetic, so suppress the FORWARD arrow (Standard via CSS below,
  // Simple via node._uArrow in _xrayRenderUnifiedLive). Live containerlab (routing_table present) and
  // RCL (no facade) keep the real arrow = zero regression.
  // Only actual paste/preview pages (bgp-paste/clab-paste/frr-paste/srl-paste/skin — detected via
  // _xrayOssIsPreviewPage) suppress the synthetic FORWARD arrow. FSM showcases (bgp-session/failover/
  // ccna-ospf) are OSS + no live routing_table too, but their route_resolution is a deliberate teaching

  var _topoPrev = (typeof window !== "undefined" && !!window.xrayCore) && !(s && s.routing_table && s.routing_table.length) && _xrayOssIsPreviewPage();
  if (typeof document !== "undefined" && document.body) document.body.classList.toggle("xray-topo-preview", _topoPrev);
  var el = document.getElementById("de-routing-panel");
  if (!el) {
    // No routing panel in this view (BGP DeepDive / closed): make sure the live-context classes
    // don't leak and suppress ping orbs elsewhere.
    document.body.classList.remove("xray-rt-live");
    document.body.classList.remove("xray-rt-noarrow");
    window._xrayFocusPresent = {};   /* nx_focus_route: DeepDive closed -> reopening selects the focus route again */
    return;
  }
  /* nx_panel_front_rt_re (2026-10-09): RT <-> RE - the panel you click comes to the front.
     Real clicks only (focus auto-select clicks rows programmatically); capture, because the row click stops propagation. */
  try {
    if (!document.getElementById("nx-front-css")) {
      var _nfS = document.createElement("style"); _nfS.id = "nx-front-css";
      _nfS.textContent = ".xray-deep-engine #de-routing-panel.nx-front,.xray-deep-engine #de-re-panel.nx-front{z-index:13!important}"
        + ".xray-deep-engine.xray-unified-mode #de-routing-panel.nx-front,.xray-deep-engine.xray-unified-mode #de-re-panel.nx-front{z-index:62!important}";
      document.head.appendChild(_nfS);
    }
    var _nfRe = document.getElementById("de-re-panel");
    var _nfWire = function (me, otherId) {
      if (!me || me._nxFrontWired) return;
      me._nxFrontWired = true;
      me.addEventListener("click", function (ev) {
        if (ev && ev.isTrusted === false) return;
        var o = document.getElementById(otherId);
        if (o) o.classList.remove("nx-front");
        me.classList.add("nx-front");
      }, true);
    };
    _nfWire(el, "de-re-panel");
    _nfWire(_nfRe, "de-routing-panel");
  } catch (_nfE) {}
  var rt = s && s.routing_table;
  if (!rt || !rt.length) {
    /* nx_noroutes_panels: live lab, routing table empty (e.g. every link shut) -> keep the panel visible */
    el.innerHTML = (typeof window !== "undefined" && window.xrayCore && s && Array.isArray(s.routing_table))
      ? '<div class="de-rt-hd">Routing table</div><div class="de-dim" style="padding:4px 0">No routes</div>' : "";
    /* nx_live_dest_clear (2026-10-05): a LIVE lab (routing_table present but empty, e.g. every link
       shut) has nothing selected -> no arrow. Pages without a routing table (static previews) keep the
       route_resolution arrow as before. */
    if (typeof window !== "undefined" && window.xrayCore && s && Array.isArray(s.routing_table)) document.body.classList.add("xray-rt-noarrow");
    else document.body.classList.remove("xray-rt-noarrow");
    document.body.classList.remove("xray-rt-live");
    window._xrayRtSel = null;
    window._xrayUnifiedSel = undefined;
    /* nx_panel_stagger_noroutes (2026-10-06): the "No routes" panel (hosts inet/sv, every link shut) is stepped too */
    if (el.innerHTML) { var _reLeft0 = (typeof _XRAY_DE !== "undefined" && _XRAY_DE.rePanelLeft != null) ? _XRAY_DE.rePanelLeft : 90; el.style.left = (_reLeft0 + 16) + "px"; el.style.right = "auto"; }
    return;
  }
  // routing_table live context (containerlab/collector): persistent class so the moving ping/packet
  // orbs are hidden (a specific destination can't be singled out here). RCL states (no routing_table)
  // never reach this = ping viz preserved = zero regression. Align the panel's left edge with the RE

  document.body.classList.add("xray-rt-live");
  // Panel placement: a static-only DeepDive (no OSPF/BGP) has an empty right zone -> move the
  // Routing table there (mirror .de-bgp-panel top-right) instead of stacking it under the Routing

  // (right zone is used by neighbor / best-path panels) = zero regression.
  var _reLeft = (typeof _XRAY_DE !== "undefined" && _XRAY_DE.rePanelLeft != null) ? _XRAY_DE.rePanelLeft : 90;
  /* oss-rt-static-leftbottom-20260925: the routing table sits bottom-left for every lab. The old static-only branch (no OSPF/BGP) moved it inline to the top-right zone, so q2/q4/q3 showed it bottom-right. Unified with the ospf/bgp branches by removing the inline override; the base .de-routing CSS is bottom-left too. */
  /* nx_panel_stagger (2026-10-06, q19): the Routing table sits 16px right of the Routing Engine so the two left edges
     do not line up (stepped = where one panel ends and the other begins stays visible when they overlap). */
  el.style.left = (_reLeft + 16) + "px"; el.style.right = "auto"; el.style.top = ""; el.style.bottom = "";
  function _esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"]/g, function(c) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;"
      }[c];
    });
  }
  // ② dedup = show installed (selected) routes only — the `>` entries in `show ip route`, so a
  // directly-connected prefix that also appears via a protocol collapses to its one installed row,
  // and the table matches the FORWARD arrow (which follows the installed out-iface). ECMP keeps its
  // multiple selected rows. Display-side filter only — s.routing_table is unchanged. Safety valve:
  // if no row carries `selected` (older/other captures), fall back to showing every row.
  var rtRows = rt.filter(function(r) { return r && r.selected; });
  if (!rtRows.length) rtRows = rt;
  /* nx_rt_candidates (2026-10-07, q11: anything `show ip route` lists is shown in the RT panel too): every RIB row, the
     not-selected ones dimmed under the selected row of the same prefix (prefixes kept in RIB order). */
  if (rtRows !== rt && typeof window !== "undefined" && window.xrayCore) {
    var _order = [], _by = {};
    rt.forEach(function (r) { if (!r) return; if (!_by[r.prefix]) { _by[r.prefix] = []; _order.push(r.prefix); } _by[r.prefix].push(r); });
    rtRows = [];
    _order.forEach(function (pf) {
      _by[pf].forEach(function (r) { if (r.selected) rtRows.push(r); });
      _by[pf].forEach(function (r) { if (!r.selected) rtRows.push(Object.assign({ _cand: true }, r)); });
    });
  }
  /* nx_live_dest_clear: the selected route is no longer in the table -> clear the selection */
  if (window._xrayRtSel && window._xrayRtSel.prefix && !rtRows.some(function(r) { return r && r.prefix === window._xrayRtSel.prefix; })) {
    window._xrayRtSel = null;
    if (window._xrayDecisionHide) { try { window._xrayDecisionHide(); } catch (e) {} }
  }
  var selPfx = window._xrayRtSel && window._xrayRtSel.prefix;
  var rowsHtml = rtRows.map(function(r) {
    var pfx = r.prefix || "";
    var out = r.out_iface || r.next_hop || "—";
    var proto = r.protocol || "";
    var on = selPfx && selPfx === pfx;
    if (r._cand) return '<tr class="de-rt-cand" style="opacity:.45;pointer-events:none" title="not selected (candidate)"><td class="de-rt-pfx">' + _esc(pfx) + '</td><td class="de-rt-out">→ ' + _esc(out) + '</td><td class="de-rt-proto">' + _esc(proto) + "</td></tr>";   /* nx_rt_candidates */
    return '<tr data-prefix="' + _esc(pfx) + '"' + (on ? ' class="de-rt-sel"' : "") + '><td class="de-rt-pfx">' + _esc(pfx) + '</td>' + (_xrayEcmpRtCells(r, _esc) || ('<td class="de-rt-out">→ ' + _esc(out) + '</td><td class="de-rt-proto">' + _esc(proto) + "</td>")) + "</tr>";   /* nx_ecmp */
  }).join("");
  /* nx_resolved_via (2026-11-12): a recursive next hop resolved through the management network (not the lab topology) - one line under the table; ordinary recursion (iBGP) stays quiet here, route_lookup still names it */
  var _rvHtml = rtRows.filter(function(r) { return r && !r._cand && r.resolved_via && r.resolved_via.via_mgmt; }).map(function(r) {
    var v = r.resolved_via, by = _esc(v.ip || '') + (v.iface ? ' on ' + _esc(v.iface) : '');
    return '<div class="de-rt-note' + (v.via_mgmt ? ' de-rt-note-warn' : '') + '">' + _esc(r.prefix || '') + ': next hop ' + _esc(r.next_hop || '?') + ' is recursive, resolved via ' + by +
      (v.via_mgmt ? ' — the management network, not the lab topology (inside the lab it is not reachable)' : '') + '</div>';
  }).join('');
  /* nx_rt_find (2026-11-12): with many routes, a filter box (prefix / interface / protocol; it also narrows the LSDB list) and the
     count per exit interface (click = filter on it). The typed text and the focus survive the re-render on every collect. */
  var _fOld = el.querySelector(".de-rt-find"), _fFocus = !!(_fOld && document.activeElement === _fOld);
  var _fNode = typeof xrayDeepTargetRouter === "function" ? String(xrayDeepTargetRouter() || "") : "";
  if (_fOld) window._xrayRtFind = _fOld.value;
  if (window._xrayRtFindNode !== _fNode) { window._xrayRtFind = ""; window._xrayRtFindNode = _fNode; }
  var _fTools = "";
  if (rtRows.length > 12) {
    var _byIf = {}; rtRows.forEach(function (r) { if (!r || r._cand) return; var k = r.out_iface || r.next_hop || "—"; _byIf[k] = (_byIf[k] || 0) + 1; });
    var _cnt = Object.keys(_byIf).sort(function (a, b) { return _byIf[b] - _byIf[a] || (a < b ? -1 : 1); }).map(function (k) {
      return '<span class="de-rt-cnt" style="cursor:pointer;white-space:nowrap" data-find="' + _escapeHtml(k.toLowerCase()) + '">' + _esc(k) + " " + _byIf[k] + "</span>";
    }).join(" ");
    _fTools = '<input class="de-rt-find" type="search" placeholder="filter: prefix, interface, protocol" aria-label="filter the routing table" ' +
      'style="width:100%;box-sizing:border-box;margin:0 0 4px 0;background:rgba(0,8,16,0.9);color:inherit;border:1px solid rgba(var(--xto-link-rgb,0,229,255),0.4);border-radius:3px;padding:2px 5px;font:inherit;font-size:11px">' +
      '<div class="de-rt-counts" style="font-size:10px;opacity:.75;margin:0 0 5px 0;line-height:1.6">' + rtRows.filter(function (r) { return r && !r._cand; }).length + " routes · " + _cnt + "</div>";
  }
  /* nx_rt_same_html (v1.5.1): a collect round with the same routes does not rebuild the board - the text selected in it,
     its scroll position and hover stay (it was rebuilt every round, every 3 s on a live lab). Rebuilt when the HTML differs
     or something else replaced the board's content (its first child is not the one written here). */
  var _rtHtml = '<div class="de-rt-hd">Routing table</div>' + _fTools + '<table class="de-rt-tbl"><tbody>' + rowsHtml + "</tbody></table>" + _rvHtml;
  var _rtSame = el._nxRtHtml === _rtHtml && !!el.firstChild && el.firstChild === el._nxRtFirst;
  if (!_rtSame) { el.innerHTML = _rtHtml; el._nxRtHtml = _rtHtml; el._nxRtFirst = el.firstChild; }
  var _fIn = el.querySelector(".de-rt-find");
  if (_fIn && _rtSame) {
    /* same board: the filter box keeps its text, focus and listeners */
  } else if (_fIn) {
    _fIn.value = window._xrayRtFind || "";
    _fIn.addEventListener("input", function () { window._xrayRtFind = _fIn.value; _xrayRtFindApply(); });
    _fIn.addEventListener("click", function (e) { e.stopPropagation(); });
    el.querySelectorAll(".de-rt-cnt").forEach(function (c) {
      c.addEventListener("click", function (e) { e.stopPropagation(); _fIn.value = c.getAttribute("data-find"); window._xrayRtFind = _fIn.value; _xrayRtFindApply(); });
    });
    if (_fFocus) { try { _fIn.focus(); _fIn.setSelectionRange(_fIn.value.length, _fIn.value.length); } catch (_e) {} }
  } else window._xrayRtFind = "";
  _xrayRtFindApply();
  if (window._xrayVrfBarSync) window._xrayVrfBarSync();   /* nx_vrf_view */
  if (window._xrayEcmpPaintBeams) setTimeout(window._xrayEcmpPaintBeams, 0);   /* nx_ecmp: beams of ECMP interfaces in their colours */
  // arrow visibility follows the current selection: shown only for a non-local selected out-iface.
  var selIf = window._xrayRtSel && window._xrayRtSel.iface;
  var suppress = !(selIf && selIf !== "lo" && !/^lo/i.test(selIf));
  document.body.classList.toggle("xray-rt-noarrow", suppress);
  /* nx_focus_route (2026-10-05): an example lab can declare the route its problem is about
     (window.XRAY_PROBLEM.focus = {node, prefix}, written by clab-xray-collect.js from problem.json).
     When the DeepDive shows that node and the route APPEARS in the Routing table (on opening, or when it
     comes back e.g. after a link is brought up again), select it once - exactly like clicking its row
     (arrow + Best-Path Decision). Not on every refresh (no flicker), and not while the user has another
     row selected that is still in the table (the user's choice wins). Labs without a focus: nothing. */
  try {
    var _fc = window.XRAY_PROBLEM && window.XRAY_PROBLEM.focus;
    /* nx_focus_all_routers (2026-10-08 q6): the focus prefix is picked on ANY router's DeepDive (focus.node only decides
       which node the page opens first). A router's own connected / local route to the prefix (the destination router itself,
       e.g. q6 r3 lo 3.3.3.3) is not picked. The "was it there before" flag is kept per node. */
    if (_fc && _fc.prefix) {
      var _tgt = typeof xrayDeepTargetRouter === "function" ? String(xrayDeepTargetRouter() || "").replace("topo-node-", "") : "";
      var _fp = window._xrayFocusPresent || (window._xrayFocusPresent = {});
      var _key = _tgt + "|" + _fc.prefix;
      if (_tgt) {
        var _now = rtRows.some(function(r) { return r && r.prefix === _fc.prefix && r.out_iface && !/^lo/i.test(r.out_iface) && !/^(connected|local)$/i.test(String(r.protocol || "")); });
        var _was = !!_fp[_key];
        _fp[_key] = _now;
        var _us = window._xrayRtSel && window._xrayRtSel.prefix;
        var _userOther = _us && _us !== _fc.prefix && rtRows.some(function(r) { return r && r.prefix === _us; });
        var _selNow = window._xrayRtSel && window._xrayRtSel.prefix;
        /* select when it appears, and keep trying on later refreshes while it is in the table but not yet
           selected (right after a link comes back the out-iface may not resolve yet); stop once selected,
           or when the user has another row / the Loser-Path open */
        if (_now && (!_was || _selNow !== _fc.prefix) && !_userOther && !window._xrayCf && !document.body.classList.contains("trace-active")) {
          /* the DeepDive may still be laying out (arrow direction not resolvable yet) -> retry the click
             until the route is really selected (max ~5 s) */
          (function _focusTry(n) {
            setTimeout(function() {
              var _sel = window._xrayRtSel && window._xrayRtSel.prefix;
              if (_sel === _fc.prefix || n > 10) return;
              var _uo = _sel && _sel !== _fc.prefix;   /* the user picked another row meanwhile: stop */
              if (_uo && n > 0) return;
              var _row = document.querySelector('#de-routing-panel tr[data-prefix="' + _fc.prefix + '"]');
              if (_row) { try { _row.click(); } catch (e) {} }
              _focusTry(n + 1);
            }, n ? 500 : 0);
          })(0);
        }
      }
    }
  } catch (_eF) {}
  if (el._xrayRtWired) return;
  el._xrayRtWired = true;
  // capture phase so the engine's stopPropagation on the deep-engine doesn't swallow the row click.
  el.addEventListener("click", function(ev) {
    var tr = ev.target && ev.target.closest ? ev.target.closest("tr[data-prefix]") : null;
    if (!tr || !el.contains(tr)) return;
    ev.stopPropagation();
    var pfx = tr.getAttribute("data-prefix");
    if (window._xrayCf && window.xrayCfClear) window.xrayCfClear();   /* purple-arrow selections end the Loser-Path */
    if (window._xrayDecisionFollow) window._xrayDecisionFollow(pfx);
    var ls = window._lastXrayState;
    var lrt = (ls && ls.routing_table) || rt;
    // Prefer the installed (selected) row for this prefix so the arrow follows the same route the
    // deduped table shows; fall back to the first match if none is marked selected.
    var row = null;
    for (var k = 0; k < lrt.length; k++) {
      if ((lrt[k].prefix || "") === pfx) {
        if (lrt[k].selected) { row = lrt[k]; break; }
        if (!row) row = lrt[k];
      }
    }
    var oif = row && row.out_iface;
    // Gate selection + arrow on whether the out-iface maps to a DeepDive apex (left/right).
    // Non-apex out-ifaces — mgmt eth0, lo, any non-topology iface — make xraySetForwardIface
    // return null; treat them as inert: no arrow, no selection, and DO NOT fall back to the
    // previous/route_resolution direction (that fall-back was the eth0 stale-arrow bug).
    
    window._xrayRtSel = { prefix: pfx, iface: oif };
    var dir = (typeof window.xraySetForwardIface === "function") ? window.xraySetForwardIface(oif) : null;
    if (dir) {
      window._xrayRtSel = { prefix: pfx, iface: oif };
      document.body.classList.remove("xray-rt-noarrow");
      if (window._xrayEcmpArrows) { try { window._xrayEcmpArrows(); } catch (e) {} }   /* nx_ecmp_rtclick: drawn inside xraySetForwardIface while the single arrow was still hidden -> again now */
    } else {
      window._xrayRtSel = null;
      document.body.classList.add("xray-rt-noarrow");
      if (window._xrayEcmpArrows) { try { window._xrayEcmpArrows(); } catch (e) {} }   /* nx_ecmp_rtclick (2): no ECMP row selected -> the old ECMP arrows go now */
    }
    // Simple (unified radial) parity: the dual-apex xraySetForwardIface gate above only fires for
    // 2-peer hubs, but any radial layout can point its arrow straight from the clicked row's
    // out-iface. Drive _xrayUnifiedSel + re-render so the radial FORWARD arrow follows the row.
    // A real (non-lo) iface points the arrow; lo/mgmt clears it (arrow hidden, Standard parity).
    if (document.body.classList.contains("xray-unified-active")) {
      var _uReal = !!(oif && oif !== "lo" && !/^lo/i.test(oif));
      window._xrayRtSel = _uReal ? { prefix: pfx, iface: oif } : null;
      window._xrayUnifiedSel = { iface: _uReal ? oif : null };
      document.body.classList.toggle("xray-rt-noarrow", !_uReal);
      if (typeof _xrayRenderUnifiedLive === "function") {
        try { _xrayRenderUnifiedLive(window._lastXrayState); } catch (e) {}
      }
    }
    var selPfx2 = window._xrayRtSel && window._xrayRtSel.prefix;
    var rows2 = el.querySelectorAll("tr[data-prefix]");
    for (var j = 0; j < rows2.length; j++) {
      rows2[j].classList.toggle("de-rt-sel", rows2[j].getAttribute("data-prefix") === selPfx2);
    }
  }, true);
}

function xraySetDeepDive(selector, lines) {
  var el = document.querySelector(selector);
  if (!el) return;
  /* rcl_re_panel_bullet_render (2026-10-08): RE panel rows lead with the same bullet as the folded builders (U+30FB), never ">".
     Replaced at render time only, so builder-side filters that key on "> " (e.g. ^> (Neighbor|LSDB)) still work. */
  var _reBullet = selector === "#de-re-panel";
  /* nx_hint_window (v1.9.3): the reading and the hints ("What's wrong", the change since the remembered state, the
     Hello-without-neighbour reading) go to a movable window; the Routing Engine panel keeps the device state only. */
  if (_reBullet && typeof _xrayHintWinSplit === "function") lines = _xrayHintWinSplit(el, lines);
  el.innerHTML = lines.map(function(l) {
    var tag = "<div";
    if (l.style) tag += ' style="' + l.style + '"';
    if (l.cls) tag += ' class="' + l.cls + '"';
    if (l.attr) tag += " " + l.attr;   /* nx_re_wrong_first: data-ospfif="<n>" on the rows of one interface block (built in this file, numbers only) */
    tag += ">" + (_reBullet && typeof l.text === "string" ? l.text.replace(/^&gt; /, "\u30fb ").replace(/^> /, "\u30fb ") : l.text) + "</div>";
    return tag;
  }).join("");
}

/* nx_hint_window (v1.9.3): "What's wrong", the change since the remembered state and the readings (re-wrong* /
   re-diff* / re-read rows) are shown in a movable window inside the DeepDive; the Routing Engine panel keeps the
   device state as "name  value" rows. The "Hints" button next to Close shows / hides the window (on at first).
   On / off, fold and the moved position are kept only while the page is open (window._xrayHintWin, never saved).
   No hint rows (e.g. a page without the analysis) = no window, no button, the panel exactly as before. */
var _XRAY_HINT_CLS = /^re-(wrong|diff|read)/;
function _xrayHintWinState() {
  if (!window._xrayHintWin) window._xrayHintWin = { on: true, fold: false, x: null, y: null };
  return window._xrayHintWin;
}
function _xrayHintWinCss() {
  if (document.getElementById("nx-hint-win-css")) return;
  var st = document.createElement("style");
  st.id = "nx-hint-win-css";
  st.textContent =
    "#nx-hint-win{position:absolute;z-index:62;width:max-content;max-width:min(560px,calc(100% - 24px));background:rgba(8,18,26,.96);border:1px solid #e0a84d;border-radius:8px;box-shadow:0 6px 24px rgba(0,0,0,.6);font-size:12px;line-height:1.7;pointer-events:auto}" +
    ".nx-hw-hd{display:flex;align-items:center;gap:8px;padding:4px 8px;background:rgba(224,168,77,.16);border-bottom:1px solid rgba(224,168,77,.5);cursor:move;font:700 12px sans-serif;color:#e0a84d;border-radius:8px 8px 0 0;user-select:none;touch-action:none}" +
    ".nx-hw-how{font:400 11px sans-serif;color:#a8936a}#nx-hint-win.nx-hw-phone .nx-hw-how{display:none}" +
    ".nx-hw-sp{flex:1}.nx-hw-b{background:none;border:1px solid rgba(224,168,77,.6);border-radius:4px;padding:0 6px;font:400 11px sans-serif;color:#e0c48d;cursor:pointer}" +
    ".nx-hw-bd{padding:6px 10px}.nx-hw-bd>div{white-space:normal;overflow-wrap:anywhere}#nx-hint-win.nx-hw-fold .nx-hw-bd{display:none}" +
    "#nx-hint-win.nx-hw-dock{position:relative;left:auto;top:auto;max-width:none;box-shadow:none;margin:8px 0;z-index:auto}" +
    "body:not(.is-xray-deep) #nx-hint-win.nx-hw-dock{display:none!important}" +
    "#nx-hint-win.nx-hw-phone{position:fixed;left:8px!important;right:8px;top:auto!important;bottom:8px;max-width:none;width:auto;z-index:1000}" +
    "#nx-hint-win.nx-hw-phone .nx-hw-bd{max-height:30vh;overflow:auto}#nx-hint-win.nx-hw-phone .nx-hw-bd>div{white-space:normal}" +
    "#nx-hint-tg{position:absolute;z-index:63;border:1px solid #e0a84d;color:#e0a84d;background:rgba(224,168,77,.12);border-radius:6px;padding:2px 10px;font:700 12px sans-serif;cursor:pointer;pointer-events:auto}" +
    "#nx-hint-tg.nx-off{color:#8aa;border-color:#556;background:transparent}" +
    "#de-re-panel .re-k{display:inline-block;min-width:8.5em;padding-right:.8em;color:#8fb3c4}#de-re-panel .re-state-h{font:10px sans-serif;letter-spacing:.06em;color:#8aa;margin:2px 0}" +
    ".de-skin-open{z-index:70!important}";
  document.head.appendChild(st);
}
/* a "・ Name: value" state row -> name / value columns (rows that carry markup at the start, a class or attributes stay as they are) */
function _xrayHintKv(l) {
  if (!l || l.cls || l.attr || typeof l.text !== "string") return l;
  var m = /^(?:&gt; |> |・ )?([A-Za-z][^:<]{0,28}):\s(.+)$/.exec(l.text);
  if (!m) return l;
  return { cls: "re-kv", style: l.style, text: '<span class="re-k">' + m[1] + "</span>" + m[2] };
}
function _xrayHintWinSplit(panel, lines) {
  if (typeof document === "undefined" || !Array.isArray(lines) || !panel.parentElement) return lines;
  var hint = [], rest = [];
  lines.forEach(function (l) { (l && l.cls && _XRAY_HINT_CLS.test(String(l.cls)) ? hint : rest).push(l); });
  var ja = _xrayOspfIfJa();
  _xrayHintWinRender(panel, hint, ja);
  if (!hint.length) return lines;
  var out = [];
  rest.forEach(function (l, i) {
    out.push(_xrayHintKv(l));
    if (i === 0 && l && l.cls === "de-title") out.push({ cls: "re-state-h", text: ja ? "機器の状態 (show の値)" : "Device state (show values)" });
  });
  return out;
}
/* nx_hintwin_dock (v1.9.3): on a wide page the window sits under the DeepDive, outside its frame, as wide as it - nothing of the
   drawing is covered however many rows it has. It goes after the nearest box around the DeepDive that clips (a box of fixed
   height), else right after the DeepDive. Phones keep the window fixed to the bottom (Standard and Simple alike). */
function _xrayHintWinDockAt(host) {
  if (window.innerWidth < 600) return null;
  var e = host;
  for (var i = 0; i < 4; i++) {
    var p = e.parentElement; if (!p || p === document.body) break;
    var cs = getComputedStyle(p); if (cs.overflow !== "visible" || cs.overflowY !== "visible") return p;
    e = p;
  }
  return host;
}
/* put the window under the DeepDive (false = it stays inside: phone, unified view, or the reader dragged it onto the drawing) */
function _xrayHintWinDockPut(w, host) {
  var S = _xrayHintWinState(), dockAt = S.free ? null : _xrayHintWinDockAt(host);
  w._nxHost = host;
  if (dockAt) { if (w.parentElement !== dockAt.parentNode || w.previousElementSibling !== dockAt) dockAt.parentNode.insertBefore(w, dockAt.nextSibling); }
  else if (w.parentElement !== host) host.appendChild(w);
  w.classList.toggle("nx-hw-dock", !!dockAt);
  if (dockAt) {   /* line up with the DeepDive frame */
    var hr = host.getBoundingClientRect(), pe = w.parentElement, pr = pe.getBoundingClientRect(), pcs = getComputedStyle(pe);
    var ml = Math.round(hr.left - pr.left - (parseFloat(pcs.paddingLeft) || 0) - (parseFloat(pcs.borderLeftWidth) || 0));
    if (w.style.marginLeft !== ml + "px") w.style.marginLeft = ml + "px";
    if (w.style.width !== Math.round(hr.width) + "px") w.style.width = Math.round(hr.width) + "px";
    w.style.left = ""; w.style.top = "";
  } else { w.style.marginLeft = ""; w.style.width = ""; }
  var hd = w.querySelector(".nx-hw-hd"), ja = _xrayOspfIfJa();
  var how = dockAt ? (ja ? "ドラッグで図の上へ動かせます" : "Drag to move it onto the drawing") : (S.free ? (ja ? "ダブルクリックで図の下に戻す" : "Double-click to put it back under the drawing") : "");
  if (hd && !w.classList.contains("nx-hw-phone")) hd.title = how;
  var hw = w.querySelector(".nx-hw-how"); if (hw && hw.textContent !== how) hw.textContent = how;   /* nx_hintwin_how: said on the bar too, not only in the tip */
  return !!dockAt;
}
function _xrayHintWinRender(panel, hint, ja) {
  var host = panel.parentElement, S = _xrayHintWinState();
  var w = document.getElementById("nx-hint-win"), tg = document.getElementById("nx-hint-tg");
  if (!hint.length) { if (w) w.remove(); if (tg) tg.remove(); return; }
  _xrayHintWinCss();
  if (!w) {
    w = document.createElement("div");
    w.id = "nx-hint-win";
    w.innerHTML = '<div class="nx-hw-hd"><span class="nx-hw-t"></span><span class="nx-hw-how"></span><span class="nx-hw-sp"></span><button type="button" class="nx-hw-b" data-act="fold"></button><button type="button" class="nx-hw-b" data-act="off"></button></div><div class="nx-hw-bd"></div>';
    _xrayHintWinWire(w);
  }
  var dockAt = _xrayHintWinDockPut(w, host);   /* nx_hintwin_dock */
  try { w.style.fontFamily = getComputedStyle(panel).fontFamily; } catch (_e) {}   /* same letters as the Routing Engine panel */
  w.querySelector(".nx-hw-t").textContent = ja ? "💡 ヒント (network-xray の見立て)" : "💡 Hints (what network-xray reads)";
  w.querySelector('[data-act="fold"]').textContent = S.fold ? (ja ? "▸ ひらく" : "▸ open") : (ja ? "— たたむ" : "— fold");
  w.querySelector('[data-act="off"]').textContent = ja ? "✕ 消す" : "✕ hide";
  w.querySelector(".nx-hw-bd").innerHTML = hint.map(function (l) {
    var bul = String.fromCharCode(0x30fb) + " ";   /* the same bullet as the Routing Engine panel rows */
    var t = typeof l.text === "string" ? l.text.replace(/^&gt; /, bul).replace(/^> /, bul) : l.text;
    return "<div" + (l.style ? ' style="' + l.style + '"' : "") + (l.cls ? ' class="' + l.cls + '"' : "") + (l.attr ? " " + l.attr : "") + ">" + t + "</div>";
  }).join("");
  w.classList.toggle("nx-hw-fold", !!S.fold);
  w.classList.toggle("nx-hw-phone", window.innerWidth < 600);
  w.style.display = S.on ? "" : "none";
  if (dockAt) { /* nx_hintwin_dock: in the page flow */ }
  else if (S.x == null) {   /* nx_hintwin_place_below (v1.9.3): first place = just under the Routing Engine panel (the empty lower left), so the
       cylinder and the panels on the right (BGP table, LSDB) stay seen. Where it would cover the Routing table or leave the DeepDive,
       it is folded (title only) unless the reader chose to fold / open (_xrayHintWinPlace) */
    _xrayHintWinPlace();
    /* the panel's height settles after this render (its rows, the caps): place again then, and decide the first fold there */
    if (!w._nxPlaceT) { w._nxPlaceT = setTimeout(function () { w._nxPlaceT = 0; _xrayHintWinPlace(); }, 400); }
  } else { w.style.left = S.x + "px"; w.style.top = S.y + "px"; }
  /* the on / off button sits just left of Close */
  var cl = host.querySelector(".xray-focus-close") || document.querySelector(".xray-focus-close");
  if (!tg) {
    tg = document.createElement("button");
    tg.type = "button";
    tg.id = "nx-hint-tg";
    tg.addEventListener("click", function (ev) { ev.stopPropagation(); var st = _xrayHintWinState(); st.on = !st.on; _xrayHintWinApply(); });
  }
  tg.textContent = ja ? "💡 ヒント" : "💡 Hints";
  tg.classList.toggle("nx-off", !S.on);
  tg.setAttribute("aria-pressed", S.on ? "true" : "false");
  var tgHost = (cl && cl.offsetParent) || host;
  if (tg.parentElement !== tgHost) tgHost.appendChild(tg);
  _xrayHintTgPlace();
  if (!window._nxHintResizeWired) {   /* nx_hintwin_resize (v1.9.3): the page width changed (window resized, phone turned) - the window's
     width / place and the button follow at once, not at the next state */
    window._nxHintResizeWired = true;
    var _rt = 0;
    window.addEventListener("resize", function () {
      clearTimeout(_rt);
      _rt = setTimeout(function () {
        var w2 = document.getElementById("nx-hint-win"); if (!w2 || !w2._nxHost || !w2._nxHost.isConnected) return;
        w2.classList.toggle("nx-hw-phone", window.innerWidth < 600);
        var docked = _xrayHintWinDockPut(w2, w2._nxHost), S2 = _xrayHintWinState();
        if (!docked && !w2.classList.contains("nx-hw-phone")) { if (S2.x == null) _xrayHintWinPlace(); else { var h2 = w2._nxHost; S2.x = Math.min(S2.x, Math.max(0, h2.clientWidth - w2.offsetWidth)); S2.y = Math.min(S2.y, Math.max(0, h2.clientHeight - w2.offsetHeight)); w2.style.left = S2.x + "px"; w2.style.top = S2.y + "px"; } }
        _xrayHintTgPlace();
      }, 120);
    });
  }
}
/* the on / off button sits just left of Close */
function _xrayHintTgPlace() {
  var tg = document.getElementById("nx-hint-tg"); if (!tg) return;
  var cl = (tg.parentElement && tg.parentElement.querySelector(".xray-focus-close")) || document.querySelector(".xray-focus-close");
  if (cl && cl.offsetParent === tg.offsetParent) { tg.style.right = ""; tg.style.left = "0px";   /* measure its own width where it is not squeezed */
    tg.style.top = (cl.offsetTop + Math.max(0, (cl.offsetHeight - tg.offsetHeight) / 2)) + "px"; tg.style.left = Math.max(4, cl.offsetLeft - tg.offsetWidth - 10) + "px"; }
  else { tg.style.left = ""; tg.style.top = "8px"; tg.style.right = "8px"; }
}
function _xrayHintWinApply() {
  var S = _xrayHintWinState(), w = document.getElementById("nx-hint-win"), tg = document.getElementById("nx-hint-tg");
  if (w) { w.style.display = S.on ? "" : "none"; w.classList.toggle("nx-hw-fold", !!S.fold); }
  if (tg) { tg.classList.toggle("nx-off", !S.on); tg.setAttribute("aria-pressed", S.on ? "true" : "false"); }
  var ja = _xrayOspfIfJa(), fb = w && w.querySelector('[data-act="fold"]');
  if (fb) fb.textContent = S.fold ? (ja ? "▸ ひらく" : "▸ open") : (ja ? "— たたむ" : "— fold");
}
/* nx_hintwin_place_below: until the reader moves it, the window sits 10px under the Routing Engine panel (called on every render,
   after the panel's height settles, and after the panel caps run) */
function _xrayHintWinPlace() {
  var w = document.getElementById("nx-hint-win"), panel = document.getElementById("de-re-panel"), S = _xrayHintWinState();
  if (!w || !panel || S.x != null || w.classList.contains("nx-hw-phone") || w.classList.contains("nx-hw-dock") || !w.offsetParent || w.offsetParent !== panel.offsetParent) return;   /* hidden (off) or elsewhere: nothing to place */
  var host = w.offsetParent, hr = host.getBoundingClientRect(), pr = panel.getBoundingClientRect();
  var top = pr.bottom - hr.top + 10, left = pr.left - hr.left, ww = w.offsetWidth, wh = w.offsetHeight;
  /* step past a link that comes in on the left (its line and label sit right under a capped panel) */
  Array.prototype.forEach.call(host.querySelectorAll(".de-beam,.de-tunnel,.de-sl-label"), function (e) {
    var r = e.getBoundingClientRect(); if (!r.width || !r.height || getComputedStyle(e).display === "none") return;
    var t = r.top - hr.top, b = r.bottom - hr.top, l = r.left - hr.left, rr = r.right - hr.left;
    if (rr > left && l < left + ww && t < top + 40 && b > top - 4) top = Math.max(top, b + 8);
  });
  if (w.style.left !== left + "px") w.style.left = left + "px";
  if (w.style.top !== top + "px") w.style.top = top + "px";
  /* where it would cover the Routing table or leave the DeepDive, it is folded (title only) - unless the reader chose */
  if (!S.userFold && !S.fold) {
    var rt = document.getElementById("de-routing-panel"), wb = top + wh;
    var t2 = rt && rt.offsetHeight > 0 && getComputedStyle(rt).display !== "none" ? rt.getBoundingClientRect() : null;
    var overRt = !!(t2 && t2.left - hr.left < left + ww && left < t2.right - hr.left && top < t2.bottom - hr.top && t2.top - hr.top < wb);
    if (overRt || wb > host.clientHeight - 8) { S.fold = true; _xrayHintWinApply(); }
  }
}
/* the window's own words after the page language changed (the rows come again with the next state) */
function _xrayHintWinRelabel() {
  var ja = _xrayOspfIfJa(), w = document.getElementById("nx-hint-win"), tg = document.getElementById("nx-hint-tg");
  if (w) {
    w.querySelector(".nx-hw-t").textContent = ja ? "💡 ヒント (network-xray の見立て)" : "💡 Hints (what network-xray reads)";
    w.querySelector('[data-act="off"]').textContent = ja ? "✕ 消す" : "✕ hide";
  }
  if (tg) tg.textContent = ja ? "💡 ヒント" : "💡 Hints";
  if (w && w._nxHost) _xrayHintWinDockPut(w, w._nxHost);   /* nx_hintwin_how: the bar's words in the new language */
  _xrayHintWinApply();
}
function _xrayHintWinWire(w) {
  w.addEventListener("click", function (ev) {
    var b = ev.target && ev.target.closest && ev.target.closest(".nx-hw-b");
    if (!b) return;
    ev.stopPropagation();
    var S = _xrayHintWinState();
    if (b.getAttribute("data-act") === "fold") { S.fold = !S.fold; S.userFold = true; } else S.on = false;
    _xrayHintWinApply();
  });
  /* drag by the title bar (not on its buttons); kept inside the DeepDive */
  var hd = w.querySelector(".nx-hw-hd"), drag = null;
  hd.addEventListener("pointerdown", function (ev) {
    if (ev.target.closest(".nx-hw-b") || w.classList.contains("nx-hw-phone")) return;
    if (w.classList.contains("nx-hw-dock") && w._nxHost) {   /* nx_hintwin_dock: dragging it lifts it onto the drawing (inside the DeepDive) */
      var host = w._nxHost, S0 = _xrayHintWinState(), hr = host.getBoundingClientRect();
      S0.free = true; host.appendChild(w); w.classList.remove("nx-hw-dock"); w.style.marginLeft = ""; w.style.width = "";
      var x0 = Math.min(Math.max(0, host.clientWidth - w.offsetWidth), Math.max(0, ev.clientX - hr.left - 60));
      var y0 = Math.min(Math.max(0, host.clientHeight - w.offsetHeight), Math.max(0, ev.clientY - hr.top - 12));
      w.style.left = x0 + "px"; w.style.top = y0 + "px"; S0.x = x0; S0.y = y0;
      hd.title = _xrayOspfIfJa() ? "ダブルクリックで図の下に戻す" : "Double-click to put it back under the drawing";
      var hw0 = w.querySelector(".nx-hw-how"); if (hw0) hw0.textContent = hd.title;
    }
    drag = { id: ev.pointerId, dx: ev.clientX - w.offsetLeft, dy: ev.clientY - w.offsetTop };
    try { hd.setPointerCapture(ev.pointerId); } catch (_e) {}
    ev.preventDefault();
  });
  hd.addEventListener("pointermove", function (ev) {
    if (!drag || ev.pointerId !== drag.id) return;
    var host = w.parentElement, mx = Math.max(0, host.clientWidth - w.offsetWidth), my = Math.max(0, host.clientHeight - w.offsetHeight);
    var x = Math.min(mx, Math.max(0, ev.clientX - drag.dx)), y = Math.min(my, Math.max(0, ev.clientY - drag.dy));
    w.style.left = x + "px"; w.style.top = y + "px";
  });
  var end = function (ev) {
    if (!drag || ev.pointerId !== drag.id) return;
    drag = null;
    var S = _xrayHintWinState(); S.x = w.offsetLeft; S.y = w.offsetTop;
  };
  hd.addEventListener("pointerup", end);
  hd.addEventListener("pointercancel", end);
  hd.addEventListener("dblclick", function (ev) {   /* nx_hintwin_dock: back under the drawing */
    var S = _xrayHintWinState(); if (!S.free || ev.target.closest(".nx-hw-b") || !w._nxHost) return;
    S.free = false; S.x = null; S.y = null; _xrayHintWinDockPut(w, w._nxHost);
  });
}

function _xrayApplyDualLinkApexTrace(s) {
  var config = window._scenarioConfig || {};
  var xr = config.xray || {};
  var pattern = xr.pattern || "";
  if (pattern !== "ospf_triangle") return false;
  var pairs = xr.ospf_pairs || [];
  if (!pairs.length) {
    if (xr.trace_pattern === "dual_static_rid") {
      var _leftLk = {
        up: !!s.has_full,
        nbrState: s.neighbor_state || "",
        fallback: false,
        ifName: ""
      };
      if (typeof _xrayApplyDualLinkTunnels === "function") {
        _xrayApplyDualLinkTunnels(_leftLk, {
          up: false,
          nbrState: ""
        });
      }
      if (typeof _xrayApplyDualLinkBeam === "function") {
        _xrayApplyDualLinkBeam(document.querySelector(".de-beam.in"), _leftLk, s.interfaces || {});
      }
    }
    return false;
  }
  var nodes = config.nodes || [];
  var targetN = nodes.find(function(n) {
    return n.target;
  }) || nodes[0];
  if (!targetN) return false;
  var others = nodes.filter(function(n) {
    return n !== targetN;
  });
  if (others.length < 2) return false;
  var triNodes = {
    target: targetN.id,
    left: others[0].id,
    right: others[1].id
  };
  document.body.setAttribute("data-topo-triangle", "");
  var isOspfPeer = function(id) {
    return pairs.indexOf([ targetN.id, id ].sort().join("_")) >= 0;
  };
  var full = !!s.has_full;
  var hasStatic = !!(s.has_static || s.has_floating_static);
  var _nonLo = Object.keys(s.interfaces || {}).filter(function(k) {
    return k && k.indexOf("lo") !== 0;
  });
  var _rr = s.route_resolution || {};
  var _ospfId = isOspfPeer(triNodes.right) ? triNodes.right : triNodes.left;
  var _staticId = _ospfId === triNodes.right ? triNodes.left : triNodes.right;
  if (!s[_ospfId + "_iface"]) {
    s[_ospfId + "_iface"] = Object.keys(s.iface_hellos || {})[0] || (_rr.protocol === "ospf" && _rr.out_iface || "") || _nonLo.filter(function(k) {
      return k !== s[_staticId + "_iface"];
    })[0] || _nonLo[0] || "";
  }
  if (!s[_staticId + "_iface"]) {
    s[_staticId + "_iface"] = _nonLo.filter(function(k) {
      return k !== s[_ospfId + "_iface"];
    })[0] || "";
  }
  var _ospfIf = s[_ospfId + "_iface"];
  if (s.ospf_active_on_interface && _ospfIf) {
    if (!s.iface_hellos) s.iface_hellos = {};
    if (!s.iface_hellos[_ospfIf]) s.iface_hellos[_ospfIf] = s.r1_hello || 10;
    if (!s.interfaces) s.interfaces = {};
    if (!s.interfaces[_ospfIf]) s.interfaces[_ospfIf] = {
      up: true
    };
  }
  var _q9Dual = xr.trace_pattern === "dual_static_rid";
  var _staticIf = s[_staticId + "_iface"];
  if (_q9Dual && s._failover && _staticIf) {
    if (!s.interfaces) s.interfaces = {};
    if (!s.interfaces[_staticIf]) s.interfaces[_staticIf] = {};
    s.interfaces[_staticIf].up = false;
  }
  if (_q9Dual && _rr && _rr.resolved) {
    var _mainUp = _staticIf && !(s.interfaces && s.interfaces[_staticIf] && s.interfaces[_staticIf].up === false);
    _rr.out_iface = _mainUp ? _staticIf : full ? _ospfIf : _staticIf;
    s.route_resolution = _rr;
  }
  var mk = function(id) {
    var ospf = isOspfPeer(id);
    return {
      up: ospf && full,
      fallback: !ospf && hasStatic,
      ifName: s[id + "_iface"] || ""
    };
  };
  var leftLink = mk(triNodes.left);
  var rightLink = mk(triNodes.right);
  if (_q9Dual && s._failover) {
    rightLink.up = false;
    rightLink.fallback = false;
  }
  _xrayApplyDualLinkLabels(s, triNodes);
  _xrayApplyDualLinkBeams(s, leftLink, rightLink);
  _xrayApplyDualLinkEnergies(s, leftLink, rightLink);
  _xrayApplyDualLinkTunnels(leftLink, rightLink);
  _xrayApplyDualLinkDirection(s, triNodes);
  _xrayApplyDualLinkHello(s, leftLink.ifName, rightLink.ifName, triNodes.left, triNodes.right);
  var _if = s.interfaces || {};
  document.body.classList.toggle("is-input-down", !!(leftLink.ifName && _if[leftLink.ifName] && !_if[leftLink.ifName].up));
  document.body.classList.toggle("is-output-down", !!(rightLink.ifName && _if[rightLink.ifName] && !_if[rightLink.ifName].up));
  return true;
}

function xrayUpdateDeepDiveIO(s) {
  var _dualApex = _xrayApplyDualLinkApexTrace(s);
  if (!_dualApex) {
    var ifaces = s.interfaces || {};
    var ifKeys = Object.keys(ifaces);
    var rr = s.route_resolution || {};
    var lanIf = s.lan_iface || ifKeys[ifKeys.length - 1] || "?";
    var wanIf = s.wan_iface || rr.out_iface || ifKeys[0] || "?";
    var inLabel = document.querySelector(".de-label.in");
    if (inLabel) inLabel.textContent = "Input: " + lanIf;
    var outLabel = document.querySelector(".de-label.out");
    if (outLabel) outLabel.textContent = "Output: " + wanIf;
    var singleIf = lanIf === wanIf;
    if (typeof xrayCurrentPingMode === "function" && xrayCurrentPingMode() === "cylinder-to-left") {
      var _lsC = _xrayLinkSides(s);  /* nx_link_state_only */
      if (_lsC.outDown || _lsC.inDown) {
        document.body.classList.add("is-input-down");
      } else {
        document.body.classList.remove("is-input-down");
      }
      document.body.classList.remove("is-output-down");
    } else {
      var _lsO = _xrayLinkSides(s);  /* nx_link_state_only */
      var outputUp = !_lsO.outDown;
      if (outputUp) {
        document.body.classList.remove("is-output-down");
      } else {
        document.body.classList.add("is-output-down");
      }
      var inputUp = !_lsO.inDown;  /* nx_link_state_only */
      if (inputUp) {
        document.body.classList.remove("is-input-down");
      } else {
        document.body.classList.add("is-input-down");
      }
    }
  }
  var pingMode = xrayCurrentPingMode();
  _xrayApplyPingModeClasses(document.body.classList, pingMode);
  if (_dualApex && window._xrayFwdDirection === "left") {
    document.body.classList.add("ping-left");
  }
  if (document.body.classList.contains("trace-active") && (window._scenarioConfig && window._scenarioConfig.xray || {}).protocol === "bgp") {
    var _xrCfg = window._scenarioConfig || {};
    var _hasFix = Array.isArray((_xrCfg.xray || {}).bgp_routes) && _xrCfg.xray.bgp_routes.length > 0;
    var _hasPerStep = Array.isArray(window.TRACE_STEPS) && window.TRACE_STEPS.some(function(st) {
      return st && st.bgpRoutes !== undefined;
    });
    if ((_hasFix || _hasPerStep) && typeof xrayEnsureBgpTableBox === "function") xrayEnsureBgpTableBox(_xrCfg);
    window._lastXrayState = s;
    if (typeof window._xrayOspfIfPopRefresh === "function") window._xrayOspfIfPopRefresh(s);   /* nx_ospf_iface_panel (B) */
    if (typeof xrayRenderBgpTableReplay === "function") xrayRenderBgpTableReplay();
  }
  try {
    if (typeof _xrayDeAngleView === "function") _xrayDeAngleView(s);
  } catch (_e) {}
}

function xrayStaticLogicLines(s, opts) {
  var rr = s.route_resolution || {};
  var ifaces = s.interfaces || {};
  var target = rr.target || opts && opts.target || "8.8.8.8";
  var lines = [];
  Object.keys(ifaces).forEach(function(name) {
    var info = ifaces[name];
    lines.push({
      text: _escapeHtml(name) + ": " + (info.up ? "UP" : "DOWN") + (info.ip ? " (" + _escapeHtml(info.ip.split("/")[0]) + ")" : ""),
      cls: info.up ? "hl" : "warn"
    });
  });
  if (s.dr_rid || s.bdr_rid) {
    lines.push({
      text: "───────────",
      cls: "dim"
    });
    if (s.dr_rid) lines.push({
      text: '> DR: <span class="de-hl">' + _escapeHtml(s.dr_rid) + "</span>"
    });
    if (s.bdr_rid) lines.push({
      text: '> BDR: <span class="de-hl">' + _escapeHtml(s.bdr_rid) + "</span>"
    });
    if (s.full_count !== undefined) lines.push({
      text: '> Full neighbors: <span class="de-hl">' + _escapeHtml(s.full_count) + "</span>"
    });
  }
  return lines;
}

/* nx_ospf_running_wording (2026-10-08): the OSPF heading says only whether OSPF runs on an interface.
   "Active" is a BGP word, so it is not used. No `router ospf` -> no OSPF line / router ospf but 0 OSPF interfaces -> "no interfaces"
   (orange) / 1+ -> "Running" (green). OSPF interface = not lo, up, listed by `show ip ospf interface` (passive counts).
   Neighbor states use the OSPF words (Down / Init / 2-Way / ExStart / Exchange / Loading / Full) on the Neighbor line. */
function _xrayOspfNbrSeen(s) {
  if (_xrayOspfSpecific(s) || s.ospf_neighbor_state !== undefined) {   /* OSPF-own fields first (coexist has_full may be BGP) */
    if (Array.isArray(s.ospf_neighbors) && s.ospf_neighbors.length) return true;
    if (s.ospf_neighbor_full) return true;
    return !!(s.ospf_neighbor_state && s.ospf_neighbor_state !== "None" && s.ospf_neighbor_state !== "Down");
  }
  if (s.has_full) return true;
  return !!(s.neighbor_state && s.neighbor_state !== "None" && s.neighbor_state !== "Down");
}
/* "run" / "noif" / "none". legacyAssume: keep the old "flags missing -> running" reading (clab-paste preview states). */
function _xrayOspfHeadKind(s, legacyAssume) {
  if (!s) return "none";
  if (typeof s.ospf_if_count === "number") { if (s.ospf_if_count > 0) return "run"; }
  else if (s.ospf_active_on_interface || (s.iface_hellos && typeof s.iface_hellos === "object" && Object.keys(s.iface_hellos).length)) return "run";
  if (_xrayOspfNbrSeen(s)) return "run";
  if (legacyAssume && s.ospf_active_on_interface === undefined && s.ospf_configured === undefined) return "run";
  return s.ospf_configured ? "noif" : "none";
}
function _xrayOspfHeadWord(s, legacyAssume) { var k = _xrayOspfHeadKind(s, legacyAssume); return k === "run" ? "Running" : (k === "noif" ? "no interfaces" : ""); }
function _xrayOspfHeadColor(w) { return w === "Running" ? "#39ff14" : "#ff8c00"; }
function _xrayOspfNbrWord(st) { return !st ? "?" : (st === "None" ? "Down" : st); }
/* 2-Way is the normal resting state between two DROthers. The collector's role is the PEER's role; if we were DR/BDR we would be
   Full with everyone, so a DROther peer stuck at 2-Way means we are DROther too = normal (no "(n/m Full)" tail on the summary line).
   point-to-point has no DROther. The word's color does not depend on this: see _XRAY_OSPF_BUCKET_COLOR. */
/* nx_lsdb_own_role (12-29): "2-Way is normal" must agree with the LSDB row's own check (_xrayOspfNbrSyncState) -
   peer role alone ("DROther") used to be enough here, but a DR/BDR can also be stuck at 2-Way, and when this
   router's own role is not known either way, that is "?" (unconfirmed), never "ok". Delegates entirely now, so
   the 2 lines can no longer say different things about the same neighbor. */
function _xrayOspfNbrOk(n, s) { return _xrayOspfNbrSyncState(n, s) === "synced"; }
/* nx_lsdb_own_role (12-27 rev2): "2-Way is normal" holds only when BOTH ends are DROther. The per-neighbor role the
   collector writes is the PEER's; this router's OWN role on that link is separate (s.ospf_ifaces[iface].role) and is not
   always collected. Guessing "peer is DROther so we must be too" (the old assumption) does not hold - a DR/BDR can also be
   stuck at 2-Way. When either role is missing, SYNCHRONIZED/SYNCING would both be a guess - "unknown" says so instead of
   picking one. */
function _xrayOspfNbrSyncState(n, s) {
  var st = n.full ? "Full" : _xrayOspfNbrWord(n.state);
  if (st === "Full") return "synced";
  if (st !== "2-Way") return "bad";
  var ifc = n.iface, ownIf = (s.ospf_ifaces && ifc && s.ospf_ifaces[ifc]) || {};
  if (ownIf.network_type === "point-to-point") return "bad";   /* nx_lsdb_p2p_2way: no DR/BDR/DROther on a P2P link, so 2-Way there is never the designed-for steady state - known role data cannot make it "?" */
  var peerRole = n.role || "", ownRole = ownIf.role || "";
  if (!peerRole || !ownRole) return "unknown";
  return (/^DROther$/i.test(peerRole) && /^DROther$/i.test(ownRole)) ? "synced" : "bad";
}
/* nx_lsdb_sync_rfc2328 (12-27 rev2): RFC 2328 §10.1 - a neighbor only reaches Full after Database Exchange finishes, so Full
   already means that adjacency's LSDB is synced; whether this router happens to have learned any OTHER prefixes from it
   (lsdb_prefixes) is a separate question ("nothing more to learn" is not "not synced yet"). With several neighbors (the
   ospf_neighbors array), returns one of four answers instead of a plain yes/no - "none" (no neighbor at all: synced does
   not apply, not the same as not-yet-synced), "syncing" (at least one neighbor is confirmed not yet synced - never hidden
   behind another neighbor's Full), "unknown" (none is confirmed stuck, but at least one 2-Way neighbor's role situation
   (_xrayOspfNbrSyncState) cannot confirm the designed-for steady state either), "synced" (every neighbor is Full or a
   confirmed-normal 2-Way). The non-array scalar form (older/simpler collectors, no role data at all) keeps the plain
   "synced"/"syncing" answer it always had - unchanged. */
function _xrayOspfLsdbSync(s, nbrFullScalar) {
  if (Array.isArray(s.ospf_neighbors)) {
    if (!s.ospf_neighbors.length) return "none";
    var states = s.ospf_neighbors.map(function (n) { return _xrayOspfNbrSyncState(n, s); });
    if (states.indexOf("bad") >= 0) return "syncing";
    if (states.indexOf("unknown") >= 0) return "unknown";
    return "synced";
  }
  return nbrFullScalar ? "synced" : "syncing";
}
var _XRAY_LSDB_LOOK = { synced: ["SYNCHRONIZED", "#39ff14"], syncing: ["SYNCING", "#ff8c00"], unknown: ["?", "#888"], none: ["—", "#888"] };
/* nx_lsdb_text: the one place that turns an _xrayOspfLsdbSync answer into the "> LSDB: ..." span, so every caller stays
   word-for-word and color-for-color identical. */
function _xrayOspfLsdbText(sync) { return _XRAY_LSDB_LOOK[sync] || _XRAY_LSDB_LOOK.syncing; }
/* nx_ospf_word_color_is_line_color (2026-11-06): one color table for an OSPF neighbor state, keyed by _xrayOspfBucket = the same
   bucket that picks the DeepDive tunnel line (.de-side-ospf-<bucket>). The word takes the color of its line: Init / 2-Way orange,
   ExStart / Exchange / Loading / Full green; Down / None red. 2-Way between DROthers is orange too (its line is orange). */
var _XRAY_OSPF_BUCKET_COLOR = { full: "#39ff14", exchange: "#39ff14", "2way": "#ff8c00", init: "#ff8c00" };
/* nx_ospf_core_state (2026-11-06): the OSPF process circle (double ring in the cylinder) uses the same table as the line. Full = steady green; Init / 2-Way orange and
   ExStart / Exchange / Loading green, pulsing (still forming); no neighbor (Down / None) = grey (null), also while Hello is sent.
   The bucket is the router's main neighbor (state.ospfTunBucket), as for the single-link line; a two-link router is green when
   any neighbor is Full (state.ospfFull), its two tunnels show each link. */
function _xrayOspfCoreLook(state) {
  var b = state && state.ospfFull ? "full" : (state && state.ospfTunBucket) || "none";
  var c = _XRAY_OSPF_BUCKET_COLOR[b];
  if (!c) return null;
  var g = c === "#39ff14";
  return { bucket: b, color: c, v: g ? "--xto-ospf" : "--xto-idle", rgb: g ? "57,255,20" : "255,140,0", pulse: b !== "full" };
}
function _xrayOspfNbrColor(st, role) {
  if (st === "Down" || st === "None" || st === "?") return "#ff4444";
  return _XRAY_OSPF_BUCKET_COLOR[_xrayOspfBucket(st)] || "#ff8c00";
}
/* nx_if_tag (2026-10-19, network-xray): the OSPF area / VRF of an interface and the OSPFv3 / VRF of a neighbor, shown only when the
   collector gives them (clab-collect.js nx_ospf_area / nx_vrf_all / nx_ospf6). States without these fields show nothing new. */
/* nx_passive_shown (2026-10-20): passive is a state, not a fault -> "> passive-interface: eth2" in the normal color, only when
   the collector sets passive_shown */
function _xrayPassiveShownText(s) {
  if (!s || !s.passive_shown || !Array.isArray(s.passive_ifaces) || !s.passive_ifaces.length) return "";
  return '> passive-interface: <span style="color:#aef5b0">' + s.passive_ifaces.map(function (x) { return _escapeHtml(String(x)); }).join(", ") + "</span>";
}
function _xrayIfTag(info) {
  if (!info) return "";
  var t = [];
  if (info.area != null && info.area !== "") t.push("area " + _escapeHtml(String(info.area)));
  if (info.vrf) t.push("vrf " + _escapeHtml(String(info.vrf)));
  return t.length ? " (" + t.join(" · ") + ")" : "";
}
function _xrayNbrTag(nb) {
  if (!nb) return "";
  return (nb.af === "v6" ? " (v3)" : "") + (nb.vrf ? " [vrf " + _escapeHtml(String(nb.vrf)) + "]" : "");
}
function _xrayOspfNbrSpan(st, role) { return '<span style="color:' + _xrayOspfNbrColor(st, role) + '">' + _escapeHtml(st) + "</span>"; }
/* One summary line that stays visible while the neighbor list is folded (only when Running). allowEmpty: emit "Neighbor: Down"
   for an empty list (only where the caller has no Neighbor line of its own). */
/* nx_ospf_nbr_own_list: OSPF interfaces (iface_hellos = enabled, not passive; lo left out) with no row in the router's own neighbor list.
   The peer on that interface's link is added (→ r3) when there is exactly one peer on it. */
function _xrayOspfNoNbrIfs(s) {
  if (!s || !s.iface_hellos || typeof s.iface_hellos !== 'object' || !Array.isArray(s.ospf_neighbors)) return [];
  var L = s.ospf_neighbors, tn = s.target_node || '';
  if (L.some(function (n) { return n && !n.iface; })) return [];   /* a state whose neighbor rows carry no interface cannot be matched */
  return Object.keys(s.iface_hellos).filter(function (f) { return !/^(lo|loopback)/i.test(f) && !(s.interfaces && s.interfaces[f] && s.interfaces[f].up === false) /* a shut-down interface sends no Hello */ && !L.some(function (n) { return n.iface === f; }) && !(s.ospf_ifaces && s.ospf_ifaces[f] && s.ospf_ifaces[f].peer_not_router === true) /* nx_host_link */; }).map(function (f) {
    var peers = Object.keys(s).filter(function (k) { var m = /^(.+)_iface$/.exec(k); return m && m[1] !== tn && s[k] === f && (s[m[1] + '_neighbor_state'] !== undefined || s[m[1] + '_ospf_state'] !== undefined); })
      .map(function (k) { return k.replace(/_iface$/, ''); });
    return _escapeHtml(f) + (peers.length === 1 ? ' (\u2192 ' + _escapeHtml(peers[0]) + ')' : '');
  });
}
/* nx_ospf_nbr_counts (v1.4): the OSPF interfaces that face a neighbor (s.ospf_ifaces rows, not passive, with a peer on the link) -
   how many have a Full neighbor, how many not (as lab_state's ospf_ifaces_full / ospf_ifaces_without_adjacency). null when the
   state has no such rows (older collectors): the summary line stays as before. */
function _xrayOspfAdjCounts(s) {
  var o = s && s.ospf_ifaces;
  if (!o || typeof o !== "object" || Array.isArray(o)) return null;
  var L = Array.isArray(s.ospf_neighbors) ? s.ospf_neighbors : [], links = Array.isArray(s.peer_links) ? s.peer_links : [];
  var out = { full: 0, none: 0 };
  Object.keys(o).forEach(function (i) {
    var r = o[i];
    if (!r || typeof r !== "object" || r.passive === true || r.peer_not_router === true) return;   /* nx_host_link */
    if (!r.peer && !links.some(function (x) { return x && x.iface === i && x.peer; })) return;
    var mine = L.filter(function (x) { return x && x.iface === i; });   /* no neighbor row for it: the interface row's own count */
    if (mine.length ? mine.some(function (x) { return x.full || /^full/i.test(String(x.state || "")); }) : r.neighbors_adjacent > 0) out.full++; else out.none++;
  });
  return out.full + out.none ? out : null;
}
function _xrayOspfNbrSummaryPush(lines, s, allowEmpty, legacyAssume) {
  var noNbr = _xrayOspfNoNbrIfs(s), n0 = lines.length;
  _xrayOspfNbrSummaryPushList(lines, s, allowEmpty, legacyAssume);
  if (!noNbr.length || _xrayOspfHeadKind(s, legacyAssume) !== 'run') return;
  for (var i = n0; i < lines.length; i++) if (/^> Neighbor: /.test(lines[i].text) && !lines[i]._nxCounts) lines[i].text = lines[i].text.replace(/#39ff14/g, '#ff8c00');   /* something is missing: the heading is not all-green */
  var ja = typeof document !== 'undefined' && ((document.documentElement.getAttribute('lang') || 'en') === 'ja' || window._xrayLang === 'ja');
  var line = { cls: 're-read', text: '> ' + (ja ? 'Hello \u9001\u4fe1\u4e2d\u30fb\u76f8\u624b\u306a\u3057' : 'Hello sent, no neighbor') + ': <span style="color:#ff8c00">' + noNbr.join(', ') + '</span>' };
  if (s.ospf_neighbors.length) lines.push(line); else lines._nxNoNbr = line;   /* nx_ospf_nbr_own_list (2): no rows -> after the caller's own Neighbor line */
}
function _xrayOspfNbrSummaryPushList(lines, s, allowEmpty, legacyAssume) {
  if (_xrayOspfHeadKind(s, legacyAssume) !== "run") return;
  var L = Array.isArray(s.ospf_neighbors) ? s.ospf_neighbors : [];
  if (!L.length) { if (allowEmpty) lines.push({ text: "> Neighbor: " + _xrayOspfNbrSpan("Down") }); return; }
  var _cnt = _xrayOspfAdjCounts(s);
  if (_cnt) {   /* nx_ospf_nbr_counts: "Full 4 · no adjacency 1" instead of one word (an orange "Full" was read as "not Full") */
    var _ja = typeof document !== "undefined" && ((document.documentElement.getAttribute("lang") || "en") === "ja" || window._xrayLang === "ja");
    var _ct = '<span style="color:#39ff14">Full ' + _cnt.full + "</span>" + (_cnt.none ? ' · <span style="color:#ff8c00">' + (_ja ? "neighbor なし " : "no adjacency ") + _cnt.none + "</span>" : "");
    lines.push({ text: "> Neighbor: " + _ct, _nxCounts: true, title: _ja ? "隣り合うルータに向いた OSPF のインターフェースの数" : "OSPF interfaces facing a neighbor: with a Full adjacency / without" });
    return;
  }
  var _ord = ["?", "Down", "Attempt", "Init", "2-Way", "ExStart", "Exchange", "Loading", "Full"];
  var _ok = 0, _full = 0, _bad = 0, _worst = null, _worstRole = "";
  L.forEach(function (_n) {
    var _st = _n.full ? "Full" : _xrayOspfNbrWord(_n.state);
    if (_st === "Full") _full++;
    var _sync = _xrayOspfNbrSyncState(_n, s);
    if (_sync === "synced") _ok++; else if (_sync === "bad") _bad++;   /* nx_lsdb_own_role: "unknown" is neither - not ok, but not a confirmed problem either */
    var _i = _ord.indexOf(_st); if (_i < 0) _i = 0;
    var _w = _worst === null ? 99 : _ord.indexOf(_worst); if (_w < 0) _w = 0;
    if (_i < _w) { _worst = _st; _worstRole = _n.role || ""; }
  });
  var _txt;
  if (L.length === 1) _txt = _xrayOspfNbrSpan(_worst, _worstRole);
  else if (_ok === L.length) _txt = _xrayOspfNbrSpan(_worst, _worstRole);   /* nx_ospf_word_color_is_line_color */
  /* nx_lsdb_own_role (12-29): no neighbor is a CONFIRMED problem, only unconfirmed (own role not known) - the
     "(n/m Full)" count would read as a fault ("0 are healthy"); say "?" instead, the same mark the LSDB line
     already uses for this exact situation, not a new form of words. */
  else if (_bad === 0) _txt = _xrayOspfNbrSpan(_worst, _worstRole) + ' <span style="color:#888">(?)</span>';
  else _txt = _xrayOspfNbrSpan(_worst, _worstRole) + ' <span style="color:#aef5b0">(' + _full + "/" + L.length + " Full)</span>";
  lines.push({ text: "> Neighbor: " + _txt });
}

function xrayOspfLogicLines(s) {
  var lines = [];
  var h = window._lastXrayHierarchy || xrayEvaluateState(s);
  if (h.ospfStatus) lines.push({
    text: "OSPF: " + _escapeHtml(h.ospfStatus),
    cls: h.ospfStatus === "Running" ? "hl" : "warn"
  });
  lines.push({
    text: "Ping: " + (s.ping_ok ? "OK" : "FAIL"),
    cls: s.ping_ok ? "hl" : "warn"
  });
  return lines;
}

function xrayBgpLogicLines(s) {
  var lines = [];
  var h = window._lastXrayHierarchy || xrayEvaluateState(s);
  lines.push({
    text: "BGP: " + (s.is_established ? "Established" : _escapeHtml(s.bgp_state || h.bgpStatus || "?")),
    cls: (s.is_established || h.bgpEstablished) ? "hl" : (s.bgp_state || (h.bgpStatus && h.bgpStatus !== "?")) ? "warn" : "dim"
  });
  lines.push({
    text: "Ping: " + (s.ping_ok ? "OK" : "FAIL"),
    cls: s.ping_ok ? "hl" : "warn"
  });
  return lines;
}

/* nx_bgp_no_nbr_mark (2026-11-02): one Routing Engine line for a BGP process with no neighbor (null when not the case) */
function _xrayBgpNoNbrLine(s) {
  if (!s || !s.bgp_no_neighbor || s.bgp_configured) return null;
  var ja = typeof document !== 'undefined' && ((document.documentElement.getAttribute('lang') || 'en') === 'ja' || window._xrayLang === 'ja');
  return { text: '> BGP' + (s.bgp_as ? ' ' + _escapeHtml(String(s.bgp_as)) : '') + ': <span style="color:#c4b5fd">' + (ja ? 'neighbor \u672a\u8a2d\u5b9a' : 'no neighbor configured') + '</span>' };
}
function xrayStaticDeepLines(s, opts) {
  /* oss_static_notarget_re_ifaceonly_20260924: in OSS (no target / containerlab live) the RE panel shows interface up/down only
     (no forwarding-decision lines Lookup/Route/NH/Out/Action). Same gate as xrayOspfDeepLines
     (window.xrayCore || s.routing_table). Labs with a target (no gate) keep the forwarding decision below. */
  if ((typeof window !== "undefined" && window.xrayCore) || (s.routing_table && s.routing_table.length)) {
    var _reL = [{ text: "[Routing Engine]", cls: "de-title" }];
    var _bnlS = _xrayBgpNoNbrLine(s); if (_bnlS) _reL.push(_bnlS);   /* nx_bgp_no_nbr_mark */
    var _reIf = s.interfaces || {};
    Object.keys(_reIf).forEach(function(_n) {
      var _i = _reIf[_n], _c = _i.up ? "#39ff14" : "#ff4444";
      _reL.push({
        text: "> " + _escapeHtml(_n) + ': <span style="color:' + _c + '">' + (_i.up ? "UP" : "DOWN") + "</span>" + (_i.ip ? ' <span class="de-dim">' + _escapeHtml(_i.ip) + "</span>" : ""),
        style: _i.up ? "" : "color:#ff6b35;font-weight:700"
      });
    });
    return _reL;
  }
  var rr = s.route_resolution || {};
  var ifaces = s.interfaces || {};
  var target = rr.target || opts && opts.target || "8.8.8.8";
  var lines = [];
  lines.push({
    text: "[Routing Engine]",
    cls: "de-title"
  });
  var _bgpCtx = !!s.bgp_configured;
  var _lookupLine = {
    text: "> Lookup: " + _escapeHtml(target)
  };
  var _ifaceLines = [];
  Object.keys(ifaces).forEach(function(name) {
    var info = ifaces[name];
    var color = info.up ? "#39ff14" : "#ff4444";
    _ifaceLines.push({
      text: "> " + _escapeHtml(name) + ': <span style="color:' + color + '">' + (info.up ? "UP" : "DOWN") + "</span>" + ((info.ip || _xrayIfTag(info)) ? ' <span class="de-dim">' + _escapeHtml(info.ip || "") + _xrayIfTag(info) + "</span>" : ""),   /* nx_if_tag */
      style: info.up ? "" : "color:#ff6b35;font-weight:700"
    });
  });
  if (_bgpCtx) {
    var _bEst = s.is_established !== undefined ? !!s.is_established : s.bgp_state === "Established";
    lines.push({
      text: "> BGP: " + (_bEst ? '<span class="de-hl">' + _escapeHtml(s.bgp_state || "Established") + "</span>" : '<span style="color:#ff4444">' + _escapeHtml(s.bgp_state || "Idle") + "</span>"),
      style: _bEst ? "" : "color:#ff6b35;font-weight:700"
    });
    if (s.pfx_rcvd !== undefined) {
      lines.push({
        text: '> Prefixes received: <span class="' + (s.pfx_rcvd > 0 ? "de-hl" : "warn") + '">' + _escapeHtml(s.pfx_rcvd) + "</span>"
      });
    }
    _ifaceLines.forEach(function(l) { lines.push(l); });
    lines.push(_lookupLine);
  } else {
    var _bnl0 = _xrayBgpNoNbrLine(s); if (_bnl0) lines.push(_bnl0);   /* nx_bgp_no_nbr_mark */
    lines.push(_lookupLine);
    _ifaceLines.forEach(function(l) { lines.push(l); });
  }
  if (rr.resolved) {
    lines.push({
      text: '> Route: <span class="de-hl">' + _escapeHtml(rr.protocol || "static") + " " + _escapeHtml(rr.matched_prefix || rr.target || target) + "</span>"
    });
    var nhReachable = typeof s.nh_reachable === "boolean" ? s.nh_reachable : s.r1_ping_ok !== false;
    if (nhReachable) {
      lines.push({
        text: '> Next-Hop: <span class="de-hl">' + _escapeHtml(rr.next_hop || "direct") + "</span>"
      });
    } else {
      lines.push({
        text: '> Next-Hop: <span style="color:#ff4444">' + _escapeHtml(rr.next_hop || "?") + '</span> <span style="color:#ff6b35">(ARP FAILED)</span>',
        style: "color:#ff6b35;font-weight:700"
      });
    }
    lines.push({
      text: '> Out: <span class="de-hl">' + _escapeHtml(rr.out_iface || "?") + "</span>"
    });
  } else {
    /* config_next_hop = the next hop of the configured default route. A producer that filled it from somewhere else
       (config_next_hop_from !== "static") does not say a static route is configured -> no Config line. The reason is
       written only when the data says the next hop is not reachable; other reasons (e.g. a better route) are not guessed. */
    var cfgNh = s.config_next_hop_from && s.config_next_hop_from !== "static" ? "" : (s.config_next_hop || "");
    if (cfgNh) {
      lines.push({
        text: '> Config: <span class="de-dim">S 0.0.0.0/0 via ' + _escapeHtml(cfgNh) + "</span>"
      });
      lines.push({
        text: '> RIB: <span style="color:#ff4444">NOT INSTALLED</span>' + (s.nh_reachable === false || s.static_nh_valid === false || s.r1_ping_ok === false ? ' <span class="de-dim">(nexthop unreachable)</span>' : ""),
        style: "color:#ff6b35;font-weight:700"
      });
    } else {
      lines.push({
        text: "> Route to " + _escapeHtml(target) + ': <span style="color:#ff4444">NONE</span>',
        style: "color:#ff6b35"
      });
    }
  }
  var canFwd = xrayCanForward(s);
  var actionColor = canFwd ? "#39ff14" : "#ff4444";
  lines.push({
    text: '> Action: <span style="color:' + actionColor + ';font-weight:700">' + (canFwd ? "FORWARD" : "DROP") + "</span>"
  });
  return lines;
}

// Compact OSPF Routing-Engine summary for the containerlab live path (state carries s.routing_table).
// Per-prefix Route/Next-Hop/Action + the per-peer adjacency + interface lines move out of the RE panel
// (the Routing Table panel now shows the prefixes); the RE panel keeps a 3-line control-plane summary
// — OSPF process / neighbor adjacency / LSDB sync — plus state-level fault diagnostics (Router-ID
// duplicate, Hello / Area MISMATCH, passive-interface, DR/BDR) shown only when they actually fault or
// exist. States WITHOUT routing_table never call this (see the callers' gate) = zero RCL regression.

if (typeof window !== "undefined" && !window._xrayReOspfToggle) { window._xrayReOspfToggle = function () { window._reOspfOpen = !window._reOspfOpen; try { document.querySelectorAll(".re-ospf-nbr").forEach(function (n) { n.style.display = window._reOspfOpen ? "" : "none"; }); var _i = document.querySelector(".re-ospf-ind"); if (_i) _i.textContent = window._reOspfOpen ? "\u25bc" : "\u25b6"; } catch (e) {} }; }
/* rcl-ospf-nbr-missing-20261013: 隣接ができていない相手は FRR の neighbor の表に出ない = 一覧から消えて Neighbor: Full と出ていた
   (Q6 の hello 不一致)。一覧があるときだけ、OSPF が動いている IF (iface_hellos) の相手で、相手ごとの値が Full でなく、
   一覧にその IF の行が無いものを「<相手> Down」として写しに足す。OSPF 専用の <peer>_ospf_* があればそれを先に使う
   (OSS の同居では <peer>_neighbor_state が BGP の値)。iface_hellos が無い / 一覧の行に iface が無い state は何もしない。 */
function _xrayOspfNbrAddMissing(s) {
  if (s) return Array.isArray(s.ospf_neighbors) ? s.ospf_neighbors : null;   /* nx_ospf_nbr_own_list: the router's own list only (the old adding below is kept for reference, not reached) */
  var L = (s && Array.isArray(s.ospf_neighbors)) ? s.ospf_neighbors : null;
  if (!L || !L.length || !s.iface_hellos || typeof s.iface_hellos !== 'object') return L;   /* 空の一覧は触らない (三角の builder は空なら相手ごとの行 = Q9 の STATIC 行・Q12 を出す) */
  for (var i = 0; i < L.length; i++) { if (!L[i] || !L[i].iface) return L; }
  var _tn = s.target_node || '', add = [];
  Object.keys(s).sort().forEach(function (k) {
    var m = /^(.+)_iface$/.exec(k); if (!m || m[1] === _tn) return;
    var pk = m[1], pif = s[k];
    if (!pif || typeof pif !== 'string' || !Object.prototype.hasOwnProperty.call(s.iface_hellos, pif)) return;
    var os = (s[pk + '_ospf_state'] !== undefined || s[pk + '_ospf_full'] !== undefined);
    if (!os && s[pk + '_neighbor_state'] === undefined && s[pk + '_has_full'] === undefined) return;
    var full = os ? !!s[pk + '_ospf_full'] : !!s[pk + '_has_full'];
    var st = (os ? s[pk + '_ospf_state'] : s[pk + '_neighbor_state']) || 'Down';
    if (full || st === 'Full') return;
    if (L.some(function (n) { return n.iface === pif; }) || add.some(function (n) { return n.iface === pif; })) return;
    add.push({ router_id: pk, address: '', state: _xrayOspfNbrWord(st), role: '', iface: pif, full: false, missing: true });
  });
  return add.length ? L.concat(add) : L;
}
function _xrayOspfWithMissingNbrs(s) {
  if (!s || !Array.isArray(s.ospf_neighbors)) return s;
  var M = _xrayOspfNbrAddMissing(s); if (M === s.ospf_neighbors) return s;
  var c = {}; for (var k in s) { if (Object.prototype.hasOwnProperty.call(s, k)) c[k] = s[k]; } c.ospf_neighbors = M; return c;
}
/* nx_ospf_iface_panel (A): one block per OSPF interface under the interface rows, from state.ospf_ifaces (DATA-CONTRACT 4.3):
   MTU / hello / dead, network type / area / cost / role, passive / authentication / neighbours. A value the router did not
   report shows "?"; a value that must equal the other end's and does not (row.mismatch) is red. The blocks fold with
   their header (the choice is kept for the page in window._reOspfIfOpen). States without ospf_ifaces: nothing. */
function _xrayOspfIfJa() {
  return typeof document !== "undefined" && ((document.documentElement.getAttribute("lang") || "en") === "ja" || window._xrayLang === "ja");
}
function _xrayOspfIfVal(f, v, ja) {
  if (v == null || v === "") return "?";
  if (f === "passive") return v ? "yes" : "no";
  if (f === "auth" && v === "none") return ja ? "なし" : "none";
  return String(v);
}
/* nx_re_wrong_first (2026-11-12): the OSPF interface rows in the order the panel draws them, and what is wrong with each.
   A problem = no adjacency on a link to a neighbour (not passive on purpose), or a value both ends must share that differs. */
function _xrayOspfIfList(s) {
  var o = s && s.ospf_ifaces, out = [];
  if (!o || typeof o !== "object" || Array.isArray(o)) return out;
  Object.keys(o).forEach(function (ifn) { var r = o[ifn]; if (r && typeof r === "object" && !Array.isArray(r)) out.push([ifn, r]); });
  return out;
}
function _xrayOspfIfNbrState(s, ifn) {
  var l = s && Array.isArray(s.ospf_neighbors) ? s.ospf_neighbors : [];
  for (var i = 0; i < l.length; i++) { if (l[i] && l[i].iface === ifn && l[i].state) return String(l[i].state).split("/")[0]; }
  return "";
}
function _xrayOspfIfProblem(s, ifn, r, ja) {
  if (r && r.peer_not_router === true) return null;   /* nx_host_link: towards a host there is no neighbour to wait for */
  var mm = Array.isArray(r.mismatch) ? r.mismatch : [];
  var nst = _xrayOspfIfNbrState(s, ifn);
  var adj = r.neighbors_adjacent > 0 || /^full/i.test(nst);
  var lbl = { mtu: "MTU", hello: "hello", dead: "dead", network_type: "network type", area: "area", auth: ja ? "認証" : "auth", passive: "passive" };
  var rem = r.remote && typeof r.remote === "object" ? r.remote : {};
  var pairs = mm.map(function (f) { return (lbl[f] || f) + " " + _xrayOspfIfVal(f, r[f], ja) + " ⇔ " + _xrayOspfIfVal(f, rem[f], ja); }).join(" · ");
  if (mm.length && adj) return { kind: "warn", what: (ja ? "Full だが " : "Full, but ") + pairs };
  if (mm.length) return { kind: "down", what: (ja ? "neighbor なし — " : "no adjacency — ") + pairs + _xrayDupRid(s, r.peer, ja) + _xrayPeerNoOspf(r, ja) };
  if (!adj && r.peer && r.passive !== true && (r.neighbors_adjacent === 0 || (nst && !/^full/i.test(nst))))
    return { kind: "down", what: (ja ? "neighbor なし" : "no adjacency") + (nst ? " (" + nst + ")" : "") + _xrayDupRid(s, r.peer, ja) + _xrayPeerNoOspf(r, ja) };
  return null;
}
/* nx_wrong_cause: no adjacency and the far end runs no OSPF at all (ospf_configured false), or none on the interface the link
   ends on (read from the other states) = say so. Not said when that router could not be read or its OSPF parts were not read.
   Same words as the `wrong` list of scripts/xray-query.js. Plain text: the caller escapes it. */
function _xrayPeerNoOspf(r, ja) {
  var all = typeof window !== "undefined" ? window.LIVE_STATES : null, peer = r && r.peer, ps = all && peer ? all[peer] : null;
  if (!ps || typeof ps !== "object" || ps.nx_unread) return "";
  var u = ps.nx_unread_parts && typeof ps.nx_unread_parts === "object" ? ps.nx_unread_parts : {};
  if (u.ospf_ifaces || u.ospf_neighbors) return "";
  if (ps.ospf_configured === false) return ja ? " — " + peer + " は OSPF を動かしていない" : " — " + peer + " runs no OSPF";
  var po = _xrayOspfIfList(ps);
  if (r.peer_iface && po.length && !po.some(function (e) { return e[0] === r.peer_iface; }))
    return ja ? " — " + peer + " の " + r.peer_iface + " に OSPF が無い" : " — " + peer + " has no OSPF on " + r.peer_iface;
  return "";
}
/* nx_wrong_cause: a BGP session not Established, and the other states say why: the router that owns the peer address is in
   another AS than remote-as says; or no router in the data has that address (a mistyped neighbor address). The second is said
   only when more than one router is in the data and all were read, and only for an address inside one of this router's own
   link subnets (`interfaces` does not list every loopback, so an address farther away may exist). Not for a peer that is not an
   address (unnumbered). Same words as scripts/xray-query.js. Plain text: the caller escapes it. */
function _xrayBgpPeerCause(s, b, ja) {
  var all = typeof window !== "undefined" ? window.LIVE_STATES : null, ip = _xrayIp0(b.ip || b.peer_ip), me = String(s.target_node || "");
  if (!all || typeof all !== "object" || !ip || !/^[0-9a-fA-F.:]+$/.test(ip) || !/[.:]/.test(ip)) return "";
  var names = Object.keys(all), owners = names.filter(function (m) {
    var ifs = m !== me && all[m] && all[m].interfaces;
    return !!ifs && typeof ifs === "object" && Object.keys(ifs).some(function (i) { return !!ifs[i] && _xrayIp0(ifs[i].ip) === ip; });
  });
  if (owners.length === 1) {
    var las = all[owners[0]].bgp_local_as;
    if (las != null && las !== "" && b.remote_as != null && Number(b.remote_as) !== 0 && String(las) !== String(b.remote_as))
      return ja ? " — " + owners[0] + " は AS " + las + " (remote-as と違う)" : " — " + owners[0] + " is AS " + las + " (remote-as differs)";
    return "";
  }
  var mine = s.interfaces && typeof s.interfaces === "object" ? s.interfaces : {};
  if (!owners.length && names.length > 1 && !names.some(function (m) { return all[m] && all[m].nx_unread; }) &&
      Object.keys(mine).some(function (i) { return !!(mine[i] && mine[i].ip) && xrayIpInPrefix(ip, mine[i].ip); }))
    return ja ? " — データ内に " + ip + " を持つルータが無い" : " — no router in the data has the address " + ip;
  return "";
}
/* nx_dup_rid: no adjacency and the neighbour has the same OSPF router ID (read from the other states) = say so.
   Plain text: the caller escapes it. */
function _xrayDupRid(s, peer, ja) {
  var all = typeof window !== "undefined" ? window.LIVE_STATES : null, ps = all && peer ? all[peer] : null;
  var rid = s && s.ospf_router_id;
  if (!rid || !ps || ps.ospf_router_id !== rid) return "";
  return ja ? " — 両端の router ID が同じ (" + rid + ")" : " — the same router ID " + rid + " on both";
}
/* the first lines of the live Routing Engine panel: the interfaces / sessions that are wrong, each a link to its block */
/* nx_no_ospf_link: a link where neither end runs OSPF on its port, on a router that runs
   OSPF, is said in grey under What's wrong - not as a wrong (it can be meant: a static or ISP side), but so that a part
   without OSPF never reads as "all well". The far end is read from the other states; without its state nothing is said. */
/* the far end's OSPF was read: it runs none (ospf_configured false), or its OSPF ports came back - not a part left unread */
function _xrayPeerOspfRead(ps) {
  var u = ps.nx_unread_parts && typeof ps.nx_unread_parts === "object" ? ps.nx_unread_parts : {};
  if (u.ospf_neighbors || u.ospf_ifaces) return false;
  return ps.ospf_configured === false || !!(ps.ospf_ifaces && typeof ps.ospf_ifaces === "object" && !Array.isArray(ps.ospf_ifaces));
}
function _xrayIp0(v) { return String(v || "").split("/")[0]; }
function _xrayLinkPair(r, x) {
  return !!((r.peer_ip && _xrayIp0(x.ip) === _xrayIp0(r.peer_ip)) || (r.ip && x.peer_ip && _xrayIp0(x.peer_ip) === _xrayIp0(r.ip)));
}
/* nx_no_ospf_bgp (v1.9.3): an established BGP session runs over this link (its local port, or the far end's address on it) -
   a BGP link without OSPF is meant, so nothing is said for it */
function _xrayBgpOnLink(s, r, back) {
  return (Array.isArray(s.bgp_neighbors) ? s.bgp_neighbors : []).some(function (b) {
    if (!b || !/^established/i.test(String(b.state || ""))) return false;
    var ip = _xrayIp0(b.ip || b.peer_ip);
    return (b.iface && b.iface === r.iface) || (ip && (ip === _xrayIp0(r.peer_ip) || back.some(function (x) { return _xrayIp0(x.ip) === ip; })));
  });
}
function _xrayNoOspfLinks(s, all) {
  if (!s || !all || typeof all !== "object") return [];
  var o = s.ospf_ifaces; if (!o || typeof o !== "object" || Array.isArray(o)) return [];
  var me = String(s.target_node || ""), ifs = s.interfaces && typeof s.interfaces === "object" ? s.interfaces : {}, out = [];
  (Array.isArray(s.peer_links) ? s.peer_links : []).forEach(function (r) {
    if (!r || !r.iface || !r.peer || o[r.iface] || (ifs[r.iface] && ifs[r.iface].up === false)) return;
    var ps = all[r.peer]; if (!ps || typeof ps !== "object" || ps.nx_unread || !_xrayPeerOspfRead(ps)) return;
    var po = ps.ospf_ifaces && typeof ps.ospf_ifaces === "object" ? ps.ospf_ifaces : {};
    var back = (Array.isArray(ps.peer_links) ? ps.peer_links : []).filter(function (x) { return x && x.peer === me; });
    var mine = back.filter(function (x) { return _xrayLinkPair(r, x); });   /* parallel links: the far end of THIS link, when the addresses tell it */
    if (mine.length) back = mine;
    if (!back.length || back.some(function (x) { return po[x.iface]; }) || _xrayBgpOnLink(s, r, back)) return;
    out.push({ iface: r.iface, peer: r.peer });
  });
  return out;
}
/* nx_wrong_rule_id: _xrayWrongLinesRuleId is the one place the rows are built; each problem row carries the rule
   that found it (ruleId), for internal use (gate tests, future tooling) only. _xrayWrongLines, the function every
   caller uses, strips it before returning, so the rendered page is unchanged. */
function _xrayStripRuleId(row) {
  if (!row || row.ruleId === undefined) return row;
  var o = {}; Object.keys(row).forEach(function (k) { if (k !== "ruleId") o[k] = row[k]; }); return o;
}
function _xrayWrongLines(s) {
  return _xrayWrongLinesRuleId(s).map(_xrayStripRuleId);
}
function _xrayWrongLinesRuleId(s) {
  if (!s) return [];
  var ja = _xrayOspfIfJa(), items = [];
  var ifs = s.interfaces && typeof s.interfaces === "object" ? s.interfaces : {};
  var hasOspfIfs = !!(s.ospf_ifaces && typeof s.ospf_ifaces === "object" && !Array.isArray(s.ospf_ifaces));
  var nbrs = Array.isArray(s.bgp_neighbors) ? s.bgp_neighbors : null;
  if (!hasOspfIfs && !nbrs) return [];
  Object.keys(ifs).forEach(function (ifn) {
    if (/^lo/i.test(ifn) || !ifs[ifn] || ifs[ifn].up !== false) return;
    items.push({ kind: "down", n: -1, ruleId: "iface_down", text: _escapeHtml(ifn) + ": " + (ja ? "インターフェースが down" : "interface down") });
  });
  _xrayOspfIfList(s).forEach(function (e, n) {
    var p = _xrayOspfIfProblem(s, e[0], e[1], ja); if (!p) return;
    if (ifs[e[0]] && ifs[e[0]].up === false) return;   // said above
    items.push({ kind: p.kind, n: n, ruleId: p.kind === "warn" ? "ospf_mismatch" : "ospf_no_adjacency", text: _escapeHtml(e[0]) + (e[1].peer ? " → " + _escapeHtml(e[1].peer) : "") + ": OSPF " + _escapeHtml(p.what) });
  });
  (nbrs || []).forEach(function (b) {
    if (!b || /^established/i.test(String(b.state || ""))) return;
    items.push({ kind: "down", n: -1, ruleId: "bgp_not_established", text: "BGP " + _escapeHtml(b.ip || b.peer_ip || "?") + (b.remote_as ? " (AS " + _escapeHtml(b.remote_as) + ")" : "") + ": " + _escapeHtml(b.state || (ja ? "未確立" : "not established")) + _escapeHtml(_xrayBgpPeerCause(s, b, ja)) });   /* nx_wrong_cause */
  });
  var out = [{ cls: "re-wrong-title", style: "color:#e0a84d;font-weight:700", text: ja ? "問題のある所" : "What's wrong" }];
  /* nx_wrong_none_neutral (v1.9.3): grey words, not a green tick - the routes or BGP attributes can still be the problem */
  /* nx_wrong_solved (v1.9.3): the problem card says Solved and nothing is down or mismatched - the heading says so (one line, not
     "What's wrong" over an all-clear line); with a wrong line left the heading stays. Pages without a problem card never set it. */
  if (!items.length && typeof window !== "undefined" && window.__nxSolved === true) out = [{ cls: "re-wrong-title", style: "color:#e0a84d;font-weight:700", text: ja ? "✓ 解けた — 隣接と値の食い違いは無し" : "✓ Solved — no adjacency or value mismatch now" }];
  else if (!items.length) out.push({ cls: "re-wrong-none", style: "padding-left:1.2em;color:#90a4ae", text: ja ? "隣接と値の食い違いは無し (経路と BGP の属性は欄で確かめて)" : "No adjacency or value mismatch (check the routes and BGP attributes)" });
  items.forEach(function (it) {
    var col = it.kind === "warn" ? "#ffcc00" : "#ff4444", mark = it.kind === "warn" ? "⚠ " : "✕ ";
    var go = it.n >= 0 ? ' style="cursor:pointer;text-decoration:underline dotted" onclick="window._xrayReGoIf && window._xrayReGoIf(' + it.n + ')"' : "";
    out.push({ cls: "re-wrong", style: "padding-left:1.2em;color:" + col, ruleId: it.ruleId, text: "<span" + go + ">" + mark + it.text + "</span>" });
  });
  _xrayNoOspfLinks(s, typeof window !== "undefined" ? window.LIVE_STATES : null).forEach(function (l) {   /* nx_no_ospf_link */
    out.push({ cls: "re-wrong-noospf", style: "padding-left:1.2em;color:#90a4ae", ruleId: "no_ospf_link", text: "· " + _escapeHtml(l.iface) + " → " + _escapeHtml(l.peer) + ": " + (ja ? "この線はどちらの端も OSPF でない" : "neither end runs OSPF on this link") });
  });
  return out;
}
if (typeof window !== "undefined" && !window._xrayReGoIf) {
  /* a "What's wrong" line was clicked: open that interface block and bring it into view inside the panel (the page does not move) */
  window._xrayReGoIf = function (n) {
    try {
      window._xrayReOspfIfToggle(n, true);
      var panel = document.getElementById("de-re-panel"), head = panel && panel.querySelector('.re-ospfif-ind[data-ospfif="' + n + '"]');
      if (!panel || !head) return;
      var b = panel.getBoundingClientRect(), r = head.getBoundingClientRect();
      if (r.top < b.top || r.bottom > b.bottom) panel.scrollTop += r.top - b.top - 8;
    } catch (_e) {}
  };
}
/* nx_state_diff_page (v1.4): under "What's wrong", what changed for this router since a baseline the user keeps on the page
   (xray-diff.js: kept in memory only, never written). Without xray-diff.js nothing is shown; without a baseline, one line
   offers to keep the state now. The whole lab is compared (window.LIVE_STATES), the lines are this router's. */
function _xrayDiffLines(s) {
  if (typeof window === "undefined" || !window.xrayDiff || !window.LIVE_STATES || !s) return [];
  var ja = _xrayOspfIfJa(), node = String(s.target_node || ""), res;
  try { res = node ? window.xrayDiff.changeLines(window.LIVE_STATES, node, ja ? "ja" : "en") : null; } catch (_e) { return []; }
  var btn = function (fn, label, tip) { return '<span style="cursor:pointer;text-decoration:underline dotted;color:#7facc9" onclick="window.' + fn + ' && window.' + fn + '()"' + (tip ? ' title="' + tip + '"' : "") + ">" + label + "</span>"; };
  /* nx_diff_words (v1.9.3): "remember the state before the change / snapshot" + a tooltip that says what is kept and that nothing is saved */
  var tip = ja ? "押すと各ルータの今の状態を覚えます (このページを開いている間だけ・どこにも保存しません)。設定を変えてここに戻ると、このルータで変わった所が出ます。"
    : "Remembers every router's state now (only while this page is open; nothing is saved). Change the config and come back: this router's changes show here.";
  if (!res) return [{ cls: "re-diff-keep", style: "color:#7facc9", text: btn("_xrayDiffKeep", ja ? "◎ 変更前の状態を覚える (設定を変えたら差が出ます)" : "◎ Snapshot the state now (change the config, then see the diff)", tip) }];
  var t = res.at, hh = ("0" + t.getHours()).slice(-2) + ":" + ("0" + t.getMinutes()).slice(-2) + ":" + ("0" + t.getSeconds()).slice(-2);
  var out = [{ cls: "re-diff-title", style: "color:#7facc9;font-weight:700", text: (ja ? "覚えた時 (" + hh + ") との差" : "Diff since the snapshot (" + hh + ")") +
    " &nbsp;" + btn("_xrayDiffKeep", ja ? "今で覚え直す" : "retake", tip) + " · " + btn("_xrayDiffClear", ja ? "解除" : "clear") }];
  if (res.none) { out.push({ cls: "re-diff-none", style: "padding-left:1.2em;color:#39ff14", text: ja ? "差は無し (覚えた時と同じ)" : "(none) no change since the snapshot" }); return out; }
  /* folded by default when there are many (the owner 11-13): the first FEW (causes first), then "▸ N more" opens the rest;
     open / closed is kept while the page is open (window._xrayDiffOpen), for every router */
  var col = { bad: "#ff4444", good: "#39ff14", note: "#ffcc00" }, FEW = 3, MAX = 50;
  var open = !!window._xrayDiffOpen;
  res.items.slice(0, MAX).forEach(function (it, k) {
    var extra = k >= FEW;   // the lines past the first FEW: drawn, hidden until opened (the toggle shows / hides them in place)
    out.push({ cls: "re-diff" + (extra ? " re-diff-extra" : ""), style: "padding-left:1.2em;color:" + (col[it.tone] || col.note) + (extra && !open ? ";display:none" : ""), text: _escapeHtml(it.text) });
  });
  if (res.items.length > FEW) {
    var rest = res.items.length - FEW;
    window._xrayDiffRest = rest;
    out.push({ cls: "re-diff-more", style: "padding-left:1.2em", text: btn("_xrayDiffToggle", open ? (ja ? "▾ たたむ" : "▾ fewer") : (ja ? "▸ ほか " + rest + " 件" : "▸ " + rest + " more")) });
    if (open && res.items.length > MAX) out.push({ cls: "re-diff-more", style: "padding-left:1.2em;color:#7facc9", text: (ja ? "(ほか " : "(and ") + (res.items.length - MAX) + (ja ? " 件は query / MCP の diff で)" : " more: see xray-query diff / MCP state_diff)") });
  }
  return out;
}
if (typeof window !== "undefined" && !window._xrayDiffKeep) {
  /* nx_diff_redraw_now (v1.9.3): draw the panel again at once (a paused or recorded page has no next poll to show it) */
  var _xrayDiffRedraw = function () { try { if (window.applyXrayState && window._lastXrayState) window.applyXrayState(window._lastXrayState); } catch (_e) {} };
  window._xrayDiffKeep = function () { try { if (window.xrayDiff && window.LIVE_STATES) window.xrayDiff.setBaseline(window.LIVE_STATES); } catch (_e) {} _xrayDiffRedraw(); };
  window._xrayDiffClear = function () { try { if (window.xrayDiff) window.xrayDiff.clearBaseline(); } catch (_e) {} _xrayDiffRedraw(); };
  window._xrayDiffToggle = function () {
    window._xrayDiffOpen = !window._xrayDiffOpen;
    try {
      var open = window._xrayDiffOpen, ja = _xrayOspfIfJa(), rest = window._xrayDiffRest || 0;
      document.querySelectorAll(".re-diff-extra").forEach(function (r) { r.style.display = open ? "" : "none"; });
      document.querySelectorAll(".re-diff-more span[onclick*='_xrayDiffToggle']").forEach(function (b) {
        b.textContent = open ? (ja ? "▾ たたむ" : "▾ fewer") : (ja ? "▸ ほか " + rest + " 件" : "▸ " + rest + " more");
      });
    } catch (_e) {}
  };
}
function _xrayOspfIfLines(s) {
  var o = s && s.ospf_ifaces;
  if (!o || typeof o !== "object" || Array.isArray(o)) return [];
  /* open by default for one or two interfaces; with more the blocks start folded (the panel would push the routing table away) */
  /* nx_re_wrong_first: per interface - one you opened / closed stays so; otherwise an interface with a problem is open and the
     healthy ones are folded when there are three or more (one line each: name, neighbour, adjacency) */
  var ja = _xrayOspfIfJa(), list = _xrayOspfIfList(s), out = [];
  var _map = window._reOspfIfOpenMap || (window._reOspfIfOpenMap = {}), _keys = window._reOspfIfKeys = [];
  list.forEach(function (e, n) {
    var ifn = e[0], r = e[1];
    var _key = String(s.target_node || "") + "|" + ifn; _keys[n] = _key;
    var _prob = _xrayOspfIfProblem(s, ifn, r, ja);
    var open = Object.prototype.hasOwnProperty.call(_map, _key) ? !!_map[_key]
      : typeof window._reOspfIfOpen === "boolean" ? window._reOspfIfOpen : (!!_prob || list.length <= 2);
    var _nst = _xrayOspfIfNbrState(s, ifn) || (r.neighbors_adjacent > 0 ? "Full" : r.passive ? "passive" : r.peer ? (ja ? "neighbor なし" : "no adjacency") : "");
    var _sum = (r.peer || _nst) ? ' <span class="re-ospfif-sum" style="color:' + (_prob ? (_prob.kind === "warn" ? "#ffcc00" : "#ff4444") : "#7facc9") + '">' +
      (r.peer ? "→ " + _escapeHtml(r.peer) : "") + (r.peer && _nst ? " · " : "") + _escapeHtml(_nst) + "</span>" : "";
    var bad = {}; (Array.isArray(r.mismatch) ? r.mismatch : []).forEach(function (f) { bad[f] = true; });
    var v = function (f, label) {
      var x = (label ? label + " " : "") + _escapeHtml(_xrayOspfIfVal(f, r[f], ja));
      return bad[f] ? '<span style="color:#ff4444">' + x + "</span>" : x;
    };
    var st = "padding-left:1.2em" + (open ? "" : ";display:none");
    out.push({ text: '<span class="re-ospfif-head" style="cursor:pointer" onclick="window._xrayReOspfIfToggle && window._xrayReOspfIfToggle(' + n + ')">' +
      '<span data-ospfif="' + n + '" class="re-ospfif-ind">' + (open ? "▼" : "▶") + "</span> " + _escapeHtml(ifn) + " (OSPF)" + _sum + "</span>" });
    /* nx_ospf_full_but: the adjacency is up (the neighbour row says Full) but a value both ends must share differs = a
       warning (yellow), shown even when the block is folded. A network type difference lets OSPF reach Full while the two
       routers describe the link differently in their LSAs, so routes from that neighbour can be missing. */
    var mm = Array.isArray(r.mismatch) ? r.mismatch : [];
    if (mm.length && r.neighbors_adjacent > 0) {
      var lbl = { mtu: "MTU", hello: "hello", dead: "dead", network_type: "network type", area: "area", auth: ja ? "認証" : "auth", passive: "passive" };
      var what = mm.map(function (f) { return lbl[f] || f; }).join(", ");
      var rem = r.remote && typeof r.remote === "object" ? r.remote : {};
      var nt = mm.indexOf("network_type") >= 0 ? " (" + _escapeHtml(_xrayOspfIfVal("network_type", r.network_type, ja)) + " ⇔ " +
        _escapeHtml(_xrayOspfIfVal("network_type", rem.network_type, ja)) + ")" : "";
      var peer = _escapeHtml(r.peer || (ja ? "相手" : "the neighbor"));
      out.push({ cls: "re-ospfif-warn", style: "padding-left:1.2em;color:#ffcc00", text: ja
        ? "⚠ Full だが " + _escapeHtml(what) + " が違う" + nt + (nt ? " — " + peer + " からの経路が入らない事がある" : "")
        : "⚠ Full, but " + _escapeHtml(what) + (mm.length > 1 ? " differ" : " differs") + nt + (nt ? " — routes from " + peer + " can be missing" : "") });
    }
    out.push({ cls: "re-ospfif-row", style: st, attr: 'data-ospfif="' + n + '"', text: v("mtu", "MTU") + " · " + v("hello", "hello") + " / " + v("dead", "dead") });
    out.push({ cls: "re-ospfif-row", style: st, attr: 'data-ospfif="' + n + '"', text: v("network_type") + " · " + v("area", "area") + " · cost " +
      _escapeHtml(_xrayOspfIfVal("cost", r.cost)) + " · " + _escapeHtml(_xrayOspfIfVal("role", r.role)) });
    out.push({ cls: "re-ospfif-row", style: st, attr: 'data-ospfif="' + n + '"', text: v("passive", "passive") + " · " + v("auth", ja ? "認証" : "auth") +
      " · " + (ja ? "隣 " : "nbrs ") + _escapeHtml(_xrayOspfIfVal("neighbors", r.neighbors)) });
  });
  return out;
}
if (typeof window !== "undefined" && !window._xrayReOspfIfToggle) {
  window._xrayReOspfIfToggle = function (n, forceOpen) {
    if (typeof n === "number") {   /* nx_re_wrong_first: one interface block */
      try {
        var _ind = document.querySelector('.re-ospfif-ind[data-ospfif="' + n + '"]');
        var _open = forceOpen === true ? true : !(_ind && _ind.textContent === "▼");
        var _k = (window._reOspfIfKeys || [])[n]; if (_k) (window._reOspfIfOpenMap || (window._reOspfIfOpenMap = {}))[_k] = _open;
        document.querySelectorAll('.re-ospfif-row[data-ospfif="' + n + '"]').forEach(function (r) { r.style.display = _open ? "" : "none"; });
        if (_ind) _ind.textContent = _open ? "▼" : "▶";
      } catch (_e) {}
      return;
    }
    var ind = document.querySelector(".re-ospfif-ind");
    window._reOspfIfOpen = !(ind && ind.textContent === "▼");   // the opposite of what is shown now
    try {
      document.querySelectorAll(".re-ospfif-row").forEach(function (n) { n.style.display = window._reOspfIfOpen ? "" : "none"; });
      document.querySelectorAll(".re-ospfif-ind").forEach(function (n) { n.textContent = window._reOspfIfOpen ? "▼" : "▶"; });
    } catch (_e) {}
  };
}

/* nx_ospf_iface_panel (B): click a link (its "eth1 - r2" label, or its tunnel) in the DeepDive -> the two ends of that OSPF interface side by side.
   Only the values that must be equal for an adjacency and are not (row.mismatch) are red with a cross; role / cost /
   neighbours may differ and are never red. The close button, Esc or a click outside closes it. Tunnels take clicks only while
   the state has ospf_ifaces (body.nx-ospfif), so pages and states without it behave as before. */
(function () {
  if (typeof window === "undefined" || typeof document === "undefined" || window._xrayOspfIfPopInstalled) return;
  window._xrayOspfIfPopInstalled = true;
  var FIELDS = ["mtu", "hello", "dead", "network_type", "area", "passive", "cost", "role", "auth", "neighbors"];
  var open = null;   // { peer, iface } of the link shown
  var esc = function (v) { return _escapeHtml(String(v == null ? "" : v)); };
  function label(f, ja) {
    return { mtu: "MTU", hello: "hello", dead: "dead", network_type: "network type", area: "area", passive: "passive", cost: "cost",
      role: ja ? "役" : "role", auth: ja ? "認証" : "auth", neighbors: ja ? "隣" : "nbrs" }[f] || f;
  }
  function css() {
    if (document.getElementById("de-ospfif-css")) return;
    var st = document.createElement("style"); st.id = "de-ospfif-css";
    /* on the right, below the top labels, as wide as its table (the de-panel defaults would clip the second column) */
    st.textContent = ".xray-deep-engine .de-ospfif-pop{position:absolute;top:96px!important;bottom:auto!important;left:auto!important;right:16px!important;" +
      "width:max-content!important;max-width:none!important;min-width:0!important;max-height:none!important;z-index:41;cursor:default}" +
      ".de-ospfif-pop table{border-collapse:collapse;font-size:12px;margin-top:4px}" +
      ".de-ospfif-pop td,.de-ospfif-pop th{padding:1px 10px 1px 0;text-align:left;white-space:nowrap}" +
      ".de-ospfif-pop th{font-weight:bold}.de-ospfif-pop tr.bad td{color:#ff4444}" +
      ".de-ospfif-pop .op-x{float:right;background:none;border:1px solid #ff8c00;color:#ff8c00;cursor:pointer;font-size:11px;padding:0 5px;margin-left:10px}" +
      "body.nx-ospfif .xray-deep-engine .de-tunnel,body.nx-ospfif .xray-deep-engine .de-tunnel *," +
      "body.nx-ospfif .xray-deep-engine .de-label,body.nx-ospfif .xray-deep-engine .de-sl-label,body.nx-ospfif .xray-deep-engine .de-x-label{pointer-events:auto!important;cursor:pointer}";
    document.head.appendChild(st);
  }
  function popEl() { return document.getElementById("de-ospfif-pop"); }
  function rowFor(s, p) {
    var o = (s && s.ospf_ifaces && typeof s.ospf_ifaces === "object") ? s.ospf_ifaces : {};
    if (p.iface && o[p.iface] && typeof o[p.iface] === "object") return { ifn: p.iface, r: o[p.iface] };
    var k = Object.keys(o).filter(function (i) { return o[i] && typeof o[i] === "object" && o[i].peer && o[i].peer === p.peer; })[0];
    return k ? { ifn: k, r: o[k] } : null;
  }
  var LINK_LABELS = ".de-x-label, .de-sl-label, .de-label";
  function peerOf(t, s) {
    /* the link's label chip ("eth1 - r2"): the extra links carry data-iface / data-peer, the two main sides only the text */
    var lb = t.closest(LINK_LABELS);
    if (lb) {
      if (lb.getAttribute("data-peer")) return { peer: lb.getAttribute("data-peer") || "", iface: lb.getAttribute("data-iface") || "" };
      var m = /^(\S+) - (\S+)$/.exec(String(lb.textContent || "").trim());
      return m ? { iface: m[1], peer: m[2] } : null;
    }
    var x = t.closest(".de-x");
    if (x) return { peer: x.getAttribute("data-peer") || "", iface: x.getAttribute("data-iface") || "" };
    var tun = t.closest(".de-tunnel"); if (!tun) return null;
    var tri = window._triNodes, peer = tri ? (tun.classList.contains("left-side") ? tri.left : tri.right) : (s.peer_node || "");
    return { peer: peer || "", iface: peer ? (s[peer + "_iface"] || "") : "" };
  }
  function close() { open = null; var p = popEl(); if (p) { p.style.display = "none"; p.innerHTML = ""; } }
  function render(s) {
    var pop = popEl(); if (!pop || !open) return false;
    var hit = rowFor(s, open); if (!hit) { close(); return false; }
    var ja = _xrayOspfIfJa(), me = s.target_node || s.id || "", r = hit.r;
    var rm = (r.remote && typeof r.remote === "object") ? r.remote : null, bad = {};
    (Array.isArray(r.mismatch) ? r.mismatch : []).forEach(function (f) { bad[f] = true; });
    var peer = r.peer || open.peer || "?";
    var h = '<button class="op-x" type="button" title="Close">✕</button><div class="de-title">OSPF ' + esc(hit.ifn) + " — " +
      esc(me) + " ⇔ " + esc(peer) + "</div><table><tr><th></th><th>" + esc(me + " " + hit.ifn) + "</th><th>" +
      esc(peer + " " + (r.peer_iface || "?")) + "</th></tr>";
    FIELDS.forEach(function (f) {
      h += "<tr" + (bad[f] ? ' class="bad"' : "") + "><td>" + (bad[f] ? "✗ " : "") + esc(label(f, ja)) + "</td><td>" +
        esc(_xrayOspfIfVal(f, r[f], ja)) + "</td><td>" + esc(rm ? _xrayOspfIfVal(f, rm[f], ja) : "?") + "</td></tr>";
    });
    h += "</table>";
    if (!rm) h += '<div class="de-dim">' + (ja ? "向こう側の値はまだ読めていません" : "The other end has not been read") + "</div>";
    pop.innerHTML = h;
    pop.style.display = "";
    return true;
  }
  function show(p, s) {
    var host = document.querySelector(".xray-deep-engine"); if (!host) return false;
    css();
    var pop = popEl();
    if (!pop || !host.contains(pop)) { if (pop) pop.remove(); pop = document.createElement("div"); pop.id = "de-ospfif-pop"; pop.className = "de-panel de-ospfif-pop"; host.appendChild(pop); }
    open = p;
    return render(s);
  }
  document.addEventListener("click", function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var pop = popEl();
    if (pop && open && pop.contains(t)) { if (t.closest(".op-x")) close(); return; }
    if (document.body && document.body.classList.contains("nx-ospfif") && t.closest(".xray-deep-engine") && (t.closest(".de-tunnel") || t.closest(LINK_LABELS))) {
      var s = window._lastXrayState || {}, p = peerOf(t, s);
      if (p && (p.peer || p.iface) && show(p, s)) { e.stopPropagation(); return; }
    }
    if (open) close();
  }, true);
  document.addEventListener("keydown", function (e) {
    var pop = popEl();
    if ((e.key === "Escape" || e.key === "Esc") && open && pop && pop.isConnected && pop.style.display !== "none") { close(); e.stopPropagation(); e.preventDefault(); }
  }, true);
  window._xrayOspfIfPopRefresh = function (s) {
    try { document.body.classList.toggle("nx-ospfif", !!(s && s.ospf_ifaces && typeof s.ospf_ifaces === "object" && !Array.isArray(s.ospf_ifaces))); } catch (_e) {}
    var pop = popEl();
    if (open && (!pop || !pop.isConnected)) { open = null; return; }
    if (open) render(s);
  };
})();

function _xrayOspfRtSummaryLines(s) {
  s = _xrayOspfWithMissingNbrs(s);   /* rcl-ospf-nbr-missing-20261013 */
  var lines = [{
    text: "[Routing Engine]",
    cls: "de-title"
  }].concat(_xrayWrongLines(s)).concat(_xrayDiffLines(s));   /* nx_re_wrong_first / nx_state_diff_page */
  var ospfActive = s.ospf_active_on_interface !== undefined ? !!s.ospf_active_on_interface : s.ospf_configured !== false;

  var _osFullAny = (Array.isArray(s.ospf_neighbors) && s.ospf_neighbors.some(function (_n) { return _n.full || _n.state === "Full"; })) || !!s.ospf_neighbor_full;
  if (Array.isArray(s.ospf_neighbors)) {
    var _osState = _xrayOspfHeadWord(s, true);  /* nx_ospf_running_wording */
    if (_osState) lines.push({ text: '<span class="re-ospf-head" style="cursor:pointer" onclick="window._xrayReOspfToggle && window._xrayReOspfToggle()"><span class="re-ospf-ind">' + (window._reOspfOpen ? "\u25bc" : "\u25b6") + '</span> OSPF: <span style="color:' + _xrayOspfHeadColor(_osState) + '">' + _escapeHtml(_osState) + '</span></span>' }); _xrayOspfNbrSummaryPush(lines, s, false, true);
  } else {
  var _osW0 = _xrayOspfHeadWord(s, true);  /* nx_ospf_running_wording */
  if (_osW0) lines.push({
    text: '> OSPF: <span style="color:' + _xrayOspfHeadColor(_osW0) + '">' + _escapeHtml(_osW0) + "</span>"
  });
  }
  var nbrFull = _xrayOspfSpecific(s) ? _xrayOspfFull(s) : (_xrayOspfFull(s) || s.full_count > 0);  /* nx_ospf_full_helper / nx_ospf_specific_fields */
  var nbrLabel = nbrFull ? "Full" : _xrayOspfNbrWord(_xrayOspfNbrState(s));  /* nx_ospf_running_wording: None is shown as Down */
  var nbrColor = nbrFull ? "#39ff14" : _xrayOspfNbrColor(nbrLabel);
  // OSS dual-apex (triangle) nodes have two adjacencies: when the two peer states DIFFER (e.g. one
  // Down/recovering while the other is Full) show them per-peer, so a single "Neighbor: Full" (taken

  // (peers equal) and single-peer nodes (ccna) keep the one-line summary. Gated on window.xrayCore so
  // RCL keeps its exact single line (byte-identical).
  var _osTri = (typeof window !== "undefined" && window.xrayCore) ? window._triNodes : null;

  //   link is NOT OSPF-participating. Marker = iface_hellos (only OSPF-enabled ifaces; Q9 {"eth1":5}).
  //   peer iface (s[pk+"_iface"]) absent from iface_hellos => non-participating (r1<->r3 both no OSPF =
  //   "Down is a false alarm") => excluded. iface_hellos absent (old OSS/RCL) => all pass = no regression.
  var _osPeers = (_osTri && _osTri.left && _osTri.right) ? [_osTri.left, _osTri.right].filter(function(_pk) {
    if (!s.iface_hellos) return true;
    var _pif = s[_pk + "_iface"];
    return !_pif || Object.prototype.hasOwnProperty.call(s.iface_hellos, _pif);
  }) : [];
  var _osPerPeer = _osPeers.length >= 2 &&
    (s[_osPeers[0] + "_neighbor_state"] !== undefined || s[_osPeers[1] + "_neighbor_state"] !== undefined) &&
    s[_osPeers[0] + "_neighbor_state"] !== s[_osPeers[1] + "_neighbor_state"];
  if (Array.isArray(s.ospf_neighbors) && s.ospf_neighbors.length) {

    var _osHide = window._reOspfOpen ? "" : "display:none";
    lines.push({ text: '<span style="color:#aef5b0">&nbsp;&nbsp;neighbor</span>', cls: "re-ospf-nbr", style: _osHide });
    s.ospf_neighbors.forEach(function (_nb) {
      var _lbl = _escapeHtml(_nb.router_id || _nb.address || _nb.ip || "?");
      var _st = _nb.full ? "Full" : _xrayOspfNbrWord(_nb.state);
      var _sc = _xrayOspfNbrColor(_st, _nb.role);
      lines.push({ text: '<span style="color:#aef5b0">&nbsp;&nbsp;&nbsp;&nbsp;' + _lbl + _xrayNbrTag(_nb) /* nx_if_tag */ + '&nbsp;&nbsp;</span><span style="color:' + _sc + '">' + _escapeHtml(_st) + '</span>', cls: "re-ospf-nbr", style: _osHide });
    });
  } else if (_osPerPeer) {
    _osPeers.forEach(function(_pk) {
      var _ps = _xrayOspfNbrWord(s[_pk + "_neighbor_state"] || "None");
      var _pc = _xrayOspfNbrColor(_ps);
      lines.push({ text: "> Neighbor " + _escapeHtml(_pk) + ': <span style="color:' + _pc + '">' + _escapeHtml(_ps) + "</span>" });
    });
    if (lines._nxNoNbr) { lines.push(lines._nxNoNbr); lines._nxNoNbr = null; }   /* nx_ospf_nbr_own_list (2) */
  } else {
    lines.push({
      text: '> Neighbor: <span style="color:' + nbrColor + '">' + _escapeHtml(nbrLabel) + "</span>"
    });
    if (lines._nxNoNbr) { lines.push(lines._nxNoNbr); lines._nxNoNbr = null; }   /* nx_ospf_nbr_own_list (2) */
  }
  var lsdbSync = _xrayOspfLsdbSync(s, nbrFull);   /* nx_lsdb_sync_rfc2328 */
  var _lsdbT = _xrayOspfLsdbText(lsdbSync);
  lines.push({
    text: '> LSDB: <span style="color:' + _lsdbT[1] + '">' + _lsdbT[0] + "</span>"
  });
  /* nx_ospf_running_wording: Neighbor / LSDB only while OSPF is Running */
  if (_xrayOspfHeadKind(s, true) !== "run") lines = lines.filter(function (_l) { return !(/^> (Neighbor|LSDB)\b/.test(_l.text || "") || _l.cls === "re-ospf-nbr"); });
  // fault diagnostics — surface only the failing ones so the healthy view stays the clean 3 lines.
  if (s.rid_duplicate) {
    var _tgtRid = s.target_rid || s.r1_rid || "?", _peerRid = s.peer_rid || s.r2_rid || "?";
    lines.push({
      text: '> Router-ID: <span style="color:#ff4444">DUPLICATE (' + _escapeHtml(_tgtRid) + "=" + _escapeHtml(_peerRid) + ")</span>"
    });
  }
  if (s.timer_match === false) {
    lines.push({
      text: '> Hello timers: <span style="color:#ff4444">MISMATCH</span>'
    });
  }
  if (s.area_match === false) {
    lines.push({
      text: '> Area: <span style="color:#ff4444">MISMATCH</span>'
    });
  }
  if (s.is_passive) {
    lines.push({
      text: '> passive-interface: <span style="color:#ff4444">YES (Hello停止)</span>'
    });
  } else if (_xrayPassiveShownText(s)) lines.push({ text: _xrayPassiveShownText(s) });   /* nx_passive_shown */
  if (s.dr_rid || s.bdr_rid) {
    if (s.dr_rid) lines.push({
      text: '> DR: <span class="de-hl">' + _escapeHtml(s.dr_rid) + "</span>"
    });
    if (s.bdr_rid) lines.push({
      text: '> BDR: <span class="de-hl">' + _escapeHtml(s.bdr_rid) + "</span>"
    });
  }

  var _bnlR = _xrayBgpNoNbrLine(s); if (_bnlR) lines.push(_bnlR);   /* nx_bgp_no_nbr_mark */

  /* nx_ospf_re_ifaces (2026-10-07, q9): interface rows with UP/DOWN + IP, same as the BGP Routing Engine */
  var _ifsR = s.interfaces || {};
  Object.keys(_ifsR).forEach(function (ifn) {
    var info = _ifsR[ifn] || {};
    lines.push({ text: "> " + _escapeHtml(ifn) + (info.via ? " (" + _escapeHtml(info.via) + ")" : "") /* nx_re_via */ + ': <span style="color:' + (info.up ? "#39ff14" : "#ff4444") + '">' + (info.up ? "UP" : "DOWN") + '</span> <span class="de-dim">' + _escapeHtml(info.ip || "") + (info.unnumbered ? " (unnumbered)" : "") /* nx_re_unnumbered */ + _xrayIfTag(info) /* nx_if_tag */ + "</span>" });
  });

  lines = lines.concat(_xrayOspfIfLines(s));   /* nx_ospf_iface_panel (A) */
  lines = lines.map(function (_l) { if (_l && typeof _l.text === "string") { _l.text = _l.text.replace(/^&gt; /, "\u30fb ").replace(/^> /, "\u30fb "); } return _l; });
  return lines;
}

function xrayOspfDeepLines(s, opts) {
  if ((typeof window !== "undefined" && window.xrayCore) || (s.routing_table && s.routing_table.length)) return _xrayOspfRtSummaryLines(s);
  var rr = s.route_resolution || {};
  var ifaces = s.interfaces || {};
  var target = rr.target || opts && opts.target || "2.2.2.2";
  var lines = [];
  var h = xrayEvaluateState(s);
  lines.push({
    text: "[Routing Engine]",
    cls: "de-title"
  });
  var ospfLabel = h.ospfStatus || "";
  if (ospfLabel === "Running") {  /* nx_ospf_running_wording */
    lines.push({
      text: '> OSPF: <span class="de-hl">' + _escapeHtml(ospfLabel) + "</span>"
    });
  } else if (ospfLabel) {
    lines.push({
      text: '> OSPF: <span style="color:#ff8c00">' + _escapeHtml(ospfLabel) + "</span>"
    });
  }
  var ospfRunning = (ospfLabel === "Running");  /* nx_ospf_running_wording */
  if (ospfRunning) {
    var ns = s.neighbor_state || "None";
    if (_xrayOspfFull(s)) {  /* nx_ospf_full_helper: RE Neighbor builder (was ns/has_full=BGP-primary) */
      lines.push({
        text: '> Neighbor: <span class="de-hl">Full</span>'
      });
    } else {  /* nx_ospf_running_wording: None is shown as Down */
      lines.push({
        text: "> Neighbor: " + _xrayOspfNbrSpan(_xrayOspfNbrWord(ns))
      });
    }
  }
  if (ospfRunning) {
    var ns = s.neighbor_state || "None";
    if (_xrayOspfFull(s)) {  /* nx_ospf_full_helper: RE LSDB builder (was neighbor_state/has_full=BGP-primary) */
      lines.push({
        text: '> LSDB: <span class="de-hl">SYNCHRONIZED</span>'
      });
    } else {
      var nsLow = (ns || "").toLowerCase();
      var isExch = nsLow === "exchange" || nsLow === "loading";
      lines.push({
        text: '> LSDB: <span style="color:#ff8c00">' + (isExch ? "収集中" : "自装置のみ") + "</span>"
      });
    }
  }
  var showAll = !!(opts && opts.showAll);
  var init = showAll ? s : window._xrayInitialState || s;
  var currTimerOk = s.r1_hello === s.r2_hello;
  if (ospfRunning && (showAll || !(init.r1_hello === init.r2_hello) || currTimerOk !== (init.r1_hello === init.r2_hello))) {
    var timerColor = currTimerOk ? "#39ff14" : "#ff4444";
    lines.push({
      text: "> Hello: r1=" + _escapeHtml(s.r1_hello || "?") + "s r2=" + _escapeHtml(s.r2_hello || "?") + 's <span style="color:' + timerColor + '">' + (currTimerOk ? "MATCH" : "MISMATCH") + "</span>"
    });
  }
  var currAreaOk = !!s.area_match;
  if (ospfRunning && (showAll || !init.area_match || currAreaOk !== !!init.area_match)) {
    var areaColor = currAreaOk ? "#39ff14" : "#ff4444";
    lines.push({
      text: "> Area: r1=" + _escapeHtml(s.r1_area || "?") + " r2=" + _escapeHtml(s.r2_area || "?") + ' <span style="color:' + areaColor + '">' + (currAreaOk ? "MATCH" : "MISMATCH") + "</span>"
    });
  }
  var currPassiveOk = !s.is_passive;
  var _bnl = _xrayBgpNoNbrLine(s); if (_bnl) lines.push(_bnl);   /* nx_bgp_no_nbr_mark */
  if (ospfRunning && s.passive_shown && Array.isArray(s.passive_ifaces) && s.passive_ifaces.length) {
    /* nx_passive_shown (2026-10-20): passive is a state, not a fault - shown with its interfaces in the normal color in every lab */
    lines.push({ text: _xrayPassiveShownText(s) });
  } else
  if (ospfRunning && (showAll || !!init.is_passive || currPassiveOk !== !init.is_passive)) {
    var passiveColor = currPassiveOk ? "#39ff14" : "#ff4444";
    lines.push({
      text: '> passive-interface: <span style="color:' + passiveColor + '">' + (s.is_passive ? "YES (Hello停止)" : "NO") + "</span>"
    });
  }
  if (ospfRunning && s.has_redistribute !== undefined) {
    var currRedistOk = !!s.has_redistribute;
    if (showAll || !init.has_redistribute || currRedistOk !== !!init.has_redistribute) {
      if (s.has_redistribute) {
        var rmColor = s.route_map_status === "permit" ? "#39ff14" : "#ff4444";
        lines.push({
          text: '> redistribute: <span style="color:' + rmColor + '">' + _escapeHtml(s.route_map_status || "?") + "</span>"
        });
      } else {
        lines.push({
          text: '> redistribute: <span style="color:#ff4444">未設定</span>'
        });
      }
    }
  }
  if (s.is_advertiser) {
    var _lb = s.loopback || target;
    var _advArea = s.target_area || s.r2_area || "0";
    if (ospfRunning && s.advertises_loopback) {
      lines.push({
        text: '> Advertising <span class="de-hl">' + _escapeHtml(_lb) + "/32</span> (area " + _escapeHtml(_advArea) + ")"
      });
    } else {
      lines.push({
        text: "> Advertising " + _escapeHtml(_lb) + '/32: <span style="color:#ff4444">NO</span> (OSPF area0 に未広報)',
        style: "color:#ff6b35;font-weight:700"
      });
    }
    return lines;
  }
  if (s.dr_rid || s.bdr_rid) {
    lines.push({
      text: "───────────",
      cls: "dim"
    });
    if (s.dr_rid) lines.push({
      text: '> DR: <span class="de-hl">' + _escapeHtml(s.dr_rid) + "</span>"
    });
    if (s.bdr_rid) lines.push({
      text: '> BDR: <span class="de-hl">' + _escapeHtml(s.bdr_rid) + "</span>"
    });
    if (s.full_count !== undefined) lines.push({
      text: '> Full neighbors: <span class="de-hl">' + _escapeHtml(s.full_count) + "</span>"
    });
  }
  if (s.has_static && s.static_is_best) {
    lines.push({
      text: "───────────",
      cls: "dim"
    });
    lines.push({
      text: '> Route: <span style="color:#ff4444">STATIC ' + _escapeHtml(rr.matched_prefix || target) + "</span> (AD=1, best)",
      style: "color:#ff6b35;font-weight:700"
    });
    if (rr.next_hop) {
      var nhOk = s.ping_ok;
      var nhColor = nhOk ? "#39ff14" : "#ff4444";
      lines.push({
        text: '> Next-Hop: <span style="color:' + nhColor + '">' + _escapeHtml(rr.next_hop) + (nhOk ? "" : " (UNREACHABLE)") + "</span>"
      });
    }
    if (s.ospf_route_available) {
      lines.push({
        text: '> OSPF route: <span style="color:#78909c">存在するが AD=110 で不採用</span>',
        cls: "dim"
      });
    }
  } else if (rr.resolved) {
    lines.push({
      text: '> Route: <span class="de-hl">' + _escapeHtml((rr.protocol || "ospf").toUpperCase()) + " " + _escapeHtml(rr.matched_prefix || rr.target || target) + "</span>"
    });
    if (rr.next_hop) lines.push({
      text: '> Next-Hop: <span class="de-hl">' + _escapeHtml(rr.next_hop) + "</span>"
    });
  } else {
    lines.push({
      text: "> Route to " + _escapeHtml(target) + ': <span style="color:#ff4444">NONE</span>',
      style: "color:#ff6b35"
    });
  }
  var canFwd = s.has_static && s.static_is_best ? s.ping_ok : xrayCanForward(s);
  var actionColor = canFwd ? "#39ff14" : "#ff4444";
  lines.push({
    text: '> Action: <span style="color:' + actionColor + ';font-weight:700">' + (canFwd ? "FORWARD" : "DROP") + "</span>"
  });
  return lines;
}

function xrayTriangleOverlay(directFull, pingOk, faultActive, helloActive, faultHello) {
  if (faultActive === undefined) faultActive = !directFull;
  var tri = document.querySelector(".topo-triangle");
  if (!tri) return;
  var svg = tri.querySelector("svg");
  if (!svg) return;
  var cfg = window._xrayTriConfig;
  if (!cfg) return;
  var old = svg.querySelector("#tri-particles");
  if (old) old.parentNode.removeChild(old);
  if (!svg.querySelector("#tri-p-direct")) {
    var ns = "http://www.w3.org/2000/svg";
    var defs = svg.querySelector("defs") || document.createElementNS(ns, "defs");
    if (!defs.parentNode) svg.insertBefore(defs, svg.firstChild);
    var defsTmp = document.createElementNS(ns, "svg");
    defsTmp.innerHTML = '<filter id="tri-glow-o" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="4"/></filter>' + '<filter id="tri-glow-c" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="5"/></filter>' + '<path id="tri-p-direct" d="' + cfg.direct + '"/>' + '<path id="tri-p-direct-rev" d="' + cfg.directRev + '"/>' + '<path id="tri-p-detour" d="' + cfg.detour + '"/>' + '<path id="tri-p-detour-rev" d="' + cfg.detourRev + '"/>' + '<path id="tri-p-fault" d="' + (cfg.fault || cfg.direct) + '"/>' + '<path id="tri-p-fault-rev" d="' + (cfg.faultRev || cfg.directRev) + '"/>' + (cfg.hello ? '<path id="tri-p-hello" d="' + cfg.hello + '"/><path id="tri-p-hello-rev" d="' + cfg.helloRev + '"/>' : "");
    while (defsTmp.firstChild) defs.appendChild(defsTmp.firstChild);
  }
  function orb(r, fill, filter, dur, begin, pathId, kp, kt, oVals, oTms) {
    var s = '<circle r="' + r + '" fill="' + fill + '" opacity="0"' + (filter ? ' filter="url(#' + filter + ')"' : "") + ">";
    s += '<animateMotion dur="' + dur + 's" repeatCount="indefinite"' + (begin ? ' begin="' + begin + 's"' : "") + (kp ? ' keyPoints="' + kp + '" keyTimes="' + kt + '" calcMode="linear" fill="freeze"' : "") + '><mpath href="#' + pathId + '"/></animateMotion>';
    s += '<animate attributeName="opacity" values="' + oVals + '" keyTimes="' + oTms + '" dur="' + dur + 's" repeatCount="indefinite"' + (begin ? ' begin="' + begin + 's"' : "") + "/>";
    s += "</circle>";
    return s;
  }
  var p = '<g id="tri-particles">';
  if (faultActive) {
    p += "<g>";
    p += orb(4, "#ff8c00", null, 2.2, 0, "tri-p-fault", "0;1", "0;0.7", "0;0.9;0.9;0;0", "0;0.06;0.7;0.85;1");
    p += orb(5, "#ff8c00", "tri-glow-o", 2.2, 0, "tri-p-fault", "0;1", "0;0.7", "0;0.4;0.4;0;0", "0;0.06;0.7;0.85;1");
    p += orb(4, "#ff8c00", null, 2.2, 1.1, "tri-p-fault-rev", "0;1", "0;0.7", "0;0.9;0.9;0;0", "0;0.06;0.7;0.85;1");
    p += orb(5, "#ff8c00", "tri-glow-o", 2.2, 1.1, "tri-p-fault-rev", "0;1", "0;0.7", "0;0.4;0.4;0;0", "0;0.06;0.7;0.85;1");
    p += "</g>";
  }
  if (faultHello && !faultActive) {
    p += "<g>";
    p += orb(4, "#ff8c00", null, 3, 0, "tri-p-fault", "0;1", "0;0.6", "0;0.9;0.9;0.3;0", "0;0.06;0.55;0.7;1");
    p += orb(5, "#ff8c00", "tri-glow-o", 3, 0, "tri-p-fault", "0;1", "0;0.6", "0;0.4;0.4;0;0", "0;0.06;0.55;0.7;1");
    p += orb(4, "#ff8c00", null, 3, 1.5, "tri-p-fault-rev", "0;1", "0;0.6", "0;0.9;0.9;0.3;0", "0;0.06;0.55;0.7;1");
    p += orb(5, "#ff8c00", "tri-glow-o", 3, 1.5, "tri-p-fault-rev", "0;1", "0;0.6", "0;0.4;0.4;0;0", "0;0.06;0.55;0.7;1");
    p += "</g>";
  }
  if (helloActive && cfg.hello) {
    p += "<g>";
    p += orb(4, "#ff8c00", null, 3, 0, "tri-p-hello", "0;1", "0;0.6", "0;0.9;0.9;0.3;0", "0;0.06;0.55;0.7;1");
    p += orb(5, "#ff8c00", "tri-glow-o", 3, 0, "tri-p-hello", "0;1", "0;0.6", "0;0.4;0.4;0;0", "0;0.06;0.55;0.7;1");
    p += orb(4, "#ff8c00", null, 3, 1.5, "tri-p-hello-rev", "0;1", "0;0.6", "0;0.9;0.9;0.3;0", "0;0.06;0.55;0.7;1");
    p += orb(5, "#ff8c00", "tri-glow-o", 3, 1.5, "tri-p-hello-rev", "0;1", "0;0.6", "0;0.4;0.4;0;0", "0;0.06;0.55;0.7;1");
    p += "</g>";
  }
  if (!directFull && pingOk) {
    p += '<path d="' + cfg.detour + '" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="2" stroke-dasharray="8,6" style="animation:triRouteDash 1.5s linear infinite"/>';
    p += "<g>";
    p += orb(5, "#fff", null, 3.5, 0, "tri-p-detour", null, null, "0;1;1;1;0", "0;0.04;0.45;0.92;1");
    p += orb(7, "#fff", "tri-glow-c", 3.5, 0, "tri-p-detour", null, null, "0;0.5;0.5;0.5;0", "0;0.04;0.45;0.92;1");
    p += orb(4, "#b0bec5", null, 3.5, 1.7, "tri-p-detour-rev", null, null, "0;0.7;0.7;0.7;0", "0;0.04;0.45;0.92;1");
    p += "</g>";
  }
  if (directFull && pingOk) {
    p += '<path d="' + cfg.direct + '" fill="none" stroke="rgba(0,229,255,0.25)" stroke-width="2" stroke-dasharray="8,6" style="animation:triRouteDash 1.2s linear infinite"/>';
    p += "<g>";
    p += orb(5, "#00e5ff", null, 2, 0, "tri-p-direct", null, null, "0;1;1;0", "0;0.08;0.85;1");
    p += orb(7, "#00e5ff", "tri-glow-c", 2, 0, "tri-p-direct", null, null, "0;0.4;0.4;0", "0;0.08;0.85;1");
    p += orb(4, "#80deea", null, 2, 1, "tri-p-direct-rev", null, null, "0;0.8;0.8;0", "0;0.08;0.85;1");
    p += "</g>";
  }
  p += "</g>";
  var ns2 = "http://www.w3.org/2000/svg";
  var tmp = document.createElementNS(ns2, "svg");
  tmp.innerHTML = p;
  while (tmp.firstChild) {
    svg.appendChild(tmp.firstChild);
  }
}

function xrayTriangleOverlayReset() {
  var tri = document.querySelector(".topo-triangle");
  if (!tri) return;
  var g = tri.querySelector("#tri-particles");
  if (g) g.parentNode.removeChild(g);
}

function xrayTriDeepLines(s, opts) {
  if ((typeof window !== "undefined" && window.xrayCore) || (s.routing_table && s.routing_table.length)) return _xrayOspfRtSummaryLines(s);
  var lines = [];
  lines.push({
    text: "[Routing Engine]",
    cls: "de-title"
  });
  var rr = s.route_resolution || {};
  var ifaces = s.interfaces || {};
  var target = opts && opts.target || "3.3.3.3";
  var tName = opts.targetName || "r1";
  var pName = opts.primaryName || "r2";
  var sName = opts.secondaryName || "r3";
  var pFull = opts.primaryFull !== undefined ? !!opts.primaryFull : !!s.has_full;
  var pState = s[pName + "_neighbor_state"] || "None";
  var sFull = !!opts.secondaryFull;
  var sState = opts.secondaryState || "None";
  function _linkLine(linkName, nodeId, hasFull, nbrState, isStatic) {
    linkName = _escapeHtml(linkName);
    var ifName = s[nodeId + "_iface"] || "";
    var ifInfo = ifName ? ifaces[ifName] : null;
    var ifDown = ifInfo && !ifInfo.up;
    if (isStatic) {
      if (ifDown) {
        return {
          text: "> " + linkName + ' STATIC: <span style="color:#ff4444">link DOWN</span>'
        };
      }
      var nhOk = s.static_nh_valid !== undefined ? !!s.static_nh_valid : true;
      var nhColor = nhOk ? "#39ff14" : "#ff4444";
      return {
        text: "> " + linkName + ' STATIC: <span style="color:' + nhColor + '">' + (nhOk ? "NH Valid" : "NH UNREACHABLE") + "</span>"
      };
    }
    var color = hasFull ? "#39ff14" : nbrState !== "None" ? "#ff8c00" : "#ff4444";
    var label = hasFull ? "Full" : nbrState;
    return {
      text: "> " + linkName + ' OSPF: <span style="color:' + color + '">' + _escapeHtml(label) + "</span>"
    };
  }
  lines.push(_linkLine(tName + "-" + pName, pName, pFull, pState, !!opts.primaryStatic));
  lines.push(_linkLine(tName + "-" + sName, sName, sFull, sState, !!opts.secondaryStatic));
  var _ospfRunning = !!s.ospf_active_on_interface;
  if (_ospfRunning) {
    var _peerLbl = s.peer_id || "peer";
    if (s.rid_duplicate !== undefined) {
      var ridColor = s.rid_duplicate ? "#ff4444" : "#39ff14";
      var _tgtRid = s.target_rid || s.r1_rid || "?";
      var _peerRid = s.peer_rid || s.r2_rid || "?";
      var ridLabel = s.rid_duplicate ? "DUPLICATE (" + _tgtRid + "=" + _peerRid + ")" : "Unique";
      lines.push({
        text: '> Router-ID: <span style="color:' + ridColor + '">' + _escapeHtml(ridLabel) + "</span>"
      });
    }
    if (s.timer_match !== undefined) {
      var tmColor = s.timer_match ? "#39ff14" : "#ff4444";
      var _tgtHello = s.target_hello || s.r1_hello || "?";
      var _peerHello = s.peer_hello || s.r2_hello || "?";
      lines.push({
        text: "> Hello: " + _escapeHtml(tName) + "=" + _escapeHtml(_tgtHello) + "s " + _escapeHtml(_peerLbl) + "=" + _escapeHtml(_peerHello) + 's <span style="color:' + tmColor + '">' + (s.timer_match ? "MATCH" : "MISMATCH") + "</span>"
      });
    }
    if (s.area_match !== undefined) {
      var aColor = s.area_match ? "#39ff14" : "#ff4444";
      var _tgtArea = s.target_area || s.r1_area || "?";
      var _peerArea = s.peer_area || s.r2_area || "?";
      lines.push({
        text: "> Area: " + _escapeHtml(tName) + "=" + _escapeHtml(_tgtArea) + " " + _escapeHtml(_peerLbl) + "=" + _escapeHtml(_peerArea) + ' <span style="color:' + aColor + '">' + (s.area_match ? "MATCH" : "MISMATCH") + "</span>"
      });
    }
    if (s.is_passive !== undefined && s.is_passive) {
      lines.push({
        text: '> passive-interface: <span style="color:#ff4444">YES (Hello停止)</span>'
      });
    } else if (_xrayPassiveShownText(s)) lines.push({ text: _xrayPassiveShownText(s) });   /* nx_passive_shown */
  }
  lines.push({
    text: "───────────",
    cls: "dim"
  });
  Object.keys(ifaces).forEach(function(ifn) {
    var info = ifaces[ifn];
    lines.push({
      text: "> " + _escapeHtml(ifn) + (info.via ? " (" + _escapeHtml(info.via) + ")" : "") /* nx_re_via */ + ': <span style="color:' + (info.up ? "#39ff14" : "#ff4444") + '">' + (info.up ? "UP" : "DOWN") + '</span> <span class="de-dim">' + _escapeHtml(info.ip || "") + (info.unnumbered ? " (unnumbered)" : "") /* nx_re_unnumbered */ + _xrayIfTag(info) /* nx_if_tag */ + "</span>"
    });
  });
  if (rr.resolved) {
    lines.push({
      text: '> Route: <span class="de-hl">' + _escapeHtml((rr.protocol || "ospf").toUpperCase()) + " " + _escapeHtml(rr.matched_prefix || target) + "</span>"
    });
    if (rr.next_hop) {
      var _nhIfUp = !rr.out_iface || ifaces[rr.out_iface] && ifaces[rr.out_iface].up;
      var _nhUnreach = !!_nhIfUp && !xrayCanForward(s);
      lines.push({
        text: "> Next-Hop: <span " + (_nhUnreach ? 'style="color:#ff4444"' : 'class="de-hl"') + ">" + _escapeHtml(rr.next_hop) + (_nhUnreach ? " (UNREACHABLE)" : "") + "</span>"
      });
    }
  } else {
    lines.push({
      text: "> Route to " + _escapeHtml(target) + ': <span style="color:#ff4444">NONE</span>',
      style: "color:#ff6b35"
    });
  }
  var canFwd = xrayCanForward(s);
  var actionColor = canFwd ? "#39ff14" : "#ff4444";
  lines.push({
    text: '> Action: <span style="color:' + actionColor + ';font-weight:700">' + (canFwd ? "FORWARD" : "DROP") + "</span>"
  });
  return lines;
}


if (typeof window !== "undefined" && !window._xrayReBgpToggle) { window._xrayReBgpToggle = function () { window._reBgpOpen = !window._reBgpOpen; try { document.querySelectorAll(".re-bgp-nbr").forEach(function (n) { n.style.display = window._reBgpOpen ? "" : "none"; }); var _i = document.querySelector(".re-bgp-ind"); if (_i) _i.textContent = window._reBgpOpen ? "\u25bc" : "\u25b6"; } catch (e) {} }; }
function xrayBgpDeepLines(s, opts) {
  var rr = s.route_resolution || {};
  var ifaces = s.interfaces || {};
  var target = rr.target || opts && opts.target || "8.8.8.8";
  var lines = [];
  var h = window._lastXrayHierarchy || xrayEvaluateState(s);
  lines.push({
    text: "[Routing Engine]",
    cls: "de-title"
  });
  if ((typeof window !== "undefined" && window.xrayCore) || (s.routing_table && s.routing_table.length)) lines = lines.concat(_xrayWrongLines(s)).concat(_xrayDiffLines(s));   /* nx_re_wrong_first / nx_state_diff_page: live pages only */

  var _nbAgg = (function () { if (!Array.isArray(s.bgp_neighbors) || !s.bgp_neighbors.length) return ""; var _c = {}, _any = false; s.bgp_neighbors.forEach(function (_n) { if (_n.state) { _any = true; _c[_n.state] = (_c[_n.state] || 0) + 1; } }); if (!_any) return ""; return Object.keys(_c).map(function (_k) { /* oss_nbagg_per_state_color */ return '<span style="color:' + (/establ/i.test(_k) ? '#a855f7' : '#ffb74d') + '">' + _escapeHtml(_k) + " " + _c[_k] + '</span>'; }).join(", "); })();
  if (s.r2_established !== undefined || s.r3_established !== undefined) {
    if (_nbAgg) {

      lines.push({
        text: '<span class="re-bgp-head" style="cursor:pointer" onclick="window._xrayReBgpToggle && window._xrayReBgpToggle()"><span class="re-bgp-ind">' + (window._reBgpOpen ? "\u25bc" : "\u25b6") + '</span> BGP: ' + _nbAgg + "</span>"
      });
    } else {
    if (s.r2_established !== undefined) {
      var r2Color = s.r2_established ? "#a855f7" : "#ff4444";
      lines.push({
        text: '> r2 BGP: <span style="color:' + r2Color + '">' + (s.r2_established ? "Established" : "Down") + "</span>"
      });
    }
    if (s.r3_established !== undefined) {
      var r3Color = s.r3_established ? "#a855f7" : "#ff4444";
      lines.push({
        text: '> r3 BGP: <span style="color:' + r3Color + '">' + (s.r3_established ? "Established" : "Down") + "</span>"
      });
    }
    }
  } else if (s.is_established || h.bgpEstablished) {
    lines.push({
      text: (_nbAgg ? '<span class="re-bgp-head" style="cursor:pointer" onclick="window._xrayReBgpToggle && window._xrayReBgpToggle()"><span class="re-bgp-ind">' + (window._reBgpOpen ? "\u25bc" : "\u25b6") + '</span> BGP: ' + _nbAgg + '</span>' : '> BGP: <span style="color:#a855f7">' + "Established" + "</span>")
    });
  } else if (_nbAgg) {
    /* nx_bgp_nbr_fold_any_state (2026-10-06, q13): a BGP session that is NOT Established also gets
       the foldable neighbor list (closed by default) - e.g. "BGP: Connect 1" opens to the peer IP / AS /
       state / Up/Down / PfxRcd, so a mistyped neighbor address can be spotted from the DeepDive. */
    lines.push({
      text: '<span class="re-bgp-head" style="cursor:pointer" onclick="window._xrayReBgpToggle && window._xrayReBgpToggle()"><span class="re-bgp-ind">' + (window._reBgpOpen ? "\u25bc" : "\u25b6") + '</span> BGP: ' + _nbAgg + "</span>"
    });
  } else if (s.bgp_state || (h.bgpStatus && h.bgpStatus !== "?")) {
    lines.push({
      text: '> BGP: <span style="color:#ff4444">' + _escapeHtml(s.bgp_state || h.bgpStatus) + "</span>",
      style: "color:#ff6b35;font-weight:700"
    });
  } else {   /* the state is not in the data: "?" without the fault colour */
    lines.push({
      text: '> BGP: <span class="de-dim">?</span>'
    });
  }

  if (Array.isArray(s.bgp_neighbors) && s.bgp_neighbors.length) {
    var _nbHide = window._reBgpOpen ? "" : "display:none";
    lines.push({ text: '<span style="color:#aef5b0">&nbsp;&nbsp;neighbor</span>', cls: "re-bgp-nbr", style: _nbHide });
    s.bgp_neighbors.forEach(function (_nb) {
      var _kind = _nb.ibgp ? "iBGP" : "eBGP";
      var _kc = _nb.ibgp ? "#7facc9" : "#ffb74d";
      /* nx_nbr_device_name: an unnumbered BGP neighbor's "ip" is its own out-interface (no neighbor IP) -
         "eth1" names nothing to a learner; add the peer_links device name when exactly one is known. */
      var _nbIp = (s.interfaces && Object.prototype.hasOwnProperty.call(s.interfaces, _nb.ip)) ? (function () {
        var dev = _xrayIfaceDevice(s, _nb.ip); return dev ? dev + " (" + _nb.ip + ")" : _nb.ip;
      })() : _nb.ip;
      lines.push({ text: '<span style="color:#aef5b0">&nbsp;&nbsp;&nbsp;&nbsp;' + _escapeHtml(_nbIp) + '&nbsp;&nbsp;AS ' + _escapeHtml(_nb.remote_as) + ' </span><span style="color:' + _kc + '">(' + _kind + ')</span>', cls: "re-bgp-nbr", style: _nbHide });
      if (_nb.state) { var _sc = /establ/i.test(_nb.state) ? "#a855f7" : "#ffb74d"; var _ud = (_nb.up_down != null ? '&nbsp;&nbsp;<span style="color:#9ab">Up/Down</span> ' + _escapeHtml(_nb.up_down) : '') + (_nb.pfx_rcvd != null ? '&nbsp;&nbsp;<span style="color:#9ab">PfxRcd</span> ' + _escapeHtml(_nb.pfx_rcvd) : ''); /* nx_bgp_nbr_fold_any_state */ lines.push({ text: '<span style="color:' + _sc + '">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;' + _escapeHtml(_nb.state) + '</span>', cls: "re-bgp-nbr", style: _nbHide }); if (_ud) lines.push({ text: '&nbsp;&nbsp;&nbsp;' + _ud, cls: "re-bgp-nbr", style: _nbHide }); /* nx_bgp_nbr_detail_line2 (2026-10-06): Up/Down + PfxRcd on their own indented line = no wrap to the left edge */ }
    });
  }
  if (s.pfx_rcvd !== undefined) {
    lines.push({
      text: '> Prefixes received: <span class="de-hl">' + _escapeHtml(s.pfx_rcvd) + "</span>"
    });
  }

  var _reCxCfg = window._scenarioConfig || {};
  var _reCxSt = window._lastXrayState || s;
  _reCxSt = _xrayOspfWithMissingNbrs(_reCxSt);   /* rcl-ospf-nbr-missing-20261013 */
  var _reCx = !!(_reCxCfg.xray && _reCxCfg.xray.deep_coexist_ospf) && !!(_reCxSt.ospf_configured || _reCxSt.neighbor_state || _reCxSt.has_full || _reCxSt.ospf_active_on_interface);
  if (_reCx) {

    var _reNbr = _reCxSt.ospf_neighbor_state || (_reCxSt.ospf_neighbor_full ? "Full" : "None");
    var _reFull = !!(_reCxSt.ospf_neighbor_full || _reCxSt.ospf_neighbor_state === "Full");
    var _reStat = _xrayOspfHeadWord(_reCxSt);  /* nx_ospf_running_wording */
    var _reCol = _reFull ? "#39ff14" : (_reCxSt.ospf_active_on_interface ? "#ff8c00" : "#888");
    if (Array.isArray(_reCxSt.ospf_neighbors)) {

      var _cxFullAny = _reCxSt.ospf_neighbors.some(function (_n) { return _n.full || _n.state === "Full"; }) || _reFull;
      var _cxOsUp = !!(_reCxSt.ospf_configured || _reCxSt.ospf_active_on_interface);
      var _cxOsState = _reStat;
      if (_cxOsState) lines.push({ text: '<span class="re-ospf-head" style="cursor:pointer" onclick="window._xrayReOspfToggle && window._xrayReOspfToggle()"><span class="re-ospf-ind">' + (window._reOspfOpen ? "\u25bc" : "\u25b6") + '</span> OSPF: <span style="color:' + _xrayOspfHeadColor(_cxOsState) + '">' + _escapeHtml(_cxOsState) + '</span></span>' }); _xrayOspfNbrSummaryPush(lines, _reCxSt, true);
      if (_reCxSt.ospf_neighbors.length) {
        var _cxHide = window._reOspfOpen ? "" : "display:none";
        lines.push({ text: '<span style="color:#aef5b0">&nbsp;&nbsp;neighbor</span>', cls: "re-ospf-nbr", style: _cxHide });
        _reCxSt.ospf_neighbors.forEach(function (_nb) {
          var _lbl = _escapeHtml(_nb.router_id || _nb.address || _nb.ip || "?");
          var _st = _nb.full ? "Full" : _xrayOspfNbrWord(_nb.state);
          var _sc = _xrayOspfNbrColor(_st, _nb.role);
          lines.push({ text: '<span style="color:#aef5b0">&nbsp;&nbsp;&nbsp;&nbsp;' + _lbl + _xrayNbrTag(_nb) /* nx_if_tag */ + '&nbsp;&nbsp;</span><span style="color:' + _sc + '">' + _escapeHtml(_st) + '</span>', cls: "re-ospf-nbr", style: _cxHide });
        });
      }
      if (lines._nxNoNbr) { lines.push(lines._nxNoNbr); lines._nxNoNbr = null; }   /* nx_ospf_nbr_own_list (2): BGP + OSPF too (the empty list left the line out) */
    } else {
    if (_reStat) lines.push({text: '> OSPF: <span style="color:' + _xrayOspfHeadColor(_reStat) + '">' + _escapeHtml(_reStat) + '</span>'});
    if (_reStat === "Running") lines.push({text: '> Neighbor: ' + (_reFull ? '<span style="color:#39ff14">Full</span>' : _xrayOspfNbrSpan(_xrayOspfNbrWord(_reNbr)))});
    if (lines._nxNoNbr) { lines.push(lines._nxNoNbr); lines._nxNoNbr = null; }   /* nx_ospf_nbr_own_list (2) */
    }
    if (_reStat === "Running") {
      /* nx_lsdb_own_role: aligned with the main DeepDive LSDB line (_xrayOspfLsdbSync) - an array of neighbors gets the
         same role-aware 4-way answer; the scalar form (no role data at all) keeps its original 3-way answer unchanged. */
      var _reLsdbSync = Array.isArray(_reCxSt.ospf_neighbors) ? _xrayOspfLsdbSync(_reCxSt, _reFull) : (_reFull ? "synced" : (_reCxSt.ospf_active_on_interface ? "syncing" : "none"));
      var _reLsdbWord = _reLsdbSync === "synced" ? "SYNCHRONIZED" : _reLsdbSync === "unknown" ? "?" : _reLsdbSync === "none" ? "\u2014" : "SYNCING";
      lines.push({text: '> LSDB: <span style="color:' + (_reLsdbSync === "synced" ? "#39ff14" : "#888") + '">' + _reLsdbWord + '</span>'});
    }
  }
  Object.keys(ifaces).forEach(function(name) {
    var info = ifaces[name];
    if (!info.up && !info.ip) return;
    lines.push({
      text: "> " + _escapeHtml(name) + (info.via ? " (" + _escapeHtml(info.via) + ")" : "") /* nx_re_via */ + ': <span style="color:' + (info.up ? "#39ff14" : "#ff4444") + '">' + (info.up ? "UP" : "DOWN") + '</span> <span class="de-dim">' + _escapeHtml(info.ip || "") + (info.unnumbered ? " (unnumbered)" : "") /* nx_re_unnumbered */ + _xrayIfTag(info) /* nx_if_tag */ + "</span>"
    });
  });
  var init = window._xrayInitialState || s;
  if (s.neighbor_ip !== undefined) {
    var initNbOk = !!init.neighbor_correct;
    var currNbOk = !!s.neighbor_correct;
    if (!initNbOk || currNbOk !== initNbOk) {
      var nbColor = currNbOk ? "#39ff14" : "#ff4444";
      lines.push({
        text: '> Neighbor: <span style="color:' + nbColor + '">' + _escapeHtml(s.neighbor_ip || "?") + "</span>" + (s.r2_actual_ip && !currNbOk ? ' <span class="de-dim">(actual: ' + _escapeHtml(s.r2_actual_ip) + ")</span>" : "")
      });
    }
  }
  if (s.has_update_source !== undefined) {
    var initUsOk = !!init.has_update_source;
    var currUsOk = !!s.has_update_source;
    if (!initUsOk || currUsOk !== initUsOk) {
      var usColor = currUsOk ? "#39ff14" : "#ff4444";
      lines.push({
        text: '> update-source: <span style="color:' + usColor + '">' + (s.has_update_source ? "設定済み" : "未設定") + "</span>"
      });
    }
  }
  if (s.has_next_hop_self !== undefined) {
    var initNhsOk = !!init.has_next_hop_self;
    var currNhsOk = !!s.has_next_hop_self;
    if (!initNhsOk || currNhsOk !== initNhsOk) {
      var nhsColor = currNhsOk ? "#39ff14" : "#ff4444";
      lines.push({
        text: '> next-hop-self: <span style="color:' + nhsColor + '">' + (s.has_next_hop_self ? "設定済み" : "未設定") + "</span>"
      });
      if (s.bgp_next_hop) lines.push({
        text: '> BGP NH: <span class="de-dim">' + _escapeHtml(s.bgp_next_hop) + "</span>"
      });
    }
  }
  if (s.prefix_list_deny !== undefined) {
    var initPlOk = !init.prefix_list_deny;
    var currPlOk = !s.prefix_list_deny;
    if (!initPlOk || currPlOk !== initPlOk) {
      var plColor = currPlOk ? "#39ff14" : "#ff4444";
      lines.push({
        text: '> prefix-list: <span style="color:' + plColor + '">' + (s.prefix_list_deny ? "DENY (ブロック中)" : "permit") + "</span>"
      });
    }
  }
  if (s.max_prefix_limit !== undefined) {
    var initMpOk = (init.pfx_rcvd || 0) <= (init.max_prefix_limit || 999);
    var currMpOk = (s.pfx_rcvd || 0) <= (s.max_prefix_limit || 999);
    if (!initMpOk || currMpOk !== initMpOk) {
      lines.push({
        text: '> max-prefix: <span class="de-dim">' + _escapeHtml(s.max_prefix_limit) + "</span>"
      });
    }
  }
  if (s.r2_lp !== undefined || s.r3_lp !== undefined) {
    var initBestPath = init.best_path_via || "";
    var currBestPath = s.best_path_via || "";
    if (initBestPath !== currBestPath || !initBestPath) {
      lines.push({
        text: "> LP: r2=" + _escapeHtml(s.r2_lp || "?") + " r3=" + _escapeHtml(s.r3_lp || "?") + (s.best_path_via ? ' <span class="de-hl">best via ' + _escapeHtml(s.best_path_via) + "</span>" : "")
      });
    }
  }
  // Per-prefix Route / Next-Hop / Action lines are kept ONLY for RCL BGP Q states (no live routing_table).
  // When a live routing_table is present (containerlab/collector), these per-prefix details are redundant
  // with the BGP Table + Best-Path Decision panels, so the RE stays a compact state summary (same policy
  // as the OSPF RE simplification). routing_table-less states fall through unchanged = byte-identical / zero
  // regression for RCL BGP.
  if (!((typeof window !== "undefined" && window.xrayCore) || (s.routing_table && s.routing_table.length))) {
    if (rr.resolved) {
      lines.push({
        text: '> Route: <span class="de-hl">' + _escapeHtml((rr.protocol || "bgp").toUpperCase()) + " " + _escapeHtml(rr.matched_prefix || rr.target || target) + "</span>"
      });
      if (rr.next_hop) lines.push({
        text: '> Next-Hop: <span class="de-hl">' + _escapeHtml(rr.next_hop) + "</span>"
      });
    } else {
      lines.push({
        text: "> Route to " + _escapeHtml(target) + ': <span style="color:#ff4444">NONE</span>',
        style: "color:#ff6b35"
      });
    }
    var canFwd = xrayCanForward(s);
    var actionColor = canFwd ? "#39ff14" : "#ff4444";
    lines.push({
      text: '> Action: <span style="color:' + actionColor + ';font-weight:700">' + (canFwd ? "FORWARD" : "DROP") + "</span>"
    });
  }

  lines = lines.map(function (_l) { if (_l && typeof _l.text === "string") { _l.text = _l.text.replace(/^&gt; /, "\u30fb ").replace(/^> /, "\u30fb "); } return _l; });
  return lines;
}

var _xrayFetching = false;

function _xrayGetTargetIds() {
  var cfg = window._scenarioConfig || {};
  var xrayDt = cfg.xray && cfg.xray.deep_targets || null;
  if (Array.isArray(xrayDt) && xrayDt.length > 0) return xrayDt.slice();
  var ids = (cfg.nodes || []).filter(function(n) {
    return n.target;
  }).map(function(n) {
    return n.id;
  });
  if (ids.length > 0) return ids;
  var fb = (window._xrayTargetNode || "topo-node-r1").replace("topo-node-", "");
  return [ fb ];
}


var _RCL_FB_BADGE_HREF = "https://routecrushlab.com/?ref=network-xray&utm_source=network-xray&utm_medium=oss_embed&utm_campaign=funnel_back&utm_content=xray";
function _xrayEnsureFbBadge() {
  if (typeof window === "undefined" || typeof document === "undefined" || !window.xrayCore) return;


  if (window.xraySkinEditor) { document.querySelectorAll(".rcl-fb-badge").forEach(function (_sb) { try { _sb.remove(); } catch (e) {} }); return; }
  if (!document.getElementById("rcl-fb-badge-css")) {
    var st = document.createElement("style");
    st.id = "rcl-fb-badge-css";









    st.textContent = ".rcl-fb-badge{position:absolute;right:14px;bottom:12px;z-index:60;display:none;align-items:center;gap:7px;font:400 12px/1 ui-monospace,Menlo,Consolas,monospace;text-decoration:none;color:#6f8291;transition:color .18s ease;pointer-events:auto}body.is-xray-deep .rcl-fb-badge{display:inline-flex}.rcl-fb-badge img{width:18px;height:18px;border-radius:4px;display:block;filter:saturate(.5) brightness(.9);transition:filter .18s ease}.rcl-fb-badge b{font-weight:400}.rcl-fb-badge:hover{color:#fff}.rcl-fb-badge:hover img{filter:none}";
    (document.head || document.documentElement).appendChild(st);
  }
  var roots = document.querySelectorAll(".topology");
  for (var i = 0; i < roots.length; i++) {
    var root = roots[i];
    if (root.querySelector(".rcl-fb-badge")) continue;
    try { if (window.getComputedStyle(root).position === "static") root.style.position = "relative"; } catch (e) {}
    var a = document.createElement("a");
    a.className = "rcl-fb-badge";
    /* nx_badge_lang (2026-10-24): the RCL link opens in the page's language (English unless the page is Japanese); re-read on click
       so it follows the EN / JA toggle */
    a.href = _RCL_FB_BADGE_HREF + "&lang=" + (_xrayOspfIfJa() ? "ja" : "en");   /* the page language as the page shows it (html lang or the switch) */
    a.addEventListener("click", function () { this.href = _RCL_FB_BADGE_HREF + "&lang=" + (_xrayOspfIfJa() ? "ja" : "en"); });
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = 'Powered by RouteCrushLab';   /* nx_powered_by_text (2026-11-05): a small text link, no logo */
    root.appendChild(a);
  }
  _xrayPositionFbBadge();

  try { requestAnimationFrame(function () { requestAnimationFrame(_xrayPositionFbBadge); }); } catch (e) { try { setTimeout(_xrayPositionFbBadge, 120); } catch (e2) {} }

  try {
    var _deB = document.querySelector(".xray-deep-engine");
    if (window.ResizeObserver && _deB && !_deB._rclFbRO) {
      _deB._rclFbRO = new ResizeObserver(function () { _xrayPositionFbBadge(); });
      _deB._rclFbRO.observe(_deB);
    }
  } catch (e) {}
  if (typeof window !== "undefined" && !window._rclFbResizeBound) {
    window._rclFbResizeBound = true;
    try { window.addEventListener("resize", _xrayPositionFbBadge); } catch (e) {}
  }
}




function _xrayPositionFbBadge() {
  try {
    var badge = document.querySelector(".rcl-fb-badge");
    var de = document.querySelector(".xray-deep-engine");
    if (!badge || !de || !de.offsetHeight) return;
    var _bpar = badge.parentElement;  /* nx_fb_badge_rect: rendered rects (offsetHeight ignores transform) */
    if (_bpar && de.getBoundingClientRect && _bpar.getBoundingClientRect) {
      badge.style.top = Math.round(de.getBoundingClientRect().bottom - _bpar.getBoundingClientRect().top - (_bpar.clientTop || 0) + 14) + "px";
    } else {
      badge.style.top = (de.offsetTop + de.offsetHeight + 14) + "px";
    }
    badge.style.bottom = "auto";
  } catch (e) {}
}
if (typeof window !== "undefined") { window._xrayEnsureFbBadge = _xrayEnsureFbBadge; window._xrayPositionFbBadge = _xrayPositionFbBadge; }

function xrayRenderTopology(config) {
  try { _xrayEnsureFbBadge(); } catch (_bE) {}   // fb badge: persistent root (.topology) idempotent append
  var nodes = config.nodes || [];
  var type = config.topology_type || "linear_2node";
  var xray = config.xray || {};
  if (config.skin) {
    xraySetSkin(config.skin);
  } else if (!document.getElementById("xray-skin-vars")) {
    _xrayApplySkinColors(window._xrayActiveSkin);
  }
  if (type === "triangle") {
    return _xrayRenderTriangleTopology(config);
  }
  if (config.layout === "inverted_v" && nodes.length >= 3) {
    return _xrayRenderInvertedVTopology(config);
  }
  var _nodeNets = config.networks || config.topology && config.topology.networks || [];
  function _nodeIsUnnumbered(nodeId) {
    return _nodeNets.some(function(nw) {
      return nw.unnumbered && (nw.members || []).some(function(m) {
        return (m.node || m) === nodeId;
      });
    });
  }
  var html = "";
  for (var i = 0; i < nodes.length; i++) {
    var n = nodes[i];
    var cls = n.type === "server" ? "server" : n.type === "isp" ? "isp" : "router";
    if (n.target) cls += " target";
    var nodeId = _escapeHtml(n.id);
    html += '<div class="topo-node" id="topo-node-' + nodeId + '">';
    var _dotHtml = !n.target ? ' <span class="xray-link-dot" data-node="' + nodeId + '" style="width:8px;height:8px;border-radius:50%;margin-left:6px;vertical-align:middle;background:#39ff14;box-shadow:0 0 4px rgba(57,255,20,0.6)"></span>' : "";
    // an unnumbered peer has no address to ever fill this placeholder with (nothing is patched in for
    // a peer box - see xrayApplyHierarchy, which only ever patches the target's own). The row itself
    // (not just its text) is a padded, backgrounded div, so leaving it in with empty text draws an
    // empty band - the whole row is left out instead. The target keeps "..." here unconditionally -
    // its own patch always overwrites it regardless.
    var _skipIfaceRow = !n.target && _nodeIsUnnumbered(n.id);
    var _ifaceRow = _skipIfaceRow ? "" : '<div class="topo-iface"><span class="label">...</span>' + _dotHtml + "</div>";
    if (n.readonly) {
      html += '<div class="topo-box ' + cls + '" style="position:relative" data-name="' + nodeId + '">';
      html += "<h4>" + nodeId + "</h4>";
      html += '<div class="role">' + _escapeHtml(n.role || "") + "</div>";
      if (n.loopback) {
        html += '<div class="topo-iface"><span class="label">Lo:</span> <span class="ip">' + _escapeHtml(n.loopback) + "</span>" + _dotHtml + "</div>";
      }
      html += _ifaceRow;
      html += '<div class="terminal-hint" style="color:#e74c3c">🔒 アクセス不可</div>';
    } else {
      var ttydPath = n.ttyd_path ? _escapeHtml(n.ttyd_path) : nodeId;
      html += '<a href="ttyd/' + ttydPath + '/" target="_blank" class="topo-box-link" id="' + nodeId + '-box-link">';
      html += '<div class="topo-box ' + cls + '" style="position:relative" data-name="' + nodeId + '">';
      html += "<h4>" + nodeId + "</h4>";
      html += '<div class="role">' + _escapeHtml(n.role || "") + "</div>";
      if (n.loopback) {
        html += '<div class="topo-iface"><span class="label">Lo:</span> <span class="ip">' + _escapeHtml(n.loopback) + "</span>" + _dotHtml + "</div>";
      }
      html += _ifaceRow;
      html += '<div class="terminal-hint">Click to open terminal</div>';
    }
    html += '<div class="xray-ospf-unit"><div class="xray-ospf-dot"></div></div>';
    if (n.target) {
      html += '<div class="xray-logic xray-initial" id="xray-' + nodeId + '-initial"></div>';
      html += '<div class="xray-logic xray-cleared" id="xray-' + nodeId + '-cleared"></div>';
    } else {
      html += '<div class="xray-logic"></div>';
    }
    if (n.readonly) {
      html += "</div>";
    } else {
      html += "</div></a>";
    }
    if (n.target) html += '<div class="topo-target-label">★ 調査対象</div>';
    html += "</div>";
    if (i < nodes.length - 1) {
      var _nets = config.networks || config.topology && config.topology.networks || [];
      var linkName = "net-link";
      var _isUnnumberedLink = false;
      var _n1 = n.id, _n2 = nodes[i + 1].id;
      for (var _li = 0; _li < _nets.length; _li++) {
        var _members = (_nets[_li].members || []).map(function(m) {
          return m.node || m;
        });
        if (_members.indexOf(_n1) !== -1 && _members.indexOf(_n2) !== -1) {
          linkName = _nets[_li].name;
          _isUnnumberedLink = !!_nets[_li].unnumbered;
          break;
        }
      }
      if (linkName === "net-link" && nodes.length > 2) linkName = "net-" + n.id + nodes[i + 1].id;
      linkName = _escapeHtml(linkName);
      html += '<div class="topo-link" data-net="' + linkName + '">';
      html += '<div class="topo-link-line"></div>';
      html += '<div class="topo-link-pipe" data-net="' + linkName + '"></div>';
      html += '<div class="topo-link-pipe pipe-inner" data-net="' + linkName + '"></div>';
      html += '<div class="topo-link-label">' + (_isUnnumberedLink ? "(unnumbered)" : linkName) + "</div>";
      html += '<div class="topo-link-subnet" id="topo-subnet-' + linkName.replace("net-", "") + '">' + (_isUnnumberedLink ? "" : "...") + '</div>';
      html += "</div>";
    }
  }
  html += '<div class="xray-packet-orb" id="xray-orb1"></div>';
  html += '<div class="xray-packet-orb orb2" id="xray-orb2"></div>';
  html += '<div class="xray-hello-container">';
  html += '<div class="xray-hello-pkt"></div><div class="xray-hello-pkt"></div>';
  html += "</div>";
  html += '<div class="xray-spark-container">';
  html += '<div class="xray-spark"></div><div class="xray-spark"></div><div class="xray-spark"></div><div class="xray-spark"></div>';
  html += "</div>";
  html += '<div class="xray-spark-container" style="animation-delay:1.25s">';
  html += '<div class="xray-spark"></div><div class="xray-spark"></div><div class="xray-spark"></div><div class="xray-spark"></div>';
  html += "</div>";
  html += '<div class="xray-lsa-container" id="xray-lsa-container"></div>';
  html += '<div class="xray-ospf-tunnel">';
  html += '<div class="xray-tunnel-portal entry"></div><div class="xray-tunnel-portal exit"></div>';
  html += '<div class="xray-tunnel-body">';
  html += '<div class="xray-tunnel-wall top"></div><div class="xray-tunnel-wall bot"></div>';
  html += '<div class="xray-tunnel-fill"></div>';
  for (var r = 10; r <= 90; r += 10) html += '<div class="xray-tunnel-ring" style="left:' + r + '%"></div>';
  html += "</div>";
  html += '<div class="xray-tunnel-label">&#9670; FULL &#8212; OSPF ADJACENCY &#9670;</div>';
  html += "</div>";
  html += '<div class="xray-ping-orb"></div><div class="xray-ping-orb p2"></div>';
  var targetNode = nodes.find(function(n) {
    return n.target;
  }) || nodes[0];
  var _holoProto = xray.protocol === "static" ? "Routing Engine" : xray.protocol === "bgp" ? "BGP Process" : "OSPF Process";
  html += '<div class="xray-holo-panel" id="xray-holo-panel">';
  html += '<div class="title">[' + _holoProto + " &#8212; " + _escapeHtml(targetNode.id) + "]</div>";
  html += '<div id="xray-holo-body"></div>';
  html += "</div>";
  html += '<div class="xray-fib-entry" id="xray-fib-entry"></div>';
  html += '<div class="xray-flash-scene" id="xray-flash-scene"></div>';
  return html;
}

function _xrayRenderTriangleTopology(config) {
  var nodes = config.nodes || [];
  var nets = config.networks || [];
  if (nodes.length < 3) return '<div style="color:#78909c;text-align:center;padding:40px">Triangle topology requires 3 nodes</div>';
  function nodeIsUnnumbered(nodeId) {
    return nets.some(function(nw) {
      return nw.unnumbered && (nw.members || []).some(function(m) {
        return (m.node || m) === nodeId;
      });
    });
  }
  function nodeHtml(n) {
    var cls = "router";
    if (n.target) cls += " target";
    var nodeId = _escapeHtml(n.id);
    // an unnumbered peer has no address to ever fill this placeholder with - see the comment at the
    // equivalent spot in the default-linear renderer above. The row is a padded, backgrounded div, so
    // leaving it in with empty text draws an empty band - the whole row is left out instead.
    var ifaceRow = (!n.target && nodeIsUnnumbered(n.id)) ? "" : '<div class="topo-iface"><span class="label">...</span></div>';
    var h = '<div class="topo-node" id="topo-node-' + nodeId + '">';
    if (n.readonly) {
      h += '<div class="topo-box ' + cls + '" style="position:relative" data-name="' + nodeId + '">';
      h += "<h4>" + nodeId + "</h4>";
      h += '<div class="role">' + _escapeHtml(n.role || "") + "</div>";
      if (n.loopback) h += '<div class="topo-iface"><span class="label">Lo:</span> <span class="ip">' + _escapeHtml(n.loopback) + "</span></div>";
      h += ifaceRow;
      h += '<div class="terminal-hint" style="color:#e74c3c">🔒 参照専用</div>';
      h += '<div class="xray-ospf-unit"><div class="xray-ospf-dot"></div></div>';
      h += '<div class="xray-logic"></div>';
      h += "</div>";
    } else {
      var ttydPath = n.ttyd_path ? _escapeHtml(n.ttyd_path) : nodeId;
      h += '<a href="ttyd/' + ttydPath + '/" target="_blank" class="topo-box-link" id="' + nodeId + '-box-link">';
      h += '<div class="topo-box ' + cls + '" style="position:relative" data-name="' + nodeId + '">';
      h += "<h4>" + nodeId + "</h4>";
      h += '<div class="role">' + _escapeHtml(n.role || "") + "</div>";
      if (n.loopback) h += '<div class="topo-iface"><span class="label">Lo:</span> <span class="ip">' + _escapeHtml(n.loopback) + "</span></div>";
      h += ifaceRow;
      h += '<div class="terminal-hint">Click to open terminal</div>';
      h += '<div class="xray-ospf-unit"><div class="xray-ospf-dot"></div></div>';
      if (n.target) {
        h += '<div class="xray-logic xray-initial" id="xray-' + nodeId + '-initial"></div>';
        h += '<div class="xray-logic xray-cleared" id="xray-' + nodeId + '-cleared"></div>';
      } else {
        h += '<div class="xray-logic"></div>';
      }
      h += "</div></a>";
    }
    if (n.target) h += '<div class="topo-target-label">★ 調査対象</div>';
    h += "</div>";
    return h;
  }
  function findNet(a, b) {
    for (var i = 0; i < nets.length; i++) {
      var ms = (nets[i].members || []).map(function(m) {
        return m.node || m;
      });
      if (ms.indexOf(a) !== -1 && ms.indexOf(b) !== -1) return nets[i].name;
    }
    return "net-" + a + b;
  }
  function findNetUnnumbered(a, b) {
    for (var i = 0; i < nets.length; i++) {
      var ms = (nets[i].members || []).map(function(m) {
        return m.node || m;
      });
      if (ms.indexOf(a) !== -1 && ms.indexOf(b) !== -1) return !!nets[i].unnumbered;
    }
    return false;
  }
  var apex = nodes.find(function(n) {
    return n.target;
  }) || nodes[1];
  var bottom = nodes.filter(function(n) {
    return n !== apex;
  });
  var bLeft = bottom[0], bRight = bottom[1];
  var netTopLeft = findNet(apex.id, bLeft.id);
  var netTopRight = findNet(apex.id, bRight.id);
  var netBottom = findNet(bLeft.id, bRight.id);
  var netTopLeftUn = findNetUnnumbered(apex.id, bLeft.id);
  var netTopRightUn = findNetUnnumbered(apex.id, bRight.id);
  var netBottomUn = findNetUnnumbered(bLeft.id, bRight.id);
  function _triLinkKey(a, b) {
    return [ a, b ].sort().join("_");
  }
  window._xrayTriLinkMap = {};
  window._xrayTriLinkMap[_triLinkKey(apex.id, bLeft.id)] = "tri-line-tl";
  window._xrayTriLinkMap[_triLinkKey(apex.id, bRight.id)] = "tri-line-tr";
  window._xrayTriLinkMap[_triLinkKey(bLeft.id, bRight.id)] = "tri-line-bt";
  var html = '<div class="topo-triangle">';
  html += "<style>";
  html += ".topo-triangle{position:relative;display:flex;flex-direction:column;align-items:center;gap:0;min-height:320px}";
  html += ".topo-tri-top{display:flex;justify-content:center;position:relative;z-index:2}";
  html += ".topo-tri-bottom{display:flex;justify-content:center;gap:120px;margin-top:40px;position:relative;z-index:2}";
  html += ".topo-tri-svg{position:absolute;top:0;left:0;width:100%;height:100%;z-index:1;pointer-events:none}";
  html += ".topo-tri-arrows{z-index:3}";
  html += ".topo-tri-link-label{position:absolute;font-size:11px;color:#90a4ae;text-align:center;z-index:3;pointer-events:none}";
  html += ".topo-tri-subnet{font-size:10px;color:#607d8b;display:block}";
  html += "</style>";
  html += '<div class="topo-tri-top">';
  html += nodeHtml(apex);
  html += "</div>";
  html += '<div class="topo-tri-bottom">';
  html += nodeHtml(bLeft);
  html += nodeHtml(bRight);
  html += "</div>";
  html += '<svg class="topo-tri-svg" id="topo-tri-svg"></svg>';
  html += '<svg class="topo-tri-svg topo-tri-arrows" id="topo-tri-arrows"></svg>';
  html += '<div class="topo-tri-link-label" id="tri-label-tl">' + (netTopLeftUn ? "(unnumbered)" : _escapeHtml(netTopLeft)) + '<span class="topo-tri-subnet" id="topo-subnet-' + _escapeHtml(netTopLeft.replace("net-", "")) + '">' + (netTopLeftUn ? "" : "...") + '</span></div>';
  html += '<div class="topo-tri-link-label" id="tri-label-tr">' + (netTopRightUn ? "(unnumbered)" : _escapeHtml(netTopRight)) + '<span class="topo-tri-subnet" id="topo-subnet-' + _escapeHtml(netTopRight.replace("net-", "")) + '">' + (netTopRightUn ? "" : "...") + '</span></div>';
  html += '<div class="topo-tri-link-label" id="tri-label-bt">' + (netBottomUn ? "(unnumbered)" : _escapeHtml(netBottom)) + '<span class="topo-tri-subnet" id="topo-subnet-' + _escapeHtml(netBottom.replace("net-", "")) + '">' + (netBottomUn ? "" : "...") + '</span></div>';
  html += "</div>";
  var _triApex = apex.id, _triBL = bLeft.id, _triBR = bRight.id;
  var _triQid = config.id || "q6";
  var _triCapture = config.capture || {};
  var _triPingSrc = _triCapture.ping_src || (nodes.find(function(n) {
    return !n.target && !n.loopback;
  }) || {}).id || nodes[0].id;
  var _triPingDstIp = _triCapture.ping_dst || "";
  var _triPingDstNode = nodes.find(function(n) {
    return n.loopback && n.loopback.split("/")[0] === _triPingDstIp.split("/")[0];
  }) || nodes.find(function(n) {
    return n.loopback && n.id !== _triPingSrc;
  }) || nodes.find(function(n) {
    return n.id !== _triPingSrc && !n.target;
  }) || nodes[nodes.length - 1];
  function _triDrawSVG() {
    var svg = document.getElementById("topo-tri-svg");
    if (!svg) return;
    svg.innerHTML = "";
    var arrowSvgPre = document.getElementById("topo-tri-arrows");
    if (arrowSvgPre) arrowSvgPre.innerHTML = "";
    var container = svg.parentElement;
    if (!container) return;
    var rect = container.getBoundingClientRect();
    function center(id) {
      var el = document.getElementById("topo-node-" + id);
      if (!el) return {
        x: 0,
        y: 0
      };
      var r = el.getBoundingClientRect();
      return {
        x: r.left + r.width / 2 - rect.left,
        y: r.top + r.height / 2 - rect.top
      };
    }
    var pA = center(_triApex), pBL = center(_triBL), pBR = center(_triBR);
    var _btMidY = (pBL.y + pBR.y) / 2;
    pBL.y = _btMidY;
    pBR.y = _btMidY;
    svg.setAttribute("viewBox", "0 0 " + rect.width + " " + rect.height);
    svg.style.width = rect.width + "px";
    svg.style.height = rect.height + "px";
    function drawLine(a, b, id) {
      var line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("x1", a.x);
      line.setAttribute("y1", a.y);
      line.setAttribute("x2", b.x);
      line.setAttribute("y2", b.y);
      line.setAttribute("stroke", "#607d8b");
      line.setAttribute("stroke-width", "2");
      line.setAttribute("stroke-dasharray", "6,4");
      if (id) line.id = id;
      svg.appendChild(line);
    }
    drawLine(pA, pBL, "tri-line-tl");
    drawLine(pA, pBR, "tri-line-tr");
    drawLine(pBL, pBR, "tri-line-bt");
    function drawTunnel(a, b, id) {
      _xrayDrawTunnelPipe(svg, a, b, id);
    }
    drawTunnel(pA, pBL, "tri-tunnel-tl");
    drawTunnel(pA, pBR, "tri-tunnel-tr");
    drawTunnel(pBL, pBR, "tri-tunnel-bt");
    var arrowSvg = document.getElementById("topo-tri-arrows");
    if (!arrowSvg) return;
    arrowSvg.setAttribute("viewBox", "0 0 " + rect.width + " " + rect.height);
    arrowSvg.style.width = rect.width + "px";
    arrowSvg.style.height = rect.height + "px";
    var ns = "http://www.w3.org/2000/svg";
    var defs = document.createElementNS(ns, "defs");
    defs.innerHTML = '<marker id="ah-green" markerWidth="6" markerHeight="5" refX="5" refY="2.5" orient="auto"><polygon points="0 0,6 2.5,0 5" fill="#66bb6a"/></marker>' + '<marker id="ah-cyan" markerWidth="6" markerHeight="5" refX="5" refY="2.5" orient="auto"><polygon points="0 0,6 2.5,0 5" fill="#4dd0e1"/></marker>';
    arrowSvg.appendChild(defs);
    function boxEdge(nodeId, toward) {
      var el = document.getElementById("topo-node-" + nodeId);
      if (!el) return toward;
      var box = el.querySelector(".topo-box");
      if (!box) return toward;
      var br = box.getBoundingClientRect();
      var cx = br.left + br.width / 2 - rect.left;
      var cy = br.top + br.height / 2 - rect.top;
      if (nodeId === _triBL || nodeId === _triBR) cy = _btMidY;
      var hw = br.width / 2 + 12, hh = br.height / 2 + 16;
      var dx = toward.x - cx, dy = toward.y - cy;
      if (dx === 0 && dy === 0) return {
        x: cx,
        y: cy
      };
      var sx = dx !== 0 ? hw / Math.abs(dx) : 9999;
      var sy = dy !== 0 ? hh / Math.abs(dy) : 9999;
      var s = Math.min(sx, sy);
      return {
        x: cx + dx * s,
        y: cy + dy * s
      };
    }
    var _idToPos = {};
    _idToPos[_triApex] = pA;
    _idToPos[_triBL] = pBL;
    _idToPos[_triBR] = pBR;
    var srcId = _triPingSrc, srcP = _idToPos[srcId] || pBL;
    var dstId = _triPingDstNode.id, dstP = _idToPos[dstId] || pBR;
    var _remain = [ _triApex, _triBL, _triBR ].filter(function(id) {
      return id !== srcId && id !== dstId;
    });
    var relayId = _remain[0], relayP = _idToPos[relayId] || pA;
    function offsetLine(p1, p2, dist) {
      var dx = p2.x - p1.x, dy = p2.y - p1.y;
      var len = Math.sqrt(dx * dx + dy * dy) || 1;
      var nx = -dy / len * dist, ny = dx / len * dist;
      return {
        s: {
          x: p1.x + nx,
          y: p1.y + ny
        },
        e: {
          x: p2.x + nx,
          y: p2.y + ny
        }
      };
    }
    var dStart = boxEdge(srcId, dstP);
    var dEnd = boxEdge(dstId, srcP);
    var dOff = offsetLine(dStart, dEnd, 10);
    var arDirect = document.createElementNS(ns, "line");
    arDirect.id = "route-arrow-direct";
    arDirect.setAttribute("x1", dOff.s.x);
    arDirect.setAttribute("y1", dOff.s.y);
    arDirect.setAttribute("x2", dOff.e.x);
    arDirect.setAttribute("y2", dOff.e.y);
    arDirect.setAttribute("stroke", "#66bb6a");
    arDirect.setAttribute("stroke-width", "3");
    arDirect.setAttribute("marker-end", "url(#ah-green)");
    arDirect.setAttribute("opacity", "0");
    arDirect.style.transition = "opacity 0.5s";
    arrowSvg.appendChild(arDirect);
    var lblDirect = document.createElementNS(ns, "text");
    lblDirect.id = "route-label-direct";
    var lblDX = (dStart.x + dEnd.x) / 2, lblDY = (dStart.y + dEnd.y) / 2;
    var lblDOffY = relayP.y < lblDY ? 20 : -12;
    lblDirect.setAttribute("x", lblDX);
    lblDirect.setAttribute("y", lblDY + lblDOffY);
    lblDirect.setAttribute("text-anchor", "middle");
    lblDirect.setAttribute("fill", "#66bb6a");
    lblDirect.setAttribute("font-size", "11");
    lblDirect.setAttribute("font-family", "monospace");
    lblDirect.setAttribute("opacity", "0");
    lblDirect.textContent = srcId + " → " + dstId + " (直通)";
    arrowSvg.appendChild(lblDirect);
    var d1S = boxEdge(srcId, relayP), d1E = boxEdge(relayId, srcP);
    var d1Off = offsetLine(d1S, d1E, 10);
    var arR1R2 = document.createElementNS(ns, "line");
    arR1R2.id = "route-arrow-r1r2";
    arR1R2.setAttribute("x1", d1Off.s.x);
    arR1R2.setAttribute("y1", d1Off.s.y);
    arR1R2.setAttribute("x2", d1Off.e.x);
    arR1R2.setAttribute("y2", d1Off.e.y);
    arR1R2.setAttribute("stroke", "#4dd0e1");
    arR1R2.setAttribute("stroke-width", "3");
    arR1R2.setAttribute("marker-end", "url(#ah-cyan)");
    arR1R2.setAttribute("opacity", "0");
    arR1R2.style.transition = "opacity 0.5s";
    arrowSvg.appendChild(arR1R2);
    var d2S = boxEdge(relayId, dstP), d2E = boxEdge(dstId, relayP);
    var d2Off = offsetLine(d2S, d2E, 10);
    var arR2R3 = document.createElementNS(ns, "line");
    arR2R3.id = "route-arrow-r2r3";
    arR2R3.setAttribute("x1", d2Off.s.x);
    arR2R3.setAttribute("y1", d2Off.s.y);
    arR2R3.setAttribute("x2", d2Off.e.x);
    arR2R3.setAttribute("y2", d2Off.e.y);
    arR2R3.setAttribute("stroke", "#4dd0e1");
    arR2R3.setAttribute("stroke-width", "3");
    arR2R3.setAttribute("marker-end", "url(#ah-cyan)");
    arR2R3.setAttribute("opacity", "0");
    arR2R3.style.transition = "opacity 0.5s";
    arrowSvg.appendChild(arR2R3);
    var relayBox = document.getElementById("topo-node-" + relayId);
    var relayLblY = relayBox ? relayBox.querySelector(".topo-box").getBoundingClientRect().top - rect.top - 18 : relayP.y - 60;
    var lblOspf = document.createElementNS(ns, "text");
    lblOspf.id = "route-label-ospf";
    lblOspf.setAttribute("x", relayP.x);
    lblOspf.setAttribute("y", relayLblY);
    lblOspf.setAttribute("text-anchor", "middle");
    lblOspf.setAttribute("fill", "#4dd0e1");
    lblOspf.setAttribute("font-size", "11");
    lblOspf.setAttribute("font-family", "monospace");
    lblOspf.setAttribute("opacity", "0");
    lblOspf.textContent = "OSPF (迂回)";
    arrowSvg.appendChild(lblOspf);
    window._triArrowsVisible = true;
    function _applyTraceArrows(d) {
      // OSS gallery: the Overview route/forward arrows imply a fixed traceroute destination, which a
      // generic paste has no concept of — keep them hidden unless a page explicitly opts in. The DeepDive
      // cylinder next-hop arrow is unaffected (different element).
      if (window._xrayOverviewRouteArrows !== true) {
        [ "route-arrow-direct", "route-label-direct", "route-arrow-r1r2", "route-arrow-r2r3", "route-label-ospf" ].forEach(function(id) {
          var e = document.getElementById(id);
          if (e) e.setAttribute("opacity", "0");
        });
        return;
      }
      if (!d || !d.success) return;
      var ad = document.getElementById("route-arrow-direct");
      var ld = document.getElementById("route-label-direct");
      var a12 = document.getElementById("route-arrow-r1r2");
      var a23 = document.getElementById("route-arrow-r2r3");
      var lo = document.getElementById("route-label-ospf");
      if (!d.reached) {
        if (ad) ad.setAttribute("opacity", "0");
        if (ld) ld.setAttribute("opacity", "0");
        if (a12) a12.setAttribute("opacity", "0");
        if (a23) a23.setAttribute("opacity", "0");
        if (lo) lo.setAttribute("opacity", "0");
      } else if (d.hops.length <= 1) {
        if (ad) ad.setAttribute("opacity", "1");
        if (ld) ld.setAttribute("opacity", "1");
        if (a12) a12.setAttribute("opacity", "0");
        if (a23) a23.setAttribute("opacity", "0");
        if (lo) lo.setAttribute("opacity", "0");
      } else {
        if (ad) ad.setAttribute("opacity", "0.15");
        if (ld) ld.setAttribute("opacity", "0.15");
        if (a12) a12.setAttribute("opacity", "1");
        if (a23) a23.setAttribute("opacity", "1");
        if (lo) lo.setAttribute("opacity", "1");
      }
    }
    function _pollTraceroute() {
      var _tf = window._xrayTraceFetcher;
      if (typeof _tf !== "function") return;
      window._tracePolling = true;
      _tf(_triQid).then(_applyTraceArrows).catch(function() {}).then(function() {
        window._tracePolling = false;
      });
    }
    if (!window._tracePollTimer && window._xrayOverviewRouteArrows === true) {
      window._tracePollTimer = setInterval(function() {
        if (_xrayDeepDeconflict()) return;
        if (!window._tracePolling) _pollTraceroute();
      }, 3e3);
      _pollTraceroute();
    }
    var maxY = Math.max(dStart.y, dEnd.y, d1S.y, d2E.y) + 30;
    if (maxY > rect.height) {
      svg.setAttribute("viewBox", "0 0 " + rect.width + " " + maxY);
      svg.style.height = maxY + "px";
      arrowSvg.setAttribute("viewBox", "0 0 " + rect.width + " " + maxY);
      arrowSvg.style.height = maxY + "px";
      container.style.minHeight = maxY + "px";
    }
    function posLabel(labelId, a, b, offsetX, offsetY) {
      var el = document.getElementById(labelId);
      if (!el) return;
      el.style.left = (a.x + b.x) / 2 + (offsetX || 0) - 30 + "px";
      el.style.top = (a.y + b.y) / 2 + (offsetY || 0) - 10 + "px";
    }
    posLabel("tri-label-tl", pA, pBL, -40, 0);
    posLabel("tri-label-tr", pA, pBR, 40, 0);
    posLabel("tri-label-bt", pBL, pBR, 0, -20);
  }
  window._triRedrawSVG = _triDrawSVG;
  setTimeout(_triDrawSVG, 100);
  html += '<div class="xray-packet-orb" id="xray-orb1"></div>';
  html += '<div class="xray-packet-orb orb2" id="xray-orb2"></div>';
  html += '<div class="xray-hello-container">';
  html += '<div class="xray-hello-pkt"></div><div class="xray-hello-pkt"></div>';
  html += "</div>";
  html += '<div class="xray-spark-container">';
  html += '<div class="xray-spark"></div><div class="xray-spark"></div><div class="xray-spark"></div><div class="xray-spark"></div>';
  html += "</div>";
  html += '<div class="xray-spark-container" style="animation-delay:1.25s">';
  html += '<div class="xray-spark"></div><div class="xray-spark"></div><div class="xray-spark"></div><div class="xray-spark"></div>';
  html += "</div>";
  html += '<div class="xray-lsa-container" id="xray-lsa-container"></div>';
  html += '<div class="xray-ospf-tunnel">';
  html += '<div class="xray-tunnel-portal entry"></div><div class="xray-tunnel-portal exit"></div>';
  html += '<div class="xray-tunnel-body">';
  html += '<div class="xray-tunnel-wall top"></div><div class="xray-tunnel-wall bot"></div>';
  html += '<div class="xray-tunnel-fill"></div>';
  for (var _r = 10; _r <= 90; _r += 10) html += '<div class="xray-tunnel-ring" style="left:' + _r + '%"></div>';
  html += "</div>";
  html += '<div class="xray-tunnel-label">&#9670; FULL &#8212; OSPF ADJACENCY &#9670;</div>';
  html += "</div>";
  html += '<div class="xray-ping-orb"></div><div class="xray-ping-orb p2"></div>';
  var _xray = config.xray || {};
  var _holoProto = _xray.protocol === "static" ? "Routing Engine" : _xray.protocol === "bgp" ? "BGP Process" : "OSPF Process";
  html += '<div class="xray-holo-panel" id="xray-holo-panel">';
  html += '<div class="title">[' + _holoProto + " &#8212; " + _escapeHtml(apex.id) + "]</div>";
  html += '<div id="xray-holo-body"></div>';
  html += "</div>";
  html += '<div class="xray-fib-entry" id="xray-fib-entry"></div>';
  html += '<div class="xray-flash-scene" id="xray-flash-scene"></div>';
  return html;
}

function _xrayRenderInvertedVTopology(config) {
  var nodes = config.nodes || [];
  var nets = config.networks || [];
  function nodeIsUnnumbered(nodeId) {
    return nets.some(function(nw) {
      return nw.unnumbered && (nw.members || []).some(function(m) {
        return (m.node || m) === nodeId;
      });
    });
  }
  function nodeHtml(n) {
    var cls = "router";
    if (n.target) cls += " target";
    var nodeId = _escapeHtml(n.id);
    // an unnumbered peer has no address to ever fill this placeholder with - see the comment at the
    // equivalent spot in the default-linear renderer above. The row is a padded, backgrounded div, so
    // leaving it in with empty text draws an empty band - the whole row is left out instead.
    var ifaceRow = (!n.target && nodeIsUnnumbered(n.id)) ? "" : '<div class="topo-iface"><span class="label">...</span></div>';
    var h = '<div class="topo-node" id="topo-node-' + nodeId + '">';
    if (n.readonly) {
      h += '<div class="topo-box ' + cls + '" style="position:relative" data-name="' + nodeId + '">';
      h += "<h4>" + nodeId + "</h4>";
      h += '<div class="role">' + _escapeHtml(n.role || "") + "</div>";
      if (n.loopback) h += '<div class="topo-iface"><span class="label">Lo:</span> <span class="ip">' + _escapeHtml(n.loopback) + "</span></div>";
      h += ifaceRow;
      h += '<div class="terminal-hint" style="color:#e74c3c">🔒 参照専用</div>';
      h += '<div class="xray-ospf-unit"><div class="xray-ospf-dot"></div></div>';
      h += '<div class="xray-logic"></div>';
      h += "</div>";
    } else {
      var ttydPath = n.ttyd_path ? _escapeHtml(n.ttyd_path) : nodeId;
      h += '<a href="ttyd/' + ttydPath + '/" target="_blank" class="topo-box-link" id="' + nodeId + '-box-link">';
      h += '<div class="topo-box ' + cls + '" style="position:relative" data-name="' + nodeId + '">';
      h += "<h4>" + nodeId + "</h4>";
      h += '<div class="role">' + _escapeHtml(n.role || "") + "</div>";
      if (n.loopback) h += '<div class="topo-iface"><span class="label">Lo:</span> <span class="ip">' + _escapeHtml(n.loopback) + "</span></div>";
      h += ifaceRow;
      h += '<div class="terminal-hint">Click to open terminal</div>';
      h += '<div class="xray-ospf-unit"><div class="xray-ospf-dot"></div></div>';
      if (n.target) {
        h += '<div class="xray-logic xray-initial" id="xray-' + nodeId + '-initial"></div>';
        h += '<div class="xray-logic xray-cleared" id="xray-' + nodeId + '-cleared"></div>';
      } else {
        h += '<div class="xray-logic"></div>';
      }
      h += "</div></a>";
    }
    if (n.target) h += '<div class="topo-target-label">★ 調査対象</div>';
    h += "</div>";
    return h;
  }
  function findNet(a, b) {
    for (var i = 0; i < nets.length; i++) {
      var ms = (nets[i].members || []).map(function(m) {
        return m.node || m;
      });
      if (ms.indexOf(a) !== -1 && ms.indexOf(b) !== -1) return nets[i];
    }
    return null;
  }
  var apex = nodes.find(function(n) {
    return n.target;
  }) || nodes[0];
  var bottom = nodes.filter(function(n) {
    return n.id !== apex.id;
  });
  var ivLinks = [];
  for (var i = 0; i < bottom.length; i++) {
    var _nw = findNet(apex.id, bottom[i].id);
    if (_nw) {
      ivLinks.push({
        bottomId: bottom[i].id,
        idx: i,
        netName: _nw.name,
        unnumbered: !!_nw.unnumbered
      });
    }
  }
  function _ivLinkKey(a, b) {
    return [ a, b ].sort().join("_");
  }
  window._xrayTriLinkMap = {};
  if (ivLinks[0]) window._xrayTriLinkMap[_ivLinkKey(apex.id, ivLinks[0].bottomId)] = "tri-line-tl";
  if (ivLinks[1]) window._xrayTriLinkMap[_ivLinkKey(apex.id, ivLinks[1].bottomId)] = "tri-line-tr";
  var html = '<div class="topo-inverted-v">';
  html += "<style>";
  html += ".topo-inverted-v{position:relative;display:flex;flex-direction:column;align-items:center;gap:0;min-height:320px}";
  html += ".topo-iv-top{display:flex;justify-content:center;width:100%;position:relative;z-index:2}";
  html += ".topo-iv-bottom{display:flex;justify-content:center;width:100%;gap:120px;margin-top:40px;position:relative;z-index:2}";
  html += ".topo-iv-svg{position:absolute;top:0;left:0;width:100%;height:100%;z-index:1;pointer-events:none}";
  html += ".topo-iv-link-label{position:absolute;font-size:11px;color:#90a4ae;text-align:center;z-index:3;pointer-events:none}";
  html += ".topo-iv-subnet{font-size:10px;color:#607d8b;display:block}";
  html += "</style>";
  html += '<div class="topo-iv-top">';
  html += nodeHtml(apex);
  html += "</div>";
  html += '<div class="topo-iv-bottom">';
  for (var bi = 0; bi < bottom.length; bi++) {
    html += nodeHtml(bottom[bi]);
  }
  html += "</div>";
  html += '<svg class="topo-iv-svg" id="topo-iv-svg"></svg>';
  for (var li = 0; li < ivLinks.length; li++) {
    var lk = ivLinks[li];
    var lblPosCls = li === 0 ? "tl" : li === 1 ? "tr" : "n" + li;
    html += '<div class="topo-iv-link-label" id="iv-label-' + lblPosCls + '">' + (lk.unnumbered ? "(unnumbered)" : _escapeHtml(lk.netName)) + '<span class="topo-iv-subnet" id="topo-subnet-' + _escapeHtml(lk.netName.replace("net-", "")) + '">' + (lk.unnumbered ? "" : "...") + '</span></div>';
  }
  html += "</div>";
  var _ivApex = apex.id;
  var _ivLinkData = ivLinks.map(function(lk, i) {
    return {
      bottomId: lk.bottomId,
      lineId: i === 0 ? "tri-line-tl" : i === 1 ? "tri-line-tr" : "iv-line-" + i,
      labelPos: i === 0 ? "tl" : i === 1 ? "tr" : "n" + i
    };
  });
  function _ivDrawSVG() {
    var svg = document.getElementById("topo-iv-svg");
    if (!svg) return;
    svg.innerHTML = "";
    var container = svg.parentElement;
    if (!container) return;
    var rect = container.getBoundingClientRect();
    function center(id) {
      var el = document.getElementById("topo-node-" + id);
      if (!el) return {
        x: 0,
        y: 0
      };
      var r = el.getBoundingClientRect();
      return {
        x: r.left + r.width / 2 - rect.left,
        y: r.top + r.height / 2 - rect.top
      };
    }
    var pA = center(_ivApex);
    var bottomPs = _ivLinkData.map(function(d) {
      return center(d.bottomId);
    });
    if (bottomPs.length > 1) {
      var avgY = bottomPs.reduce(function(s, p) {
        return s + p.y;
      }, 0) / bottomPs.length;
      bottomPs.forEach(function(p) {
        p.y = avgY;
      });
    }
    svg.setAttribute("viewBox", "0 0 " + rect.width + " " + rect.height);
    svg.style.width = rect.width + "px";
    svg.style.height = rect.height + "px";
    _ivLinkData.forEach(function(d, i) {
      var pB = bottomPs[i];
      var line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("x1", pA.x);
      line.setAttribute("y1", pA.y);
      line.setAttribute("x2", pB.x);
      line.setAttribute("y2", pB.y);
      line.setAttribute("stroke", "#607d8b");
      line.setAttribute("stroke-width", "2");
      line.setAttribute("stroke-dasharray", "6,4");
      line.id = d.lineId;
      svg.appendChild(line);
      var _ivTunId = d.lineId.replace("tri-line-", "tri-tunnel-").replace("iv-line-", "iv-tunnel-");
      _xrayDrawTunnelPipe(svg, pA, pB, _ivTunId);
      var lbl = document.getElementById("iv-label-" + d.labelPos);
      if (lbl) {
        var midX = (pA.x + pB.x) / 2;
        var midY = (pA.y + pB.y) / 2;
        var offX = d.labelPos === "tl" ? -40 : d.labelPos === "tr" ? 40 : 0;
        lbl.style.left = midX + offX - 30 + "px";
        lbl.style.top = midY - 10 + "px";
      }
    });
  }
  window._triRedrawSVG = _ivDrawSVG;
  setTimeout(_ivDrawSVG, 100);
  html += '<div class="xray-packet-orb" id="xray-orb1"></div>';
  html += '<div class="xray-packet-orb orb2" id="xray-orb2"></div>';
  html += '<div class="xray-hello-container">';
  html += '<div class="xray-hello-pkt"></div><div class="xray-hello-pkt"></div>';
  html += "</div>";
  html += '<div class="xray-spark-container">';
  html += '<div class="xray-spark"></div><div class="xray-spark"></div><div class="xray-spark"></div><div class="xray-spark"></div>';
  html += "</div>";
  html += '<div class="xray-spark-container" style="animation-delay:1.25s">';
  html += '<div class="xray-spark"></div><div class="xray-spark"></div><div class="xray-spark"></div><div class="xray-spark"></div>';
  html += "</div>";
  html += '<div class="xray-lsa-container" id="xray-lsa-container"></div>';
  html += '<div class="xray-ospf-tunnel">';
  html += '<div class="xray-tunnel-portal entry"></div><div class="xray-tunnel-portal exit"></div>';
  html += '<div class="xray-tunnel-body">';
  html += '<div class="xray-tunnel-wall top"></div><div class="xray-tunnel-wall bot"></div>';
  html += '<div class="xray-tunnel-fill"></div>';
  for (var _r = 10; _r <= 90; _r += 10) html += '<div class="xray-tunnel-ring" style="left:' + _r + '%"></div>';
  html += "</div>";
  html += '<div class="xray-tunnel-label">&#9670; FULL &#8212; OSPF ADJACENCY &#9670;</div>';
  html += "</div>";
  html += '<div class="xray-ping-orb"></div><div class="xray-ping-orb p2"></div>';
  var _xrayCfg = config.xray || {};
  var _holoProto = _xrayCfg.protocol === "static" ? "Routing Engine" : _xrayCfg.protocol === "bgp" ? "BGP Process" : "OSPF Process";
  html += '<div class="xray-holo-panel" id="xray-holo-panel">';
  html += '<div class="title">[' + _holoProto + " &#8212; " + _escapeHtml(apex.id) + "]</div>";
  html += '<div id="xray-holo-body"></div>';
  html += "</div>";
  html += '<div class="xray-fib-entry" id="xray-fib-entry"></div>';
  html += '<div class="xray-flash-scene" id="xray-flash-scene"></div>';
  return html;
}

var _XRAY_DE = {
  cylHeightFrac: 1,
  cylFillRGBA: "rgba(6,20,34,0.72)",
  zMode: "split",
  connBallR: 6.5,
  connBallCol: "#00e5ff",
  fwdArrowCol: "#39ff14",
  rePanelLeft: 90,
  rePanelTop: 58,
  lsdbRight: "8%",
  rePanelMinH: "300px",
  beamReachMxFrac: .49,
  beamReachMyFrac: .49,
  labelBelowOffsetPx: 16,
  deEngineH: "460px",
  helloZipFrac: .85,
  helloTravelSec: 2,
  helloSendRecvPhaseFrac: .35,
  helloTravelPct: .6,
  helloEndScreenMarginPx: 22,
  helloReachEndFrac: 1.3,
  helloSendEndInsetPx: 6,
  deCardPadBottomPx: 44,
  deCardPadTopPx: 32,
  deLabelChipBg: "rgba(6,16,26,0.85)",
  helloLeftPhaseFrac: .4
};

function _xrayDeCylSvg(frac, fwdDir) {
  var topY = 40, bodyLen = Math.round(420 * frac), botY = topY + bodyLen, cx = 100, rx = 80, ry = 22;
  var col = "#00e5ff", st = 'style="stroke:var(--xto-link,' + col + ')"';
  var vbH = topY + bodyLen + 40, cssH = Math.round(160 / 200 * vbH), midY = Math.round((topY + botY) / 2);
  var FILL = _XRAY_DE.cylFillRGBA;
  var s = '<svg class="de-cyl-svg" style="width:160px;height:' + cssH + 'px" viewBox="0 0 200 ' + vbH + '" fill="none">';
  s += '<rect x="' + (cx - rx) + '" y="' + topY + '" width="' + rx * 2 + '" height="' + bodyLen + '" fill="' + FILL + '"/>';
  s += '<ellipse cx="' + cx + '" cy="' + botY + '" rx="' + rx + '" ry="' + ry + '" fill="' + FILL + '" stroke="none"/>';
  s += '<ellipse cx="' + cx + '" cy="' + topY + '" rx="' + rx + '" ry="' + ry + '" fill="' + FILL + '" stroke="none"/>';
  [ [ 20, .8, 1.5, 0 ], [ 180, .8, 1.5, 0 ], [ 31, .3, 1, 10 ], [ 169, .3, 1, 10 ], [ 47, .4, 1, 17 ], [ 153, .4, 1, 17 ], [ 65, .35, 1, 20 ], [ 135, .35, 1, 20 ], [ 86, .5, 1, 22 ], [ 114, .5, 1, 22 ], [ 100, .2, .5, 22 ] ].forEach(function(l) {
    s += '<line x1="' + l[0] + '" y1="' + (topY - l[3]) + '" x2="' + l[0] + '" y2="' + (botY + l[3]) + '" stroke="' + col + '" ' + st + ' stroke-width="' + l[2] + '" opacity="' + l[1] + '"/>';
  });
  s += '<ellipse cx="' + cx + '" cy="' + topY + '" rx="' + rx + '" ry="' + ry + '" stroke="' + col + '" ' + st + ' stroke-width="1.5" fill="none" opacity="0.9"/>';
  var n = Math.max(0, Math.round(bodyLen / 60) - 1);
  for (var i = 1; i <= n; i++) {
    var cy = Math.round(topY + bodyLen * i / (n + 1));
    s += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" stroke="' + col + '" ' + st + ' stroke-width="1" fill="none" opacity="0.25"/>';
  }
  s += '<ellipse cx="' + cx + '" cy="' + botY + '" rx="' + rx + '" ry="' + ry + '" stroke="' + col + '" ' + st + ' stroke-width="1.5" fill="none" opacity="0.9"/>';
  var tf = fwdDir === "left" ? ' transform="translate(200, 0) scale(-1, 1)"' : "";
  s += '<g id="de-cyl-fwd-arrow" style="display:none"' + tf + ">";
  s += '<line x1="35" y1="' + midY + '" x2="155" y2="' + midY + '" stroke="' + _XRAY_DE.fwdArrowCol + '" stroke-width="3.5" stroke-linecap="round"/>';
  s += '<polygon points="160,' + (midY - 10) + " 180," + midY + " 160," + (midY + 10) + '" fill="' + _XRAY_DE.fwdArrowCol + '"/>';
  s += '<text x="100" y="' + (midY - 15) + '" text-anchor="middle" font-family="Courier New" font-size="13" font-weight="bold" fill="' + _XRAY_DE.fwdArrowCol + '" opacity="0.8"' + tf + ">FORWARD</text>";
  s += "</g></svg>";
  return s;
}

function _xrayDeAngleInjectCss() {
  if (document.getElementById("xray-de-angle-style")) return;
  var st = document.createElement("style");
  st.id = "xray-de-angle-style";
  st.textContent = ".de-side-wrap{position:absolute;inset:0;transform-origin:50% 50%;pointer-events:none}" + ".xray-deep-engine.de-angle-single-tilt .de-tunnel-label,.xray-deep-engine.de-angle-single-tilt .de-label,.xray-deep-engine.de-angle-single-tilt .de-conn-ball,.xray-deep-engine.de-angle-single-tilt .de-ping-ball,.xray-deep-engine.de-angle-single-tilt .de-if-marker,.xray-deep-engine.de-angle-single-tilt .de-ping-orb,.xray-deep-engine.de-angle-single-tilt .de-packet{display:none!important}" + "body.de-angle-active .xray-deep-engine{overflow:visible}" + ".xray-deep-engine.de-sl-ovf{overflow:visible!important}.topology:has(.de-sl-ovf){overflow:hidden!important}" + "body.de-angle-active .topology{overflow:hidden!important}" + "body.de-angle-active #de-tunnel-left,body.de-angle-active #de-tunnel-right{transition:none!important}" + "body.de-angle-active .de-tunnel.de-side-ospf-full > .de-tunnel-fill,body.de-angle-active .de-tunnel.de-side-ospf-exchange > .de-tunnel-fill{opacity:1!important;background:linear-gradient(180deg,rgba(var(--xto-ospf-rgb,57,255,20),0.42) 0%,rgba(var(--xto-ospf-rgb,57,255,20),0.28) 50%,rgba(var(--xto-ospf-rgb,57,255,20),0.42) 100%)!important}" + "body.de-angle-active .de-tunnel.de-side-ospf-2way > .de-tunnel-fill,body.de-angle-active .de-tunnel.de-side-ospf-init > .de-tunnel-fill{opacity:1!important;background:linear-gradient(180deg,rgba(var(--xto-idle-rgb,255,140,0),0.42) 0%,rgba(var(--xto-idle-rgb,255,140,0),0.28) 50%,rgba(var(--xto-idle-rgb,255,140,0),0.42) 100%)!important}" + "body.de-angle-active .de-tunnel.de-side-bgp > .de-tunnel-fill{opacity:1!important;background:linear-gradient(180deg,rgba(var(--xto-bgp-rgb,168,85,247),0.34) 0%,rgba(var(--xto-bgp-rgb,168,85,247),0.20) 50%,rgba(var(--xto-bgp-rgb,168,85,247),0.34) 100%)!important}" + "body.de-angle-active .de-tunnel.de-side-bgp-idle > .de-tunnel-fill{opacity:1!important;background:linear-gradient(180deg,rgba(var(--xto-bgp-rgb,168,85,247),0.20) 0%,rgba(var(--xto-bgp-rgb,168,85,247),0.12) 50%,rgba(var(--xto-bgp-rgb,168,85,247),0.20) 100%)!important}" + ".de-angle-on #de-cyl-fwd-arrow,.de-angle-on .de-ping-orb,.de-angle-on .de-packet{display:none!important}" + ".de-angle-on .de-r1-name{display:inline-block;vertical-align:baseline;margin-right:12px}" + ".de-angle-on .de-r1-sub{display:inline-block;vertical-align:baseline}" + "[data-topo-triangle].is-xray-deep.hello-out .de-angle-on .de-hello-orb.out{display:block!important}" + "[data-topo-triangle].is-xray-deep.hello-in .de-angle-on .de-hello-orb.in{display:block!important}" + ".de-ping-ball{position:absolute;left:0;top:0;width:13px;height:13px;border-radius:50%;" + "background:radial-gradient(circle,#fff,rgba(0,229,255,0.95));box-shadow:0 0 14px rgba(0,229,255,0.9);" + "z-index:9;pointer-events:none;offset-anchor:center;offset-rotate:0deg;" + "animation:demove 1.8s ease-in-out infinite alternate;display:none}" + "@keyframes demove{from{offset-distance:0%}to{offset-distance:100%}}";
  (document.head || document.body).appendChild(st);
}

function _xrayOvXY(id) {

  if (!id) return null;

  var _pid = String(id).replace("topo-node-", "");
  var _pidE = _xrayCssEsc(_pid);   /* nx_sel_escape */
  var el = document.querySelector('.node[data-id="' + _pidE + '"]') || document.querySelector('[data-id="' + _pidE + '"]') || document.getElementById(String(id).indexOf("topo-node-") === 0 ? id : ("topo-node-" + id));
  if (!el) return null;
  var r = el.getBoundingClientRect();
  if (!r || (!r.width && !r.height)) return null;
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

function _xrayDeSideAngles(cfg) {
  var dual = cfg && (cfg.topology_type === "triangle" || typeof _xrayIsDualLinkApexLayout === "function" && _xrayIsDualLinkApexLayout(cfg));
  return dual ? {
    l: -45,
    r: 45,
    dual: true
  } : {
    l: 0,
    r: 0,
    dual: false
  };
}

/* nx_deep_n_u1 (DeepDive N links - the shared contract): one entry per link of the centre node, in topology-link order.
   {iface, peer, deg, up, hasIp, proto, main, same}
     iface : the centre node's interface on that link ("" if unknown)   peer : the node on the other end
     deg   : screen angle centre -> peer (atan2 degrees, right = 0, down = +90) from the drawn overview (_xrayOvXY), else
             config.positions, else null; in 0.5 deg steps. A 2nd/3rd link to the same peer is turned by +12 / -12 / +24 ... degrees.
     up    : the interface is not DOWN   hasIp : the interface has an address   proto : "bgp" | "ospf" | ""
     main  : "left" / "right" when the peer is window._triNodes.left / right (the two existing sides), else null (= extra)
     same  : 0 for the first link to that peer, 1 for the second ...
   Links come from config.links ({a, aIf, b, bIf} - the page adds them from the topology), else state.peer_links, else
   config.networks + state.<peer>_iface. Read only by the N-link code; with 2 neighbors or fewer nothing reads it. */
function _xrayDeTunnels(s, cfg) {
  s = s || {}; cfg = cfg || (typeof window !== "undefined" && window._scenarioConfig) || {};
  var nodes = cfg.nodes || [];
  var tgt = String(s.target_node || (nodes.filter(function(n) { return n && n.target; })[0] || {}).id || "").replace("topo-node-", "");
  if (!tgt) return [];
  var raw = [];
  if (Array.isArray(cfg.links) && cfg.links.length) {
    cfg.links.forEach(function(l) { if (!l) return; if (l.a === tgt) raw.push({ peer: l.b, iface: _xrayIfToState(l.aIf || "", s) }); else if (l.b === tgt) raw.push({ peer: l.a, iface: _xrayIfToState(l.bIf || "", s) });   /* nx_de_srl_ifname */ });
  } else if (Array.isArray(s.peer_links) && s.peer_links.length) {
    s.peer_links.forEach(function(p) { if (p && p.peer) raw.push({ peer: p.peer, iface: p.iface || "" }); });
  } else {
    (cfg.networks || []).forEach(function(nw) {
      var ms = nw && nw.members || []; if (ms.length !== 2) return;
      var pr = ms[0].node === tgt ? ms[1].node : ms[1].node === tgt ? ms[0].node : null;
      if (pr) { var f = s[pr + "_iface"]; raw.push({ peer: pr, iface: f && !/^lo/i.test(f) ? f : "" }); }
    });
  }
  /* nx_de_parallel: 2+ links to one peer -> the link the state names (<peer>_iface = the session's link, which the main side is drawn and
     labelled from) is the first one; the others are the parallel extras. Else the first link in topology order became the main side but
     took the session link's label = the same name twice. One link per peer (all curated questions) -> nothing moves. */
  (function() {
    var _k = typeof _xrayIfKey === "function" ? _xrayIfKey : function(n) { return String(n == null ? "" : n); }, _first = {};
    raw.forEach(function(r, i) { if (_first[r.peer] == null) _first[r.peer] = i; });
    /* the main = the link the state names; but if that link is not up in state.peer_links while another link to the same peer is
       (an older collector named the last link even when it was down), the up link is the main (a down link must not
       take the node-wide "up" colour). No up link -> as the state says. */
    var _up = function(r) { return !!(r && (r.full || r.ospf_full || r.state === "Full" || r.state === "Established")); }, _want = {};
    Object.keys(_first).forEach(function(p) {
      var sf = s[p + "_iface"];
      if (!sf || /^lo/i.test(sf)) return;
      var pl = (s.peer_links || []).filter(function(r) { return r && r.peer === p && r.iface; });
      var cur = pl.filter(function(r) { return _k(r.iface) === _k(sf); })[0];
      if (pl.length >= 2 && cur && !_up(cur)) { var alt = pl.filter(_up)[0]; if (alt) sf = alt.iface; }
      _want[p] = sf;
    });
    raw.forEach(function(r, i) {
      var f = _first[r.peer], w = _want[r.peer];
      if (i === f || !w || !r.iface) return;
      if (_k(r.iface) === _k(w) && _k(raw[f].iface) !== _k(w)) { var _tmp = raw[f].iface; raw[f].iface = r.iface; r.iface = _tmp; }
    });
  })();
  var ifs = s.interfaces || {}, tn = typeof window !== "undefined" ? window._triNodes : null, seen = {};
  var me = typeof _xrayOvXY === "function" ? _xrayOvXY(tgt) : null, P = cfg.positions || {};
  var dproto = s.bgp_configured ? "bgp" : s.ospf_configured ? "ospf" : "";
  var out = raw.map(function(r) {
    var same = seen[r.peer] = seen[r.peer] == null ? 0 : seen[r.peer] + 1;
    var deg = null, o = typeof _xrayOvXY === "function" ? _xrayOvXY(r.peer) : null;
    if (me && o) deg = Math.atan2(o.y - me.y, o.x - me.x) * 180 / Math.PI;
    else if (P[tgt] && P[r.peer]) deg = Math.atan2(P[r.peer].y - P[tgt].y, P[r.peer].x - P[tgt].x) * 180 / Math.PI;
    /* a 2nd/3rd link to the same peer: ~one tunnel width apart at the cylinder edge (44px at ~200px = 12 deg each side) */
    if (deg != null && same) deg += (same % 2 ? 12 : -12) * Math.ceil(same / 2);
    if (deg != null) deg = Math.round(deg * 2) / 2;   /* 0.5 deg steps: the overview positions move 1-3px between draws - no jitter */
    var it = r.iface ? ifs[r.iface] : null;
    var main = !same && tn ? r.peer === tn.left ? "left" : r.peer === tn.right ? "right" : null : null;
    return { iface: r.iface, peer: r.peer, deg: deg, up: !it || it.up !== false, hasIp: !!(it && String(it.ip || "").split("/")[0]),
      proto: s[r.peer + "_proto"] || dproto, main: main, same: same };
  });
  /* peers in almost the same overview direction: a link that comes closer than MIN to another link is pushed away
     (extra links, and with 3+ neighbors the right side too; U2b turns the two sides by these angles then). Away from its nearest link, keeping the order
     around the cylinder; equal angles: the later link in topology order goes clockwise. 2 passes. */
  var MIN = 18, wrap = function(a) { return ((a % 360) + 540) % 360 - 180; };
  /* "3+ neighbors" = distinct peers (a 2nd link to the same peer does not count - same measure as the extra DOM, U2a) */
  var nPeers = Object.keys(seen).length, hasExtra = nPeers >= 3;
  out.nPeers = nPeers;
  if (!hasExtra) return out;   /* 2 neighbors or fewer: no spreading at all (a parallel link keeps its +-12 deg) */
  /* relaxation: each close pair is pushed apart a little per pass (both ends when both may move), and no link moves more than
     CAP degrees from its overview direction (a dense fan - e.g. 8 peers in 90 deg - keeps its shape; the labels are laid out
     separately by U3b so they stay readable even when tunnels touch near the cylinder) */
  /* nx_deep_n_u1_order: order-keeping spread (replaces the pairwise relaxation, which could swap two neighbours) */
  var CAP = 25, list = out.filter(function(t) { return t.deg != null; });
  var anc = list.filter(function(t) { return t.main === "left"; })[0], base = anc ? anc.deg : (list[0] ? list[0].deg : 0);
  list.forEach(function(t) { t._u = base + (((t.deg - base) % 360) + 360) % 360; });
  list.sort(function(a, b) { return (a === anc ? -1 : b === anc ? 1 : 0) || (a._u - b._u) || (out.indexOf(a) - out.indexOf(b)); });
  var items = list.map(function(t) { return { t: t, d: t._u, fx: t === anc }; });
  if (anc) items.push({ t: null, d: base + 360, fx: true });   /* the anchor again after a full turn = the upper bound */
  var blocks = items.map(function(it, i) { return { a: i, b: i }; });
  var start = function(bl) {   /* a pinned block keeps its pinned item where it is, else the mean of its wishes */
    for (var k = bl.a; k <= bl.b; k++) if (items[k].fx) return items[k].d - (k - bl.a) * MIN;
    var sm = 0; for (var q = bl.a; q <= bl.b; q++) sm += items[q].d - (q - bl.a) * MIN; return sm / (bl.b - bl.a + 1);
  };
  for (var guard = 0, merged = true; merged && guard < 64; guard++) {
    merged = false;
    for (var bi = 0; bi + 1 < blocks.length; bi++) {
      var b1 = blocks[bi], b2 = blocks[bi + 1];
      if (start(b2) < start(b1) + (b1.b - b1.a) * MIN + MIN - 1e-9) { blocks.splice(bi, 2, { a: b1.a, b: b2.b }); merged = true; break; }
    }
  }
  blocks.forEach(function(bl) {
    var st = start(bl);
    for (var k = bl.a; k <= bl.b; k++) {
      var it = items[k]; if (!it.t || it.fx) continue;
      var x = Math.max(it.d - CAP, Math.min(it.d + CAP, st + (k - bl.a) * MIN));
      it.t.deg = x;
    }
  });
  out.forEach(function(t) { if (t.deg != null) t.deg = Math.round(wrap(t.deg) * 2) / 2; delete t._u; });
  return out;
}
/* nx_de_parallel: an extra link = with 3+ distinct peers every link that is not one of the two sides; with 1-2 peers the 2nd+ link
   to the same peer (a parallel link). No parallel link and <=2 peers -> none (the curated questions have none = unchanged). */
/* nx_de_parallel: the peer of a single-link view when the state has no peer_node key (the SR Linux collector does not send it):
   the only other node of the view, else the first link's peer. A state WITH the key (every FRR state) -> that value, unchanged. */
function _xrayDePeerNode(s, cfg) {
  if (!s) return "";
  if (Object.prototype.hasOwnProperty.call(s, "peer_node")) return s.peer_node;
  cfg = cfg || (typeof window !== "undefined" && window._scenarioConfig) || {};
  var tgt = String(s.target_node || s.id || "").replace("topo-node-", "");
  var others = (cfg.nodes || []).filter(function(n) { return n && n.id && n.id !== tgt && !n.target; });
  if (others.length === 1) return others[0].id;
  var tu = typeof _xrayDeTunnels === "function" ? _xrayDeTunnels(s, cfg) : [];
  return tu.length ? tu[0].peer : "";
}
function _xrayDeIsX(t, tuns) { return !!t && ((tuns && tuns.nPeers || 0) >= 3 ? !t.main : t.same > 0); }
function _xrayDeExtras(s, cfg) { var a = _xrayDeTunnels(s, cfg); return a.filter(function(t) { return _xrayDeIsX(t, a); }); }   /* nx_deep_n_u1 + nx_de_parallel */   /* nx_deep_n_u1: the links beyond the two sides (3+ neighbors only) */
/* nx_de_srl_ifname (2026-10-12): one interface, two spellings. containerlab names an SR Linux port e1-N (cfg.links) while the
   SR Linux state / show use ethernet-1/N.0. _xrayIfKey gives both the same key; _xrayIfToState turns a cfg.links name into the name
   this state uses - only for the e<X>-<Y> form AND only when the state has that interface (else the name is returned unchanged).
   FRR names (eth1 ...) never match the form = untouched. */
function _xrayIfKey(n) {
  n = String(n == null ? "" : n);
  var m = n.match(/^e(\d+)-(\d+)$/);
  if (m) return "ethernet-" + m[1] + "/" + m[2];
  m = n.match(/^(ethernet-\d+\/\d+)\.0$/);
  return m ? m[1] : n;
}
function _xrayIfToState(n, s) {
  if (!n || !s || !/^e\d+-\d+$/.test(String(n))) return n;
  var k = _xrayIfKey(n), ifs = s.interfaces || {}, x;
  if (Object.prototype.hasOwnProperty.call(ifs, n)) return n;
  for (x in ifs) if (Object.prototype.hasOwnProperty.call(ifs, x) && _xrayIfKey(x) === k) return x;
  var pl = s.peer_links || [];
  for (var i = 0; i < pl.length; i++) if (pl[i] && pl[i].iface && _xrayIfKey(pl[i].iface) === k) return pl[i].iface;
  for (x in s) if (/_iface$/.test(x) && typeof s[x] === "string" && s[x] && _xrayIfKey(s[x]) === k) return s[x];
  return n;
}
if (typeof window !== "undefined") { window._xrayIfKey = _xrayIfKey; window._xrayIfToState = _xrayIfToState; window._xrayDeIfName = function(s, n) { return _xrayIfToState(n, s); }; }
if (typeof window !== "undefined") { window._xrayDeTunnels = _xrayDeTunnels; window._xrayDeExtras = _xrayDeExtras; }

/* nx_deep_n_u2b (DeepDive N links - Standard): put each extra link (.de-x from U2a) in its own turned box, record every link's
   end point by interface (de._deCfGeom.X) and place the extra labels. g = {connPt, reachPt, W, Hh, L, R} from _xrayDeAngleView. */
function _xrayDeExtraBoxes(de, s, cfg, g) {
  var X = {}, keep = [];
  var tuns = typeof _xrayDeTunnels === "function" ? _xrayDeTunnels(s, cfg) : [];
  var q = function(v) { return String(v == null ? "" : v).replace(/["\\]/g, "\\$&"); };
  if ((tuns.nPeers || 0) >= 3) tuns.forEach(function(t) {   /* 3+ distinct peers only: with 2 or fewer X stays empty = U4 / U3 read nothing new */
    if (t.iface && t.main === "left") X[t.iface] = g.L;
    if (t.iface && t.main === "right") X[t.iface] = g.R;
  });
  tuns.forEach(function(t) {
    if (t.deg == null || !_xrayDeIsX(t, tuns)) return;   /* extra links: 3+ distinct peers, or a parallel link (nx_de_parallel) */
    var x = de.querySelector('.de-x[data-iface="' + q(t.iface) + '"][data-peer="' + q(t.peer) + '"]');
    if (!x) return;
    var w = x.parentNode && x.parentNode.classList && x.parentNode.classList.contains("de-side-x") ? x.parentNode : null;
    if (!w) { w = document.createElement("div"); w.className = "de-side-wrap de-side-x"; w.style.zIndex = "2";   /* nx_ball_behind_links */ de.appendChild(w); w.appendChild(x); }
    w.setAttribute("data-iface", t.iface); w.setAttribute("data-peer", t.peer);
    w.style.transform = "rotate(" + t.deg.toFixed(2) + "deg)";
    keep.push(w);
    var pt = g.connPt(t.deg, 1);
    if (t.iface) X[t.iface] = pt;
    if (g.visFar) { var _vf = g.visFar(t.deg, 1), _hd = Math.round(Math.hypot(_vf[0] - g.W / 2, _vf[1] - g.Hh / 2)), _hc = Math.round(g.W * (g.mxFrac || 0.5) / Math.max(Math.abs(Math.cos(t.deg * Math.PI / 180)), 0.01)); x._helloFar = Math.min(_hd, _hc); }   /* U6: Hello travel distance of this box (same cap as the right side) */
    var lb = x.querySelector(".de-label");
    if (lb) { lb.classList.add("de-x-label"); lb.setAttribute("data-iface", t.iface); lb.setAttribute("data-peer", t.peer); de.appendChild(lb); }
    else lb = de.querySelector('.de-x-label[data-iface="' + q(t.iface) + '"][data-peer="' + q(t.peer) + '"]');
    if (lb) { lb.style.display = ""; try { _xrayDePlaceEdgeLabel(lb, g.reachPt(t.deg, 1), g.W, g.Hh, t.deg, 1); } catch (_eXl) {} }
  });
  de.querySelectorAll(".de-side-x").forEach(function(w) {   /* a link that is gone (or no longer extra): unwrap, hide its label */
    if (keep.indexOf(w) >= 0) return;
    while (w.firstChild) de.appendChild(w.firstChild);
    var lb2 = de.querySelector('.de-x-label[data-iface="' + q(w.getAttribute("data-iface")) + '"][data-peer="' + q(w.getAttribute("data-peer")) + '"]');
    if (lb2) lb2.style.display = "none";
    w.remove();
  });
  if (de._deCfGeom) de._deCfGeom.X = X;
  return X;
}
/* nx_deep_n_labels (DeepDive N links - Standard, 3+ neighbors only): lay every link label out along its own link so all are
   readable on the first screen (not under a panel, inside the frame, not on another label). g = {C, W, Hh}. */
function _xrayDeNLabels(de, s, cfg, g) {
  /* nx_deep_n_labels_fill4: lay the labels out again once, 600ms later (the panels may have grown since) */
  if (de && !de._nlRe && !de._nlT) de._nlT = setTimeout(function() {
    de._nlT = 0;
    if (!de.isConnected || (typeof _xrayUnifiedActive === "function" && _xrayUnifiedActive(window._scenarioConfig || {}))) return;
    de._nlRe = true; try { _xrayDeNLabels(de, window._lastXrayState, window._scenarioConfig, g); } catch (_eNr) {} de._nlRe = false;
  }, 600);
  var tuns = typeof _xrayDeTunnels === "function" ? _xrayDeTunnels(s, cfg) : [];
  if ((tuns.nPeers || 0) < 3 && !tuns.some(function(t) { return t.same > 0; })) return;   /* 2 neighbors or fewer and no parallel link: leave the existing labels alone (nx_de_parallel) */
  var dr = de.getBoundingClientRect(), M = 4;
  var rel = function(r) { return { l: r.left - dr.left, t: r.top - dr.top, r: r.right - dr.left, b: r.bottom - dr.top }; };
  var obst = [];
  ["#de-re-panel", "#de-routing-panel", "#de-lsdb", "#de-bgp-panel", "#de-bgp-decision-panel", ".de-close-btn", ".xray-deep-close", ".rcl-fb-badge", ".de-br-tabs", ".de-skin-btn"].forEach(function(sel) {   /* panels + the badge / tabs / Skin button */
    de.querySelectorAll(sel).forEach(function(p) { if (!p.offsetWidth || getComputedStyle(p).display === "none" || getComputedStyle(p).visibility === "hidden") return; obst.push(rel(p.getBoundingClientRect())); });
  });
  var q = function(v) { return String(v == null ? "" : v).replace(/["\\]/g, "\\$&"); };
  var items = [];
  tuns.forEach(function(t) {
    if (t.deg == null) return;
    var el = t.main === "left" ? de.querySelector(".de-label.in") : t.main === "right" ? de.querySelector(".de-label.out")
      : (!t.same && !window._triNodes && de.querySelector(".de-sl-label")) ? de.querySelector(".de-sl-label")   /* nx_de_parallel: single-link node */
      : de.querySelector('.de-x-label[data-iface="' + q(t.iface) + '"][data-peer="' + q(t.peer) + '"]');
    if (el && getComputedStyle(el).display !== "none") items.push({ t: t, el: el });
  });
  var hit = function(a, b) { return Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t)); };
  var placed = [];
  /* nx_deep_n_labels_fill3: clockwise from the top, so neighbouring links get neighbouring labels */
  items.sort(function(a, b) { var ka = ((a.t.deg + 90) % 360 + 360) % 360, kb = ((b.t.deg + 90) % 360 + 360) % 360; return ka - kb; });
  items.forEach(function(it) {
    var el = it.el, a = it.t.deg * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
    el.style.transform = "none"; el.style.right = "auto";
    /* the two sides take their name from the state (<peer>_iface = "lo" for a peer reached over the loopback); with 3+ neighbors
       every label names the topology link's interface, like the extra labels */
    if ((it.t.main || el.classList.contains("de-sl-label")) && it.t.iface) el.textContent = it.t.iface + " - " + it.t.peer;   /* nx_de_parallel: the single-link label too */
    /* same chip as the two existing labels (readable over the tunnel lines); the colour (DOWN / no IP) stays as set */
    el.style.background = (typeof _XRAY_DE !== "undefined" && _XRAY_DE.deLabelChipBg) || "rgba(6,16,26,0.85)";
    el.style.padding = "1px 7px"; el.style.borderRadius = "4px"; el.style.whiteSpace = "nowrap"; el.style.opacity = "1";
    var w = el.offsetWidth || 90, h = el.offsetHeight || 18;
    /* nx_deep_n_labels_fill3: hard = out of the frame / under a panel / on another label (x6 = never stack labels);
       soft = distance from the own link line (+ a little for the distance from the cylinder) - the line wins when free */
    var best = null, R0 = 92;
    /* the spot it was drawn at (its link end, _xrayDePlaceEdgeLabel) = where it is wanted: the nearest free spot to it on the line */
    var _px = parseFloat(el.style.left), _py = parseFloat(el.style.top), Rend = (isNaN(_px) || isNaN(_py)) ? R0 : Math.max(R0, Math.hypot(_px + w / 2 - g.C[0], _py + h / 2 - g.C[1]));
    var tryBox = function(cx, cy, soft) {
      var box = { l: cx - w / 2, t: cy - h / 2, r: cx + w / 2, b: cy + h / 2 };
      var out = (box.l < M ? M - box.l : 0) + (box.r > g.W - M ? box.r - (g.W - M) : 0) + (box.t < M ? M - box.t : 0) + (box.b > g.Hh - M ? box.b - (g.Hh - M) : 0);
      var hard = out * h * 4;
      obst.forEach(function(o) { hard += hit(box, o) * 2; });
      placed.forEach(function(o) { hard += hit(box, o) * 12; });
      var cost = hard + soft;
      var free = hard === 0, bfree = !!best && best.hard === 0;   /* a free spot always beats a blocked one */
      if (!best || (free && !bfree) || (free === bfree && cost < best.cost - 0.5)) best = { cost: cost, hard: hard, box: box };
    };
    for (var r = R0; r <= 420; r += 14) {
      [0, 1, -1, 2, -2].forEach(function(k) {
        tryBox(g.C[0] + ca * r - sa * k * (h + 4), g.C[1] + sa * r + ca * k * (h + 4), Math.abs(k) * (h + 4) * 6 + Math.abs(r - Rend) * 0.3);
      });
    }
    /* no free spot near its own link (under a panel / on another label / out of the frame everywhere): the label is NOT shown -
       the link label is a bonus, never carried far away nor raised over a panel */
    if (!best || best.hard > 0) { el.style.visibility = "hidden"; el.setAttribute("data-nlbl", "hidden"); return; }
    el.style.visibility = "";
    el.style.left = best.box.l.toFixed(1) + "px"; el.style.top = best.box.t.toFixed(1) + "px";
    el.style.zIndex = "12";
    el.setAttribute("data-nlbl", "free");
    placed.push(best.box);
  });
}
function _xrayDeAngleTeardown(de) {
  if (!de || !de.classList.contains("de-angle-on")) return;
  de.classList.remove("de-angle-on");
  document.body.classList.remove("de-angle-active");
  de.querySelectorAll(".de-sl-label, .de-sl-marker").forEach(function(e) { e.remove(); });  /* nx_single_tilt_label */
  de.classList.remove("de-sl-ovf");
  de.querySelectorAll(".de-side-x").forEach(function(w) { while (w.firstChild) de.appendChild(w.firstChild); w.remove(); });   /* nx_deep_n_u2b */
  de.querySelectorAll(".de-x-label").forEach(function(l) { l.style.display = "none"; });
  var _topoT = de.closest(".topology");
  if (_topoT && !(typeof _xrayUnifiedActive === "function" && _xrayUnifiedActive(window._scenarioConfig || {}))) {
    _topoT.style.removeProperty("padding-bottom");
    _topoT.style.removeProperty("padding-top");
  }
  if (typeof _xrayUnifiedActive === "function" && _xrayUnifiedActive(window._scenarioConfig || {}) && typeof _XRAY_DE !== "undefined" && _XRAY_DE.deEngineH) de.style.minHeight = _XRAY_DE.deEngineH; else de.style.removeProperty("min-height");
  [ ".de-side-left", ".de-side-right", ".de-side-left-hi", ".de-side-right-hi" ].forEach(function(sel) {
    var w = de.querySelector(sel);
    if (w) {
      while (w.firstChild) {
        var c = w.firstChild;
        if (c.style) {
          c.style.removeProperty("display");
          c.style.removeProperty("left");
          c.style.removeProperty("right");
          c.style.removeProperty("offset-path");
        }
        if (c.classList) c.classList.remove("de-hp");
        de.appendChild(c);
      }
      w.remove();
    }
  });
  [ ".de-conn-ball", ".de-flow", ".de-ping-ball", ".de-occ", ".de-hello-probe" ].forEach(function(sel) {
    de.querySelectorAll(sel).forEach(function(e) {
      e.remove();
    });
  });
  de._deCbL = de._deCbR = de._deFlow = de._dePing = de._deOcc = de._probeR = de._probeL = de._probeR2 = de._probeL2 = null;
  de._helloFarR = de._helloFarL = de._helloGeomKey = null;
}

/* nx_edge_label_outside (2026-10-02, CML2 labs: the label stays on its own exit marker):
   link leaves through the TOP / BOTTOM edge -> label centred on its exit marker, just OUTSIDE the frame
   (below the marker for the bottom edge = the pre-fix look, above it for the top edge). Overlapping the beam
   band is accepted. Only shifted sideways when it would be cut at the screen edge or hit the
   "Powered by RCL" badge. Side exits (q15 flat links) keep the label below the marker, clamped inside.
   deg/side are accepted for call compatibility (unused). */
function _xrayDePlaceEdgeLabel(l, pt, W, Hh, deg, side) {
  var lw = l.offsetWidth || 0, lh = l.offsetHeight || 0, m = 6, x = pt[0] - lw / 2, y;
  var edge = pt[1] <= Hh * 0.06 ? "top" : pt[1] >= Hh * 0.94 ? "bottom" : "side";
  if (edge === "top") y = pt[1] - lh - 4;
  else {
    y = pt[1] + _XRAY_DE.labelBelowOffsetPx;
    if (edge === "side" && lh && y + lh > Hh - m) y = Hh - m - lh;
  }
  if (x < m) x = m; else if (x + lw > W - m) x = W - m - lw;
  try {
    var de = l.parentElement, bd = de && de.querySelector(".rcl-fb-badge");
    if (bd && bd.offsetWidth) {
      var dr = de.getBoundingClientRect(), br = bd.getBoundingClientRect();
      var bl = br.left - dr.left, bt = br.top - dr.top, bb = br.bottom - dr.top, brt = br.right - dr.left;
      if (y < bb && y + lh > bt && x < brt && x + lw > bl) x = Math.max(m, bl - m - lw);
    }
  } catch (_eB) {}
  l.style.transform = "none";
  l.style.left = x.toFixed(1) + "px";
  l.style.top = y.toFixed(1) + "px";
  /* nx_panel_over_label (2026-10-05: the label is a bonus, the panel info matters): when the
     link-end label overlaps a panel (Routing Engine / Routing table / LSDB / BGP Table / Decision),
     the panel stays in front - put this label just below that panel. Position is not changed. */
  _xrayDeLabelZ(l);   /* nx_label_z_resync: same calculation, now also re-run after a Standard <-> Simple switch */
}

/* nx_label_z_resync (2026-10-09): the edge label sits just below the panel it overlaps (nx_panel_over_label). Kept in a function so
   _nxBgpResync can re-run it after a mode switch (the label is placed while the panels still have the old mode's z). */
function _xrayDeLabelZ(l) {
  try {
    var de2 = l.parentElement, lr = l.getBoundingClientRect(), zMin = null;
    ["#de-re-panel", "#de-routing-panel", "#de-lsdb", "#de-bgp-panel", "#de-bgp-decision-panel"].forEach(function(sel) {
      var pn = de2 && de2.querySelector(sel);
      if (!pn || !pn.offsetWidth || getComputedStyle(pn).display === "none") return;
      var pr = pn.getBoundingClientRect();
      if (Math.min(lr.right, pr.right) - Math.max(lr.left, pr.left) > 0 && Math.min(lr.bottom, pr.bottom) - Math.max(lr.top, pr.top) > 0) {
        var z = parseInt(getComputedStyle(pn).zIndex, 10);
        if (!isNaN(z) && (zMin === null || z < zMin)) zMin = z;
      }
    });
    l.style.zIndex = zMin !== null ? String(Math.max(1, zMin - 1)) : "12";
  } catch (_eZ) {}
  try {
    var _ls = window._nxEdgeLabels = (window._nxEdgeLabels || []).filter(function (x) { return x && x.isConnected; });
    if (_ls.indexOf(l) < 0) _ls.push(l);
  } catch (_eL) {}
}
window._nxRelabelZ = function () { (window._nxEdgeLabels || []).slice().forEach(function (x) { if (x && x.isConnected && getComputedStyle(x).display !== "none") _xrayDeLabelZ(x); }); };

function _xrayDeAngleView(s) {
  try { if (typeof _xrayPositionFbBadge === "function" && typeof requestAnimationFrame === "function") requestAnimationFrame(function () { _xrayPositionFbBadge(); }); } catch (_bp) {}  /* nx_fb_badge_angle */
  try {
    var de = document.querySelector(".xray-deep-engine");
    if (!de) return;
    var cfg = window._scenarioConfig || {};
    // FORWARD arrow / flow colour follows the scenario protocol (data-driven): BGP purple, else OSPF green.
    // Keeps the arrow coherent with the BGP orb/tunnel (was fixed green, reading as OSPF in BGP scenarios).
    var _isBgpFwd = cfg.xray && cfg.xray.protocol === "bgp" || !!(s && (s.bgp_configured || s.is_established === true || s.bgp_state || s.bgp_routes && s.bgp_routes.length));
    if (typeof _XRAY_DE !== "undefined") _XRAY_DE.fwdArrowCol = (function(){var _hcS=(typeof _xrayRtSelArrowCol==="function")?_xrayRtSelArrowCol():null;if(_hcS)return _hcS;/*nx_rtsel_arrow_color*/var _sel=window._xrayRtSel;if(_sel&&_sel.prefix){var _slrt=(window._lastXrayState&&window._lastXrayState.routing_table)||[];for(var _sri=0;_sri<_slrt.length;_sri++){if((_slrt[_sri].prefix||"")===_sel.prefix&&_slrt[_sri].protocol){if(_slrt[_sri].protocol==="ospf")return "#39ff14";if(_slrt[_sri].protocol==="bgp")return "#a855f7";break;}}}var _rp=(window._lastXrayState&&window._lastXrayState.route_resolution&&window._lastXrayState.route_resolution.protocol)||"";return _rp==="ospf"?"#39ff14":_rp==="bgp"?"#a855f7":(_isBgpFwd?"#a855f7":"#39ff14");})()/*oss-coexist-bc*/;
    var off = typeof _xrayUnifiedActive === "function" && _xrayUnifiedActive(cfg) || !document.body.classList.contains("is-xray-deep");
    if (off) {
      _xrayDeAngleTeardown(de);
      return;
    }
    var cyl = de.querySelector(".de-cyl-svg");
    if (!cyl) return;
    de.style.minHeight = _XRAY_DE.deEngineH;
    var SVGNS = "http://www.w3.org/2000/svg";
    var wL = de.querySelector(".de-side-left"), wR = de.querySelector(".de-side-right");
    if (!wL || !wR) {
      _xrayDeAngleInjectCss();
      de.classList.add("de-angle-on");
      wL = document.createElement("div");
      wL.className = "de-side-wrap de-side-left";
      wL.style.zIndex = "2";   /* nx_ball_behind_links: link lines over the lower ball */
      wR = document.createElement("div");
      wR.className = "de-side-wrap de-side-right";
      wR.style.zIndex = "2";   /* nx_ball_behind_links */
      de.appendChild(wL);
      de.appendChild(wR);
      var mv = function(sels, w) {
        sels.forEach(function(sel) {
          de.querySelectorAll(sel).forEach(function(el) {
            if (el && !el.closest(".de-side-wrap")) w.appendChild(el);
          });
        });
      };
      mv([ ".de-beam.in", ".de-energy.el", "#de-tunnel-left", ".de-hello-orb.left-out", ".de-hello-orb.left-in" ], wL);
      mv([ ".de-beam.out", ".de-energy.er", "#de-tunnel-right", ".de-hello-orb.out", ".de-hello-orb.in" ], wR);
      var _mkProbe = function(w, sign, px) {
        var p = document.createElement("div");
        p.className = "de-hello-probe";
        p.style.cssText = "position:absolute;top:50%;left:calc(50% " + (sign > 0 ? "+" : "-") + " " + px + "px);width:1px;height:1px;opacity:0;pointer-events:none";
        w.appendChild(p);
        return p;
      };
      de._probeR = _mkProbe(wR, 1, 200);
      de._probeR2 = _mkProbe(wR, 1, 600);
      de._probeL = _mkProbe(wL, -1, 200);
      de._probeL2 = _mkProbe(wL, -1, 600);
      de.querySelectorAll(".de-ping-orb, .de-packet").forEach(function(el) {
        el.style.display = "none";
      });
      var mkBall = function() {
        var d = document.createElement("div");
        d.className = "de-conn-ball";
        d.style.cssText = "position:absolute;width:" + _XRAY_DE.connBallR * 2 + "px;height:" + _XRAY_DE.connBallR * 2 + "px;border-radius:50%;background:radial-gradient(circle,#fff,rgba(0,229,255,0.95));box-shadow:0 0 12px rgba(0,229,255,0.9);transform:translate(-50%,-50%);z-index:9;pointer-events:none";
        de.appendChild(d);
        return d;
      };
      de._deCbL = mkBall();
      de._deCbR = mkBall();
      var flow = document.createElementNS(SVGNS, "svg");
      flow.setAttribute("class", "de-flow");
      flow.style.cssText = "position:absolute;inset:0;width:100%;height:100%;z-index:8;pointer-events:none;overflow:visible";


      // when the OSS facade is present so RCL's de-flow DOM is byte-identical (no extra node).
      var _destLabelHtml = (typeof window !== "undefined" && window.xrayCore) ? '<text class="de-fwd-dest" text-anchor="middle" style="display:none;font:600 15px ui-monospace,SFMono-Regular,Menlo,monospace;fill:#4dd0e1;paint-order:stroke;stroke:rgba(0,12,18,0.85);stroke-width:3px;stroke-linejoin:round;letter-spacing:0.5px"></text>' : "";

      var _cfHtml = '<defs><marker id="de-fwd-cf-head" markerWidth="7" markerHeight="6" refX="5" refY="3" orient="auto"><polygon points="0 0,7 3,0 6" fill="#8a97a6"/></marker></defs><path class="de-fwd-cf" fill="none" stroke="#8a97a6" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="3 4" opacity="0" marker-end="url(#de-fwd-cf-head)"/><line class="de-cf-leader" stroke="#8a97a6" stroke-width="1" stroke-dasharray="2 3" opacity="0"/>';
      flow.innerHTML = '<defs><marker id="de-fwd-head" markerWidth="7" markerHeight="6" refX="5" refY="3" orient="auto"><polygon points="0 0,7 3,0 6" fill="' + _XRAY_DE.fwdArrowCol + '"/></marker></defs>' + '<path class="de-fwd-a" fill="none" stroke="' + _XRAY_DE.fwdArrowCol + '" stroke-width="3" stroke-linecap="round" opacity="0.85"/>' + '<path class="de-fwd-b" fill="none" stroke="' + _XRAY_DE.fwdArrowCol + '" stroke-width="3" stroke-linecap="round" opacity="0.9" marker-end="url(#de-fwd-head)"/>' + _cfHtml + _destLabelHtml;
      de.appendChild(flow);
      de._deFlow = flow;
      var pb = document.createElement("div");
      pb.className = "de-ping-ball";
      de.appendChild(pb);
      de._dePing = pb;
      var occ = document.createElementNS(SVGNS, "svg");
      occ.setAttribute("class", "de-occ");
      occ.style.cssText = "position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);z-index:6;pointer-events:none;display:none;overflow:visible";
      de.appendChild(occ);
      de._deOcc = occ;
    }
    var ang = _xrayDeSideAngles(cfg);
    var _slTilt = false;
    if (!ang.dual) {


      try {
        var _tgtN = s && (s.target_node || s.id), _prN = s && _xrayDePeerNode(s, cfg), _P = cfg.positions;   /* nx_de_parallel: peer_node may be absent (SR Linux) */
        var _ovT = _xrayOvXY(_tgtN), _ovP = _xrayOvXY(_prN);
        if (_ovT && _ovP) {
          var _degSL = Math.atan2(_ovP.y - _ovT.y, _ovP.x - _ovT.x) * 180 / Math.PI;
          ang = { l: _degSL, r: _degSL, dual: false };
          _slTilt = true;
        } else if (_P && _tgtN && _prN && _P[_tgtN] && _P[_prN]) {
          var _degSL2 = Math.atan2(_P[_prN].y - _P[_tgtN].y, _P[_prN].x - _P[_tgtN].x) * 180 / Math.PI;
          ang = { l: _degSL2, r: _degSL2, dual: false };
          _slTilt = true;
        }
      } catch (_eSL) {}
    } else {
      // Dual-link apex (triangle): use the real per-peer angles from positions instead of a fixed V,
      // so editing graph-posX/posY actually moves the links (matches the Simple/radial view). No positions -> ±45.
      try {
        var _tri = window._triNodes, _P2 = cfg.positions;

        var _ovTt = _tri && _xrayOvXY(_tri.target), _ovLl = _tri && _xrayOvXY(_tri.left), _ovRr = _tri && _xrayOvXY(_tri.right);
        if (_ovTt && _ovLl && _ovRr) {
          var _aLo = Math.atan2(_ovLl.y - _ovTt.y, _ovLl.x - _ovTt.x) * 180 / Math.PI;
          var _aRo = Math.atan2(_ovRr.y - _ovTt.y, _ovRr.x - _ovTt.x) * 180 / Math.PI;
          ang = { l: _aLo - 180, r: _aRo, dual: true };
        } else if (_tri && _P2 && _P2[_tri.target] && _P2[_tri.left] && _P2[_tri.right]) {
          var _tP = _P2[_tri.target];
          var _aL = Math.atan2(_P2[_tri.left].y - _tP.y, _P2[_tri.left].x - _tP.x) * 180 / Math.PI;
          var _aR = Math.atan2(_P2[_tri.right].y - _tP.y, _P2[_tri.right].x - _tP.x) * 180 / Math.PI;
          ang = { l: _aL - 180, r: _aR, dual: true };
        }
      } catch (_eD) {}
    }
    // when the single link is tilted, hide the flat horizontal tunnel-wall / iface labels that don't
    // follow the rotation (the rotated beam already shows the link toward its peer). Toggled each render.
    de.classList.toggle("de-angle-single-tilt", _slTilt);
    // Single-link tilt: rotate the (otherwise horizontal) out-side tunnel band so it follows the beam
    // toward the peer, instead of hiding it. The FORWARD arrow already uses the angled connPt, so it
    // needs no extra rotation. Pivot at the band's left edge (~cylinder centre). Cleared when not tilted.
    var _mainDt = de.querySelector(".de-tunnel:not(.left-side)");
    if (_mainDt) {
      if (_slTilt) {
        _mainDt.style.transformOrigin = "-60px 50%";
        _mainDt.style.transform = "translateY(-50%) rotate(" + ang.r + "deg)";
      } else {
        _mainDt.style.removeProperty("transform-origin");
        _mainDt.style.removeProperty("transform");
      }
    }
    document.body.classList.toggle("de-angle-active", !!ang.dual);
    var _topo = de.closest(".topology");
    if (_topo) {
      if (ang.dual) {
        _topo.style.setProperty("padding-bottom", (_XRAY_DE.deCardPadBottomPx || 32) + "px", "important");
        _topo.style.setProperty("padding-top", (_XRAY_DE.deCardPadTopPx || 32) + "px", "important");
      } else {

        //   single-link (BGP). The old removeProperty gave BGP padding 0/0 -> green filled cyan to the
        //   bottom -> the (green-outside) badge lost its room and vanished. Give the else the same padding
        //   as the dual branch so BGP keeps the cyan band below green (badge room + vertical symmetry).
        _topo.style.setProperty("padding-bottom", (_XRAY_DE.deCardPadBottomPx || 44) + "px", "important");
        _topo.style.setProperty("padding-top", (_XRAY_DE.deCardPadTopPx || 32) + "px", "important");
      }
    }
    if (ang.dual && typeof _xrayDeTunnels === "function") {   /* nx_deep_n_u2b: 3+ neighbors only */
      try {
        var _tnA = _xrayDeTunnels(s, cfg);
        if ((_tnA.nPeers || 0) >= 3) {   /* distinct peers - a parallel link to one of 2 peers does not count */
          var _tL = _tnA.filter(function(t) { return t.main === "left" && t.deg != null; })[0], _tR = _tnA.filter(function(t) { return t.main === "right" && t.deg != null; })[0];
          if (_tL) ang.l = _tL.deg - 180;
          if (_tR) ang.r = _tR.deg;
        }
      } catch (_eAn) {}
    }
    wL.style.transform = "rotate(" + ang.l + "deg)";
    wR.style.transform = "rotate(" + ang.r + "deg)";
    var zMode = _XRAY_DE.zMode;
    cyl.style.zIndex = zMode === "behind" ? 5 : 0;
    de.appendChild(cyl);
    var occ = de._deOcc;
    if (zMode === "split" || zMode === "split2") {
      occ.innerHTML = cyl.innerHTML;
      occ.setAttribute("viewBox", cyl.getAttribute("viewBox"));
      occ.setAttribute("preserveAspectRatio", "xMidYMid meet");
      occ.style.width = cyl.style.width;
      occ.style.height = cyl.style.height;
      occ.style.clipPath = zMode === "split" ? "inset(0 0 50% 0)" : "inset(50% 0 0 0)";
      occ.style.display = "block";
      de.appendChild(occ);
    } else {
      occ.style.display = "none";
    }
    try {
      var _cr = cyl.getBoundingClientRect(), _dr0 = de.getBoundingClientRect();
      var _cTop = _cr.top - _dr0.top, _cH = _cr.height;
      de.querySelectorAll(".de-ospf, .de-bgp-proc").forEach(function(el) {
        el.style.top = Math.round(_cTop + _cH * (el.classList.contains("de-bgp-proc-nonbr") ? .72 : .16)) + "px";   /* nx_bgp_no_nbr_mark: the no-neighbor BGP ball sits low (the OSPF ball keeps the top) */
        el.style.zIndex = el.classList.contains("de-ospf-coexist") ? "1" : "7";   /* nx_ball_behind_links: the lower OSPF ball (OSPF + BGP) sits under the link lines (2); the upper ball stays over the cylinder front (6) */
      });
    } catch (_e2) {}
    var der = de.getBoundingClientRect(), W = der.width, Hh = der.height, C = [ W / 2, Hh / 2 ];
    if (!W || !Hh) return;
    var connPt = function(deg, side) {
      var t = deg * Math.PI / 180, R = 62;
      return [ W / 2 + side * R * Math.cos(t), Hh / 2 + side * R * Math.sin(t) ];
    };
    var reachPt = function(deg, side) {
      var t = deg * Math.PI / 180, dx = side * Math.cos(t), dy = side * Math.sin(t);
      var mx = W * _XRAY_DE.beamReachMxFrac, my = Hh * _XRAY_DE.beamReachMyFrac, reach = Math.min(dx ? mx / Math.abs(dx) : 1e9, dy ? my / Math.abs(dy) : 1e9);
      return [ W / 2 + dx * reach, Hh / 2 + dy * reach ];
    };
    var _topoR = de.closest(".topology") ? de.closest(".topology").getBoundingClientRect() : null;
    var _visBottomLocal = _topoR ? Math.max(Hh, _topoR.bottom - der.top) : Hh;
    var visFar = function(deg, side) {
      var t = deg * Math.PI / 180, dx = side * Math.cos(t), dy = side * Math.sin(t);
      var reach = dy ? (_visBottomLocal - Hh / 2) / Math.abs(dy) : W * _XRAY_DE.beamReachMxFrac / (Math.abs(dx) || 1);
      return [ W / 2 + dx * reach, Hh / 2 + dy * reach ];
    };
    var _visEndDist = Math.round(Math.hypot(visFar(ang.r, 1)[0] - C[0], visFar(ang.r, 1)[1] - C[1]));
    /* nx_hello_far_cap (2026-10-01, Q15 r2 Hello looked too fast): visFar uses only the bottom bound when dy != 0,
       so a NEARLY horizontal tilted link (q15 r2, small dy) got a reach of ~3600px and the dual-link Hello orb
       travelled far off-screen = looked extremely fast. Cap at the horizontal bound (the dy == 0 value).
       Hello distance only; visFar (packet paths) unchanged. */
    var _visEndCap = Math.round(W * _XRAY_DE.beamReachMxFrac / Math.max(Math.abs(Math.cos(ang.r * Math.PI / 180)), 0.01));
    if (_visEndDist > _visEndCap) _visEndDist = _visEndCap;
    var L = connPt(ang.l, -1), R = connPt(ang.r, 1);
    de._deCbL.style.left = L[0] + "px";
    de._deCbL.style.top = L[1] + "px";
    de._deCbR.style.left = R[0] + "px";
    de._deCbR.style.top = R[1] + "px";
    // For a tilted single link the one peer (and its .de-beam.out) always lives on the R side, so the
    // FORWARD arrow must point there too — override any stale fwd-direction that would send it the other way.
    // B (direction-aware peer side): cylinder-to-left = the peer/session lives on the LEFT, so the
    // FORWARD arrow (and its dest label) point left toward the peer, overriding the single-link tilt's
    // default right. Matches the direction-aware hide below (left shown, right hidden).
    var outIsLeft = document.body.classList.contains("ping-cylinder-to-left") ? true : (_slTilt ? false : window._xrayFwdDirection === "left");
    var outDeg = outIsLeft ? ang.l : ang.r, outConn = outIsLeft ? L : R, outSide = outIsLeft ? -1 : 1, outFar = visFar(outDeg, outSide);
    var inDeg = outIsLeft ? ang.r : ang.l, inConn = outIsLeft ? R : L, inSide = outIsLeft ? 1 : -1, inFar = visFar(inDeg, inSide);
    var _nLink = s && s.interfaces ? Object.keys(s.interfaces).filter(function(k) {
      return k !== "lo";
    }).length : 0;
    var isTransit = !!window._xrayIsTransit && (ang.dual || _nLink >= 2);
    (outIsLeft ? de._deCbL : de._deCbR).style.display = "block";
    (outIsLeft ? de._deCbR : de._deCbL).style.display = ang.dual || isTransit ? "block" : "none";
    var reachR = Math.round(Math.hypot(reachPt(ang.r, 1)[0] - C[0], reachPt(ang.r, 1)[1] - C[1]));
    var reachL = Math.round(Math.hypot(reachPt(ang.l, -1)[0] - C[0], reachPt(ang.l, -1)[1] - C[1]));
    if (ang.dual) {
      var _bo = wR.querySelector(".de-beam.out"), _to = wR.querySelector("#de-tunnel-right");
      var _bi = wL.querySelector(".de-beam.in"), _ti = wL.querySelector("#de-tunnel-left");
      [ _bo, _bi ].forEach(function(e) {
        if (e) {
          e.style.removeProperty("left");
          e.style.removeProperty("right");
        }
      });
      [ _to, _ti ].forEach(function(e) {
        if (e) {
          e.style.removeProperty("left");
          e.style.removeProperty("right");
          e.style.transform = "translateY(-50%)";
        }
      });
    }
    var q = function(a, b, c) {
      return "M" + a[0].toFixed(1) + " " + a[1].toFixed(1) + " Q" + b[0].toFixed(1) + " " + b[1].toFixed(1) + " " + c[0].toFixed(1) + " " + c[1].toFixed(1);
    };
    var mIn = [ (inConn[0] + C[0]) / 2, (inConn[1] + C[1]) / 2 ];
    var bx = C[0] + (outConn[0] - C[0]) * .82, by = C[1] + (outConn[1] - C[1]) * .82, B = [ bx, by ], mOut = [ (C[0] + bx) / 2, (C[1] + by) / 2 ];
    /* nx_deep_n_u3: the selected route leaves through an extra link -> the arrow (and its route label) go to that link's end */
    if (window._xrayFwdIface && typeof _xrayDeTunnels === "function") {
      var _xA = _xrayDeTunnels(s, cfg);   /* 3+ distinct peers only (same as _xrayDeIsExtra) */
      var _xT = _xA.filter(function(t) { return t.iface === window._xrayFwdIface && _xrayDeIsX(t, _xA) && t.deg != null; })[0] || null;   /* nx_de_parallel */
      if (_xT) { var _xC = connPt(_xT.deg, 1); bx = C[0] + (_xC[0] - C[0]) * .82; by = C[1] + (_xC[1] - C[1]) * .82; B = [ bx, by ]; mOut = [ (C[0] + bx) / 2, (C[1] + by) / 2 ]; }
    }
    var _rr = s && s.route_resolution;
    // Gate the FORWARD flow arrow on the CURRENT state (xrayIsCleared(s) / this frame's route), not the
    // body "ping-ok" class: applyXrayState toggles that class AFTER calling us, so on a steady→down frame
    // step the class was still stale-true and the arrow lingered on a down adjacency. State-based = frame-accurate.
    var _rtSelGone = !!(window._xrayRtSel && window._xrayRtSel.prefix && s && s.routing_table && s.routing_table.length
      && !s.routing_table.some(function (r) { return r && r.prefix === window._xrayRtSel.prefix; }));
    var arrowOn = (xrayIsCleared(s) || !!(_rr && (_rr.out_iface || _rr.resolved)) || !!(window._xrayRtSel && window._xrayRtSel.iface && !/^lo/i.test(window._xrayRtSel.iface)))
      && !_rtSelGone;
    var pingReaches = document.body.classList.contains("ping-ok") || xrayIsCleared(s);
    var fa = de._deFlow.querySelector(".de-fwd-a"), fb = de._deFlow.querySelector(".de-fwd-b");
    fa.setAttribute("d", q(inConn, mIn, C));
    fa.style.display = arrowOn && isTransit ? "" : "none";
    fb.setAttribute("d", q(C, mOut, B));
    fb.style.display = arrowOn ? "" : "none";

    de._deCfGeom = { C: C, L: L, R: R, q: q };
    if (typeof _xrayDeExtraBoxes === "function") { try { _xrayDeExtraBoxes(de, s, cfg, { connPt: connPt, reachPt: reachPt, visFar: visFar, mxFrac: _XRAY_DE.beamReachMxFrac, W: W, Hh: Hh, L: L, R: R }); } catch (_eXb) {} }   /* nx_deep_n_u2b */
    if (typeof window.xrayCfDraw === "function") window.xrayCfDraw();

    // route_resolution destination (host routes shown bare e.g. 3.3.3.3; networks keep the prefix e.g.
    // 203.0.113.0/24). Positioned just above the early span of the arrow, centred toward the cylinder.
    // The <text> node exists only when the OSS facade is present (omitted for RCL) → RCL byte-identical.
    var _destEl = de._deFlow.querySelector(".de-fwd-dest");
    if (_destEl) {

      var _selRtPfx = window._xrayRtSel && window._xrayRtSel.prefix;
      var _liveRt = (typeof window !== "undefined" && window.xrayCore && s && Array.isArray(s.routing_table));   /* nx_live_dest_clear */
      var _destVal = _selRtPfx || (_liveRt ? "" : (_rr && (_rr.matched_prefix || _rr.target))) || "";
      if (_destVal) _destVal = _destVal.replace(/\/32$/, "");
      _destEl.setAttribute("x", ((C[0] + mOut[0]) / 2).toFixed(1));
      _destEl.setAttribute("y", ((C[1] + mOut[1]) / 2 - 10).toFixed(1));
      _destEl.textContent = _destVal;
      _destEl.style.display = (arrowOn && _destVal && !window._xrayArrowClickDriven) ? "" : "none";
    }
    // drive the forward-arrow stroke/marker from the skin token (protocol-keyed) so the Skin editor's
    //   real DeepDive preview recolors it live. fallback in var() = the exact current hex, so any page
    //   without a skin (no --xto-* set) is byte-for-byte unchanged (non-regression).
    var _fc = (typeof _XRAY_DE !== "undefined" && _XRAY_DE.fwdArrowCol) || "#39ff14";
    var _fcVar = _fc === "#a855f7" ? "var(--xto-bgp,#a855f7)" : (_fc === "#39ff14" ? "var(--xto-ospf,#39ff14)" : _fc);
    fa.style.stroke = _fcVar;
    fb.style.stroke = _fcVar;
    var _mkh = de._deFlow.querySelector("#de-fwd-head polygon");
    if (_mkh) _mkh.style.fill = _fcVar;
    var g = de.querySelector("#de-cyl-fwd-arrow");
    if (g) g.style.display = "none";
    var pb = de._dePing;
    // the ping ball is REAL traffic — show it only when this node actually carries THIS ping.
    //   A bypassed off-path node (a ping from another src that doesn't route through here) keeps its
    //   FORWARD arrow (routing capability, a separate axis) but must NOT show the ball. Transit /
    //   endpoint / source nodes are not bypassed, so they still animate. Generic pastes have no
    //   capture.ping_src, so _xrayTargetBypassed is never set and the ball shows as before.
    if (!pingReaches || window._xrayTargetBypassed) {
      pb.style.display = "none";
    } else {
      pb.style.display = "block";
      var pts = isTransit ? [ inFar, inConn, C, outConn, outFar ] : [ C, outConn, outFar ];
      pb.style.offsetPath = "path('M" + pts.map(function(p) {
        return p[0].toFixed(1) + " " + p[1].toFixed(1);
      }).join(" L") + "')";
    }
    (function() {
      var _okf = document.getElementById("xray-de-hello-kf");
      if (!ang.dual) {
        if (_okf) _okf.remove();
        de._helloFarR = de._helloFarL = de._helloGeomKey = null;
        return;
      }
      var _gk = Math.round(W) + "x" + Math.round(Hh) + "x" + Math.round(_visEndDist);
      if (de._helloGeomKey !== _gk || !(de._helloFarR > 0) || !(de._helloFarL > 0)) {
        var _pScreen = function(pr) {
          if (!pr) return null;
          var r = pr.getBoundingClientRect();
          return Math.hypot(r.left + r.width / 2 - (der.left + C[0]), r.top + r.height / 2 - (der.top + C[1]));
        };
        var _margin = _XRAY_DE.helloEndScreenMarginPx != null ? _XRAY_DE.helloEndScreenMarginPx : 12;
        var _endScreen = Math.max(60, _visEndDist - _margin);
        var _local4screen = function(p1, p2, S) {
          var s1 = _pScreen(p1), s2 = _pScreen(p2);
          if (s1 == null || s2 == null || Math.abs(s2 - s1) < 1) return null;
          var a = (s2 - s1) / 400, b = s1 - a * 200;
          return a ? (S - b) / a : null;
        };
        var farRpx = _local4screen(de._probeR, de._probeR2, _endScreen);
        var farLpx = _local4screen(de._probeL, de._probeL2, _endScreen);
        if (!(farRpx > 0)) farRpx = reachR * 1.3;
        if (!(farLpx > 0)) farLpx = reachL * 1.3;
        de._helloFarR = Math.round(farRpx);
        de._helloFarL = Math.round(farLpx);
        de._helloGeomKey = _gk;
      }
    })();
    var rep = de.querySelector("#de-re-panel");
    if (rep) {
      rep.style.left = _XRAY_DE.rePanelLeft + "px";
      rep.style.right = "auto";
      rep.style.top = _XRAY_DE.rePanelTop + "px";
      // routing_table live path: the RE panel is a compact 3-line summary and the Routing Table panel
      // sits below it (bottom-left), so drop the 300px min-height that would otherwise overlap it.
      // RCL states (no routing_table) keep the original min-height = zero regression.
      rep.style.minHeight = ((typeof window !== "undefined" && window.xrayCore) || (s && s.routing_table && s.routing_table.length)) ? "0px" : _XRAY_DE.rePanelMinH;
    }
    var lsdb = de.querySelector("#de-lsdb");
    if (lsdb) {
      var _lg = window._xrayLsaGather;
      /* nx_lsdb_mid_b (2026-10-07, option B): OSS - the left edge midway between the cylinder and the green frame */
      if (typeof window !== "undefined" && window.xrayCore) {
        var _midPos = "min(calc(75% + 23px), calc(100% - 26px - " + (lsdb.offsetWidth || 180) + "px))";
        var _mir = !!(_lg && _lg.left && !_lg.right);
        lsdb.style.setProperty("left", _mir ? "auto" : _midPos, "important");
        lsdb.style.setProperty("right", _mir ? _midPos : "auto", "important");
        lsdb.style.setProperty("transform", "none", "important");
      } else if (_lg && _lg.left && !_lg.right) {
        lsdb.style.right = "auto";
        lsdb.style.left = _XRAY_DE.lsdbRight;
        lsdb.style.transform = "none";
      } else {
        lsdb.style.left = "auto";
        lsdb.style.right = _XRAY_DE.lsdbRight;
        lsdb.style.transform = "none";
      }
    }
    if (ang.dual) {
      var tn = window._triNodes || {};
      var lId = tn.left || "", rId = tn.right || "";
      var lIf = s && s[lId + "_iface"] || "eth0", rIf = s && s[rId + "_iface"] || "eth1";
      try { var _tvL = _xrayDeMainTruth(s, cfg, lId), _tvR = _xrayDeMainTruth(s, cfg, rId); if (_tvL && _tvL.fixed) lIf = _tvL.iface; if (_tvR && _tvR.fixed) rIf = _tvR.iface; } catch (_eTv) {}   /* nx_de_main_truth */
      var linkCol = "var(--xto-link,#00e5ff)", downCol = "#ef5350";
      var _ifUp = function(ifName) {
        return !(s && s.interfaces && s.interfaces[ifName] && s.interfaces[ifName].up === false);
      };
      var lCol = _ifUp(lIf) ? linkCol : downCol, rCol = _ifUp(rIf) ? linkCol : downCol;
      var placeMarker = function(selM, pt, col) {
        var m = de.querySelector(selM);
        if (m) {
          if (m.parentElement !== de) de.appendChild(m);
          m.style.left = pt[0].toFixed(1) + "px";
          m.style.right = "auto";
          m.style.top = pt[1].toFixed(1) + "px";
          m.style.transform = "translate(-50%,-50%)";
          m.style.borderColor = col;
        }
      };
      var placeLabel = function(selL, pt, txt, col, deg, side) {
        var l = de.querySelector(selL);
        if (l) {
          if (l.parentElement !== de) de.appendChild(l);
          l.textContent = txt;
          l.style.display = "block";
          l.style.left = pt[0].toFixed(1) + "px";
          l.style.right = "auto";
          l.style.top = (pt[1] + _XRAY_DE.labelBelowOffsetPx).toFixed(1) + "px";
          l.style.transform = "translate(-50%,0)";
          l.style.textAlign = "center";
          l.style.whiteSpace = "nowrap";
          l.style.setProperty("color", col, "important");
          l.style.setProperty("text-shadow", "0 0 6px rgba(" + (col === downCol ? "239,83,80" : "0,229,255") + ",0.55)", "important");
          l.style.background = _XRAY_DE.deLabelChipBg || "rgba(6,16,26,0.85)";
          l.style.padding = "1px 7px";
          l.style.borderRadius = "4px";
          l.style.zIndex = "12";
          try { _xrayDePlaceEdgeLabel(l, pt, W, Hh, deg, side); } catch (_eLc) {}  /* nx_std_label_clamp -> nx_edge_label_outside */
        }
      };
      var Lp = reachPt(ang.l, -1), Rp = reachPt(ang.r, 1);
      placeMarker(".de-if-marker.left", Lp, lCol);
      placeMarker(".de-if-marker.right", Rp, rCol);
      placeLabel(".de-label.in", Lp, lIf + " - " + lId, lCol, ang.l, -1);
      placeLabel(".de-label.out", Rp, rIf + " - " + rId, rCol, ang.r, 1);
      try {  /* nx_edge_label_pair: the two link labels overlap -> push them apart sideways (each keeps to its marker) */
        var _li = de.querySelector(".de-label.in"), _lo = de.querySelector(".de-label.out");
        if (_li && _lo) {
          var _ri = _li.getBoundingClientRect(), _ro = _lo.getBoundingClientRect();
          if (_ri.width && _ro.width && !(_ro.top > _ri.bottom || _ro.bottom < _ri.top)) {
            var _iL = _ri.left <= _ro.left, _a = _iL ? _ri : _ro, _b = _iL ? _ro : _ri, _ov = _a.right + 8 - _b.left;
            if (_ov > 0) {
              var _ea = _iL ? _li : _lo, _eb = _iL ? _lo : _li;
              var _na = Math.max(6, parseFloat(_ea.style.left) - _ov / 2), _nb = Math.min(W - 6 - _b.width, parseFloat(_eb.style.left) + _ov / 2);
              _ea.style.left = _na.toFixed(1) + "px";
              _eb.style.left = _nb.toFixed(1) + "px";
            }
          }
        }
      } catch (_eSt) {}
      if (typeof _xrayDeNLabels === "function") { try { _xrayDeNLabels(de, s, cfg, { C: C, W: W, Hh: Hh }); } catch (_eNl) {} }   /* nx_deep_n_labels: 3+ neighbors only */
      var _rgb = function(col) {
        return col === downCol ? "239,83,80" : "0,229,255";
      };
      var ballBg = function(col) {
        return "radial-gradient(circle,#fff,rgba(" + _rgb(col) + ",0.95))";
      };
      if (de._deCbL) {
        de._deCbL.style.background = ballBg(lCol);
        de._deCbL.style.boxShadow = "0 0 12px rgba(" + _rgb(lCol) + ",0.9)";
      }
      if (de._deCbR) {
        de._deCbR.style.background = ballBg(rCol);
        de._deCbR.style.boxShadow = "0 0 12px rgba(" + _rgb(rCol) + ",0.9)";
      }
    } else {
      /* nx_single_tilt_label (OSS q15 r1): a tilted single link hid its link-end label (de-angle-single-tilt CSS).
         Show "<iface> - <peer>" + marker at the beam end with DEDICATED elements (.de-sl-label/.de-sl-marker:
         the shared .de-label.out is rewritten to "Output: ..." by other renders), clamped inside the frame.
         Removed when not tilted / on teardown. */
      var _slPeer = s && _xrayDePeerNode(s, cfg);   /* nx_de_parallel */
      if (_slTilt && window.xrayCore && _slPeer) {
        var _slLb = de.querySelector(".de-sl-label"), _slMk = de.querySelector(".de-sl-marker");
        if (!_slLb) { _slLb = document.createElement("div"); _slLb.className = "de-label de-sl-label"; de.appendChild(_slLb); }
        if (!_slMk) { _slMk = document.createElement("div"); _slMk.className = "de-if-marker de-sl-marker"; de.appendChild(_slMk); }
        var _slIf = s[_slPeer + "_iface"] || s.wan_iface || "";
        try { var _slT = typeof _xrayDeTunnels === "function" ? _xrayDeTunnels(s, cfg) : []; if (_slT.some(function(x) { return x.same > 0; })) { var _sl0 = _slT.filter(function(x) { return x.peer === _slPeer && !x.same && x.iface; })[0]; if (_sl0) _slIf = _sl0.iface; } } catch (_eSl) {}   /* nx_de_parallel */
        var _slUp = !(s.interfaces && s.interfaces[_slIf] && s.interfaces[_slIf].up === false);
        var _slCol = _slUp ? "var(--xto-link,#00e5ff)" : "#ef5350";
        var _slP = reachPt(ang.r, 1);
        _slLb.textContent = (_slIf ? _slIf + " - " : "") + _slPeer;
        _slLb.style.setProperty("display", "block", "important");
        _slLb.style.position = "absolute";
        _slLb.style.right = "auto";
        _slLb.style.transform = "translate(-50%,0)";
        _slLb.style.textAlign = "center";
        _slLb.style.whiteSpace = "nowrap";
        _slLb.style.setProperty("color", _slCol, "important");
        _slLb.style.setProperty("text-shadow", "0 0 6px rgba(" + (_slUp ? "0,229,255" : "239,83,80") + ",0.55)", "important");
        _slLb.style.background = _XRAY_DE.deLabelChipBg || "rgba(6,16,26,0.85)";
        _slLb.style.padding = "1px 7px";
        _slLb.style.borderRadius = "4px";
        _slLb.style.zIndex = "12";
        _xrayDePlaceEdgeLabel(_slLb, _slP, W, Hh, ang.r, 1);  /* nx_edge_label_outside */
        de.classList.add("de-sl-ovf");  /* the outside label lives above/below the engine box: show it like the dual-link case (clip at .topology) */
        _slMk.style.setProperty("display", "block", "important");
        _slMk.style.position = "absolute";
        _slMk.style.left = _slP[0].toFixed(1) + "px";
        _slMk.style.right = "auto";
        _slMk.style.top = _slP[1].toFixed(1) + "px";
        _slMk.style.transform = "translate(-50%,-50%)";
        _slMk.style.borderColor = _slCol;
        if (typeof _xrayDeNLabels === "function") { try { _xrayDeNLabels(de, s, cfg, { C: C, W: W, Hh: Hh }); } catch (_eSn) {} }   /* nx_de_parallel: lay the single label out with the parallel link labels (returns at once without one) */
      } else {
        de.querySelectorAll(".de-sl-label, .de-sl-marker").forEach(function(e) { e.remove(); });
        de.classList.remove("de-sl-ovf");
      }
    }
    if (typeof _xrayDeLabelUncover === "function") {   /* nx_de_label_uncover_v3: now + once more after the panels filled in */
      try { _xrayDeLabelUncover(de, s, cfg); } catch (_eLu) {}
      if (!de._lblT) de._lblT = setTimeout(function() { de._lblT = 0; try { if (de.isConnected && !(typeof _xrayUnifiedActive === "function" && _xrayUnifiedActive(window._scenarioConfig || {}))) _xrayDeLabelUncover(de, window._lastXrayState, window._scenarioConfig); } catch (_eLt) {} }, 600);
    }
  } catch (_e) {}
}
/* nx_de_label_uncover_v3 (DeepDive, 2 neighbors or fewer): a link label sticking out of the visible .topology box moves up to
   80px along its own link, else it is not shown - the label is a bonus. A label in sight is never touched. */
function _xrayDeLblHit(a, b) { return Math.min(a.right, b.right) > Math.max(a.left, b.left) && Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top); }
function _xrayDeLabelUncover(de, s, cfg) {
  var tn = typeof _xrayDeTunnels === "function" ? _xrayDeTunnels(s, cfg) : [];
  if ((tn.nPeers || 0) >= 3) return;   /* 3+ neighbors: U3b / U3d */
  var top = (de.closest && de.closest(".topology")) || de, c = top.getBoundingClientRect();
  var inside = function(x) { return x.left >= c.left - 1 && x.right <= c.right + 1 && x.top >= c.top - 1 && x.bottom <= c.bottom + 1; };
  var cyl = de.querySelector(".de-cyl-svg"), g = cyl && cyl.getBoundingClientRect(), dr = de.getBoundingClientRect();
  var C = g && g.width ? [(g.left + g.right) / 2, (g.top + g.bottom) / 2] : [(dr.left + dr.right) / 2, (dr.top + dr.bottom) / 2];
  var els = [].slice.call(de.querySelectorAll(".de-label.in, .de-label.out, .de-sl-label, .de-x-label")).filter(function(l) {
    return l.offsetWidth && getComputedStyle(l).display !== "none" && (l.textContent || "").trim();
  });
  els.forEach(function(el) { if (el.getAttribute("data-lbl-out")) { el.style.visibility = ""; el.removeAttribute("data-lbl-out"); } });   /* re-check */
  els.forEach(function(el) {
    var b = el.getBoundingClientRect();
    if (inside(b)) return;
    var others = els.filter(function(x) { return x !== el && !x.getAttribute("data-lbl-out"); }).map(function(x) { return x.getBoundingClientRect(); });
    var cx = (b.left + b.right) / 2, cy = (b.top + b.bottom) / 2, vx = C[0] - cx, vy = C[1] - cy, L = Math.hypot(vx, vy) || 1;
    var ux = vx / L, uy = vy / L, h = b.bottom - b.top + 6, d = null;
    for (var r = 0; r <= 80 && !d; r += 8) for (var j = 0; j < 3 && !d; j++) {
      var k = [0, 1, -1][j], dx = Math.round(ux * r - uy * k * h), dy = Math.round(uy * r + ux * k * h);
      var nb = { left: b.left + dx, top: b.top + dy, right: b.right + dx, bottom: b.bottom + dy };
      if ((dx || dy) && inside(nb) && !others.some(function(o) { return _xrayDeLblHit(nb, o); })) d = [dx, dy];
    }
    if (!d) { el.style.visibility = "hidden"; el.setAttribute("data-lbl-out", "1"); return; }   /* no near spot: not shown */
    var cs = getComputedStyle(el);
    el.style.left = (parseFloat(cs.left) + d[0]).toFixed(1) + "px"; el.style.right = "auto";
    el.style.top = (parseFloat(cs.top) + d[1]).toFixed(1) + "px";
  });
}

// nx_state_driven_tab: right-bottom [Best-Path|LSDB] tab toggle (dual-stack). Body-class driven so the
// lazily-created #de-bgp-decision-panel is handled transparently by CSS.
// nx_state_driven_helper: single SoT for protocol-active flags. Engine emit AND template refresh detection
// both call this -> no emit/detect drift (root cause of Finding 1 & 3). Protocol-specific fields only
// (has_full/neighbor_state are generic = set by BGP too, so excluded).
window.__xrayDeriveProto = function(s){ s = s || {}; return {
  ospf: !!(s.ospf_configured || s.ospf_active_on_interface || s.ospf_neighbor_full || (s.ospf_neighbors && s.ospf_neighbors.length)),
  bgp:  !!(s.bgp_configured || (s.bgp_neighbors && s.bgp_neighbors.length) || (s.bgp_routes && s.bgp_routes.length))
}; };
window.__xrayBrTab = function(which){
  document.body.classList.toggle('show-bestpath', which === 'bestpath');
  var tabs = document.querySelectorAll('.de-br-tab');
  for (var i=0;i<tabs.length;i++){ tabs[i].classList.toggle('on', tabs[i].getAttribute('data-tab')===which); }
};
/* nx_noroutes_panels (2026-10-05, q21 with every link shut): with no BGP route the FRR best-path
   order legend (and its highlight of the last deciding step) must not stay under "No routes".
   The legend comes back with the next full table paint when routes return. */
function _xrayBgpDropLegend(rows) {
  try {
    var host = rows && rows.closest ? rows.closest('.de-bgp-panel, #de-bgp-panel') : null;
    var lg = host && host.querySelector('.de-bgp-legend-host');
    if (lg) lg.style.display = "none";
  } catch (e) {}
}
function _xrayBgpShowLegend(rows) {
  try {
    var host = rows && rows.closest ? rows.closest('.de-bgp-panel, #de-bgp-panel') : null;
    var lg = host && host.querySelector('.de-bgp-legend-host');
    if (lg) lg.style.display = "";
  } catch (e) {}
}

function xrayRenderDeepEngine(config, activeTargetId) {
  window._xrayFocusPresent = {};   /* nx_focus_route: the DeepDive is (re)built -> the focus route is selected again once it is in the table */
  var nodes = config.nodes || [];
  var targetNode;
  if (activeTargetId) {
    targetNode = nodes.find(function(n) {
      return n.id === activeTargetId;
    });
  }
  if (!targetNode && !activeTargetId && window._xrayTargetNode) {
    var _sotId = String(window._xrayTargetNode).replace("topo-node-", "");
    targetNode = nodes.find(function(n) {
      return n.id === _sotId;
    });
  }
  if (!targetNode) {
    var xrayDt = config.xray && config.xray.deep_targets || null;
    if (Array.isArray(xrayDt) && xrayDt.length > 0) {
      var _defId = xrayDt[0];
      targetNode = nodes.find(function(n) {
        return n.id === _defId;
      });
    }
  }
  if (!targetNode) {
    targetNode = nodes.find(function(n) {
      return n.target;
    }) || nodes[0] || {
      id: "r1"
    };
  }
  var nodeId = targetNode.id;
  var xray = config.xray || {};
  var protocol = xray.protocol || "static";  // retained for downstream labels / fallback only
  // nx_state_driven_emit (2026-09-25): derive protocol STRUCTURE from LIVE state, not the
  // config-baked enum, so the DeepDive follows what is actually running (state-driven, generic).
  // Independent OSPF/BGP flags (both may be true = dual-stack). _lastXrayState is available here (same as
  // the existing fwdArrowCol read below). Empty state (pre first poll) -> both false -> static; the
  // template case-B refresh rebuilds on protocol-intent transition.
  var _deSt = window._lastXrayState || {};
  var _debgPf = window.__xrayDeriveProto(_deSt);  // single SoT (emit/detect drift-proof)
  var isOspf = _debgPf.ospf;
  var isBgp = _debgPf.bgp;
  if (typeof _XRAY_DE !== "undefined") _XRAY_DE.fwdArrowCol = (function(){var _hcS=(typeof _xrayRtSelArrowCol==="function")?_xrayRtSelArrowCol():null;if(_hcS)return _hcS;/*nx_rtsel_arrow_color*/var _sel=window._xrayRtSel;if(_sel&&_sel.prefix){var _slrt=(window._lastXrayState&&window._lastXrayState.routing_table)||[];for(var _sri=0;_sri<_slrt.length;_sri++){if((_slrt[_sri].prefix||"")===_sel.prefix&&_slrt[_sri].protocol){if(_slrt[_sri].protocol==="ospf")return "#39ff14";if(_slrt[_sri].protocol==="bgp")return "#a855f7";break;}}}var _rp=(window._lastXrayState&&window._lastXrayState.route_resolution&&window._lastXrayState.route_resolution.protocol)||"";return _rp==="ospf"?"#39ff14":_rp==="bgp"?"#a855f7":(isBgp?"#a855f7":"#39ff14");})()/*oss-coexist-bc*/;
  var otherNodes = nodes.filter(function(n) {
    return n.id !== nodeId;
  });
  var otherLabel = otherNodes.length > 0 ? otherNodes[0].id : "?";
  var isTriangle = (config.topology_type === "triangle" || _xrayIsDualLinkApexLayout(config)) && otherNodes.length >= 2;
  var leftNode = isTriangle ? otherNodes[0] : null;
  var rightNode = isTriangle ? otherNodes[1] : null;
  var html = '<button class="xray-focus-close" onclick="closeXrayDeep()">&#10005; <span class="xfc-t">' + (_xrayOspfIfJa() ? "閉じる" : "Close") + '</span></button>';   /* nx_close_lang (v1.9.3): the page language */
  html += '<svg class="de-box-svg" viewBox="0 0 1200 700" preserveAspectRatio="none">';
  html += '<rect x="200" y="140" width="800" height="420" stroke="rgba(57,255,20,0.2)" stroke-width="1.5" fill="none"/>';
  html += '<line x1="20" y1="10" x2="200" y2="140" stroke="rgba(57,255,20,0.22)" stroke-width="1"/>';
  html += '<line x1="1180" y1="10" x2="1000" y2="140" stroke="rgba(57,255,20,0.22)" stroke-width="1"/>';
  html += '<line x1="20" y1="690" x2="200" y2="560" stroke="rgba(57,255,20,0.22)" stroke-width="1"/>';
  html += '<line x1="1180" y1="690" x2="1000" y2="560" stroke="rgba(57,255,20,0.22)" stroke-width="1"/>';
  html += '<rect x="20" y="10" width="1160" height="680" stroke="rgba(57,255,20,0.5)" stroke-width="2" fill="none"/>';
  html += "</svg>";
  html += '<div class="de-if-marker left"></div><div class="de-if-marker right"></div>';
  html += '<div class="de-r1-label"><div class="de-r1-name">' + _escapeHtml(nodeId) + "</div>";
  html += '<div class="de-r1-sub">Router &#8212; Internal View</div></div>';
  html += '<div class="de-loading-ind"><span class="de-load-spin"></span><span class="de-load-txt">解析中&#8230;</span></div>';
  if (isTriangle) {
    html += '<div class="de-beam in"></div>';
    html += '<div class="de-beam out"></div>';
  } else {
    html += '<div class="de-beam in"></div>';
    html += '<div class="de-beam out"></div>';
  }
  if (isOspf || isBgp) {
    if (isTriangle) {
      var _protoLabel = isBgp ? "BGP" : "OSPF";
      html += '<div class="de-tunnel left-side" id="de-tunnel-left"><div class="de-tunnel-wall top"></div><div class="de-tunnel-wall bot"></div>';
      html += '<div class="de-tunnel-fill"></div><div class="de-tunnel-inner"><div class="de-tunnel-wall top"></div><div class="de-tunnel-wall bot"></div></div><div class="de-tunnel-label">' + _protoLabel + " &#8212; " + _escapeHtml(leftNode.id) + "</div></div>";
      html += '<div class="de-tunnel" id="de-tunnel-right"><div class="de-tunnel-wall top"></div><div class="de-tunnel-wall bot"></div>';
      html += '<div class="de-tunnel-fill"></div><div class="de-tunnel-inner"><div class="de-tunnel-wall top"></div><div class="de-tunnel-wall bot"></div></div><div class="de-tunnel-label">' + _protoLabel + " &#8212; " + _escapeHtml(rightNode.id) + "</div></div>";/*oss_q15_dl_tunnel_inner*/
    } else {
      var _linearLabel = isBgp ? "BGP SESSION" : "OSPF ADJACENCY";
      var _deInner = '<div class="de-tunnel-inner"><div class="de-tunnel-wall top"></div><div class="de-tunnel-wall bot"></div></div>';
      html += '<div class="de-tunnel left-side"><div class="de-tunnel-wall top"></div><div class="de-tunnel-wall bot"></div>';
      html += '<div class="de-tunnel-fill"></div>' + _deInner + '<div class="de-tunnel-label">' + _linearLabel + "</div></div>";
      html += '<div class="de-tunnel"><div class="de-tunnel-wall top"></div><div class="de-tunnel-wall bot"></div>';
      html += '<div class="de-tunnel-fill"></div>' + _deInner + '<div class="de-tunnel-label">' + _linearLabel + "</div></div>";
    }
  }
  if (isTriangle) {
    html += '<div class="de-energy el"></div>';
    html += '<div class="de-energy er"></div>';
    html += '<div class="de-label in">' + _escapeHtml(leftNode.id) + ": ...</div>";
    html += '<div class="de-label out">' + _escapeHtml(rightNode.id) + ": ...</div>";
  } else {
    html += '<div class="de-energy el"></div>';
    html += '<div class="de-energy er"></div>';
    html += '<div class="de-label in">Input: ...</div>';
    html += '<div class="de-label out">Output: ...</div>';
  }
  /* nx_de_extra_dom (2026-10-11, DeepDive N links U2a): 3+ peers -> one <div class="de-x"> per extra link (main = left/right as today).
     Same parts/order as the right side, but WITHOUT the .out/.er/.right/.in modifiers so the body-state rules for the
     main right link (is-output-down / is-cleared / ping-cylinder-to-left / hello-out ...) never hit an extra.
     _xrayDeAngleView (U2b) rotates each .de-x to its peer angle. <=2 peers (all curated questions / RCL) -> nothing emitted. */
  if (otherNodes.length >= 1 && typeof window._xrayDeExtras === "function") {   /* nx_de_parallel: _xrayDeExtras decides (3+ peers, or a parallel link) */
    var _xList = [];
    try { _xList = window._xrayDeExtras(_deSt, config) || []; } catch (_eX) { _xList = []; }
    var _xProto = isBgp ? "BGP" : (isOspf ? "OSPF" : "");
    var _xEsc = function(v) { return _escapeHtml(String(v == null ? "" : v)).replace(/"/g, "&quot;"); };
    if (_xList.length) _xrayDeXInjectCss();
    _xList.forEach(function(xt, xi) {
      var _xp = _xEsc(xt.peer), _xi = _xEsc(xt.iface);
      html += '<div class="de-x" data-x="' + xi + '" data-iface="' + _xi + '" data-peer="' + _xp + '">';
      html += '<div class="de-beam de-x-beam"></div><div class="de-energy de-x-energy"></div>';
      if (isOspf || isBgp) {
        html += '<div class="de-tunnel de-x-tunnel"><div class="de-tunnel-wall top"></div><div class="de-tunnel-wall bot"></div>';
        html += '<div class="de-tunnel-fill"></div><div class="de-tunnel-inner"><div class="de-tunnel-wall top"></div><div class="de-tunnel-wall bot"></div></div><div class="de-tunnel-label">' + _xProto + " &#8212; " + _xp + "</div></div>";
      }
      if (isOspf || isBgp || !!_deSt.peer_sending_hello) html += '<div class="de-hello-orb de-x-hout"></div><div class="de-hello-orb de-x-hin"></div>';
      html += '<div class="de-if-marker de-x-marker"></div><div class="de-label de-x-label" data-x="' + xi + '" data-iface="' + _xi + '">' + (_xi ? _xi + " - " : "") + _xp + "</div>";
      html += "</div>";
    });
  }
  html += '<div class="de-packet"></div><div class="de-packet p2"></div>';
  html += '<div class="de-ping-orb" id="de-ping-req"></div><div class="de-ping-orb reply" id="de-ping-rep"></div>';
  html += '<div class="de-ping-orb left-req"></div><div class="de-ping-orb left-rep"></div>';
  if (isOspf || isBgp || !!_deSt.peer_sending_hello) {  /* nx_hello_discard */
    html += '<div class="de-hello-orb out"></div><div class="de-hello-orb in"></div>';
    html += '<div class="de-hello-orb left-out"></div><div class="de-hello-orb left-in"></div>';
  }
  var _fwdDir0 = window._xrayFwdDirection;
  if (!_fwdDir0) {
    var _rr0 = window._lastXrayState && window._lastXrayState.route_resolution || {};
    if (window._xrayPingMode === "cylinder-to-left") {
      _fwdDir0 = "left";
    } else if (isTriangle && leftNode && window._lastXrayState && _rr0.out_iface) {
      var _lanIf0 = window._lastXrayState[leftNode.id + "_iface"];
      if (_lanIf0) _fwdDir0 = _rr0.out_iface === _lanIf0 ? "left" : "right";
    }
  }
  html += _xrayDeCylSvg(_XRAY_DE.cylHeightFrac, _fwdDir0);
  // nx_state_driven_emit: independent protocol emit (else-if -> if) so OSPF + BGP structures coexist
  // naturally when both are active (dual-stack). The de-ospf-coexist bolt-on is RETIRED — the OSPF `if`
  // below now emits de-ospf + de-lsdb even when BGP is also active (single de-lsdb emit path, no dup).
  if (isOspf) {
    html += '<div class="de-ospf' + (isBgp ? ' de-ospf-coexist' : '') + '"><div class="de-ospf-core"><div class="inner"></div></div><div class="de-ospf-label">OSPF</div></div>';  // nx_state_driven_emit: dual-stack -> OSPF ball to bottom (coexist pos) so it clears the BGP ball at top:16%
    html += '<div class="de-lsdb" id="de-lsdb"><div class="lsdb-hd">LSDB</div><div class="lsdb-bar"><div class="lsdb-bar-fill" id="de-lsdb-fill"></div></div></div>';
    html += '<div class="de-lsa-container" id="de-lsa-container"></div>';
  }
  if (isBgp) {
    html += '<div class="de-bgp-proc"><div class="de-bgp-proc-core"><div class="inner"></div></div><div class="de-bgp-proc-label">BGP</div></div>';
  }
  /* nx_bgp_no_nbr_mark (2026-11-02): `router bgp <AS>` with no neighbor = the BGP process is there but has no session -> a neutral
     (light purple, dashed) ball low in the cylinder. Not isBgp: no BGP tunnel / label / Hello, the OSPF ball keeps its place. */
  else if (_deSt && _deSt.bgp_no_neighbor) {
    html += '<div class="de-bgp-proc de-bgp-proc-nonbr"><div class="de-bgp-proc-core"><div class="inner"></div></div><div class="de-bgp-proc-label">BGP</div></div>';
  }
  // Routing Table panel (bottom-left), emitted ONCE (id-unique across all protocol combinations).
  // CSS `.de-routing:empty{display:none}` keeps it invisible when the state carries no routing_table.
  html += '<div class="de-routing" id="de-routing-panel"></div>';
  window._xrayRtSel = null;
  // nx_state_driven_tab: dual-stack -> right-bottom [Best-Path|LSDB] tab (BGP/Best-Path default front).
  // CSS gates visibility on body.xray-de-dualbr (set by applyXrayState). &#39; = ' + "'" + ' (avoids JS-string quote clash).
  if (isOspf && isBgp) {
    html += '<div class="de-br-tabs"><button class="de-br-tab" data-tab="bestpath" onclick="window.__xrayBrTab && window.__xrayBrTab(&#39;bestpath&#39;)">Best-Path</button><button class="de-br-tab on" data-tab="lsdb" onclick="window.__xrayBrTab && window.__xrayBrTab(&#39;lsdb&#39;)">LSDB</button></div>';
  }
  html += '<div class="de-panel" id="de-re-panel"></div>';
  // Skin preset affordance (OSS gallery / drop-in only). Container is always emitted; it is populated
  // by _xrayPaintSkinPanel() ONLY when the OSS facade (window.xrayCore) + skin layer (window.XraySkin)
  // are loaded. RCL loads xray-core.js alone (no facade, no skin) so it stays :empty = display:none =
  // zero regression. Global affordance (shown for OSPF and BGP DeepDives alike, not routing_table-gated).
  html += '<div class="de-skin-wrap" id="de-skin-wrap"></div>';
  return html;
}

function xrayRenderExplanation(explanation) {
  if (!explanation) return "";
  var html = '<h3>&#x1F4D6; 解説</h3><div class="explanation-content">';
  if (explanation.cause) {
    html += "<h4>原因</h4><p>" + _escapeHtml(explanation.cause) + "</p>";
  }
  if (explanation.concept_title && explanation.concept) {
    html += "<h4>" + _escapeHtml(explanation.concept_title) + "</h4><p>" + _escapeHtml(explanation.concept) + "</p>";
  }
  if (explanation.fix_commands) {
    html += "<h4>解決方法</h4>";
    if (explanation.fix_note) html += "<p>" + _escapeHtml(explanation.fix_note) + "</p>";
    html += '<div class="cmd-group">';
    html += '<div class="cmd-tabs">';
    html += '<button class="cmd-tab active" data-platform="frr" onclick="switchCmd(this)">FRR</button>';
    html += '<button class="cmd-tab" data-platform="cisco" onclick="switchCmd(this)">Cisco IOS</button>';
    html += "</div>";
    html += '<pre class="code-block cmd-code frr">' + _escapeHtml(explanation.fix_commands) + "</pre>";
    if (explanation.cisco_fix_commands) {
      html += '<pre class="code-block cmd-code cisco" style="display:none">' + _escapeHtml(explanation.cisco_fix_commands) + "</pre>";
    }
    html += "</div>";
  }
  if (explanation.fix_alt) {
    html += '<p style="margin-top:8px;font-size:13px;color:#aaa;line-height:1.8">' + _escapeHtml(explanation.fix_alt) + "</p>";
  }
  if (explanation.verify_commands) {
    html += "<h4>確認コマンド</h4>";
    html += '<div class="cmd-group">';
    html += '<div class="cmd-tabs">';
    html += '<button class="cmd-tab active" data-platform="frr" onclick="switchCmd(this)">FRR</button>';
    html += '<button class="cmd-tab" data-platform="cisco" onclick="switchCmd(this)">Cisco IOS</button>';
    html += "</div>";
    html += '<pre class="code-block cmd-code frr">' + _escapeHtml(explanation.verify_commands) + "</pre>";
    if (explanation.cisco_verify_commands) {
      html += '<pre class="code-block cmd-code cisco" style="display:none">' + _escapeHtml(explanation.cisco_verify_commands) + "</pre>";
    }
    html += "</div>";
  }
  if (explanation.learnings && explanation.learnings.length > 0) {
    html += "<h4>学んだこと</h4><ul>";
    for (var i = 0; i < explanation.learnings.length; i++) {
      html += "<li>" + explanation.learnings[i] + "</li>";
    }
    html += "</ul>";
  }
  html += "</div>";
  return html;
}

function xrayRenderRoutingTable(config) {
  var nets = (config.capture || {}).nets || [ "net-link" ];
  var html = '<div class="capture-header" onclick="toggleCapture()">';
  html += '<h3 style="cursor:pointer">Routing Table</h3>';
  html += '<button class="btn capture-btn" id="ping-capture-btn" onclick="event.stopPropagation();fetchRoutingTable()" style="padding:6px 14px;font-size:13px">Refresh</button>';
  html += '<span class="capture-status" id="capture-status" style="font-size:11px;color:#888"></span>';
  html += '<div class="capture-header-spacer"></div>';
  html += '<div class="capture-zoom"><button onclick="event.stopPropagation();captureZoom(-1)" title="縮小">−</button><span id="capture-zoom-level">100%</span><button onclick="event.stopPropagation();captureZoom(1)" title="拡大">+</button></div>';
  html += '<span class="capture-toggle" id="capture-toggle" style="cursor:pointer">▼</span>';
  html += "</div>";
  html += '<div class="capture-body" id="capture-body">';
  html += '<div class="capture-tabs">';
  html += '<button class="tab-btn active" id="tab-btn-flow" onclick="switchTab(\'visual\')">ルート可視化</button>';
  html += '<button class="tab-btn" id="tab-btn-raw" onclick="switchTab(\'raw\')">show ip route</button>';
  html += '<button class="tab-btn" onclick="switchTab(\'nexthop\')">Next-hop 検証</button>';
  html += '<button class="tab-btn" id="compare-tab-btn" onclick="switchTab(\'compare\')">復旧差分レポート</button>';
  html += '<button class="tab-btn" id="realtime-tab-btn" onclick="switchTab(\'realtime\')">リアルタイムキャプチャ</button>';
  html += "</div>";
  html += '<div class="tab-content active" id="tab-visual">';
  html += '<div id="route-visual-content" style="padding:10px"><div style="text-align:center;color:#666;padding:20px">[Refresh] を押してルーティングテーブルを取得してください</div></div>';
  html += "</div>";
  html += '<div class="tab-content" id="tab-raw">';
  html += '<div id="route-raw-content" style="font-family:monospace;font-size:12px;white-space:pre-wrap;color:#b0bec5;padding:10px;background:var(--rc-topo-iface-bg);border-radius:4px;max-height:400px;overflow-y:auto">[Refresh] を押すと show ip route の出力が表示されます</div>';
  html += "</div>";
  html += '<div class="tab-content" id="tab-nexthop">';
  html += '<div id="nexthop-content" style="padding:10px"><div style="text-align:center;color:#666;padding:20px">[Refresh] を押して Next-hop の到達性を確認してください</div></div>';
  html += "</div>";
  html += '<div class="tab-content" id="tab-compare">';
  html += '<div class="state-compare-container" id="compare-container" style="padding:10px"><div style="text-align:center;color:#666;padding:20px">まず [Refresh] でルーティングテーブルを取得し、修復後にもう一度 [Refresh] を実行すると差分が表示されます。</div></div>';
  html += "</div>";
  html += '<div class="tab-content" id="tab-realtime">';
  html += '<div class="rt-capture-container">';
  for (var ni = 0; ni < nets.length; ni++) {
    var net = nets[ni];
    html += '<div class="rt-capture-panel"><div class="rt-capture-header">';
    html += '<span class="rt-net-label">' + _escapeHtml(net) + "</span>";
    html += '<input class="rt-filter-input" id="rt-filter-' + _escapeHtml(net) + '" type="text" placeholder="filter" maxlength="80">';
    html += '<button class="rt-capture-btn start" id="rt-btn-' + _escapeHtml(net) + '" onclick="startRealtimeCapture(' + _xrayJsArg(net) + ')">Capture Start</button>';
    html += '<span class="rt-status-msg" id="rt-status-' + _escapeHtml(net) + '"></span>';
    html += '</div><div class="rt-packets" id="rt-packets-' + _escapeHtml(net) + '"><div class="rt-empty">Capture Start を押すとパケットがリアルタイム表示されます</div></div></div>';
  }
  html += "</div>";
  html += '<div class="rt-files-section"><h4>Capture Files</h4><div id="rt-file-list"><div class="rt-no-files">キャプチャファイルはまだありません</div></div></div>';
  html += "</div>";
  html += "</div>";
  return html;
}

function xrayRenderCapture(config) {
  var _isOspfProto = config.xray && config.xray.protocol === "ospf" || config.capture && config.capture.capture_ospf;
  var toolType = config.tool_type || (_isOspfProto ? "ospf-capture" : "ping-capture");
  if (toolType === "routing-table") return xrayRenderRoutingTable(config);
  var capture = config.capture || {};
  var nodes = config.nodes || [];
  var nets = capture.nets || [ "net-link" ];
  var lanes = capture.lanes || {};
  var _captNet = (config.networks || []).find(function(net) {
    return nets.indexOf(net.name) !== -1;
  });
  var _captMembers = _captNet ? _captNet.members.map(function(m) {
    return m.node;
  }) : [];
  var targetNode, otherNodes;
  if (_captMembers.length >= 2) {
    var _captRouter = (capture.capture_routers || {})[nets[0]];
    targetNode = nodes.find(function(n) {
      return n.id === _captRouter;
    }) || nodes.find(function(n) {
      return n.target;
    }) || nodes[0] || {
      id: "r1"
    };
    otherNodes = _captMembers.filter(function(id) {
      return id !== targetNode.id;
    }).map(function(id) {
      return nodes.find(function(n) {
        return n.id === id;
      }) || {
        id: id
      };
    });
  } else {
    targetNode = nodes.find(function(n) {
      return n.target;
    }) || nodes[0] || {
      id: "r1"
    };
    otherNodes = nodes.filter(function(n) {
      return !n.target;
    });
  }
  var html = '<div class="capture-header">';
  var _capTitle = _isOspfProto ? "OSPF Capture" : "Ping &amp; Capture";
  html += '<h3 onclick="toggleCapture()" style="cursor:pointer">' + _capTitle + "</h3>";
  var _btnLabel = _isOspfProto ? "Capture Go!" : "Ping Go!";
  html += '<button class="btn capture-btn" id="ping-capture-btn" onclick="captureGo()" style="padding:6px 14px;font-size:13px">' + _btnLabel + "</button>";
  html += '<span class="capture-status" id="capture-status" style="font-size:11px;color:#888"></span>';
  html += '<div class="capture-header-spacer"></div>';
  html += '<div class="capture-zoom"><button onclick="captureZoom(-1)" title="縮小">−</button>';
  html += '<span id="capture-zoom-level">100%</span>';
  html += '<button onclick="captureZoom(1)" title="拡大">+</button></div>';
  html += '<span class="capture-toggle" id="capture-toggle" onclick="toggleCapture()" style="cursor:pointer">▼</span>';
  html += "</div>";
  var isOspf = config.xray && config.xray.protocol === "ospf" || config.capture && config.capture.capture_ospf;
  html += '<div class="capture-body" id="capture-body">';
  html += '<div class="capture-tabs">';
  if (isOspf) {
    html += '<button class="tab-btn active" id="tab-btn-flow" onclick="switchTab(\'hello\')">Hello 観測</button>';
    html += '<button class="tab-btn" id="tab-btn-raw" onclick="switchTab(\'raw\')">パケット（詳細）</button>';
  } else {
    html += '<button class="tab-btn active" id="tab-btn-flow" onclick="switchTab(\'flow\')">通信フロー</button>';
    html += '<button class="tab-btn" id="tab-btn-raw" onclick="switchTab(\'raw\')">パケット（詳細）</button>';
  }
  html += '<button class="tab-btn" id="compare-tab-btn" onclick="switchTab(\'compare\')">復旧差分レポート</button>';
  html += '<button class="tab-btn" id="realtime-tab-btn" onclick="switchTab(\'realtime\')">リアルタイムキャプチャ</button>';
  html += "</div>";
  if (isOspf) {
    html += '<div class="tab-content active" id="tab-hello">';
    html += '<div class="ospf-topo"><div class="ospf-topo-nodes" id="ospf-topo-nodes" style="position:relative">';
    html += '<div class="ospf-topo-node"><div class="ospf-node-box' + (targetNode.target ? " target" : "") + '">' + _escapeHtml(targetNode.id) + "</div>";
    html += '<div class="ospf-node-status"><div class="ospf-status-item"><span class="status-label">Hello送信</span> <span class="status-icon" id="' + _escapeHtml(targetNode.id) + '-hello-icon"></span></div></div></div>';
    html += '<div class="ospf-topo-arrow" id="ospf-arrow" style="visibility:hidden">';
    html += '<div class="arrow-shaft"></div><div class="arrow-dst">224.0.0.5</div><div class="arrow-label">OSPF Hello</div></div>';
    if (otherNodes.length > 0) {
      html += '<div class="ospf-topo-node"><div class="ospf-node-box">' + _escapeHtml(otherNodes[0].id) + "</div></div>";
    }
    html += '<div class="measuring-overlay" id="measuring-overlay" style="display:none">';
    html += '<div class="measuring-text">計測中</div><div class="measuring-dots"><span>.</span><span>.</span><span>.</span></div></div>';
    html += "</div></div>";
    html += '<div class="ospf-card" id="ospf-card"><div class="ospf-card-body">';
    html += '<div class="ospf-metric" id="ospf-hello-metric"><div class="value" id="ospf-hello-count">-</div>';
    html += '<div class="label">' + _escapeHtml(targetNode.id) + " の Hello パケット送信数</div></div>";
    html += '<div class="ospf-message" id="ospf-message">Capture Go! を押してキャプチャを開始してください</div>';
    html += '</div><div class="ospf-extra" id="ospf-extra" style="display:none"></div></div>';
    html += "</div>";
    html += '<div class="tab-content" id="tab-raw">';
    html += '<div class="raw-container" style="position:relative">';
    html += '<div class="raw-col"><div class="raw-col-header" style="color:#26c6da">OSPF パケット (' + _escapeHtml(nets[0]) + ")</div>";
    html += '<div class="raw-col-body" id="raw-col-ospf"><div class="raw-empty">キャプチャ実行後にパケットが表示されます</div></div></div>';
    html += '<div class="measuring-overlay" id="measuring-overlay-raw" style="display:none">';
    html += '<div class="measuring-text">計測中</div><div class="measuring-dots"><span>.</span><span>.</span><span>.</span></div></div>';
    html += "</div></div>";
  } else {
    html += '<div class="tab-content active" id="tab-flow">';
    html += '<div class="topo-flow" id="topo-flow"><div class="topo-flow-nodes" id="current-flow">';
    var flowNodes = nodes.filter(function(n) {
      return !n.readonly;
    });
    var allNetworks = config.networks || [];
    for (var fi = 0; fi < flowNodes.length; fi++) {
      var fn = flowNodes[fi];
      var fcls = fn.type === "server" ? "server" : fn.type === "isp" ? "isp" : "router";
      html += '<div class="topo-flow-node ' + fcls + '">' + _escapeHtml(fn.id) + "</div>";
      if (fi < flowNodes.length - 1) {
        if (fi < nets.length) {
          var segNet = nets[fi];
          var segId = segNet.replace("net-", "");
          html += '<div class="topo-flow-segment" id="seg-' + _escapeHtml(segId) + '">';
          html += '<div class="seg-label">' + _escapeHtml(segNet) + "</div>";
          html += '<div class="seg-arrow req"><span class="arrow-line">---&gt;</span> <span class="seg-count" id="' + _escapeHtml(segId) + '-req">-</span></div>';
          html += '<div class="seg-arrow rep"><span class="arrow-line">&lt;---</span> <span class="seg-count" id="' + _escapeHtml(segId) + '-rep">-</span></div>';
          html += "</div>";
        } else {
          var fromId = flowNodes[fi].id;
          var toId = flowNodes[fi + 1].id;
          var foundNet = null;
          for (var ni = 0; ni < allNetworks.length; ni++) {
            var anet = allNetworks[ni];
            if (!anet.members || anet.members.length !== 2) continue;
            var hasFrom = anet.members.some(function(m) {
              return m.node === fromId;
            });
            var hasTo = anet.members.some(function(m) {
              return m.node === toId;
            });
            if (hasFrom && hasTo) {
              foundNet = anet.name;
              break;
            }
          }
          var placeholderNet = foundNet || "net-" + fromId + toId;
          html += '<div class="topo-flow-segment not-captured" style="opacity:0.55">';
          html += '<div class="seg-label">' + _escapeHtml(placeholderNet) + "</div>";
          html += '<div class="seg-arrow req"><span class="arrow-line">---&gt;</span> <span class="seg-count pending" style="color:#78909c">未観測</span></div>';
          html += '<div class="seg-arrow rep"><span class="arrow-line">&lt;---</span> <span class="seg-count pending" style="color:#78909c">未観測</span></div>';
          html += "</div>";
        }
      }
    }
    var roNodes = nodes.filter(function(n) {
      return n.readonly;
    });
    if (roNodes.length > 0 && nets.length > flowNodes.length - 1) {
      var lastNet = nets[nets.length - 1] || "net-wan";
      var lastId = lastNet.replace("net-", "");
      html += '<div class="topo-flow-segment" id="seg-' + _escapeHtml(lastId) + '">';
      html += '<div class="seg-label">' + _escapeHtml(lastNet) + "</div>";
      html += '<div class="seg-arrow req"><span class="arrow-line">---&gt;</span> <span class="seg-count" id="' + _escapeHtml(lastId) + '-req">-</span></div>';
      html += '<div class="seg-arrow rep"><span class="arrow-line">&lt;---</span> <span class="seg-count" id="' + _escapeHtml(lastId) + '-rep">-</span></div>';
      html += "</div>";
      html += '<div class="topo-flow-node isp">' + _escapeHtml(roNodes[0].id) + "</div>";
    }
    html += "</div></div>";
    html += '<div id="before-after-flow" class="before-after-split" style="display:none"></div>';
    html += "</div>";
    html += '<div class="tab-content" id="tab-raw">';
    html += '<div id="packet-summary" style="display:none"></div>';
    html += '<div class="raw-container" id="current-raw"><div class="raw-2col">';
    for (var ri = 0; ri < nets.length; ri++) {
      var rNet = nets[ri];
      var rLabel = lanes[rNet] || rNet;
      html += '<div class="raw-col"><div class="raw-col-header">' + _escapeHtml(rNet) + "</div>";
      html += '<div class="raw-col-body" id="raw-col-' + _escapeHtml(rNet.replace("net-", "")) + '"><div class="raw-empty">-</div></div></div>';
    }
    html += "</div></div>";
    html += '<div id="before-after-raw" class="before-after-split" style="display:none"></div>';
    html += "</div>";
  }
  html += '<div class="tab-content" id="tab-compare">';
  html += '<div class="state-compare-container" id="compare-container">';
  html += '<div style="padding:20px;text-align:center;color:#666;line-height:1.8">まず [Capture Go!] でキャプチャを取得し、修復後にもう一度 [Capture Go!] を実行すると差分が表示されます。</div>';
  html += "</div></div>";
  html += '<div class="tab-content" id="tab-realtime">';
  html += '<div class="rt-capture-container">';
  for (var ni = 0; ni < nets.length; ni++) {
    var net = nets[ni];
    var lane = lanes[net] || net.replace("net-", "").toUpperCase();
    html += '<div class="rt-capture-panel"><div class="rt-capture-header">';
    html += '<span class="rt-net-label">' + _escapeHtml(lane) + "</span>";
    html += '<input class="rt-filter-input" id="rt-filter-' + _escapeHtml(net) + '" type="text" placeholder="filter (e.g. icmp, port 80)" maxlength="80">';
    html += '<button class="rt-capture-btn start" id="rt-btn-' + _escapeHtml(net) + '" onclick="startRealtimeCapture(' + _xrayJsArg(net) + ')">Capture Start</button>';
    html += '<span class="rt-status-msg" id="rt-status-' + _escapeHtml(net) + '"></span></div>';
    html += '<div class="rt-packets" id="rt-packets-' + _escapeHtml(net) + '"><div class="rt-empty">Capture Start を押すとパケットがリアルタイム表示されます</div></div></div>';
  }
  html += "</div>";
  html += '<div class="rt-files-section"><h4>Capture Files</h4><div id="rt-file-list"><div class="rt-no-files">キャプチャファイルはまだありません</div></div></div>';
  html += "</div>";
  html += "</div>";
  return html;
}

function _xrayCaptureCfg() {
  var cfg = window._scenarioConfig || {};
  var cap = cfg.capture || {};
  return {
    nets: cap.nets || [ "net-lan", "net-wan" ],
    lanes: cap.lanes || {
      "net-lan": "LAN",
      "net-wan": "WAN"
    },
    nodes: cfg.nodes || []
  };
}

window.xraySetSegCount = function(id, count, total) {
  var el = document.getElementById(id);
  if (!el) return;
  var ok = count > 0;
  var d = Math.min(count, total);
  el.textContent = d + "/" + total + (ok ? " ✔" : " ✖");
  el.className = "seg-count " + (ok ? "ok" : "fail");
  var arrow = el.closest && el.closest(".seg-arrow");
  if (arrow) {
    var line = arrow.querySelector(".arrow-line");
    if (line) {
      if (ok) line.classList.add("active"); else line.classList.remove("active");
    }
  }
};

window.xrayUpdateFlowCounts = function(events, status) {
  if (!events) return;
  var c = _xrayCaptureCfg();
  var total = status && status.ping_total || 10;
  var counts = {};
  c.nets.forEach(function(n) {
    counts[n] = {
      req: 0,
      rep: 0
    };
  });
  events.forEach(function(e) {
    if (e.ok === false) return;
    var net = c.nets.find(function(n) {
      return c.lanes[n] === e.lane;
    });
    if (net && (e.direction === "req" || e.direction === "rep")) {
      counts[net][e.direction]++;
    }
  });
  c.nets.forEach(function(n) {
    var id = n.replace("net-", "");
    window.xraySetSegCount(id + "-req", counts[n].req, total);
    window.xraySetSegCount(id + "-rep", counts[n].rep, total);
  });
};

window.xrayResetFlowCounts = function() {
  var c = _xrayCaptureCfg();
  c.nets.forEach(function(n) {
    var id = n.replace("net-", "");
    [ "req", "rep" ].forEach(function(d) {
      var el = document.getElementById(id + "-" + d);
      if (el) {
        el.textContent = "-";
        el.className = "seg-count pending";
      }
    });
  });
};

window.xrayResetArrowColors = function() {
  document.querySelectorAll(".arrow-line").forEach(function(el) {
    el.classList.remove("active");
  });
};

window.xrayBuildRawSummary = function(packets) {
  var c = _xrayCaptureCfg();
  var focusNet = c.nets[c.nets.length - 1];
  var focusLane = c.lanes[focusNet] || focusNet;
  var routerLabel = "r1 (" + _escapeHtml(focusLane) + ")";
  if (!packets || packets.length === 0) {
    return "📡 " + routerLabel + " でパケットは観測されませんでした";
  }
  var focusPkts = packets.filter(function(p) {
    return p.net === focusNet;
  });
  if (focusPkts.length === 0) {
    return "📡 " + routerLabel + " でパケットは観測されませんでした";
  }
  var bgpPkts = focusPkts.filter(function(p) {
    return p.proto === "BGP" || p.proto === "TCP";
  });
  var ospfPkts = focusPkts.filter(function(p) {
    return p.proto === "OSPF";
  });
  var arpPkts = focusPkts.filter(function(p) {
    return p.proto === "ARP";
  });
  var extra = "";
  if (bgpPkts.length) {
    var hasSyn = bgpPkts.some(function(p) {
      return p.raw_line && p.raw_line.indexOf("[S]") !== -1;
    });
    extra += " ／ 🔗 BGP(TCP179) " + bgpPkts.length + " 件" + (hasSyn ? "（SYN 観測）" : "");
  }
  if (ospfPkts.length) extra += " ／ 🌐 OSPF " + ospfPkts.length + " 件";
  if (arpPkts.length) {
    var arpHasReply = arpPkts.some(function(p) {
      return (p.icmp_type || "").indexOf("reply") !== -1;
    });
    extra += " ／ 📨 ARP " + arpPkts.length + " 件" + (arpHasReply ? "" : "（応答なし）");
  }
  var icmpPkts = focusPkts.filter(function(p) {
    return p.proto === "ICMP";
  });
  var hasReq = icmpPkts.some(function(p) {
    return p.raw_line && (p.raw_line.indexOf("request") !== -1 || p.raw_line.indexOf("echo request") !== -1);
  });
  var hasRep = icmpPkts.some(function(p) {
    return p.raw_line && (p.raw_line.indexOf("reply") !== -1 || p.raw_line.indexOf("echo reply") !== -1);
  });
  var base;
  if (!icmpPkts.length) base = "📡 " + routerLabel + " で ICMP は観測されませんでした"; else if (hasReq && hasRep) base = "📡 " + routerLabel + " で ICMP Echo Request/Reply が観測されました"; else if (hasReq) base = "📡 " + routerLabel + " で ICMP Echo Request のみ観測（Reply なし）"; else base = "📡 " + routerLabel + " で ICMP パケットが " + icmpPkts.length + " 件観測されました";
  return base + extra;
};

function _xrayRenderPacketsToCol(pkts) {
  if (!pkts || pkts.length === 0) return '<div class="raw-empty">-</div>';
  return pkts.map(function(p) {
    var ts = new Date(p.ts * 1e3).toLocaleTimeString("ja-JP", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      fractionalSecondDigits: 1
    });
    var proto = p.proto || "ICMP";
    if (proto === "OSPF" || proto === "BGP" || proto === "TCP") {
      var cls = proto === "OSPF" ? "ospf" : "bgp";
      var body = _escapeHtml((p.raw_line || "").replace(/^\S+\s+IP\s+/, ""));
      body = body.replace(/Flags\s+\[S\]/g, '<span style="color:#e74c3c;font-weight:bold">Flags [S]</span>');
      return '<div class="raw-line ' + cls + '"><span class="raw-ts">' + ts + "</span>" + '<span class="raw-dir" style="font-weight:bold;min-width:3.2em">' + _escapeHtml(proto) + "</span>" + body + "</div>";
    }
    if (proto === "ARP") {
      var arpBody = _escapeHtml((p.raw_line || "").replace(/^\S+\s+/, "").replace(/Ethernet \(len \d+\), IPv4 \(len \d+\), /, ""));
      return '<div class="raw-line arp"><span class="raw-ts">' + ts + "</span>" + '<span class="raw-dir" style="font-weight:bold;min-width:3.2em">ARP</span>' + arpBody + "</div>";
    }
    var isReq = p.raw_line && (p.raw_line.indexOf("request") !== -1 || p.raw_line.indexOf("echo request") !== -1);
    var dir = isReq ? "req" : "rep";
    var dirLabel = isReq ? "→" : "←";
    var body = _escapeHtml((p.raw_line || "").replace(/.*ICMP\s*/, ""));
    return '<div class="raw-line ' + dir + '"><span class="raw-ts">' + ts + '</span><span class="raw-dir ' + dir + '">' + dirLabel + "</span>" + body + "</div>";
  }).join("");
}

window.xrayRenderRawPackets = function(packets) {
  var c = _xrayCaptureCfg();
  var summaryEl = document.getElementById("packet-summary");
  document.querySelectorAll("#tab-raw .raw-col-body").forEach(function(el) {
    el.innerHTML = '<div class="raw-empty">-</div>';
  });
  if (!packets || packets.length === 0) {
    if (summaryEl) summaryEl.style.display = "none";
    return;
  }
  var viewPkts = packets.slice();
  if (summaryEl) {
    summaryEl.innerHTML = window.xrayBuildRawSummary(packets);
    summaryEl.style.display = "block";
  }
  c.nets.forEach(function(n) {
    var id = n.replace("net-", "");
    var col = document.getElementById("raw-col-" + id);
    if (!col) return;
    var pkts = viewPkts.filter(function(p) {
      return p.net === n;
    });
    col.innerHTML = _xrayRenderPacketsToCol(pkts);
    col.scrollTop = col.scrollHeight;
  });
};

window.xrayBuildRawHTML = function(packets) {
  var c = _xrayCaptureCfg();
  var result = {};
  c.nets.forEach(function(n) {
    var id = n.replace("net-", "");
    if (!packets || packets.length === 0) {
      result[id] = '<div class="raw-empty">-</div>';
      return;
    }
    var pkts = packets.filter(function(p) {
      return p.net === n;
    });
    result[id] = _xrayRenderPacketsToCol(pkts);
  });
  return result;
};

window.xrayBuildFlowHTML = function(flowData) {
  if (!flowData || !flowData.events) return '<div style="color:#555;padding:10px">データなし</div>';
  var c = _xrayCaptureCfg();
  var total = flowData.status && flowData.status.ping_total || 10;
  var counts = {};
  c.nets.forEach(function(n) {
    counts[n] = {
      req: 0,
      rep: 0
    };
  });
  flowData.events.forEach(function(e) {
    if (e.ok === false) return;
    var net = c.nets.find(function(n) {
      return c.lanes[n] === e.lane;
    });
    if (net && (e.direction === "req" || e.direction === "rep")) {
      counts[net][e.direction]++;
    }
  });
  function fmtCount(cnt, t) {
    var ok = cnt > 0;
    var d = Math.min(cnt, t);
    return '<span class="seg-count ' + (ok ? "ok" : "fail") + '">' + d + "/" + _escapeHtml(t) + (ok ? " ✔" : " ✖") + "</span>";
  }
  function arrowCls(cnt) {
    return cnt > 0 ? "arrow-line active" : "arrow-line";
  }
  function segHTML(segNet) {
    var cnt = counts[segNet] || {
      req: 0,
      rep: 0
    };
    return '<div class="topo-flow-segment"><div class="seg-label">' + _escapeHtml(segNet) + "</div>" + '<div class="seg-arrow req"><span class="' + arrowCls(cnt.req) + '">---&gt;</span> ' + fmtCount(cnt.req, total) + "</div>" + '<div class="seg-arrow rep"><span class="' + arrowCls(cnt.rep) + '">&lt;---</span> ' + fmtCount(cnt.rep, total) + "</div>" + "</div>";
  }
  function placeholderSegHTML(netName) {
    return '<div class="topo-flow-segment not-captured" style="opacity:0.55">' + '<div class="seg-label">' + _escapeHtml(netName) + "</div>" + '<div class="seg-arrow req"><span class="arrow-line">---&gt;</span> <span class="seg-count pending" style="color:#78909c">未観測</span></div>' + '<div class="seg-arrow rep"><span class="arrow-line">&lt;---</span> <span class="seg-count pending" style="color:#78909c">未観測</span></div>' + "</div>";
  }
  var flowNodes = c.nodes.filter(function(n) {
    return !n.readonly;
  });
  var roNodes = c.nodes.filter(function(n) {
    return n.readonly;
  });
  if (flowNodes.length === 0) {
    flowNodes = [ {
      id: "sv",
      type: "server"
    }, {
      id: "r1",
      type: "router"
    } ];
    roNodes = [ {
      id: "inet",
      type: "isp"
    } ];
  }
  var cfg = window._scenarioConfig || {};
  var allNetworks = cfg.networks || [];
  function inferNetName(fromId, toId) {
    for (var ni = 0; ni < allNetworks.length; ni++) {
      var anet = allNetworks[ni];
      if (!anet.members || anet.members.length !== 2) continue;
      var hasFrom = anet.members.some(function(m) {
        return m.node === fromId;
      });
      var hasTo = anet.members.some(function(m) {
        return m.node === toId;
      });
      if (hasFrom && hasTo) return anet.name;
    }
    return "net-" + fromId + toId;
  }
  var html = '<div class="topo-flow-nodes" style="font-family:monospace">';
  for (var i = 0; i < flowNodes.length; i++) {
    var n = flowNodes[i];
    var cls = n.type === "server" ? "server" : n.type === "isp" ? "isp" : "router";
    html += '<div class="topo-flow-node ' + cls + '">' + _escapeHtml(n.id) + "</div>";
    if (i < flowNodes.length - 1) {
      if (i < c.nets.length) {
        html += segHTML(c.nets[i]);
      } else {
        html += placeholderSegHTML(inferNetName(flowNodes[i].id, flowNodes[i + 1].id));
      }
    }
  }
  if (roNodes.length > 0 && c.nets.length > flowNodes.length - 1) {
    var lastNet = c.nets[c.nets.length - 1];
    html += segHTML(lastNet);
    html += '<div class="topo-flow-node isp">' + _escapeHtml(roNodes[0].id) + "</div>";
  }
  html += "</div>";
  return html;
};

window.xrayShowBeforeAfterFlow = function(initialFlowData, latestFlowData) {
  var container = document.getElementById("before-after-flow");
  if (!container) return;
  container.innerHTML = '<div class="ba-section before"><div class="ba-label">初期状態 (Before)</div><div class="ba-content">' + window.xrayBuildFlowHTML(initialFlowData) + "</div></div>" + '<div class="ba-section after"><div class="ba-label">復旧後 (After)</div><div class="ba-content">' + window.xrayBuildFlowHTML(latestFlowData) + "</div></div>";
  container.style.display = "block";
};

window.xrayShowBeforeAfterRaw = function(initialRawData, latestRawData) {
  var container = document.getElementById("before-after-raw");
  if (!container) return;
  var c = _xrayCaptureCfg();
  var beforeRaw = window.xrayBuildRawHTML(initialRawData);
  var afterRaw = window.xrayBuildRawHTML(latestRawData);
  var beforeSummary = window.xrayBuildRawSummary(initialRawData);
  var afterSummary = window.xrayBuildRawSummary(latestRawData);
  var focusNet = c.nets[c.nets.length - 1];
  function rawColsHTML(rawMap) {
    return c.nets.map(function(n) {
      var id = n.replace("net-", "");
      var hl = n === focusNet && c.nets.length > 1 ? " wan-highlight" : "";
      var label = c.lanes[n] || n;
      return '<div class="raw-col' + hl + '"><div class="raw-col-header">' + _escapeHtml(label) + " (" + _escapeHtml(n) + ")</div>" + '<div class="raw-col-body" style="max-height:200px">' + (rawMap[id] || '<div class="raw-empty">-</div>') + "</div></div>";
    }).join("");
  }
  container.innerHTML = '<div class="ba-section before"><div class="ba-label">初期状態 (Before)</div><div class="ba-content">' + '<div style="padding:6px 10px;margin-bottom:8px;border-radius:4px;font-size:12px;background:#0a0a0a;border-left:3px solid #e74c3c;color:#ccc">' + beforeSummary + "</div>" + '<div class="raw-2col">' + rawColsHTML(beforeRaw) + "</div>" + "</div></div>" + '<div class="ba-section after"><div class="ba-label">復旧後 (After)</div><div class="ba-content">' + '<div style="padding:6px 10px;margin-bottom:8px;border-radius:4px;font-size:12px;background:#0a0a0a;border-left:3px solid #27ae60;color:#ccc">' + afterSummary + "</div>" + '<div class="raw-2col">' + rawColsHTML(afterRaw) + "</div>" + "</div></div>";
  container.style.display = "block";
};

function _xrayCountTargetPeers(config, targetId) {
  var nets = config.networks || config.topology && config.topology.networks || [];
  return nets.filter(function(net) {
    return (net.members || []).some(function(m) {
      return (m.node || m.name) === targetId;
    });
  }).length;
}

function _xrayIsDualLinkApexLayout(config) {
  if (!config || config.layout !== "inverted_v") return false;
  var target = (config.nodes || []).find(function(n) {
    return n.target;
  });
  if (!target) return false;
  return _xrayCountTargetPeers(config, target.id) >= 2;
}

/* nx_de_main_truth (DeepDive - the two main links, any neighbor count): the link interface / session facts for one main peer.
   {iface, fixed, lo, noIp, down, noSess} - see the U9 tool header. null without cfg.links (RCL) = unchanged. */
function _xrayDeMainTruth(s, cfg, peer) {
  s = s || {}; cfg = cfg || (typeof window !== "undefined" && window._scenarioConfig) || {};
  if (!peer || !Array.isArray(cfg.links) || !cfg.links.length) return null;
  var nodes = cfg.nodes || [];
  var tgt = String(s.target_node || (nodes.filter(function(n) { return n && n.target; })[0] || {}).id || "").replace("topo-node-", "");
  if (!tgt) return null;
  var L = [];
  cfg.links.forEach(function(l) {
    if (!l) return;
    var f = l.a === tgt && l.b === peer ? l.aIf : l.b === tgt && l.a === peer ? l.bIf : "";
    if (f && typeof window !== "undefined" && typeof window._xrayDeIfName === "function") f = window._xrayDeIfName(s, f) || f;   /* nx_de_main_truth_v3: the state's own name (SR Linux e1-N -> ethernet-1/N.0) */
    if (f && !/^lo/i.test(f) && L.indexOf(f) < 0) L.push(f);
  });
  if (!L.length) return null;
  var f0 = String(s[peer + "_iface"] || ""), lo = /^lo/i.test(f0), iface = !f0 || lo ? L[0] : f0;
  /* nx_de_main_truth_v4: a peer with parallel links - the main link is the one the tunnels drew as main (U10: the link that is up),
     even when an older state's <peer>_iface points at the link that is down (else two labels with the same name) */
  if (L.length > 1 && !lo && typeof _xrayDeTunnels === "function") { try { var _tm = _xrayDeTunnels(s, cfg).filter(function(t) { return t.peer === peer && !t.same && t.main && t.iface; })[0]; if (_tm && L.indexOf(_tm.iface) >= 0) iface = _tm.iface; } catch (_eTm) {} }
  var it = (s.interfaces || {})[iface], row = null;
  (s.peer_links || []).some(function(r) { if (r && r.iface === iface) { row = r; return true; } return false; });
  var ip = it ? it.ip : row ? row.ip : null, noIp = ip != null && !String(ip).split("/")[0];
  var sessUp = !!(s[peer + "_established"] || s[peer + "_has_full"] || s[peer + "_neighbor_state"] === "Established" || s[peer + "_neighbor_state"] === "Full");
  /* nx_de_main_truth_v2: the peer's session leaves by ANOTHER link (collector peer_map: <peer>_iface = the exit iface of the route
     to its loopback) - both names in this state's interfaces, so a vendor naming difference never counts */
  var ifs0 = s.interfaces || {}, elsewhere = !!(f0 && !lo && L.indexOf(f0) < 0 && ifs0[f0] && ifs0[L[0]]);
  /* ...or the key is there but empty: peer_map leaves <peer>_iface = "" for a neighbor whose loopback route leaves by another
     link (an older collector always filled a neighbor's iface from the topology links; a missing key = no session data) */
  if (!elsewhere && f0 === "" && Object.prototype.hasOwnProperty.call(s, peer + "_iface")) elsewhere = true;
  if (elsewhere) { iface = L[0]; it = ifs0[iface]; row = null; (s.peer_links || []).some(function(r) { if (r && r.iface === iface) { row = r; return true; } return false; }); ip = it ? it.ip : row ? row.ip : null; noIp = ip != null && !String(ip).split("/")[0]; }
  return { iface: iface, fixed: iface !== f0, lo: lo, elsewhere: elsewhere, off: lo || elsewhere, noIp: noIp, down: it ? it.up === false : row ? row.up === false : false, noSess: noIp && !(sessUp && !elsewhere) };
}
if (typeof window !== "undefined") window._xrayDeMainTruth = _xrayDeMainTruth;

function _xrayApplyDualLinkLabels(s, peers) {
  var lIf = s[peers.left + "_iface"] || "?";
  var rIf = s[peers.right + "_iface"] || "?";
  try { var _tlL = _xrayDeMainTruth(s, null, peers.left), _tlR = _xrayDeMainTruth(s, null, peers.right); if (_tlL && _tlL.fixed) lIf = _tlL.iface; if (_tlR && _tlR.fixed) rIf = _tlR.iface; } catch (_eTl) {}   /* nx_de_main_truth: link iface, not "lo" */
  var lLabel = document.querySelector(".de-label.in");
  var rLabel = document.querySelector(".de-label.out");
  if (lLabel) lLabel.textContent = lIf + " - " + peers.left;
  if (rLabel) rLabel.textContent = rIf + " - " + peers.right;
}

function _xrayApplyDualLinkBeam(beam, linkInfo, ifaces) {
  if (!beam) return;
  if (window._xrayEcmpPaintBeams) { clearTimeout(window._nxEcmpBeamT); window._nxEcmpBeamT = setTimeout(window._xrayEcmpPaintBeams, 0); }   /* nx_ecmp_fix2: ECMP colours win over this restyle */
  var ifDown = linkInfo.ifName && ifaces[linkInfo.ifName] && !ifaces[linkInfo.ifName].up;
  if (ifDown) {
    beam.style.setProperty("background", "repeating-linear-gradient(90deg,rgba(255,60,60,0.5) 0px,rgba(255,60,60,0.5) 8px,transparent 8px,transparent 16px)", "important");
    beam.style.setProperty("box-shadow", "none", "important");
  } else {
    beam.style.setProperty("background", "var(--xto-link,#00e5ff)", "important");
    beam.style.setProperty("box-shadow", "0 0 20px rgba(var(--xto-link-rgb,0,229,255),0.7),0 0 50px rgba(var(--xto-link-rgb,0,229,255),0.3)", "important");
  }
}

function _xrayApplyDualLinkBeams(s, leftLink, rightLink) {
  var ifaces = s.interfaces || {};
  _xrayApplyDualLinkBeam(document.querySelector(".de-beam.in"), leftLink, ifaces);
  _xrayApplyDualLinkBeam(document.querySelector(".de-beam.out"), rightLink, ifaces);
}

function _xrayApplyDualLinkEnergyOrb(orb, linkInfo, ifaces) {
  if (!orb) return;
  var ifDown = linkInfo.ifName && ifaces[linkInfo.ifName] && !ifaces[linkInfo.ifName].up;
  if (ifDown) {
    orb.style.setProperty("background", "radial-gradient(circle,rgba(255,80,60,0.6) 0%,rgba(255,60,60,0.2) 40%,transparent 70%)", "important");
    orb.style.setProperty("box-shadow", "0 0 10px rgba(255,60,60,0.3)", "important");
    orb.style.setProperty("animation", "none", "important");
  } else {
    orb.style.setProperty("background", "radial-gradient(circle,#fff 0%,rgba(var(--xto-link-rgb,0,229,255),0.9) 25%,rgba(var(--xto-link-rgb,0,229,255),0.3) 50%,transparent 70%)", "important");
    orb.style.setProperty("box-shadow", "0 0 25px 10px rgba(var(--xto-link-rgb,0,229,255),0.5),0 0 60px rgba(var(--xto-link-rgb,0,229,255),0.25)", "important");
    orb.style.removeProperty("animation");
  }
}

function _xrayApplyDualLinkEnergies(s, leftLink, rightLink) {
  var ifaces = s.interfaces || {};
  _xrayApplyDualLinkEnergyOrb(document.querySelector(".de-energy.el"), leftLink, ifaces);
  _xrayApplyDualLinkEnergyOrb(document.querySelector(".de-energy.er"), rightLink, ifaces);
}

/* nx_de_extra_dom: CSS for the extra links (copies of the right-side geometry / tunnel-active look, scoped to .de-x).
   Injected only when an extra is rendered (3+ peers) -> pages with <=2 peers get no new rule. */
function _xrayDeXInjectCss() {
  if (document.getElementById("xray-de-x-css")) return;
  var st = document.createElement("style");
  st.id = "xray-de-x-css";
  st.textContent = ".xray-deep-engine .de-x{position:absolute;inset:0;pointer-events:none;transform-origin:50% 50%}" +
    ".de-x .de-x-beam{left:calc(50% + 60px);right:0;background:var(--xto-link,#00e5ff)}" +
    ".de-x .de-x-energy{left:calc(50% + 60px)}" +
    ".de-x .de-x-hout{top:calc(50% + 10px)}" +
    ".de-x .de-x-hin{top:calc(50% - 18px)}" +
    ".de-x .de-x-marker{right:1.67%;transform:translate(50%,-50%)}" +
    ".de-x .de-x-label{right:10px;transform:translateY(14px)}" +
    ".de-x .de-x-tunnel:not(.tunnel-active):not(.tunnel-2way){height:0!important;opacity:0!important}" +
    ".de-x .de-x-tunnel.tunnel-active,.de-x .de-x-tunnel.tunnel-2way{height:36px!important;opacity:1!important}" +
    ".de-x .de-x-tunnel.tunnel-active .de-tunnel-fill{opacity:1}" +
    ".de-x .de-x-tunnel.tunnel-active .de-tunnel-wall{background:var(--xto-ospf,#39ff14);box-shadow:0 0 6px rgba(var(--xto-ospf-rgb,57,255,20),0.5),0 0 14px rgba(var(--xto-ospf-rgb,57,255,20),0.2)}" +
    ".de-x .de-x-tunnel.tunnel-active .de-tunnel-label{opacity:1;color:var(--xto-ospf,#39ff14);text-shadow:0 0 8px rgba(var(--xto-ospf-rgb,57,255,20),0.5);animation:xtunnelLabelPulse 2s ease-in-out infinite alternate}" +
    ".de-x.de-x-down .de-x-marker{border-color:var(--xto-linkDown,#ff4d4d);z-index:11}" +
    ".de-x.de-x-down .de-x-marker::after{content:\"\\2716\";position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:28px;height:28px;background:rgba(220,40,40,0.85);border:2px solid #ef5350;border-radius:50%;color:#fff;font-size:14px;line-height:24px;text-align:center;box-shadow:0 0 12px rgba(239,83,80,0.7),0 0 30px rgba(239,83,80,0.3);pointer-events:none;z-index:11}" +
    ".de-x-label.de-x-down{color:#ef5350!important;text-shadow:0 0 6px rgba(239,83,80,0.5)!important}" +
    ".de-x.de-x-noip,.de-x-label.de-x-noip{opacity:0.45}" +
    ".xray-deep-engine.de-angle-single-tilt .de-label.de-x-label:not([style*=\"display: none\"]),.xray-deep-engine.de-angle-single-tilt .de-x .de-if-marker.de-x-marker{display:block!important}" +   /* nx_de_parallel: a single-link node with a parallel link */
    "body.trace-active .de-x,body.trace-active .de-side-x,body.trace-active .de-x-label{display:none!important}";
  (document.head || document.documentElement).appendChild(st);
}

/* nx_de_extra_dom: link state for ONE link (peer + local iface), same rules as the _leftLink / _rightLink builders in
   xrayBuildApplyState. When the collector sends s.peer_links (U8) and this iface is NOT the one the per-peer keys
   describe (= 2nd link to the same peer), the per-link row is used instead of the overwritten <peer>_* keys. */
function _xrayDeLinkInfo(s, peerId, iface, ospfMode) {
  s = s || {};
  var ifName = iface || s[peerId + "_iface"] || "";
  var row = null;
  (s.peer_links || []).some(function(r) { if (r && r.iface === ifName) { row = r; return true; } return false; });
  var ifaces = s.interfaces || {};
  var perPeer = !row || s[peerId + "_iface"] === ifName;
  /* the peer's session runs over ANOTHER interface (e.g. iBGP over lo while this is an IP-less spare link) and no per-link row:
     the session is not on this link -> link only (no session colour / Hello / arrow) */
  var _sessIf = s[peerId + "_iface"];
  if (!row && _sessIf && ifName && _sessIf !== ifName) {
    return { up: false, fallback: false, ifName: ifName, proto: "", noSession: true, ifaceDown: !!(ifName && ifaces[ifName] && !ifaces[ifName].up) };
  }
  var ospfOf = function() {
    if (perPeer) {
      if (s[peerId + "_ospf_state"] === undefined && s[peerId + "_ospf_full"] === undefined) return null;
      return { full: !!(s[peerId + "_ospf_full"] === true || s[peerId + "_ospf_state"] === "Full"), state: s[peerId + "_ospf_state"] };
    }
    if (row.ospf_state === undefined && row.ospf_full === undefined) return null;
    return { full: !!(row.ospf_full === true || row.ospf_state === "Full"), state: row.ospf_state };
  };
  var link;
  if (ospfMode) {
    var full = perPeer ? (s[peerId + "_has_full"] !== undefined ? !!s[peerId + "_has_full"] : false) : !!row.full;
    var nbr = perPeer ? (s[peerId + "_neighbor_state"] || "None") : (row.state || "None");
    var _o = ospfOf();
    if (_o) {
      full = _o.full;
      nbr = full ? "Full" : (_o.state || "None");
      if (nbr === "Down" && s.iface_hellos && ifName && !Object.prototype.hasOwnProperty.call(s.iface_hellos, ifName)) nbr = "None";
    }
    var _rr = s.route_resolution || {};
    var _act = full || nbr !== "None";
    var _isStatic = !!(s.has_static || s.has_floating_static) && !_act && _rr.protocol === "static" && _rr.out_iface === ifName;
    link = { up: full, fallback: _isStatic, ifName: ifName, nbrState: nbr, proto: "ospf" };
  } else {
    var bgpUp = perPeer ? !!(s[peerId + "_established"] || s[peerId + "_has_full"] || s[peerId + "_neighbor_state"] === "Established" || s[peerId + "_neighbor_state"] === "Full") : !!row.full;
    var _ob = ospfOf();
    var _os = _ob ? (_ob.state || "") : "";
    var _ospfOn = !!(_ob && (_ob.full || (_os && _os !== "Down" && _os !== "None")));
    var _lp = _ospfOn ? (s.bgp_configured ? "coexist" : "ospf") : "bgp";
    var _ospfUp = perPeer ? !!(s[peerId + "_has_full"] || s[peerId + "_ospf_full"] === true || s[peerId + "_ospf_state"] === "Full") : !!(_ob && _ob.full);
    link = { up: _lp === "bgp" ? bgpUp : (_ospfUp || bgpUp), fallback: false, nbrState: _lp !== "bgp" ? (_os || "Full") : undefined,
      bgpUp: bgpUp, ospfUp: _ospfUp, ifName: ifName, proto: _lp };
  }
  link.ifaceDown = !!(ifName && ifaces[ifName] && !ifaces[ifName].up);
  /* a link without an IP and no session up on it (e.g. a spare link whose peer the state names by this interface): no session
     colour / Hello - same rule as the two main links (U9). A session that IS up stays (BGP unnumbered). */
  var _it = ifName && ifaces[ifName];
  if (_it && !String(_it.ip || "").split("/")[0] && !link.up && !link.bgpUp && !link.ospfUp) {
    return { up: false, fallback: false, ifName: ifName, proto: "", noSession: true, ifaceDown: link.ifaceDown };
  }
  return link;
}

/* nx_de_extra_dom: colour / DOWN / no-IP / protocol classes for every rendered .de-x. Returns [{el: tunnel, link}] for
   _xrayApplyDualLinkTunnels. No .de-x (<=2 peers) -> [] = nothing changes. */
function _xrayApplyDeExtras(s, ospfMode) {
  var de = document.querySelector(".xray-deep-engine");
  if (!de || !s) return [];
  var xs = de.querySelectorAll(".de-x");
  if (!xs.length) return [];
  var ifaces = s.interfaces || {}, out = [];
  for (var i = 0; i < xs.length; i++) {
    var x = xs[i], peer = x.getAttribute("data-peer") || "", iface = x.getAttribute("data-iface") || s[peer + "_iface"] || "";
    var _ifS = _xrayIfToState(iface, s);   /* nx_de_srl_ifname */
    if (_ifS !== iface) { var _lbS = de.querySelector('.de-x-label[data-x="' + x.getAttribute("data-x") + '"]'); x.setAttribute("data-iface", _ifS); if (_lbS) _lbS.setAttribute("data-iface", _ifS); iface = _ifS; }
    var link = _xrayDeLinkInfo(s, peer, iface, ospfMode);
    _xrayApplyDualLinkBeam(x.querySelector(".de-x-beam"), link, ifaces);
    _xrayApplyDualLinkEnergyOrb(x.querySelector(".de-x-energy"), link, ifaces);
    var it = iface && ifaces[iface];
    var hasIp = !!(it && String(it.ip || "").split("/")[0]);
    x.classList.toggle("de-x-down", link.ifaceDown);
    x.classList.toggle("de-x-noip", !hasIp && !link.ifaceDown);
    /* the label may have been lifted to the engine root by _xrayDeAngleView (U2b) -> find it by its index */
    var lb = x.querySelector(".de-x-label") || de.querySelector('.de-x-label[data-x="' + x.getAttribute("data-x") + '"]');
    if (lb) {
      lb.textContent = (iface ? iface + " - " : "") + peer;
      lb.classList.toggle("de-x-down", link.ifaceDown);
      lb.classList.toggle("de-x-noip", !hasIp && !link.ifaceDown);
    }
    x.classList.toggle("de-x-nosess", !!link.noSession);
    var _xt = x.querySelector(".de-x-tunnel");
    if (link.noSession) { if (_xt) _xt.className = "de-tunnel de-x-tunnel"; continue; }   /* no session on this link: no tunnel */
    out.push({ el: _xt, link: link });
  }
  return out;
}

function _xrayApplyDualLinkTunnels(leftLink, rightLink) {
  var tLeft = document.getElementById("de-tunnel-left");
  var tRight = document.getElementById("de-tunnel-right");
  function _apply(el, link) {
    if (!el) return;
    el.classList.remove("tunnel-2way", "de-side-bgp", "de-side-bgp-idle", "de-side-ospf-full", "de-side-ospf-exchange", "de-side-ospf-2way", "de-side-ospf-init", "de-coexist", "de-coexist-full", "de-coexist-exchange", "de-coexist-2way", "de-coexist-init", "de-coexist-none");

    // "link down → no tunnel") instead of the dashed idle style. The down link stays marked via the beam's
    // is-input/output-down red-dash + ✖ if-marker. RCL keeps the dashed-idle rendering (byte-identical).
    if (link.ifaceDown && typeof window !== "undefined" && window.xrayCore) {
      el.classList.toggle("tunnel-active", false);
      return;
    }
    if (link.proto === "coexist") {

      el.classList.toggle("tunnel-active", true);
      el.classList.toggle("de-side-bgp", !!link.bgpUp);
      el.classList.toggle("de-side-bgp-idle", !link.bgpUp);
      var _cob = _xrayOspfBucket(link.nbrState || (link.ospfUp ? "Full" : ""));
      el.classList.add("de-coexist");
      el.classList.add("de-coexist-" + _cob);
      return;
    }
    if (link.proto === "bgp") {
      el.classList.toggle("tunnel-active", true);
      el.classList.toggle("de-side-bgp", !!link.up);
      el.classList.toggle("de-side-bgp-idle", !link.up);
      return;
    }
    var _ob = _xrayOspfBucket(link.nbrState || (link.up ? "Full" : ""));
    var _ospf = _ob !== "none";
    el.classList.toggle("tunnel-active", !!link.up || _ospf);
    [ "full", "exchange", "2way", "init" ].forEach(function(b) {
      el.classList.toggle("de-side-ospf-" + b, _ospf && b === _ob);
    });
  }
  _apply(tLeft, leftLink);
  _apply(tRight, rightLink);
  (arguments[2] || []).forEach(function(x) { _apply(x.el, x.link); });  /* nx_de_extra_dom */
}

function _xrayApplyDualLinkDirection(s, peers) {
  var rr = s.route_resolution || {};
  window._xrayFwdIface = null;   /* nx_deep_n_u3: set below only when the exit is an extra link */
  if (window._xrayIsTransit) {
    window._xrayFwdDirection = "right";
    document.body.classList.remove("ping-left");
    return;
  }
  var _edIfk = Object.keys(s.interfaces || {});
  var _edNonLo = _edIfk.filter(function(k) {
    return k !== "lo";
  });
  var _edWan = s.wan_iface || rr.out_iface || _edIfk[0] || "";
  var _edLan = s.lan_iface || _edIfk[_edIfk.length - 1] || _edWan;
  if (_edWan && _edWan === _edLan && _edNonLo.length <= 1) {
    window._xrayFwdDirection = "right";
    document.body.classList.remove("ping-left");
    window._xrayDirDbg = {
      singleLinkEdge: true,
      out: rr.out_iface,
      wan: _edWan
    };
    return;
  }
  var _lIf = s[peers.left + "_iface"];
  var _rIf = s[peers.right + "_iface"];
  try { var _tdL = _xrayDeMainTruth(s, null, peers.left), _tdR = _xrayDeMainTruth(s, null, peers.right); if (_tdL && _tdL.lo) _lIf = _tdL.iface; if (_tdR && _tdR.lo) _rIf = _tdR.iface; } catch (_eTd) {}   /* nx_de_main_truth */
  var _lan = s.lan_iface || function() {
    var k = Object.keys(s.interfaces || {});
    return k[k.length - 1];
  }();

  //   select prefix re-resolved every poll from live routing_table(selected row), not click-iface-fixed:
  //   (a) spurious flip suppressed(route unchanged -> same iface, never snap back to rr.out_iface default primary)
  //   (b) real route change follow(eth2 down -> 3.3.3.3/32 via eth1 -> arrow to eth1, no re-click).
  //   routing_table present=selected route of the prefix(unreachable=no selected row -> null->other gate).
  //   routing_table absent(RCL/demo)=hold click-time iface(prior flip fix). lo/mgmt excluded.
  var _rtSelIf = null, _rtSelGone = false;
  if (window._xrayRtSel && window._xrayRtSel.prefix) {
    var _selPfx = window._xrayRtSel.prefix;
    if (s.routing_table && s.routing_table.length) {
      var _pfxRows = s.routing_table.filter(function (r) { return r && r.prefix === _selPfx; });
      if (!_pfxRows.length) {
        _rtSelGone = true;
      } else {
        var _selRows = _pfxRows.filter(function (r) { return r.selected; });
        if (_selRows.length && _selRows[0].out_iface && !/^lo/i.test(_selRows[0].out_iface)) _rtSelIf = _selRows[0].out_iface;
      }
    } else if (window._xrayRtSel.iface && !/^lo/i.test(window._xrayRtSel.iface)) {
      _rtSelIf = window._xrayRtSel.iface;
    }
  }
  window._xrayRtSelPrefixGone = _rtSelGone;
  var out = _rtSelGone ? null : (_rtSelIf || rr.out_iface);
  var _xOut = !!(out && out !== _lIf && out !== _rIf && _xrayDeIsExtra(s, out));   /* nx_deep_n_u3 */
  window._xrayFwdIface = _xOut ? out : null;
  var goesLeft = out && !_xOut ? out === _lIf ? true : out === _rIf ? false : out === _lan : false;
  window._xrayDirDbg = {
    out: out,
    lIf: _lIf,
    rIf: _rIf,
    lan: _lan,
    peers: peers,
    goesLeft: goesLeft
  };
  window._xrayFwdDirection = out ? goesLeft ? "left" : "right" : null;
  if (goesLeft) document.body.classList.add("ping-left"); else document.body.classList.remove("ping-left");
  var _fwdArrow = document.getElementById("de-cyl-fwd-arrow");
  if (_fwdArrow && window._xrayFwdDirection) {
    var _fwdTf = window._xrayFwdDirection === "left" ? "translate(200, 0) scale(-1, 1)" : "";
    _fwdArrow.setAttribute("transform", _fwdTf);
    var _fwdArrowText = _fwdArrow.querySelector("text");
    if (_fwdArrowText) _fwdArrowText.setAttribute("transform", _fwdTf);
  }
}

// Live-follow hook: point the visible FORWARD arrow (.de-fwd-b / svg.de-flow) out `iface` and redraw
// it IN PLACE via _xrayDeAngleView — no openDeepDiveFor rebuild, so panel size/scroll are preserved.
// Intended for no-target / embed contexts (clab live) where route_resolution.out_iface is not the
// contested Best-Path prefix: the caller (userscript) computes the Best-Path winner's out-iface after
// applyState and calls this to snap the arrow to the new winner (eth1<->eth2). Convention: iface is
// mapped to left/right by the current dual-apex peer ifaces (window._triNodes / _xrayDirDbg). RCL and
// curated scenarios never call it, so their route_resolution-driven arrow is unchanged (non-regression).
// Returns "left" / "right" on success, or null if iface is not one of the two peer links.
/* nx_deep_n_u3: is iface an extra link (3rd+ neighbor) of the DeepDive now open? */
function _xrayDeIsExtra(s, iface) {
  if (!iface || typeof _xrayDeTunnels !== "function") return false;
  var _a = _xrayDeTunnels(s || window._lastXrayState, window._scenarioConfig);
  return _a.some(function(t) { return t.iface === iface && _xrayDeIsX(t, _a); });   /* 3+ distinct peers, or a parallel link (nx_de_parallel) */
}
function xraySetForwardIface(iface) {
  var s = window._lastXrayState;
  if (!iface || iface === "lo" || !s) return null;
  var tn = window._triNodes, dbg = window._xrayDirDbg || {};
  var lIf = tn && s[tn.left + "_iface"] || dbg.lIf;
  var rIf = tn && s[tn.right + "_iface"] || dbg.rIf;
  var dir = iface === lIf ? "left" : iface === rIf ? "right" : null;

  // clicked route out-iface cannot match a left/right apex. Map the sole peer-link iface (wan_iface /
  // <peer>_iface / r2_iface) to the single (right) apex so the RT-click FORWARD arrow points at the peer.
  // 3-node labs (tn present) never reach this branch = Q1/Q2 unchanged; lo is already excluded above.
  if (!dir && !tn) {
    var _pIf = s.wan_iface || (s.peer_node && s[s.peer_node + "_iface"]) || s.r2_iface;
    if (_pIf && _pIf !== "lo" && iface === _pIf) dir = "right";
  }
  /* nx_deep_n_u3: an extra link -> the two sides stay, the arrow goes to that link (_xrayFwdIface) */
  if (!dir && tn && _xrayDeIsExtra(s, iface)) { window._xrayFwdIface = iface; if (typeof _xrayDeAngleView === "function") _xrayDeAngleView(s); return "extra"; }
  window._xrayFwdIface = null;
  if (!dir) return null;
  window._xrayFwdDirection = dir;
  if (dir === "left") document.body.classList.add("ping-left"); else document.body.classList.remove("ping-left");
  if (typeof _xrayDeAngleView === "function") _xrayDeAngleView(s);
  return dir;
}
if (typeof window !== "undefined") window.xraySetForwardIface = xraySetForwardIface;

function xrayBuildApplyState(config) {
  var xray = config.xray || {};
  var pattern = xray.pattern || "ospf_linear";
  var protocol = xray.protocol || "ospf";
  var pingMode = xray.ping_mode || "from-r1";
  var holoFields = xray.holo_fields || [];
  var _isDualLinkApex = pattern === "ospf_triangle" || _xrayIsDualLinkApexLayout(config);
  var _triNodes = null;
  if (_isDualLinkApex) {
    var nodes = config.nodes || [];
    var targetN = nodes.find(function(n) {
      return n.target;
    }) || nodes[0];
    var others = nodes.filter(function(n) {
      return n !== targetN;
    });
    if (others.length >= 2) {
      _triNodes = {
        target: targetN.id,
        left: others[0].id,
        right: others[1].id
      };
    }
  }
  window._triNodes = _triNodes;
  if (_triNodes) {
    document.body.setAttribute("data-topo-triangle", "");
  }
  var _capturePingSrc = (config.capture || {}).ping_src;
  var _targetNodeId = ((config.nodes || []).find(function(n) {
    return n.target;
  }) || {}).id;
  var _legacyIsTransit = !!(_capturePingSrc && _targetNodeId && _capturePingSrc !== _targetNodeId);
  function _xrayResolveTransit(s) {
    var currentTargetId = window._xrayTargetNode ? window._xrayTargetNode.replace("topo-node-", "") : _targetNodeId;
    var dynamicLegacyIsTransit = !!(_capturePingSrc && currentTargetId && _capturePingSrc !== currentTargetId);
    if (s && typeof s.target_on_path === "boolean") {
      if (!s.target_on_path) {
        return {
          isTransit: false,
          onPath: false,
          bypassed: dynamicLegacyIsTransit
        };
      }
      return {
        isTransit: dynamicLegacyIsTransit,
        onPath: true,
        bypassed: false
      };
    }
    return {
      isTransit: dynamicLegacyIsTransit,
      onPath: true,
      bypassed: false
    };
  }
  function _xrayResolveEffectivePingMode(s, declaredMode, isTransit) {
    var ids = typeof _xrayGetTargetIds === "function" ? _xrayGetTargetIds() : [];
    var currentTargetId = window._xrayTargetNode ? window._xrayTargetNode.replace("topo-node-", "") : null;
    var _advNodes = window._scenarioConfig && window._scenarioConfig.xray && window._scenarioConfig.xray.advertiser_nodes || [];
    if (s && s.is_advertiser || currentTargetId && _advNodes.indexOf(currentTargetId) >= 0) {
      return "cylinder-to-left";
    }
    if (ids.length > 1 && currentTargetId && ids[0] !== currentTargetId) {
      return "through";
    }
    if (!isTransit) return declaredMode;
    var rr = s && s.route_resolution || {};
    if (!rr.resolved) return declaredMode;
    var outIf = rr.out_iface || "";
    if (outIf && outIf !== "lo") return "through";
    return declaredMode;
  }
  window.applyXrayState = function applyXrayState(s) {
    if (window._xrayVrfView) { s = window._xrayVrfView(s); setTimeout(window._xrayVrfBarSync, 0); }   /* nx_vrf_view: one VRF at a time in the tables */
    window._lastXrayState = s;
    if (typeof window._xrayOspfIfPopRefresh === "function") window._xrayOspfIfPopRefresh(s);   /* nx_ospf_iface_panel (B) */
    window._xrayProtocol = (config.xray && config.xray.protocol) ? protocol : (s.bgp_configured ? 'bgp' : (s.ospf_configured ? 'ospf' : 'static'));
    // resolve transit / bypass and publish the flags BEFORE driving the DeepDive view, so the
    //   ping-ball gate + transit arrow in _xrayDeAngleView read THIS frame's values (they were set
    //   AFTER the view before, leaving the ball/arrow one frame stale across a scene change).
    document.body.classList.toggle("xray-advertiser-view", !!s.is_advertiser);
    var _tr = _xrayResolveTransit(s);
    var _isTransit = _tr.isTransit;
    var _bypassed = _tr.bypassed;
    var _effectivePingMode = _xrayResolveEffectivePingMode(s, pingMode, _isTransit);
    window._xrayIsTransit = _isTransit;
    window._xrayTargetBypassed = _bypassed;
    if (_bypassed) {
      document.body.classList.add("xray-target-bypassed");
    } else {
      document.body.classList.remove("xray-target-bypassed");
    }
    if (s.input_bgp_established) {
      document.body.classList.add("xray-input-session-up");
    } else {
      document.body.classList.remove("xray-input-session-up");
    }
    window._xrayPingMode = _effectivePingMode;
    try {
      _xrayRenderUnifiedLive(s);
    } catch (_e) {}
    // Compute the forward direction BEFORE _xrayDeAngleView renders the flow arrow, so the arrow uses
    // THIS frame's direction (route_resolution.out_iface / wan_iface) rather than the previous frame's.
    // Without this the arrow lags one frame: on a failover step it kept pointing at the now-down link.
    // Kept idempotent — the call below still runs to transform the in-cylinder arrow once the deep
    // engine has (re)built it, and to keep single-link / non-triangle paths unchanged.
    /* nx_de_parallel: a single-link node (no left/right boxes) with a parallel link -> colour its extra links here (the triangle path does it below) */
    if (!_triNodes && typeof _xrayApplyDeExtras === "function") { try { var _xs1 = _xrayApplyDeExtras(s, pattern === "ospf_triangle" || protocol === "ospf"); if (_xs1.length) _xrayApplyDualLinkTunnels(null, null, _xs1); } catch (_eX1) {} }
    if (_triNodes) { try { _xrayApplyDualLinkDirection(s, _triNodes); } catch (_e) {} }
    try {
      _xrayDeAngleView(s);
    } catch (_e) {}
    document.documentElement.setAttribute("data-xray-proto", protocol);
    document.body.classList.add("xray-state-ready");
    var h = xrayEvaluateState(s);
    var state = h;
    if (_triNodes) _xrayApplyDualLinkDirection(s, _triNodes);
    if (_triNodes) {
      var _lsaGatherFn = function(ns) {
        ns = (ns || "").toLowerCase();
        return ns === "exchange" || ns === "loading";
      };
      window._xrayLsaGather = {
        left: _lsaGatherFn(s[_triNodes.left + "_neighbor_state"]),
        right: _lsaGatherFn(s[_triNodes.right + "_neighbor_state"])
      };
    } else {
      window._xrayLsaGather = null;
    }
    xrayApplyHierarchy(h);
    xrayUpdateIfaceIndicators(s.interfaces);
    var logicLines;
    if (pattern === "ospf_linear" || pattern === "ospf_triangle" || pattern === "ospf_multi") {
      logicLines = xrayOspfLogicLines(s);
    } else if (protocol === "bgp") {
      logicLines = typeof xrayBgpLogicLines === "function" ? xrayBgpLogicLines(s) : [];
    } else {
      logicLines = typeof xrayStaticLogicLines === "function" ? xrayStaticLogicLines(s) : [];
    }
    var targetNode = (config.nodes || []).find(function(n) {
      return n.target;
    });
    var targetId = targetNode ? targetNode.id : "r1";
    xraySetLogicBlock("xray-" + targetId + "-initial", logicLines);
    xraySetLogicBlock("xray-" + targetId + "-cleared", logicLines);
    function _holoVal(obj, path) {
      var parts = path.split(".");
      var v = obj;
      for (var pi = 0; pi < parts.length; pi++) {
        if (v == null) return undefined;
        v = v[parts[pi]];
      }
      return v;
    }
    var holo = "";
    for (var fi = 0; fi < holoFields.length; fi++) {
      var f = holoFields[fi];
      var val = _holoVal(s, f.field);
      if (f.condition && !s[f.condition]) continue;
      if (f.condition_not && s[f.condition_not]) continue;
      if (f.ok !== undefined && f.field && val === undefined) continue;
      if (f.format) {
        var txt = _escapeHtml(f.format).replace(/\{(\w+)\}/g, function(m, k) {
          return _escapeHtml(s[k] || "?");
        });
        holo += "<div>&gt; " + txt + "</div>";
      } else if (f.ok !== undefined) {
        var isOk = f.ok_value !== undefined ? val === f.ok_value : !!val;
        var display = isOk ? f.ok || val : f.fallback ? _holoVal(s, f.fallback) || f.err || "NG" : f.err || "NG";
        holo += "<div>&gt; " + _escapeHtml(f.label) + ': <span class="' + (isOk ? "ok" : "err") + '">' + _escapeHtml(display) + "</span></div>";
      }
    }
    var holoBody = document.getElementById("xray-holo-body");
    if (holoBody) holoBody.innerHTML = holo;
    var deepLines;
    if (_triNodes) {
      var _lId = _triNodes.left, _rId = _triNodes.right;
      var _leftLink, _rightLink;
      if (pattern === "ospf_triangle" || protocol === "ospf") {
        var _lFull = s[_lId + "_has_full"] !== undefined ? !!s[_lId + "_has_full"] : !!s.has_full;
        var _rFull = s[_rId + "_has_full"] !== undefined ? !!s[_rId + "_has_full"] : false;
        var _lNbr = s[_lId + "_neighbor_state"] || "None";
        var _rNbr = s[_rId + "_neighbor_state"] || "None";
        /* nx_ospf_specific_fields: per-peer OSPF truth when the collector carries it (under --proto bgp the
           <peer>_has_full / _neighbor_state above are the BGP session). "Down" on a link whose local iface is
           not OSPF-enabled (absent from iface_hellos) = no OSPF on that link. */
        var _ospfPeerSt = function(id, fullDef, nbrDef) {
          if (s[id + "_ospf_state"] === undefined && s[id + "_ospf_full"] === undefined) return [fullDef, nbrDef];
          var _f = !!(s[id + "_ospf_full"] === true || s[id + "_ospf_state"] === "Full");
          var _n = _f ? "Full" : (s[id + "_ospf_state"] || "None");
          var _pif = s[id + "_iface"];
          if (_n === "Down" && s.iface_hellos && _pif && !Object.prototype.hasOwnProperty.call(s.iface_hellos, _pif)) _n = "None";
          return [_f, _n];
        };
        var _lO = _ospfPeerSt(_lId, _lFull, _lNbr), _rO = _ospfPeerSt(_rId, _rFull, _rNbr);
        _lFull = _lO[0]; _lNbr = _lO[1]; _rFull = _rO[0]; _rNbr = _rO[1];
        var _hasStatic = !!(s.has_static || s.has_floating_static);
        var _lHasOspfActivity = _lFull || _lNbr !== "None";
        var _rHasOspfActivity = _rFull || _rNbr !== "None";
        var _lIsStatic = _hasStatic && !_lHasOspfActivity && (_rHasOspfActivity || !_lFull);
        var _rIsStatic = _hasStatic && !_rHasOspfActivity && (_lHasOspfActivity || !_rFull);
        if (_hasStatic && !_lHasOspfActivity && !_rHasOspfActivity) {
          var _rr0 = s.route_resolution || {};
          _lIsStatic = _rr0.protocol === "static" && _rr0.out_iface === s[_lId + "_iface"];
          _rIsStatic = _rr0.protocol === "static" && _rr0.out_iface === s[_rId + "_iface"];
        }
        _leftLink = {
          up: _lFull,
          fallback: _lIsStatic,
          ifName: s[_lId + "_iface"],
          nbrState: _lNbr,
          proto: "ospf"
        };
        _rightLink = {
          up: _rFull,
          fallback: _rIsStatic,
          ifName: s[_rId + "_iface"],
          nbrState: _rNbr,
          proto: "ospf"
        };
        deepLines = xrayTriDeepLines(s, {
          targetName: _triNodes.target,
          primaryName: _lId,
          secondaryName: _rId,
          primaryFull: _lFull,
          secondaryFull: _rFull,
          secondaryState: _rNbr,
          primaryStatic: _lIsStatic,
          secondaryStatic: _rIsStatic,
          target: (s.route_resolution || {}).target || "3.3.3.3"
        });
      } else {
        // BGP session up per peer: accept <peer>_has_full / <peer>_neighbor_state (Full|Established)
        // in addition to <peer>_established. The containerlab collector emits has_full/neighbor_state
        // but NOT <peer>_established, so a read of _established alone left every established tunnel

        // Per-peer ONLY (no node-level is_established fallback): on a 2-peer node the node-level flag
        // would falsely mark a down peer's tunnel solid. reference_rcl_ospf_state_carries_bgp_state_idle_truthy_trap
        var _bgpPeerUp = function(id) {
          return !!(s[id + "_established"] || s[id + "_has_full"] || s[id + "_neighbor_state"] === "Established" || s[id + "_neighbor_state"] === "Full");
        };

        var _dlLinkProto = function(id) { var _os = s[id + "_ospf_state"] || ""; if (s[id + "_ospf_full"] === true || (_os && _os !== "Down" && _os !== "None")) return s.bgp_configured ? "coexist" : "ospf"; return "bgp"; };
        var _dlOspfUp = function(id) { return !!(s[id + "_has_full"] || s[id + "_ospf_full"] === true || s[id + "_ospf_state"] === "Full"); };
        var _lProto = _dlLinkProto(_lId), _rProto = _dlLinkProto(_rId);
        _leftLink = {
          up: _lProto === "bgp" ? _bgpPeerUp(_lId) : (_dlOspfUp(_lId) || _bgpPeerUp(_lId)),
          fallback: false,
          nbrState: _lProto !== "bgp" ? (s[_lId + "_ospf_state"] || "Full") : undefined,
          bgpUp: _bgpPeerUp(_lId),
          ospfUp: _dlOspfUp(_lId),
          ifName: s[_lId + "_iface"],
          proto: _lProto
        };
        _rightLink = {
          up: _rProto === "bgp" ? _bgpPeerUp(_rId) : (_dlOspfUp(_rId) || _bgpPeerUp(_rId)),
          fallback: false,
          nbrState: _rProto !== "bgp" ? (s[_rId + "_ospf_state"] || "Full") : undefined,
          bgpUp: _bgpPeerUp(_rId),
          ospfUp: _dlOspfUp(_rId),
          ifName: s[_rId + "_iface"],
          proto: _rProto
        };
        deepLines = typeof xrayBgpDeepLines === "function" ? xrayBgpDeepLines(s) : [];
      }
      /* nx_de_main_truth: a session over the loopback is not ON this link -> the BGP colour goes (OSPF on the link stays);
         an IP-less link whose peer session is not up -> no session at all (same as the extra links, U2a noSession) */
      try {
        var _tmFix = function(lk, mt) {
          if (!mt || !(mt.noSess || mt.off)) return lk;   /* a loopback BGP whose route leaves by THIS link (peer_links bgp_over_lo, RCL q14): drawn as now */
          if (!mt.noSess && (lk.proto === "coexist" || lk.proto === "ospf"))
            return { up: lk.ospfUp === undefined ? !!lk.up : !!lk.ospfUp, fallback: false, nbrState: lk.nbrState, bgpUp: false, ospfUp: lk.ospfUp, ifName: mt.iface, proto: "ospf" };
          return { up: false, fallback: false, ifName: mt.iface, proto: "", noSession: true, ifaceDown: mt.down };
        };
        var _tmL = _xrayDeMainTruth(s, null, _lId), _tmR = _xrayDeMainTruth(s, null, _rId);
        _leftLink = _tmFix(_leftLink, _tmL); _rightLink = _tmFix(_rightLink, _tmR);
        var _tmDe = document.querySelector(".xray-deep-engine");
        if (_tmDe) { _tmDe.classList.toggle("de-mt-noip-l", !!(_tmL && _tmL.noIp && _tmL.noSess && !_tmL.down)); _tmDe.classList.toggle("de-mt-noip-r", !!(_tmR && _tmR.noIp && _tmR.noSess && !_tmR.down)); }
        if (!document.getElementById("xray-de-mt-style")) {
          var _tmSt = document.createElement("style"); _tmSt.id = "xray-de-mt-style";
          _tmSt.textContent = ".xray-deep-engine.de-mt-noip-l .de-beam.in,.xray-deep-engine.de-mt-noip-l .de-energy.el,.xray-deep-engine.de-mt-noip-l .de-label.in,.xray-deep-engine.de-mt-noip-l .de-if-marker.left," +
            ".xray-deep-engine.de-mt-noip-r .de-beam.out,.xray-deep-engine.de-mt-noip-r .de-energy.er,.xray-deep-engine.de-mt-noip-r .de-label.out,.xray-deep-engine.de-mt-noip-r .de-if-marker.right{opacity:0.45}";
          (document.head || document.documentElement).appendChild(_tmSt);
        }
      } catch (_eTm) {}
      _xrayApplyDualLinkLabels(s, _triNodes);
      _xrayApplyDualLinkBeams(s, _leftLink, _rightLink);
      _xrayApplyDualLinkEnergies(s, _leftLink, _rightLink);
      var _dlIfaces = s.interfaces || {};
      var _liDown = !!(_leftLink.ifName && _dlIfaces[_leftLink.ifName] && !_dlIfaces[_leftLink.ifName].up);
      var _riDown = !!(_rightLink.ifName && _dlIfaces[_rightLink.ifName] && !_dlIfaces[_rightLink.ifName].up);
      _leftLink.ifaceDown = _liDown; _rightLink.ifaceDown = _riDown;   // pass iface-down into the tunnel gate
      _xrayApplyDualLinkTunnels(_leftLink, _rightLink, _xrayApplyDeExtras(s, pattern === "ospf_triangle" || protocol === "ospf"));  /* nx_de_extra_dom */
      _xrayApplyDualLinkDirection(s, _triNodes);
      document.body.classList.toggle("is-input-down", _liDown);
      document.body.classList.toggle("is-output-down", _riDown);
      if (!(pattern === "ospf_triangle" || protocol === "ospf") && s.peer_sending_hello) _xrayApplyDualLinkHello(s, _leftLink.ifName, _rightLink.ifName, _lId, _rId);  /* nx_hello_recv_all */
      if (pattern === "ospf_triangle" || protocol === "ospf") {
        var _ifaces = s.interfaces || {};
        var _lIfDown = s[_lId + "_iface"] && _ifaces[s[_lId + "_iface"]] && !_ifaces[s[_lId + "_iface"]].up;
        _xrayApplyDualLinkHello(s, _leftLink.ifName, _rightLink.ifName, _lId, _rId);
        var _lNbr2 = s[_lId + "_neighbor_state"] || "None";
        var _rNbr2 = s[_rId + "_neighbor_state"] || "None";
        var _lFull2 = _leftLink.up;
        var _rFull2 = _rightLink.up;
        var _rIfDown = s[_rId + "_iface"] && _ifaces[s[_rId + "_iface"]] && !_ifaces[s[_rId + "_iface"]].up;
        var _btKey = [ _lId, _rId ].sort().join("");
        var _btKeyU = [ _lId, _rId ].sort().join("_");
        var _btNbrState;
        if (s[_btKey + "_has_full"] !== undefined) {
          _btNbrState = s[_btKey + "_has_full"] ? "Full" : "None";
        } else if (window._xrayLiveNeighbors && window._xrayLiveNeighbors[_btKeyU]) {
          _btNbrState = window._xrayLiveNeighbors[_btKeyU].state || "None";
        } else {
          _btNbrState = "None";
        }
        var _xVizActive = document.body.classList.contains("is-xray-mode") || document.body.classList.contains("is-replaying");
        if (_xVizActive) {
          xraySetSvgLine("tri-line-tl", _lIfDown ? "if-down" : "up");
          xraySetSvgLine("tri-line-tr", _rIfDown ? "if-down" : "up");
          var _btDown = window._xrayLiveLinks && window._xrayLiveLinks[_btKeyU] && window._xrayLiveLinks[_btKeyU].if_status === "down";
          if (!_btDown) _btDown = _xrayTriBottomLinkDownStatic(_lId, _rId);
          xraySetSvgLine("tri-line-bt", _btDown ? "if-down" : "up");
          xraySetSvgTunnel("tri-tunnel-tl", _lFull2 ? "Full" : _lNbr2, "ospf");
          xraySetSvgTunnel("tri-tunnel-tr", _rFull2 ? "Full" : _rNbr2, "ospf");
          xraySetSvgTunnel("tri-tunnel-bt", _btNbrState, "ospf");
        } else {
          xraySetSvgTunnel("tri-tunnel-tl", "None", "ospf");
          xraySetSvgTunnel("tri-tunnel-tr", "None", "ospf");
          xraySetSvgTunnel("tri-tunnel-bt", "None", "ospf");
        }
      } else if (pattern === "bgp_multi" && document.getElementById("topo-iv-svg")) {
        var _ivIf = s.interfaces || {};
        var _liDownIv = !!(_leftLink.ifName && _ivIf[_leftLink.ifName] && !_ivIf[_leftLink.ifName].up);
        var _riDownIv = !!(_rightLink.ifName && _ivIf[_rightLink.ifName] && !_ivIf[_rightLink.ifName].up);
        var _ivViz = document.body.classList.contains("is-xray-mode") || document.body.classList.contains("is-replaying");
        if (_ivViz) {
          if (typeof xraySetSvgLine === "function") {
            xraySetSvgLine("tri-line-tl", _liDownIv ? "if-down" : "up");
            xraySetSvgLine("tri-line-tr", _riDownIv ? "if-down" : "up");
          }
          xraySetSvgTunnel("tri-tunnel-tl", _leftLink.up ? "Full" : "None", _leftLink.up ? "bgp" : "ospf");
          xraySetSvgTunnel("tri-tunnel-tr", _rightLink.up ? "Full" : "None", _rightLink.up ? "bgp" : "ospf");
        } else {
          xraySetSvgTunnel("tri-tunnel-tl", "None", "ospf");
          xraySetSvgTunnel("tri-tunnel-tr", "None", "ospf");
        }
      }
    } else {


      var _presProto2 = window._xrayProtocol || ((s.ospf_configured !== undefined || s.bgp_configured !== undefined) ? (s.bgp_configured ? "bgp" : (s.ospf_configured ? "ospf" : "static")) : (pattern === "ospf_linear" ? "ospf" : ((pattern === "bgp" || pattern === "bgp_multi") ? "bgp" : "static")));
      if (_presProto2 === "ospf") deepLines = xrayOspfDeepLines(s);
      else if (_presProto2 === "bgp") deepLines = typeof xrayBgpDeepLines === "function" ? xrayBgpDeepLines(s) : [];
      else deepLines = typeof xrayStaticDeepLines === "function" ? xrayStaticDeepLines(s) : [];
    }

    if (window._xrayProtocol === "static" && typeof xrayStaticDeepLines === "function") deepLines = xrayStaticDeepLines(s);
    var _linPipes = document.querySelectorAll(".topo-link-pipe");
    if (_linPipes.length) {
      var _linVizActive = document.body.classList.contains("is-xray-mode") || document.body.classList.contains("is-replaying");
      var _linIsBgp = pattern.indexOf("bgp") === 0;
      var _linIsOspf = pattern.indexOf("ospf") === 0;
      var _pipeCfg = window._scenarioConfig || {};
      var _pipeTgt = (window._xrayTargetNode ? String(window._xrayTargetNode).replace("topo-node-", "") : "") || targetId;
      for (var _lp = 0; _lp < _linPipes.length; _lp++) {
        var _pe = _linPipes[_lp];
        var _dn = _pe.getAttribute("data-net");
        var _isInner = _pe.classList.contains("pipe-inner");
        if (!_linVizActive) {
          _xraySetCssPipe(_pe, "None", "ospf");
          continue;
        }
        var _bup = _xrayBgpUpForNet(s, _dn);
        var _ofsm = _xrayOspfFsmForNet(_pipeCfg, _pipeTgt, s, _dn);
        var _hasBgp = _bup !== undefined, _hasOspf = !!_ofsm;
        if (_hasBgp || _hasOspf) {
          if (_isInner) {
            if (_bup && _hasOspf) _xraySetCssPipe(_pe, _ofsm, "ospf"); else _xraySetCssPipe(_pe, "None", "ospf");
          } else {
            if (_bup) _xraySetCssPipe(_pe, "None", "bgp"); else if (_hasOspf) _xraySetCssPipe(_pe, _ofsm, "ospf"); else if (_hasBgp) _xraySetCssPipe(_pe, "None", "bgp-idle"); else _xraySetCssPipe(_pe, "None", "ospf");
            if (_bup && _hasOspf) _pe.classList.add("pipe-coexist"); else _pe.classList.remove("pipe-coexist");
          }
          continue;
        }
        if (_isInner) {
          _xraySetCssPipe(_pe, "None", "ospf");
          continue;
        }
        if (_linIsBgp) {
          var _est = s.bgp_links && s.bgp_links[_dn] !== undefined ? !!s.bgp_links[_dn] : s.is_established !== undefined ? !!s.is_established : s.bgp_state === "Established";
          _xraySetCssPipe(_pe, "None", _est ? "bgp" : "bgp-idle");
        } else if (_linIsOspf) {
          _xraySetCssPipe(_pe, s.has_full ? "Full" : s.neighbor_state || "None", "ospf");
        } else {
          _xraySetCssPipe(_pe, "None", "ospf");
        }
      }
    }
    (function() {
      var _leftDt = document.querySelector(".de-tunnel.left-side");
      if (!_leftDt || document.getElementById("de-tunnel-left")) return;
      var _rightDt = document.querySelector(".de-tunnel:not(.left-side)");
      var _dtCfg = window._scenarioConfig || {};
      var _dtTgt = (window._xrayTargetNode ? String(window._xrayTargetNode).replace("topo-node-", "") : "") || targetId;
      var _coexistQ = !!(_dtCfg.xray && _dtCfg.xray.deep_coexist_ospf);
      // nx_coexist_side_links: both bands only when the node really has links on both sides (topology+layout,
      // _xrayLinkSides). The route-derived wan_iface (mgmt on a route-less end node) made a single link look like two.
      var _lsCx = _xrayLinkSides(s);
      var _crossSide = !!(_lsCx.outIfs.length && _lsCx.inIfs.length);
      function _sideCoexist(el, iface, isEgress) {
        if (!el) return;
        var _pxBeam = window._lastXrayState || s || {};
        var _ospfBeamUp = !!(_pxBeam.ospf_neighbor_full || _pxBeam.ospf_neighbor_state === "Full" || _pxBeam.has_full || _pxBeam.ospf_active_on_interface);
        el.classList.remove("de-coexist", "de-coexist-init", "de-coexist-2way", "de-coexist-exchange", "de-coexist-full", "de-coexist-none", "de-side-show", "de-side-bgp", "de-side-bgp-idle", "de-side-ospf-init", "de-side-ospf-2way", "de-side-ospf-exchange", "de-side-ospf-full");
        var net = iface ? _xrayNetForIface(_dtCfg, _dtTgt, s, iface) : null;
        var bup = net ? _xrayBgpUpForNet(s, net.name) : undefined;
        var hasBgp = bup !== undefined;
        var ospf = net ? _xrayOspfFsmForNet(_dtCfg, _dtTgt, s, net.name) : "";
        if (!_coexistQ) {
          if (hasBgp && ospf && _ospfBeamUp) el.classList.add("de-coexist", "de-coexist-" + _xrayOspfBucket(ospf));
          return;
        }


        var _pxCx = window._lastXrayState || s;
        if (_pxCx.ospf_neighbor_full || _pxCx.ospf_neighbor_state === "Full") ospf = "Full";
        else if (_pxCx.ospf_neighbor_state && _pxCx.ospf_neighbor_state !== "None" && _pxCx.ospf_neighbor_state !== "Down") ospf = _pxCx.ospf_neighbor_state;
        else if (!ospf) { if (_pxCx.ospf_active_on_interface) ospf = "2-Way"; else if (_pxCx.ospf_configured) ospf = "Init"; }

        if (!hasBgp) { var _pxCxB = window._lastXrayState || s; if (_pxCxB.bgp_configured) { hasBgp = true; bup = !!(_pxCxB.is_established || _pxCxB.bgp_state === "Established"); } }
        if (!hasBgp && !ospf) return;
        if (hasBgp) el.classList.add(bup ? "de-side-bgp" : "de-side-bgp-idle"); else if (ospf && _ospfBeamUp) el.classList.add("de-side-ospf-" + _xrayOspfBucket(ospf));
        if (hasBgp && ospf && _ospfBeamUp) el.classList.add("de-coexist", "de-coexist-" + _xrayOspfBucket(ospf));
        if (_crossSide || isEgress) el.classList.add("de-side-show");
      }
      _sideCoexist(_leftDt, _lsCx.inIfs[0] || "", false);                  /* nx_coexist_side_links */
      _sideCoexist(_rightDt, _lsCx.outIfs[0] || s.wan_iface, true);
    })();
    /* rcl_oss_no_target_applystate (applyState): the OSS live path also filters the forwarding decision (separate from dispatch / xrayBuildApplyState). rr.target='' => filter; q1 (8.8.8.8) => kept. */
    var _ossHasTgt2 = !!((window._scenarioConfig && window._scenarioConfig.capture && window._scenarioConfig.capture.ping_dst) || (s && s.route_resolution && s.route_resolution.target));
    try { document.body.classList.toggle('xray-no-target', !_ossHasTgt2); } catch (_eNT2) {}
    if (deepLines && !_ossHasTgt2) {
      deepLines = deepLines.filter(function (_l) { var _t = ((_l && _l.text) || '').replace(/^(&gt;|>|\u30fb)\s*/, ''); return !/^(Lookup|Route:|Route to |Next-Hop|Out:|Action|RIB|Config)/.test(_t); });
    }
    xraySetDeepDive("#de-re-panel", deepLines);
    _xrayPaintRoutingPanel(s);
    _xrayPaintSkinPanel();
    try { if (window._xrayPositionRtPanel) window._xrayPositionRtPanel(); } catch (e) {}
    xrayUpdateLsdb(s);
    /* Ensure the Best-Path Decision panel exists in live mode too (idempotent): create de-bgp-decision-panel if missing so the following render can populate it. */
    try { if (typeof xrayEnsureBgpTableBox === "function") xrayEnsureBgpTableBox(window._scenarioConfig); } catch (_e) {}
    if ((document.body.classList.contains("trace-active") || window._replayLock || document.body.classList.contains("is-replaying") || (document.getElementById("de-bgp-panel") && window._lastXrayState && window._lastXrayState.bgp_configured)) && typeof xrayRenderBgpTableReplay === "function") {
      xrayRenderBgpTableReplay();
    }
    if (document.body.classList.contains("de-loading")) {
      if (window._xrayDeRevealTimer) {
        clearTimeout(window._xrayDeRevealTimer);
        window._xrayDeRevealTimer = null;
      }
      document.body.classList.remove("de-loading");
      document.body.classList.add("de-applied");
    }
  };
}

window.traceH = {
  title: function(target) {
    return '<div class="de-title">[Routing Engine]</div><div>&gt; Lookup: ' + target + "</div>";
  },
  ifLine: function(name, ip, up) {
    var c = up ? "#39ff14" : "#ff4444";
    var st = up ? "" : "color:#ff6b35;font-weight:700";
    return "<div" + (st ? ' style="' + st + '"' : "") + ">&gt; " + name + ': <span style="color:' + c + '">' + (up ? "UP" : "DOWN") + "</span>" + (ip ? ' <span class="de-dim">' + ip + "</span>" : "") + "</div>";
  },
  config: function(prefix, nh, installed) {
    return installed ? '<div>&gt; Config: <span class="de-hl">S ' + prefix + " via " + nh + "</span></div>" : '<div>&gt; Config: <span class="de-dim">S ' + prefix + " via " + nh + "</span></div>";
  },
  noConfig: function() {
    return '<div style="color:#ff6b35;font-weight:700">&gt; Config: <span style="color:#ff4444">NO default route</span></div>';
  },
  ribNot: function(reason) {
    return '<div style="color:#ff6b35;font-weight:700">&gt; RIB: <span style="color:#ff4444">NOT INSTALLED</span> <span class="de-dim">(' + reason + ")</span></div>";
  },
  ribInstalling: function() {
    return '<div style="color:#ff6b35">&gt; RIB: <span style="color:#ff4444">installing...</span></div>';
  },
  ribInstalled: function(prefix, ad) {
    return '<div>&gt; RIB: <span class="de-hl">S>* ' + prefix + " [" + (ad || "1/0") + "]</span></div>";
  },
  route: function(proto, prefix) {
    return '<div>&gt; Route: <span class="de-hl">' + proto + " " + prefix + "</span></div>";
  },
  routeNone: function() {
    return '<div style="color:#ff6b35">&gt; Route NOT installed in RIB</div>';
  },
  match: function(prefix) {
    return '<div>&gt; Match: <span class="de-hl">' + prefix + "</span></div>";
  },
  nextHop: function(nh) {
    return '<div>&gt; Next-Hop: <span class="de-hl">' + nh + "</span></div>";
  },
  out: function(iface) {
    return '<div>&gt; Out: <span class="de-hl">' + iface + "</span></div>";
  },
  action: function(act) {
    if (act === "FORWARD") return '<div>&gt; Action: <span style="color:#39ff14;font-weight:700">FORWARD</span></div>';
    if (act === "DROP") return '<div>&gt; Action: <span style="color:#ff4444;font-weight:700">DROP</span></div>';
    return '<div>&gt; Action: <span style="color:#666">' + act + "</span></div>";
  },
  dim: function(text) {
    return '<div class="de-dim">&gt; ' + text + "</div>";
  },
  ping: function(loss) {
    return '<div>&gt; Ping: <span class="de-hl">' + (loss || "0% loss") + "</span></div>";
  },
  nhReachable: function(nh, ok) {
    return ok ? '<div>&gt; Next Hop: <span class="de-hl">REACHABLE</span> <span class="de-dim">(connected)</span></div>' : '<div style="color:#ff6b35">&gt; Next Hop: <span style="color:#ff4444">NOT REACHABLE</span></div>';
  },
  nhConfig: function(prefix, nh, ok) {
    return ok ? "<div>&gt; Config: S " + prefix + ' via <span class="de-hl">' + nh + "</span></div>" : '<div style="color:#ff6b35">&gt; Config: S ' + prefix + ' via <span style="color:#ff4444">' + nh + "</span></div>";
  },
  ospfTitle: function(target) {
    return '<div class="de-title">[OSPF Process]</div><div>&gt; Destination: ' + target + "</div>";
  },
  ospfState: function(state) {
    if (state === "None") state = "Down";  /* nx_ospf_running_wording: OSPF word */
    var c = state === "Full" ? "#39ff14" : state === "Down" ? "#ff4444" : "#ff8c00";
    return '<div>&gt; Neighbor: <span style="color:' + c + '">' + state + "</span></div>";
  },
  ospfHello: function(sent, received) {
    return '<div>&gt; Hello: <span style="color:' + (sent ? "#39ff14" : "#ff4444") + '">' + (sent ? "Sending" : "Not Sending") + "</span>" + ' / <span style="color:' + (received ? "#39ff14" : "#ff4444") + '">' + (received ? "Receiving" : "Not Receiving") + "</span></div>";
  },
  ospfRoute: function(prefix, installed) {
    return installed ? '<div>&gt; Route: <span class="de-hl">O>* ' + prefix + "</span></div>" : '<div style="color:#ff6b35">&gt; Route: <span style="color:#ff4444">NONE</span></div>';
  },
  ospfLsa: function(synced, collecting) {
    return synced ? '<div>&gt; LSDB: <span class="de-hl">Synchronized</span></div>' : '<div>&gt; LSDB: <span style="color:#ff8c00">' + (collecting ? "収集中" : "自装置のみ") + "</span></div>";
  },
  timerMatch: function(r1, r2, match) {
    return "<div>&gt; Hello Timer: r1=" + r1 + "s r2=" + r2 + 's <span style="color:' + (match ? "#39ff14" : "#ff4444") + '">' + (match ? "MATCH" : "MISMATCH") + "</span></div>";
  },
  areaMatch: function(r1, r2, match, peerLabel) {
    var _pl = peerLabel || "r2";
    return "<div>&gt; Area ID: r1=" + r1 + " " + _pl + "=" + r2 + ' <span style="color:' + (match ? "#39ff14" : "#ff4444") + '">' + (match ? "MATCH" : "MISMATCH") + "</span></div>";
  }
};

window.xrayBuildTraceSteps = function(tracePattern, labMode) {
  var h = new Proxy({}, {
    get: function(_, k) {
      return window.traceH[k];
    }
  });
  var patterns = {
    static_if_down: {
      title: "Recovery Sequence",
      destroyTitle: "Destruction Sequence",
      steps: [ {
        label: "① あなたのコマンド",
        text: function(s) {
          return "no shutdown";
        },
        engine: "fault if-down",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.ifLine(s._wanIf, s._wanIp, false) + h.config("0.0.0.0/0", s._nh, false) + h.ribNot("nexthop unreachable") + h.action("DROP");
        }
      }, {
        label: "② インターフェース",
        text: function(s) {
          return s._wanIf + " が UP になった";
        },
        engine: "fault",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.ifLine(s._wanIf, s._wanIp, true) + h.config("0.0.0.0/0", s._nh, false) + h.ribInstalling() + h.action("DROP") + h.dim("connected route 復活中...");
        }
      }, {
        label: "③ Connected Route",
        text: function(s) {
          return "next-hop が到達可能に";
        },
        engine: "fault",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.ifLine(s._wanIf, s._wanIp, true) + h.nhReachable(s._nh, true) + h.config("0.0.0.0/0", s._nh, true) + h.ribInstalling() + h.dim("next-hop " + s._nh + " → connected");
        }
      }, {
        label: "④ RIB",
        text: function(s) {
          return "デフォルトルート インストール";
        },
        engine: "fault",
        arrow: true,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.ifLine(s._wanIf, s._wanIp, true) + h.nhReachable(s._nh, true) + h.config("0.0.0.0/0", s._nh, true) + h.ribInstalled("0.0.0.0/0", "1/0") + h.action("FORWARD");
        }
      }, {
        label: "⑤ FORWARD",
        text: function(s) {
          return "r1 がパケットを転送した";
        },
        engine: "cleared",
        arrow: true,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.match("0.0.0.0/0") + h.nextHop(s._nh) + h.out(s._wanIf) + h.action("FORWARD") + h.dim("proto: static, metric: 0");
        }
      }, {
        label: "⑥ Ping",
        text: function(s) {
          return "成功";
        },
        engine: "cleared",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.match("0.0.0.0/0") + h.nextHop(s._nh) + h.action("FORWARD") + h.ping("0% loss") + h.dim("iface: " + s._wanIf);
        }
      } ],
      destroySteps: [ {
        label: "① あなたのコマンド",
        text: function(s) {
          return "shutdown";
        },
        engine: "cleared",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.ifLine(s._wanIf, s._wanIp, true) + h.match("0.0.0.0/0") + h.nextHop(s._nh) + h.action("FORWARD") + h.dim("正常稼働中...");
        }
      }, {
        label: "② IF DOWN",
        text: function(s) {
          return s._wanIf + " が DOWN になった";
        },
        engine: "fault if-down route-pending",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.ifLine(s._wanIf, s._wanIp, false) + h.config("0.0.0.0/0", s._nh, true) + h.dim("connected route 消失中...");
        }
      }, {
        label: "③ ルート消失",
        text: function(s) {
          return "connected 消失 → NH 到達不能 → ルート撤回";
        },
        engine: "fault if-down",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.ifLine(s._wanIf, s._wanIp, false) + h.nhReachable(s._nh, false) + h.config("0.0.0.0/0", s._nh, false) + h.ribNot("nexthop unreachable") + h.action("DROP");
        }
      }, {
        label: "④ 通信断",
        text: function(s) {
          return "sv → " + s._target + " 通信不可";
        },
        engine: "fault if-down",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.ifLine(s._wanIf, s._wanIp, false) + h.config("0.0.0.0/0", s._nh, false) + h.ribNot("nexthop unreachable") + h.action("DROP") + h.ping("100% loss");
        }
      } ]
    },
    static_route_missing: {
      title: "Recovery Sequence",
      steps: [ {
        label: "① あなたのコマンド",
        text: function(s) {
          return "ip route 0.0.0.0/0 " + s._nh;
        },
        engine: "fault",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.noConfig() + h.ribNot("no matching route") + h.action("DROP");
        }
      }, {
        label: "② ルート設定",
        text: function(s) {
          return "デフォルトルート設定完了";
        },
        engine: "fault",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.config("0.0.0.0/0", s._nh, true) + h.ribInstalling() + h.dim("next-hop " + s._nh + " を検証中...");
        }
      }, {
        label: "③ RIB → FORWARD",
        text: function(s) {
          return "ルートインストール → 転送開始";
        },
        engine: "cleared",
        arrow: true,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.config("0.0.0.0/0", s._nh, true) + h.ribInstalled("0.0.0.0/0", "1/0") + h.nextHop(s._nh) + h.out(s._wanIf) + h.action("FORWARD");
        }
      }, {
        label: "④ Ping",
        text: function(s) {
          return "成功";
        },
        engine: "cleared",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.match("0.0.0.0/0") + h.nextHop(s._nh) + h.action("FORWARD") + h.ping("0% loss");
        }
      } ],
      destroyTitle: "Destruction Sequence",
      destroySteps: [ {
        label: "① あなたのコマンド",
        text: function(s) {
          return "no ip route 0.0.0.0/0 " + s._nh;
        },
        engine: "cleared",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.config("0.0.0.0/0", s._nh, true) + h.ribInstalled("0.0.0.0/0", "1/0") + h.nextHop(s._nh) + h.action("FORWARD") + h.ping("0% loss") + h.dim("正常稼働中...");
        }
      }, {
        label: "② ルート削除",
        text: function(s) {
          return "デフォルトルート消失";
        },
        engine: "fault",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.noConfig() + h.ribNot("no matching route") + h.action("DROP");
        }
      }, {
        label: "③ 通信断",
        text: function(s) {
          return "ping " + s._target + " 100% loss";
        },
        engine: "fault",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.noConfig() + h.ribNot("no matching route") + h.action("DROP") + h.ping("100% loss");
        }
      } ]
    },
    ospf_missing: {
      title: "Recovery Sequence",
      steps: [ {
        label: "① あなたのコマンド",
        text: function(s) {
          return "router ospf + network";
        },
        engine: "fault ospf-inactive",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.ospfRoute(s._target, false) + h.action("DROP");
        }
      }, {
        label: "② Hello 送信開始",
        text: function(s) {
          return "OSPF Hello パケット送信";
        },
        engine: "fault ospf-hello-out",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.dim("OSPF: Running") + h.ospfHello(true, false) + h.ospfState("Init") + h.ospfRoute(s._target, false);
        }
      }, {
        label: "③ Hello 交換",
        text: function(s) {
          return "Neighbor 検出";
        },
        engine: "fault ospf-hello-both",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.ospfHello(true, true) + h.ospfState("2-Way") + h.ospfLsa(false);
        }
      }, {
        label: "④ LSA 交換",
        text: function(s) {
          return "LSDB 同期完了";
        },
        engine: "fault ospf-hello-both",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.ospfState("ExStart") + h.ospfLsa(false, true);
        },
        sequence: [ {
          delay: 0,
          engineOverride: "fault ospf-hello-both",
          panel: function(s) {
            return h.ospfTitle(s._target) + h.ospfState("ExStart") + h.ospfLsa(false, true);
          }
        }, {
          delay: 5e3,
          engineOverride: "fault ospf-full",
          panel: function(s) {
            return h.ospfTitle(s._target) + h.ospfState("Full") + h.ospfLsa(true) + h.ospfRoute(s._target, false) + h.dim("SPF 計算中...");
          }
        } ]
      }, {
        label: "⑤ ルート学習",
        text: function(s) {
          return s._target + " を学習";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.ospfState("Full") + h.ospfLsa(true) + h.ospfRoute(s._target, true) + h.action("FORWARD");
        }
      }, {
        label: "⑥ Ping",
        text: function(s) {
          return "成功";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.ospfState("Full") + h.ospfRoute(s._target, true) + h.action("FORWARD") + h.ping("0% loss");
        }
      } ],
      destroyTitle: "Destruction Sequence",
      destroySteps: [ {
        label: "① あなたのコマンド",
        text: function(s) {
          return "no router ospf";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.ospfState("Full") + h.ospfLsa(true) + h.ospfRoute(s._target, true) + h.action("FORWARD") + h.ping("0% loss") + h.dim("正常稼働中...");
        }
      }, {
        label: "② OSPF 停止",
        text: function(s) {
          return "OSPF プロセス終了";
        },
        engine: "fault ospf-inactive",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.dim("neighbor 関係消失...");
        }
      }, {
        label: "③ ルート撤回",
        text: function(s) {
          return s._target + " が RIB から消失";
        },
        engine: "fault ospf-inactive",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.ospfRoute(s._target, false) + h.action("DROP");
        }
      }, {
        label: "④ 通信断",
        text: function(s) {
          return "ping " + s._target + " 100% loss";
        },
        engine: "fault ospf-inactive",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.ospfRoute(s._target, false) + h.action("DROP") + h.ping("100% loss");
        }
      } ]
    },
    static_nh_wrong: {
      title: "Recovery Sequence",
      steps: [ {
        label: "① あなたのコマンド",
        text: function(s) {
          return "no ip route + ip route (正しいNH)";
        },
        engine: "fault",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.nhConfig(s._rr.matched_prefix || "2.2.2.2/32", s._nh, false) + h.nhReachable(s._nh, false) + h.ribNot("nexthop unreachable") + h.action("DROP");
        }
      }, {
        label: "② NH 変更",
        text: function(s) {
          return "next-hop が到達可能に";
        },
        engine: "fault",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.nhConfig(s._rr.matched_prefix || "2.2.2.2/32", s._nh, true) + h.nhReachable(s._nh, true) + h.ribInstalling();
        }
      }, {
        label: "③ RIB",
        text: function(s) {
          return "ルート インストール";
        },
        engine: "fault",
        arrow: true,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.nhConfig(s._rr.matched_prefix || "2.2.2.2/32", s._nh, true) + h.nhReachable(s._nh, true) + h.ribInstalled(s._rr.matched_prefix || "2.2.2.2/32", "1/0") + h.action("FORWARD");
        }
      }, {
        label: "④ FORWARD",
        text: function(s) {
          return "パケット転送開始";
        },
        engine: "cleared",
        arrow: true,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.match(s._rr.matched_prefix || "2.2.2.2/32") + h.nextHop(s._nh) + h.action("FORWARD");
        }
      }, {
        label: "⑤ Ping",
        text: function(s) {
          return "成功";
        },
        engine: "cleared",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.match(s._rr.matched_prefix || "2.2.2.2/32") + h.nextHop(s._nh) + h.action("FORWARD") + h.ping("0% loss");
        }
      } ],
      destroyTitle: "Destruction Sequence",
      destroySteps: [ {
        label: "① あなたのコマンド",
        text: function(s) {
          return "no ip route + ip route (到達不能NH)";
        },
        engine: "cleared",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.nhConfig(s._rr.matched_prefix || "2.2.2.2/32", s._nh, true) + h.nhReachable(s._nh, true) + h.ribInstalled(s._rr.matched_prefix || "2.2.2.2/32", "1/0") + h.action("FORWARD") + h.ping("0% loss") + h.dim("正常稼働中...");
        }
      }, {
        label: "② NH 変更",
        text: function(s) {
          return "next-hop を到達不能 IP に変更";
        },
        engine: "fault",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.nhConfig(s._rr.matched_prefix || "2.2.2.2/32", "(到達不能IP)", false) + h.nhReachable("(到達不能IP)", false) + h.ribNot("nexthop unreachable");
        }
      }, {
        label: "③ ブラックホール化",
        text: function(s) {
          return "パケット転送不能";
        },
        engine: "fault",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.nhConfig(s._rr.matched_prefix || "2.2.2.2/32", "(到達不能IP)", false) + h.nhReachable("(到達不能IP)", false) + h.ribNot("nexthop unreachable") + h.action("DROP");
        }
      }, {
        label: "④ 通信断",
        text: function(s) {
          return "ping 2.2.2.2 100% loss";
        },
        engine: "fault",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.nhConfig(s._rr.matched_prefix || "2.2.2.2/32", "10.255.255.1", false) + h.action("DROP") + h.ping("100% loss");
        }
      } ]
    },
    static_ospf_override: {
      title: "Recovery Sequence",
      steps: [ {
        label: "① あなたのコマンド",
        text: function(s) {
          return "no ip route 2.2.2.2/32 (不正NH)";
        },
        engine: "fault ospf-full",
        arrow: true,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.ospfState("Full") + h.ospfRoute(s._rr.matched_prefix || "2.2.2.2/32", true) + h.nhConfig("2.2.2.2/32", "(到達不能IP)", false) + h.dim("S>* AD=1 が O AD=110 に勝利") + h.ribInstalled("2.2.2.2/32", "1/0") + h.dim("NH(到達不能)は下流 ARP 失敗 → DROP") + h.action("DROP");
        }
      }, {
        label: "② Static 削除",
        text: function(s) {
          return "OSPF 経路が best に昇格";
        },
        engine: "fault ospf-full",
        arrow: true,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.ospfState("Full") + h.ospfRoute(s._rr.matched_prefix || "2.2.2.2/32", true) + h.route("OSPF", s._rr.matched_prefix || "2.2.2.2/32") + h.ribInstalling() + h.dim("OSPF 経路 (AD=110) → best");
        }
      }, {
        label: "③ RIB → FORWARD",
        text: function(s) {
          return "OSPF 経路で転送開始";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.ospfState("Full") + h.ospfRoute(s._rr.matched_prefix || "2.2.2.2/32", true) + h.ribInstalled(s._rr.matched_prefix || "2.2.2.2/32", "110/10") + h.nextHop(s._nh) + h.action("FORWARD");
        }
      }, {
        label: "④ Ping",
        text: function(s) {
          return "成功";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.ospfState("Full") + h.match(s._rr.matched_prefix || "2.2.2.2/32") + h.nextHop(s._nh) + h.action("FORWARD") + h.ping("0% loss");
        }
      } ],
      destroyTitle: "Destruction Sequence",
      destroySteps: [ {
        label: "① あなたのコマンド",
        text: function(s) {
          return "ip route 2.2.2.2/32 (到達不能IP)";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.ospfState("Full") + h.ospfRoute(s._rr.matched_prefix || "2.2.2.2/32", true) + h.nextHop(s._nh) + h.action("FORWARD") + h.ping("0% loss") + h.dim("正常稼働中...");
        }
      }, {
        label: "② AD 競合",
        text: function(s) {
          return "Static(AD=1) が OSPF(AD=110) を上書き";
        },
        engine: "fault ospf-full",
        arrow: true,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.ospfState("Full") + h.nhConfig("2.2.2.2/32", "(到達不能IP)", false) + h.dim("S>* AD=1 が O AD=110 に勝利") + h.ribInstalled("2.2.2.2/32", "1/0") + h.dim("NH(到達不能)は下流 ARP 失敗 → DROP") + h.action("DROP");
        }
      }, {
        label: "③ 通信断",
        text: function(s) {
          return "ping 2.2.2.2 100% loss";
        },
        engine: "fault ospf-full",
        arrow: true,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.ospfState("Full") + h.nhConfig("2.2.2.2/32", "(到達不能IP)", false) + h.action("DROP") + h.ping("100% loss");
        }
      } ]
    },
    ospf_timer_mismatch: {
      title: "Recovery Sequence",
      steps: [ {
        label: "① あなたのコマンド",
        text: function(s) {
          return "ip ospf hello-interval 5";
        },
        engine: "fault ospf-hello-both",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.timerMatch(s._r1Hello || 10, s._r2Hello || 5, false) + h.dim("Timer 不一致 → Hello 無視") + h.ospfState("None") + h.action("DROP");
        }
      }, {
        label: "② Timer 一致",
        text: function(s) {
          return "Hello Interval が一致";
        },
        engine: "fault ospf-hello-both",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.timerMatch(s._r2Hello || 5, s._r2Hello || 5, true) + h.dim("Hello 再送信中...");
        }
      }, {
        label: "③ Hello 受理",
        text: function(s) {
          return "Neighbor 検出";
        },
        engine: "fault ospf-hello-both",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.ospfState("2-Way") + h.ospfLsa(false);
        }
      }, {
        label: "④ Full",
        text: function(s) {
          return "LSA 交換 + neighbor Full";
        },
        engine: "fault ospf-hello-both",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.ospfState("ExStart") + h.ospfLsa(false, true);
        },
        sequence: [ {
          delay: 0,
          engineOverride: "fault ospf-hello-both",
          panel: function(s) {
            return h.ospfTitle(s._target) + h.ospfState("ExStart") + h.ospfLsa(false, true);
          }
        }, {
          delay: 5e3,
          engineOverride: "fault ospf-full",
          panel: function(s) {
            return h.ospfTitle(s._target) + h.ospfState("Full") + h.ospfLsa(true) + h.ospfRoute(s._target, false) + h.dim("SPF 計算中...");
          }
        } ]
      }, {
        label: "⑤ ルート学習",
        text: function(s) {
          return s._target + " を学習";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.ospfState("Full") + h.ospfRoute(s._target, true) + h.action("FORWARD");
        }
      }, {
        label: "⑥ Ping",
        text: function(s) {
          return "成功";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.ospfState("Full") + h.ospfRoute(s._target, true) + h.action("FORWARD") + h.ping("0% loss");
        }
      } ],
      destroyTitle: "Destruction Sequence",
      destroySteps: [ {
        label: "① あなたのコマンド",
        text: function(s) {
          return "no ip ospf hello-interval";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.timerMatch(s._r2Hello || 5, s._r2Hello || 5, true) + h.ospfState("Full") + h.ospfRoute(s._target, true) + h.action("FORWARD") + h.ping("0% loss") + h.dim("正常稼働中...");
        }
      }, {
        label: "② Timer 不一致",
        text: function(s) {
          return "r1 の Hello Interval を r2(5s) と不一致に変更";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.timerMatch(10, s._r2Hello || 5, false) + h.dim("Timer 不一致 → Hello 無視") + h.ospfState("Full") + h.ospfRoute(s._target, true) + h.action("FORWARD") + h.dim("Dead Timer カウント中...");
        }
      }, {
        label: "③ Neighbor 消失",
        text: function(s) {
          return "Dead Timer 満了 → neighbor 消失 + ルート撤回";
        },
        engine: "fault ospf-hello-both",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.timerMatch(10, s._r2Hello || 5, false) + h.ospfState("None") + h.ospfRoute(s._target, false) + h.action("DROP") + h.ping("100% loss");
        }
      } ]
    },
    ospf_area_mismatch: {
      title: "Recovery Sequence",
      steps: [ {
        label: "① あなたのコマンド",
        text: function(s) {
          return "network X.X.X.0/24 area 1";
        },
        engine: "fault ospf-hello-both",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.areaMatch(s._r1Area || "0", s._r2Area || "1", false) + h.dim("Area 不一致 → Hello 無視") + h.ospfState("None") + h.action("DROP");
        }
      }, {
        label: "② Area 一致",
        text: function(s) {
          return "Area ID が一致";
        },
        engine: "fault ospf-hello-both",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.areaMatch(s._r2Area || "1", s._r2Area || "1", true) + h.dim("Hello 再送信中...");
        }
      }, {
        label: "③ Hello 受理",
        text: function(s) {
          return "Neighbor 検出";
        },
        engine: "fault ospf-hello-both",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.ospfState("2-Way") + h.ospfLsa(false);
        }
      }, {
        label: "④ Full",
        text: function(s) {
          return "LSA 交換 + neighbor Full";
        },
        engine: "fault ospf-hello-both",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.ospfState("ExStart") + h.ospfLsa(false, true);
        },
        sequence: [ {
          delay: 0,
          engineOverride: "fault ospf-hello-both",
          panel: function(s) {
            return h.ospfTitle(s._target) + h.ospfState("ExStart") + h.ospfLsa(false, true);
          }
        }, {
          delay: 5e3,
          engineOverride: "fault ospf-full",
          panel: function(s) {
            return h.ospfTitle(s._target) + h.ospfState("Full") + h.ospfLsa(true) + h.ospfRoute(s._target, false) + h.dim("SPF 計算中...");
          }
        } ]
      }, {
        label: "⑤ ルート学習",
        text: function(s) {
          return s._target + " を学習";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.ospfState("Full") + h.ospfRoute(s._target, true) + h.action("FORWARD");
        }
      }, {
        label: "⑥ Ping",
        text: function(s) {
          return "成功";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.ospfState("Full") + h.ospfRoute(s._target, true) + h.action("FORWARD") + h.ping("0% loss");
        }
      } ],
      destroyTitle: "Destruction Sequence",
      destroySteps: [ {
        label: "① 正常稼働",
        text: function(s) {
          return "r1/r2 ともに area 0 → neighbor Full";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.areaMatch(s._r2Area || "0", s._r2Area || "0", true) + h.ospfState("Full") + h.ospfRoute(s._target, true) + h.action("FORWARD") + h.ping("0% loss") + h.dim("正常稼働中...");
        }
      }, {
        label: "② Area 変更 → 即時 teardown",
        text: function(s) {
          return "no network … area 0 → IF が area 0 から外れる";
        },
        engine: "fault ospf-hello-both",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.areaMatch("1", s._r2Area || "0", false) + h.dim("r1: IF を area 0 から除外 → adjacency 即時消失（Dead Timer 無関係）") + h.ospfState("None") + h.ospfRoute(s._target, false) + h.action("DROP");
        }
      }, {
        label: "③ 再隣接不成立",
        text: function(s) {
          return "r1 の area 1 Hello を r2(area 0) が拒否 → 通信断";
        },
        engine: "fault ospf-hello-both",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.areaMatch("1", s._r2Area || "0", false) + h.dim("r1: area 1 Hello 送信 → r2 が area 不一致で拒否 → 再隣接せず") + h.dim("r2 側: area 0 Hello 途絶 → Dead Timer 満了まで stale neighbor 保持") + h.ospfState("None") + h.action("DROP") + h.ping("100% loss");
        }
      } ]
    },
    ospf_passive: {
      title: "Recovery Sequence",
      steps: [ {
        label: "① あなたのコマンド",
        text: function(s) {
          return "no ip ospf passive";
        },
        engine: "fault ospf-inactive",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.dim("OSPF: Running") + h.dim("passive-interface") + h.dim("Hello 送信停止") + h.ospfState("None") + h.action("DROP");
        }
      }, {
        label: "② Hello 送信開始",
        text: function(s) {
          return "passive 解除 → Hello パケット送信";
        },
        engine: "fault ospf-hello-out",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.dim("OSPF: Running") + h.ospfHello(true, false) + h.ospfState("Init");
        }
      }, {
        label: "③ Hello 交換",
        text: function(s) {
          return "Neighbor 検出";
        },
        engine: "fault ospf-hello-both",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.ospfHello(true, true) + h.ospfState("2-Way") + h.ospfLsa(false);
        }
      }, {
        label: "④ Full",
        text: function(s) {
          return "LSA 交換 + neighbor Full";
        },
        engine: "fault ospf-hello-both",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.ospfState("ExStart") + h.ospfLsa(false, true);
        },
        sequence: [ {
          delay: 0,
          engineOverride: "fault ospf-hello-both",
          panel: function(s) {
            return h.ospfTitle(s._target) + h.ospfState("ExStart") + h.ospfLsa(false, true);
          }
        }, {
          delay: 5e3,
          engineOverride: "fault ospf-full",
          panel: function(s) {
            return h.ospfTitle(s._target) + h.ospfState("Full") + h.ospfLsa(true) + h.ospfRoute(s._target, false) + h.dim("SPF 計算中...");
          }
        } ]
      }, {
        label: "⑤ ルート学習",
        text: function(s) {
          return s._target + " を学習";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.ospfState("Full") + h.ospfRoute(s._target, true) + h.action("FORWARD");
        }
      }, {
        label: "⑥ Ping",
        text: function(s) {
          return "成功";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.ospfState("Full") + h.ospfRoute(s._target, true) + h.action("FORWARD") + h.ping("0% loss");
        }
      } ],
      destroyTitle: "Destruction Sequence",
      destroySteps: [ {
        label: "① あなたのコマンド",
        text: function(s) {
          return "ip ospf passive";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.ospfState("Full") + h.ospfRoute(s._target, true) + h.action("FORWARD") + h.ping("0% loss") + h.dim("正常稼働中...");
        }
      }, {
        label: "② Hello 停止",
        text: function(s) {
          return "passive-interface 設定 → Hello 送信停止";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.dim("OSPF: Running") + h.dim("passive-interface") + h.dim("Hello 送信停止") + h.ospfState("Full") + h.ospfRoute(s._target, true) + h.action("FORWARD") + h.dim("Dead Timer カウント中...");
        }
      }, {
        label: "③ Neighbor 消失",
        text: function(s) {
          return "Dead Timer 満了 → neighbor 消失 + ルート撤回";
        },
        engine: "fault ospf-inactive",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.dim("OSPF: Running") + h.dim("passive-interface") + h.ospfState("None") + h.ospfRoute(s._target, false) + h.action("DROP") + h.ping("100% loss");
        }
      } ]
    },
    ospf_redistribute_deny: {
      title: "Recovery Sequence",
      steps: [ {
        label: "① あなたのコマンド",
        text: function(s) {
          return "route-map BLOCK permit 10";
        },
        engine: "fault ospf-full",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.ospfState("Full") + h.dim("redistribute static route-map BLOCK") + h.dim("route-map: deny → 再配布ブロック") + h.dim("r2: 8.8.8.0/24 なし") + h.action("DROP");
        }
      }, {
        label: "② route-map permit",
        text: function(s) {
          return "route-map を permit に変更";
        },
        engine: "fault ospf-full",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.ospfState("Full") + h.dim("redistribute static route-map BLOCK") + h.dim("route-map: permit → 再配布許可") + h.dim("LSA 生成中...");
        }
      }, {
        label: "③ LSA 広報",
        text: function(s) {
          return "8.8.8.0/24 を OSPF external で広報";
        },
        engine: "fault ospf-full",
        arrow: false,
        ping: false,
        lsdb: true,
        lsdbPrefix: "8.8.8.0/24",
        panel: function(s) {
          return h.ospfTitle(s._target) + h.ospfState("Full") + h.dim("Type-5 LSA: 8.8.8.0/24 → r2 へ広報") + h.dim("r2: O>* 8.8.8.0/24 学習");
        }
      }, {
        label: "④ r2 ルート学習",
        text: function(s) {
          return "r2 が 8.8.8.0/24 をインストール";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: false,
        lsdb: true,
        lsdbPrefix: "8.8.8.0/24",
        panel: function(s) {
          return h.ospfTitle(s._target) + h.ospfState("Full") + h.dim("r2: O>* 8.8.8.0/24 via r1") + h.action("FORWARD");
        }
      }, {
        label: "⑤ Ping",
        text: function(s) {
          return "成功";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: true,
        lsdb: true,
        lsdbPrefix: "8.8.8.0/24",
        panel: function(s) {
          return h.ospfTitle(s._target) + h.ospfState("Full") + h.dim("r2: O>* 8.8.8.0/24 via r1") + h.action("FORWARD") + h.ping("0% loss");
        }
      } ],
      destroyTitle: "Destruction Sequence",
      destroySteps: [ {
        label: "① あなたのコマンド",
        text: function(s) {
          return "route-map BLOCK deny 10";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: true,
        lsdb: true,
        lsdbPrefix: "8.8.8.0/24",
        panel: function(s) {
          return h.ospfTitle(s._target) + h.ospfState("Full") + h.dim("redistribute static route-map BLOCK") + h.dim("route-map: permit → 再配布許可中") + h.dim("r2: O>* 8.8.8.0/24 via r1") + h.ping("0% loss") + h.dim("正常稼働中...");
        }
      }, {
        label: "② route-map deny",
        text: function(s) {
          return "route-map を deny に変更 → 再配布ブロック";
        },
        engine: "fault ospf-full",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.ospfState("Full") + h.dim("redistribute static route-map BLOCK") + h.dim("route-map: deny → 再配布ブロック") + h.dim("LSA 撤回中...");
        }
      }, {
        label: "③ ルート撤回",
        text: function(s) {
          return "r2 から 8.8.8.0/24 消失 → 通信断";
        },
        engine: "fault ospf-full",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.ospfState("Full") + h.dim("route-map: deny") + h.dim("r2: 8.8.8.0/24 なし") + h.action("DROP") + h.ping("100% loss");
        }
      } ]
    },
    ospf_area_floating: {
      title: "Recovery Sequence",
      steps: [ {
        label: "① 障害分析",
        text: function(s) {
          return "Area 不一致 + Floating 未設定";
        },
        engine: "fault ospf-hello-out",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.areaMatch("0.0.0.1", "0.0.0.0", false, "r3") + h.dim("Area 不一致 → r1-r3 neighbor 不成立") + h.dim("Floating Static: なし") + h.action("DROP");
        }
      }, {
        label: "② Area 修正",
        text: function(s) {
          return "network ... area 0";
        },
        engine: "fault ospf-hello-both",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.areaMatch("0.0.0.0", "0.0.0.0", true, "r3") + h.dim("Area 一致 → Hello 交換中...");
        }
      }, {
        label: "③ OSPF 復旧",
        text: function(s) {
          return "Neighbor Full + ルート学習";
        },
        engine: "fault ospf-hello-both",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.ospfState("ExStart") + h.ospfLsa(false, true);
        },
        sequence: [ {
          delay: 0,
          engineOverride: "fault ospf-hello-both",
          panel: function(s) {
            return h.ospfTitle(s._target) + h.ospfState("ExStart") + h.ospfLsa(false, true);
          }
        }, {
          delay: 5e3,
          engineOverride: "fault ospf-full",
          panel: function(s) {
            return h.ospfTitle(s._target) + h.ospfState("Full") + h.ospfLsa(true) + h.ospfRoute(s._target, true) + h.dim("O>* via r3 (AD=110, 直結)");
          }
        } ]
      }, {
        label: "④ Floating Static 追加",
        text: function(s) {
          return "ip route 3.3.3.3/32 (r2) 120";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.ospfState("Full") + h.dim("O>* 3.3.3.3 via r3 (AD=110, best)") + h.dim("S   3.3.3.3 via r2 (AD=120, backup)") + h.action("FORWARD");
        }
      }, {
        label: "⑤ Ping",
        text: function(s) {
          return "成功 — OSPF main + Static backup";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.ospfState("Full") + h.dim("Main: OSPF via r3 (AD=110)") + h.dim("Backup: Floating Static via r2 (AD=120)") + h.action("FORWARD") + h.ping("0% loss");
        }
      } ],
      destroyTitle: "Destruction Sequence",
      destroySteps: [ {
        label: "① 正常状態",
        text: function(s) {
          return "OSPF + Floating Static";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.ospfState("Full") + h.dim("Main: OSPF via r3 (AD=110, best)") + h.dim("Backup: Floating Static via r2 (AD=120)") + h.action("FORWARD") + h.ping("0% loss") + h.dim("正常稼働中...");
        }
      }, {
        label: "② Area 変更",
        text: function(s) {
          return "Area 不一致 → neighbor 消失";
        },
        engine: "fault ospf-hello-out",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.areaMatch("0.0.0.1", "0.0.0.0", false, "r3") + h.dim("OSPF 経路消失 → Floating Static が浮上") + h.dim("S>* 3.3.3.3 via r2 (AD=120, now best)");
        }
      }, {
        label: "③ Floating 削除",
        text: function(s) {
          return "no ip route → バックアップも消失";
        },
        engine: "fault ospf-hello-out",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.areaMatch("0.0.0.1", "0.0.0.0", false, "r3") + h.dim("OSPF: なし") + h.dim("Floating Static: 削除") + h.action("DROP") + h.ping("100% loss");
        }
      } ]
    },
    static_ad_override: {
      title: "Recovery Sequence",
      steps: [ {
        label: "① 現状確認",
        text: function(s) {
          return "OSPF 経路のみ（r3 直結パス）";
        },
        engine: "fault ospf-full",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.dim("O>* 3.3.3.3/32 via r3 (AD=110, direct)") + h.dim("Static route: なし") + h.dim("r2 経由ではない");
        }
      }, {
        label: "② あなたのコマンド",
        text: function(s) {
          return "ip route 3.3.3.3/32 (r2のIP)";
        },
        engine: "fault ospf-full",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.dim("Static route 追加中...") + h.dim("AD=1 (Static) vs AD=110 (OSPF)");
        }
      }, {
        label: "③ AD 競合 → Static 優先",
        text: function(s) {
          return "Static(AD=1) が OSPF(AD=110) を上書き";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.dim("S>* 3.3.3.3/32 via r2 (AD=1, best)") + h.dim("O   3.3.3.3/32 via r3 (AD=110, not selected)") + h.action("FORWARD via r2");
        }
      }, {
        label: "④ Ping (r2 経由)",
        text: function(s) {
          return "成功 — r2 経由で到達";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.dim("S>* 3.3.3.3/32 via r2") + h.action("FORWARD via r2") + h.ping("0% loss");
        }
      } ],
      destroyTitle: "Destruction Sequence",
      destroySteps: [ {
        label: "① 正常状態",
        text: function(s) {
          return "OSPF 直結（r3 経由, AD=110）";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.dim("O>* 3.3.3.3/32 via r3 (AD=110, direct, best)") + h.dim("Static route: なし") + h.action("FORWARD via r3 (直結)") + h.ping("0% loss") + h.dim("正常稼働中...");
        }
      }, {
        label: "② あなたのコマンド",
        text: function(s) {
          return "ip route 3.3.3.3/32 (r2のIP) AD=1";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.dim("Static route 追加中...") + h.dim("AD=1 (Static) < AD=110 (OSPF) → Static が優先") + h.dim("OSPF 直結を押しのける...");
        }
      }, {
        label: "③ AD 競合 → r2 迂回",
        text: function(s) {
          return "Static(AD=1) が OSPF(AD=110) を上書き";
        },
        engine: "fault ospf-full",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.dim("S>* 3.3.3.3/32 via r2 (AD=1, best)") + h.dim("O   3.3.3.3/32 via r3 (AD=110, not selected)") + h.action("FORWARD via r2 (2ホップ迂回)") + h.ping("0% loss（到達するが迂回）");
        }
      } ]
    },
    dual_static_rid: {
      title: "Recovery Sequence",
      steps: [ {
        label: "① 障害分析",
        text: function(s) {
          return "2つの障害を特定";
        },
        engine: "fault",
        arrow: true,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("Static NH: Connected のサブネット内 → RIB install") + h.ribInstalled(s._target + "/32", "1/0") + h.nhReachable("", false) + h.dim("障害②: r1 RID = 2.2.2.2 (r2 と重複) → backup 未確立") + h.action("DROP");
        }
      }, {
        label: "② メイン修復",
        text: function(s) {
          return "Static NH 修正 → メイン復旧";
        },
        engine: "fault",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.dim("Static NH → 正しい r3 IP に修正") + h.ribInstalled(s._target + "/32", "1/0") + h.nhReachable("", true) + h.action("FORWARD") + h.ping("0% loss") + h.dim("※ backup(OSPF)は RID 重複で未復旧");
        }
      }, {
        label: "③ RID 修正",
        text: function(s) {
          return "RID 一意化 → OSPF 再起動";
        },
        engine: "fault",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.dim("r1 RID → ユニーク値に変更") + h.dim("clear ip ospf process → OSPF 再起動") + h.ribInstalled(s._target + "/32", "1/0") + h.action("FORWARD") + h.dim("main(Static) 維持 / backup 再確立中...");
        }
      }, {
        label: "④ OSPF 再確立",
        text: function(s) {
          return "LSA 再交換 → backup 学習";
        },
        engine: "fault ospf-full",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.ospfState("Full") + h.dim("RID ユニーク → LSA 正常") + h.ospfRoute(s._target + "/32", true) + h.dim("main=Static(AD1) 維持 / backup=OSPF 学習");
        },
        sequence: [ {
          delay: 0,
          engineOverride: "fault ospf-hello-both",
          panel: function(s) {
            return h.ospfTitle(s._target) + h.ospfState("ExStart") + h.ospfLsa(false, true) + h.dim("main(Static) 維持");
          }
        }, {
          delay: 5e3,
          engineOverride: "fault ospf-full",
          panel: function(s) {
            return h.ospfTitle(s._target) + h.ospfState("Full") + h.ospfLsa(true) + h.ospfRoute(s._target + "/32", true) + h.dim("backup(OSPF) 学習完了");
          }
        } ]
      }, {
        label: "⑤ 冗長確立",
        text: function(s) {
          return "Static + OSPF 両経路 有効";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.dim("Static: " + s._target + "/32 via r3 (AD=1, best)") + h.dim("OSPF: " + s._target + "/32 via r2→r3 (AD=110)") + h.action("FORWARD") + h.ping("0% loss");
        }
      }, {
        label: "⑥ 冗長切替",
        text: function(s) {
          return "成功";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: true,
        failover: true,
        panel: function(s) {
          return h.title(s._target) + h.dim("Static (main) via r3 → DOWN (link 断)") + h.dim("OSPF (backup) via r2 → ACTIVE") + h.action("FORWARD via r2 (backup)") + h.ping("0% loss (冗長切替 成功)");
        }
      } ],
      destroyTitle: "Destruction Sequence",
      destroySteps: [ {
        label: "① 正常状態",
        text: function(s) {
          return "Static + OSPF 両経路で冗長";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.dim("Static: 3.3.3.3/32 via r3 (正常)") + h.dim("OSPF: 3.3.3.3/32 via r2→r3 (正常)") + h.action("FORWARD") + h.ping("0% loss") + h.dim("正常稼働中...");
        }
      }, {
        label: "② Static NH 破壊",
        text: function(s) {
          return "NH を到達不能 IP に変更";
        },
        engine: "fault ospf-full",
        arrow: true,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("Static NH → 到達不能 IP に変更") + h.dim("OSPF バックアップ(Full)で まだ到達可能");
        }
      }, {
        label: "③ RID 重複",
        text: function(s) {
          return "r1 RID を 2.2.2.2 に変更";
        },
        engine: "fault",
        arrow: true,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("r1 RID = 2.2.2.2 → r2 と重複") + h.dim("LSA 矛盾 → OSPF 経路も消失");
        }
      }, {
        label: "④ 全経路遮断",
        text: function(s) {
          return "Static も OSPF も使用不能";
        },
        engine: "fault",
        arrow: true,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("Static: NH 到達不能 → ARP 失敗") + h.dim("OSPF: RID 重複 → 経路学習不可") + h.action("DROP") + h.ping("100% loss");
        }
      } ]
    },
    bgp_neighbor_ip: {
      title: "Recovery Sequence",
      steps: [ {
        label: "① あなたのコマンド",
        text: function(s) {
          return "neighbor (正しいIP) remote-as";
        },
        engine: "fault xray-bgp-idle",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("BGP neighbor IP: 誤り") + h.dim("TCP SYN → 到達不能") + h.dim("State: Idle") + h.action("DROP");
        }
      }, {
        label: "② TCP 接続",
        text: function(s) {
          return "TCP SYN → port 179";
        },
        engine: "fault xray-bgp-idle",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("neighbor IP 修正 → TCP SYN 送信中...");
        }
      }, {
        label: "③ Established",
        text: function(s) {
          return "BGP セッション確立";
        },
        engine: "cleared xray-bgp-established",
        arrow: false,
        ping: false,
        bgpRoutes: [],
        panel: function(s) {
          return h.title(s._target) + h.dim("BGP State: Established") + h.dim("経路受信中...");
        }
      }, {
        label: "④ ルート受信",
        text: function(s) {
          return s._target + " を学習";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("BGP: " + s._target + " received") + h.action("FORWARD");
        }
      }, {
        label: "⑤ Ping",
        text: function(s) {
          return "成功";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.dim("BGP: Established") + h.action("FORWARD") + h.ping("0% loss");
        }
      } ],
      destroyTitle: "Destruction Sequence",
      destroySteps: [ {
        label: "① あなたのコマンド",
        text: function(s) {
          return "neighbor (誤ったIP) remote-as";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.dim("BGP: Established") + h.action("FORWARD") + h.ping("0% loss") + h.dim("正常稼働中...");
        }
      }, {
        label: "② セッション断",
        text: function(s) {
          return "neighbor 変更 → TCP 切断";
        },
        engine: "fault xray-bgp-idle",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("neighbor IP 誤り → TCP 不能") + h.dim("State: Idle");
        }
      }, {
        label: "③ 通信断",
        text: function(s) {
          return "ルート消失 → 通信不能";
        },
        engine: "fault xray-bgp-idle",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("BGP: Idle") + h.dim("ルートなし") + h.action("DROP") + h.ping("100% loss");
        }
      } ]
    },
    bgp_update_source: {
      title: "Recovery Sequence",
      steps: [ {
        label: "① あなたのコマンド",
        text: function(s) {
          return "neighbor ... update-source lo";
        },
        engine: "fault xray-bgp-idle",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("update-source: 未設定") + h.dim("TCP src = 物理IP → r2 が拒否") + h.dim("State: Active") + h.action("DROP");
        }
      }, {
        label: "② TCP ソース変更",
        text: function(s) {
          return "TCP src → Loopback IP";
        },
        engine: "fault xray-bgp-idle",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("update-source lo 設定") + h.dim("TCP SYN (src=Loopback) → r2");
        }
      }, {
        label: "③ Established",
        text: function(s) {
          return "iBGP セッション確立";
        },
        engine: "cleared xray-bgp-established",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("iBGP State: Established") + h.dim("経路受信中...");
        }
      }, {
        label: "④ ルート受信",
        text: function(s) {
          return s._target + " を学習";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("iBGP: " + s._target + " received") + h.action("FORWARD");
        }
      }, {
        label: "⑤ Ping",
        text: function(s) {
          return "成功";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.dim("iBGP: Established") + h.action("FORWARD") + h.ping("0% loss");
        }
      } ],
      destroyTitle: "Destruction Sequence",
      destroySteps: [ {
        label: "① あなたのコマンド",
        text: function(s) {
          return "no neighbor ... update-source";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.dim("iBGP: Established") + h.action("FORWARD") + h.ping("0% loss") + h.dim("正常稼働中...");
        }
      }, {
        label: "② TCP ソース不一致",
        text: function(s) {
          return "update-source 削除 → 物理IP に戻る";
        },
        engine: "fault xray-bgp-idle",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("TCP src = 物理IP → r2 が拒否") + h.dim("State: Active");
        }
      }, {
        label: "③ 通信断",
        text: function(s) {
          return "セッション断 → ルート消失";
        },
        engine: "fault xray-bgp-idle",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("iBGP: Active") + h.dim("ルートなし") + h.action("DROP") + h.ping("100% loss");
        }
      } ]
    },
    bgp_prefix_list: {
      title: "Recovery Sequence",
      steps: [ {
        label: "① あなたのコマンド",
        text: function(s) {
          return "prefix-list permit 8.8.8.0/24";
        },
        engine: "fault xray-bgp-established",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("BGP: Established") + h.dim("prefix-list FILTER: deny 8.8.8.0/24") + h.dim("1.1.1.0/24 は受信可、8.8.8.0/24 はフィルタ") + h.action("DROP (8.8.8.8)");
        }
      }, {
        label: "② prefix-list 修正",
        text: function(s) {
          return "deny → permit に変更";
        },
        engine: "fault xray-bgp-established",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("prefix-list FILTER: permit 8.8.8.0/24") + h.dim("soft reconfiguration 適用中...");
        }
      }, {
        label: "③ ルート受信",
        text: function(s) {
          return "8.8.8.0/24 が BGP テーブルに追加";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("BGP: 8.8.8.0/24 received") + h.dim("1.1.1.0/24 + 8.8.8.0/24") + h.action("FORWARD");
        }
      }, {
        label: "④ Ping",
        text: function(s) {
          return "成功";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.dim("BGP: Established, all routes") + h.action("FORWARD") + h.ping("0% loss");
        }
      } ],
      destroyTitle: "Destruction Sequence",
      destroySteps: [ {
        label: "① あなたのコマンド",
        text: function(s) {
          return "prefix-list deny 8.8.8.0/24";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.dim("BGP: Established") + h.dim("8.8.8.0/24 + 1.1.1.0/24 受信中") + h.ping("0% loss") + h.dim("正常稼働中...");
        }
      }, {
        label: "② フィルタ適用",
        text: function(s) {
          return "prefix-list deny → 8.8.8.0/24 除外";
        },
        engine: "fault xray-bgp-established",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("prefix-list FILTER: deny 8.8.8.0/24") + h.dim("8.8.8.0/24 が BGP テーブルから除外");
        }
      }, {
        label: "③ 通信断",
        text: function(s) {
          return "8.8.8.8 への経路消失";
        },
        engine: "fault xray-bgp-established",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("BGP: Established (session OK)") + h.dim("8.8.8.0/24: FILTERED") + h.action("DROP") + h.ping("100% loss");
        }
      } ]
    },
    bgp_max_prefix: {
      title: "Recovery Sequence",
      steps: [ {
        label: "① あなたのコマンド",
        text: function(s) {
          return "maximum-prefix 20";
        },
        engine: "fault xray-bgp-idle",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("BGP State: Idle (PfxCt)") + h.dim("maximum-prefix 超過 → セッション切断") + h.action("DROP");
        }
      }, {
        label: "② セッション再確立",
        text: function(s) {
          return "clear bgp → Established";
        },
        engine: "cleared xray-bgp-established",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("maximum-prefix 緩和 → セッション復旧") + h.dim("BGP: Established") + h.dim("経路受信中...");
        }
      }, {
        label: "③ ルート受信",
        text: function(s) {
          return "プレフィックス受信完了";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("BGP: Established") + h.dim("有効経路 + bogon フィルタ") + h.action("FORWARD");
        }
      }, {
        label: "④ Ping",
        text: function(s) {
          return "成功";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.dim("BGP: Established") + h.action("FORWARD") + h.ping("0% loss");
        }
      } ],
      destroyTitle: "Destruction Sequence",
      destroySteps: [ {
        label: "① あなたのコマンド",
        text: function(s) {
          return "maximum-prefix 5";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.dim("BGP: Established") + h.action("FORWARD") + h.ping("0% loss") + h.dim("正常稼働中...");
        }
      }, {
        label: "② Prefix 超過",
        text: function(s) {
          return "maximum-prefix 超過 → 切断";
        },
        engine: "fault xray-bgp-idle",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("受信数 > limit → セッション強制切断") + h.dim("BGP: Idle (PfxCt)");
        }
      }, {
        label: "③ 通信断",
        text: function(s) {
          return "ルート消失 → 通信不能";
        },
        engine: "fault xray-bgp-idle",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("BGP: Idle (PfxCt)") + h.dim("ルートなし") + h.action("DROP") + h.ping("100% loss");
        }
      } ]
    },
    bgp_as_path_filter: {
      title: "Recovery Sequence",
      steps: [ {
        label: "① 障害分析",
        text: function(s) {
          return "prepend + filter の複合";
        },
        engine: "fault xray-bgp-established",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("r1: set as-path prepend 65099 65099") + h.dim("r2: as-path deny _65099_") + h.dim("→ 1.1.1.0/24 が r2 でフィルタ") + h.action("DROP");
        }
      }, {
        label: "② prepend 除去",
        text: function(s) {
          return "r1: no set as-path prepend";
        },
        engine: "fault xray-bgp-established",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("r1: prepend 除去") + h.dim("AS-PATH: 65001 (正常)");
        }
      }, {
        label: "③ filter 修正",
        text: function(s) {
          return "r2: deny → permit";
        },
        engine: "fault xray-bgp-established",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("r2: フィルタ修正") + h.dim("soft reconfiguration 適用中...");
        }
      }, {
        label: "④ ルート復旧",
        text: function(s) {
          return "r2 が 1.1.1.0/24 を受信";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("r2: 1.1.1.0/24 received") + h.action("FORWARD");
        }
      }, {
        label: "⑤ Ping",
        text: function(s) {
          return "成功";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.dim("BGP: Established, routes OK") + h.action("FORWARD") + h.ping("0% loss");
        }
      } ],
      destroyTitle: "Destruction Sequence",
      destroySteps: [ {
        label: "① 正常状態",
        text: function(s) {
          return "r2 が 1.1.1.0/24 を受信中";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.dim("BGP: Established") + h.dim("r2: 1.1.1.0/24 received") + h.ping("0% loss") + h.dim("正常稼働中...");
        }
      }, {
        label: "② prepend 追加",
        text: function(s) {
          return "r1: set as-path prepend 65099";
        },
        engine: "fault xray-bgp-established",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("r1: AS-PATH → 65099 65099 65001") + h.dim("r2: as-path deny _65099_ に一致");
        }
      }, {
        label: "③ ルート消失",
        text: function(s) {
          return "r2 が 1.1.1.0/24 をフィルタ";
        },
        engine: "fault xray-bgp-established",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("r2: 1.1.1.0/24 FILTERED") + h.action("DROP") + h.ping("100% loss");
        }
      } ]
    },
    bgp_not_advertised: {
      title: "Recovery Sequence",
      steps: [ {
        label: "① 障害分析",
        text: function(s) {
          return "r1 が 1.1.1.1 を広報していない";
        },
        engine: "fault xray-bgp-established",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("BGP: Established (session OK)") + h.dim("r1: network / redistribute 無し") + h.dim("→ r2 に 1.1.1.1 が来ない") + h.action("DROP");
        }
      }, {
        label: "② 広報追加",
        text: function(s) {
          return "r1: network 1.1.1.1/32 (or redistribute)";
        },
        engine: "fault xray-bgp-established",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("r1: 1.1.1.1/32 を広報開始") + h.dim("BGP UPDATE 送信中...");
        }
      }, {
        label: "③ ルート受信",
        text: function(s) {
          return "r2 が 1.1.1.1 を受信";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("r2: 1.1.1.1 received") + h.action("FORWARD");
        }
      }, {
        label: "④ Ping",
        text: function(s) {
          return "成功";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.dim("BGP: Established, route OK") + h.action("FORWARD") + h.ping("0% loss");
        }
      } ],
      destroyTitle: "Destruction Sequence",
      destroySteps: [ {
        label: "① 正常状態",
        text: function(s) {
          return "r2 が 1.1.1.1 を受信中";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.dim("BGP: Established") + h.dim("r2: 1.1.1.1 received") + h.ping("0% loss") + h.dim("正常稼働中...");
        }
      }, {
        label: "② 広報停止",
        text: function(s) {
          return "r1: no network 1.1.1.1/32";
        },
        engine: "fault xray-bgp-established",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("r1: 1.1.1.1 を広報停止") + h.dim("BGP WITHDRAW 送信");
        }
      }, {
        label: "③ 通信断",
        text: function(s) {
          return "r2 が 1.1.1.1 を失う";
        },
        engine: "fault xray-bgp-established",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("BGP: Established (session OK)") + h.dim("r2: 1.1.1.1 なし (未広報)") + h.action("DROP") + h.ping("100% loss");
        }
      } ]
    },
    bgp_next_hop_self: {
      title: "Recovery Sequence",
      steps: [ {
        label: "① あなたのコマンド",
        text: function(s) {
          return "neighbor ... next-hop-self";
        },
        engine: "cleared xray-bgp-established",
        arrow: false,
        ping: false,
        bgpRoutes: [ {
          status: "i",
          prefix: "8.8.8.0/24",
          nexthop: "10.0.2.3",
          metric: "0",
          locprf: "100",
          weight: 0,
          as_path: "65002",
          origin: "i"
        } ],
        panel: function(s) {
          return h.title(s._target) + h.dim("BGP: Established") + h.dim("8.8.8.0/24 受信済み") + h.dim("Next-Hop: r3 IP → r1 から到達不能") + h.dim("RIB: NOT installed") + h.action("DROP");
        }
      }, {
        label: "② Next-Hop 変更",
        text: function(s) {
          return "NH → r2 自身のアドレスに変更";
        },
        engine: "cleared xray-bgp-established",
        arrow: false,
        ping: false,
        bgpRoutes: [ {
          status: "*>",
          prefix: "8.8.8.0/24",
          nexthop: "2.2.2.2",
          metric: "0",
          locprf: "100",
          weight: 0,
          as_path: "65002",
          origin: "i"
        } ],
        panel: function(s) {
          return h.title(s._target) + h.dim("next-hop-self 設定") + h.dim("soft reconfiguration 適用中...");
        }
      }, {
        label: "③ RIB インストール",
        text: function(s) {
          return "Next-Hop 到達可能 → RIB に追加";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: false,
        bgpRoutes: [ {
          status: "*>",
          prefix: "8.8.8.0/24",
          nexthop: "2.2.2.2",
          metric: "0",
          locprf: "100",
          weight: 0,
          as_path: "65002",
          origin: "i"
        } ],
        panel: function(s) {
          return h.title(s._target) + h.dim("Next-Hop: r2 (到達可能)") + h.dim("RIB: installed") + h.action("FORWARD");
        }
      }, {
        label: "④ Ping",
        text: function(s) {
          return "成功";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: true,
        bgpRoutes: [ {
          status: "*>",
          prefix: "8.8.8.0/24",
          nexthop: "2.2.2.2",
          metric: "0",
          locprf: "100",
          weight: 0,
          as_path: "65002",
          origin: "i"
        } ],
        panel: function(s) {
          return h.title(s._target) + h.dim("BGP: Established, NH reachable") + h.action("FORWARD") + h.ping("0% loss");
        }
      } ],
      destroyTitle: "Destruction Sequence",
      destroySteps: [ {
        label: "① あなたのコマンド",
        text: function(s) {
          return "no neighbor ... next-hop-self";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.dim("BGP: Established, NH = r2") + h.action("FORWARD") + h.ping("0% loss") + h.dim("正常稼働中...");
        }
      }, {
        label: "② NH 変更",
        text: function(s) {
          return "Next-Hop が r3 に戻る → 到達不能";
        },
        engine: "cleared xray-bgp-established",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("Next-Hop: r3 IP (到達不能)") + h.dim("RIB: NOT installed");
        }
      }, {
        label: "③ 通信断",
        text: function(s) {
          return "経路あるが転送不能";
        },
        engine: "cleared xray-bgp-established",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("BGP: Established (session OK)") + h.dim("NH unreachable → RIB not installed") + h.action("DROP") + h.ping("100% loss");
        }
      } ]
    },
    bgp_local_pref: {
      title: "Recovery Sequence",
      steps: [ {
        label: "① 現状確認",
        text: function(s) {
          return "r3 (遅い ISP) が best path";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: true,
        bgpRoutes: [ {
          status: "*>",
          prefix: "8.8.8.0/24",
          nexthop: "10.0.13.3",
          metric: "0",
          locprf: "100",
          weight: 0,
          as_path: "65003",
          origin: "i"
        }, {
          status: "*",
          prefix: "8.8.8.0/24",
          nexthop: "10.0.12.2",
          metric: "0",
          locprf: "50",
          weight: 0,
          as_path: "65002",
          origin: "i"
        } ],
        panel: function(s) {
          return h.title(s._target) + h.dim("best path: via r3 (遅い ISP)") + h.dim("r3 LP > r2 LP → r3 が優先") + h.dim("通信は可能だが遅い経路");
        }
      }, {
        label: "② あなたのコマンド",
        text: function(s) {
          return "set local-preference 200 (r2)";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: true,
        bgpRoutes: [ {
          status: "*>",
          prefix: "8.8.8.0/24",
          nexthop: "10.0.12.2",
          metric: "0",
          locprf: "200",
          weight: 0,
          as_path: "65002",
          origin: "i"
        }, {
          status: "*",
          prefix: "8.8.8.0/24",
          nexthop: "10.0.13.3",
          metric: "0",
          locprf: "100",
          weight: 0,
          as_path: "65003",
          origin: "i"
        } ],
        panel: function(s) {
          return h.title(s._target) + h.dim("r2 LP を 200 に設定") + h.dim("r2 LP=200 > r3 LP → r2 が優先");
        }
      }, {
        label: "③ Best Path 変更",
        text: function(s) {
          return "r2 (速い ISP) が best に昇格";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: true,
        bgpRoutes: [ {
          status: "*>",
          prefix: "8.8.8.0/24",
          nexthop: "10.0.12.2",
          metric: "0",
          locprf: "200",
          weight: 0,
          as_path: "65002",
          origin: "i"
        }, {
          status: "*",
          prefix: "8.8.8.0/24",
          nexthop: "10.0.13.3",
          metric: "0",
          locprf: "100",
          weight: 0,
          as_path: "65003",
          origin: "i"
        } ],
        panel: function(s) {
          return h.title(s._target) + h.dim("best path: via r2 (速い ISP)") + h.dim("LP: r2=200 > r3") + h.action("FORWARD via r2");
        }
      }, {
        label: "④ Ping",
        text: function(s) {
          return "成功 — 速い ISP 経由";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: true,
        bgpRoutes: [ {
          status: "*>",
          prefix: "8.8.8.0/24",
          nexthop: "10.0.12.2",
          metric: "0",
          locprf: "200",
          weight: 0,
          as_path: "65002",
          origin: "i"
        }, {
          status: "*",
          prefix: "8.8.8.0/24",
          nexthop: "10.0.13.3",
          metric: "0",
          locprf: "100",
          weight: 0,
          as_path: "65003",
          origin: "i"
        } ],
        panel: function(s) {
          return h.title(s._target) + h.dim("best: r2 (fast ISP)") + h.action("FORWARD") + h.ping("0% loss");
        }
      } ],
      destroyTitle: "Destruction Sequence",
      destroySteps: [ {
        label: "① あなたのコマンド",
        text: function(s) {
          return "set local-preference 50 (r2)";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.dim("best path: via r2 (速い ISP)") + h.dim("LP: r2=200 > r3") + h.action("FORWARD via r2") + h.ping("0% loss") + h.dim("正常稼働中...");
        }
      }, {
        label: "② LP 変更",
        text: function(s) {
          return "r2 LP=50 → r3 LP より低い";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.dim("r2 LP=50 < r3 LP=100") + h.dim("r3 が best path に昇格");
        }
      }, {
        label: "③ 遅い ISP 優先",
        text: function(s) {
          return "best path: r3 (遅い ISP)";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.dim("best path: via r3 (遅い ISP)") + h.dim("LP: r3=100 > r2=50") + h.action("FORWARD via r3 (slow)");
        }
      } ]
    },
    bgp_aspath_loop_allowas_in: {
      title: "Recovery Sequence",
      steps: [ {
        label: "① 現状確認",
        text: function(s) {
          return "AS-PATH=65002 65001 → 自AS で drop";
        },
        engine: "fault xray-bgp-established",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("BGP State: Established") + h.dim("受信経路 8.8.8.0/24 AS-PATH に自AS 65002 を含む") + h.dim("inbound で drop") + h.action("DROP (PfxRcd=0)");
        }
      }, {
        label: "② あなたのコマンド",
        text: function(s) {
          return "neighbor 1.1.1.1 allowas-in 1";
        },
        engine: "fault xray-bgp-established",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("allowas-in 1 設定") + h.dim("自AS を最大 1 回まで AS-PATH に含む経路を受信許容");
        }
      }, {
        label: "③ ループ filter 緩和",
        text: function(s) {
          return "clear bgp 1.1.1.1 soft in";
        },
        engine: "cleared xray-bgp-established",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("inbound 再評価") + h.dim("8.8.8.0/24 (AS-PATH=65002 65001) 受け入れ");
        }
      }, {
        label: "④ RIB インストール",
        text: function(s) {
          return "8.8.8.0/24 が r2 BGP RIB に登場";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("BGP RIB: *> 8.8.8.0/24") + h.action("FORWARD");
        }
      }, {
        label: "⑤ Ping",
        text: function(s) {
          return "成功";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.dim("8.8.8.0/24 経路 OK") + h.action("FORWARD") + h.ping("0% loss");
        }
      } ],
      destroyTitle: "Destruction Sequence",
      destroySteps: [ {
        label: "① あなたのコマンド",
        text: function(s) {
          return "no neighbor 1.1.1.1 allowas-in";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.dim("BGP: Established / 8.8.8.0/24 受信中") + h.action("FORWARD") + h.ping("0% loss") + h.dim("正常稼働中...");
        }
      }, {
        label: "② ループ filter 復活",
        text: function(s) {
          return "AS-PATH 自AS check 再開";
        },
        engine: "fault xray-bgp-established",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("allowas-in 削除済み") + h.dim("AS-PATH に自AS 65002 含有 → drop");
        }
      }, {
        label: "③ 経路消失",
        text: function(s) {
          return "8.8.8.0/24 が r2 RIB から消失";
        },
        engine: "fault xray-bgp-established",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("BGP: Established (維持)") + h.dim("PfxRcd: 0") + h.action("DROP") + h.ping("100% loss");
        }
      } ]
    },
    bgp_compound_redist_nhs: {
      title: "Recovery Sequence",
      steps: [ {
        label: "① 現状確認",
        text: function(s) {
          return "2つの障害: redistribute deny + no NHS";
        },
        engine: "fault xray-bgp-idle",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("障害A: redistribute route-map BLOCK = deny") + h.dim("障害B: next-hop-self 未設定") + h.dim("r1 → 8.8.8.8 通信不能") + h.action("DROP");
        }
      }, {
        label: "② route-map 修正",
        text: function(s) {
          return "BLOCK → permit に変更";
        },
        engine: "fault xray-bgp-idle",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("route-map BLOCK permit 10") + h.dim("r2-r3 セグメント再配布開始") + h.dim("まだ障害B が残存...");
        }
      }, {
        label: "③ next-hop-self 追加",
        text: function(s) {
          return "neighbor ... next-hop-self";
        },
        engine: "cleared xray-bgp-established",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("next-hop-self 設定") + h.dim("NH: r3 IP → r2 Loopback に変更");
        }
      }, {
        label: "④ 経路伝搬",
        text: function(s) {
          return "NH 到達可能 → RIB インストール";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("8.8.8.0/24 NH=2.2.2.2 (到達可能)") + h.dim("RIB: installed") + h.action("FORWARD");
        }
      }, {
        label: "⑤ Ping",
        text: function(s) {
          return "成功";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.dim("redistribute OK + NHS OK") + h.action("FORWARD") + h.ping("0% loss");
        }
      } ],
      destroyTitle: "Destruction Sequence",
      destroySteps: [ {
        label: "① あなたのコマンド (1)",
        text: function(s) {
          return "route-map BLOCK deny 10";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.dim("redistribute OK + NHS OK") + h.action("FORWARD") + h.ping("0% loss") + h.dim("正常稼働中...");
        }
      }, {
        label: "② あなたのコマンド (2)",
        text: function(s) {
          return "no neighbor ... next-hop-self";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.title(s._target) + h.dim("障害A: redistribute blocked") + h.dim("障害B: NHS 削除中...");
        }
      }, {
        label: "③ 複合障害",
        text: function(s) {
          return "再配布 deny + NH 到達不能";
        },
        engine: "fault xray-bgp-idle",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.title(s._target) + h.dim("redistribute: BLOCKED") + h.dim("next-hop: r3 IP (到達不能)") + h.action("DROP") + h.ping("100% loss");
        }
      } ]
    },
    bgp_lo_advertise_return_path: {
      title: "Recovery Sequence",
      steps: [ {
        label: "① 現状確認",
        text: function(s) {
          return "2つの障害: lo 未OSPF + return path 無";
        },
        engine: "fault xray-bgp-established",
        arrow: false,
        ping: false,
        bgpRoutes: [ {
          status: "*>",
          prefix: "8.8.8.0/24",
          nexthop: "10.0.23.3",
          metric: "0",
          locprf: "",
          weight: 0,
          as_path: "65003",
          origin: "i"
        } ],
        panel: function(s) {
          return h.title(s._target) + h.dim("障害①: r2 lo(2.2.2.2) が OSPF 未参加 → r1 iBGP Active") + h.dim("障害②: r1-r2 を BGP 未広報 → r3 return path 無") + h.dim("r2: 8.8.8.0/24 受信済 (r3 eBGP)") + h.action("DROP (r1→8.8.8.8)");
        }
      }, {
        label: "② 障害①修復",
        text: function(s) {
          return "r2: OSPF に 2.2.2.2 追加";
        },
        engine: "cleared xray-bgp-established",
        arrow: false,
        ping: false,
        bgpRoutes: [ {
          status: "*>",
          prefix: "8.8.8.0/24",
          nexthop: "10.0.23.3",
          metric: "0",
          locprf: "",
          weight: 0,
          as_path: "65003",
          origin: "i"
        } ],
        panel: function(s) {
          return h.title(s._target) + h.dim("r2: network 2.2.2.2/32 area 0") + h.dim("r1 が 2.2.2.2 を OSPF 学習 → r1-r2 iBGP Established");
        }
      }, {
        label: "③ 障害②修復",
        text: function(s) {
          return "r2: BGP に r1-r2 を広報";
        },
        engine: "cleared xray-bgp-established",
        arrow: false,
        ping: false,
        bgpRoutes: [ {
          status: "*>",
          prefix: "8.8.8.0/24",
          nexthop: "10.0.23.3",
          metric: "0",
          locprf: "",
          weight: 0,
          as_path: "65003",
          origin: "i"
        }, {
          status: "*>",
          prefix: "10.0.12.0/24",
          nexthop: "0.0.0.0",
          metric: "0",
          locprf: "",
          weight: 32768,
          as_path: "",
          origin: "i"
        } ],
        panel: function(s) {
          return h.title(s._target) + h.dim("r2: network 10.0.12.0/24 (r1-r2 セグメント)") + h.dim("r3 が r1-r2 を学習 → return path 確立");
        }
      }, {
        label: "④ 経路伝搬",
        text: function(s) {
          return "r1 が 8.8.8.0/24 学習・双方向到達";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: false,
        bgpRoutes: [ {
          status: "*>",
          prefix: "8.8.8.0/24",
          nexthop: "10.0.23.3",
          metric: "0",
          locprf: "",
          weight: 0,
          as_path: "65003",
          origin: "i"
        }, {
          status: "*>",
          prefix: "10.0.12.0/24",
          nexthop: "0.0.0.0",
          metric: "0",
          locprf: "",
          weight: 32768,
          as_path: "",
          origin: "i"
        } ],
        panel: function(s) {
          return h.title(s._target) + h.dim("r1: iBGP で 8.8.8.0/24 学習") + h.dim("echo/reply 双方向 reachable") + h.action("FORWARD");
        }
      }, {
        label: "⑤ Ping",
        text: function(s) {
          return "成功";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: true,
        bgpRoutes: [ {
          status: "*>",
          prefix: "8.8.8.0/24",
          nexthop: "10.0.23.3",
          metric: "0",
          locprf: "",
          weight: 0,
          as_path: "65003",
          origin: "i"
        }, {
          status: "*>",
          prefix: "10.0.12.0/24",
          nexthop: "0.0.0.0",
          metric: "0",
          locprf: "",
          weight: 32768,
          as_path: "",
          origin: "i"
        } ],
        panel: function(s) {
          return h.title(s._target) + h.dim("iBGP Established + return path OK") + h.action("FORWARD") + h.ping("0% loss");
        }
      } ],
      destroyTitle: "Destruction Sequence",
      destroySteps: [ {
        label: "① 正常状態",
        text: function(s) {
          return "iBGP + return path 正常";
        },
        engine: "cleared xray-bgp-established",
        arrow: true,
        ping: true,
        bgpRoutes: [ {
          status: "*>",
          prefix: "8.8.8.0/24",
          nexthop: "10.0.23.3",
          metric: "0",
          locprf: "",
          weight: 0,
          as_path: "65003",
          origin: "i"
        }, {
          status: "*>",
          prefix: "10.0.12.0/24",
          nexthop: "0.0.0.0",
          metric: "0",
          locprf: "",
          weight: 32768,
          as_path: "",
          origin: "i"
        } ],
        panel: function(s) {
          return h.title(s._target) + h.dim("iBGP Established / r1-r2 広報済") + h.action("FORWARD") + h.ping("0% loss") + h.dim("正常稼働中...");
        }
      }, {
        label: "② 2障害を再現",
        text: function(s) {
          return "r2: lo を OSPF 除外 + r1-r2 広報削除";
        },
        engine: "fault xray-bgp-established",
        arrow: false,
        ping: false,
        bgpRoutes: [ {
          status: "*>",
          prefix: "8.8.8.0/24",
          nexthop: "10.0.23.3",
          metric: "0",
          locprf: "",
          weight: 0,
          as_path: "65003",
          origin: "i"
        } ],
        panel: function(s) {
          return h.title(s._target) + h.dim("r1 iBGP Active (2.2.2.2 未学習)") + h.dim("r3 return path 消失 (r1-r2 撤回)");
        }
      }, {
        label: "③ 通信断",
        text: function(s) {
          return "r1 → 8.8.8.8 不達";
        },
        engine: "fault xray-bgp-established",
        arrow: false,
        ping: false,
        bgpRoutes: [ {
          status: "*>",
          prefix: "8.8.8.0/24",
          nexthop: "10.0.23.3",
          metric: "0",
          locprf: "",
          weight: 0,
          as_path: "65003",
          origin: "i"
        } ],
        panel: function(s) {
          return h.title(s._target) + h.dim("iBGP Active + return path 無") + h.action("DROP") + h.ping("100% loss");
        }
      } ]
    },
    ospf_cost_detour: {
      title: "Recovery Sequence",
      steps: [ {
        label: "① 現状確認",
        text: function(s) {
          return "direct link cost=1000 → r2 迂回";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.dim("net-r1r3 cost: 1000") + h.dim("r1→r2→r3 cost: 20") + h.dim("迂回パスが選択中");
        }
      }, {
        label: "② あなたのコマンド",
        text: function(s) {
          return "no ip ospf cost";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.dim("コストをデフォルト(10)に戻す") + h.dim("SPF 再計算中...");
        }
      }, {
        label: "③ 直結パス選択",
        text: function(s) {
          return "direct link cost=10 → 直結が最短";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.dim("net-r1r3 cost: 10 (default)") + h.dim("r1→r3 direct: 1 hop") + h.action("FORWARD (direct)");
        }
      }, {
        label: "④ Ping",
        text: function(s) {
          return "成功 — 直結パス";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.dim("path: direct (1 hop)") + h.action("FORWARD") + h.ping("0% loss");
        }
      } ],
      destroyTitle: "Destruction Sequence",
      destroySteps: [ {
        label: "① あなたのコマンド",
        text: function(s) {
          return "ip ospf cost 1000";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.dim("path: direct (1 hop)") + h.action("FORWARD") + h.ping("0% loss") + h.dim("正常稼働中...");
        }
      }, {
        label: "② コスト変更",
        text: function(s) {
          return "direct cost=1000 > detour cost=20";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.dim("net-r1r3 cost: 1000") + h.dim("SPF 再計算 → 迂回パスが最短に");
        }
      }, {
        label: "③ 迂回確定",
        text: function(s) {
          return "r1→r2→r3 (2 hops) が選択";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.dim("path: r1→r2→r3 (detour, 2 hops)") + h.dim("cost: 20 < 1000") + h.action("FORWARD (detour)");
        }
      } ]
    },
    ospf_dr_priority: {
      title: "Recovery Sequence",
      steps: [ {
        label: "① あなたのコマンド",
        text: function(s) {
          return "ip ospf priority 255";
        },
        engine: "fault ospf-full",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.dim("r1 Priority: 低/0 → DR になれない") + h.dim("DR: 別のルータが選出") + h.action("DROP");
        }
      }, {
        label: "② Priority 設定",
        text: function(s) {
          return "Priority を最大値に変更";
        },
        engine: "fault ospf-full",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.dim("r1 Priority: 255") + h.dim("clear ip ospf process → DR 再選出");
        }
      }, {
        label: "③ DR 再選出",
        text: function(s) {
          return "r1 が DR に選出";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.dim("r1: DR (Priority 255)") + h.ospfState("Full") + h.action("FORWARD");
        }
      }, {
        label: "④ Ping",
        text: function(s) {
          return "成功";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.dim("r1: DR") + h.ospfState("Full") + h.action("FORWARD") + h.ping("0% loss");
        }
      } ],
      destroyTitle: "Destruction Sequence",
      destroySteps: [ {
        label: "① あなたのコマンド",
        text: function(s) {
          return "ip ospf priority 0";
        },
        engine: "cleared ospf-full",
        arrow: true,
        ping: true,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.dim("r1: DR (Priority 255)") + h.ospfState("Full") + h.action("FORWARD") + h.ping("0% loss") + h.dim("正常稼働中...");
        }
      }, {
        label: "② Priority 変更",
        text: function(s) {
          return "Priority 0 → DR 選出から除外";
        },
        engine: "fault ospf-full",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.dim("r1 Priority: 0 → DR/BDR 選出不参加") + h.dim("clear ip ospf process → DR 再選出");
        }
      }, {
        label: "③ DR 変更",
        text: function(s) {
          return "別ルータが DR に → r1 は DROther";
        },
        engine: "fault ospf-full",
        arrow: false,
        ping: false,
        panel: function(s) {
          return h.ospfTitle(s._target) + h.dim("r1: DROther (Priority 0)") + h.dim("DR: r4 に変更") + h.action("DROP") + h.ping("100% loss");
        }
      } ]
    }
  };
  var p = patterns[tracePattern];
  if (!p) {
    console.warn("[xray] Unknown trace_pattern:", tracePattern);
    return null;
  }
  var steps = labMode === "destroy" && p.destroySteps ? p.destroySteps : p.steps;
  var title = labMode === "destroy" && p.destroyTitle ? p.destroyTitle : p.title;
  return {
    steps: steps,
    title: title,
    pattern: tracePattern
  };
};

window.xrayPrepareTraceState = function(state) {
  var s = state;
  var ifaces = s.interfaces || {};
  var ifKeys = Object.keys(ifaces);
  s._wanIf = s.wan_iface || ifKeys[0] || "?";
  s._lanIf = s.lan_iface || ifKeys[ifKeys.length - 1] || "?";
  s._wanIp = ifaces[s._wanIf] ? ifaces[s._wanIf].ip : "";
  s._lanIp = ifaces[s._lanIf] ? ifaces[s._lanIf].ip : "";
  s._nh = s.config_next_hop || s.route_resolution && s.route_resolution.next_hop || "...";
  s._rr = s.route_resolution || {};
  var _capPingDst = window._scenarioConfig && window._scenarioConfig.capture && window._scenarioConfig.capture.ping_dst || "";
  s._target = _capPingDst || s._rr && s._rr.target || "8.8.8.8";
  var _hp2 = _xrayOssHelloPair(s);   /* nx_hello_iface_first */
  s._r1Hello = (_hp2 && _hp2[0]) || s.r1_hello || 10;
  s._r2Hello = (_hp2 && (_hp2[1] || _hp2[0])) || s.r2_hello || 10;
  s._r1Area = s.r1_area || "";
  s._r2Area = s.r2_area || "";
  var _trProto = window._scenarioConfig && window._scenarioConfig.xray && window._scenarioConfig.xray.protocol;
  if (_trProto === "bgp") {
    s.is_established = true;
    s.bgp_state = "Established";
    s.has_bgp_route = true;
  }
  return s;
};

function _xrayTriBottomLinkKey() {
  var cfg = window._scenarioConfig;
  if (!cfg || !cfg.nodes) return null;
  var others = cfg.nodes.filter(function(n) {
    return !n.target;
  });
  if (others.length < 2) return null;
  return [ others[0].id, others[1].id ].sort().join("");
}

function _xrayForceLessonStaticLinks(fs) {
  if (window._scenarioConfig && window._scenarioConfig.xray && window._scenarioConfig.xray.pattern === "ospf_triangle") {
    var btKey = _xrayTriBottomLinkKey();
    if (btKey) {
      fs[btKey + "_has_full"] = true;
      fs[btKey + "_hello_active"] = true;
    }
  }
  return fs;
}

window.xrayBuildClearedState = function(state) {
  if (!state) return null;
  var cs = JSON.parse(JSON.stringify(state));
  cs.cleared = true;
  return _xrayForceLessonStaticLinks(cs);
};

function _xrayApplyDeclaredFaultState(fs, decl) {
  if (!decl || typeof decl !== "object") return;
  var RESERVED = {
    per_peer: 1,
    field_overrides: 1
  };
  Object.keys(decl).forEach(function(k) {
    if (RESERVED[k]) return;
    fs[k] = decl[k];
  });
  if (decl.per_peer && typeof decl.per_peer === "object") {
    Object.keys(decl.per_peer).forEach(function(peerId) {
      var peer = decl.per_peer[peerId];
      if (!peer || typeof peer !== "object") return;
      Object.keys(peer).forEach(function(fld) {
        fs[peerId + "_" + fld] = peer[fld];
      });
    });
  }
  if (decl.field_overrides && typeof decl.field_overrides === "object") {
    Object.keys(decl.field_overrides).forEach(function(k) {
      fs[k] = decl.field_overrides[k];
    });
  }
}

window.xrayBuildFaultState = function(state, tracePattern) {
  if (!state) return null;
  var fs = JSON.parse(JSON.stringify(state));
  fs.ping_ok = false;
  fs.r1_ping_ok = false;
  fs.cleared = false;
  var _tsRR = window._scenarioConfig && window._scenarioConfig.trace_state && window._scenarioConfig.trace_state.route_resolution;
  if (_tsRR && typeof _tsRR === "object" && _tsRR.resolved) {
    fs.route_resolution = JSON.parse(JSON.stringify(_tsRR));
  } else if (fs.route_resolution) {
    fs.route_resolution.resolved = false;
    fs.route_resolution.installed = false;
  }
  var _tsHolo = window._scenarioConfig && window._scenarioConfig.trace_state && window._scenarioConfig.trace_state.holo;
  if (_tsHolo && typeof _tsHolo === "object") {
    Object.keys(_tsHolo).forEach(function(k) {
      fs[k] = _tsHolo[k];
    });
    if (_tsHolo.ping_ok === true) {
      fs.ping_ok = true;
      fs.r1_ping_ok = true;
    }
  }
  var _cfg = window._scenarioConfig;
  var _declaredFault = _cfg && _cfg.xray && _cfg.xray.fault_state;
  if (_declaredFault) {
    _xrayApplyDeclaredFaultState(fs, _declaredFault);
    _xrayForceLessonStaticLinks(fs);
    return fs;
  }
  switch (tracePattern) {
   case "static_if_down":
    var wanKey = fs.wan_iface;
    if (wanKey && fs.interfaces && fs.interfaces[wanKey]) fs.interfaces[wanKey].up = false;
    fs.iface_up = false;
    fs.has_default_route = false;
    break;

   case "static_route_missing":
    fs.has_default_route = false;
    fs.iface_up = true;
    break;

   case "static_ospf_override":
    fs.iface_up = true;
    fs.has_static = true;
    fs.static_is_best = true;
    fs.ospf_route_available = true;
    fs.ospf_configured = true;
    fs.ospf_active_on_interface = true;
    fs.peer_sending_hello = true;
    fs.neighbor_state = "Full";
    fs.has_full = true;
    fs.has_ospf_route = true;
    if (fs.route_resolution) {
      fs.route_resolution.resolved = true;
      fs.route_resolution.matched_prefix = fs.route_resolution.target ? fs.route_resolution.target + "/32" : "2.2.2.2/32";
    }
    break;

   case "ospf_missing":
    fs.iface_up = true;
    fs.ospf_configured = false;
    fs.ospf_active_on_interface = false;
    fs.ospf_if_count = 0;  /* nx_ospf_running_wording */
    fs.neighbor_state = "None";
    fs.has_full = false;
    fs.has_ospf_route = false;
    fs.peer_sending_hello = false;
    break;

   case "static_nh_wrong":
    fs.iface_up = true;
    fs.has_default_route = true;
    if (fs.route_resolution) fs.route_resolution.resolved = false;
    break;

   case "ospf_timer_mismatch":
    fs.iface_up = true;
    fs.ospf_configured = true;
    fs.ospf_active_on_interface = true;
    fs.has_ospf_route = false;
    fs.peer_sending_hello = true;
    fs.r1_hello = 10;
    fs.target_hello = 10;
    fs.timer_match = false;
    var _peerHasFullKey = state.peer_id ? state.peer_id + "_has_full" : null;
    if (_peerHasFullKey && state[_peerHasFullKey] !== undefined) {
      fs[_peerHasFullKey] = false;
      fs[state.peer_id + "_neighbor_state"] = "None";
    } else {
      fs.neighbor_state = "None";
      fs.has_full = false;
    }
    break;

   case "ospf_area_mismatch":
    fs.iface_up = true;
    fs.ospf_configured = true;
    fs.ospf_active_on_interface = true;
    fs.neighbor_state = "None";
    fs.has_full = false;
    fs.has_ospf_route = false;
    fs.peer_sending_hello = true;
    fs.area_match = false;
    break;

   case "ospf_passive":
    fs.iface_up = true;
    fs.ospf_configured = true;
    fs.ospf_active_on_interface = false;
    fs.ospf_if_count = 1;  /* nx_ospf_running_wording: passive counts as an OSPF interface (heading Running) */
    fs.neighbor_state = "None";
    fs.has_full = false;
    fs.has_ospf_route = false;
    fs.peer_sending_hello = false;
    fs.is_passive = true;
    break;

   case "ospf_redistribute_deny":
    fs.iface_up = true;
    fs.ospf_configured = true;
    fs.ospf_active_on_interface = true;
    fs.neighbor_state = "Full";
    fs.has_full = true;
    fs.has_ospf_route = false;
    fs.peer_sending_hello = true;
    fs.route_map_status = "deny";
    break;

   case "bgp_neighbor_ip":
    fs.iface_up = true;
    fs.is_established = false;
    fs.bgp_state = "Idle";
    fs.has_bgp_route = false;
    break;

   case "bgp_update_source":
    fs.iface_up = true;
    fs.is_established = false;
    fs.bgp_state = "Active";
    fs.has_bgp_route = false;
    break;

   case "bgp_prefix_list":
    fs.iface_up = true;
    fs.is_established = true;
    fs.bgp_state = "Established";
    fs.has_bgp_route = false;
    break;

   case "bgp_max_prefix":
    fs.iface_up = true;
    fs.is_established = false;
    fs.bgp_state = "Idle";
    fs.has_bgp_route = false;
    break;

   case "bgp_as_path_filter":
    fs.iface_up = true;
    fs.is_established = true;
    fs.bgp_state = "Established";
    fs.has_bgp_route = false;
    break;

   case "bgp_not_advertised":
    fs.iface_up = true;
    fs.is_established = true;
    fs.bgp_state = "Established";
    fs.has_bgp_route = false;
    break;

   case "bgp_next_hop_self":
    fs.iface_up = true;
    fs.is_established = true;
    fs.bgp_state = "Established";
    fs.has_bgp_route = true;
    fs.rib_installed = false;
    break;

   case "bgp_local_pref":
    fs.iface_up = true;
    fs.is_established = true;
    fs.bgp_state = "Established";
    fs.has_bgp_route = true;
    break;

   case "bgp_aspath_loop_allowas_in":
    fs.iface_up = true;
    fs.is_established = true;
    fs.bgp_state = "Established";
    fs.has_bgp_route = false;
    fs.rib_installed = false;
    break;

   case "bgp_lo_advertise_return_path":
    fs.iface_up = true;
    fs.is_established = true;
    fs.bgp_state = "Established";
    fs.has_bgp_route = true;
    fs.rib_installed = true;
    break;

   case "bgp_compound_redist_nhs":
    fs.iface_up = true;
    fs.is_established = true;
    fs.bgp_state = "Established";
    fs.has_bgp_route = true;
    fs.rib_installed = false;
    break;

   case "ospf_cost_detour":
    fs.iface_up = true;
    fs.ospf_configured = true;
    fs.ospf_active_on_interface = true;
    fs.has_full = true;
    fs.has_ospf_route = true;
    break;

   case "ospf_dr_priority":
    fs.iface_up = true;
    fs.ospf_configured = true;
    fs.ospf_active_on_interface = true;
    fs.has_full = true;
    fs.has_ospf_route = false;
    fs.r1_is_dr = false;
    break;

   case "ospf_area_floating":
    fs.iface_up = true;
    fs.ospf_configured = true;
    fs.ospf_active_on_interface = true;
    fs.neighbor_state = "None";
    fs.has_full = false;
    fs.has_ospf_route = false;
    fs.peer_sending_hello = true;
    fs.area_match = false;
    fs.has_floating_static = false;
    break;

   case "static_ad_override":
    fs.iface_up = true;
    fs.ospf_configured = true;
    fs.ospf_active_on_interface = true;
    fs.has_full = true;
    fs.has_ospf_route = true;
    var _fsScen = state.scenario || window._scenarioConfig && window._scenarioConfig.id || "";
    if (_fsScen === "q16" || _fsScen === "q11") {
      fs.has_static = true;
      fs.static_via_r2 = true;
      fs.path_direct = false;
      fs.ping_ok = true;
      fs.r1_ping_ok = true;
      fs.cleared = false;
      if (!fs.route_resolution) fs.route_resolution = {};
      fs.route_resolution.resolved = true;
      fs.route_resolution.installed = true;
      fs.route_resolution.protocol = "static";
      if (!fs.route_resolution.matched_prefix) {
        fs.route_resolution.matched_prefix = (fs.route_resolution.target || "3.3.3.3") + "/32";
      }
      if (fs.r2_iface) fs.route_resolution.out_iface = fs.r2_iface;
      var _nh = fs.selected_nh || "";
      if (!_nh && fs.interfaces && fs.r2_iface && fs.interfaces[fs.r2_iface]) {
        var _myip = String(fs.interfaces[fs.r2_iface].ip || "").split("/")[0];
        if (/\.\d+$/.test(_myip)) _nh = _myip.replace(/\.\d+$/, ".20");
      }
      if (_nh) fs.route_resolution.next_hop = _nh;
    } else {
      fs.has_static = false;
    }
    break;

   case "dual_static_rid":
    fs.iface_up = true;
    fs.has_static = true;
    fs.static_nh_valid = false;
    fs.static_is_best = true;
    fs.rid_duplicate = true;
    fs.has_full = false;
    fs.neighbor_state = "None";
    fs.r2_has_full = false;
    fs.r2_neighbor_state = "None";
    fs.r3_has_full = false;
    fs.r3_neighbor_state = "None";
    fs.has_ospf = false;
    fs.has_ospf_route = false;
    fs.ospf_active_on_interface = true;
    fs.peer_sending_hello = true;
    if (fs.route_resolution) {
      fs.route_resolution.protocol = "static";
      fs.route_resolution.matched_prefix = fs.route_resolution.target ? fs.route_resolution.target + "/32" : "3.3.3.3/32";
      if (!fs.route_resolution.resolved && (fs.route_resolution.out_iface || fs.r3_iface)) {
        fs.route_resolution.resolved = true;
        if (!fs.route_resolution.out_iface && fs.r3_iface) fs.route_resolution.out_iface = fs.r3_iface;
      }
    }
    break;

   default:
    fs.has_default_route = false;
    break;
  }
  if (fs.has_bgp_route === false && fs.route_resolution) {
    fs.route_resolution.resolved = false;
    fs.route_resolution.installed = false;
  }
  _xrayForceLessonStaticLinks(fs);
  return fs;
};

function _xrayApplyDualLinkHello(s, leftIf, rightIf, leftNode, rightNode) {
  try { var _thL = _xrayDeMainTruth(s, null, leftNode), _thR = _xrayDeMainTruth(s, null, rightNode); if (_thL && _thL.noSess && _thL.noIp) leftIf = ""; if (_thR && _thR.noSess && _thR.noIp) rightIf = ""; } catch (_eTh) {}   /* nx_de_main_truth */
  if (typeof _xrayUnifiedActive === "function" && _xrayUnifiedActive(window._scenarioConfig || {})) {
    var _duh = document.querySelectorAll(".de-hello-orb");
    for (var _du = 0; _du < _duh.length; _du++) {
      if (_duh[_du].style && _duh[_du].style.setProperty) {
        _duh[_du].style.setProperty("animation", "none", "important");
        _duh[_du].style.setProperty("display", "none", "important");
        _duh[_du]._helloSig = null;  /* nx_hello_sig_reset: Simple->Standard re-applies the Hello animation */
      }
    }
    return;
  }
  var ifaces = s.interfaces || {};
  var hellos = s.iface_hellos || {};
  var peerHellos = s.peer_hellos || {};
  var _deHM = document.querySelector(".xray-deep-engine");
  var _kfParts = [];
  var _travSec = typeof _XRAY_DE !== "undefined" && _XRAY_DE.helloTravelSec > 0 ? _XRAY_DE.helloTravelSec : 2;
  var _mkKf = function(name, from, to, period) {
    var tp = Math.max(8, Math.min(80, Math.round(_travSec / (period || 10) * 100)));
    var fp = Math.min(tp + 12, 90);
    return "@keyframes " + name + "{0%{left:" + from + ";opacity:0}4%{opacity:0.95}" + tp + "%{left:" + to + ";opacity:0.9}" + fp + "%{left:" + to + ";opacity:0}100%{left:" + to + ";opacity:0}}";
  };
  var _selfId = typeof xrayDeepTargetRouter === "function" ? String(xrayDeepTargetRouter() || "").replace("topo-node-", "") : "";
  var _selfIdR = window._triNodes && window._triNodes.target || _selfId;
  var _isTraceH = document.body.classList.contains("trace-active");
  if (!_isTraceH) {
    var _hpc = window._xrayHelloPeriodCache || (window._xrayHelloPeriodCache = {
      iface: {},
      node: {}
    });
    for (var _hk in hellos) {
      if (hellos[_hk] > 0) _hpc.iface[_hk] = hellos[_hk];
    }
    Object.keys(s).forEach(function(k) {
      var m = k.match(/^(.+)_hello$/);
      if (m && s[k] > 0) _hpc.node[m[1]] = s[k];
    });
  }
  var _hpcU = window._xrayHelloPeriodCache || {
    iface: {},
    node: {}
  };
  function drive(outOrb, inOrb, ifName, peerNode, kfOut, kfIn, farOverride) {  /* nx_de_extra_hello: farOverride = an extra box's own reach */
    var up = ifName && ifaces[ifName] && ifaces[ifName].up;
    var active = ifName && Object.prototype.hasOwnProperty.call(hellos, ifName);
    var showOut = active && up;
    var _psm = s.peer_sending_hellos;
    var peerSending;
    if (peerNode && _psm && Object.prototype.hasOwnProperty.call(_psm, peerNode)) {
      peerSending = !!_psm[peerNode];
    } else if (peerNode && peerNode === s.peer_id && s.peer_sending_hello !== undefined) {
      peerSending = !!s.peer_sending_hello;
    } else {
      peerSending = active;
    }
    var showIn = up && peerSending;
    var _selfH = _selfIdR && s[_selfIdR + "_hello"] > 0 ? s[_selfIdR + "_hello"] : 0;
    var _peerH = peerNode && s[peerNode + "_hello"] > 0 ? s[peerNode + "_hello"] : 0;
    var _traceOutH = _isTraceH ? _hpcU.iface[ifName] > 0 ? _hpcU.iface[ifName] : _selfIdR && _hpcU.node[_selfIdR] > 0 ? _hpcU.node[_selfIdR] : 0 : 0;
    var _traceInH = _isTraceH ? peerNode && _hpcU.node[peerNode] > 0 ? _hpcU.node[peerNode] : 0 : 0;
    var outH = _traceOutH > 0 ? _traceOutH : hellos[ifName] > 0 ? hellos[ifName] : _hpcU.iface[ifName] > 0 ? _hpcU.iface[ifName] : _selfH || _selfIdR && _hpcU.node[_selfIdR] || 10;
    var inH = _traceInH > 0 ? _traceInH : peerNode && peerHellos[peerNode] > 0 ? peerHellos[peerNode] : _peerH || peerNode && _hpcU.node[peerNode] || outH;
    var _phF = /Left/.test(kfOut) && _XRAY_DE.helloLeftPhaseFrac > 0 ? _XRAY_DE.helloLeftPhaseFrac : 0;
    var _srF = _XRAY_DE.helloSendRecvPhaseFrac > 0 ? _XRAY_DE.helloSendRecvPhaseFrac : 0;
    var _inDelay = Math.floor(inH / 2) - inH * _phF + inH * _srF;
    var _isLeftB = /Left/.test(kfOut);
    var _far = farOverride > 0 ? farOverride : (_isLeftB ? _deHM && _deHM._helloFarL : _deHM && _deHM._helloFarR);
    if (_far > 0) {
      var _fromC = _isLeftB ? "calc(50% - 10px)" : "calc(50% + 10px)";
      var _endStr = _isLeftB ? "calc(50% - " + _far + "px)" : "calc(50% + " + _far + "px)";
      _kfParts.push(_mkKf(kfOut + "P", _fromC, _endStr, outH));
      var _selfNoOspf = !(window.__xrayDeriveProto && window.__xrayDeriveProto(s).ospf);  /* nx_hello_recv_all */
      var _inTo = _selfNoOspf ? (_isLeftB ? "calc(50% - 70px)" : "calc(50% + 70px)") : _fromC;
      _kfParts.push(_mkKf(kfIn + "P", _endStr, _inTo, inH));
    }
    var _oAnim = kfOut + "P " + outH + "s linear " + (-(outH * _phF)).toFixed(2) + "s infinite";
    var _iAnim = kfIn + "P " + inH + "s linear " + _inDelay.toFixed(2) + "s infinite";
    if (outOrb) {
      var _sigO = showOut ? "b|" + _oAnim : "n";
      if (outOrb._helloSig !== _sigO) {
        if (showOut) {
          outOrb.style.setProperty("display", "block", "important");
          outOrb.style.setProperty("animation", _oAnim, "important");
        } else {
          outOrb.style.setProperty("display", "none", "important");
          outOrb.style.setProperty("animation", "none", "important");
        }
        outOrb._helloSig = _sigO;
      }
    }
    if (inOrb) {
      var _sigI = showIn ? "b|" + _iAnim : "n";
      if (inOrb._helloSig !== _sigI) {
        if (showIn) {
          inOrb.style.setProperty("display", "block", "important");
          inOrb.style.setProperty("animation", _iAnim, "important");
        } else {
          inOrb.style.setProperty("display", "none", "important");
          inOrb.style.setProperty("animation", "none", "important");
        }
        inOrb._helloSig = _sigI;
      }
    }
  }
  drive(document.querySelector(".de-hello-orb.left-out"), document.querySelector(".de-hello-orb.left-in"), leftIf, leftNode, "deHelloLeftOut", "deHelloLeftIn");
  drive(document.querySelector(".de-hello-orb.out"), document.querySelector(".de-hello-orb.in"), rightIf, rightNode, "deHelloOut", "deHelloIn");
  /* nx_de_extra_hello (2026-10-11, DeepDive N links U6): every extra link (.de-x, 3+ peers) gets its own Hello pair, same rules as the
     two main links. Reach = the box's own _helloFar set by _xrayDeAngleView (U2b), else the right box's value. */
  if (_deHM) {
    var _xs = _deHM.querySelectorAll(".de-x");
    for (var _xi = 0; _xi < _xs.length; _xi++) {
      var _xe = _xs[_xi], _xPeer = _xe.getAttribute("data-peer") || "", _xIf = _xe.getAttribute("data-iface") || s[_xPeer + "_iface"] || "";
      if (_xe.classList.contains("de-x-nosess")) _xIf = "";   /* no session on this link (U2a) -> no Hello: drive() hides both orbs for an empty iface */
      var _xn = _xe.getAttribute("data-x") || String(_xi);
      drive(_xe.querySelector(".de-x-hout"), _xe.querySelector(".de-x-hin"), _xIf, _xPeer, "deHelloX" + _xn + "Out", "deHelloX" + _xn + "In", _xe._helloFar > 0 ? _xe._helloFar : 0);
    }
  }
  if (_deHM && _kfParts.length) {
    var _okfH = document.getElementById("xray-de-hello-kf");
    if (!_okfH) {
      _okfH = document.createElement("style");
      _okfH.id = "xray-de-hello-kf";
      (document.head || document.body).appendChild(_okfH);
    }
    var _cssH = _kfParts.join("");
    if (_okfH.textContent !== _cssH) _okfH.textContent = _cssH;
  }
}

function _xrayDeepDeconflict() {
  return window._xrayDeepReady === false && document.body.classList.contains("is-xray-deep") && !document.body.classList.contains("is-replaying") && !document.body.classList.contains("trace-active");
}

(function(root) {
  "use strict";
  var PRESETS = {
    cinema: {
      engineShape: "rect",
      processGlyph: "outside",
      arrowMode: "proto",
      tunnelMode: "concentric",
      panelContent: "full",
      protocolOrder: "bgp-top"
    },
    light: {
      engineShape: "circle",
      processGlyph: "none",
      arrowMode: "mono",
      tunnelMode: "concentric",
      panelContent: "none",
      protocolOrder: "bgp-top"
    }
  };
  function resolveAxes(a) {
    var base = a && a.preset && PRESETS[a.preset] ? PRESETS[a.preset] : PRESETS.cinema;
    var out = {};
    Object.keys(base).forEach(function(k) {
      out[k] = a && a[k] != null ? a[k] : base[k];
    });
    return out;
  }
  function xrayRadialGeometry(node, opt) {
    opt = opt || {};
    var pos = node.positions || {}, self = pos[node.target] || null;
    var realang = opt.realAngle !== false;
    var links = (node.links || []).map(function(lk) {
      return {
        iface: lk.iface,
        peer: lk.peer,
        link: lk
      };
    });
    var miss = [];
    links.forEach(function(L) {
      var pp = pos[L.peer];
      if (realang && self && pp) L.angle = Math.atan2(pp.y - self.y, pp.x - self.x); else {
        L.angle = null;
        miss.push(L);
      }
    });
    miss.forEach(function(L, i) {
      L.angle = -Math.PI / 2 + (i + 1) * (Math.PI / (miss.length + 1));
    });
    /* nx_de_parallel: a 2nd/3rd link to the same peer is turned +12 / -12 / +24 ... degrees (same spacing as the Standard) */
    var _pSeen = {};
    links.forEach(function(L) { if (L.angle == null || !L.peer) return; var k = _pSeen[L.peer] = _pSeen[L.peer] == null ? 0 : _pSeen[L.peer] + 1; if (k) { L.angle += (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 12 * Math.PI / 180; L.pk = k; } });
    if (opt.legacyPin) {
      if (links.length === 1) links[0].angle = 0; else if (links.length === 2) {
        links[0].angle = Math.PI;
        links[1].angle = 0;
      }
    }
    return links;
  }
  function linkLayers(link) {
    return (link.protocols || []).filter(function(p) {
      return p.up;
    });
  }
  function protoCol(p) {
    return p === "bgp" ? "var(--xto-bgp,#a855f7)" : p === "static" ? "var(--xto-static,#ffb347)" : "var(--xto-ospf,#39ff14)";
  }
  function xrayRenderUnified(node, axes) {
    var ax = resolveAxes(axes);
    var rich = ax.engineShape === "rect";
    var shape = ax.engineShape === "rect" ? "rect" : "circle";
    var imm = axes && axes.immersive;
    var W = imm ? axes && +axes.viewW > 300 ? Math.round(+axes.viewW) : 1125 : 460, H = imm ? axes && +axes.viewH > 300 ? Math.round(+axes.viewH) : 400 : 340, CX = W / 2, CY = H / 2;
    var lp = !!(axes && axes.legacyPin);
    var fullFrame = imm && rich;
    var R = imm ? Math.round(W * .485) : 140, HW = fullFrame ? Math.round(W * .4833) : imm ? Math.round(W * .44) : 66, HH = fullFrame ? Math.round(H * .4857) : imm ? 150 : 46, RER = imm ? 150 : 32;
    var CYLW = fullFrame ? 64 : imm ? 46 : HW * .4, CYLH = fullFrame ? 168 : imm ? 88 : HH * .44;
    var cylEdge = function(a) {
      var dx = Math.cos(a), dy = Math.sin(a), t = Math.min(dx ? CYLW / Math.abs(dx) : 1e9, dy ? CYLH / Math.abs(dy) : 1e9);
      return [ CX + dx * t, CY + dy * t ];
    };
    var links = xrayRadialGeometry(node, axes || {});
    function pt(a, r) {
      return [ CX + Math.cos(a) * r, CY + Math.sin(a) * r ];
    }
    function bodyEdge(a) {
      if (shape === "rect") {
        var dx = Math.cos(a), dy = Math.sin(a), t = Math.min(dx ? HW / Math.abs(dx) : 1e9, dy ? HH / Math.abs(dy) : 1e9);
        return [ CX + dx * t, CY + dy * t ];
      }
      return pt(a, RER);
    }
    function reachFor(a) {
      if (!imm) return R;
      var ca = Math.abs(Math.cos(a)), sa = Math.abs(Math.sin(a));
      if (fullFrame) {
        var _vy = lp ? HH : Math.max(HH - 42, HH * .7);
        return Math.min(ca > .01 ? HW / ca : 1e9, sa > .01 ? _vy / sa : 1e9);
      }
      var mx = CX - 18, my = CY - 52;
      return Math.min(R, Math.min(ca > .01 ? mx / ca : 1e9, sa > .01 ? my / sa : 1e9));
    }
    function ln(p, q, col, w, glow, dash, op) {
      return '<line x1="' + p[0].toFixed(1) + '" y1="' + p[1].toFixed(1) + '" x2="' + q[0].toFixed(1) + '" y2="' + q[1].toFixed(1) + '" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round"' + (dash ? ' stroke-dasharray="6 5"' : "") + (op != null && op < 1 ? ' opacity="' + op + '"' : "") + (glow ? ' style="filter:drop-shadow(0 0 4px ' + col + ')"' : "") + "/>";
    }
    function protoStyle(p) {
      if (!p || p.proto === "static") return null;
      if (p.proto === "bgp") return node.bgpProcRunning === false ? null : p.up ? {
        col: "var(--xto-bgp,#a855f7)",
        dash: 0,
        op: 1
      } : {
        col: "var(--xto-bgp,#a855f7)",
        dash: 1,
        op: .42
      };
      var st = _xrayOspfStateWord(String(p.fsm || "").split("/")[0]), orange = "var(--xto-idle,#ff8c00)", green = "var(--xto-ospf,#39ff14)";   /* nx_ospf_state_word */
      if (st === "Full") return {
        col: green,
        dash: 0,
        op: 1
      };
      if (st === "ExStart" || st === "Exchange" || st === "Loading") return {
        col: green,
        dash: 1,
        op: 1
      };
      if (st === "2-Way") return {
        col: orange,
        dash: 0,
        op: 1
      };
      if (st === "Init" || st === "Attempt") return {
        col: orange,
        dash: 1,
        op: 1
      };
      return null;
    }
    var s = '<svg viewBox="0 0 ' + W + " " + H + '" width="100%" class="xu-fig">';
    links.forEach(function(L) {
      if (fullFrame) return;
      var a = L.angle, r0 = bodyEdge(a), reach = reachFor(a), ex = pt(a, reach), layers = linkLayers(L.link), linkUp = L.link.up !== false, markerCol;
      var perp = [ -Math.sin(a), Math.cos(a) ];
      function offLn(off, col, w, glow, dash, op) {
        return ln([ r0[0] + perp[0] * off, r0[1] + perp[1] * off ], [ ex[0] + perp[0] * off, ex[1] + perp[1] * off ], col, w, glow, dash, op);
      }
      var lw = rich ? 2 : 1.8, gap = rich ? 4 : 3;
      if (!linkUp) {
        s += '<line x1="' + r0[0].toFixed(1) + '" y1="' + r0[1].toFixed(1) + '" x2="' + ex[0].toFixed(1) + '" y2="' + ex[1].toFixed(1) + '" stroke="var(--xto-linkDown,#ff4d4d)" stroke-width="' + (rich ? 3.5 : 2.5) + '" stroke-dasharray="6 5" stroke-linecap="round"/>';
        markerCol = "var(--xto-linkDown,#ff4d4d)";
      } else {
        s += offLn(0, "var(--xto-link,#00e5ff)", lw, false);
        var _allP = L.link.protocols || [];
        var _ringP = ax.tunnelMode === "concentric" ? _allP.slice().reverse() : _allP[0] ? [ _allP[0] ] : [];
        var gapX = imm ? 3 : 2, _ri = 0;
        _ringP.forEach(function(p) {
          var stl = protoStyle(p);
          if (!stl) return;
          var off = lw + gap + gapX + _ri * (lw + 2);
          var glow = stl.op >= 1 && !stl.dash;
          s += offLn(+off, stl.col, lw, glow, stl.dash, stl.op);
          s += offLn(-off, stl.col, lw, glow, stl.dash, stl.op);
          _ri++;
        });
        markerCol = "var(--xto-link,#00e5ff)";
      }
    });
    if (shape === "rect") s += '<rect x="' + (CX - HW) + '" y="' + (CY - HH) + '" width="' + HW * 2 + '" height="' + HH * 2 + '" rx="14" fill="var(--xto-bg,#0d1620)" stroke="var(--xto-ok,#39ff14)" stroke-width="2"/>'; else s += '<circle cx="' + CX + '" cy="' + CY + '" r="' + RER + '" fill="var(--xto-bg,#0d1620)" stroke="var(--xto-fg,#e6f2f5)" stroke-width="2"/>';
    if (shape === "rect" && rich) {
      var cw = CYLW, cyT = CY - CYLH, cyB = CY + CYLH, ery = cw * (fullFrame ? .275 : imm ? .3 : .34);
      var oCap = imm ? .55 : .26, oSide = imm ? .42 : .2, oBot = imm ? .5 : .18, cCol = imm ? "var(--xto-link,#00e5ff)" : "var(--xto-fg,#e6f2f5)";
      s += '<ellipse cx="' + CX + '" cy="' + cyT.toFixed(1) + '" rx="' + cw.toFixed(1) + '" ry="' + ery.toFixed(1) + '" fill="none" stroke="' + cCol + '" stroke-width="1" opacity="' + oCap + '"/>';
      s += '<line x1="' + (CX - cw).toFixed(1) + '" y1="' + cyT.toFixed(1) + '" x2="' + (CX - cw).toFixed(1) + '" y2="' + cyB.toFixed(1) + '" stroke="' + cCol + '" stroke-width="1" opacity="' + oSide + '"/>';
      s += '<line x1="' + (CX + cw).toFixed(1) + '" y1="' + cyT.toFixed(1) + '" x2="' + (CX + cw).toFixed(1) + '" y2="' + cyB.toFixed(1) + '" stroke="' + cCol + '" stroke-width="1" opacity="' + oSide + '"/>';
      if (imm) s += '<ellipse cx="' + CX + '" cy="' + CY + '" rx="' + cw.toFixed(1) + '" ry="' + ery.toFixed(1) + '" fill="none" stroke="' + cCol + '" stroke-width="1" opacity="0.16"/>';
      s += '<ellipse cx="' + CX + '" cy="' + cyB.toFixed(1) + '" rx="' + cw.toFixed(1) + '" ry="' + ery.toFixed(1) + '" fill="none" stroke="' + cCol + '" stroke-width="1" opacity="' + oBot + '"/>';
    }
    if (imm && shape === "rect" && rich) {
      links.forEach(function(L) {
        var a = L.angle, ce = cylEdge(a), be = bodyEdge(a), linkUp = L.link.up !== false, iperp = [ -Math.sin(a), Math.cos(a) ];
        function ioff(o, col, w, glow, dash, op) {
          return ln([ ce[0] + iperp[0] * o, ce[1] + iperp[1] * o ], [ be[0] + iperp[0] * o, be[1] + iperp[1] * o ], col, w, glow, dash, op);
        }
        if (!linkUp) {
          s += '<line x1="' + ce[0].toFixed(1) + '" y1="' + ce[1].toFixed(1) + '" x2="' + be[0].toFixed(1) + '" y2="' + be[1].toFixed(1) + '" stroke="var(--xto-linkDown,#ff4d4d)" stroke-width="3.5" stroke-dasharray="6 5" stroke-linecap="round"/>';
        } else {
          s += ioff(0, "var(--xto-link,#00e5ff)", 2, false);
          var _iri = 0;
          (L.link.protocols || []).slice().reverse().forEach(function(p) {
            var stl = protoStyle(p);
            if (!stl) return;
            var o = 2 + 4 + 3 + _iri * 4;
            var g = stl.op >= 1 && !stl.dash;
            s += ioff(+o, stl.col, 2, g, stl.dash, stl.op) + ioff(-o, stl.col, 2, g, stl.dash, stl.op);
            _iri++;
          });
          s += '<circle cx="' + ce[0].toFixed(1) + '" cy="' + ce[1].toFixed(1) + '" r="3.5" fill="var(--xto-link,#00e5ff)"/>';
        }
      });
    }
    links.forEach(function(L) {
      var m = bodyEdge(L.angle), mc = L.link.up !== false ? "var(--xto-link,#00e5ff)" : "var(--xto-linkDown,#ff4d4d)";
      s += '<rect x="' + (m[0] - 4).toFixed(1) + '" y="' + (m[1] - 4).toFixed(1) + '" width="8" height="8" fill="var(--xto-bg,#0d1620)" stroke="' + mc + '" stroke-width="1.5"/>';
    });
    links.forEach(function(L) {
      if (ax.panelContent !== "full") return;
      var a = L.angle, linkUp = L.link.up !== false, _co = Math.cos(a);
      if (imm) {
        var _pin = !(node.positions && Object.keys(node.positions).length);
        var base = _pin ? bodyEdge(a) : pt(a, reachFor(a));
        var _lblIn = fullFrame && lp ? -1 : 1;
        var lx = (base[0] + _co * 8 * _lblIn).toFixed(1), by = base[1];
        var anc = fullFrame && lp ? _co > .35 ? "end" : _co < -.35 ? "start" : "middle" : _co > .35 ? "start" : _co < -.35 ? "end" : "middle";
        /* nx_simple_edge_label_outside (2026-10-02): link leaves the Simple frame through the TOP / BOTTOM
           edge -> label centred on its exit marker, just outside the frame (same rule as Standard). */
        var _sbe = bodyEdge(a), _sEdge = fullFrame && shape === "rect" ? (_sbe[1] <= CY - HH + 1 ? "top" : _sbe[1] >= CY + HH - 1 ? "bottom" : "") : "";
        if (_sEdge) { lx = _sbe[0].toFixed(1); anc = "middle"; }
        (function() {  /* nx_simple_label_clamp: keep the link-end label inside the Simple frame (0..W) */
          var _txt = String(L.iface || "") + (L.peer ? " - " + L.peer : ""), _tw = _txt.length * 7.3, _lx = +lx, _m = 6;
          if (anc === "start" && _lx + _tw > W - _m) { anc = "end"; lx = (W - _m).toFixed(1); }
          else if (anc === "end" && _lx - _tw < _m) { anc = "start"; lx = _m.toFixed(1); }
          else if (anc === "middle") { if (_lx + _tw / 2 > W - _m) lx = (W - _m - _tw / 2).toFixed(1); else if (_lx - _tw / 2 < _m) lx = (_m + _tw / 2).toFixed(1); }
        })();
        var col = "var(--xto-link,#00e5ff)";
        var l2 = L.peer ? "- " + L.peer : "";
        var _nr = (L.link.protocols || []).filter(function(p) {
          return p && p.proto && p.proto !== "static";
        }).length;
        var _outer = _nr ? 10 + (_nr - 1) * 4 + 5 : 4;
        var _ly1 = by + _outer + 15, _ly2 = _ly1 + 14;
        if (!(fullFrame && lp)) {
          var _one = L.iface + (L.peer ? " - " + L.peer : "");
          var _lyR = _sEdge === "top" ? _sbe[1] - 8 : _sEdge === "bottom" ? _sbe[1] + 18 : _ly1; /* nx_simple_edge_label_outside */ /* simple_single_link_label_terminus: single-link label follows the link terminus (like the multi-link path) not a fixed bottom slot */
          s += '<text x="' + lx + '" y="' + (_lyR + (L.pk || 0) * 16 * (_sEdge === "top" ? -1 : 1)).toFixed(1) + '" fill="' + col + '" font-size="12" font-family="monospace" text-anchor="' + anc + '" paint-order="stroke" stroke="var(--xto-bg,#0d1620)" stroke-width="3" stroke-linejoin="round">' + _escapeHtml(_one) + "</text>";   /* nx-unified-label-20261107: names as text */
          return;
        }
        s += '<text x="' + lx + '" y="' + _ly1.toFixed(1) + '" fill="' + col + '" font-size="12" font-family="monospace" text-anchor="' + anc + '">' + _escapeHtml(L.iface) + "</text>";
        if (l2) s += '<text x="' + lx + '" y="' + _ly2.toFixed(1) + '" fill="' + col + '" font-size="12" font-family="monospace" text-anchor="' + anc + '">' + _escapeHtml(l2) + "</text>";
        return;
      }
      var reach = reachFor(a), lbl = L.iface + (L.peer ? " - " + L.peer : "");
      var lp = pt(a, reach + 6), anc2 = _co < -.35 ? "end" : _co > .35 ? "start" : "middle";
      s += '<text x="' + lp[0].toFixed(1) + '" y="' + (lp[1] + 4 + (L.pk || 0) * 16).toFixed(1) + '" fill="var(--xto-accent,#7fb2c2)" font-size="12" font-family="monospace" text-anchor="' + anc2 + '">' + _escapeHtml(lbl) + "</text>";
    });
    if (ax.processGlyph === "inside" || ax.processGlyph === "outside") {
      var order = [], rank = {
        bgp: 2,
        ospf: 1,
        static: 0
      }, upset = {}, ospfFwd = false;
      (node.links || []).forEach(function(lk) {
        (lk.protocols || []).forEach(function(p) {
          if (order.indexOf(p.proto) < 0) order.push(p.proto);
          if (p.up) upset[p.proto] = 1;
          if (p.proto === "ospf") {
            var _st = _xrayOspfStateWord(String(p.fsm || "").split("/")[0]);   /* nx_ospf_state_word */
            if (_st === "Full" || _st === "ExStart" || _st === "Exchange" || _st === "Loading") ospfFwd = true;
          }
        });
      });
      if (node.deepCoexistOspf && node.ospfProcRunning === false && order.indexOf("ospf") < 0) order.push("ospf");
      order.sort(function(a, b) {
        return (rank[b] || 0) - (rank[a] || 0);
      });
      if (ax.protocolOrder === "ospf-top") order.reverse();
      var topY = shape === "rect" ? CY - HH : CY - RER, leftX = shape === "rect" ? CX - HW : CX - RER;
      var gFs = imm ? 18 : 10.5, gR = imm ? 7 : 4, gLh = imm ? 24 : 14, gGap = imm ? 13 : 8, gDy = imm ? 5 : 3;
      function glyphCol(p) {
        if (p === "ospf") return !node.ospfProcRunning ? "var(--xto-down,#555)" : ospfFwd ? "var(--xto-ospf,#39ff14)" : "var(--xto-idle,#ff8c00)";
        if (p === "bgp") return node.bgpProcRunning === false ? "var(--xto-down,#555)" : upset[p] ? "var(--xto-bgp,#a855f7)" : "var(--xto-idle,#ff8c00)";
        return "var(--xto-pale,#8aa0ab)";
      }
      function glyphRow(p, lx, ly) {
        var col = glyphCol(p);
        return '<circle cx="' + lx.toFixed(1) + '" cy="' + (ly - gDy).toFixed(1) + '" r="' + gR + '" fill="' + col + '"/>' + '<text x="' + (lx + gGap).toFixed(1) + '" y="' + ly.toFixed(1) + '" fill="' + col + '" font-size="' + gFs + '" font-family="monospace">' + p.toUpperCase() + "</text>";
      }
      var gp = axes && axes.glyphPos || "inner";
      if (imm && gp !== "outer") {
        var cyTop = CY - CYLH * .5;
        order.forEach(function(p, i) {
          var lw = p.length * gFs * .6;
          s += glyphRow(p, CX - (gGap + lw) / 2, cyTop + i * gLh);
        });
      } else if (ax.processGlyph === "inside") {
        order.forEach(function(p, i) {
          s += glyphRow(p, leftX + (imm ? 14 : 9), topY + (imm ? 26 : 15) + i * gLh);
        });
      } else {
        var angs = links.map(function(L) {
          return L.angle;
        }).sort(function(a, b) {
          return a - b;
        });
        var gapMid = -Math.PI / 2, gapSize = -1;
        for (var gi = 0; gi < angs.length; gi++) {
          var a1 = angs[gi], a2 = gi + 1 < angs.length ? angs[gi + 1] : angs[0] + 2 * Math.PI, g = a2 - a1;
          if (g > gapSize) {
            gapSize = g;
            gapMid = a1 + g / 2;
          }
        }
        if (gapMid > Math.PI) gapMid -= 2 * Math.PI;
        var lr = (shape === "rect" ? Math.max(HW, HH) : RER) + (imm ? 52 : 26), anc = pt(gapMid, lr), totalH = order.length * gLh;
        order.forEach(function(p, i) {
          s += glyphRow(p, anc[0] - (imm ? 20 : 14), anc[1] - totalH / 2 + 10 + i * gLh);
        });
      }
    }
    var fwd = !(axes && axes.forwarding === false) && node.forwarding !== false;
    var selL = links.filter(function(L) {
      return L.link.selected;
    })[0] || links[0];
    var _inLtr = links.filter(function(L) {
      return L !== selL && L.link.up !== false;
    })[0];
    var _canTr = (axes && axes.pingMode || "from-r1") === "through" && !!_inLtr && !(axes && axes.realAngle);
    if (selL && fwd && node._uArrow !== false) {
      var oa = selL.angle, hs = imm ? 14 : 9, ti, from;
      if (imm) {
        from = [ CX, CY ];
        var _ceA = cylEdge(oa);
        ti = [ _ceA[0] - Math.cos(oa) * 6, _ceA[1] - Math.sin(oa) * 6 ];
      } else {
        var _e = bodyEdge(oa);
        ti = [ _e[0] - Math.cos(oa) * 9, _e[1] - Math.sin(oa) * 9 ];
        from = pt(oa, (shape === "rect" ? Math.min(HW, HH) : RER) * .2);
      }
      if (_canTr) from = imm ? cylEdge(_inLtr.angle) : bodyEdge(_inLtr.angle);
      var acol = node._uArrowCol || (ax.arrowMode === "proto" ? protoCol((linkLayers(selL.link)[0] || {}).proto) : "var(--xto-ok,#39ff14)");  /* nx_simple_rtsel_arrow_color */
      s += ln(from, ti, acol, 3.5, false);
      if (node._uDest) s += '<text class="xu-fwd-dest" x="' + ((from[0] + ti[0]) / 2).toFixed(1) + '" y="' + ((from[1] + ti[1]) / 2 - 10).toFixed(1) + '" text-anchor="middle" style="font:600 15px ui-monospace,SFMono-Regular,Menlo,monospace;fill:#4dd0e1;paint-order:stroke;stroke:rgba(0,12,18,0.85);stroke-width:3px;stroke-linejoin:round;letter-spacing:0.5px">' + String(node._uDest).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }) + '</text>';  /* nx_simple_fwd_dest */
      s += '<polygon fill="' + acol + '" points="' + ti[0].toFixed(1) + "," + ti[1].toFixed(1) + " " + (ti[0] - Math.cos(oa - .5) * hs).toFixed(1) + "," + (ti[1] - Math.sin(oa - .5) * hs).toFixed(1) + " " + (ti[0] - Math.cos(oa + .5) * hs).toFixed(1) + "," + (ti[1] - Math.sin(oa + .5) * hs).toFixed(1) + '"/>';
    }
    if (node._uCf) {   /* nx_simple_loser_arrow */
      var cfL = links.filter(function(L) { return L.link && L.link.iface === node._uCf.iface; })[0];
      if (cfL) {
        var ca = cfL.angle, chs = imm ? 14 : 9, cto, cfrom;
        if (imm) { cfrom = [ CX, CY ]; var _cce = cylEdge(ca); cto = [ _cce[0] - Math.cos(ca) * 6, _cce[1] - Math.sin(ca) * 6 ]; }
        else { var _cbe = bodyEdge(ca); cto = [ _cbe[0] - Math.cos(ca) * 9, _cbe[1] - Math.sin(ca) * 9 ]; cfrom = pt(ca, (shape === "rect" ? Math.min(HW, HH) : RER) * .2); }
        var ccol = "#8a97a6";
        s += ln(cfrom, cto, ccol, 3, false, true, .95);
        s += '<polygon class="xu-cf-head" fill="' + ccol + '" points="' + cto[0].toFixed(1) + "," + cto[1].toFixed(1) + " " + (cto[0] - Math.cos(ca - .5) * chs).toFixed(1) + "," + (cto[1] - Math.sin(ca - .5) * chs).toFixed(1) + " " + (cto[0] - Math.cos(ca + .5) * chs).toFixed(1) + "," + (cto[1] - Math.sin(ca + .5) * chs).toFixed(1) + '"/>';
        if (node._uCf.badge) {
          var cbt = node._uCf.badge, cbw = 18, cbi;
          for (cbi = 0; cbi < cbt.length; cbi++) cbw += cbt.charCodeAt(cbi) > 0x2e80 ? 12.5 : 7.3;
          var cbBot = Math.max(28, cto[1] - 30), cbTop = cbBot - 22;
          s += '<line class="xu-cf-leader" x1="' + cto[0].toFixed(1) + '" y1="' + cto[1].toFixed(1) + '" x2="' + cto[0].toFixed(1) + '" y2="' + cbBot.toFixed(1) + '" stroke="#8a97a6" stroke-width="1" opacity="0.7"/>';
          s += '<rect class="xu-cf-badge-box" x="' + (cto[0] - cbw / 2).toFixed(1) + '" y="' + cbTop.toFixed(1) + '" width="' + cbw.toFixed(1) + '" height="22" rx="5" fill="rgba(20,26,33,0.94)" stroke="rgba(138,151,166,0.6)" stroke-width="1"/>';
          s += '<text class="xu-cf-badge" x="' + cto[0].toFixed(1) + '" y="' + (cbTop + 15.5).toFixed(1) + '" text-anchor="middle" style="font:700 12px ui-monospace,SFMono-Regular,Menlo,monospace;fill:#c3ccd6">' + cbt.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }) + '</text>';
        }
      }
    }
    var spd = axes && +axes.animSpeed || 1;
    if (axes && axes.animMode === "on") {
      var _pm = axes && axes.pingMode || "from-r1";
      var _pDur = 4 / spd;
      var _reach = !(axes && axes.reachable === false);
      function _pOrb(a0, a1, delay) {
        var dx = (a1[0] - a0[0]).toFixed(1), dy = (a1[1] - a0[1]).toFixed(1), bg = delay ? ' begin="' + delay.toFixed(2) + 's"' : "";
        return '<circle cx="' + a0[0].toFixed(1) + '" cy="' + a0[1].toFixed(1) + '" r="' + (rich ? 4 : 3) + '" fill="var(--xto-link,#00e5ff)" opacity="0" style="filter:drop-shadow(0 0 5px var(--xto-link,#00e5ff))">' + '<animateMotion dur="' + _pDur.toFixed(2) + 's"' + bg + ' repeatCount="indefinite" calcMode="linear" keyTimes="0;0.48;1" keyPoints="0;1;1" path="M 0 0 L ' + dx + " " + dy + '"/>' + '<animate attributeName="opacity" dur="' + _pDur.toFixed(2) + 's"' + bg + ' repeatCount="indefinite" keyTimes="0;0.04;0.45;0.48;1" values="0;1;0.85;0;0"/></circle>';
      }
      function _pOrb3(a0, amid, a1, delay) {
        var d1x = (amid[0] - a0[0]).toFixed(1), d1y = (amid[1] - a0[1]).toFixed(1), d2x = (a1[0] - a0[0]).toFixed(1), d2y = (a1[1] - a0[1]).toFixed(1), bg = delay ? ' begin="' + delay.toFixed(2) + 's"' : "";
        return '<circle cx="' + a0[0].toFixed(1) + '" cy="' + a0[1].toFixed(1) + '" r="' + (rich ? 4 : 3) + '" fill="var(--xto-link,#00e5ff)" opacity="0" style="filter:drop-shadow(0 0 5px var(--xto-link,#00e5ff))">' + '<animateMotion dur="' + _pDur.toFixed(2) + 's"' + bg + ' repeatCount="indefinite" calcMode="linear" keyTimes="0;0.24;0.48;1" keyPoints="0;0.5;1;1" path="M 0 0 L ' + d1x + " " + d1y + " L " + d2x + " " + d2y + '"/>' + '<animate attributeName="opacity" dur="' + _pDur.toFixed(2) + 's"' + bg + ' repeatCount="indefinite" keyTimes="0;0.04;0.45;0.48;1" values="0;1;0.85;0;0"/></circle>';
      }
      var _egL = selL, _inL = links.filter(function(L) {
        return L !== _egL && L.link.up !== false;
      })[0];
      var _canTransit = _pm === "through" && !!_inL && !(axes && axes.realAngle);
      if (fwd && selL && _reach) {
        if (_canTransit) {
          var _ia = _inL.angle, _ea = _egL.angle, _iEnd = pt(_ia, reachFor(_ia) - 6), _eEnd = pt(_ea, reachFor(_ea) - 6), _ctr = [ CX, CY ];
          s += _pOrb3(_iEnd, _ctr, _eEnd, 0);
          s += _pOrb3(_eEnd, _ctr, _iEnd, _pDur * .5);
        } else {
          var pa = _egL.angle, pp0 = pt(pa, (shape === "rect" ? Math.min(HW, HH) : RER) * .2), pp1 = pt(pa, reachFor(pa) - 6);
          s += _pOrb(pp0, pp1, 0);
          s += _pOrb(pp1, pp0, _pDur * .5);
        }
      } else if (!fwd && _canTransit) {
        var _fia = _inL.angle, _fiEnd = pt(_fia, reachFor(_fia) - 6), _fdx = (CX - _fiEnd[0]).toFixed(1), _fdy = (CY - _fiEnd[1]).toFixed(1);
        s += '<circle cx="' + _fiEnd[0].toFixed(1) + '" cy="' + _fiEnd[1].toFixed(1) + '" r="' + (rich ? 4 : 3) + '" fill="var(--xto-link,#00e5ff)" opacity="0" style="filter:drop-shadow(0 0 5px var(--xto-link,#00e5ff))"><animateMotion dur="' + _pDur.toFixed(2) + 's" repeatCount="indefinite" calcMode="linear" keyTimes="0;0.4;1" keyPoints="0;1;1" path="M 0 0 L ' + _fdx + " " + _fdy + '"/><animate attributeName="opacity" dur="' + _pDur.toFixed(2) + 's" repeatCount="indefinite" keyTimes="0;0.05;0.32;0.4;1" values="0;1;0.9;0;0"/></circle>';
      }
      links.forEach(function(L) {
        if (L.link.up === false) return;
        var oh = L.link.ospfHello, hSend, hRecv;
        if (oh) {
          hSend = !!oh.send;
          hRecv = !!oh.recv;
        } else {
          var _on = (L.link.protocols || []).some(function(p) {
            return p.proto === "ospf" && p.up;
          });
          hSend = _on;
          hRecv = _on;
        }
        if (!hSend && !hRecv) return;
        var ha = L.angle, perp = [ -Math.sin(ha), Math.cos(ha) ], off = imm ? 3.5 : rich ? 3 : 2.5, hc = "var(--xto-idle,#ff8c00)";
        var hb = imm ? cylEdge(ha) : bodyEdge(ha), he = pt(ha, reachFor(ha) - 6);
        function o2(p, d) {
          return [ p[0] + perp[0] * d, p[1] + perp[1] * d ];
        }
        var sb = o2(hb, off), se = o2(he, off), rb = o2(he, -off), rE = o2(hb, -off);
        var travel = 1.8 / spd;
        function hOrb(cxy, dxy, intervalSec) {
          var interval = intervalSec ? intervalSec / spd : travel;
          var hasInt = !!intervalSec && interval > travel * 1.05;
          var tf = hasInt ? Math.min(.9, travel / interval) : 1, tf2 = Math.min(.98, tf + .03);
          var head = '<circle class="xu-hello" cx="' + cxy[0].toFixed(1) + '" cy="' + cxy[1].toFixed(1) + '" r="2.6" fill="' + hc + '" opacity="0.9">';  /* nx_simple_hello_visible */
          var mot = '<animateMotion dur="' + interval.toFixed(2) + 's" repeatCount="indefinite"' + (hasInt ? ' calcMode="linear" keyPoints="0;1;1" keyTimes="0;' + tf.toFixed(3) + ';1"' : "") + ' path="M 0 0 L ' + dxy[0].toFixed(1) + " " + dxy[1].toFixed(1) + '"/>';
          var op = hasInt ? '<animate attributeName="opacity" dur="' + interval.toFixed(2) + 's" repeatCount="indefinite" keyTimes="0;' + tf.toFixed(3) + ";" + tf2.toFixed(3) + ';1" values="0.9;0.9;0;0"/>' : "";
          return head + mot + op + "</circle>";
        }
        if (hSend) s += hOrb(sb, [ se[0] - sb[0], se[1] - sb[1] ], axes && +axes.helloSendSec || 0);
        if (hRecv) s += hOrb(rb, [ rE[0] - rb[0], rE[1] - rb[1] ], axes && +axes.helloRecvSec || 0);
      });
    }
    var _tnX = shape === "rect" ? fullFrame ? 60 : CX - HW + 20 : CX, _tnY = shape === "rect" ? fullFrame ? 50 : CY - HH + 28 : CY + RER - 6, _tnA = shape === "rect" ? "start" : "middle";
    var _tnFs = fullFrame ? 22 : imm ? 20 : 9;
    var _tnFam = fullFrame ? "sans-serif" : "monospace", _tnLs = fullFrame ? ' letter-spacing="3"' : "";
    s += '<text x="' + _tnX.toFixed(1) + '" y="' + _tnY.toFixed(1) + '" fill="var(--xto-ok,#39ff14)" font-size="' + _tnFs + '" font-weight="700" font-family="' + _tnFam + '"' + _tnLs + ' text-anchor="' + _tnA + '">' + _escapeHtml(node.target) + "</text>";
    s += "</svg>";
    return s;
  }
  function fromLegacyState(state) {
    var ifs = state.interfaces || {}, links = [];
    var rr = state.route_resolution, oif = rr && rr.out_iface;
    if (!oif && rr && rr.matched_prefix) {
      var row = (state.routing_table || []).filter(function(r) {
        return r.prefix === rr.matched_prefix;
      })[0];
      oif = row && row.out_iface;
    }
    Object.keys(ifs).forEach(function(ifn) {
      if (ifn === "lo") return;
      var peer = "";
      Object.keys(state).forEach(function(k) {
        var m = /^(.+)_iface$/.exec(k);
        if (m && state[k] === ifn) peer = m[1];
      });
      var link = (state.peer_links || []).filter(function(l) {
        return l.iface === ifn;
      })[0];
      if (link) peer = link.peer;
      var proto = peer && state[peer + "_proto"] || state.protocol || "ospf";
      var linkUp = !(ifs[ifn] && ifs[ifn].up === false);
      var up = linkUp && !!(peer && state[peer + "_has_full"]);
      links.push({
        iface: ifn,
        peer: peer,
        up: linkUp,
        selected: !!oif && ifn === oif,
        protocols: [ {
          proto: proto === "bgp" ? "bgp" : "ospf",
          up: up
        } ]
      });
    });
    var fw = links.some(function(l) {
      return l.selected && l.up;
    });
    return {
      target: state.target_node,
      links: links,
      positions: state._positions || {},
      forwarding: fw
    };
  }
  function render(container, node, axes) {
    if (container) container.innerHTML = xrayRenderUnified(node, axes);
  }
  root.XrayUnified = {
    render: render,
    renderSvg: xrayRenderUnified,
    geometry: xrayRadialGeometry,
    fromLegacyState: fromLegacyState,
    PRESETS: PRESETS
  };
})(typeof window !== "undefined" ? window : this);

function xrayDeepMode() {
  try {
    if (typeof localStorage === "undefined") return "simple";
    return localStorage.getItem("routecrush_deepdive_mode") === "simple" ? "simple" : "normal";
  } catch (e) {
    return "normal";   /* nx_storage_blocked: storage blocked (a sandboxed iframe) = no choice stored = the default, Standard */
  }
}

function _xrayDeepCapable(config) {
  return !!(config && (config.xray && config.xray.deep_engine === "unified" || config.deep_engine === "unified"));
}

function _xrayUnifiedActive(config) {
  return (!!(config && config.positions && Object.keys(config.positions).length) || _xrayDeepCapable(config)) && xrayDeepMode() === "simple";
}

function _xrayCanonicalPositions(targetId, peerIds) {
  var pos = {};
  pos[targetId] = {
    x: 250,
    y: 70
  };
  var n = peerIds.length;
  peerIds.forEach(function(pid, i) {
    var frac = n <= 1 ? .5 : i / (n - 1);
    pos[pid] = {
      x: 40 + frac * 420,
      y: 270
    };
  });
  return pos;
}

function _xrayUnifiedPositionsFor(config, targetId, peerIds) {
  /* nx_deep_n_u1_order: OSS + 3 or more distinct peers -> positions on the Standard tunnel angles (drawn overview + the
     order-keeping spread), so Simple and Standard show the overview's clockwise order. 2 peers or fewer: as before */
  try {
    var _uq = (peerIds || []).filter(function(p, i, A) { return A.indexOf(p) === i; });
    if (typeof window !== "undefined" && window.xrayCore && _uq.length >= 3 && typeof _xrayDeTunnels === "function") {
      var _tn = _xrayDeTunnels(window._lastXrayState, config), _po = {}, _ok = (_tn.nPeers || 0) >= 3;
      _po[targetId] = { x: 0, y: 0 };
      _uq.forEach(function(p) { var t = _tn.filter(function(x) { return x.peer === p && !x.same && x.deg != null; })[0]; if (!t) { _ok = false; return; } _po[p] = { x: Math.cos(t.deg * Math.PI / 180) * 100, y: Math.sin(t.deg * Math.PI / 180) * 100 }; });
      if (_ok) return _po;
    }
  } catch (_eUo) {}
  var cp = config && config.positions;
  if (cp && cp[targetId] && peerIds.length && peerIds.every(function(pid) {
    return cp[pid];
  })) {
    var out = {};
    out[targetId] = cp[targetId];
    peerIds.forEach(function(pid) {
      out[pid] = cp[pid];
    });
    return out;
  }
  return _xrayCanonicalPositions(targetId, peerIds);
}

function _xrayNetsForTarget(config, targetId) {
  var nets = config && (config.networks || config.topology && config.topology.networks) || [];
  return nets.filter(function(net) {
    return (net.members || []).some(function(m) {
      return (m.node || m.name) === targetId;
    });
  });
}

function _xrayNetForIface(config, targetId, s, iface) {
  var nets = _xrayNetsForTarget(config, targetId);
  if (!nets.length) return null;
  var ipr = s.interfaces && s.interfaces[iface] && s.interfaces[iface].ip || "";
  var oct = ipr ? parseInt(String(ipr).split("/")[0].split(".").pop(), 10) : NaN;
  if (!isNaN(oct)) {
    for (var i = 0; i < nets.length; i++) {
      var tm = (nets[i].members || []).filter(function(m) {
        return (m.node || m.name) === targetId;
      })[0];
      if (tm && tm.host_id != null && +tm.host_id === oct) return nets[i];
    }
  }
  return nets.length === 1 ? nets[0] : null;
}

function _xrayPeerOfNet(net, targetId) {
  var m = (net && net.members || []).filter(function(x) {
    return (x.node || x.name) !== targetId;
  })[0];
  return m ? m.node || m.name : "";
}

/* nx_ospf_state_word (2026-11-02): an OSPF neighbor state in any case / spelling (IOS EXSTART, Exstart, 2WAY, full) -> the FRR word the colours use */
function _xrayOspfStateWord(st) {
  st = String(st || "");
  var w = { full: "Full", loading: "Loading", exchange: "Exchange", exstart: "ExStart", "2way": "2-Way", init: "Init", attempt: "Attempt", down: "Down" }[st.toLowerCase().replace(/-/g, "")];
  return w || st;
}

function _xrayOspfBucket(fsm) {
  var st = _xrayOspfStateWord(String(fsm || "").split("/")[0]);   /* nx_ospf_state_word */
  if (st === "Full") return "full";
  if (st === "ExStart" || st === "Exchange" || st === "Loading") return "exchange";
  if (st === "2-Way") return "2way";
  if (st === "Init" || st === "Attempt") return "init";
  return "none";
}

function _xrayOspfFsmForIface(s, iface, ifKeys) {
  var ns = String(s && (typeof _xrayOspfSpecific === "function" && _xrayOspfSpecific(s) ? _xrayOspfNbrState(s) : s.neighbor_state) || "");  /* nx_ospf_specific_fields: OSPF FSM, not the BGP-primary neighbor_state */
  if (!ns || ns === "None" || ns === "none") return "";
  if (s && s.ospf_configured === false) return "";
  var hellos = s.iface_hellos || null;
  if (hellos && Object.keys(hellos).length) return iface in hellos ? ns : "";
  return ifKeys && ifKeys.length === 1 ? ns : "";
}

function _xrayBgpUpForNet(s, netName) {
  if (!netName || !s || !s.bgp_links || !(netName in s.bgp_links)) return undefined;
  return !!s.bgp_links[netName];
}

function _xrayOspfFsmForNet(config, targetId, s, netName) {
  var nets = _xrayNetsForTarget(config, targetId), net = null;
  for (var i = 0; i < nets.length; i++) {
    if (nets[i].name === netName) {
      net = nets[i];
      break;
    }
  }
  if (!net) return "";
  var tm = (net.members || []).filter(function(m) {
    return (m.node || m.name) === targetId;
  })[0];
  if (!tm || tm.host_id == null) return "";
  var ifs = s && s.interfaces || {}, iface = "";
  for (var k in ifs) {
    if (k === "lo" || !ifs.hasOwnProperty(k)) continue;
    var ip = ifs[k] && ifs[k].ip;
    if (!ip) continue;
    if (parseInt(String(ip).split("/")[0].split(".").pop(), 10) === +tm.host_id) {
      iface = k;
      break;
    }
  }
  if (!iface) return "";
  return _xrayOspfFsmForIface(s, iface, Object.keys(ifs).filter(function(x) {
    return x !== "lo";
  }));
}

function _xrayProtocolsForIface(config, targetId, s, iface, ifKeys) {
  var net = _xrayNetForIface(config, targetId, s, iface);
  if (!net) return null;
  var protos = [];
  var bup = _xrayBgpUpForNet(s, net.name);
  /* nx_ospf_specific_fields (single-link BGP): clab-collect has no bgp_links -> bup stayed undefined and the
     Simple single-peer link never drew BGP (q15 r1 Established = no purple). When the collector is BGP-primary
     (s.protocol === "bgp") the per-peer <peer>_has_full / _neighbor_state ARE the BGP session -> use them. */
  if (bup === undefined && s && s.protocol === "bgp" && s.bgp_configured !== false) {
    var _bpeer = _xrayPeerOfNet(net, targetId);
    if (_bpeer && (s[_bpeer + "_has_full"] !== undefined || s[_bpeer + "_neighbor_state"] !== undefined || s[_bpeer + "_established"] !== undefined))
      bup = !!(s[_bpeer + "_established"] || s[_bpeer + "_has_full"] || s[_bpeer + "_neighbor_state"] === "Established" || s[_bpeer + "_neighbor_state"] === "Full");
  }
  var ofsm = _xrayOspfFsmForIface(s, iface, ifKeys);
  var _coex = !!(config && config.xray && config.xray.deep_coexist_ospf);
  if (bup !== undefined && !(_coex && bup === false && ofsm && !(s && s.bgp_configured === true))) protos.push({  /* nx_simple_single_bgp_idle: configured-but-down BGP stays (dashed), like Standard */
    proto: "bgp",
    up: bup
  });
  if (ofsm) protos.push({
    proto: "ospf",
    up: ofsm.split("/")[0] === "Full",
    fsm: ofsm
  });
  return {
    net: net,
    peer: _xrayPeerOfNet(net, targetId),
    protocols: protos
  };
}

function _xrayUnifiedNodeFromLive(config, s) {
  s = s || {};
  var xray = config && config.xray || {};
  /* nx_simple_no_proto_static (2026-10-08): OSS live node with neither OSPF nor BGP configured (page removed xray.protocol)
     -> no protocol, like Standard. Do not default to "ospf" (that drew a grey "OSPF" process glyph on static-only labs). */
  var _noProtoU = typeof window !== "undefined" && !!window.xrayCore && !xray.protocol && s && s.ospf_configured === false && s.bgp_configured === false;
  var protoRaw = _noProtoU ? "" : (xray.protocol || "ospf");
  var proto = protoRaw === "bgp" ? "bgp" : "ospf";
  var nodes = config && config.nodes || [];
  var targetId = (window._xrayTargetNode ? String(window._xrayTargetNode).replace("topo-node-", "") : "") || (nodes.find(function(n) {
    return n.target;
  }) || {}).id || "r1";
  var ifs = s.interfaces || {};
  var rr = s.route_resolution || {};
  var ifKeys = Object.keys(ifs).filter(function(k) {
    return !/^lo(opback)?\d*$/i.test(k) && !/^system\d/.test(k);   /* nx_simple_no_loopback_link (v1.9.3): a loopback (lo / Loopback0) is no link to a peer */
  });
  var _realIfKeys = ifKeys.filter(function(k) {
    var _ip = ifs[k] && ifs[k].ip;
    return !(_ip && /^172\.20\.20\./.test(String(_ip)));
  });
  if (_realIfKeys.length) ifKeys = _realIfKeys;
  var outIf = s.wan_iface || rr.out_iface || "";
  if (outIf && ifKeys.indexOf(outIf) < 0) outIf = ifKeys[0] || outIf;
  function ifUp(n) {
    return !ifs[n] || ifs[n].up !== false;
  }
  var adjUp = proto === "bgp" ? !!(s.is_established || s.bgp_state === "Established") : _xrayOspfFull(s);  /* nx_ospf_full_helper: holo adjUp OSPF branch (was has_full/neighbor_state=BGP-primary under bgp collect) */
  var peerId = (nodes.filter(function(n) {
    return n.id !== targetId;
  })[0] || {}).id || "";
  var hasProto = protoRaw === "ospf" || protoRaw === "bgp";
  var bgpProcRunning = s.bgp_configured !== false;
  var isOspf = protoRaw === "ospf";
  var ospfFull = _xrayOspfFull(s);  /* nx_ospf_full_helper */
  /* nx_ospf_specific_fields: Hello OUT follows LIVE OSPF (BGP-config q15 r1 running OSPF showed recv only) */
  var _drvS = (typeof window !== "undefined" && typeof window.__xrayDeriveProto === "function") ? window.__xrayDeriveProto(s) : { ospf: false };
  var _ospfOnS = isOspf || !!_drvS.ospf;
  var helloSend = _ospfOnS && !!(ospfFull || s.ospf_active_on_interface);
  var helloRecv = (s.peer_sending_hellos && Object.keys(s.peer_sending_hellos).length) ? !!s.peer_sending_hello : isOspf;  /* nx_hello_recv_all */
  var peers = nodes.filter(function(n) {
    return n.id !== targetId;
  });
  var isMulti = peers.length >= 2 && peers.some(function(p) {
    return s[p.id + "_iface"];
  });
  var ospfProcRunning = !!(s.ospf_active_on_interface || s.ospf_configured || ospfFull || peers.some(function(p) {
    return s[p.id + "_has_full"] || s[p.id + "_neighbor_state"] === "Full";
  }));
  if (isMulti) {
    var bpv = s.best_path_via || "";
    var _ifHellos = s.iface_hellos || {};
    var _psh = s.peer_sending_hellos || {};
    /* nx_simple_coexist_state_driven (2026-10-01): OSPF on a link follows LIVE state like Standard
       (__xrayDeriveProto), not only config xray.protocol (q15 = "bgp" + OSPF Full showed BGP only). */
    var _drvU = (typeof window !== "undefined" && typeof window.__xrayDeriveProto === "function") ? window.__xrayDeriveProto(s) : { ospf: false, bgp: false };
    var _ospfOnU = isOspf || !!_drvU.ospf;
    var mlinks = peers.map(function(p) {
      var pid = p.id, iface = s[pid + "_iface"] || "";
      var _mtU = null; try { _mtU = _xrayDeMainTruth(s, config, pid); } catch (_eTu) {}   /* nx_de_main_truth */
      if (_mtU && _mtU.fixed) iface = _mtU.iface;
      var _mtUx = !!(_mtU && _mtU.noSess);   /* no session at all on this link */
      var est = protoRaw === "bgp" ? !!(s[pid + "_established"] || s[pid + "_has_full"] || s[pid + "_neighbor_state"] === "Established" || s[pid + "_neighbor_state"] === "Full") : !!(s[pid + "_has_full"] || s[pid + "_neighbor_state"] === "Full");
      var _egIf = rr && rr.out_iface || outIf;
      var isBest = bpv === pid || !!_egIf && !!iface && _egIf === iface;
      var ph = null, _linkOspf = false;
      var _oFullU = !!(s[pid + "_ospf_full"] || s[pid + "_ospf_state"] === "Full");
      var _oFsmU = s[pid + "_ospf_state"] && s[pid + "_ospf_state"] !== "None" ? s[pid + "_ospf_state"] : (s[pid + "_ospf_full"] ? "Full" : "");
      if (_ospfOnU) {
        /* under a BGP-config question est/_neighbor_state are BGP-oriented -> use the per-peer OSPF FSM */
        var _oEstU = isOspf ? est : _oFullU;
        var _selfHello = !!(iface && Object.prototype.hasOwnProperty.call(_ifHellos, iface));
        var _nbrActive = isOspf ? !!(s[pid + "_neighbor_state"] && s[pid + "_neighbor_state"] !== "None") : !!_oFsmU;
        var _peerKnown = Object.prototype.hasOwnProperty.call(_psh, pid);
        var _peerHello = _peerKnown ? !!_psh[pid] : _selfHello || _oEstU || _nbrActive;
        _linkOspf = _selfHello || _oEstU || _nbrActive || _peerKnown && _peerHello;
        if (_linkOspf) ph = {
          send: !!(_selfHello || _oEstU),
          recv: !!_peerHello
        };
      } else if (iface && _psh[pid] && ifUp(iface)) {
        ph = { send: false, recv: true };  /* nx_hello_recv_all: peer sends on this link; we don't run OSPF */
      }
      return {
        iface: iface || pid,
        peer: pid,
        protocols: (function() {  /* nx_simple_coexist_state_driven: [bgp, ospf] like _xrayProtocolsForIface */
          var _pl = [];
          if (hasProto && proto === "bgp" && !(_mtU && (_mtU.noSess || _mtU.off))) _pl.push({ proto: "bgp", up: est, fsm: "" });   /* nx_de_main_truth */
          if (!_mtUx && _linkOspf && (hasProto || _drvU.ospf)) _pl.push({ proto: "ospf", up: _oFullU, fsm: _oFsmU });
          return _pl;
        })(),
        ospfHello: _mtUx ? null : ph,
        selected: isBest,
        up: iface ? ifUp(iface) : true
      };
    });
    /* nx_de_parallel (Simple): a peer with 2+ links gets one link per interface (was one per peer = the 2nd link vanished).
       The link the per-peer state describes (<peer>_iface) keeps the values above; the others take the per-link row
       (state.peer_links) or, without a row, no session (same rule as the Standard extras). Only peers with a parallel link change. */
    if (typeof _xrayDeTunnels === "function") {
      try {
        var _ptu = _xrayDeTunnels(s, config), _pc = {};
        _ptu.forEach(function(t) { if (t.iface) _pc[t.peer] = (_pc[t.peer] || 0) + 1; });
        if (Object.keys(_pc).some(function(k) { return _pc[k] >= 2; })) {
          var _egIfP = rr && rr.out_iface || outIf, _nl = [];
          mlinks.forEach(function(m) {
            if (!(_pc[m.peer] >= 2)) { _nl.push(m); return; }
            _ptu.forEach(function(t) {
              if (t.peer !== m.peer || !t.iface) return;
              if (t.iface === m.iface) { _nl.push(m); return; }
              var row = null;
              (s.peer_links || []).some(function(r) { if (r && r.iface === t.iface) { row = r; return true; } return false; });
              var pls = [];
              if (row) {
                if (hasProto && proto === "bgp") pls.push({ proto: "bgp", up: !!row.full, fsm: "" });
                if (row.ospf_state && row.ospf_state !== "None" && row.ospf_state !== "Down" && (hasProto || _drvU.ospf)) pls.push({ proto: "ospf", up: !!row.ospf_full, fsm: row.ospf_full ? "Full" : row.ospf_state });
              }
              _nl.push({ iface: t.iface, peer: t.peer, protocols: pls, ospfHello: null, selected: !!_egIfP && _egIfP === t.iface, up: ifUp(t.iface) });
            });
          });
          mlinks = _nl;
        }
      } catch (_ePl) {}
    }
    return {
      target: targetId,
      positions: _xrayUnifiedPositionsFor(config, targetId, peers.map(function(p) {
        return p.id;
      })),
      links: mlinks,
      ospfProcRunning: ospfProcRunning,
      bgpProcRunning: bgpProcRunning,
      deepCoexistOspf: !!xray.deep_coexist_ospf || !!(_drvU.ospf && proto === "bgp")  /* nx_simple_coexist_state_driven */
    };
  }
  var links = ifKeys.map(function(ifn) {
    var isOut = ifn === outIf || ifKeys.length === 1;
    var pl = _xrayProtocolsForIface(config, targetId, s, ifn, ifKeys);
    if (pl && pl.protocols.length) {
      return {
        iface: ifn,
        peer: pl.peer || (isOut ? peerId || s.peer_node || "" : ""),
        protocols: pl.protocols,
        ospfHello: (isOspf && isOut || _ospfOnS && pl.protocols.some(function(x) {
          return x.proto === "ospf";
        })) ? {  /* nx_ospf_specific_fields */
          send: helloSend,
          recv: helloRecv
        } : (!isOspf && isOut && s.peer_sending_hello && ifUp(ifn) ? { send: false, recv: true } : null),  /* nx_hello_recv_all */
        selected: isOut,
        up: ifUp(ifn)
      };
    }
    return {
      iface: ifn,
      peer: pl && pl.peer || (isOut ? peerId || s.peer_node || "" : ""),
      protocols: hasProto && isOut ? [ {
        proto: proto,
        up: adjUp,
        fsm: proto === "ospf" ? (s.ospf_neighbor_state && s.ospf_neighbor_state !== "None" ? s.ospf_neighbor_state : (_xrayOspfFull(s) ? "Full" : "")) : ""  /* nx_ospf_fsm: real OSPF FSM (ospf_neighbor_state) not BGP-primary neighbor_state */
      } ] : [],
      ospfHello: isOut && isOspf ? {
        send: helloSend,
        recv: helloRecv
      } : (isOut && !isOspf && s.peer_sending_hello && ifUp(ifn) ? { send: false, recv: true } : null),  /* nx_hello_recv_all */
      selected: isOut,
      up: ifUp(ifn)
    };
  });
  if (!links.length) {
    links = [ {
      iface: outIf || "link",
      peer: peerId,
      protocols: hasProto ? [ {
        proto: proto,
        up: false,
        fsm: ""
      } ] : [],
      selected: true,
      up: true
    } ];
  }
  if (links.length > 1 && (s.lan_iface || s.wan_iface)) {
    links.sort(function(a, b) {
      function rank(l) {
        return l.iface === s.wan_iface ? 1 : l.iface === s.lan_iface ? -1 : 0;
      }
      return rank(a) - rank(b);
    });
  }
  var _slPeers = links.map(function(l) {
    return l.peer;
  }).filter(function(p) {
    return p && p !== targetId;
  });
  var _slCp = config && config.positions;
  var _slPos = {};
  if (_slCp && _slCp[targetId] && _slPeers.length && _slPeers.every(function(pid) {
    return _slCp[pid];
  })) {
    _slPos = _xrayUnifiedPositionsFor(config, targetId, _slPeers);
  }
  return {
    target: targetId,
    positions: _slPos,
    links: links,
    ospfProcRunning: ospfProcRunning,
    bgpProcRunning: bgpProcRunning,
    deepCoexistOspf: !!xray.deep_coexist_ospf
  };
}

var _XU_GEOM = [ "de-box-svg", "de-cyl-svg", "de-beam", "de-tunnel", "de-energy", "de-label", "de-packet", "de-ping-orb", "de-hello-orb", "de-r1-label", "de-lsa-container", "de-if-marker" ];

function _xrayUnifiedHideLegacy(deEng) {
  if (deEng && deEng.children) {
    var kids = deEng.children;
    for (var i = 0; i < kids.length; i++) {
      var el = kids[i];
      if (!el || !el.classList || !el.style || !el.style.setProperty) continue;
      for (var g = 0; g < _XU_GEOM.length; g++) {
        if (el.classList.contains(_XU_GEOM[g])) {
          el.style.setProperty("display", "none", "important");
          break;
        }
      }
    }
  }
  try {
    var out = document.querySelectorAll(".xray-hello-container, .xray-fib-entry");
    for (var j = 0; j < out.length; j++) {
      if (out[j].style && out[j].style.setProperty) out[j].style.setProperty("display", "none", "important");
    }
  } catch (_e) {}
}

function _xrayRenderUnifiedLive(s) {
  var cfg = window._scenarioConfig || {};
  var deEng = document.getElementById("xray-deep-engine");
  if (!_xrayUnifiedActive(cfg)) {
    if (deEng) deEng.classList.remove("xray-unified-mode");
    if (deEng && typeof _xrayUnifiedUnhideLegacy === "function") _xrayUnifiedUnhideLegacy(deEng);
    var _h0 = document.getElementById("xray-deep-unified");
    if (_h0 && _h0.firstChild) _h0.innerHTML = "";
    return;
  }
  if (deEng) deEng.classList.add("xray-unified-mode");
  if (deEng && typeof _XRAY_DE !== "undefined" && _XRAY_DE.deEngineH) deEng.style.minHeight = _XRAY_DE.deEngineH;
  if (!window.XrayUnified || typeof window.XrayUnified.renderSvg !== "function") return;
  _xrayUnifiedHideLegacy(deEng);
  var host = document.getElementById("xray-deep-unified");
  if (!host) {
    if (!deEng) return;
    host = document.createElement("div");
    host.id = "xray-deep-unified";
    deEng.appendChild(host);
  }
  /* simple_first_render_re_left: on the first Simple render #de-re-panel's inline left is unset (it lands
     indented until a mode toggle runs applyXrayState -> rep.style.left). Set it here every unified
     render to match _XRAY_DE.rePanelLeft (same value the toggle path applies). Direct set, no loop. */
  try { var _reU = document.getElementById('de-re-panel'); if (_reU && typeof _XRAY_DE !== 'undefined' && _XRAY_DE.rePanelLeft != null) _reU.style.left = _XRAY_DE.rePanelLeft + 'px'; } catch (e) {}
  var rawSt = s || window._lastXrayState || {};
  var st = rawSt && rawSt.xray_state && typeof rawSt.xray_state === "object" ? rawSt.xray_state : rawSt;
  var node = _xrayUnifiedNodeFromLive(cfg, st);
  // Topology-preview (clab-paste: OSS facade present, no live routing_table) → the forwarding is
  // synthetic, so hide the Simple radial FORWARD arrow (parity with the Standard arrow suppressed via
  // body.xray-topo-preview). Live (routing_table) and RCL (no facade) keep the arrow = zero regression.
  if ((typeof window !== "undefined" && !!window.xrayCore) && !(st && st.routing_table && st.routing_table.length) && _xrayOssIsPreviewPage()) node._uArrow = false;
  // Simple (radial) RT-row-click parity: when the user clicked a prefix row, snap the FORWARD arrow
  // out that route's iface (mirrors Standard's cylinder arrow). _xrayUnifiedSel.iface = real iface
  // to point at, null = lo/mgmt row (hide the arrow like Standard). A stale iface that no longer
  // maps to a drawn link falls back to the default (route_resolution) selection — no arrow loss.
  // The override mutates node.selected/_uArrow, which are part of the sig below, so re-render fires.
  var _uSel = window._xrayUnifiedSel;
  /* nx_simple_sel_from_std (2026-10-08, q2): OSS live -> the Simple selection comes from the SAME source as Standard
     (window._xrayRtSel: row click or the problem focus auto-click), so Standard -> Simple keeps the arrow; a selection that
     left the table (_xrayRtSel = null) clears it too. RCL (no facade) keeps _xrayUnifiedSel. */
  if (typeof window !== "undefined" && window.xrayCore && st && st.routing_table && st.routing_table.length) {
    var _rsU = window._xrayRtSel;
    /* nx_simple_sel_follow_table (2026-10-08 q6): the out-iface comes from THIS state's table (selected row of the picked prefix,
       else its first row), like Standard's _rtSelIf - so the arrow follows a route that moved (e.g. q6 r2: eth1 -> eth2).
       No row for the prefix = no selection (keeps nx_simple_sel_in_table). */
    var _rowsU = _rsU ? st.routing_table.filter(function (r) { return r && r.prefix === _rsU.prefix; }) : [];
    var _rowU = _rowsU.filter(function (r) { return r.selected; })[0] || _rowsU[0];
    var _ifU = _rowU && _rowU.out_iface;
    _uSel = (_ifU && _ifU !== "lo" && !/^lo/i.test(_ifU)) ? { iface: _ifU } : undefined;
  }
  /* nx_simple_coexist_state_driven: OSS live (routing_table) shows the FORWARD arrow only after an RT row
     click, like Standard (body.xray-rt-noarrow: "Initial state = no row selected = no arrow"). RCL (no facade) unchanged. */
  if ((typeof window !== "undefined" && !!window.xrayCore) && st && st.routing_table && st.routing_table.length && !(_uSel && _uSel.iface)) node._uArrow = false;
  try { var _uac = (typeof _xrayRtSelArrowCol === "function") ? _xrayRtSelArrowCol() : null; if (_uac) node._uArrowCol = _uac; } catch (_e) {}  /* nx_simple_rtsel_arrow_color */
  if (_uSel && node.links && node.links.length) {
    if (_uSel.iface) {
      var _uHit = node.links.some(function(L) { return L.iface === _uSel.iface; });
      if (_uHit) node.links.forEach(function(L) { L.selected = L.iface === _uSel.iface; });
    } else {
      node._uArrow = false;
    }
  }
  /* nx_simple_fwd_dest (2026-10-08, q2): the destination prefix written inside the cylinder in Standard
     (.de-fwd-dest = selected RT row, else route_resolution on pages without a live routing table; /32 shown bare).
     OSS only (window.xrayCore) -> RCL node unchanged. Hidden in the BGP Loser-Path mode like Standard. */
  if (typeof window !== "undefined" && window.xrayCore && node._uArrow !== false && !window._xrayArrowClickDriven) {
    var _udRr = st.route_resolution || {}, _udLive = Array.isArray(st.routing_table);
    var _udVal = (window._xrayRtSel && window._xrayRtSel.prefix) || (_udLive ? "" : (_udRr.matched_prefix || _udRr.target)) || "";
    if (_udVal) node._uDest = String(_udVal).replace(/\/32$/, "");
  }
  /* nx_simple_loser_arrow: Loser-Path in Simple = grey dashed arrow toward the loser's out-interface + why it lost (OSS only) */
  var _cfU = window._xrayCf;
  if (typeof window !== "undefined" && window.xrayCore && _cfU && _cfU.kind === "loser" && !document.body.classList.contains("trace-active")) {
    var _cfIfU = _cfU.iface || (typeof _xrayCfIfaceForNh === "function" ? _xrayCfIfaceForNh(_cfU.nh) : null);
    if (_cfIfU) node._uCf = { iface: _cfIfU, badge: String(_cfU.badge || "") };
  }
  var _vw = Math.round(host && host.clientWidth || deEng && deEng.clientWidth || 0);
  var _vh = Math.round(host && host.clientHeight || deEng && deEng.clientHeight || 0);
  var _deH = typeof _XRAY_DE !== "undefined" && _XRAY_DE.deEngineH ? parseInt(String(_XRAY_DE.deEngineH), 10) || 0 : 0;
  if (_deH && _deH > _vh) _vh = _deH;
  var _ifs = st.interfaces || {}, _realIf = Object.keys(_ifs).some(function(k) {
    return k !== "lo";
  });
  var _ph = !(node.links || []).length || (node.links || []).every(function(l) {
    return !l.iface || l.iface === "link";
  });
  var _xProto = cfg.xray && cfg.xray.protocol || "";
  var _protoReady;
  if (_xProto === "bgp" || _xProto === "ospf") {
    var _isApexRdy = !!(node.positions && Object.keys(node.positions).length);
    if (_isApexRdy) {
      _protoReady = st.bgp_links !== undefined || st.neighbor_state !== undefined || st.is_established !== undefined;
    } else {
      var _pnetsRdy = _xrayNetsForTarget(cfg, node.target);
      var _pnodesRdy = (cfg.nodes || []).map(function(n) {
        return n.id;
      });
      var _hasBl = st.bgp_links !== undefined;
      var _rifsRdy = st.interfaces || {};
      function _netHasIfaceRdy(net) {
        var tm = (net.members || []).filter(function(m) {
          return (m.node || m.name) === node.target;
        })[0];
        if (!tm || tm.host_id == null) return true;
        for (var k in _rifsRdy) {
          if (k === "lo" || !_rifsRdy.hasOwnProperty(k)) continue;
          var ip = _rifsRdy[k] && _rifsRdy[k].ip;
          if (ip && parseInt(String(ip).split("/")[0].split(".").pop(), 10) === +tm.host_id) return true;
        }
        return false;
      }
      _protoReady = _pnetsRdy.length > 0 && _pnetsRdy.every(function(net) {
        var peer = _xrayPeerOfNet(net, node.target);
        if (_pnodesRdy.indexOf(peer) < 0) return true;
        if (!_netHasIfaceRdy(net)) return false;
        var ospfOk = !!_xrayOspfFsmForNet(cfg, node.target, st, net.name);
        return _hasBl ? net.name in st.bgp_links || ospfOk : st.is_established !== undefined || st.bgp_state !== undefined || ospfOk;
      });
    }
  } else {
    _protoReady = true;
  }
  if (!_realIf || _ph || !_protoReady) {
    var _sksig = "SKELETON|" + _vw + "|" + _vh;
    if (host.firstChild && window._xrayUnifiedLastSig === _sksig) return;
    host.innerHTML = window.XrayUnified.renderSvg({
      target: node.target,
      positions: {},
      links: []
    }, {
      preset: "cinema",
      realAngle: false,
      legacyPin: true,
      immersive: true,
      forwarding: false,
      glyphPos: "inner",
      animMode: "off",
      animSpeed: 1,
      viewW: _vw,
      viewH: _vh
    });
    window._xrayUnifiedLastSig = _sksig;
    return;
  }
  var fwd = !!(st.route_resolution && st.route_resolution.resolved);
  /* nx_rtsel_no_target (2026-10-08, q12): an RT row the user picked draws the arrow even when route_resolution is unresolved (no target). */
  if (!fwd && window.xrayCore && st.routing_table && st.routing_table.length && _uSel && _uSel.iface && window._xrayRtSel && st.routing_table.some(function (r) { return r && r.prefix === window._xrayRtSel.prefix; })) fwd = true;   /* rev2: the picked prefix must still be in the table (Standard _rtSelGone parity) */
  var reachable = xrayCanForward(st);
  var helloSendSec = +st.r1_hello || 10;
  var helloRecvSec = +st.r2_hello || 10;
  var multi = !!(node.positions && Object.keys(node.positions).length);
  var _topoU = deEng && deEng.closest && deEng.closest(".topology");
  if (_topoU && typeof _XRAY_DE !== "undefined") {
    if (multi) {
      _topoU.style.setProperty("padding-top", (_XRAY_DE.deCardPadTopPx || 32) + "px", "important");
      _topoU.style.setProperty("padding-bottom", (_XRAY_DE.deCardPadBottomPx || 44) + "px", "important");
    } else {

      //   (badge-outside room; avoids BGP padding 0/0 that hid the badge).
      _topoU.style.setProperty("padding-top", (_XRAY_DE.deCardPadTopPx || 32) + "px", "important");
      _topoU.style.setProperty("padding-bottom", (_XRAY_DE.deCardPadBottomPx || 44) + "px", "important");
    }
  }
  var glyphPos = "inner";
  var sig = JSON.stringify(node) + "|" + fwd + "|" + reachable + "|" + helloSendSec + "|" + helloRecvSec + "|" + glyphPos + "|" + _vw + "|" + _vh + "|" + (window._xrayPingMode || "");
  if (host.firstChild && sig === window._xrayUnifiedLastSig) { _xrayUnifiedReClearHost(host); return; }
  window._xrayUnifiedLastSig = sig;
  host.innerHTML = window.XrayUnified.renderSvg(node, {
    preset: "cinema",
    realAngle: multi,
    legacyPin: !multi,
    immersive: true,
    forwarding: fwd,
    reachable: reachable,
    glyphPos: glyphPos,
    animMode: "on",
    animSpeed: 1,
    helloSendSec: helloSendSec,
    helloRecvSec: helloRecvSec,
    viewW: _vw,
    viewH: _vh,
    pingMode: window._xrayPingMode || "from-r1"
  });
  _xrayUnifiedReClearHost(host);  /* nx_simple_re_clear_host */
  if (document.body.classList.contains("de-loading")) {
    document.body.classList.remove("de-loading");
    document.body.classList.add("de-applied");
  }
}

/* nx_simple_re_clear_host (2026-10-02 CML2 long hostnames): in Simple the Routing Engine panel can sit on the
   SVG hostname (e.g. after switching router in Simple its inline top is gone -> CSS default). Only when the panel
   really overlaps the hostname, push it just below the name; otherwise leave the position untouched (FRR r1..r3). */
/* nx_simple_label_overlap2: Simple link labels ("<iface> - <peer>") that collide - the later one is not shown (a link label is a bonus) */
function _xraySimpleLabelOverlap(host) {
  var sv = host && host.querySelector("svg");
  if (!sv) return;
  var ts = [].slice.call(sv.querySelectorAll("text")).filter(function(t) { return / - /.test(t.textContent || ""); });
  ts.forEach(function(t) { if (t.getAttribute("data-lbl-ov")) { t.style.visibility = ""; t.removeAttribute("data-lbl-ov"); } });
  var kept = [];
  ts.forEach(function(t) {
    var r = t.getBoundingClientRect();
    if (!r.width) return;
    var b = { l: r.left - 4, t: r.top - 1, r: r.right + 4, b: r.bottom + 1 };   /* 4px each side: glyph halo (paint-order stroke) */
    if (kept.some(function(k) { return Math.min(b.r, k.r) > Math.max(b.l, k.l) && Math.min(b.b, k.b) > Math.max(b.t, k.t); })) {
      t.style.visibility = "hidden"; t.setAttribute("data-lbl-ov", "1"); return;
    }
    kept.push(b);
  });
}
function _xrayUnifiedReClearHost(host) {   /* nx_simple_label_overlap: the old body + the label check */
  try { _xrayUnifiedReClearHost0(host); } finally { try { _xraySimpleLabelOverlap(host); } catch (_eSo) {} }
}
function _xrayUnifiedReClearHost0(host) {
  try {
    var re = document.getElementById("de-re-panel"), sv = host && host.querySelector("svg"), de = re && re.parentElement;
    if (!re || !sv || !de) return;
    /* nx_simple_re_host_text (v1.9.3): the hostname is the text that reads the router's name (not just the last text:
       on a solved CML lab the last text can be a route label or an empty one); when none reads it, the last non-empty text */
    var ts = [].slice.call(sv.querySelectorAll("text")), name = String(window._xrayTargetNode || "").replace(/^topo-node-/, "");
    var hn = ts.filter(function (t) { return name && (t.textContent || "").trim() === name; })[0] ||
      ts.filter(function (t) { return (t.textContent || "").trim(); }).pop() || null;
    if (!hn) return;
    var hr = hn.getBoundingClientRect(), rr = re.getBoundingClientRect(), dr = de.getBoundingClientRect();
    if (!hr.width || !rr.width) return;
    if (Math.min(rr.right, hr.right) - Math.max(rr.left, hr.left) > 6 && rr.top < hr.bottom && rr.bottom > hr.top) {
      /* never push the panel out of the DeepDive: keep at least its title row inside */
      var top = Math.ceil(hr.bottom - dr.top + 6), maxTop = Math.max(0, Math.floor(dr.height - 60));
      re.style.top = Math.min(top, maxTop) + "px";
    }
  } catch (_e) {}
}

function _xrayUnifiedUnhideLegacy(deEng) {
  try {
    if (deEng && deEng.children) {
      for (var i = 0; i < deEng.children.length; i++) {
        var el = deEng.children[i];
        if (!el || !el.classList || !el.style || !el.style.removeProperty) continue;
        if (el.classList.contains("de-sl-label") || el.classList.contains("de-sl-marker")) continue;  /* nx_single_tilt_label: own display */
        for (var g = 0; g < _XU_GEOM.length; g++) {
          if (el.classList.contains(_XU_GEOM[g])) {
            el.style.removeProperty("display");
            break;
          }
        }
      }
    }
    var ext = document.querySelectorAll(".xray-hello-container, .xray-fib-entry");
    for (var j = 0; j < ext.length; j++) {
      if (ext[j].style && ext[j].style.removeProperty) ext[j].style.removeProperty("display");
    }
  } catch (e) {}
}

function _xrayUnifiedMount(config) {
  var _cfg = window._scenarioConfig || config || {};
  var _capable = _xrayDeepCapable(_cfg) || !!(_cfg.positions && Object.keys(_cfg.positions).length);
  var _active = _capable && xrayDeepMode() === "simple";
  var deEng = document.getElementById("xray-deep-engine");
  if (document.body) document.body.classList.toggle("xray-unified-active", _active);
  if (deEng) deEng.classList.toggle("xray-unified-mode", _active);
  if (!_capable) return;
  if (!document.getElementById("xray-unified-style")) {
    var st = document.createElement("style");
    st.id = "xray-unified-style";
    st.textContent = ".xray-deep-engine.xray-unified-mode .de-box-svg," + ".xray-deep-engine.xray-unified-mode .de-cyl-svg," + ".xray-deep-engine.xray-unified-mode .de-beam," + ".xray-deep-engine.xray-unified-mode .de-tunnel," + ".xray-deep-engine.xray-unified-mode .de-energy," + ".xray-deep-engine.xray-unified-mode .de-label," + ".xray-deep-engine.xray-unified-mode .de-packet," + ".xray-deep-engine.xray-unified-mode .de-ping-orb," + ".xray-deep-engine.xray-unified-mode .de-hello-orb," + ".xray-deep-engine.xray-unified-mode .de-lsa-container," + ".xray-deep-engine.xray-unified-mode .de-r1-label{display:none!important}" + ".is-xray-deep .xray-deep-engine.xray-unified-mode .de-label.in,.is-xray-deep .xray-deep-engine.xray-unified-mode .de-label.out{display:none!important}" + ".is-xray-deep .xray-deep-engine.xray-unified-mode .de-if-marker,.is-xray-deep .xray-deep-engine.xray-unified-mode .de-side-left,.is-xray-deep .xray-deep-engine.xray-unified-mode .de-side-right,.is-xray-deep .xray-deep-engine.xray-unified-mode .de-beam.in,.is-xray-deep .xray-deep-engine.xray-unified-mode .de-beam.out,.is-xray-deep .xray-deep-engine.xray-unified-mode .de-tunnel.left-side,.is-xray-deep .xray-deep-engine.xray-unified-mode .de-tunnel.right-side{display:none!important}" + "#xray-deep-unified{position:absolute;inset:0;z-index:60;pointer-events:none}" + "#xray-deep-unified svg{position:absolute;inset:0;width:100%;height:100%}" + ".xray-deep-engine.xray-unified-mode{overflow:visible}" + ".xray-deep-engine.xray-unified-mode #xray-deep-unified{overflow:visible}" + ".xray-deep-engine.xray-unified-mode #xray-deep-unified svg{overflow:visible}" + "body.xray-unified-active .xray-hello-container,body.xray-unified-active .xray-fib-entry{display:none!important}" + ".xray-deep-engine.xray-unified-mode #de-re-panel,.xray-deep-engine.xray-unified-mode #de-lsdb,.xray-deep-engine.xray-unified-mode #de-routing-panel," + ".xray-deep-engine.xray-unified-mode .de-bgp-panel,.xray-deep-engine.xray-unified-mode .de-bgp-decision-panel{z-index:61}" + ".xray-deep-engine.xray-unified-mode #de-lsdb{left:auto;right:2.5%;transform:none}" + ".xray-deep-engine.xray-unified-mode .xray-focus-close{z-index:71}" + ".xray-deep-mode-toggle{position:absolute;top:6px;left:6px;z-index:70;pointer-events:auto;font:11px monospace;background:rgba(0,20,30,0.85);color:#7fd;border:1px solid #2b5;border-radius:4px;padding:3px 8px;cursor:pointer}" + "body.xray-oss-deep .xray-deep-engine.xray-unified-mode #xray-deep-unified svg circle:has(animateMotion):not(.xu-hello){display:none!important}/*nx_simple_hello_visible*/";
    document.head.appendChild(st);
  }
  /* nx_deep_mode_label_ja (v1.9.3): the mode names are the page's own words, not device output = Japanese on a Japanese page */
  /* nx_mode_tip (v1.9.3): the button names the mode shown now - its tip says so, and what a click does */
  var _modeTip = function (m) { var ja = _xrayOspfIfJa(); return m === "simple" ? (ja ? "今は簡易。押すと標準に切り替え" : "Simple now - click for Standard") : (ja ? "今は標準。押すと簡易に切り替え" : "Standard now - click for Simple"); };
  var _modeLabel = function (m) { var ja = _xrayOspfIfJa(); return "DeepDive: " + (m === "simple" ? (ja ? "簡易" : "Simple") : (ja ? "標準" : "Standard")); };
  var _tgOld = document.getElementById("xray-deep-mode-toggle");
  if (_tgOld) { _tgOld.textContent = _modeLabel(xrayDeepMode()); _tgOld.title = _modeTip(xrayDeepMode()); }   /* the page language may have changed since */
  if (!window._xrayModeLangObs && typeof MutationObserver !== "undefined") {   /* the page's language switch (html lang) relabels at once */
    window._xrayModeLangObs = new MutationObserver(function () {
      var t = document.getElementById("xray-deep-mode-toggle");
      if (t) { t.textContent = _modeLabel(xrayDeepMode()); t.title = _modeTip(xrayDeepMode()); }
      try { _xrayHintWinRelabel(); } catch (_e) {}
      try { [].forEach.call(document.querySelectorAll(".xray-focus-close .xfc-t"), function (t) { t.textContent = _xrayOspfIfJa() ? "閉じる" : "Close"; }); } catch (_e4) {}   /* nx_close_lang */
      try {   /* the "Powered by" link carries the page language too */
        [].forEach.call(document.querySelectorAll('a[href^="' + _RCL_FB_BADGE_HREF + '"]'), function (a) { a.href = _RCL_FB_BADGE_HREF + "&lang=" + (_xrayOspfIfJa() ? "ja" : "en"); });
      } catch (_e3) {}
      /* the rows (hint window, Routing Engine panel) are words too: draw again with the state in hand */
      try { if (window.applyXrayState && window._lastXrayState) window.applyXrayState(window._lastXrayState); } catch (_e2) {}
    });
    window._xrayModeLangObs.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }
  if (deEng && !_tgOld) {
    var tg = document.createElement("button");
    tg.id = "xray-deep-mode-toggle";
    tg.className = "xray-deep-mode-toggle";
    tg.textContent = _modeLabel(xrayDeepMode()); tg.title = _modeTip(xrayDeepMode());
    tg.onclick = function() {
      var nm = xrayDeepMode() === "simple" ? "normal" : "simple";
      try {
        localStorage.setItem("routecrush_deepdive_mode", nm);
      } catch (e) {}
      tg.textContent = _modeLabel(nm); tg.title = _modeTip(nm);
      window._xrayUnifiedLastSig = null;
      _xrayUnifiedMount(config);
      if (window.applyXrayState && window._lastXrayState) {
        try {
          window.applyXrayState(window._lastXrayState);
        } catch (e) {}
      }
      if (window._nxBgpResync) { try { window._nxBgpResync(); } catch (e) {} }   /* nx_simple_bgp_resync */
      if (window._nxRelabelZ) { try { window._nxRelabelZ(); requestAnimationFrame(function () { window._nxRelabelZ(); }); } catch (e) {} }   /* nx_label_z_resync */
    };
    deEng.appendChild(tg);
  }
  if (_active) {
    if (deEng && !document.getElementById("xray-deep-unified")) {
      var uh = document.createElement("div");
      uh.id = "xray-deep-unified";
      deEng.appendChild(uh);
    }
    _xrayRenderUnifiedLive(window._lastXrayState || {});
  } else {
    var host = document.getElementById("xray-deep-unified");
    if (host) host.innerHTML = "";
    _xrayUnifiedUnhideLegacy(deEng);
  }
}

function xrayDeepTargetRouter() {
  return (window._xrayTargetNode || "topo-node-r1").replace("topo-node-", "");
}

function xrayEnsureBgpTableBox(config) {
  var cfg = config || window._scenarioConfig || {};
  var xc = cfg.xray || {};
  if (xc.protocol !== "bgp") return;
  var re = document.getElementById("de-re-panel");
  if (!re || !re.parentElement) return;
  var tgt = xrayDeepTargetRouter();
  if (!document.getElementById("de-bgp-panel")) {
    var box = document.createElement("div");
    box.className = "de-panel de-bgp-panel";
    box.id = "de-bgp-panel";
    box.innerHTML = '<div class="de-title">BGP Table — show ip bgp (<span class="de-bgp-tgt">' + _escapeHtml(tgt) + "</span>)" + '<span class="de-bgp-fs-ctl"><button type="button" style="pointer-events:auto!important" onclick="deBgpFontZoom(event,-1)" title="文字を小さく">A&#8722;</button><button type="button" style="pointer-events:auto!important" onclick="deBgpFontZoom(event,1)" title="文字を大きく">A+</button></span></div>' + '<div class="de-bgp-rows"><div class="de-dim">Loading...</div></div>';
    re.parentElement.appendChild(box);
  } else {
    var _tSpan0 = document.querySelector("#de-bgp-panel .de-bgp-tgt");
    if (_tSpan0 && _tSpan0.textContent !== tgt) _tSpan0.textContent = tgt;
  }
  if (!document.getElementById("de-bgp-decision-panel")) {
    var dbox = document.createElement("div");
    dbox.className = "de-panel de-bgp-decision-panel";
    dbox.id = "de-bgp-decision-panel";
    dbox.style.display = "none";
    dbox.innerHTML = '<div class="de-title">Best-Path Decision</div>' + '<div class="de-bgp-decision-rows"></div>';
    re.parentElement.appendChild(dbox);
  }
  _deBgpApplyFontSize();
}

var _DE_BGP_FS_STEPS = [ .85, 1, 1.15, 1.3, 1.5, 1.75 ];

/* nx_storage_blocked (v1.6): a sandboxed iframe (an MCP Apps host, a dashboard panel) throws on localStorage: read it in try */
function _deBgpStoredFontSize() {
  try {
    return parseFloat(localStorage.getItem("routecrush_de_bgp_fs"));
  } catch (e) {
    return NaN;
  }
}

function _deBgpApplyFontSize(v) {
  if (v == null) {
    v = _deBgpStoredFontSize();
    if (!(v > 0)) v = 1;
  }
  [ "de-bgp-panel", "de-bgp-decision-panel" ].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) el.style.setProperty("--de-bgp-fs", String(v));
  });
}

function deBgpFontZoom(e, dir) {
  if (e && e.stopPropagation) e.stopPropagation();
  var cur = _deBgpStoredFontSize();
  if (!(cur > 0)) cur = 1;
  var i = 0, best = 1e9;
  for (var k = 0; k < _DE_BGP_FS_STEPS.length; k++) {
    var d = Math.abs(_DE_BGP_FS_STEPS[k] - cur);
    if (d < best) {
      best = d;
      i = k;
    }
  }
  i = Math.max(0, Math.min(_DE_BGP_FS_STEPS.length - 1, i + dir));
  var v = _DE_BGP_FS_STEPS[i];
  try {
    localStorage.setItem("routecrush_de_bgp_fs", String(v));
  } catch (_e) {}
  _deBgpApplyFontSize(v);
}

function xrayRenderBgpTableReplay() {
  var panel = document.getElementById("de-bgp-panel");
  if (!panel) return;
  var rows = panel.querySelector(".de-bgp-rows");
  if (!rows) return;
  var dbox = document.getElementById("de-bgp-decision-panel");
  var drows = dbox ? dbox.querySelector(".de-bgp-decision-rows") : null;
  function showDecision(html) {
    if (!dbox) return;
    /* nx_bestpath_live_redraw: an open LocPrf (etc.) pop-up used to freeze the Decision -> the table showed the new best, the box the old one.
       Redraw it with the new values and open the pop-up again in the new box (stays closed when the new box has none). */
    var _popOpen = !!dbox.querySelector(".de-bgp-bracket-pop.open");
    if (drows) drows.innerHTML = html || "";
    dbox.style.display = html ? "" : "none";
    if (_popOpen && html) { var _np = dbox.querySelector(".de-bgp-bracket-pop"); if (_np) _np.classList.add("open"); }
  }
  var _cfgX = window._scenarioConfig && window._scenarioConfig.xray || {};
  var _isTrace = document.body.classList.contains("trace-active");
  var _perStep = null;
  if (_isTrace && Array.isArray(window._traceStepStates) && Array.isArray(window.TRACE_STEPS)) {
    var _si = window._traceStepStates.indexOf(window._lastXrayState);
    if (_si >= 0 && window.TRACE_STEPS[_si] && window.TRACE_STEPS[_si].bgpRoutes !== undefined) {
      var _br = window.TRACE_STEPS[_si].bgpRoutes;
      _perStep = typeof _br === "function" ? _br(window._lastXrayState) : _br;
      if (!Array.isArray(_perStep)) _perStep = [];
    }
  }
  var _canonRoutes = _isTrace && Array.isArray(_cfgX.bgp_routes) && _cfgX.bgp_routes.length ? _cfgX.bgp_routes : null;
  var _replayRoutes = !_isTrace && window._scenarioConfig && window._scenarioConfig.trace_state && Array.isArray(window._scenarioConfig.trace_state.bgp_routes) && window._scenarioConfig.trace_state.bgp_routes.length ? window._scenarioConfig.trace_state.bgp_routes : null;
  if (_isTrace && _perStep === null && !_canonRoutes) {
    panel.style.display = "none";
    if (dbox) dbox.style.display = "none";
    return;
  }
  panel.style.display = "";
  var _replayCtx = document.body.classList.contains("is-replaying") || window._replayLock;
  var _isCleared = !!(window._lastXrayState && window._lastXrayState.cleared);
  var _recoveredRoutes = null;
  if (_replayCtx && _isCleared) {
    var _recTp = _cfgX.trace_pattern;
    if (_recTp && typeof window.xrayBuildTraceSteps === "function") {
      try {
        var _recDefs = window.xrayBuildTraceSteps(_recTp, "troubleshoot");
        var _recSteps = _recDefs && Array.isArray(_recDefs.steps) ? _recDefs.steps : [];
        var _recLast = null;
        for (var _recI = _recSteps.length - 1; _recI >= 0; _recI--) {
          if (_recSteps[_recI] && _recSteps[_recI].bgpRoutes !== undefined) {
            _recLast = _recSteps[_recI].bgpRoutes;
            break;
          }
        }
        if (Array.isArray(_recLast) && _recLast.length) _recoveredRoutes = _recLast;
      } catch (_recE) {}
    }
    if (!_recoveredRoutes && Array.isArray(_cfgX.bgp_routes) && _cfgX.bgp_routes.length) {
      _recoveredRoutes = _cfgX.bgp_routes;
    }
  }
  var _faultRoutes = null;
  if (_replayCtx && !_isCleared) {
    var _fltTp = _cfgX.trace_pattern;
    if (_fltTp && typeof window.xrayBuildTraceSteps === "function") {
      try {
        var _fltDefs = window.xrayBuildTraceSteps(_fltTp, "troubleshoot");
        var _fltSteps = _fltDefs && Array.isArray(_fltDefs.steps) ? _fltDefs.steps : [];
        for (var _fltI = 0; _fltI < _fltSteps.length; _fltI++) {
          if (_fltSteps[_fltI] && Array.isArray(_fltSteps[_fltI].bgpRoutes) && _fltSteps[_fltI].bgpRoutes.length) {
            _faultRoutes = _fltSteps[_fltI].bgpRoutes;
            break;
          }
        }
      } catch (_fltE) {}
    }
  }
  if (_replayCtx && !_isCleared && _perStep === null && !_canonRoutes && !_replayRoutes && !_faultRoutes) {
    if (!window._xrayCfgRefetching && (window._xrayCfgRefetchN || 0) < 20) {
      window._xrayCfgRefetching = true;
      window._xrayCfgRefetchN = (window._xrayCfgRefetchN || 0) + 1;
      fetch("api/scenario-config", {
        cache: "no-store"
      }).then(function(r) {
        return r.json();
      }).then(function(cfg) {
        window._xrayCfgRefetching = false;
        if (cfg && cfg.trace_state && window._scenarioConfig) {
          window._scenarioConfig.trace_state = cfg.trace_state;
          if (Array.isArray(cfg.trace_state.bgp_routes) && cfg.trace_state.bgp_routes.length) window._xrayCfgRefetchN = 0;
        }
        xrayRenderBgpTableReplay();
      }).catch(function() {
        window._xrayCfgRefetching = false;
      });
    }
    rows.innerHTML = '<div class="de-dim">障害状態の BGP テーブルを取得中…<br>(復旧値は表示しません)</div>';
    showDecision("");
    return;
  }
  if (_replayCtx && _isCleared && !_recoveredRoutes) {
    rows.innerHTML = '<div class="de-dim">復旧状態の BGP テーブルを準備中…</div>';
    showDecision("");
    return;
  }
  var _liveRoutes = (!_isTrace && !_replayCtx && Array.isArray((window._lastXrayState||{}).bgp_routes) && (window._lastXrayState||{}).bgp_routes.length) ? window._lastXrayState.bgp_routes : null;
  if (!_isTrace && !_replayCtx && !_liveRoutes && window._lastXrayState && window._lastXrayState.bgp_configured) {

    _xrayBgpDropLegend(rows); /* nx_noroutes_panels */ rows.innerHTML = window._lastXrayState.is_established === true   /* nx_noroutes_up (2026-10-23): session up, 0 routes */
      ? '<div class="de-dim">No routes received<br>(BGP session is up)</div>'
      : '<div class="de-dim">No routes<br>(BGP session not established)</div>';
    showDecision("");
    return;
  }
  if (_perStep === null && !_canonRoutes && !_replayRoutes && !_liveRoutes && typeof window._xrayBgpLiveRoutes === "undefined") {
    if (!window._xrayBgpReplayFetching) {
      window._xrayBgpReplayFetching = true;
      var _tgt = typeof xrayDeepTargetRouter === "function" ? xrayDeepTargetRouter() : "r1";
      fetch("api/bgp-routes?target=" + encodeURIComponent(_tgt)).then(function(r) {
        return r.json();
      }).then(function(data) {
        window._xrayBgpReplayFetching = false;
        window._xrayBgpLiveRoutes = data && data.success && data.routes ? data.routes : [];
        xrayRenderBgpTableReplay();
      }).catch(function() {
        window._xrayBgpReplayFetching = false;
        window._xrayBgpLiveRoutes = [];
        xrayRenderBgpTableReplay();
      });
    }
    rows.innerHTML = '<div class="de-dim">Loading BGP table...</div>';
    showDecision("");
    return;
  }
  var s = window._lastXrayState || {};
  var rr = s.route_resolution || {};
  if (_perStep === null && !_recoveredRoutes && !_faultRoutes && !_liveRoutes && s.is_established === false) {
    _xrayBgpDropLegend(rows); /* nx_noroutes_panels */ rows.innerHTML = '<div class="de-dim">No routes<br>(BGP session not established)</div>';
    showDecision("");
    return;
  }
  var routes = (_perStep !== null ? _perStep : _recoveredRoutes || _canonRoutes || _replayRoutes || _faultRoutes || _liveRoutes || (_replayCtx ? null : window._xrayBgpLiveRoutes) || []).slice();
  var _filterTgt = window._scenarioConfig && window._scenarioConfig.capture && window._scenarioConfig.capture.ping_dst || rr.target;
  if (_perStep === null && !_recoveredRoutes && !_faultRoutes && s.has_bgp_route === false && _filterTgt) {
    routes = routes.filter(function(r) {
      return !xrayIpInPrefix(_filterTgt, r.prefix || "");
    });
  }
  if (!routes.length) {
    _xrayBgpDropLegend(rows); /* nx_noroutes_panels */ rows.innerHTML = '<div class="de-dim">No routes<br>(advertised route not received)</div>';
    showDecision("");
    return;
  }
  _xrayBgpShowLegend(rows);   /* nx_noroutes_panels: routes are back -> the best-path order legend again */
  if (_replayRoutes && !_recoveredRoutes && rr.next_hop && document.body.classList.contains("is-cleared")) {
    var _recNH = rr.next_hop;
    var _recVia = s.best_path_via;
    var _recLP = _recVia ? s[_recVia + "_lp"] : undefined;
    if (routes.some(function(r) {
      return r.nexthop === _recNH;
    })) {
      routes = routes.map(function(r) {
        var nr = JSON.parse(JSON.stringify(r));
        var _isBest = nr.nexthop === _recNH;
        nr.status = _isBest ? "*>" : "* ";
        nr.best = _isBest;
        if (_isBest && _recLP !== undefined && _recLP !== null && _recLP !== "") nr.locprf = _recLP;
        return nr;
      });
    }
  }
  var view = xrayBuildBgpView(routes);
  rows.innerHTML = view.table;
  if (window._xrayBgpFitPath) window._xrayBgpFitPath();   /* nx_bgp_path_sub */
  showDecision(view.decision);
}

function xrayIpInPrefix(ip, prefix) {
  if (!ip || !prefix) return false;
  var parts = String(prefix).split("/");
  var net = parts[0];
  var len = parseInt(parts[1], 10);
  function toInt(a) {
    var o = String(a).split(".");
    if (o.length !== 4 || !o.every(function(x) { return /^\d{1,3}$/.test(x) && +x <= 255; })) return null;
    return (+o[0] << 24 | +o[1] << 16 | +o[2] << 8 | +o[3]) >>> 0;
  }
  var ipN = toInt(ip), netN = toInt(net);
  if (ipN === null || netN === null) return ip === net;
  if (isNaN(len)) return ipN === netN;
  var mask = len === 0 ? 0 : 4294967295 << 32 - len >>> 0;
  return (ipN & mask) === (netN & mask);
}

var XRAY_BGP_CRITERIA = [ {
  key: "weight",
  col: "weight",
  label: "Weight",
  dir: 1,
  val: function(r) {
    return xrayBgpNum(r.weight, 0);
  }
}, {
  key: "locprf",
  col: "locprf",
  label: "LocPrf",
  dir: 1,
  val: function(r) {
    return xrayBgpNum(r.locprf, 100);
  }
}, {
  key: "aspath",
  col: "path",
  label: "AS-Path",
  dir: -1,
  val: function(r) {
    return _xrayAsPathLen(r.as_path);   /* nx_bestpath_fix */
  }
}, {
  key: "origin",
  col: "path",
  label: "Origin",
  dir: -1,
  val: function(r) {
    return xrayBgpOriginRank(r.origin);   /* nx_bgp_origin_rank */
  }
}, {
  key: "metric",
  col: "metric",
  label: "MED",
  dir: -1,
  val: function(r) {
    return xrayBgpNum(r.metric, 0);
  }
}, {
  key: "peer",
  col: null,
  label: "eBGP > iBGP",
  dir: -1,
  noVal: true,
  val: function(r) {   /* nx_peer_type (v1.8): bgp_routes[].peer_type from the collector; a confederation peer counts as iBGP here (FRR / IOS). null = not in the data */
    var t = String(r && r.peer_type || "").toLowerCase();
    return t === "ebgp" ? 0 : t === "ibgp" || t === "confed" ? 1 : null;
  }
} ];

/* nx_bgp_origin_rank (2026-10-27): IGP < EGP < incomplete. The collectors write the word ("IGP" / "EGP" / "incomplete");
   the one-letter table (i / e / ?) never matched, so the Origin step was always a tie. Both forms are read. */
function xrayBgpOriginChar(o) {
  var s = String(o == null ? "" : o).trim().toLowerCase();
  if (s === "i" || s === "igp") return "i";
  if (s === "e" || s === "egp") return "e";
  if (s === "?" || s === "incomplete") return "?";
  return "";
}
function xrayBgpOriginRank(o) {
  var c = xrayBgpOriginChar(o);
  return c === "i" ? 0 : c === "e" ? 1 : c === "?" ? 2 : 3;
}
function xrayBgpNum(v, dflt) {
  var n = parseInt(v, 10);
  return isNaN(n) ? dflt : n;
}

function xrayBgpNeighborAS(r) {
  var t = (r.as_path || "").split(/\s+/).filter(Boolean);
  return t.length ? t[0] : "";
}

/* nx_bestpath_fix (2026-11-02): AS_PATH length for the best-path step = what FRR / IOS count: a confederation segment
   "( ... )" does not count (RFC 5065) and an AS_SET "{ ... }" counts as 1 (RFC 4271 9.1.2.2). */
function _xrayAsPathLen(p) {
  if (!p) return 0;
  var s = String(p).replace(/\([^)]*\)/g, ' ').replace(/\{[^}]*\}/g, ' {set} ');
  return s.split(/\s+/).filter(Boolean).length;
}
function _xrayBgpTieText(dec) {   /* nx_bestpath_fix / nx_bp_tie_order (2026-11-09): same words as xray-api.js (FRR: eBGP > iBGP -> IGP metric -> Older Path between eBGP paths only -> Router ID; IOS-XE: the same unshown steps, not asserted = nx_ios_tie_unasserted 2026-11-12) */
  var st = typeof window !== "undefined" ? window._lastXrayState : null;
  var peerDone = !!(dec && dec.chain && dec.chain.some(function(x) { return x.crit && x.crit.key === "peer"; }));   /* nx_peer_type */
  var rest = (peerDone ? "" : "eBGP &gt; iBGP &rarr; ") + "IGP metric &rarr; Older Path, between eBGP paths only &rarr; Router ID";
  return (st && /^ios/i.test(String(st.nos || "")) ? "IOS-XE" : "FRR") + " decides by a step the table does not show (" + rest + ")";
}
function xrayBgpDecision(group) {
  if (!group || !group.length) return null;
  var best = null;
  for (var i = 0; i < group.length; i++) {
    if ((group[i].status || "").indexOf(">") !== -1) {
      best = group[i];
      break;
    }
  }
  if (!best) return {
    kind: "nobest"
  };
  var localOrigin = xrayBgpNum(best.weight, 0) === 32768;
  if (group.length < 2) return {
    kind: localOrigin ? "local" : "single",
    best: best,
    col: null
  };
  /* nx_bestpath_elim (2026-11-03): each step compares the best only with the paths still in play after the earlier
     steps (a path cut at LocPrf no longer counts at AS-Path). MED is still compared only among the remaining paths of
     the best's neighbor AS. Before, any 3+ path set where a step cut some paths but not all came out "no single decider". */
  var chain = [], medSkipped = false, alive = group;
  for (var c = 0; c < XRAY_BGP_CRITERIA.length; c++) {
    var crit = XRAY_BGP_CRITERIA[c];
    if (crit.key === "peer" && alive.some(function(r) { return crit.val(r) === null; })) break;   /* nx_peer_type: not in the data -> stop, assert nothing */
    var bv = crit.val(best);
    var cohort = alive;
    if (crit.key === "metric") {
      var bAS = xrayBgpNeighborAS(best);
      cohort = alive.filter(function(r) {
        return xrayBgpNeighborAS(r) === bAS;
      });
      if (cohort.length < 2) {
        var anyDiff = alive.some(function(r) {
          return r !== best && crit.val(r) !== bv;
        });
        chain.push({
          crit: crit,
          bestVal: bv,
          cmpVal: anyDiff ? null : bv,
          status: anyDiff ? "skip" : "tie"
        });
        if (anyDiff) medSkipped = true;
        continue;
      }
    }
    var cmp = null;
    cohort.forEach(function(r) {
      if (r === best) return;
      var v = crit.val(r);
      cmp = cmp === null ? v : crit.dir > 0 ? Math.max(cmp, v) : Math.min(cmp, v);
    });
    var allEqual = cohort.every(function(r) {
      return crit.val(r) === bv;
    });
    if (allEqual) {
      chain.push({
        crit: crit,
        bestVal: bv,
        cmpVal: cmp,
        status: "tie"
      });
      continue;
    }
    var bestIsUnique = cohort.every(function(r) {
      return r === best || (crit.dir > 0 ? bv >= crit.val(r) : bv <= crit.val(r));   /* nx_bestpath_elim: only a better path makes it ambiguous */
    });
    if (!bestIsUnique) {
      chain.push({
        crit: crit,
        bestVal: bv,
        cmpVal: cmp,
        status: "amb"
      });
      return {
        kind: "ambiguous",
        best: best,
        chain: chain,
        col: null
      };
    }
    if (cohort.some(function(r) {
      return r !== best && crit.val(r) === bv;
    })) {   /* nx_bestpath_elim: some paths cut here, the best still tied with others -> next step */
      alive = cohort.filter(function(r) {
        return crit.val(r) === bv;
      });
      chain.push({
        crit: crit,
        bestVal: bv,
        cmpVal: bv,
        status: "tie"
      });
      continue;
    }
    chain.push({
      crit: crit,
      bestVal: bv,
      cmpVal: cmp,
      status: "win"
    });
    return {
      kind: "decided",
      best: best,
      chain: chain,
      criterion: crit,
      bestVal: bv,
      cmpVal: cmp,
      col: crit.col
    };
  }
  return {
    kind: medSkipped ? "medskip" : "tie",
    best: best,
    chain: chain,
    col: null
  };
}

function xrayBgpChainHtml(chain) {
  if (!chain || !chain.length) return "";
  var parts = chain.map(function(st) {
    var op = st.crit.dir > 0 ? ">" : "<";
    if (st.status === "skip") {
      return '<span class="bgp-step-tie">' + st.crit.label + " (skipped: diff AS)</span>";
    }
    if (st.status === "tie") {
      var t = st.crit.key === "origin" || st.crit.noVal ? st.crit.label + " (tie)" : st.crit.label + " " + st.bestVal + "=" + st.cmpVal;
      return '<span class="bgp-step-tie">' + t + "</span>";
    }
    var cmpTxt = st.crit.key === "origin" || st.crit.noVal ? st.crit.label : st.crit.label + " " + st.bestVal + op + st.cmpVal;
    return '<span class="bgp-step-' + (st.status === "win" ? "win" : "amb") + '">' + cmpTxt + (st.status === "win" ? " ✅" : " ?") + "</span>";
  });
  return '<div class="bgp-chain">' + parts.join(" → ") + "</div>";
}

function xrayBgpBracketEnabled() {
  var cfg = window._scenarioConfig || {};
  return !!(cfg.xray && cfg.xray.bgp_decision_bracket) || !!(typeof window !== "undefined" && window.xrayCore);   /* nx_bgp_see_all: always on in the OSS pages */
}

function xrayBgpTier3Href(prefix, grp) {
  try {
    var routes = (grp || []).map(function(r, i) {
      return {
        id: String.fromCharCode(65 + i),
        via: "via " + (r.nexthop || "?"),
        as: "AS" + (xrayBgpNeighborAS(r) || "?"),
        attrs: {
          weight: xrayBgpNum(r.weight, 0),
          localpref: xrayBgpNum(r.locprf, 100),
          aspathlen: _xrayAsPathLen(r.as_path),   /* nx_bestpath_fix */
          origin: xrayBgpOriginChar(r.origin) || "i",   /* nx_bgp_origin_rank */
          med: xrayBgpNum(r.metric, 0),
          ebgp: String(r.peer_type || "").toLowerCase() === "ebgp",   /* nx_peer_type */
          routerid: r.router_id || "0.0.0." + (i + 1)
        }
      };
    });
    var json = JSON.stringify({
      prefix: prefix,
      routes: routes
    });
    var b64 = btoa(unescape(encodeURIComponent(json))).replace(/\+/g, "-").replace(/\//g, "_");
    var lang = window._xrayLang === "en" ? "en" : "ja";
    if (window.xrayCore) {   /* nx_bgp_see_all: OSS = the page language + a path next to this engine file (_nxEngineBase) */
      lang = (document.documentElement.getAttribute("lang") || "en") === "ja" ? "ja" : "en";
      return _nxEngineBase + "decision-bracket.html?d=" + b64 + "&lang=" + lang;
    }
    return "/static/decision-bracket.html?d=" + b64 + "&lang=" + lang;
  } catch (e) {
    return window.xrayCore ? (_nxEngineBase + "decision-bracket.html") : "/static/decision-bracket.html";   /* nx_bgp_see_all */
  }
}

function xrayBgpBracketPopHtml(dec, tier3Href) {
  var rows = (dec.chain || []).map(function(st) {
    var op = st.crit.dir > 0 ? "&gt;" : "&lt;";
    if (st.status === "win") {
      var vv = st.crit.key === "origin" || st.crit.noVal ? "" : "<b>" + st.bestVal + " " + op + " " + st.cmpVal + "</b> ";
      return '<div class="bp-row win"><span class="k">' + st.crit.label + '</span><span class="v">' + vv + "✅</span></div>";
    }
    var vtxt = st.crit.key === "origin" || st.crit.noVal || st.status === "skip" ? st.status === "skip" ? "(skipped)" : "=" : st.bestVal + " = " + st.cmpVal;
    return '<div class="bp-row tie"><span class="k">' + st.crit.label + '</span><span class="v">' + vtxt + "</span></div>";
  }).join("");
  var head = dec.criterion.noVal ? dec.criterion.label : dec.criterion.label + " (" + dec.bestVal + " " + (dec.criterion.dir > 0 ? "&gt;" : "&lt;") + " " + dec.cmpVal + ")";
  return '<div class="de-bgp-bracket-pop" onclick="event.stopPropagation()">' + '<div class="bp-h">' + head + '<button type="button" class="bp-x" onclick="xrayBgpCloseBracketPop(event)" title="close (ESC)">✕</button></div>' + rows + '<a class="bp-more" href="' + tier3Href + '" target="_blank" rel="noopener" onclick="event.preventDefault();event.stopPropagation();window.open(this.href,\'_blank\',\'noopener\');">' + (window._xrayLang === "en" ? "See all decision steps" : "判定の全ステップを見る") + " ⧉</a>" + "</div>";
}

function xrayBgpCloseBracketPop(e) {
  if (e && e.stopPropagation) e.stopPropagation();
  var all = document.querySelectorAll(".de-bgp-bracket-pop.open");
  for (var i = 0; i < all.length; i++) all[i].classList.remove("open");
  document.removeEventListener("click", xrayBgpOutsideBracketPop);
  document.removeEventListener("keydown", xrayBgpEscBracketPop);
}

/* nx_bestpath_live_redraw: the pop-up's close-on-outside-click / ESC handlers were referenced but never defined (ReferenceError) */
function xrayBgpOutsideBracketPop(e) {
  var t = e && e.target;
  if (t && t.closest && (t.closest(".de-bgp-bracket-pop") || t.closest(".bgp-crit-btn"))) return;
  xrayBgpCloseBracketPop();
}

function xrayBgpEscBracketPop(e) {
  if (e && (e.key === "Escape" || e.key === "Esc")) xrayBgpCloseBracketPop();
}

function xrayBgpToggleBracketPop(e) {
  if (e && e.stopPropagation) e.stopPropagation();
  var btn = e && e.currentTarget;
  var reason = btn && btn.closest ? btn.closest(".bgp-reason") : null;
  var pop = reason && reason.nextElementSibling && reason.nextElementSibling.classList.contains("de-bgp-bracket-pop") ? reason.nextElementSibling : null;
  if (!pop) {
    var panel = document.getElementById("de-bgp-decision-panel");
    pop = panel ? panel.querySelector(".de-bgp-bracket-pop") : null;
  }
  if (!pop) return;
  var willOpen = !pop.classList.contains("open");
  var all = document.querySelectorAll(".de-bgp-bracket-pop.open");
  for (var i = 0; i < all.length; i++) all[i].classList.remove("open");
  if (willOpen) {
    pop.classList.add("open");
    setTimeout(function() {
      document.addEventListener("click", xrayBgpOutsideBracketPop);
      document.addEventListener("keydown", xrayBgpEscBracketPop);
    }, 0);
  } else {
    xrayBgpCloseBracketPop();
  }
}

function xrayBgpBracketKey(e) {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    xrayBgpToggleBracketPop(e);
  }
}

/* nx_frr_reason_small (2026-10-09): FRR's own selectionReason for the best path (bgp_routes[].reason from the collector),
   used only when the visible attributes do not single out a decider. '' when absent or uninformative. */
function xrayBgpFrrReason(dec, grp) {
  var b = (dec && dec.best) || (grp || []).filter(function(r) { return r && String(r.status || "").indexOf(">") !== -1; })[0];
  var r = b && (b.reason || b.sel_reason);
  if (!r || typeof r !== "string") return "";
  r = r.replace(/[<>&"']/g, "").trim();
  if (!r || /^(first path received|nothing to select)$/i.test(r)) return "";
  return r;
}

function xrayBgpReasonHtml(p, dec, grp) {
  if (!dec) return "";
  var _ec = _xrayEcmpOf(grp);   /* nx_ecmp: ECMP -> "all used, > is the representative" instead of "best path by ..." */
  if (_ec) return _xrayEcmpReasonHtml(p, dec, grp, _ec);
  var pH = _escapeHtml(p);
  if (dec.kind === "nobest") return '<div class="bgp-reason bgp-reason-note">◦ ' + pH + " → no valid path</div>";
  if (dec.kind === "single") return '<div class="bgp-reason bgp-reason-note">★ ' + pH + " → <b>only path</b> (no alternatives)</div>";
  if (dec.kind === "local") return '<div class="bgp-reason bgp-reason-note">★ ' + pH + " → <b>locally originated</b> (always preferred)</div>";
  var chainHtml = xrayBgpChainHtml(dec.chain);
  if (dec.kind === "decided") {
    var op = dec.criterion.dir > 0 ? ">" : "<";
    var cmp = dec.criterion.key !== "origin" && !dec.criterion.noVal && dec.cmpVal !== null ? " (" + dec.bestVal + " " + op + " " + dec.cmpVal + ")" : "";
    if (xrayBgpBracketEnabled()) {
      var _href = xrayBgpTier3Href(p, grp);
      var _btn = '<span class="bgp-crit-btn" role="button" tabindex="0" onclick="xrayBgpToggleBracketPop(event)" onkeydown="xrayBgpBracketKey(event)">' + dec.criterion.label + "</span>";
      /* nx_bgp_see_all: OSS also shows the always-visible "See all decision steps" link under the decider (RCL (iii)) */
      var _seeAll = "";
      if (window.xrayCore) {
        var _saJa = (document.documentElement.getAttribute("lang") || "en") === "ja";
        _seeAll = '<a class="bp-more" href="' + _href + '" target="_blank" rel="noopener" onclick="event.preventDefault();event.stopPropagation();(window.xrayOpenDecisionSteps||function(h){window.open(h,\'_blank\',\'noopener\');})(this.getAttribute(\'href\'));">' + (_saJa ? "判定の全ステップを見る" : "See all decision steps") + (window.xrayDecisionStepsMark ? window.xrayDecisionStepsMark() : " ⧉") + "</a>";   /* nx_steps_in_frame */
      }
      return '<div class="bgp-reason">★ ' + pH + " → best path by " + _btn + cmp + "</div>" + chainHtml + _seeAll + xrayBgpBracketPopHtml(dec, _href);
    }
    return '<div class="bgp-reason">★ ' + pH + " → best path by <b>" + dec.criterion.label + "</b>" + cmp + "</div>" + chainHtml;
  }
  var _fr = xrayBgpFrrReason(dec, grp);   /* nx_frr_reason_small */
  if (_fr) {
    /* nx_ios_reason_label: IOS-XE prints no reason; clab-iosxe-collect.js infers one from the printed columns -> say so, not "(FRR)" */
    var _iosR = typeof window !== "undefined" && window._lastXrayState && /^ios/i.test(String(window._lastXrayState.nos || ""));
    var _frBy = _iosR ? "best path by <b>" + _fr + "</b> (inferred by network-xray from the IOS-XE table; IOS-XE does not report a reason)"
      : /^nothing left to compare$/i.test(_fr) ? "no step decided (FRR: <b>" + _fr + "</b>)" : "best path by <b>" + _fr + "</b> (FRR)";
    if (dec.kind === "medskip") return '<div class="bgp-reason bgp-reason-note">★ ' + pH + " → <b>MED not compared</b> (different neighbor AS) — " + _frBy + "</div>" + chainHtml;
    if (dec.kind === "tie") return '<div class="bgp-reason bgp-reason-note">★ ' + pH + " → all visible attributes equal — " + _frBy + "</div>" + chainHtml;
    return '<div class="bgp-reason bgp-reason-note">★ ' + pH + " → " + _frBy + "</div>" + chainHtml;
  }
  if (dec.kind === "medskip") return '<div class="bgp-reason bgp-reason-note">★ ' + pH + " → <b>MED not compared</b> (different neighbor AS) — " + _xrayBgpTieText(dec) + "</div>" + chainHtml;
  if (dec.kind === "tie") return '<div class="bgp-reason bgp-reason-note">★ ' + pH + " → all attributes equal — " + _xrayBgpTieText(dec) + "</div>" + chainHtml;
  return '<div class="bgp-reason bgp-reason-note">★ ' + pH + " → <b>no single decider</b> — lower-level tiebreak</div>" + chainHtml;
}

/* click-reveal: clicking a best (*>) row brings that prefix's Best-Path Decision to front. */
/* Mutual bring-to-front between the BGP Table and Best-Path Decision panels (a click swaps z-order). Uses setProperty(...,'important') to win over the decision panel's z-index:40!important rule. */
/* nx_simple_bgp_resync (2026-10-09): after a Standard <-> Simple switch, re-apply the BGP Table / Best-Path Decision z-order for the current mode
   (the values set while in Standard - e.g. by the focus auto-select - otherwise leave both panels under the Simple layer). */
window._nxBgpResync = function () {
  var f = window._nxBgpFront; if (!f) return;
  var bp = document.getElementById('de-bgp-panel'), dp = document.getElementById('de-bgp-decision-panel');
  var win = f === 'decision' ? dp : bp, lose = f === 'decision' ? bp : dp;
  var u = !!document.querySelector('.xray-deep-engine.xray-unified-mode');
  if (u) { if (win) win.style.setProperty('z-index', '63', 'important'); if (lose) lose.style.setProperty('z-index', '62', 'important'); }
  else if (f === 'decision') { if (win) win.style.zIndex = '60'; if (lose) lose.style.zIndex = '5'; }
  else { if (win) win.style.setProperty('z-index', '60', 'important'); if (lose) lose.style.setProperty('z-index', '5', 'important'); }
};
/* nx_panel_front_all (2026-10-13): the DeepDive panel you click comes to the front - RE, Routing table, BGP Table, Best-Path
   Decision and LSDB alike (before, only RT<->RE and BGP Table<->Decision swapped; the LSDB stayed under the BGP Table). */
(function () {
  if (typeof document === "undefined" || window._nxPanelFrontAll) return;
  window._nxPanelFrontAll = true;
  var SEL = "#de-re-panel, #de-routing-panel, #de-bgp-panel, #de-bgp-decision-panel, #de-lsdb";
  var raised = null;   /* {el, v, p}: the panel U13 raised last and its inline z-index before that */
  document.addEventListener("click", function (ev) {
    if (!ev || ev.isTrusted === false || !ev.target || !ev.target.closest) return;
    var me = ev.target.closest(SEL);
    if (!me || !me.closest(".xray-deep-engine")) return;
    setTimeout(function () {   /* after the panels' own click handlers (RT<->RE, BGP Table<->Decision) */
      try {
        /* put the panel raised before back - only if it still has the value U13 gave it (a panel's own handler may have set a
           new one since, e.g. BGP Table -> 5 when the Decision was clicked: that one is kept) */
        if (raised && raised.el && raised.el !== me && raised.el.style.getPropertyValue("z-index") === String(raised.top)) {
          if (raised.v) raised.el.style.setProperty("z-index", raised.v, raised.p); else raised.el.style.removeProperty("z-index");
        }
        if (!raised || raised.el !== me) raised = { el: me, v: me.style.getPropertyValue("z-index"), p: me.style.getPropertyPriority("z-index") };
        else { raised.v = me.style.getPropertyValue("z-index") === String(raised.top) ? raised.v : me.style.getPropertyValue("z-index"); raised.p = me.style.getPropertyPriority("z-index"); }
        var top = 0;
        document.querySelectorAll(SEL).forEach(function (p) {
          if (p === me || !p.offsetWidth || getComputedStyle(p).display === "none") return;
          var z = parseInt(getComputedStyle(p).zIndex, 10); if (!isNaN(z) && z > top) top = z;
        });
        var mine = parseInt(getComputedStyle(me).zIndex, 10);
        if (isNaN(mine) || mine <= top) { raised.top = top + 1; me.style.setProperty("z-index", String(top + 1), "important"); }
      } catch (_eNf) {}
    }, 0);
  }, true);
})();
window.xrayBgpEnsureRaise = function() {
  var bp = document.getElementById('de-bgp-panel');
  var dp = document.getElementById('de-bgp-decision-panel');
  function _deRaise(win, lose){ window._nxBgpFront = (win && win.id === 'de-bgp-decision-panel') ? 'decision' : 'table'; /* nx_simple_bgp_resync */ var _u = !!document.querySelector('.xray-deep-engine.xray-unified-mode'); /* nx_simple_bgp_zorder */ if (win) win.style.setProperty('z-index',_u?'63':'60','important'); if (lose) lose.style.setProperty('z-index',_u?'62':'5','important'); if (window._nxRelabelZ) { try { window._nxRelabelZ(); } catch (_eRz) {} } /* nx_label_z_on_raise */ }
  if (bp && !bp._deBgpRaise) { bp._deBgpRaise = true; bp.onclick = function(){ _deRaise(bp, dp); }; }
  if (dp && !dp._deDecRaise) { dp._deDecRaise = true; dp.onclick = function(){ _deRaise(dp, bp); }; }
};
window.xrayBgpShowDecision = function(pfx){
  if(!pfx) return;
  if (!window._xrayDecOnly) {   /* _xrayDecOnly = just retarget the Decision (loser / RT-row clicks) */
    if (window._xrayCf && window.xrayCfClear) window.xrayCfClear();   /* Loser-Path is ephemeral: a best-row click shows the Decision instead */
    if (!document.body.classList.contains("trace-active") && window._xrayBestArrowFor) window._xrayBestArrowFor(pfx);   /* purple arrow + prefix toward this prefix's winner */
  }
  window._xrayBgpSelPrefix = pfx;
  // nx_state_driven_tab: a prefix click means the user wants the Best-Path Decision -> switch the dual
  // right-bottom tab to Best-Path (default tab is LSDB; Best-Path is click-triggered). No-op if not dual.
  if (document.body.classList.contains('xray-de-dualbr') && typeof window.__xrayBrTab === 'function') window.__xrayBrTab('bestpath');
  var rs = window._xrayLastBgpRoutes;
  if(!Array.isArray(rs) || typeof xrayBuildBgpView!=='function') return;
  var v = xrayBuildBgpView(rs);
  var tbl=document.querySelector('.de-bgp-panel .de-bgp-table');
  if(tbl&&tbl.parentNode){var tmp=document.createElement('div');tmp.innerHTML=v.table;var nt=tmp.querySelector('table');if(nt){tbl.parentNode.replaceChild(nt,tbl); /* nx_ecmp: the ECMP legend under the table follows the table */ var _lgO=nt.parentNode.querySelector('.bgp-ecmp-legend'),_lgN=tmp.querySelector('.bgp-ecmp-legend'); if(_lgO)_lgO.parentNode.removeChild(_lgO); if(_lgN)nt.parentNode.insertBefore(_lgN,nt.nextSibling);} if(window._xrayEcmpPaintBeams)setTimeout(window._xrayEcmpPaintBeams,0);}
  if (window._xrayBgpFitPath) window._xrayBgpFitPath();   /* nx_bgp_path_sub */
  var drows=document.querySelector('.de-bgp-decision-panel .de-bgp-decision-rows'); if(drows) drows.innerHTML=v.decision||'';
  var dbox=document.getElementById('de-bgp-decision-panel');
  if(dbox&&v.decision){ window._nxBgpFront='decision'; /* nx_simple_bgp_resync */ var _uZ=!!document.querySelector('.xray-deep-engine.xray-unified-mode'); /* nx_simple_bgp_zorder */ dbox.style.display=''; var bp=document.getElementById('de-bgp-panel'); if(_uZ){ dbox.style.setProperty('z-index','63','important'); if(bp) bp.style.setProperty('z-index','62','important'); } else { dbox.style.zIndex='60'; if(bp) bp.style.zIndex='5'; } /* nx_simple_decision_z */ if (window._nxRelabelZ) { try { window._nxRelabelZ(); } catch (_eRz2) {} } /* nx_label_z_on_raise */ /* No scrollIntoView on reveal: the Decision panel is absolute within the engine, so revealing it must not scroll the page (which clipped the top). */ }
  else if(dbox){ dbox.style.display='none'; }
  if (typeof window.xrayBgpEnsureRaise === 'function') window.xrayBgpEnsureRaise();   /* mutual bring-to-front */
};
/* nx_bgp_prefixlen (2026-10-23): the collector gives prefix without length + prefixlen (FRR json). Key / show "net/len" so /24 and /25
   are two prefixes; a prefix that already has "/len" (SR Linux, recorded scenarios) is unchanged. */
function _xrayBgpKey(r) {
  var p = String((r && r.prefix) || "");
  return (p && p.indexOf("/") < 0 && r.prefixlen != null && r.prefixlen !== "") ? p + "/" + r.prefixlen : p;
}
window._xrayBgpKey = _xrayBgpKey;
/* nx_bgp_path_sub (2026-10-23): the BGP table panel has a fixed width; a long AS path used to be cut at its edge.
   After the table is drawn, if it is wider than the panel, shorten the longest Path cells to "first AS ..." one at a time
   and put the whole path on a faint full-width line under that route ("Path: ..."), until the table fits.
   A short path that fits stays as it was (one line). Runs again after each redraw, A-/A+ and a window resize. */
function _xrayBgpFitPathOnce() {   /* named apart from window._xrayBgpFitPath: a top-level function IS window._xrayBgpFitPath, and the wrapper below would call itself */
  document.querySelectorAll("#de-bgp-panel .de-bgp-table").forEach(function(tb) {
    var pn = tb.closest("#de-bgp-panel"); if (!pn) return;
    tb.querySelectorAll("tr.de-bgp-pathsub").forEach(function(r) { r.parentNode.removeChild(r); });
    tb.querySelectorAll("td.de-bgp-pathc[data-full]").forEach(function(c) { c.textContent = c.getAttribute("data-full"); c.removeAttribute("data-full"); });
    if (!pn.clientWidth) return;
    var cs = getComputedStyle(pn), inner = pn.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
    if (tb.scrollWidth <= inner + 1) return;
    var cells = Array.prototype.slice.call(tb.querySelectorAll("td.de-bgp-pathc")).filter(function(c) { return c.textContent.trim().split(/\s+/).length > 1; })
      .sort(function(a, b) { return b.textContent.length - a.textContent.length; });
    for (var i = 0; i < cells.length && tb.scrollWidth > inner + 1; i++) {
      var c = cells[i], full = c.textContent.trim(), tr = c.parentNode;
      c.setAttribute("data-full", full); c.textContent = full.split(/\s+/)[0] + " " + String.fromCharCode(8230); c.title = full;
      var sub = document.createElement("tr"); sub.className = "de-bgp-pathsub" + (tr.classList.contains("bgp-best") ? " bgp-best" : "");
      var td = document.createElement("td"); td.colSpan = tr.cells.length; td.textContent = "Path: " + full; sub.appendChild(td);
      tr.parentNode.insertBefore(sub, tr.nextSibling);
    }
  });
}
window._xrayBgpFitPath = function() { _xrayBgpFitPathOnce(); requestAnimationFrame(_xrayBgpFitPathOnce); setTimeout(_xrayBgpFitPathOnce, 350); };
window.addEventListener("resize", function() { _xrayBgpFitPathOnce(); });
/* nx_ecmp (2026-10-23): ECMP = a prefix with 2+ BGP paths FRR marks multipath (all
   installed, traffic shared), or a routing-table row with 2+ next-hops. Each path gets its own colour - the same colour in the BGP
   table row, the routing table's next-hop and the DeepDive beam of its interface - so every path reads as "used", never as a loser
   (grey) or the one best (green). ">" stays FRR's mark of the representative (the one advertised); it is not preferred. Colours
   follow the next-hop address order, so the BGP table and the routing table agree. Labs without ECMP: nothing changes. */
var _XRAY_ECMP_COLORS = ["#4dd0e1", "#ffb74d", "#f48fb1", "#a5d6a7", "#ce93d8", "#90caf9"];   /* nx_ecmp_arrows: 3rd = pink (apart from the BGP arrow purple) */
function _xrayEcmpIpNum(ip) {
  var a = String(ip || "").split(".");
  if (a.length !== 4) return Number.MAX_SAFE_INTEGER;
  return ((+a[0] * 256 + +a[1]) * 256 + +a[2]) * 256 + +a[3];
}
function _xrayEcmpColorMap(keys) {
  var u = (keys || []).filter(function (v, i, a) { return v && a.indexOf(v) === i; });
  u.sort(function (x, y) { return (_xrayEcmpIpNum(x) - _xrayEcmpIpNum(y)) || (x < y ? -1 : (x > y ? 1 : 0)); });
  var m = {};
  u.forEach(function (k, i) { m[k] = _XRAY_ECMP_COLORS[i % _XRAY_ECMP_COLORS.length]; });
  return m;
}
function _xrayEcmpOf(grp) {   // -> { next-hop: colour } when 2+ paths of this prefix are multipath, else null
  /* nx_ecmp_fix2: FRR's table json marks multipath only on the non-best equal paths -> the best joins them */
  var _anyMp = (grp || []).some(function (r) { return r && r.multipath; });
  var mp = (grp || []).filter(function (r) { return r && (r.multipath || (_anyMp && String(r.status || '').indexOf('>') !== -1)) && (r.nexthop || r.next_hop); });
  if (mp.length < 2) return null;
  return _xrayEcmpColorMap(mp.map(function (r) { return r.nexthop || r.next_hop; }));
}
function _xrayEcmpRgba(hex, a) {
  var h = String(hex || "").replace("#", "");
  if (h.length !== 6) return "transparent";
  return "rgba(" + parseInt(h.slice(0, 2), 16) + "," + parseInt(h.slice(2, 4), 16) + "," + parseInt(h.slice(4, 6), 16) + "," + a + ")";
}
function _xrayEcmpJa() { return window._xrayLang === "ja"; }
function _xrayEcmpCss() {
  if (typeof document === "undefined" || document.getElementById("nx-ecmp-css")) return;
  var st = document.createElement("style");
  st.id = "nx-ecmp-css";
  st.textContent = ".de-bgp-table tr.bgp-ecmp{cursor:pointer}" +
    ".de-bgp-table tr.bgp-ecmp td{background:var(--nx-ecmp-bg)!important;color:var(--nx-ecmp)!important}" +
    ".de-bgp-table tr.bgp-ecmp td:first-child{box-shadow:inset 3px 0 0 var(--nx-ecmp);padding-left:7px;position:relative}" +
    ".de-bgp-table tr.bgp-ecmp .bgp-st{color:inherit!important;font-weight:normal}" +
    ".de-bgp-table tr.bgp-ecmp + tr.de-bgp-pathsub td{background:transparent!important}" +   /* nx_ecmp_polish: not the best green under an ECMP row */
    ".de-bgp-table .bgp-ecmp-rep{position:absolute;left:7px;bottom:1px;padding:0 3px;border:1px solid currentColor;border-radius:3px;font-size:8px;line-height:10px;white-space:nowrap;pointer-events:none}" +
    ".de-bgp-table tr.bgp-ecmp-repd td{padding-bottom:12px!important}" +
    ".bgp-ecmp-legend{margin-top:2px;font-size:11px;color:#cfd8dc;line-height:1.45}" +
    ".bgp-ecmp-legend .bgp-ecmp-rep{display:inline-block;padding:0 3px;border:1px solid currentColor;border-radius:3px;font-size:9px;line-height:11px}" +
    ".bgp-ecmp-box{margin:6px 0 8px;padding:6px 8px;border:1px solid #9fb3c8;border-radius:4px;color:#e0f7fa;font-size:12px;line-height:1.5;background:rgba(159,179,200,.08)}" +
    ".de-rt-tbl .de-rt-nh{display:block}" +
    ".de-rt-tbl .de-rt-ecmp{display:inline-block;margin-top:1px;padding:0 5px;border:1px solid #9fb3c8;border-radius:3px;color:#cfd8dc;font-size:10px;line-height:14px}";
  document.head.appendChild(st);
}
function _xrayEcmpRowHtml(p, rt, isBest, color, cells) {
  var ja = _xrayEcmpJa(), sel = (p === window._xrayBgpSelPrefix);
  var rep = (sel && isBest) ? '<span class="bgp-ecmp-rep">' + (ja ? "代表" : "rep.") + "</span>" : "";
  return '<tr class="bgp-ecmp' + (isBest ? " bgp-best" : "") + (rep ? " bgp-ecmp-repd" : "") + '" style="--nx-ecmp:' + color + ";--nx-ecmp-bg:" + _xrayEcmpRgba(color, 0.08) + '"' +
    ' onclick="event.stopPropagation();if(window.xrayBgpShowDecision)window.xrayBgpShowDecision(' + _xrayJsArg(p) + ')">' +
    '<td><span class="bgp-st">' + (isBest ? "*&gt;" : "*=") + "</span>" + rep + "</td><td>" + _escapeHtml(p) + "</td><td>" + _escapeHtml(rt.nexthop || "") + "</td>" + cells.join("") + "</tr>";
}
function _xrayEcmpLegendHtml(selected, n, mix) {   /* nx_ecmp_polish: mix = the ECMP prefixes differ in size */
  var ja = _xrayEcmpJa(), sw = "";
  for (var i = 0; i < Math.max(2, n || 2); i++) sw += '<span style="color:' + _XRAY_ECMP_COLORS[i % _XRAY_ECMP_COLORS.length] + '">■</span> ';
  var all = mix ? (ja ? "どの経路も" : "all the paths") : (ja ? ((n || 2) === 2 ? "2 本とも" : n + " 本とも") : ((n || 2) === 2 ? "both paths" : "all " + n + " paths"));
  var head = ja ? "ECMP — " + all + "転送に使い、対等に分け合う (maximum-paths)。" : "ECMP — " + all + " forward traffic, shared equally (maximum-paths). ";
  var tail = selected
    ? (ja ? '<b>*&gt;</b> <span class="bgp-ecmp-rep">代表</span> = 隣に広告する 1 本・<b>*=</b> = 一緒に使う'
          : '<b>*&gt;</b> <span class="bgp-ecmp-rep">rep.</span> = advertised to neighbors · <b>*=</b> = also used')
    : (ja ? "行をクリックすると、どれが代表かが見える。" : "Click a row to see which one is the representative.");
  return '<div class="bgp-ecmp-legend">' + sw + (selected ? "" : head) + tail + "</div>";   /* selected: one line (the Best-Path box says the rest) */
}
function _xrayEcmpReasonHtml(p, dec, grp, cmap) {
  var ja = _xrayEcmpJa();
  var ifOf = function (nh) { try { return (typeof _xrayCfIfaceForNh === "function" && _xrayCfIfaceForNh(nh)) || ""; } catch (e) { return ""; } };
  var nhs = Object.keys(cmap);
  nhs.sort(function (x, y) { return _xrayEcmpIpNum(x) - _xrayEcmpIpNum(y); });
  var list = nhs.map(function (nh) {
    var i = ifOf(nh), label = i;
    if (!i) {
      /* nx_nbr_device_name: _xrayCfIfaceForNh only matches an IPv4 next hop to its interface by subnet - a
         fe80 (unnumbered) next hop never does, so i is "" here exactly as before this change for every
         numbered scene; only then look it up via routing_table and add the peer_links device name.
         (typeof-guarded like ifOf above: some callers VM-extract only a subset of this file's functions.) */
      try {
        var fe = typeof _xrayFe80Iface === "function" && _xrayFe80Iface(window._lastXrayState, nh);
        if (fe) { var dev = typeof _xrayIfaceDevice === "function" && _xrayIfaceDevice(window._lastXrayState, fe); label = dev ? fe + " = " + dev : fe; }
      } catch (e) {}
    }
    return '<span style="color:' + cmap[nh] + '">' + _escapeHtml(nh) + (label ? " (" + _escapeHtml(label) + ")" : "") + "</span>";
  });
  var n = list.length;
  var joined = ja ? list.join(" と ") : (n === 2 ? list.join(" and ") : list.slice(0, -1).join(", ") + " and " + list[n - 1]);
  var fr = "";
  try { fr = (typeof xrayBgpFrrReason === "function" && xrayBgpFrrReason(dec, grp)) || ""; } catch (e) { fr = ""; }
  if (/^nothing left to compare$/i.test(fr)) fr = "";
  var box = '<div class="bgp-ecmp-box">' + (ja
    ? "<b>ECMP — " + n + " 本で対等に転送</b> (maximum-paths): " + joined + " は multipath の段まで同じ。<b>&gt;</b> は代表の印で、<b>優先という意味ではない</b>。"
    : "<b>ECMP — " + n + " paths forward traffic equally</b> (maximum-paths): " + joined + " are equal up to the multipath step. <b>&gt;</b> only marks the representative — it is <b>not preferred</b>.") + "</div>";
  var by = fr
    ? (ja ? ' は <b style="color:#ffd54f">' + fr + "</b> (FRR が使った決め手) で選んだ。" : ' was picked by <b style="color:#ffd54f">' + fr + "</b> (the tie-breaker FRR reported).")
    : (ja ? " は FRR が選んだ。" : " was picked by FRR.");
  var line = '<div class="bgp-reason bgp-reason-note">★ ' + _escapeHtml(p) + (ja
    ? " → ECMP: " + n + " 本とも使う。代表 (<b>&gt;</b> = 隣に広告する 1 本)" + by
    : " → ECMP: " + (n === 2 ? "both paths are" : "all " + n + " paths are") + " used. The representative (<b>&gt;</b>, advertised to neighbors)" + by) + "</div>";
  var chain = (dec && dec.chain && typeof xrayBgpChainHtml === "function") ? xrayBgpChainHtml(dec.chain) : "";
  return box + line + chain;
}
function _xrayEcmpRtCells(r, esc) {   // routing-table row with 2+ next-hops -> the two cells (next-hops in their colours + "ECMP xN")
  var nh = (r && Array.isArray(r.nexthops)) ? r.nexthops.filter(function (h) { return h && (h.ip || h.iface); }) : [];
  if (nh.length < 2) return "";
  _xrayEcmpCss();
  var cm = _xrayEcmpColorMap(nh.map(function (h) { return h.ip || h.iface; }));
  var outs = nh.map(function (h) { return '<span class="de-rt-nh" style="color:' + cm[h.ip || h.iface] + '">→ ' + esc(h.iface || h.ip) + "</span>"; }).join("");
  return '<td class="de-rt-out">' + outs + '</td><td class="de-rt-proto">' + esc(r.protocol || "") + '<span class="de-rt-nh"><span class="de-rt-ecmp">ECMP ×' + nh.length + "</span></span></td>";
}
// The DeepDive beams (cyan lines in the cylinder) of the ECMP interfaces take the same colours. Follows the selected prefix
// (BGP row / routing-table row click), else the first ECMP row of the routing table. Cleared when there is no ECMP.
window._xrayEcmpPaintBeams = function () {
  var de = document.querySelector(".xray-deep-engine");
  if (!de) return;
  try { if (window._xrayEcmpArrows) window._xrayEcmpArrows(); } catch (e) {}   /* nx_ecmp_arrows */
  Array.prototype.forEach.call(de.querySelectorAll("[data-nx-ecmp]"), function (el) {
    el.style.removeProperty("background"); el.style.removeProperty("box-shadow"); el.style.removeProperty("color"); el.removeAttribute("data-nx-ecmp");
  });
  var s = window._lastXrayState, rt = (s && s.routing_table) || [];
  var want = window._xrayBgpSelPrefix || (window._xrayRtSel && window._xrayRtSel.prefix) || "";
  var rows = rt.filter(function (r) { return r && r.selected !== false && Array.isArray(r.nexthops) && r.nexthops.length > 1; });
  var row = rows.filter(function (r) { return r.prefix === want; })[0] || rows[0];
  if (!row) return;
  var cm = _xrayEcmpColorMap(row.nexthops.map(function (h) { return h.ip || h.iface; }));
  var byIf = {};
  row.nexthops.forEach(function (h) { if (h && h.iface) byIf[h.iface] = cm[h.ip || h.iface]; });
  var paint = function (beam, label, c) {
    if (beam) { beam.style.setProperty("background", c, "important"); beam.style.setProperty("box-shadow", "0 0 6px " + c, "important"); beam.setAttribute("data-nx-ecmp", "1"); }
    if (label) { label.style.setProperty("color", c, "important"); label.setAttribute("data-nx-ecmp", "1"); }
  };
  ["in", "out"].forEach(function (side) {
    var lb = de.querySelector(".de-label." + side);
    var ifn = lb ? String(lb.textContent || "").split(" - ")[0].trim() : "";
    if (ifn && byIf[ifn]) paint(de.querySelector(".de-beam." + side), lb, byIf[ifn]);
  });
  Array.prototype.forEach.call(de.querySelectorAll(".de-x[data-iface]"), function (x) {
    var ifn = x.getAttribute("data-iface"), c = byIf[ifn];
    if (!c) return;
    var lb = x.querySelector(".de-x-label") || de.querySelector('.de-x-label[data-iface="' + ifn + '"]');
    paint(x.querySelector(".de-x-beam"), lb, c);
  });
};
// nx_ecmp_arrows (2026-10-26): ECMP = one forward arrow per equal-cost path, in the same colours as the BGP table, the
// routing table and the beams. Shown while the selected prefix has 2+ next-hops and no Loser-Path / best-path badge is
// open; the single forward arrow is hidden meanwhile (visibility only) and comes back when the selection is no longer ECMP. BGP only: the
// representative path (*>) gets a small "rep." tag at its arrow head, like the table (OSPF has no representative).
// Drawn from xrayCfDraw (every arrow redraw) and from the beam repaint, so a beam restyle cannot leave a stale arrow.
window._xrayEcmpArrows = function () {
  var de = typeof document !== "undefined" && document.querySelector(".xray-deep-engine");
  if (!de || !de._deFlow || !de._deCfGeom) return;
  var flow = de._deFlow, g = de._deCfGeom, C = g.C, q = g.q, fb = flow.querySelector(".de-fwd-b");
  var old = flow.querySelectorAll(".de-fwd-ecmp");
  for (var i = 0; i < old.length; i++) old[i].parentNode.removeChild(old[i]);
  var restore = function () { if (fb) fb.style.visibility = ""; };   // hidden by visibility only: the frame redraw owns display
  var s = window._lastXrayState, rt = (s && s.routing_table) || [];
  var want = (window._xrayRtSel && window._xrayRtSel.prefix) || window._xrayBgpSelPrefix || "";
  var row = want ? rt.filter(function (r) { return r && r.prefix === want && r.selected !== false && Array.isArray(r.nexthops) && r.nexthops.length > 1; })[0] : null;
  var fbOn = !!fb && getComputedStyle(fb).display !== "none";   // the frame's own decision and CSS hides, not ours
  if (!row || !fbOn || window._xrayCf || document.body.classList.contains("trace-active")) { restore(); return; }
  var pts = [], seen = {};
  for (var k = 0; k < row.nexthops.length; k++) {
    var h = row.nexthops[k], sd = h && h.ip ? _xrayCfSideForNh(h.ip) : null;
    var pt = !sd ? null : (sd.indexOf("if:") === 0 ? (g.X && g.X[sd.slice(3)]) : (sd === "left" ? g.L : g.R));
    if (!pt) { restore(); return; }   // a path we cannot place -> keep the single arrow
    var pk = pt[0].toFixed(0) + "," + pt[1].toFixed(0);
    if (seen[pk]) { restore(); return; }   // two paths on the same end point would draw one arrow
    seen[pk] = 1;
    pts.push({ ip: h.ip, pt: pt });
  }
  var cm = _xrayEcmpColorMap(row.nexthops.map(function (x) { return x.ip || x.iface; }));
  var NS = "http://www.w3.org/2000/svg", defs = flow.querySelector("defs");
  if (!defs) { defs = document.createElementNS(NS, "defs"); flow.insertBefore(defs, flow.firstChild); }
  var mk = function (tag, a) { var e = document.createElementNS(NS, tag); for (var n in a) e.setAttribute(n, a[n]); return e; };
  // Arrow head: a little way down the path's own beam, so parallel links to the same peer (whose end points sit close
  // together) still show separate heads. The beam is located like the beam repaint does (in/out label, else the extra
  // link); without a beam the head stops at 90% of the end point, as the Loser-Path arrow does.
  var dr = de.getBoundingClientRect(), ks = dr.width ? de.offsetWidth / dr.width : 1;
  var beamOf = function (ifn) {
    var b = null;
    ["in", "out"].forEach(function (sd) { var lb = de.querySelector(".de-label." + sd); if (!b && lb && String(lb.textContent || "").split(" - ")[0].trim() === ifn) b = de.querySelector(".de-beam." + sd); });
    if (!b) { var x = de.querySelector('.de-x[data-iface="' + ifn + '"]'); if (x) b = x.querySelector(".de-x-beam"); }
    return b;
  };
  var headOf = function (h, pt) {
    var b = h.iface && beamOf(h.iface), r = b && b.getBoundingClientRect();
    if (r && r.width + r.height > 4) {
      var cs = [[r.left, r.top], [r.right, r.top], [r.left, r.bottom], [r.right, r.bottom]].map(function (c) { return [(c[0] - dr.left) * ks, (c[1] - dr.top) * ks]; });
      var dist = function (c) { return Math.hypot(c[0] - pt[0], c[1] - pt[1]); };
      var near = cs.slice().sort(function (a, b2) { return dist(a) - dist(b2); })[0], far = cs.slice().sort(function (a, b2) { return dist(b2) - dist(a); })[0];
      var lv = Math.hypot(far[0] - near[0], far[1] - near[1]);
      if (lv > 20) { var D = Math.min(100, lv * 0.45); return [near[0] + (far[0] - near[0]) / lv * D, near[1] + (far[1] - near[1]) / lv * D]; }
    }
    return [C[0] + (pt[0] - C[0]) * 0.90, C[1] + (pt[1] - C[1]) * 0.90];
  };
  var tips = {};
  pts.forEach(function (p, j) {
    var col = cm[p.ip] || _XRAY_ECMP_COLORS[j % _XRAY_ECMP_COLORS.length], id = "de-fwd-ecmp-head-" + j;
    var m = mk("marker", { id: id, "class": "de-fwd-ecmp", markerWidth: 7, markerHeight: 6, refX: 5, refY: 3, orient: "auto" });
    m.appendChild(mk("polygon", { points: "0 0,7 3,0 6", fill: col }));
    defs.appendChild(m);
    var hd = headOf(row.nexthops.filter(function (x) { return x.ip === p.ip; })[0] || {}, p.pt), ax = hd[0], ay = hd[1];
    flow.appendChild(mk("path", { "class": "de-fwd-ecmp", d: q(C, [(C[0] + ax) / 2, (C[1] + ay) / 2], [ax, ay]), fill: "none", stroke: col,
      "stroke-width": 3, "stroke-linecap": "round", opacity: 0.92, "marker-end": "url(#" + id + ")" }));
    tips[p.ip] = { x: ax, y: ay, col: col };
  });
  if (fb) fb.style.visibility = "hidden";
  if (s && (s.protocol === "bgp" || s.bgp_configured)) {
    var grp = (window._xrayLastBgpRoutes || []).filter(function (r) { return r && _xrayBgpKey(r) === want; });
    var best = grp.filter(function (r) { return (r.status || "").indexOf(">") !== -1 || r.best; })[0];
    var tp = best && tips[best.nexthop || best.next_hop];
    if (tp) {
      var left = tp.x < C[0];
      var t = mk("text", { "class": "de-fwd-ecmp", "text-anchor": left ? "end" : "start", x: (tp.x + (left ? -9 : 9)).toFixed(1), y: (tp.y - 2).toFixed(1), fill: tp.col,
        style: "font:600 10px ui-monospace,SFMono-Regular,Menlo,monospace;paint-order:stroke;stroke:rgba(0,12,18,0.9);stroke-width:3px" });
      t.textContent = _xrayEcmpJa() ? "代表" : "rep.";
      flow.appendChild(t);
    }
  }
};
/* nx_vrf_view (2026-10-26): a router with VRFs = one VRF at a time in the Routing table, the BGP Table (+ Best-Path / ECMP /
   Loser-Path, which group by prefix) and the LSDB; a small "VRF" bar on the Routing table and the BGP Table switches it. The same
   prefix can sit in two VRFs (multi-VRF labs reuse addresses), so mixing them in one table would merge two different routes.
   Interfaces, neighbors and the links stay whole (they are the router's, each tagged with its VRF). The first VRF shown is the
   one whose BGP table has routes (default first), else the default. A state with one VRF (or none) passes through unchanged. */
function _xrayVrfOf(r) { return (r && r.vrf) ? String(r.vrf) : "default"; }
function _xrayVrfList(s) {
  var seen = {}, out = [];
  ["bgp_routes", "routing_table", "bgp_neighbors", "ospf_neighbors"].forEach(function (k) {
    (Array.isArray(s[k]) ? s[k] : []).forEach(function (r) { var v = _xrayVrfOf(r); if (!seen[v]) { seen[v] = 1; out.push(v); } });
  });
  out = out.filter(function (v) {   // the management VRF ("mgmt", netlab's FRR) is not part of the lab: no button unless BGP / OSPF runs in it
    return v !== "mgmt" || ["bgp_routes", "bgp_neighbors", "ospf_neighbors"].some(function (k) { return (s[k] || []).some(function (r) { return _xrayVrfOf(r) === v; }); });
  });
  return out.sort(function (a, b) { return a === "default" ? -1 : b === "default" ? 1 : (a < b ? -1 : a > b ? 1 : 0); });
}
window._xrayVrfView = function (s) {
  if (!s || typeof s !== "object") return s;
  if (s._nxVrfSrc) s = s._nxVrfSrc;   // a view handed back in (re-apply of _lastXrayState) -> start again from the whole state
  var vs = _xrayVrfList(s);
  window._xrayVrfs = vs;
  if (vs.length < 2) { window._xrayVrfCur = ""; return s; }
  var cur = window._xrayVrfSel;
  if (vs.indexOf(cur) < 0) {
    /* a VRF with BGP sessions first (default first): its own originated routes alone (e.g. a loopback in the default VRF of a
       PE whose peers all sit in VRFs) do not make it the one to show; then a VRF with BGP routes; then the default */
    var has = function (k) { return vs.filter(function (v) { return (s[k] || []).some(function (r) { return _xrayVrfOf(r) === v; }); }); };
    cur = has("bgp_neighbors")[0] || has("bgp_routes")[0] || "default";
    if (vs.indexOf(cur) < 0) cur = vs[0];
  }
  window._xrayVrfCur = cur;
  var on = function (r) { return _xrayVrfOf(r) === cur; };
  var o = {};
  Object.keys(s).forEach(function (k) { o[k] = s[k]; });
  if (Array.isArray(s.bgp_routes)) o.bgp_routes = s.bgp_routes.filter(on);
  if (Array.isArray(s.routing_table)) o.routing_table = s.routing_table.filter(on);
  if (Array.isArray(s.lsdb_prefixes)) o.lsdb_prefixes = s.lsdb_prefixes.filter(on);
  if (Array.isArray(s.bgp_routes) && s.pfx_rcvd != null) {   // Prefixes received of the VRF shown (the collector's rule: learned from a peer, once per prefix)
    var seen = {};
    o.bgp_routes.forEach(function (r) { if (r.next_hop && r.next_hop !== "0.0.0.0") seen[r.prefix + "/" + (r.prefixlen != null ? r.prefixlen : "")] = 1; });
    o.pfx_rcvd = Object.keys(seen).length;
  }
  /* the forward arrow follows a route of the VRF shown: keep the collector's target when it is in this VRF, else the first
     learned route of this VRF (a /32 first), as the collector picks one */
  var rr = s.route_resolution || {}, rt = o.routing_table || [];
  var inCur = rr.matched_prefix && rt.some(function (r) { return r.prefix === rr.matched_prefix && r.selected !== false &&
    (rr.next_hop ? r.next_hop === rr.next_hop : (!rr.out_iface || r.out_iface === rr.out_iface)); });   // the same prefix in another VRF is another route
  if (!inCur && Array.isArray(s.routing_table)) {
    var lr = rt.filter(function (r) { return r.selected !== false && r.next_hop && !/^(connected|local|kernel)$/.test(r.protocol || ""); });
    var ch = lr.filter(function (r) { return /\/(32|128)$/.test(r.prefix); })[0] || lr[0];
    o.route_resolution = ch ? { target: String(ch.prefix).split("/")[0], resolved: true, protocol: ch.protocol || "", out_iface: ch.out_iface || "",
      next_hop: ch.next_hop || "", matched_prefix: ch.prefix } : { target: "", resolved: false, protocol: "", out_iface: "", next_hop: "", matched_prefix: "" };
  }
  try { Object.defineProperty(o, "_nxVrfSrc", { value: s, enumerable: false }); } catch (e) {}
  return o;
};
window.xrayVrfPick = function (v, ev) {
  if (ev && ev.stopPropagation) ev.stopPropagation();
  if (!v || v === window._xrayVrfCur || document.body.classList.contains("trace-active")) return;
  window._xrayVrfSel = v;
  window._xrayRtSel = null; window._xrayBgpSelPrefix = null;   // a prefix picked in the other VRF means nothing here
  if (window.xrayCfClear) { window._xrayCfQuiet = true; try { window.xrayCfClear(); } finally { window._xrayCfQuiet = false; } }
  if (window._xrayDecisionHide) window._xrayDecisionHide();
  var s = window._lastXrayState;
  if (s && window.applyXrayState) window.applyXrayState(s._nxVrfSrc || s);
};
function _xrayVrfBarHtml() {
  var vs = window._xrayVrfs || [], cur = window._xrayVrfCur;
  if (vs.length < 2 || !cur) return "";
  var ja = (typeof _xrayEcmpJa === "function") && _xrayEcmpJa();
  return '<span class="nx-vrf-lbl">VRF</span>' + vs.map(function (v) {
    var e = _escapeHtml(v);
    return '<button type="button" class="nx-vrf-chip' + (v === cur ? " on" : "") + '" data-vrf="' + e + '" onclick="xrayVrfPick(this.getAttribute(\'data-vrf\'),event)"'
      + ' title="' + (ja ? "この VRF の表を見る" : "Show this VRF's tables") + '">' + e + "</button>";
  }).join("");
}
window._xrayVrfBarSync = function () {
  if (typeof document === "undefined") return;
  if (!document.getElementById("nx-vrf-css")) {
    var st = document.createElement("style"); st.id = "nx-vrf-css";
    st.textContent = ".xray-deep-engine .nx-vrf-bar{display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin:2px 0 4px;font:600 10px ui-monospace,SFMono-Regular,Menlo,monospace;pointer-events:auto}"
      + ".xray-deep-engine .nx-vrf-lbl{color:#8a97a6;margin-right:2px}"
      + ".xray-deep-engine .nx-vrf-chip{pointer-events:auto!important;cursor:pointer;padding:0 6px;line-height:15px;border:1px solid rgba(138,151,166,.55);border-radius:8px;background:transparent;color:#9fb3c8;font:inherit}"
      + ".xray-deep-engine .nx-vrf-chip.on{border-color:#ffd54f;color:#ffd54f;background:rgba(255,213,79,.12)}";
    document.head.appendChild(st);
  }
  var html = _xrayVrfBarHtml();
  [["de-routing-panel", ".de-rt-hd"], ["de-bgp-panel", ".de-title"]].forEach(function (pr) {
    var pn = document.getElementById(pr[0]); if (!pn) return;
    var bar = pn.querySelector(".nx-vrf-bar");
    if (!html) { if (bar) bar.parentNode.removeChild(bar); return; }
    var hd = pn.querySelector(pr[1]); if (!hd) return;
    if (!bar) { bar = document.createElement("div"); bar.className = "nx-vrf-bar"; }
    if (bar.previousElementSibling !== hd) hd.parentNode.insertBefore(bar, hd.nextSibling);
    if (bar.innerHTML !== html) bar.innerHTML = html;
  });
  var bt = document.querySelector("#de-bgp-panel .de-title");
  if (bt) {
    var sp = bt.querySelector(".nx-vrf-ttl"), txt = html ? " \u2014 vrf " + window._xrayVrfCur : "";
    if (!txt) { if (sp) sp.parentNode.removeChild(sp); }
    else {
      if (!sp) { sp = document.createElement("span"); sp.className = "nx-vrf-ttl"; sp.style.color = "#ffd54f"; bt.insertBefore(sp, bt.querySelector("[class*='fs-ctl']")); }
      if (sp.textContent !== txt) sp.textContent = txt;
    }
  }
};
/* nx_bgp_table_data: the BGP table's content as plain data (groups in display order, each with its decision,
   ECMP map and per-row display values) - internal use (gate tests, future tooling) only. xrayBuildBgpView, the
   function every caller uses, reads it to build the same HTML as before; nothing here is unified with api.js or
   node-panel.js (each keeps its own answer - that is a later step, not this one). */
function _xrayBgpTableData(routes) {
  if (Array.isArray(routes)) routes.forEach(function(r){ if (r && (r.locprf === undefined || r.locprf === null || r.locprf === '') && r.local_pref !== undefined && r.local_pref !== null && r.local_pref !== '') r.locprf = String(r.local_pref); });
  if (Array.isArray(routes)) routes.forEach(function(r){ if (r && !r.nexthop && r.next_hop) r.nexthop = r.next_hop; });
  window._xrayLastBgpRoutes = routes;   // kept for other code that reads the last BGP routes shown; unchanged by this split
  var order = [], groups = {};
  var noMet = routes.every(function(r) { return !(r && r.metric); });
  routes.forEach(function(r) {
    var p = _xrayBgpKey(r);
    if (!groups[p]) { groups[p] = []; order.push(p); }
    groups[p].push(r);
  });
  var out = { noMet: noMet, order: order, groups: {} };
  order.forEach(function(p) {
    var grp = groups[p];
    var nxOk = grp.filter(function(r) { return !(r && r.valid === false); }), nxBad = grp.filter(function(r) { return r && r.valid === false; });
    var dec = nxOk.length ? xrayBgpDecision(nxOk) : { kind: "nobest" };   /* nx_bgp_all_invalid: say "no valid path", not silence, when every route here is invalid */
    var cfBest = grp.filter(function(r) { return (r.status || "").indexOf(">") !== -1; })[0], cfBestNh = cfBest ? (cfBest.nexthop || "") : "";
    var decCol = dec && dec.kind === "decided" ? dec.col : null;
    var ecmp = _xrayEcmpOf(grp);
    var rows = grp.map(function(rt) {
      var st = rt.status || "";
      var isBest = st.indexOf(">") !== -1;
      var w = rt.weight === 0 || rt.weight ? rt.weight : "";
      var pathDisp = (rt.as_path || "") + (rt.origin ? (rt.as_path ? " " : "") + rt.origin : "");
      var locprfShown = (rt.locprf || "") !== "" ? rt.locprf : null;
      return { route: rt, status: st, isBest: isBest, weightDisp: w, pathDisp: pathDisp, locprfShown: locprfShown };
    });
    out.groups[p] = { grp: grp, nxOk: nxOk, nxBad: nxBad, dec: dec, decCol: decCol, cfBestNh: cfBestNh, ecmp: ecmp, rows: rows };
  });
  return out;
}
function xrayBuildBgpView(routes) {
  if (typeof document !== "undefined" && document.head && !document.getElementById("nx-bgp-invalid-css")) {   /* nx_bgp_invalid_view */
    var _nxS = document.createElement("style"); _nxS.id = "nx-bgp-invalid-css";
    _nxS.textContent = ".de-bgp-table tr[data-nx-invalid]{cursor:pointer}.de-bgp-table tr[data-nx-invalid] td{color:#ff9e9e;background:rgba(255,82,82,.10)}.nx-bgp-invalid-note{color:#ff8a80}";
    document.head.appendChild(_nxS);
  }
  var data = _xrayBgpTableData(routes);
  var _noMet = data.noMet;
  var html = '<table class="de-bgp-table"><thead><tr>' + "<th>St</th><th>Network</th><th>Next-Hop</th>" + (_noMet ? "" : "<th>Metric</th>") + "<th>LocPrf</th><th>Weight</th><th>Path</th>" + "</tr></thead><tbody>";
  var reasons = "";
  var _anyEcmp = "", _ecmpN = 0, _ecmpMix = false;   /* nx_ecmp (+ nx_ecmp_polish: _ecmpMix) */
  data.order.forEach(function(p) {
    var g = data.groups[p];
    var _nxOk = g.nxOk, _nxBad = g.nxBad, dec = g.dec, decCol = g.decCol, _cfBestNh = g.cfBestNh, _ecmp = g.ecmp;
    window._xrayCfRows = window._xrayCfRows || {};
    if (window._xrayCf && window._xrayCf.kind === "loser" && window._xrayCf.pfx === p && window._xrayCf.bestNh !== _cfBestNh) setTimeout(function() { if (window.xrayCfClear) window.xrayCfClear(); }, 0);
    if (_ecmp) { _xrayEcmpCss(); var _ecK = Object.keys(_ecmp).length; if (_ecmpN && _ecmpN !== _ecK) _ecmpMix = true; _ecmpN = Math.max(_ecmpN, _ecK); if (p === window._xrayBgpSelPrefix) _anyEcmp = "sel"; else if (!_anyEcmp) _anyEcmp = "on"; }
    g.rows.forEach(function(rowData) {
      var rt = rowData.route;
      var st = rowData.status;
      var isBest = rowData.isBest;
      var w = rowData.weightDisp;
      var pathDisp = rowData.pathDisp;
      var lpDisp = rowData.locprfShown != null ? _escapeHtml(rowData.locprfShown) : '<span class="bgp-default">100</span>';
      function cell(colName, val) {   /* nx_bgp_path_sub: the Path cell is marked for _xrayBgpFitPath; Metric left out when empty for every route */
        if (colName === "metric" && _noMet) return "";
        var _c = (isBest && decCol === colName ? "bgp-decider" : "") + (colName === "path" ? " de-bgp-pathc" : "");
        return "<td" + (_c.trim() ? ' class="' + _c.trim() + '"' : "") + ">" + val + "</td>";
      }
      var _cfTr = "";
      if (!isBest && rt.valid !== false && dec && dec.kind === "decided" && dec.criterion && rt.nexthop && !(_ecmp && _ecmp[rt.nexthop])) {   /* nx_bgp_invalid_view: an unusable path is not a loser */   /* nx_ecmp: a multipath path is not a loser */
        window._xrayCfRows[p + "|" + rt.nexthop] = { reason: dec.criterion.label + " " + dec.cmpVal + " " + (dec.criterion.dir > 0 ? "<" : ">") + " " + dec.bestVal + " \u2715", bestNh: _cfBestNh };
        var _cfOn = window._xrayCf && window._xrayCf.kind === "loser" && window._xrayCf.pfx === p && window._xrayCf.nh === rt.nexthop;
        _cfTr = ' class="de-bgp-loser' + (_cfOn ? ' cf-on' : '') + '" onclick="event.stopPropagation();if(window.xrayCfToggle)window.xrayCfToggle(this,' + _xrayJsArg(p) + ',' + _xrayJsArg(rt.nexthop) + ')"';
      }
      var _nxRow = (_ecmp && _ecmp[rt.nexthop]) ? _xrayEcmpRowHtml(p, rt, isBest, _ecmp[rt.nexthop], [cell("metric", _escapeHtml(rt.metric || "")), cell("locprf", lpDisp), cell("weight", _escapeHtml(w)), cell("path", _escapeHtml(pathDisp))]) : "<tr" + (isBest ? ' class="bgp-best' + (p === window._xrayBgpSelPrefix ? ' de-bgp-pfx-active' : '') + '"' + ' onclick="event.stopPropagation();if(window.xrayBgpShowDecision)window.xrayBgpShowDecision(' + _xrayJsArg(p) + ')"' : _cfTr) + ">" + '<td><span class="bgp-st">' + _escapeHtml(st) + "</span></td>" + "<td>" + _escapeHtml(p) + "</td>" + "<td>" + _escapeHtml(rt.nexthop || "") + "</td>" + cell("metric", _escapeHtml(rt.metric || "")) + cell("locprf", lpDisp) + cell("weight", _escapeHtml(w)) + cell("path", _escapeHtml(pathDisp)) + "</tr>";   /* nx_bgp_invalid_view: mark an unusable path's row */
      if (rt.valid === false) {   /* nx_bgp_invalid_final (10-30 owner): pale red, St as the router prints it, click -> the reason card */
        _nxRow = _nxRow.replace(/^<tr/, function () { return '<tr data-nx-invalid="1" onclick="event.stopPropagation();if(window.xrayBgpShowDecision)window.xrayBgpShowDecision(' + _xrayJsArg(p) + ')"'; });
        if (rt.status_raw != null) _nxRow = _nxRow.replace('<span class="bgp-st">' + _escapeHtml(st) + '</span>', '<span class="bgp-st">' + String(rt.status_raw).replace(/[<>&"]/g, '') + '</span>');
      }
      html += _nxRow;
    });
    if (p === window._xrayBgpSelPrefix) {   /* nx_bgp_invalid_view: reason from the usable paths + one line per unusable path */
      var _nxJa = (document.documentElement.getAttribute("lang") || "en") === "ja" || window._xrayLang === "ja";
      if (dec && dec.kind === "single" && _nxBad.length) reasons += '<div class="bgp-reason bgp-reason-note">★ ' + _escapeHtml(p) + ' → <b>' + (_nxJa ? '使える道は 1 本だけ' : 'only usable path') + '</b></div>';
      else if (dec) reasons += xrayBgpReasonHtml(p, dec, _nxOk);
      else if (_nxBad.length) reasons += '<div class="bgp-reason bgp-reason-note">◦ ' + _escapeHtml(p) + ' → ' + (_nxJa ? '使える道が無い' : 'no usable path') + '</div>';
      /* nx_damp_exclude: a damped path is not "next hop unreachable" (it is reachable - FRR is holding it down for
         flapping), so it gets its own wording; everything else keeps the unreachable-next-hop text as before. */
      _nxBad.forEach(function(r) { reasons += '<div class="bgp-reason bgp-reason-note nx-bgp-invalid-note">✕ ' + _escapeHtml(p) + ' via ' + String(r.nexthop || '?').replace(/[<>&"]/g, '') + ' → ' + (r.damped ? (_nxJa ? '使えない (フラッピングで抑制中 / damped)' : 'not usable (suppressed by dampening)') : (_nxJa ? '使えない (next hop に届かない)' : 'not usable (next hop unreachable)')) + '</div>'; });
    }   /* decision only for the currently selected prefix (hidden by default) */
  });
  html += "</tbody></table>";
  if (_anyEcmp) html += _xrayEcmpLegendHtml(_anyEcmp === "sel", _ecmpN, _ecmpMix);   /* nx_ecmp */
  if (reasons) reasons += '<div class="bgp-legend">Best-path order: Weight → LocPrf → AS-Path → Origin → MED → eBGP &gt; iBGP</div>';
  return {
    table: html,
    decision: reasons
  };
}

function _xrayInitTriangleTools(config) {
  var _mainEl = document.querySelector(".main");
  var qid = config.id || "q6";
  var mode = config.lab_mode || "troubleshoot";
  var nodes = config.nodes || [];
  var capture = config.capture || {};
  var pingDst = capture.ping_dst || "3.3.3.3";
  var pingSrc = capture.ping_src || "r1";
  if (!document.getElementById("tri-tools-css")) {
    var css = document.createElement("style");
    css.id = "tri-tools-css";
    css.textContent = ".panels-row{display:flex;gap:16px;margin-top:16px;flex-wrap:wrap}" + ".panels-row>.capture-panel{flex:2;min-width:300px;margin-top:0;order:0!important}" + ".neighbor-panel{flex:1;min-width:220px;background:var(--rc-capt-bg,#1a2530);border-radius:8px;border:1px solid var(--rc-capt-border,#37474f);padding:16px;order:1!important}" + ".neighbor-panel h3{margin:0 0 12px 0;font-size:15px;color:var(--rc-accent,#4dd0e1)}" + ".nb-pair{display:flex;align-items:center;gap:8px;padding:8px 10px;margin:4px 0;border-radius:6px;background:rgba(0,0,0,0.2);font-size:14px;font-weight:bold}" + ".nb-pair .nb-label{flex:1;color:#b0bec5}" + ".nb-pair .nb-state{padding:3px 10px;border-radius:4px;font-size:12px;font-weight:bold}" + ".nb-state.full{background:rgba(102,187,106,0.2);color:#66bb6a;border:1px solid #66bb6a}" + ".nb-state.down{background:rgba(239,83,80,0.2);color:#ef5350;border:1px solid #ef5350}" + ".nb-state.init{background:rgba(255,183,77,0.2);color:#ffb74d;border:1px solid #ffb74d}" + ".nb-insight{margin-top:10px;padding:8px;border-radius:4px;font-size:12px;color:#ffb74d;background:rgba(255,183,77,0.08);border:1px solid rgba(255,183,77,0.2);display:none}" + ".topo-link-row{display:flex;gap:20px;align-items:stretch;margin-top:16px}" + ".topo-link-row>.topology{flex:2;min-width:0;margin-top:0;order:0!important}" + ".topo-link-row>.link-status{flex:1;min-width:220px;margin-top:0;display:flex;flex-direction:column;background:var(--rc-capt-bg,#1a2530);border-radius:8px;border:1px solid var(--rc-capt-border,#37474f);padding:16px;order:1!important}" + ".topo-link-row>.link-status .link-controls{margin-top:auto}" + "@media(max-width:800px){.topo-link-row{flex-direction:column}.topo-link-row>.topology,.topo-link-row>.link-status{flex:none;width:100%}}" + ".link-status h3{margin:0 0 12px 0;font-size:15px;color:var(--rc-accent,#4dd0e1)}" + ".link-row{display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid rgba(255,255,255,0.05);font-size:13px}" + ".link-row:last-of-type{border-bottom:none}" + ".link-name{min-width:140px;color:#b0bec5;font-family:monospace;font-size:12px}" + ".link-indicator{font-size:14px;font-weight:bold;min-width:60px}" + ".link-indicator.up{color:#66bb6a}" + ".link-indicator.down{color:#ef5350}" + ".link-indicator.unknown{color:#78909c}" + ".link-ping-rtt{font-size:11px;color:#90a4ae;font-family:monospace}" + ".ping-dots{display:grid;grid-template-columns:repeat(10,22px);gap:5px;margin-top:10px;padding:6px 0}" + ".ping-dot{width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:bold;border:2px solid #444;background:rgba(0,0,0,0.2);transition:all 0.3s}" + ".ping-dot.ok{border-color:#66bb6a;color:#66bb6a;background:rgba(102,187,106,0.1)}" + ".ping-dot.fail{border-color:#ef5350;color:#ef5350;background:rgba(239,83,80,0.1)}" + ".link-controls{margin-top:12px;display:flex;gap:8px;align-items:center}" + ".shutdown-btn{padding:8px 16px;background:rgba(231,76,60,0.15);border:1px solid #e74c3c;border-radius:6px;color:#e74c3c;cursor:pointer;font-size:13px;font-weight:bold;transition:all 0.2s}" + ".shutdown-btn:hover{background:#e74c3c;color:#fff}" + ".shutdown-btn.restore{background:rgba(39,174,96,0.15);border-color:#27ae60;color:#27ae60}" + ".shutdown-btn.restore:hover{background:#27ae60;color:#fff}" + ".check-progress{position:fixed;top:0;left:0;right:0;z-index:8600;background:rgba(26,26,46,0.85);backdrop-filter:blur(6px);border-bottom:2px solid var(--rc-accent,#4dd0e1);padding:10px 20px;display:none;flex-wrap:wrap;align-items:center;gap:8px}" + ".check-progress.show{display:flex}" + ".check-dimmer{display:none;position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.3);z-index:8500}" + ".check-dimmer.show{display:block}" + ".check-step{padding:6px 14px;border-radius:20px;font-size:12px;font-weight:bold;background:#263238;color:#78909c;transition:all 0.5s}" + ".check-step.active{background:rgba(0,172,193,0.2);color:#00acc1;animation:checkPulse 1s ease-in-out infinite}" + ".check-step.pass{background:rgba(102,187,106,0.2);color:#66bb6a}" + ".check-step.fail{background:rgba(239,83,80,0.2);color:#ef5350}" + ".check-step.step-collapsed{display:none}" + ".check-step-ellipsis{padding:6px 4px;color:#78909c;font-size:14px;letter-spacing:1px;align-self:center}" + ".check-phase-msg{font-size:13px;color:#b0bec5;margin-left:auto}" + "@keyframes checkPulse{0%{box-shadow:0 0 0 0 rgba(0,172,193,0.4)}70%{box-shadow:0 0 0 8px rgba(0,172,193,0)}100%{box-shadow:0 0 0 0 rgba(0,172,193,0)}}";
    document.head.appendChild(css);
  }
  var capPanel = document.getElementById("capture-panel");
  if (capPanel) {
    var row = document.createElement("div");
    row.className = "panels-row";
    row.id = "panels-row";
    row.style.order = capPanel.style.order || "3";
    capPanel.parentNode.insertBefore(row, capPanel);
    row.appendChild(capPanel);
    capPanel.style.order = "0";
    var _showNeighbor = !(config.xray && config.xray.show_neighbor === false);
    if (_showNeighbor) {
      var nbPanel = document.createElement("div");
      nbPanel.className = "neighbor-panel";
      nbPanel.id = "neighbor-panel";
      nbPanel.innerHTML = "<h3>OSPF Neighbor State</h3>" + '<div id="nb-pairs" style="color:#78909c;font-size:13px">確認中...</div>' + '<div class="nb-insight" id="nb-insight"></div>';
      row.appendChild(nbPanel);
      window._nbPolling = false;
      window._nbPollTimer = setInterval(function() {
        if (document.body.classList.contains("is-xray-deep")) return;
        if (!window._nbPolling) _pollNeighborStatus(qid);
      }, 5e3);
      _pollNeighborStatus(qid);
    }
  }
  var topoSection = document.getElementById("topology-section") || document.querySelector(".topology");
  if (topoSection) {
    var topoRow = document.createElement("div");
    topoRow.className = "topo-link-row";
    topoRow.id = "topo-link-row";
    topoRow.style.order = topoSection.style.order || "1";
    topoSection.parentNode.insertBefore(topoRow, topoSection);
    topoRow.appendChild(topoSection);
    topoSection.style.order = "0";
    var _cfShutdown = config.check_flow && config.check_flow.shutdown_link || null;
    var _shutdownBtnHtml = "";
    if (_cfShutdown && _cfShutdown.label) {
      _shutdownBtnHtml = '<button class="shutdown-btn" id="shutdown-btn" onclick="_triShutdownDirect(' + _xrayJsArg(qid) + ')">' + _escapeHtml(_cfShutdown.label) + "</button>";   /* nx_tri_tools_escape */
    }
    var linkCard = document.createElement("div");
    linkCard.className = "link-status";
    linkCard.id = "link-status";
    linkCard.innerHTML = "<h3>リンク状態</h3>" + '<div class="link-row"><span class="link-name">r1 ── r3 (直通)</span><span class="link-indicator unknown" id="link-r1-r3">確認中...</span></div>' + '<div class="link-row"><span class="link-name">r1 ── r2</span><span class="link-indicator unknown" id="link-r1-r2">確認中...</span></div>' + '<div class="link-row"><span class="link-name">r2 ── r3</span><span class="link-indicator unknown" id="link-r2-r3">確認中...</span></div>' + '<div class="link-row"><span class="link-name">r1: ping ' + _escapeHtml(pingDst) + '</span><span class="link-indicator unknown" id="ping-status">確認中...</span><span class="link-ping-rtt" id="ping-rtt"></span></div>' + '<div class="ping-dots" id="ping-dots"></div>' + (_shutdownBtnHtml ? '<div class="link-controls">' + _shutdownBtnHtml + "</div>" : "");
    topoRow.appendChild(linkCard);
    var dotsEl = document.getElementById("ping-dots");
    for (var i = 0; i < 50; i++) {
      var dot = document.createElement("div");
      dot.className = "ping-dot";
      dotsEl.appendChild(dot);
    }
    window._pingIdx = 0;
    window._pingDots = dotsEl.querySelectorAll(".ping-dot");
    window._pingPolling = false;
    window._linkPolling = false;
    window._pingPollTimer = setInterval(function() {
      if (_xrayDeepDeconflict()) return;
      if (!window._pingPolling) _pollPing(pingSrc, pingDst);
    }, 2e3);
    _pollPing(pingSrc, pingDst);
    {
      window._linkPollTimer = setInterval(function() {
        if (document.body.classList.contains("is-xray-deep")) return;
        if (!window._linkPolling) _pollLinkStatus(qid);
      }, 5e3);
      _pollLinkStatus(qid);
    }
  }
  var _cfSteps = config.check_flow && Array.isArray(config.check_flow.steps) ? config.check_flow.steps : [];
  if (_cfSteps.length > 0 && mode !== "destroy" && !document.getElementById("check-progress")) {
    var dimmer = document.createElement("div");
    dimmer.className = "check-dimmer";
    dimmer.id = "check-dimmer";
    document.body.appendChild(dimmer);
    var bar = document.createElement("div");
    bar.className = "check-progress";
    bar.id = "check-progress";
    var _stepsHtml = _cfSteps.map(function(s, i) {
      var _lbl = s && s.label || "Step " + (i + 1);
      return '<span class="check-step" id="chk-s' + (i + 1) + '" data-step-idx="' + i + '">' + _escapeHtml(_lbl) + "</span>";
    }).join("");
    bar.innerHTML = _stepsHtml + '<span class="check-phase-msg" id="chk-msg"></span>';
    document.body.appendChild(bar);
  }
  window._triSortMain = function() {
    var m = document.querySelector(".main");
    if (!m) return;
    var orderMap = mode === "capture" ? {
      "panels-row": 5,
      "capture-panel": 5,
      "hint-section": 10,
      "topo-link-row": 20,
      "topology-section": 20,
      "ttyd-card": 25,
      problem: 30,
      "result-panel": 60,
      explanation: 70,
      "next-question": 80
    } : {
      problem: 10,
      "topo-link-row": 20,
      "topology-section": 20,
      "ttyd-card": 25,
      "hint-section": 30,
      "panels-row": 40,
      "capture-panel": 40,
      "result-panel": 60,
      explanation: 70,
      "next-question": 80
    };
    Array.from(m.children).forEach(function(el) {
      var key = el.id || el.className.split(" ")[0];
      var o = orderMap[key] || 90;
      el.style.order = String(o);
    });
    var kids = Array.from(m.children);
    kids.sort(function(a, b) {
      return parseInt(a.style.order) - parseInt(b.style.order);
    });
    kids.forEach(function(el) {
      m.appendChild(el);
    });
  };
  window._triSortMain();
  if (_cfSteps.length > 0 && mode !== "destroy") {
    window._origCheckAnswer = window.checkAnswer;
    window.checkAnswer = function() {
      _triCheckAnswer(qid, config);
    };
  }
}

function _xrayRenderLinkStatus(d, qid) {
  if (!d.success) return;
  var _cfg = window._scenarioConfig || {};
  var _sd = _cfg.check_flow && _cfg.check_flow.shutdown_link || null;
  var links = d.links || {};
  window._xrayLiveLinks = links;
  var map = {
    r1_r3: "link-r1-r3",
    r1_r2: "link-r1-r2",
    r2_r3: "link-r2-r3"
  };
  for (var key in map) {
    var el = document.getElementById(map[key]);
    if (!el) continue;
    var info = links[key] || {};
    var up = info.if_status === "up";
    el.className = "link-indicator " + (up ? "up" : "down");
    el.textContent = (up ? "🟢" : "🔴") + " " + (up ? "UP" : "DOWN");
  }
  var sdBtn = document.getElementById("shutdown-btn");
  if (sdBtn && _sd && _sd.down_key) {
    var target = links[_sd.down_key] || {};
    var targetDown = target.if_status === "down";
    if (targetDown) {
      if (_sd.label_restore) sdBtn.textContent = _sd.label_restore;
      sdBtn.className = "shutdown-btn restore";
    } else {
      if (_sd.label) sdBtn.textContent = _sd.label;
      sdBtn.className = "shutdown-btn";
    }
    sdBtn._targetDown = targetDown;
  }
  if (window._xrayTriLinkMap && typeof xraySetSvgLine === "function" && !document.body.classList.contains("is-xray-mode") && !document.body.classList.contains("is-replaying")) {
    for (var _lk in map) {
      if (!links[_lk]) continue;
      var _lid = window._xrayTriLinkMap[_lk];
      if (!_lid) continue;
      xraySetSvgLine(_lid, links[_lk].if_status === "up" ? "up" : "if-down");
    }
  }
}

/* nx_mobile_bgp_below (2026-10-23): on a phone-sized screen (<= 600px wide) the BGP Table and the Best-Path
   Decision panels go one per row BELOW the DeepDive picture, full width (the side placement left the BGP Table 66-98px wide:
   max-width calc(50% - 110px)). The Path column scrolls sideways inside the panel. PC / tablet: nothing changes.
   The panels stay inside .xray-deep-engine (click-to-front etc. still apply),
   only their position changes, and the engine gets a bottom margin so the page makes room. The first panel starts GAP px below
   the picture so the "Powered by RCL" badge (placed 14px below the picture) and the link labels stay clear. Standard and Simple
   use the same panels, so one place covers both. */
(function () {
  if (typeof window === "undefined" || typeof document === "undefined" || window._nxMobileBgpBelow) return;
  window._nxMobileBgpBelow = true;
  var PHONE = 600, GAP = 40, IDS = ["de-bgp-panel", "de-bgp-decision-panel"];
  var PROPS = { left: "0px", right: "auto", bottom: "auto", transform: "none", "max-width": "none", "min-width": "0px", "max-height": "none", "box-sizing": "border-box", "overflow-x": "auto" };
  function addCss() {
    if (document.getElementById("nx-mobile-bgp-css") || !document.head) return;
    var st = document.createElement("style"); st.id = "nx-mobile-bgp-css";
    st.textContent = "@media (max-width:" + PHONE + "px){body.nx-mbgp .xray-deep-engine{overflow:visible!important}}";
    document.head.appendChild(st);
  }
  function setImp(el, k, v) { if (el.style.getPropertyValue(k) !== v || el.style.getPropertyPriority(k) !== "important") el.style.setProperty(k, v, "important"); }
  function clear(p) {
    if (!p || !p.classList.contains("nx-mbgp-p")) return;
    p.classList.remove("nx-mbgp-p");
    ["top", "width"].concat(Object.keys(PROPS)).forEach(function (k) { p.style.removeProperty(k); });
  }
  var lastW = "";   /* the BGP Table width this script last gave (or "" = not moved): when it changes, re-fit the Path column */
  function refit(w) {
    if (w === lastW) return;
    lastW = w;
    /* _xrayBgpFitPath measures the panel's inner width: measure again after the panel moved / got wider */
    try { if (typeof window._xrayBgpFitPath === "function") window._xrayBgpFitPath(); } catch (e) {}
  }
  /* nx_bgp_dec_avoid (2026-10-23): wider than a phone, the Best-Path Decision panel is placed from the BOTTOM
     (Simple CSS: bottom:64px / 24px) while the BGP Table grows from the TOP. Long AS paths add a "Path: ..." row per route,
     so the table can reach down into the Decision panel (17px on 1400 with prepend x8). When they overlap side by side, put the
     Decision panel 8px below the table instead; when they no longer would, give it back to the CSS. */
  function avoidPc(de) {
    var bp = document.getElementById("de-bgp-panel"), dp = document.getElementById("de-bgp-decision-panel");
    if (!dp) return;
    var had = dp.classList.contains("nx-mbgp-av");
    if (had) { dp.style.removeProperty("top"); dp.style.removeProperty("bottom"); }   /* measure where the CSS puts it */
    var ok = de && bp && de.contains(bp) && de.contains(dp) && dp.offsetHeight > 0 && bp.offsetHeight > 0 &&
      getComputedStyle(dp).display !== "none" && bp.offsetParent && bp.offsetParent === dp.offsetParent;
    if (ok) {
      var need = bp.offsetTop + bp.offsetHeight + 8;
      /* a long table (many routes) could push the panel out of the DeepDive frame: then stop at the lowest place that still
         fits inside (a little overlap, but the panel stays visible); if that is not lower than the CSS place, leave it */
      var room = bp.offsetParent.clientHeight - dp.offsetHeight - 8;
      if (need > room) need = room;
      var side = dp.offsetLeft < bp.offsetLeft + bp.offsetWidth && bp.offsetLeft < dp.offsetLeft + dp.offsetWidth;
      if (side && dp.offsetTop < need) {
        dp.style.setProperty("top", need + "px", "important"); dp.style.setProperty("bottom", "auto", "important");
        if (!had) dp.classList.add("nx-mbgp-av");
        return;
      }
    }
    if (had) dp.classList.remove("nx-mbgp-av");
  }
  /* nx_rt_cap (2026-10-23): the Routing table panel grows UP from the floor; with many routes (ECMP next-hops stacked one per
     line) its top rows slid under the Routing Engine panel and could not be seen. When they would, cap its height so its top
     stays 8px below the Routing Engine panel (the bottom stays where the CSS puts it) and scroll inside it. Undone when not needed. */
  /* nx_re_cap (2026-11-13): since v1.3.1 the Routing Engine panel can itself reach down over the Routing table (the "What's
     wrong" list, open OSPF interface blocks; more lines follow). Then the table left too little room (< 60px) to be capped
     under it and stayed underneath: its rows could not be clicked. In that case the Routing Engine panel is capped instead -
     it ends 8px above the table and scrolls inside, "What's wrong" stays at its top. Pure (numbers in, plan out) for tests. */
  function capPlan(g) {
    var none = { rt: null, re: null };
    if (!g || !g.side) return none;
    var reB = g.reTop + g.reH + 8;
    if (g.rtTop >= reB) return none;
    if (g.rtBottom - reB >= 60) return { rt: g.rtBottom - reB, re: null, top: reB };   /* nx_rt_cap: the table fits under the panel (top = where its top goes; used when the table is placed from its top) */
    var avail = g.rtTop - 8 - g.reTop;
    return avail >= 80 ? { rt: null, re: avail } : none;
  }
  window._xrayDeCapPlan = capPlan;
  /* nx_re_more (v1.9.3): a capped Routing Engine panel (it scrolls inside) says how many rows are below its bottom - "▼ 3 more rows"
     on one line stuck to its bottom; a click scrolls it down. Gone when nothing is below (or the panel is not capped). */
  function reMoreCount(re) {
    var vb = re.getBoundingClientRect().top + re.clientHeight - 2, tops = {};
    Array.prototype.forEach.call(re.querySelectorAll("*"), function (e) {
      if (e.children.length || e.closest(".nx-re-more") || !String(e.textContent || "").trim()) return;
      var r = e.getBoundingClientRect(); if (!r.height || r.bottom <= vb) return;
      tops[Math.round(r.top / 6)] = 1;   /* one row = one top (a row of several parts counts once) */
    });
    return Object.keys(tops).length;
  }
  function reMoreSet(re, on) {
    if (!re) return;
    var m = re.querySelector(".nx-re-more"), n = on && re.scrollHeight > re.clientHeight + 2 ? reMoreCount(re) : 0;
    if (!n) { if (m) m.remove(); return; }
    if (m && m.style.display) m.style.display = "";
    if (!m) {
      m = document.createElement("div"); m.className = "nx-re-more";
      m.style.cssText = "position:sticky;bottom:0;margin-top:2px;padding:1px 0;text-align:center;font-size:11px;color:#7facc9;background:#04121c;border-top:1px solid #1f3a4d;cursor:pointer";
      var pb = parseFloat(getComputedStyle(re).paddingBottom) || 0;   /* cover the panel's bottom padding too (no half row peeks under it) */
      if (pb) { m.style.bottom = -pb + "px"; m.style.paddingBottom = (1 + pb) + "px"; }
      m.addEventListener("click", function (ev) { ev.stopPropagation(); re.scrollBy({ top: Math.max(40, re.clientHeight - 40), behavior: "smooth" }); });
      re.appendChild(m);
    }
    if (!re.scrollTop) {   /* nx_re_more_snap (v1.9.3): at the top, end the shown part on a row (no half row above the line) */
      var bt = m.getBoundingClientRect().top, cut = null;
      Array.prototype.forEach.call(re.children, function (c) { if (cut || c === m) return; var r = c.getBoundingClientRect(); if (r.height && r.top < bt - 1 && r.bottom > bt + 1) cut = r; });
      if (cut) { var mh = parseFloat(re.style.maxHeight) || re.clientHeight; re.style.setProperty("max-height", Math.max(40, Math.floor(mh - (bt - cut.top))) + "px", "important"); n = reMoreCount(re) || n; }
    }
    var t = _xrayOspfIfJa() ? "▼ 続き " + n + " 行" : "▼ " + n + " more row" + (n > 1 ? "s" : "");
    if (m.textContent !== t) m.textContent = t;
    if (!re._nxMoreWired) { re._nxMoreWired = true; re.addEventListener("scroll", function () { reMoreSet(re, re.classList.contains("nx-re-cap") || re.classList.contains("nx-re-link")); }, { passive: true }); }
  }
  function capRt(de) {
    var rt = document.getElementById("de-routing-panel"), re = document.getElementById("de-re-panel");
    if (!rt) return;
    var reMore = re && re.querySelector(".nx-re-more"); if (reMore) reMore.style.display = "none";   /* nx_re_more: measure without it (hidden, not re-made: a click must not land on a line that is being replaced) */
    var had = rt.classList.contains("nx-rt-cap"), hadRe = !!(re && re.classList.contains("nx-re-cap")), reScroll = hadRe || (re && re.classList.contains("nx-re-link")) ? re.scrollTop : 0;   /* nx_re_more: the left-link cap keeps the place too */
    var hadTop = rt.classList.contains("nx-rt-top");
    if (had) { rt.style.removeProperty("max-height"); rt.style.removeProperty("overflow-y"); }   /* measure the CSS place */
    if (hadTop) rt.style.removeProperty("top");   /* nx_rt_top_fixed: back to the CSS place to measure */
    if (hadRe) { re.style.removeProperty("max-height"); re.style.removeProperty("overflow-y"); }   /* nx_re_cap: measure its full height */
    var hadLk = !!(re && re.classList.contains("nx-re-link"));
    if (hadLk && !hadRe) { re.style.removeProperty("max-height"); re.style.removeProperty("overflow-y"); }   /* nx_re_left_link: measure too */
    var ok = de && re && de.contains(rt) && de.contains(re) && rt.offsetHeight > 0 && re.offsetHeight > 0 &&
      getComputedStyle(rt).display !== "none" && getComputedStyle(re).display !== "none" && rt.offsetParent && rt.offsetParent === re.offsetParent;
    var rtOn = false, reOn = false, topOn = false;
    if (ok) {
      /* nx_re_expand_over (2026-10-28): the open OSPF / BGP neighbor lines are left out of the Routing Engine height, so
         opening them floats over the Routing table (the clicked panel comes to the front) instead of pushing it down. */
      var reH = Math.max(re.offsetHeight, re.scrollHeight);   /* nx_re_scroll: a capped (scrolling) RE -> its full content height */
      Array.prototype.forEach.call(re.querySelectorAll(".re-ospf-nbr,.re-bgp-nbr"), function (n) { if (n.style.display !== "none") reH -= n.offsetHeight; });
      reH = Math.min(reH, re.offsetHeight);   /* nx_re_scroll: never below what is shown */
      var plan = capPlan({ side: rt.offsetLeft < re.offsetLeft + re.offsetWidth && re.offsetLeft < rt.offsetLeft + rt.offsetWidth,
        reTop: re.offsetTop, reH: reH, rtTop: rt.offsetTop, rtBottom: rt.offsetTop + rt.offsetHeight });
      if (plan.rt != null) {
        var reB = re.offsetTop + reH + 8;
        rt.style.setProperty("max-height", plan.rt + "px", "important"); rt.style.setProperty("overflow-y", "auto", "important");
        if (rt.offsetTop >= reB - 1) rtOn = true;
        else {
          /* nx_rt_top_fixed (2026-11-13): this table is placed from its top (not from the floor), so the cap alone does not
             uncover its first rows (many routes: the Routing Engine panel covered them). Move its top to 8px under the panel too;
             with the cap its bottom stays where it was. Undone when not needed. */
          rt.style.setProperty("top", plan.top + "px", "important");
          if (rt.offsetTop >= reB - 1) { rtOn = true; topOn = true; }
          else { rt.style.removeProperty("top"); rt.style.removeProperty("max-height"); rt.style.removeProperty("overflow-y"); }   /* leave it */
        }
      } else if (plan.re != null) {
        re.style.setProperty("max-height", plan.re + "px", "important"); re.style.setProperty("overflow-y", "auto", "important");
        if (reScroll) re.scrollTop = reScroll;   /* keep where the reader scrolled to (this runs again on every change) */
        reOn = true;
      }
    }
    /* nx_re_left_link (v1.9.3): a link that comes in from the left (its line and its "<iface> - <peer>" label) passes under
       the Routing Engine panel (r2 of a two-router lab). In Standard, the panel stops 8px above that line and scrolls inside,
       so the line and its label are seen; a link too close under the panel's top (less than 80px of panel) is left alone. */
    var lkOn = false;
    if (ok) {   /* nx_re_left_link_simple (v1.9.3): Simple too - its link is a plain line / label in the figure */
      var rr = re.getBoundingClientRect(), lt = null;
      Array.prototype.forEach.call(de.querySelectorAll(".de-beam,.de-tunnel,.de-sl-label,.xu-fig line,.xu-fig text"), function (e) {
        if (re.contains(e)) return;
        var r = e.getBoundingClientRect(), cs = getComputedStyle(e);
        if (!r.width || !r.height || cs.display === "none" || cs.visibility === "hidden") return;
        if (r.right <= rr.left || r.left >= rr.right || r.top <= rr.top + 20 || r.top >= rr.bottom) return;
        lt = lt == null ? r.top : Math.min(lt, r.top);
      });
      if (lt != null) {
        var capLk = Math.floor(lt - rr.top - 8);
        if (capLk >= 80 && re.offsetHeight > capLk) {
          if (!reOn || capLk < parseFloat(re.style.maxHeight || "1e9")) { re.style.setProperty("max-height", capLk + "px", "important"); re.style.setProperty("overflow-y", "auto", "important"); }
          if (reScroll && re.scrollTop !== reScroll) re.scrollTop = reScroll;   /* keep where the reader scrolled to */
          lkOn = true;
        }
      }
    }
    if (re && lkOn !== hadLk) re.classList.toggle("nx-re-link", lkOn);
    try { reMoreSet(re, reOn || lkOn); } catch (_eMore) {}   /* nx_re_more */
    try { if (typeof _xrayHintWinPlace === "function") _xrayHintWinPlace(); } catch (_eHw) {}   /* the hint window follows the panel's new height */
    if (rtOn !== had) rt.classList.toggle("nx-rt-cap", rtOn);
    if (topOn !== hadTop) rt.classList.toggle("nx-rt-top", topOn);
    if (re && reOn !== hadRe) re.classList.toggle("nx-re-cap", reOn);
  }
  /* nx_lsdb_phone (v1.9.3): on a phone the LSDB box (bottom right) and the Routing table (bottom left) meet - the LSDB box goes
     just above the table, as wide as it. Undone when wider or when they do not meet. */
  function lsdbUp(de) {
    var ls = document.getElementById("de-lsdb"), rt = document.getElementById("de-routing-panel");
    var had = !!(ls && ls.classList.contains("nx-lsdb-up"));
    var clr = function () { if (!had) return; ["top", "left", "right", "bottom", "width"].forEach(function (k) { ls.style.removeProperty(k); }); ls.classList.remove("nx-lsdb-up"); had = false; };
    if (!ls || !rt || !de || !de.contains(ls) || !de.contains(rt) || window.innerWidth > PHONE || !ls.offsetHeight || !rt.offsetHeight) { clr(); return; }
    clr();   /* measure where the CSS puts it */
    var a = rt.getBoundingClientRect(), b = ls.getBoundingClientRect();
    if (!(a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom)) return;
    ls.style.setProperty("left", rt.offsetLeft + "px", "important"); ls.style.setProperty("right", "auto", "important"); ls.style.setProperty("bottom", "auto", "important");
    ls.style.setProperty("width", rt.offsetWidth + "px", "important"); ls.style.setProperty("top", Math.max(0, rt.offsetTop - ls.offsetHeight - 8) + "px", "important");
    ls.classList.add("nx-lsdb-up");
  }
  function stack() {
    var de = document.querySelector(".xray-deep-engine");
    var on = window.innerWidth <= PHONE && de && de.offsetHeight > 0;
    var dav = document.getElementById("de-bgp-decision-panel");
    if (on && dav && dav.classList.contains("nx-mbgp-av")) dav.classList.remove("nx-mbgp-av");   /* the phone layout sets its own top */
    var ps = IDS.map(function (id) { var p = document.getElementById(id); return p && de && de.contains(p) ? p : null; });
    var any = false;
    if (on) {
      var H = de.offsetHeight, W = de.clientWidth, y = H + GAP;
      ps.forEach(function (p) {
        if (!p) return;
        var cs = getComputedStyle(p);
        if (cs.display === "none" || cs.visibility === "hidden" || !p.offsetHeight) { clear(p); return; }
        if (!p.classList.contains("nx-mbgp-p")) p.classList.add("nx-mbgp-p");
        for (var k in PROPS) setImp(p, k, PROPS[k]);
        setImp(p, "top", y + "px"); setImp(p, "width", W + "px");
        y += p.offsetHeight + 8; any = true;
      });
      if (any) {
        if (!document.body.classList.contains("nx-mbgp")) document.body.classList.add("nx-mbgp");
        setImp(de, "margin-bottom", (y - H) + "px");
        capRt(de);   /* nx_rt_cap */
        try { lsdbUp(de); } catch (_eLs) {}   /* nx_lsdb_phone */
        refit(W + "px");
        return;
      }
    }
    var moved = ps.some(function (p) { return p && p.classList.contains("nx-mbgp-p"); });
    ps.forEach(clear);
    if (moved || lastW) refit("");
    if (document.body.classList.contains("nx-mbgp")) document.body.classList.remove("nx-mbgp");
    if (de && de.style.getPropertyValue("margin-bottom")) de.style.removeProperty("margin-bottom");
    avoidPc(de);   /* nx_bgp_dec_avoid: wider than a phone */
    capRt(de);   /* nx_rt_cap */
    try { lsdbUp(de); } catch (_eLs) {}   /* nx_lsdb_phone */
  }
  var t = 0, mo = null;   /* throttle, not debounce: the DeepDive animates all the time */
  function run() {
    if (t) return;
    t = setTimeout(function () {
      t = 0;
      try { stack(); } catch (e) {}
      /* drop the records of our own style changes (avoidPc measures by taking its top off and putting it back) = no self-loop */
      try { if (mo) mo.takeRecords(); } catch (e2) {}
    }, 150);
  }
  function init() {
    addCss(); run();
    window.addEventListener("resize", run);
    window.addEventListener("orientationchange", run);
    try { mo = new MutationObserver(run); mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style"] }); } catch (e) { setInterval(run, 500); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
