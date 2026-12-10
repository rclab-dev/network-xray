[日本語](ja/embed.md)

# Embed network-xray in your own page or tool

## Embed the engine

`network-xray` turns live router & network **state** (OSPF/BGP adjacency, routes, interfaces) into a
picture you can **reason about** — where the packet goes, why the route is (or isn't) there, and how a
failure propagates and recovers. It renders a **topology view** and an **"inside the router"
DeepDive cylinder** (forwarding plane, OSPF/BGP process, hello and an LSDB-sync indicator derived from neighbor state, and the installed route the router reports).
You control it with a few calls through the `xrayCore` API.

> This is the **same rendering core that powers [RouteCrushLab](https://routecrushlab.com/?ref=oss&lang=en)**,
> not a fork — extracted as a shared module to keep them from drifting apart.

It runs **on top of your execution engine** — paste a **containerlab** topology, replay a recorded lab,
or point it at live FRR / SR Linux / Cisco IOS-XE (IOL) — the **"why"** layer above the "what".

**On someone else's page (yours, a tool, a dashboard): use the iframe.** The engine's CSS and the classes it puts on
`<body>` style the whole page it runs in (while X-Ray is on, the page gets a dark background and light text, and class names it shares with the engine are restyled).
`xray-embed.js` puts the view in an iframe (`embed.html`, served from the same place as `xray-core.js`), so it stays
in its frame and your page's CSS does not reach it either. The calls are the same as the facade below:

```html
<div id="xray"></div>
<script src="../xray-embed.js"></script>
```

```js
var x = xrayEmbed.mount('#xray', { src: 'embed.html', height: 520 });   // autoHeight: true follows the content
x.render(config, { topology, trace });
x.applyState(state);                                                     // or x.startPolling(fetcher, 3000)
x.openDeepDive();  x.on('deepdive', e => console.log(e.open));          // also 'ready', 'size', 'error'
```

Messages go only to the frame's origin and are taken only from it. A working page: `embed-example.html`. <!-- nx_embed_iframe -->

**With no script on the embedding page (a dashboard panel, a link from another tool): a URL only.** <!-- nx_embed_url -->
`embed.html?state=<URL>&poll=<seconds>` reads one JSON and draws it — `{"version": 1, "config": {...}, "topology": {...},
"trace": {...}, "state": {...}}` (the DATA-CONTRACT shapes; `"states": {"r1": {...}, ...}` for one state per router).
`poll` reads it again every 2–300 s and draws again only when it changed. Try `embed.html?state=embed-state-example.json`.

- The URL is read only from the site that serves `embed.html`. To read from another site, put `embed-allow.json` next to
  `embed.html`: `{"origins": ["https://grafana.example"]}` (that site must also allow it with CORS). A link cannot add a site,
  because anyone can write a link. Only http(s), no cookies, and the file is read as JSON (never run, never inserted as HTML).
- **containerlab:** the graph page on :8600 already redraws as the routers change, so the URL for an iframe is
  `http://<host>:8600/?embed=1&node=r1`.

| In the URL (`?` or `#`) | What it does | Where |
|---|---|---|
| `node=r1` | opens that router (only a router in the picture) | embed.html, the :8600 page, the demos |
| `deepdive=1` | opens the DeepDive | the same |
| `prefix=8.8.8.0/24` | picks that prefix, as a click on its Routing-table row does; its Best-Path Decision opens when the BGP table has it | the same |
| `embed=1` | hides the page's title, intro, top bar and footer (the replay buttons and the DeepDive stay) | the :8600 page, the demos (`embed.html` has none) |
| `embed=1&view=deepdive` | the X-Ray answer first, for a dashboard panel: the topology is hidden, the DeepDive opens and is shrunk to the frame | the :8600 page, the demos, `embed.html` |
| `skin=containerlab` | a preset skin (`signature`, `containerlab`, `flat-docs`, `accessible`, `slate-light` = the single-node panel on a light ground) | pages that load `xray-skin.js` |
| `state=…&poll=3` | the JSON to draw, read again every 3 s | `embed.html` |

The same from code: `x.openDeepDiveFor('r1')`, `x.selectPrefix('8.8.8.0/24')`, `x.setSkin('containerlab')` (or a skin object, see SKIN-CONTRACT.md).
A name that is not in the picture is ignored. `#node=r2` can be changed without reloading the page.

**The embedding page's CSP:** allow the frame with `frame-src <where network-xray is served>` (and `script-src` for the same
place if the page loads `xray-embed.js`). Some tools clean the HTML in a panel and may remove an `<iframe>` (for Grafana's Text
panel, see `disable_sanitize_html` in its docs). A tool that offers links instead (for example a NetBox custom link) can point at
`http://<host>:8600/?node={{ object.name }}&deepdive=1`.

**On a page of its own (only X-Ray on it):** load the engine and the facade directly.

```html
<script src="../xray-core.js"></script>   <!-- the engine (self-injects its CSS) -->
<script src="../xray-api.js"></script>    <!-- the xrayCore facade -->
```

```js
var view = xrayCore.renderTopology('#topo', config, { topology, trace });
view.applyState(state);                                   // one snapshot
view.startPolling(() => fetch('/api/state').then(r => r.json()), 3000);  // …or live
view.openDeepDive();                                      // inside the router
```

`config` / `state` shapes are in **[DATA-CONTRACT.md](../DATA-CONTRACT.md)**.

### Into Grafana

Tried with Grafana OSS 12; nothing to build on the Grafana side.

**Start in three lines** (Linux, network-xray already running on the same host at `:8600`):

```bash
cd demo/grafana
docker compose up -d          # Grafana 12 with the two plugins, the data source and the dashboard
# open http://localhost:3000  (no login, view only, this host only); network-xray elsewhere: NX_URL=http://<host>:8600 docker compose up -d
```

**Your own Grafana:** install the plugins *Infinity* (`yesoreyeram-infinity-datasource`) and *Video* (`innius-video-panel`), add an
Infinity data source, then *Dashboards → New → Import* [demo/grafana/network-xray-dashboard.json](../demo/grafana/network-xray-dashboard.json)
and type where network-xray is in its **network-xray** box. That address is opened by your browser (the picture) and by the
Grafana server (the tables), so it has to work from both. The Node graph draws an arrow on every link; it has no meaning (an
adjacency has no direction). Routers are placed where the lab's `graph-posX` / `graph-posY` labels say when every router has
them, otherwise the Node graph lays them out.

What is inside:

- **The X-Ray answer in a panel** — a panel that shows a URL in an iframe (the community panel *Video*
  `innius-video-panel`, iFrame source) with `http://<host>:8600/?embed=1&view=deepdive&node=r1` (add `&prefix=8.8.8.0/24`
  for a route): the DeepDive of r1 fits the panel - what is wrong, the routing table, the Best-Path Decision. network-xray
  sends no X-Frame-Options; if your Grafana sends a Content-Security-Policy, add the network-xray host to its `frame-src`.
  Avoid the Text panel's `disable_sanitize_html` (Grafana discourages it; Grafana Cloud does not allow it).
- **The answers as tables and a graph** — the collector writes `xray-states.json` next to `xray-states.js`
  (`http://<host>:8600/static/xray-states.json`, [DATA-CONTRACT.md](../DATA-CONTRACT.md#xray-statesjson-schema-1)). Read it with
  the Infinity data source, **Backend** parser (Grafana's server fetches it, so no CORS):
  - root `routes` → a Table: router, prefix, next hop and **why it won** (e.g. `BGP: Local Pref (100 vs 50)`);
  - root `adjacencies` → a Table: **what is wrong** on each adjacency (e.g. OSPF down, `hello 10 ⇔ 5, dead 40 ⇔ 20`), BGP state;
  - roots `nodes` and `edges` (two queries) → a Node graph: red, thick links = down or mismatched; each router shows its issue count.

## containerlab graph template

Already running a **[containerlab](https://containerlab.dev)** lab? `xray-graph.html` is a drop-in for
`containerlab graph --template`. It renders your live topology as a topology view with no fixed limit on nodes or links (speed depends on lab size) (the
layout is basic — it does not try to compete with NeXt UI), and then **clicking any node opens
that node's X-Ray DeepDive**: reported OSPF/BGP adjacencies, the LSDB display (prefixes from reported
OSPF/OSPFv3 routes; a local interface subnet and the resolved target prefix are used as a fallback, not a full LSDB read — SR Linux is the exception: it is read from its OSPF link-state database), and the reported installed route. However many neighbors
a node has, the DeepDive draws **all of its links at once**, each tunnel coming from the direction that
neighbor sits in the topology view (link labels are shown only where they fit).

![containerlab deploy, then `graph --template xray-graph.html` — click any node to look inside the router (OSPF/BGP, LSDB, installed route), recorded. Recorded from a real containerlab/FRR lab.](clab-workflow.gif)

```
containerlab graph \
  --topo lab.clab.yml \
  --template xray-graph.html \
  --static-dir <this gallery dir> \
  -s 127.0.0.1:8080   # serves xray-core.js, xray-api.js, clab-xray-bridge.js
```

Clone this repo and point `--static-dir` at it. The topology view comes from clab's own
`{{ .Name }}` / `{{ .Data }}` injection (nodes + links), so there is no fixed limit on nodes or links; speed depends on lab size — X-Ray adds
the per-node DeepDive on top.

> `--static-dir` serves every file in that folder. When it is your clone, keep `-s 127.0.0.1:…`; to open the page from other machines, use `./xray.sh --bind 0.0.0.0`, which serves only the page files.

### Interactive topology view — `xray-graph-nextui.html`

`xray.sh`, the Docker image and the netlab tool use `xray-graph-nextui.html` by default. Explicitly selecting `xray-graph.html` gives a **static, zero-dependency** SVG topology view (plain DOM + SVG, MIT).
The **interactive** graph lets you drag nodes, pan/zoom, and watch the open DeepDive's link angles
follow the drag. To select it explicitly:

```
containerlab graph --topo lab.clab.yml --template xray-graph-nextui.html --static-dir <this gallery dir> -s 127.0.0.1:8080
```

![Recorded NeXt UI interactive graph — drag a node and the open DeepDive's tunnels re-angle live; click any node to look inside the router.](nextui-deepdive.gif)

Same DeepDive engine (skin, routing table, Best-Path Decision) — only the topology view differs. The
variant bundles the NeXt UI Toolkit (**EPL-1.0**, kept in `js/` `css/` `fonts/` and attributed in
`THIRD_PARTY_NOTICES.md`); `xray-graph.html` stays pure MIT.

Want it as a panel inside your own GUI instead of a standalone graph? → see
[Embed the DeepDive in your own tool](#embed-the-deepdive-in-your-own-tool).

**Live state (optional):** `clab-collect.js` is a small Node tool that reads ONE node's real FRR
state from a running lab (`docker exec clab-<lab>-<node> vtysh -c "show … json"`) and emits a `state`
object you feed straight to the DeepDive — so the cylinder shows the *actual* OSPF/BGP adjacency,
prefixes used for the LSDB display and the reported installed route:

```
node clab-collect.js --lab <lab> --node <node> --adj eth0:peerA,eth1:peerB > state.json
# then in the browser:  view.openDeepDiveFor('<node>', state)   // state loaded from state.json
```

It maps each neighbor to its clab peer by interface (so it works on any IP plan), and supports
OSPF and BGP. The collector is checked by self-tests on recorded FRR JSON output, was run once end-to-end against a live
3-node containerlab FRR 8.4 lab (live state drives the DeepDive), and its JSON shapes are also checked against FRR 10.7.1
(netlab 26.10's default — see **Tested with** above). If your FRR version's `… json` keys
differ, collect the json yourself and pass `--fixtures <dir>` (one file per command: `ospf-neighbor.json`,
`ospf-interface.json`, `interface.json`, `route.json`, `bgp-summary.json`, `bgp.json` — not the `show_ip_….json`
names of `frr-collect.js --from-dir`; a file with another name is read as absent),
and please open an issue with the raw output. *(Without the collector the template has no router state: it draws the shape from the topology file,
marks the page **Sample view — not connected to the routers**, and its colors, lines and states are not real.)*

**Auto-wire the whole graph (optional):** `clab-xray-collect.js` does the above for *every* node in
one step — it derives each node's adjacency from the topology links, runs `clab-collect.js` per node,
and writes `xray-states.js` (`window.LIVE_STATES`) next to the assets. `xray-graph.html` loads it
automatically when present, so every node's DeepDive shows its **reported** state; if it's absent the graph
falls back to the sample view (marked as such; this step is purely additive):

```
node clab-xray-collect.js lab.clab.yml <this gallery dir>     # writes <dir>/xray-states.js
containerlab graph --topo lab.clab.yml --template xray-graph.html --static-dir <this gallery dir> -s 127.0.0.1:8080
```

**Mixed FRR + SR Linux + Cisco IOS-XE (IOL) labs:** `clab-xray-collect.js` uses its `VENDORS` table:
SR Linux kinds go to `clab-srl-collect.js` (`sr_cli`), `cisco_iol` to `clab-iosxe-collect.js` (SSH),
and every other node is tried with `clab-collect.js` (FRR `vtysh`); a node that does not answer like FRR
(for example a Linux host) is drawn but not read. All three collectors emit the **same** `state`
shape in one `window.LIVE_STATES`. To bring a single SR Linux node by hand,
`srl-paste.html` takes the same `sr_cli … | as json` output directly.

**Live mode (optional):** add `--watch` and the collector keeps re-collecting on an interval, only
rewriting `xray-states.js` when something actually changed. It also sets `window.LIVE_WATCH`, which
tells the graph to poll for updates (an ordinary HTTP read of a small signature file every 1 s on the default NeXt UI page, every 3 s on `xray-graph.html`, and of `xray-states.js` only when a router changed — no WebSocket, no server push) and refresh the **open node in place** (`applyState`, no flicker —
it redraws only when the state moves). Without `--watch` the snapshot is static and the graph never
polls, so this is purely opt-in:

```
node clab-xray-collect.js lab.clab.yml <this gallery dir> --watch &
containerlab graph --topo lab.clab.yml --template xray-graph.html --static-dir <this gallery dir> -s 127.0.0.1:8080
# shut a link in the lab → the open node's DeepDive updates within a few seconds.
```

**Hide the management interface (optional):** containerlab attaches a management network (default
`172.20.20.0/24`) to every node. Add `--exclude-mgmt` so the collector drops that interface and the
DeepDive panel shows only your topology's data links. If your lab uses a non-default mgmt subnet, pass
`--mgmt-subnet <cidr>` instead. It matches by **subnet, not interface name**, so a lab that legitimately
uses `eth0` as a data link is left untouched. Default is off (nothing hidden):

```
node clab-xray-collect.js lab.clab.yml <this gallery dir> --exclude-mgmt
```

## Single-node panel — drop-in for a "Node Properties" tab

Don't need the full graph? `xray-node-panel.js` renders **one** node's control-plane tables —
**Routing table + BGP table + Best-Path Decision** — as plain, **position-independent** panels
(no D3, no coordinates, zero dependencies). It's built for embedding beside a topology GUI whose
layout you don't control — e.g. a **containerlab / vscode-containerlab node panel**: the user picks a
node, you drop that node's state in and get the "inside the router" view the graph doesn't show.

```html
<script src="../xray-node-panel.js"></script>
<div id="xray-panel"></div>
<script>
  // nodeState = the object clab-collect.js emits for one node (see DATA-CONTRACT.md)
  XrayNodePanel.render(document.getElementById('xray-panel'), nodeState);

  // want the little picture too? add the node figure with a clickable route arrow:
  XrayNodePanel.render(document.getElementById('xray-panel'), nodeState, { figure: true });
</script>
```

- **Position-independent:** nothing reads the graph geometry, so the output is identical no matter
  where the node sits — perfect when nodes are dragged around freely.
- **`{ figure: true }`:** draws the node as a see-through **cylinder** (the router; its process as a dot in the
  protocol's colour) with a thick arrow leaving it toward the chosen route's out-interface; click any
  routing-table row and the arrow swings to that prefix's out-interface. Each link runs out to the peer as a
  **gray physical wire** with a **protocol tunnel** over it when the adjacency is up — **green for OSPF,
  purple for BGP** (down/none stays gray, dashed). `figureStyle: 'box'` (or a skin with `panelFigure: "box"`)
  draws it as a box with the RoutingEngine circle instead. Omit `figure` for tables only.
- **`{ figure: true, positions: {r1:{x,y}, r2:{x,y}, …} }`:** pass the node coordinates straight from the
  topology JSON / TopoViewer annotations and each interface link is drawn at the **real angle toward its
  peer** (so the picture matches the graph). Without `positions` it falls back to a neutral fan.
- **Same Best-Path logic** as the DeepDive (Weight → LocPrf → AS-Path → Origin → MED → eBGP > iBGP), so *why a path
  won* is explained the same way.
- **Data:** `routing_table`, `bgp_routes`, `route_resolution` from `clab-collect.js` (already emitted).
- **As a file, without a browser:** `node scripts/xray-render.js <state> r1 --out r1.html` writes the same panel as one
  static page (no script, nothing loaded from elsewhere) to open anywhere or attach to a ticket. `--skin slate-light` for
  a light ground, `--figure box`, `--detail summary`, and `--before <state>` for what changed on that router, then
  before | now. What each mark means, the same in every view: [docs/showing.md](showing.md).
- **Themeable:** every colour is a CSS variable (`--xnp-bg`, `--xnp-accent`, `--xnp-ok`, …) with a dark
  default — override them on `.xnp-root` to match your UI, e.g. `--xnp-bg: var(--vscode-editor-background)`.
- **Interactive example:** open `node-panel.html` (node picker + theme picker + the panel, no backend).

## Topology overlay — the whole graph, live

`xray-topo-overlay.js` is the companion that turns the **topology view itself** into a live control-plane
picture (the single-node panel looks *inside* one router; this one looks *across all of them*):

1. **Every link is coloured by its adjacency** — OSPF Full = green tunnel, BGP Established = purple
   tunnel, no session = a dashed gray wire. You watch a lab converge, or a link break, at a glance.
2. **Trace a prefix across the graph** — pick a destination and click a source node, and the
   **inferred path lights up hop by hop** with arrows, using each router’s reported routing table
   (longest-prefix match). A router with no route shows a **✕ DROP**; when the last hop delivers the
   packet off a connected (leaf) interface, the **destination network is drawn as a stub node** and the
   final arrow lands on it — a **DELIVERED** verdict (inferred from the reported routing tables, not a packet test). Break a link and the path re-routes — because the
   collected state changed.

```html
<script src="../xray-topo-overlay.js"></script>
<div id="xray-topo"></div>
<script>
  // states = clab-xray-collect.js's window.LIVE_STATES ({ r1:{…}, r2:{…} });
  // positions = node coords from the topology JSON / TopoViewer annotations.
  XrayTopoOverlay.render(document.getElementById('xray-topo'), { states, positions });
</script>
```

- **Drop-in & zero-deps:** plain DOM + SVG, no D3. Derives the graph from each node's `<peer>_iface`
  fields, so you only pass the per-node states the collector already emits — no separate edge list.
- **Inferred path:** the trace follows the routing table each router reports (`routing_table`, longest-prefix
  match). It updates when the collected routes change, including after a failure.
- **Themeable:** every colour is a CSS variable (`--xto-ospf`, `--xto-bgp`, `--xto-trace`, …) on
  `.xto-root`, the same hook as the node panel — map them to your UI / VS Code theme vars.
- **`{ draggable: true }`:** drag nodes to reposition them (like the containerlab TopoViewer) — a
  click that doesn't move still just re-sources the trace. Pass `onMove(name, {x,y})` to persist the
  new coordinate back into your topology annotations. Touch works too (pointer events).
- **Interactive example:** open `topo-overlay.html` (scenario + theme picker, a one-click link-break button,
  draggable nodes).

### Click a node → look inside it (the two modules composed)

The overlay and the single-node panel are designed to work together: `onSelect(name, state)` fires when
a node is clicked (and once for the default node), so you wire it straight to `XrayNodePanel.render`
and the topology view becomes a **click-through explorer** — the graph on the left, the selected router's
**Routing / BGP / Best-Path + figure** on the right, exactly like a "Node Properties" tab:

```html
<script src="../xray-topo-overlay.js"></script>
<script src="../xray-node-panel.js"></script>
<div id="graph"></div><div id="detail"></div>
<script>
  var positions = { r1:{x,y}, r2:{x,y}, … };          // from the topology JSON / annotations
  XrayTopoOverlay.render(document.getElementById('graph'), { states, positions }, {
    draggable: true,
    onSelect: function (name, state) {                 // ← click a node in the graph
      XrayNodePanel.render(document.getElementById('detail'), state, { figure: true, positions });
    }
  });
</script>
```

The same `clab-collect.js` states drive both, so there's nothing to keep in sync. Add
`onMoving(name, {x,y})` (fires continuously while dragging) and re-render the detail from it, and the
figure's **interface link angles follow the layout live** as you drag nodes around. **Interactive example:**
open `topo-explorer.html` (topology view + detail side by side, draggable with live follow, link-break scenario).

## What you could build with it

- **Interactive teaching modules** — embed an OSPF/BGP walkthrough in a blog post or course.
- **Lab dashboards** — point `startPolling()` at a lab collector (not meant for production monitoring).
- **Paste-to-visualize** — drop CLI output in the browser to reconstruct a topology, no setup.
- **Postmortem & MOP figures** — render before/after state to show what rerouted, for a writeup.

(You bring the data; the engine draws it.)

## Bring your own network

Two ways to feed it:

1. **Paste (fastest)** — open `frr-paste.html` and paste a router's `show ip route` +
   `show ip ospf neighbor`. **It runs entirely in your browser — your config is never uploaded.**
   Scope of this paste page: **FRR, OSPF, small topologies**. For BGP, use
   **`bgp-paste.html`** (paste `show bgp summary` + `show ip bgp`); large meshes and other
   vendors aren't auto-parsed yet.
2. **Feed `state` directly (any vendor)** — build the documented `config`/`state` objects and call
   `view.applyState(state)`. This is how you support **Arista, Juniper or Cisco kinds other than `cisco_iol` in containerlab**: write a small
   adapter from your OS's `show` output to the shapes in
   **[DATA-CONTRACT.md](../DATA-CONTRACT.md)** (a JSON Schema of the state is in [docs/dev/states-schema.json](dev/states-schema.json); the contract includes a FRR ↔ Cisco IOS `show`-command
   mapping table and the two optional seams). **`frr-parse.js` is the worked adapter template** —
   copy it and swap the regexes for your vendor.

To embed in your own page, copy this folder and replace `data.js` (the worked reference example).
The live ping/packet animation is hidden in these demos (it is traffic-specific, driven by the
optional trace seam); the engine fully supports it — see DATA-CONTRACT §Seam B.

## Theming

`xrayCore.applyTheme('troubleshoot' | 'capture' | 'destroy')` switches the three built-in palettes.
The engine ships its own CSS (self-injected) — it is not a fully CSS-variable-themeable widget yet;
treat the three themes as the supported looks.

## Install / integrate

Today this is **drop-in for the browser**: include the two `<script>` tags (above) and use the
`window.xrayCore` global. There is **no npm package, ES module, or TypeScript types yet** — it is
embedding-first (blog posts, dashboards, internal tools), not a bundler dependency. If you need
ESM/types, fork and wrap it.

## Embed the DeepDive in your own tool

X-Ray's per-node **DeepDive** is a self-contained component you can drop into another UI —
a containerlab GUI, a NOC dashboard, an internal tool — **without any co-development**. You give
it one node's `state`; it renders the inside-the-router view. That is the whole contract.

```html
<script src="../xray-core.js"></script>
<script src="../xray-api.js"></script>
<div id="topo"></div>
<div class="xray-deep-engine"></div>   <!-- DeepDive host; hide #topo if you already have a topology view -->

<script>
  var view = xrayCore.renderTopology('#topo', config, { topology });
  // when the user selects a node in *your* UI, hand X-Ray that node's state:
  view.openDeepDiveFor('r1', stateForR1);   // state = one show-command dump — see DATA-CONTRACT §4
  view.startPolling(() => fetch('/state/r1').then(r => r.json()), 3000);  // …keep it live
</script>
```

**Where `state` comes from is up to you** — anything that can emit the documented shape. For
containerlab / FRR, **`clab-collect.js`** builds it per node from `vtysh … json` (routes, OSPF/BGP
adjacency, the installed next-hop). Any other vendor: map its `show` output the same way (FRR↔Cisco
table in DATA-CONTRACT).

**Already have a topology GUI** (containerlab's `graph`, a VS Code view, …)? Keep your topology view —
X-Ray only needs the DeepDive host (`.xray-deep-engine`) and a per-node `state`. It complements a
topology view; it doesn't replace it.
