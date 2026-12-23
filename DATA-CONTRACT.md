# X-Ray Core — Data Contract / データ契約

> **EN** — `xray-core.js` is a *data-driven* renderer. You hand it two plain objects — a
> **`config`** (the topology you want to draw) and a **`state`** (a snapshot of router
> protocol state) — and it draws the picture. It does **not** talk to any router, run any
> protocol, or fetch anything by itself. Everything it knows comes from the data you pass.
> This document is the complete shape of that data. A JSON Schema of the state: [docs/dev/states-schema.json](docs/dev/states-schema.json).
>
> **JA** — `xray-core.js` は *データ駆動* のレンダラです。**`config`**(描きたいトポロジ)と
> **`state`**(ルータのプロトコル状態のスナップショット)という2つのプレーンなオブジェクトを
> 渡すと、絵を描きます。ルータと通信したり、プロトコルを動かしたり、自分でデータを取りに行ったり
> は**一切しません**。エンジンが知っているのは、あなたが渡したデータだけ。本書はそのデータの
> 全体像です。state の JSON Schema は [docs/dev/states-schema.json](docs/dev/states-schema.json) にあります。

The fields below are all **generic networking concepts** (OSPF / BGP / static routes /
interfaces). None are tied to a specific router OS — they map 1:1 to `show` command output
from FRRouting, Cisco IOS, Arista EOS, Juniper, etc. See [§6](#6-bring-your-own-data--自分のデータで使う).

以下のフィールドはすべて **汎用的なネットワーク概念**(OSPF / BGP / 静的経路 / インターフェース)
です。特定のルータ OS に縛られておらず、FRRouting / Cisco IOS / Arista EOS / Juniper 等の
`show` コマンド出力に 1:1 で対応します([§6](#6-bring-your-own-data--自分のデータで使う) 参照)。

---

## Contents / 目次

1. [How it renders / 描画の仕組み](#1-how-it-renders--描画の仕組み)
2. [Quick start / クイックスタート](#2-quick-start--クイックスタート)
3. [`config` — topology & scenario / トポロジ・シナリオ定義](#3-config--topology--scenario--トポロジシナリオ定義)
4. [`state` — router state snapshot / 状態スナップショット](#4-state--router-state-snapshot--状態スナップショット)
5. [Seams — injecting live data / ライブデータの注入](#5-seams--injecting-live-data--ライブデータの注入)
6. [Bring your own data / 自分のデータで使う](#6-bring-your-own-data--自分のデータで使う)
7. [Limitations / 制約](#7-limitations--制約)

---

## 1. How it renders / 描画の仕組み

**EN** — Rendering is three function calls plus two optional "seams" where live data is
injected. The engine self-injects its CSS on load, so no stylesheet is required.

**JA** — 描画は3つの関数呼び出しと、ライブデータを注入する2つの任意「seam(継ぎ目)」です。
エンジンは読み込み時に CSS を自己注入するので、スタイルシートは不要です。

```
config ──▶ xrayRenderTopology(config) ──▶ topology HTML (draw into #topo-diagram)
config ──▶ xrayBuildApplyState(config) ──▶ window.applyXrayState(state)
state  ──▶ applyXrayState(state)        ──▶ updates the drawing to that snapshot

Seam A (optional): window._xrayTopologyData  = <topology snapshot>   // per-link UP/DOWN
Seam B (optional): window._xrayTraceFetcher  = fn(id) => Promise<trace>  // path arrows
```

Render path is chosen by `config.topology_type` / `config.xray.pattern`
(`linear`, `triangle`, `inverted_v`, …).

描画経路は `config.topology_type` / `config.xray.pattern`(`linear`/`triangle`/`inverted_v` 等)
で選ばれます。

---

## 2. Quick start / クイックスタート

```html
<div id="topo-diagram"></div>
<script src="xray-core.js"></script>   <!-- self-injects its CSS -->
<script>
  // 1. theme (sets CSS variables)
  xrayApplyTheme('troubleshoot');

  // 2. seed the globals the render path reads
  window._scenarioConfig   = config;          // the same object you pass below
  window._xrayTargetNode   = 'topo-node-r2';  // DOM id of the inspected node
  window._xrayLiveIfaceStates = {};           // live iface cache (empty = use snapshot)

  // 3. draw the topology
  document.getElementById('topo-diagram').innerHTML = xrayRenderTopology(config);

  // 4. build the per-config entry point
  xrayBuildApplyState(config);                 // -> window.applyXrayState

  // 5. inject seams + apply a snapshot
  window._xrayTopologyData = snapshot.topo;    // Seam A
  window._xrayTraceFetcher = () => Promise.resolve(snapshot.trace);  // Seam B
  document.body.classList.add('is-xray-mode');
  applyXrayState(snapshot.state);
</script>
```

**Required DOM / 必要な DOM**

| Element | Required? | Purpose |
|---|---|---|
| `#topo-diagram` | yes / 必須 | host for the topology drawing. トポロジ描画の入れ物。 |
| `#xray-deep-engine` (+ `.de-panel`) | optional / 任意 | DeepDive "cylinder" view. Hide with `display:none` if unused. DeepDive(円柱)ビュー。使わないなら `display:none`。 |

`window._xrayTargetNode` must be the DOM id of the inspected node, i.e. `'topo-node-' + <node.id with `target:true`>`.

`window._xrayTargetNode` は調査対象ノードの DOM id(= `'topo-node-' + <target:true のノードの id>`)。

### Per-node DeepDive / 任意ノードの DeepDive — `view.openDeepDiveFor(nodeId, state)`

Re-target the DeepDive cylinder to **any** node and open it. Use when the topology view lives in another
graph tool (e.g. a containerlab graph) and you want node-click → "look inside that node", without
re-rendering an X-Ray topology view. `state` is that node's snapshot (you supply it — a per-node collector
or your adapter); it is pure (no server fetch). Pairs with `xrayCore.renderTopology(...)` having been
called once first (the shared topology config is remembered).

任意ノードへ DeepDive を貼り替えて開く。全体図を別 graph ツール(例: containerlab graph)に任せ、
node クリック→「そのノードの中を見る」をしたいときに使う。`state` は呼び出し側が供給(per-node
collector / アダプタ)。先に `renderTopology()` を1回呼んでおくこと(共有 config を記憶している)。

```js
var view = xrayCore.renderTopology('#topo', config, { topology });
// later, on a node click in your overview:
view.openDeepDiveFor('r2', r2Snapshot);   // re-points the cylinder to r2 and zooms in
```

**Nodes with many neighbors / 隣の多いノード — `clabXray.deepViews(config, nodeId, opts)`** (clab bridge helper):
returns the DeepDive scene for `nodeId` — **one view with all of its neighbors**, however many there are. The
DeepDive draws every link around the cylinder, each tunnel from the direction that neighbor sits in the topology
view (`config.positions`), with the session's own interface on each tunnel; a spare link without an IP, or a
second link to the same neighbor, is drawn too (faint when it carries no session). Pass `config.links` (every link
with its end interfaces) so those extra links are known, and `opts.state` (the node's live state) so the links
that carry a session are put first. The result is still an array (so older hosts keep working) but now always
has a single entry; the peer-pair buttons of earlier versions are no longer needed.

`nodeId` の DeepDive の場面を返します — 隣が何台あっても**全部の隣を入れた 1 つの画面**。DeepDive は円柱のまわりに
リンクを全部描き、どのトンネルも全体図 (`config.positions`) でその相手がいる向きから入り、トンネルにはそのセッションの
IF が付きます。IP の無い予備のリンクや、同じ相手への 2 本目のリンクも描きます (セッションが無ければ薄く)。
`config.links` (各リンクと両端の IF) を渡すとその予備のリンクが分かり、`opts.state` (そのノードの今の状態) を渡すと
セッションを運ぶリンクが先に並びます。戻り値は今も配列 (古い呼び方のページもそのまま動く) ですが、要素は常に 1 つです。
以前の版の「組の切り替えボタン」は要りません。

```js
var v = clabXray.deepViews(fullConfig, 'spine1', { state: liveStates.spine1 })[0];
// v = { label, peers:[a, b, c, …], scene:{ config, topo, states } }
var view = xrayCore.renderTopology('#topo', v.scene.config, { topology: v.scene.topo });
view.openDeepDiveFor('spine1', v.scene.states.normal);
```

---

## 3. `config` — topology & scenario / トポロジ・シナリオ定義

Passed to `xrayRenderTopology(config)` and `xrayBuildApplyState(config)`.
`xrayRenderTopology(config)` と `xrayBuildApplyState(config)` に渡します。

| Field | Type | Meaning / 意味 |
|---|---|---|
| `id` | string | A label for this scenario. **Not interpreted by the renderer** — it is only handed back to your `_xrayTraceFetcher(id)`. Any string is fine. このシナリオのラベル。**レンダラは解釈しません** — `_xrayTraceFetcher(id)` に戻されるだけ。任意の文字列で可。 |
| `topology_type` | string | Drawing shape: `linear`, `triangle`, `inverted_v`, `multi`. 描画する形。 |
| `layout` | string | Optional layout hint (e.g. `inverted_v`). 任意のレイアウトヒント。 |
| `nodes[]` | array | The routers/hosts. See below. ルータ/ホスト。下表参照。 |
| `networks[]` | array | The links / subnets. See below. リンク/サブネット。下表参照。 |
| `xray` | object | Visualization config. See below. 可視化設定。下表参照。 |
| `capture` | object | Optional packet-capture view config. 任意のパケットキャプチャ設定。 |
| `links[]` | array | Optional. Every link with its end interfaces: `{ a: "r1", aIf: "eth1", b: "r2", bIf: "eth1" }`. Lets the DeepDive draw a spare link without an IP and a second link to the same neighbor. 任意。各リンクと両端の IF。IP の無い予備のリンクや、同じ相手への 2 本目のリンクも DeepDive に描けるようになる。 |
| `positions` | object | Optional node positions from your topology view: `{ r1: { x, y }, … }`. Each DeepDive tunnel is drawn from the direction its neighbor sits in. 任意。全体図のノードの位置。DeepDive のトンネルを相手のいる向きから描く。 |

### `config.nodes[]`

| Field | Type | Meaning / 意味 |
|---|---|---|
| `id` | string | Node id, e.g. `"r1"`. Used to build the DOM id `topo-node-r1`. ノード id。DOM id `topo-node-r1` を作るのに使う。 |
| `role` | string | Display label under the node, e.g. `"ルータ"` / `"Router"`. ノード下の表示ラベル。 |
| `type` | string | `"router"`, `"server"`, `"isp"` … (affects icon/logic lines). アイコン/ロジック行に影響。 |
| `target` | boolean | `true` for the **inspected** node (the one whose state is shown in detail). **調査対象**ノードに `true`。 |
| `loopback` | string | Optional loopback IP, e.g. `"3.3.3.3"`. 任意の loopback IP。 |

### `config.networks[]`

| Field | Type | Meaning / 意味 |
|---|---|---|
| `name` | string | Link id, e.g. `"net-r1r2"`. リンク id。 |
| `members[]` | array | `{ node: "r1", host_id: 10 }` — which nodes the link connects + their host octet. このリンクが繋ぐノード + ホスト部。 |

### `config.xray`

| Field | Type | Meaning / 意味 |
|---|---|---|
| `protocol` | string | `"ospf"` \| `"bgp"` \| `"static"`. Selects which state fields drive the protocol visuals. どのプロトコル可視化を駆動するか。 |
| `pattern` | string | Render pattern: `ospf_linear`, `ospf_triangle`, `bgp_multi`, … 描画パターン。 |
| `ping_mode` | string | Packet-flow direction: `from-r1`, `cylinder-to-left`, `through`, … パケット流の向き。 |
| `holo_fields[]` | array | The status panel rows. Each = `{ label, field, ok, err }`: read `state[field]`, show `ok` (green) if truthy else `err` (red). ステータスパネルの行。`state[field]` を読み、真なら `ok`(緑)/ 偽なら `err`(赤)を表示。 |

> The `id`, `pattern` names, and `ping_mode` names originate from RouteCrushLab's scenario
> set, but the **concepts** (a triangle topology, a from-r1 ping) are generic. You are free
> to define your own `holo_fields` and node/network shapes.
>
> `id`・`pattern` 名・`ping_mode` 名は RouteCrushLab のシナリオ群由来ですが、**概念**(三角
> トポロジ、r1 からの ping 等)は汎用です。`holo_fields` やノード/ネットワークは自由に定義できます。

---

## 4. `state` — router state snapshot / 状態スナップショット

Passed to `applyXrayState(state)`. This is **one frame** of router protocol state — exactly
what you would get from a `show`-command dump at one moment. Provide only the fields your
scenario needs; everything is optional and defaults sensibly.

`applyXrayState(state)` に渡します。これはルータのプロトコル状態の**1フレーム**で、ある瞬間の
`show` コマンドダンプに相当します。シナリオに必要なフィールドだけ渡せばよく、すべて任意で
妥当な既定値を持ちます。

<a id="fields-the-bundled-collectors-do-not-fill"></a>
**Fields the bundled collectors do not fill / 同梱の collector が埋めない欄.** The collectors in this repository
(`clab-collect.js`, `clab-srl-collect.js`, `clab-iosxe-collect.js`, `frr-collect.js`, `genie-to-xray.js`) do not write
`sv_link_up`, `r1_ping_ok`, `target_rid` / `r1_rid` / `r2_rid`, `rid_duplicate`, `dr_rid` / `bdr_rid`, `has_redistribute`, `route_map_status`, `config_next_hop`, `bgp_next_hop`, `has_next_hop_self`, `has_update_source`, `r2_lp` / `r3_lp`, `best_path_via`, `max_prefix_limit`, `prefix_list_deny`, `neighbor_ip` and the §4.5 static fields. The engine reads them when an adapter provides them, so on a live lab read by these collectors the page does
not report a duplicate BGP Router ID (OSPF: see `lab_state` / `ospf-if`), `update-source`, `next-hop-self`, a route-map result or a prefix-list deny.

このリポジトリの collector (`clab-collect.js`・`clab-srl-collect.js`・`clab-iosxe-collect.js`・`frr-collect.js`・
`genie-to-xray.js`) は、`sv_link_up`・`r1_ping_ok`・`target_rid` / `r1_rid` / `r2_rid`・`rid_duplicate`・`dr_rid` / `bdr_rid`・`has_redistribute`・`route_map_status`・`config_next_hop`・`bgp_next_hop`・`has_next_hop_self`・`has_update_source`・`r2_lp` / `r3_lp`・`best_path_via`・`max_prefix_limit`・`prefix_list_deny`・`neighbor_ip`・§4.5 の静的経路の欄 を書きません。
adapter が渡せばエンジンは読みますが、これらの collector で読んだ生きたラボでは、BGP の Router ID の重複 (OSPF は `lab_state` / `ospf-if` が出す)・`update-source`・
`next-hop-self`・route-map の結果・prefix-list の拒否を画面は出しません。

### 4.1 L0 — Interfaces / インターフェース

| Field | Type | Meaning / 意味 |
|---|---|---|
| `interfaces` | object | `{ "eth0": { up: true, ip: "10.202.0.20/24" }, … }`. Per-interface link state + address (`ip` = the first **IPv4** address — an IPv6 address, e.g. a link-local `fe80::…`, is skipped; `ip: ""` when the interface has no IPv4 address; an unnumbered interface that borrows a loopback /32 also has `unnumbered: true`). IF ごとのリンク状態 + アドレス (`ip` は最初の **IPv4** アドレス — IPv6 (リンクローカルの `fe80::…` など) は飛ばす・IPv4 アドレスの無い IF は `ip: ""`・ループバックの /32 を借りる unnumbered の IF は `unnumbered: true` も付く)。 |
| `wan_iface` | string | Name of the uplink/WAN interface. 上流(WAN)IF 名。 |
| `lan_iface` | string | Name of the downlink/LAN interface. 下流(LAN)IF 名。 |
| `sv_link_up` | boolean | Source/server-side link up (for server-origin pings). 送信元(サーバ)側リンクの up。 |

### 4.2 L4 — Route resolution / 経路解決

| Field | Type | Meaning / 意味 |
|---|---|---|
| `route_resolution` | object | The forwarding decision (see below). 転送判断(下表)。 |
| `ping_ok` | boolean | End-to-end reachability succeeded. エンド間到達成功。 |
| `r1_ping_ok` | boolean | Reachability from the origin node itself (next-hop reachability). 起点ノード自身からの到達性(next-hop 到達)。 |

`route_resolution` (often `rr`):

| Field | Type | Meaning / 意味 |
|---|---|---|
| `target` | string | Destination being resolved, e.g. `"3.3.3.3"`. 解決対象の宛先。 |
| `resolved` | boolean | A route exists. 経路が存在するか。 |
| `out_iface` | string | Outgoing interface for that route. その経路の出力 IF。 |
| `next_hop` | string | Next-hop IP. ネクストホップ IP。 |
| `matched_prefix` | string | The matched route prefix, e.g. `"3.3.3.3/32"`. マッチした経路プレフィックス。 |
| `protocol` | string | `"ospf"` \| `"bgp"` \| `"static"` \| `"connected"`. 経路の由来プロトコル。 |

`routing_table[]` (written by the collectors; one row per route the router lists):

| Field | Type | Meaning / 意味 |
|---|---|---|
| `prefix` | string | The route, e.g. `"198.51.100.0/24"`. 経路。 |
| `protocol` | string | Where it comes from (`ospf`, `bgp`, `static`, `connected`, …). 由来。 |
| `next_hop` | string | The next hop as the router lists it (`""` for a directly connected route). ルータが示す次の段 (直結は `""`)。 |
| `out_iface` | string | Outgoing interface (`""` when the router does not name one, e.g. a recursive next hop). 出口 IF (再帰の次の段などで名前が無い時は `""`)。 |
| `selected` | boolean | The router's selected route for the prefix (`>`). そのプレフィックスでルータが選んだ経路 (`>`)。 |
| `nexthops` | array | Only with 2+ installed next hops (ECMP): `[{ip, iface}]`. 入っている次の段が 2 つ以上 (ECMP) の時だけ。 |
| `resolved_via` | object | **Added in v1.3.1; absent when the next hop is not recursive or the source does not say.** For a recursive next hop (FRR `via X (recursive)`): `{ ip, iface }` of the next hop the router resolved it through (FRR's `*` line under it). `via_mgmt: true` when that next hop is on the containerlab management network (left out with `--exclude-mgmt`) = inside the lab topology the next hop is not reachable. **v1.3.2 で追加・次の段が再帰でない時や元のデータが言わない時は無い。** 再帰の次の段 (FRR の `via X (recursive)`) で、ルータがそれを解いた次の段の `{ ip, iface }` (FRR でその下の `*` の行)。その次の段が containerlab の管理網 (`--exclude-mgmt` で外れる) の上なら `via_mgmt: true` = ラボのトポロジの中では届いていない。 |

### 4.3 OSPF

| Field | Type | Meaning / 意味 |
|---|---|---|
| `neighbor_state` | string | Adjacency FSM state: `Full` / `2-Way` / `Init` / `ExStart` / `Exchange` / `Loading` / `None`. 隣接 FSM 状態。 |
| `has_full` | boolean | Has at least one Full adjacency. Full 隣接が1つ以上ある。 |
| `full_count` | number | Number of Full neighbors. Full ネイバー数。 |
| `ospf_active_on_interface` | boolean | OSPF is enabled & sending Hellos on the interface. IF 上で OSPF 有効・Hello 送信中。 |
| `peer_sending_hello` | boolean | The peer's Hello is being received. 対向の Hello を受信している。 |
| `target_hello` / `r1_hello` / `r2_hello` | number | Hello timer (seconds) per node. ノード別 Hello タイマ(秒)。 |
| `timer_match` | boolean | Hello/Dead timers match between peers. 両端で Hello/Dead タイマが一致。 |
| `target_area` / `r1_area` / `r2_area` | string | OSPF area id, e.g. `"0.0.0.0"`. OSPF エリア id。 |
| `area_match` | boolean | Areas match between peers. The bundled collectors set `true` only when the node has a Full OSPF neighbour (Full implies the same area) and leave it out otherwise; with two or more links it does not say which one. The comparison per link is `ospf_ifaces[].mismatch` (below). 両端でエリア一致。同梱の collector は Full の隣が在る時だけ `true` を付け (Full なら area は同じ)、それ以外は付けない。リンクが 2 本以上でもどのリンクかは言わない。リンクごとの比べは `ospf_ifaces[].mismatch` (下記)。 |
| `target_rid` / `r1_rid` / `r2_rid` | string | OSPF Router ID per node. ノード別 Router ID。 |
| `rid_duplicate` | boolean | Duplicate Router ID detected. Router ID 重複を検出。 |
| `dr_rid` / `bdr_rid` | string | DR / BDR Router ID (broadcast networks). DR / BDR の Router ID(broadcast ネットワーク)。 |
| `is_passive` | boolean | Interface is `passive-interface` (no Hellos). IF が `passive-interface`(Hello を送らない)。 |
| `has_redistribute` | boolean | Redistribution is configured. 再配布が設定されている。 |
| `route_map_status` | string | Route-map result: `"permit"` / `"deny"`. ルートマップ結果。 |
| `lsdb_prefixes` | array | `[{ text, own, via }]` — the prefixes the DeepDive's LSDB panel lists. **Not the same on every collector**: `clab-collect.js`, `frr-collect.js` and `clab-iosxe-collect.js` take them from the routing table (the OSPF rows of `show ip route`, selected or not = the routes OSPF computed, not the LSAs: a prefix whose LSA is in the database but which OSPF has no route for is not listed, and the advertising router is not known); `clab-srl-collect.js` takes the stub networks of the router LSAs (`via` = the advertising router) and falls back to the routing table when the read has no LSDB. DeepDive の LSDB の板が出す prefix。**collector で中身が違う**: `clab-collect.js`・`frr-collect.js`・`clab-iosxe-collect.js` は経路表から (`show ip route` の OSPF の行・選ばれていない行も含む = OSPF が計算した経路で LSA ではない。LSA が在っても OSPF の経路が無い prefix は出ず、広告元も分からない)・`clab-srl-collect.js` は router LSA の stub network から (`via` = 広告元・LSDB が読めない時は経路表から)。 |
| `ospf_lsdb` | array | `[{ type, ls_id, adv_router, area, prefix?, metric_type? }]` — the router's LSAs (router / network / summary / asbr-summary / external) from `show ip ospf database json`, without those at MaxAge (being flushed); `prefix` on external LSAs. Written by `clab-collect.js` (live, from 1.4) and by `frr-collect.js` (saved show output, with `age` / `seq`). The page does not read it yet. ルータの LSA (`show ip ospf database json`・MaxAge の物を除く)。`clab-collect.js` (1.4 から) と `frr-collect.js` が書く。頁はまだ読まない。 |
| `ospf_router_id` | string | This router's OSPF router ID (`show ip ospf json`; `clab-collect.js` from 1.4). 自分の OSPF の Router ID。 |
| `ospf_stubs` | array | `[{ prefix, area }]` — the stub networks in this router's own router LSA (`show ip ospf database router self-originate json`) = the prefixes it advertises as stubs (loopbacks, passive / point-to-point links). 自分の router LSA の stub network。 |
| `ospf_router_lsas` | array | `[{ adv_router, area, stubs: [prefix] }]` — every router LSA this router holds (`show ip ospf database router json`, without MaxAge), with the stub networks in it = who advertises which stub prefix, including routers that were not collected. このルータが持つ全部の router LSA と、その中の stub network (誰がどの prefix を出しているか)。 |
| `ospf_routes` | object | `{ "<prefix>": { type, area?, cost, adv? } }` — OSPF's own route table (`show ip ospf route json`): `type` `N` / `N IA` / `N E1` / `N E2`, `adv` = advertising routers. OSPF が計算した経路 (`show ip ospf route json`)。 |
| `ospf_ifaces` | object | OSPF interface → its values (see below). Optional. OSPF の interface ごとの値(下記)。任意。 |

**`ospf_ifaces` — one row per OSPFv2 interface / OSPF の interface ごとの行** (loopbacks and the management network are left
out; the collectors fill it from `show ip ospf interface` and, on Cisco IOS, `show ip interface` for the MTU).
**`null` means the router did not report the value** — a page shows it as `?` and never compares it.
ループバックと管理ネットワークは除く。**`null` = ルータが報告しなかった値**(頁は `?` と出し、比べない)。

| Field | Type | Meaning / 意味 |
|---|---|---|
| `peer` | string | Topology neighbour on this interface (`''` when the topology does not say). この IF の先の隣(トポロジに無ければ `''`)。 |
| `area` | string \| null | Area as the router prints it (`"0"` and `"0.0.0.0"` are the same area). ルータが出すままの area。 |
| `mtu` | number \| null | IP MTU (bytes), the value OSPF puts in its DBD packets. IP MTU。 |
| `hello` / `dead` | number \| null | Hello / dead intervals (s). Hello / dead 間隔(秒)。 |
| `network_type` | string \| null | `broadcast` / `point-to-point` / `nbma` / `point-to-multipoint` / … |
| `cost` | number \| null | Interface cost. コスト。 |
| `role` | string \| null | `DR` / `BDR` / `DROTHER` / `P2P` / `WAITING` / `DOWN` / … |
| `priority` | number \| null | DR priority. DR 優先度。 |
| `passive` | boolean \| null | Passive interface (sends no Hellos). passive(Hello を送らない)。 |
| `auth` | string \| null | `none` / `simple` / `md5`, or the router's own word when it says only that one is configured. 認証。 |
| `neighbors` / `neighbors_adjacent` | number \| null | Neighbours seen / adjacent on this interface. 見えている隣 / 隣接した隣の数。 |
| `peer_iface` | string | The neighbour's name for its end of the link (added by `clab-xray-collect.js`). 隣側の IF 名。 |
| `remote` | object | The neighbour's row for that end (same fields). 隣側の行(同じ欄)。 |
| `mismatch` | string[] | Fields that must be equal for an adjacency and are not: `area` `mtu` `hello` `dead` `network_type` `auth`, plus `passive` when either end is passive. Fields one end did not report are not compared. 合わないと隣接できない欄で、合っていない物。片方が報告しない欄は比べない。 |
| `peer_not_router` | boolean | `true` when the other end of the link is a device network-xray does not read as a router (a Linux host): the interface has no OSPF neighbour to wait for and is not counted as "no adjacency". Left out otherwise. 線の向こうがルータでない機器 (Linux のホスト) の時だけ `true`。待つ隣が無いので「隣接なし」と数えない。 |

`peer_iface`, `remote`, `mismatch` and `peer_not_router` need both ends' states, so `clab-xray-collect.js` adds them (a per-node collector
cannot see the peer). `peer_iface` / `remote` / `mismatch` / `peer_not_router` は両端の状態が要るので、`clab-xray-collect.js` が足します。

> **Multi-node form / 多ノード版** — for topologies with several peers (e.g. a triangle),
> use per-node fields named `<nodeId>_<field>`: `r3_has_full`, `r2_hello`, `r3_established`, …
> 複数ピア(三角等)では `<nodeId>_<field>` 形式のノード別フィールドを使います。

> **Per-link fields (drop-in overlay / node panel) / リンク別フィールド** — `xray-topo-overlay.js`
> and `xray-node-panel.js` read these `<peer>_…` keys to draw each adjacency:
> `<peer>_iface` (interface facing that peer), `<peer>_has_full` (adjacency Full / session Established),
> and **`<peer>_proto`** (`"bgp"` | `"ospf"` — the protocol of the session *on that link*).
> The tunnel colour is a **per-link** property, so both ends must carry the same `<peer>_proto`
> (e.g. `r1.r2_proto === r2.r1_proto === "bgp"`) or the same link would be coloured differently from
> each end. If `<peer>_proto` is absent the renderers fall back to the node's overall `protocol`.
> トンネル色はリンク別属性。両端が同じ `<peer>_proto` を持たせること(無ければ node の `protocol` に fallback)。
> Without `<peer>_has_full` a link gets no tunnel colour: an interface that is up is not an adjacency.
> An interface with `interfaces.<if>.up === false` is drawn down, and a trace stops at a router whose egress is down.
> `<peer>_has_full` が無いリンクはトンネル色を付けない (IF が up なだけでは隣接ではない)。
> `interfaces.<if>.up === false` の IF は down で描き、出口が down のルータで経路の線は止まる。

### 4.4 BGP

| Field | Type | Meaning / 意味 |
|---|---|---|
| `is_established` | boolean | BGP session is Established. BGP セッション確立。 |
| `bgp_state` | string | Session state string: `Established` / `Idle` / `Active` / `Connect` / … セッション状態文字列。 |
| `<nodeId>_established` | boolean | Per-peer session state, e.g. `r2_established`. ピア別セッション状態。 |
| `bgp_next_hop` | string | BGP next-hop IP. BGP ネクストホップ。 |
| `config_next_hop` | string | Configured (static) next-hop. 設定上の(静的)ネクストホップ。 |
| `has_next_hop_self` | boolean | `next-hop-self` is configured. `next-hop-self` 設定済み。 |
| `has_update_source` | boolean | `update-source` is configured. `update-source` 設定済み。 |
| `r2_lp` / `r3_lp` | number | LOCAL_PREF per peer. ピア別 LOCAL_PREF。 |
| `best_path_via` | string | Which peer the best path goes through. ベストパスの経由ピア。 |
| `pfx_rcvd` | number | Prefixes received. 受信プレフィックス数。 |
| `max_prefix_limit` | number | `maximum-prefix` limit. maximum-prefix 上限。 |
| `prefix_list_deny` | boolean | A prefix-list is denying the route. prefix-list で拒否されている。 |
| `neighbor_ip` | string | Peer IP address. ピア IP アドレス。 |
| `policy_config` | object | The BGP / OSPF policy lines of the running-config, as `policy-parse.js` reads them (FRR): `bgp` (`as`, `neighbors` with their `route_map` / `prefix_list` in / out, `networks`, `redistribute`), `ospf` (`redistribute`), `prefix_lists`, `route_maps`. Only when the collector was asked for it (`--policy-config` / `XRAY_POLICY_CONFIG=1`; off by default, so the state holds no configuration text) and the router has some. Never a password, key, description or community. `explain_plan` reads it to tie a route-map line to its neighbor. running-config のポリシーの行 (`--policy-config` を付けた時だけ・既定では残さない)。 |

Each entry in `bgp_routes[]` carries the visible attributes (`prefix`, `next_hop`, `as_path`,
`local_pref`, `weight`, `metric`, `origin`, `status` e.g. `*>`) plus one optional authority field:

| Field | Type | Meaning / 意味 |
|---|---|---|
| `prefixlen` | number | Prefix length (`24` for `203.0.113.0/24`). FRR gives `prefix` without the length, so the table shows `prefix/prefixlen`; `prefix` itself is kept as FRR gives it (problem checks compare it). プレフィックス長。 |
| `multipath` | boolean | `true` on every path FRR marks multipath (`=` in `show bgp`): with `maximum-paths`, 2+ equal paths are all installed and share the traffic (ECMP). The best keeps `status` `*>` (the representative, advertised to neighbors); the others get `*=`. Absent when the prefix has no ECMP. multipath = 一緒に転送に使う等価の経路。 |
| `vrf` | string | The VRF of the route (`show ip bgp vrf all json`), only when it is not the default VRF. The same prefix can be in two VRFs; the DeepDive shows one VRF at a time. VRF 名 (default 以外の時だけ)。 |
| `peer_type` | string | `ebgp` / `ibgp` / `confed`: how the path was learned, for the eBGP > iBGP step. FRR: `paths[].pathFrom` (`internal` = `ibgp`; `external` = `ebgp`, or `confed` when the AS_PATH starts with a confederation segment `( … )`, which FRR also calls external); IOS-XE / Genie: the `i` in the status column. Left out when the router did not say; then the step is not compared. 経路の学び方 (eBGP > iBGP の段に使う)。無い時はその段を比べない。 |
| `reason` | string | **(iii) best-path reason authority.** The reason stored for the best route: FRR's own `show bgp … json` `paths[].bestpath.selectionReason` (e.g. `Local Pref`, `MED`, `Older Path`, `Router ID`), or, for Cisco IOS-XE (which prints none), the step the collector worked out from the printed columns (`state.nos = 'ios-xe'` tells the readers which). This is the field the collectors write and the panels / `xray-query.js` read; `sel_reason` is read as a synonym. When present it is the FIRST authority for naming the decider. 保存された選択理由 (FRR 自身の selectionReason、IOS-XE では collector が表示の列から割り出した段)。collector が書き、画面と `xray-query.js` が読む欄 (`sel_reason` も同じ物として読む)。存在すれば決定理由の第一権威。 |

**Best-path reason: authority vs. derivation / ベストパス理由の権威と導出.**
The Best-Path Decision panel names the deciding criterion and lists the full FRR default order as a ladder; network-xray
itself compares the visible attributes up to MED, then eBGP > iBGP when every path still compared has `peer_type`; a
step after that is named only from `reason` (below) or left unnamed ("a step the table does not show") — the same split as the README's "What the router reports, and what network-xray works out" table:
(Weight → LocPref → Local route → AS-Path → Origin → MED → eBGP&gt;iBGP → IGP metric → **Older Path\* (RFC 5004)** →
Router ID → Neighbor IP; \* Older Path only between eBGP paths, skipped with `bgp bestpath compare-routerid` — FRR's
`bgp_path_info_cmp()`).
Two data sources are supported, in priority order:
1. **Authority** — if a route carries `reason` (or `sel_reason`), that string names the decider verbatim whenever the
   visible attributes do not decide (a backend that runs `show bgp … json` supplies FRR's; the IOS-XE collector supplies
   the step it worked out, and the view says it is derived, not reported). When the visible attributes
   do decide within the winner's neighbor AS (e.g. MED), the view names that step: FRR's `selectionReason` is only its
   last pairwise comparison (with three paths it can name a step against another path, e.g. `Older Path`).
   `First path received` / `Nothing to select` name no step and are not used.
   権威: 可視属性で決まらない時は `reason` (FRR の文字列・IOS-XE では collector が割り出した段 = 導出と明記) をそのまま採用。
   可視属性で決まる時はその段 (FRR の selectionReason は最後の 1 組の比較の理由に過ぎない)。
2. **Derivation** — with no backend (this OSS gallery: recorded demos, `show ip bgp` pastes) the
   decider is derived from the visible attributes in FRR's default comparison order (Weight → LocPrf → AS-Path →
   Origin → MED → eBGP > iBGP; the last one only when every path still compared has `peer_type`). A pure
   visible-attribute tie is not attributed to one step: the view says FRR decides by a step the table does not
   show (eBGP > iBGP [left out when it was compared] → IGP metric → **Older Path (RFC 5004)**, only between eBGP paths → Router ID, always
   compared — FRR's `bgp_path_info_cmp()`; recorded FRR 8.4 / 10.7.1: two equal iBGP paths → `Router ID`).
   backend が無い場合は可視属性から FRR 既定順で導出。可視属性が完全に同値のタイは 1 つの段に帰属させず、
   「表に出ない段 (eBGP > iBGP → IGP metric → Older Path [eBGP どうしのみ] → Router ID [常に]) で決まる」と書く。

### 4.5 Static routes / 静的経路

| Field | Type | Meaning / 意味 |
|---|---|---|
| `has_static` | boolean | A static route is present. 静的経路がある。 |
| `static_is_best` | boolean | The static route is the selected best path. 静的経路がベストとして選択されている。 |
| `static_nh_valid` | boolean | The static next-hop is reachable. 静的ネクストホップが到達可能。 |

### 4.6 Links / リンク別 — `peer_links`

The per-peer keys (`<peer>_iface`, `<peer>_has_full`, …) are keyed by the neighbor's **name**, so they can hold only one
link per neighbor. `peer_links` (emitted by `clab-collect.js` and `clab-srl-collect.js`) keeps **one row per link** — the
DeepDive uses it to draw every tunnel, including a second link to the same neighbor and a spare link without an IP.
Additive: the per-peer keys are unchanged. When there are two or more links (or sessions) to one neighbor, the per-peer
keys come from the one that is **up** (Full / Established).

隣ごとのキー (`<peer>_iface`・`<peer>_has_full` …) は相手の**名前**で引くので、1 つの相手に 1 本のリンクしか持てません。
`peer_links` (`clab-collect.js`・`clab-srl-collect.js` が出す) は**リンク 1 本ごとに 1 行**を持ち、DeepDive はこれで全部の
トンネル (同じ相手への 2 本目・IP の無い予備のリンクも) を描きます。追加の項目で、隣ごとのキーはそのまま。1 つの相手へ
リンク (セッション) が 2 本以上ある時は、隣ごとのキーは**張れている方** (Full / Established) から取ります。

| Field | Type | Meaning / 意味 |
|---|---|---|
| `peer_links[]` | array | One row per link: `{ iface, peer, up, ip, full, state, ospf_full, ospf_state, peer_ip }` — `iface` = this node's interface, `peer` = the neighbor on it, `up` / `ip` = that interface, `full` / `state` = the session on this link (BGP Established or OSPF Full; `"Down"` when nothing runs on it), `ospf_full` / `ospf_state` = the OSPF adjacency on this interface, `peer_ip` = the neighbor's address. A session that only uses the loopback (iBGP over `lo`) owns no link and is not a row. リンク 1 本ごとの行。`iface` = 自分の IF・`peer` = その先の相手・`up` / `ip` = その IF・`full` / `state` = このリンクのセッション (BGP Established か OSPF Full・何も動いていなければ `"Down"`)・`ospf_full` / `ospf_state` = この IF の OSPF 隣接・`peer_ip` = 相手のアドレス。ループバックだけを使うセッション (`lo` 越しの iBGP) はリンクを持たないので行にならない。 SR Linux (`clab-srl-collect.js`) の行は `ospf_full` / `ospf_state` の代わりに `proto` (`"ospf"` / `"bgp"`) を持つ (SR Linux rows carry `proto` instead of `ospf_full` / `ospf_state`). |
| `peer_links[].bgp_over_lo` | boolean | `true` when the BGP state on this row is a loopback session to this neighbor that is carried over this link (found from the routing table: the route to the neighbor's address leaves through this link — the default route `0.0.0.0/0` is never used for this). この行の BGP の状態が、この相手へのループバックのセッションで、このリンクを通っている時に `true` (経路表で、相手のアドレスへの経路がこのリンクから出ることで判断・既定経路 `0.0.0.0/0` は使わない)。 |

### 4.7 Meta / メタ

| Field | Type | Meaning / 意味 |
|---|---|---|
| `target_on_path` | boolean | Whether the inspected node sits on the active forwarding path. `false` dims its packet/ping animation ("bystander"). 調査対象が実際の転送経路上にいるか。`false` で packet/ping 演出を抑制(傍観者)。 |
| `cleared` | boolean | The scenario is in its "solved/healthy" final state. シナリオが「解決済み/正常」最終状態。 |
| `nos` | string | Which NOS the state came from, e.g. `"srlinux"` (set by `clab-srl-collect.js`). Absent = FRR. The Best-Path panel shows its order legend only for the orders it knows (FRR, and IOS-XE when `nos` starts with `ios`); for another NOS (e.g. `srlinux`) it shows no legend rather than a wrong one. どの NOS の状態か (例 `"srlinux"`・`clab-srl-collect.js` が付ける)。無ければ FRR。Best-Path の欄は、知っている順 (FRR と、`nos` が `ios` で始まる時の IOS-XE) の時だけ凡例を出し、ほかの NOS (例 `srlinux`) では間違った凡例を出さずに凡例なしにする。 |

---

## 5. Seams — injecting live data / ライブデータの注入

**EN** — Two pieces the engine would normally pull from a backend are *injected* by you. In
standalone use, inject static values; with a backend, inject fetchers. Both have no-op
fallbacks, so the engine still renders if you omit them.

**JA** — エンジンが通常バックエンドから取る2点を、あなたが*注入*します。standalone では静的値、
バックエンドありなら fetcher を注入。両方とも no-op フォールバックがあるので、省略しても描画は動きます。

### Seam A — topology / トポロジ

```js
window._xrayTopologyData = {
  subnets: { "net-r1r2": "10.202.0.0/24", "net-r2r3": "10.203.0.0/24", … },
  nodes:   { "r1": [ { name:"eth0", ip:"…", prefix:24, state:"UP" }, … ], … }
};
// optional fallback hook the engine calls if the above is unset:
window._xrayEnsureTopology = function () { /* set window._xrayTopologyData */ };
```

Drives per-link UP/DOWN colouring and subnet labels.
リンクごとの UP/DOWN 色とサブネットラベルを駆動します。

### Seam B — traceroute / トレースルート

```js
window._xrayTraceFetcher = function (id) {
  return Promise.resolve({ success: true, reached: true, hops: ["r2", "r3"] });
};
```

Drives the path arrows: `reached:false` → no arrow (no path); `hops.length<=1` → direct;
`hops.length>1` → multi-hop / detour.
経路矢印を駆動します:`reached:false` → 矢印なし(経路なし)/ `hops` 1要素 → 直結 /
2要素以上 → 多ホップ(迂回)。

**Live ping/packet animation (optional) / ping・パケット演出(任意)**

**EN** — The same `trace` plus `ping_ok` (§4) and `ping_mode` (§3) also drive a **live packet
("ping orb") animation** — a moving dot that shows traffic flowing along the path and through the
inspected router's cylinder in DeepDive. This is **traffic-specific** (it depends on *which* flow
you trace), separate from the always-meaningful protocol state (OSPF/BGP adjacency, LSDB, beams).
So it's **opt-in**: feed `trace` + `ping_ok` and it animates; omit them (or hide
`.de-ping-orb`/`.de-packet`/`.xray-packet-orb` in CSS) to keep a purely state-focused view. The
demos in this repo hide it on purpose to focus on protocol state; the engine fully supports it.

**JA** — 同じ `trace` に `ping_ok`(§4)と `ping_mode`(§3)を合わせると、**ping オーブ(動く
パケット)演出**が駆動します — 経路上、および DeepDive では調査対象ルータの円柱内を流れる
パケットを表示します。これは**「どの通信を trace したか」に依存する traffic 固有の演出**で、
常に意味を持つプロトコル状態(OSPF/BGP 隣接・LSDB・ビーム)とは別物です。よって**任意**:
`trace`+`ping_ok` を渡せば動き、渡さない(または CSS で `.de-ping-orb`/`.de-packet`/
`.xray-packet-orb` を非表示にする)と状態のみのビューになります。本リポジトリのデモは
プロトコル状態に集中するため意図的に非表示にしていますが、エンジンは完全に対応しています。

### Seam C — BGP table / BGP テーブル (facade method)

```js
// rows array, or a function(state) -> rows so it can reflect the current snapshot:
view.setBgpTable(function (state) {
  return state && state.is_established
    ? [{ prefix: "203.0.113.0/24", nexthop: "10.0.12.1", status: "*>" }]
    : [];   // empty until the session is up
});
```

**EN** — The DeepDive "BGP Table" box (the control-plane RIB shown to the right of the cylinder)
is server-fed in RouteCrushLab, so it is exposed here as a **facade method** rather than an engine
global. Supply `{ prefix, nexthop, status }` rows (or a `function(state)` for snapshot-reactive
content); the facade injects/repaints the box using the engine's built-in styling. Omit it for
OSPF/static demos.

**JA** — DeepDive の「BGP Table」ボックス(円柱の右に出る制御プレーンの RIB)は RouteCrushLab では
サーバ供給のため、ここでは engine グローバルではなく**ファサードのメソッド**として開いています。
`{ prefix, nexthop, status }` の配列(またはスナップショット連動の `function(state)`)を渡すと、
ファサードが engine 既存スタイルで箱を注入・再描画します。OSPF/static のデモでは不要です。

### xray-states.json (schema 1)

**EN** — `clab-xray-collect.js` (and `cml-xray.js` for a Cisco CML2 lab: the same document from `scripts/states-doc.js`, without node places) writes `xray-states.json` next to `xray-states.js` whenever `xray-states.js` is rewritten (`--no-json` turns
it off). With `--watch` that is only when something changed, so `generated` = the time of the last change, not of the last read. Besides the states, it carries the answers X-Ray gives, taken from `scripts/xray-query.js` (nothing new is
inferred): **`routes`** = every selected route of every router with why it won (BGP: the deciding step and the two values
compared, from `why`; OSPF: the out-interface cost), **`adjacencies`** = each OSPF interface pair (up / down, the
mismatched parameters and X-Ray's sentence, from `ospf-if`) and each BGP session (state). For a person: `between` and `detail` (sentences); for a program: `state`, `mismatch_keys`, `bgp_state` and the ends. `nodes` / `edges` use the
columns Grafana's Node graph reads (`fixedx` / `fixedy` = the `graph-posX` / `graph-posY` labels of the topology, only when every router has both; `color` / `thickness`: red and thick = down or mismatched; grey = a link whose interfaces were not read, a router that could not be read, or - in a lab that runs OSPF - a link that is up with no OSPF adjacency, `mainstat` "up, no OSPF"). `routes` /
`adjacencies` are left out where `scripts/xray-query.js` is found neither next to the collector nor in the Docker image (`/opt/network-xray/scripts`). A field may be added; a change
that breaks a reader raises `schema`.

**JA** — `clab-xray-collect.js` (Cisco CML2 のラボでは `cml-xray.js` も・`scripts/states-doc.js` で同じ物を作る・ノードの位置は無し) は `xray-states.js` を書き直すたびに隣に `xray-states.json` も書きます (`--no-json` で止める)。`--watch` では変化があった時だけ書くので、`generated` = 最後に変わった時刻 (最後に読んだ時刻ではない)。
状態に加えて、X-Ray の答えを `scripts/xray-query.js` から入れます (新しく推論しない): **`routes`** = 各ルータの選ばれた
経路と勝った理由 (BGP は決め手の段と比べた 2 つの値 = `why` と同じ・OSPF は出口 IF の cost)、**`adjacencies`** = OSPF の
IF の組ごと (up / down・食い違う設定・X-Ray の文 = `ospf-if` と同じ) と BGP のセッションごと (状態)。人が読む欄 = `between` と `detail` (文)・プログラムが読む欄 = `state`・`mismatch_keys`・`bgp_state` と両端。`nodes` / `edges` は
Grafana の Node graph が読む列 (`fixedx` / `fixedy` = トポロジの `graph-posX` / `graph-posY` のラベル・全ルータにある時だけ、`color` / `thickness`: 赤く太い = down か食い違い・灰 = IF が読めていない線 / 読めなかったルータ / OSPF を使うラボで up だが OSPF の隣り合いが無い線 (`mainstat` は "up, no OSPF"))。`scripts/xray-query.js` が collector の
隣にも Docker の像の中 (`/opt/network-xray/scripts`) にも無い時は `routes` / `adjacencies` を省きます。項目は増えることがあり、読む側が壊れる変更の時は `schema` を上げます。

```json
{ "schema": 1, "generated": "2026-11-22T08:00:00.000Z",
  "states": { "r1": { "...": "the same object as window.LIVE_STATES.r1" } },
  "routes": [ { "router": "r1", "prefix": "8.8.8.0/24", "protocol": "bgp", "next_hop": "10.11.0.20", "out_iface": "eth2",
                "reason": "BGP: Local Pref (100 vs 50)", "deciding_step": "Local Pref" } ],
  "adjacencies": [ { "id": "r1:eth1-r2:eth1", "protocol": "ospf", "between": "r1 eth1 ⇔ r2 eth1", "state": "down",
                     "detail": "OSPF no adjacency — hello 10 ⇔ 5, dead 40 ⇔ 20",
                     "a": "r1", "a_iface": "eth1", "b": "r2", "b_iface": "eth1", "neighbor_state": null, "mismatch_keys": ["hello", "dead"] },
                   { "id": "r1>10.10.0.20", "protocol": "bgp", "between": "r1 ⇔ 10.10.0.20 (AS 65002)", "state": "up",
                     "detail": "eBGP Established, 1 prefix received", "a": "r1", "peer": "10.10.0.20", "remote_as": 65002,
                     "bgp_state": "Established", "prefixes_received": 1 } ],
  "nodes": [ { "id": "r1", "title": "r1", "mainstat": "1 issue", "secondarystat": "3 routes", "color": "#ef4444", "fixedx": 200, "fixedy": 40 } ],
  "edges": [ { "id": "r1:eth1-r2:eth1", "source": "r1", "target": "r2", "mainstat": "OSPF down: hello, dead",
               "secondarystat": "OSPF no adjacency — hello 10 ⇔ 5, dead 40 ⇔ 20", "color": "#ef4444", "thickness": 4 } ] }
```

---

## 6. Bring your own data / 自分のデータで使う

**EN** — Every field above is a standard protocol concept, so the engine is **vendor-neutral**.
RouteCrushLab feeds it FRRouting output, but you can feed it **any** router OS by writing a
small adapter that maps that OS's `show` output into the shapes in §3–§4. The engine never
sees, and never cares, where the data came from.

**JA** — 上記のフィールドはすべて標準的なプロトコル概念なので、エンジンは**ベンダー非依存**です。
RouteCrushLab は FRRouting の出力を渡していますが、その OS の `show` 出力を §3–§4 の形に変換する
小さな adapter を書けば、**どの**ルータ OS でも渡せます。エンジンはデータの出どころを見ないし、
気にしません。

**Already implemented — Nokia SR Linux** is a worked non-FRR adapter: `clab-srl-collect.js` reads
`sr_cli "info from state <path> | as json"` (the SR Linux YANG state) and emits the **same** `state`
shape as the FRR collector — live-verified against a real SR Linux lab (OSPF + BGP), and auto-dispatched
by `clab-xray-collect.js` for `nokia_srlinux` nodes. So a non-FRR vendor here isn't hypothetical; SR
Linux is a reference for what "write a small adapter" looks like end-to-end. / **実装済の非 FRR 例** =
Nokia SR Linux。`clab-srl-collect.js` が `sr_cli "info from state … | as json"`(SR Linux の YANG state)を
読み、FRR collector と同一の `state` を吐きます(実機 OSPF+BGP で live 検証済・`clab-xray-collect.js` が
`nokia_srlinux` を自動 dispatch)。「小さな adapter を書く」の end-to-end 参照実装です。

**Where each field comes from / 各フィールドの出どころ** (for an adapter you write; several of these fields are not filled by the bundled
collectors: [the list](#fields-the-bundled-collectors-do-not-fill) / 自分で書く adapter 向け。同梱の collector が埋めない欄は
[一覧](#fields-the-bundled-collectors-do-not-fill))

| Engine field | FRRouting | Cisco IOS |
|---|---|---|
| `interfaces[].up`, `.ip` | `show interface brief` | `show ip interface brief` |
| `route_resolution.*` | `show ip route <dst>` | `show ip route <dst>` |
| `neighbor_state`, `has_full`, `full_count` | `show ip ospf neighbor` | `show ip ospf neighbor` |
| `*_hello`, `*_area`, `is_passive` | `show ip ospf interface` | `show ip ospf interface` |
| `*_rid`, `rid_duplicate` | `show ip ospf` | `show ip ospf` |
| `dr_rid`, `bdr_rid` | `show ip ospf neighbor` | `show ip ospf neighbor` |
| `is_established`, `bgp_state`, `pfx_rcvd` | `show bgp summary` | `show ip bgp summary` |
| `bgp_next_hop`, `best_path_via` | `show bgp <prefix>` | `show ip bgp <prefix>` |
| `has_next_hop_self`, `has_update_source`, `max_prefix_limit`, `route_map_status` | `show running-config` | `show running-config` |
| `has_static`, `static_is_best`, `static_nh_valid` | `show ip route static` | `show ip route static` |

**Steps / 手順**

1. **EN** Fork this folder (`xray-core.js` + `index.html` + `data.js`).
   **JA** このフォルダ(`xray-core.js` + `index.html` + `data.js`)を fork。
2. **EN** Replace `data.js`: define your `DEMO_CONFIG` (§3) and your scene snapshots
   (`{ topo, trace, state }`, §4–§5). `data.js` is the worked reference example.
   **JA** `data.js` を差し替え:`DEMO_CONFIG`(§3)と各シーンのスナップショット
   (`{ topo, trace, state }`、§4–§5)を定義。`data.js` が動く参照実装です。
3. **EN** Either hand-write the snapshots, or write an adapter that parses your router's
   `show` output into them (the table above is the mapping).
   **JA** スナップショットを手書きするか、ルータの `show` 出力をそれに変換する adapter を書く
   (上の表が対応関係)。
4. **EN** Open `index.html`. No build, no server.
   **JA** `index.html` を開く。ビルド不要・サーバ不要。

---

## 7. Limitations / 制約

- **EN** This is a **renderer**, not a simulator. It draws the state you give it; it does
  not compute routing. — **JA** これは**レンダラ**でありシミュレータではありません。渡された
  状態を描くだけで、ルーティング計算はしません。
- **EN** It renders **snapshots**. Animation between snapshots is cosmetic, not a live feed.
  — **JA** **スナップショット**を描きます。スナップ間のアニメは演出で、ライブフィードでは
  ありません。
- **EN** The engine attaches `window.xray*` globals and expects specific DOM ids/classes
  (§2). It is a browser script, not an ES module. — **JA** エンジンは `window.xray*` の
  グローバルを生やし、特定の DOM id/class(§2)を前提とします。ES モジュールではなく
  ブラウザ script です。
- **EN** This OSS copy is a **comment-free distribution build**; the fully-commented source
  lives inside RouteCrushLab. — **JA** この OSS コピーは**コメント無しの配布ビルド**で、
  フルコメント版ソースは RouteCrushLab 内にあります。
- **EN** Issues are read but carry no SLA, and **pull requests are not merged** (single
  copyright holder, for relicensing); a pull request is still a fine way to show an idea. Forking is welcome under the MIT license.
  — **JA** Issue は読みますが SLA なし、**PR はマージしません**(再ライセンスのため単一著作権者)。案を見せる形として出すのは構いません。
  MIT のもとで fork は歓迎します。
