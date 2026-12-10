[English](../embed.md)

# network-xray を自分のページやツールに組み込む

## エンジンを組み込む

`network-xray` は、生きたルータ／ネットワークの**状態**(OSPF/BGP の隣接・経路・インターフェース)を、
**筋道立てて考えられる絵**にします — パケットがどこへ向かうか、なぜ経路が在る(または無い)のか、
障害がどう波及し復旧するか。**全体トポロジ**と、**「ルータの中」を見る DeepDive 円柱**(転送プレーン、
OSPF/BGP プロセス、hello とネイバー状態から出す LSDB 同期の表示、ルータが報告するインストール経路)を描きます。操作は
`xrayCore` API を数回呼び出すだけです。

> これは **[RouteCrushLab](https://routecrushlab.com/?ref=oss&lang=ja) を動かしているのと同じ描画コア**で、
> フォークではありません — 共有モジュールとして切り出し、本体と食い違わないようにしています。

**実行エンジンの"上"に乗ります** — containerlab のトポロジを貼る／記録したラボを再生する／ライブの
FRR・SR Linux・Cisco IOS-XE (IOL) に向ける。「何が(what)」の上に立つ「なぜ(why)」の層です。

**よそのページ (あなたのページ・ツール・ダッシュボード) には iframe で入れてください。** エンジンの CSS と、エンジンが `<body>` に
付ける印は、動いているページ全体に効きます (X-Ray を開いている間、ページは黒地に明るい文字になり、エンジンと同じ名前の class を使うコンポーネントも見た目が変わります)。
`xray-embed.js` は画面を iframe (`embed.html`・`xray-core.js` と同じ所に置く) の中に入れるので、効き目は枠の中に留まり、
あなたのページの CSS も画面に届きません。呼び方は下のファサードと同じです:

```html
<div id="xray"></div>
<script src="../../xray-embed.js"></script>
```

```js
var x = xrayEmbed.mount('#xray', { src: 'embed.html', height: 520 });   // autoHeight: true で中身の高さに合わせる
x.render(config, { topology, trace });
x.applyState(state);                                                     // または x.startPolling(fetcher, 3000)
x.openDeepDive();  x.on('deepdive', e => console.log(e.open));          // ほかに 'ready'・'size'・'error'
```

メッセージは枠の origin にだけ送り、枠からの物だけを受けます。動くページ: `embed-example.html`。 <!-- nx_embed_iframe -->

**埋め込むページで script を動かせない時 (ダッシュボードの枠・ほかのツールからのリンク): URL だけで。** <!-- nx_embed_url -->
`embed.html?state=<URL>&poll=<秒>` が JSON を 1 つ読んで描きます — `{"version": 1, "config": {...}, "topology": {...},
"trace": {...}, "state": {...}}` (DATA-CONTRACT の形・ルータごとなら `"states": {"r1": {...}, ...}`)。
`poll` は 2〜300 秒ごとに読み直し、変わった時だけ描き直します。試す: `embed.html?state=embed-state-example.json`。

- 読むのは `embed.html` を置いた所と同じサイトの URL だけです。別のサイトから読むには、`embed.html` の隣に
  `embed-allow.json` を置きます: `{"origins": ["https://grafana.example"]}` (そのサイト側も CORS で許すこと)。リンクでは
  サイトを足せません (リンクは誰でも書けるため)。http(s) だけ・cookie は送らず・JSON として読むだけ (動かさない・HTML として入れない)。
- **containerlab:** :8600 の graph のページはルータが変わると自分で描き直すので、iframe には
  `http://<host>:8600/?embed=1&node=r1` を置けば足ります。

| URL に (`?` か `#`) | すること | どこで |
|---|---|---|
| `node=r1` | そのルータを開く (絵にあるルータだけ) | embed.html・:8600 のページ・デモ |
| `deepdive=1` | DeepDive を開く | 同じ |
| `prefix=8.8.8.0/24` | その経路を選ぶ (Routing table の行を押したのと同じ)・BGP の表にあれば Best-Path Decision も開く | 同じ |
| `embed=1` | ページの見出し・説明・上部のバナー・フッターを隠す (再生のボタンと DeepDive は残る) | :8600 のページ・デモ (`embed.html` には元から無い) |
| `embed=1&view=deepdive` | X-Ray の答えを先に (ダッシュボードの枠向け): 全体図を隠し、DeepDive を開いて枠に合わせて縮める | :8600 のページ・デモ・`embed.html` |
| `skin=containerlab` | 決まった skin (`signature`・`containerlab`・`flat-docs`・`accessible`・`slate-light` = 単ノードパネルを明るい地で) | `xray-skin.js` を読むページ |
| `state=…&poll=3` | 描く JSON・3 秒ごとに読み直す | `embed.html` |

コードからも同じ: `x.openDeepDiveFor('r1')`・`x.selectPrefix('8.8.8.0/24')`・`x.setSkin('containerlab')` (skin の形でも可・SKIN-CONTRACT.md)。
絵に無い名前は何もしません。`#node=r2` はページを読み直さずに変えられます。

**埋め込むページの CSP:** `frame-src <network-xray を置いた所>` で枠を許します (`xray-embed.js` を読むなら、同じ所を `script-src` にも)。
枠の中の HTML を掃除するツールは `<iframe>` を消すことがあります (Grafana の Text パネルは、その文書の `disable_sanitize_html` を参照)。
リンクを置く形のツール (例: NetBox の custom link) は `http://<host>:8600/?node={{ object.name }}&deepdive=1` を指せます。

**X-Ray だけのページなら:** エンジンとファサードを直接読み込みます。

```html
<script src="../../xray-core.js"></script>   <!-- エンジン本体(CSS を自己注入) -->
<script src="../../xray-api.js"></script>    <!-- xrayCore ファサード -->
```

```js
var view = xrayCore.renderTopology('#topo', config, { topology, trace });
view.applyState(state);                                   // スナップショット1枚
view.startPolling(() => fetch('/api/state').then(r => r.json()), 3000);  // …またはライブ
view.openDeepDive();                                      // ルータの中へ
```

`config` / `state` の形は **[DATA-CONTRACT.md](../../DATA-CONTRACT.md)** にあります。

### Grafana に入れる

Grafana OSS 12 で試しました。Grafana の側で作る物はありません。

**3 行で始める** (Linux・network-xray が同じマシンの `:8600` で動いている時):

```bash
cd demo/grafana
docker compose up -d          # Grafana 12 とプラグイン 2 つ・data source・dashboard が一度に立つ
# http://localhost:3000 を開く (ログイン無し・見るだけ・この機械からだけ)。network-xray が別の機械なら NX_URL=http://<host>:8600 docker compose up -d
```

**自分の Grafana に入れる:** プラグイン *Infinity* (`yesoreyeram-infinity-datasource`) と *Video* (`innius-video-panel`) を入れ、
Infinity の data source を足して、*Dashboards → New → Import* で [demo/grafana/network-xray-dashboard.json](../../demo/grafana/network-xray-dashboard.json)
を読み、**network-xray** の欄に network-xray の場所を書きます。この場所はブラウザ (絵) と Grafana のサーバー (表) の両方から開くので、
両方から届く場所にします。Node graph は線に矢印を付けますが、意味はありません (隣接に向きは無い)。ラボの全ルータに
`graph-posX` / `graph-posY` のラベルがあればその位置に、無ければ Node graph が自分で並べます。

中身:

- **X-Ray の答えをパネルに** — URL を iframe で出すパネル (community の *Video* `innius-video-panel` の iFrame) に
  `http://<host>:8600/?embed=1&view=deepdive&node=r1` (経路なら `&prefix=8.8.8.0/24` も) を入れると、r1 の DeepDive が
  パネルに収まります (何が悪いか・経路表・Best-Path Decision)。network-xray は X-Frame-Options を付けません。Grafana が
  Content-Security-Policy を送る時は、その `frame-src` に network-xray の場所を足します。Text パネルの
  `disable_sanitize_html` は使わない (Grafana が勧めておらず、Grafana Cloud では使えない)。
- **答えを表と図に** — collector は `xray-states.js` の隣に `xray-states.json` も書きます
  (`http://<host>:8600/static/xray-states.json`・[DATA-CONTRACT.md](../../DATA-CONTRACT.md#xray-statesjson-schema-1))。Infinity data
  source の **Backend** の parser で状態を取得する (Grafana のサーバーが取りに行くので CORS は掛からない):
  - root `routes` → Table: ルータ・prefix・次の hop・**勝った理由** (例 `BGP: Local Pref (100 vs 50)`)
  - root `adjacencies` → Table: 隣接ごとの**何が悪いか** (例 OSPF down・`hello 10 ⇔ 5, dead 40 ⇔ 20`)・BGP の状態
  - root `nodes` と `edges` (query 2 つ) → Node graph: 赤く太い線 = down か食い違い・ルータに問題の数

## containerlab graph テンプレート

すでに **[containerlab](https://containerlab.dev)** でラボを動かしているなら、`xray-graph.html` が
`containerlab graph --template` の drop-in です。稼働中トポロジをノード数・リンク数に固定上限のない全体図で描き
(レイアウトは基本的なもので、NeXt UI と競うことは目指していません)、**ノードをクリックするとその
ノードの X-Ray DeepDive** が開きます:報告された OSPF/BGP 隣接・LSDB 表示・インストール経路。LSDB 表示は報告された OSPF/OSPFv3 経路のプレフィックスを使い、無ければローカルのインターフェースのサブネットと解決した宛先を使います。LSDB 全体は取得していません (SR Linux だけは OSPF のリンク状態データベースから取得します)。隣が何台あっても、
そのノードの**リンクを全部いっぺんに**描き、どのリンクの線も全体図でその相手がいる向きから入ります(リンクの名前は置ける所だけに出します)。

![containerlab deploy のあと graph --template xray-graph.html — ノードをクリックするとルータの中 (OSPF/BGP・LSDB・インストール経路) が見える。本物の containerlab/FRR のラボで記録](../clab-workflow.gif)

```
containerlab graph \
  --topo lab.clab.yml \
  --template xray-graph.html \
  --static-dir <この gallery ディレクトリ> \
  -s 127.0.0.1:8080   # xray-core.js / xray-api.js / clab-xray-bridge.js を serve
```

このリポジトリを clone して `--static-dir` をそこへ向けるだけ。全体図は clab 自身の
`{{ .Name }}` / `{{ .Data }}`(nodes + links)注入から作るのでノード数・リンク数に固定上限はありません (速度はラボの規模によります) — X-Ray は
その上に per-node DeepDive を足します。

> `--static-dir` はそのフォルダの全部のファイルを配信します。clone をそのまま指す時は `-s 127.0.0.1:…` のままに。ほかのマシンから開くなら `./xray.sh --bind 0.0.0.0` を使ってください (ページのファイルだけを配信します)。

### インタラクティブな全体図 — `xray-graph-nextui.html`

`xray.sh`・Docker イメージ・netlab tool の既定は `xray-graph-nextui.html` です。`xray-graph.html` を明示すると**静的・依存ゼロ**の SVG 全体図(素の DOM + SVG・MIT)になります。
**インタラクティブ**なグラフ(ノードをドラッグ・パン/ズームし、開いた DeepDive のリンク角度が
ドラッグに追随する)を明示的に選ぶには:

```
containerlab graph --topo lab.clab.yml --template xray-graph-nextui.html --static-dir <この gallery ディレクトリ> -s 127.0.0.1:8080
```

![記録済みの NeXt UI インタラクティブグラフ — ノードをドラッグすると開いた DeepDive のリンクの線がライブで角度追随・ノードクリックでルータの中を見る。](../nextui-deepdive.gif)

DeepDive エンジン(skin・routing table・Best-Path Decision)は共通で、違いは全体図だけ。変種は
NeXt UI Toolkit(**EPL-1.0**・`js/` `css/` `fonts/` に同梱し `THIRD_PARTY_NOTICES.md` に帰属明記)を bundle します。
`xray-graph.html` は純 MIT のままです。

単独のグラフではなく、自分の GUI の中の欄として使いたい時は → [自分のツールに DeepDive を埋め込む](#自分のツールに-deepdive-を埋め込む)

**live state(任意):** `clab-collect.js` は、稼働中ラボの1ノードの実 FRR 状態を取得し
(`docker exec clab-<lab>-<node> vtysh -c "show … json"`)、DeepDive にそのまま渡せる `state` を出す
小さな Node ツールです。円柱には報告された OSPF/BGP 隣接・LSDB 表示用のプレフィックス・インストール経路が出ます:

```
node clab-collect.js --lab <lab> --node <node> --adj eth0:peerA,eth1:peerB > state.json
# ブラウザ側:  view.openDeepDiveFor('<node>', state)   // state.json を読み込んで渡す
```

neighbor を interface で clab ピアにマップする(任意 IP プランで動く)・OSPF/BGP 対応。collector は
記録した FRR の JSON 出力の self-test で確かめ、3 台の containerlab FRR 8.4 ラボで一度 live で通しました(live state が
DeepDive を駆動)。JSON の形は FRR 10.7.1 (netlab 26.10 の既定) でも確かめています。それ以外の FRR で `… json` のキーが違う
場合は自分で json を集め `--fixtures <dir>` で渡し (コマンドごとに 1 ファイル: `ospf-neighbor.json`・`ospf-interface.json`・
`interface.json`・`route.json`・`bgp-summary.json`・`bgp.json`。`frr-collect.js --from-dir` の `show_ip_….json` の名前ではありません。
ほかの名前のファイルは無いものとして読みます)、raw 出力を issue で報告ください。*(collector 無しではルータの状態がありません。トポロジのファイルから形だけを描き、
ページに **見本の図 — ルータにはつないでいません** と出します。色・線・状態は実物ではありません。)*

**全体を一度に (任意):** `clab-xray-collect.js` は上のことを*全部の*ノードに一度に行います — トポロジのリンクから各ノードの隣接を求め、ノードごとに `clab-collect.js` を動かし、`xray-states.js` (`window.LIVE_STATES`) を資産の隣に書きます。`xray-graph.html` はこれがあれば自動で読み、各ノードの DeepDive に**報告された**状態を出します。無ければ合成の雛形に戻ります (足すだけの手順です):

```
node clab-xray-collect.js lab.clab.yml <この gallery ディレクトリ>     # writes <dir>/xray-states.js
containerlab graph --topo lab.clab.yml --template xray-graph.html --static-dir <この gallery ディレクトリ> -s 127.0.0.1:8080
```
**混在ラボ:** `clab-xray-collect.js` は `VENDORS` 表で振り分けます。SR Linux の kind は `clab-srl-collect.js` (`sr_cli`)、`cisco_iol` は `clab-iosxe-collect.js` (SSH)、その他のノードは、FRR 用の `clab-collect.js` (`vtysh`) で収集を試みます。FRR の様に答えないノード (Linux のホストなど) は図には出ますが、状態は取得しません (未対応)。3 つの collector は同じ `state` の形を使い、1 つの `window.LIVE_STATES` に入ります。SR Linux 1 台を手で渡すには `srl-paste.html` に `sr_cli … | as json` の出力を貼れます。

**ライブ (任意):** `--watch` を付けると collector は一定の間隔で集め直し、何か変わった時だけ `xray-states.js` を書き換えます。`window.LIVE_WATCH` も立てるので、グラフは更新を問い合わせ (既定の NeXt UI の画面は 1 秒ごと・`xray-graph.html` は 3 秒ごとに小さな印のファイルを普通の HTTP で読み、ルータが変わった時だけ `xray-states.js` を読む。WebSocket やサーバからの push はありません)、**開いているノードをその場で**書き換えます (`applyState`・ちらつかず、状態が動いた時だけ描き直す)。`--watch` 無しなら静的なスナップショットで、問い合わせもしません:

```
node clab-xray-collect.js lab.clab.yml <この gallery ディレクトリ> --watch &
containerlab graph --topo lab.clab.yml --template xray-graph.html --static-dir <この gallery ディレクトリ> -s 127.0.0.1:8080
# ラボでリンクを止める → 開いているノードの DeepDive が数秒で変わる。
```
**管理インターフェースを隠す (任意):** containerlab は全ノードに管理用ネットワーク (既定 `172.20.20.0/24`) を付けます。`--exclude-mgmt` を付けると collector がその IF を外し、DeepDive にはトポロジのデータ用リンクだけが出ます。既定以外の管理用ネットワークなら `--mgmt-subnet <cidr>` を渡します。**IF の名前ではなくサブネット**で見分けるので、`eth0` をデータ用に使うラボもそのままです。既定は無効 (何も隠さない):

```
node clab-xray-collect.js lab.clab.yml <この gallery ディレクトリ> --exclude-mgmt
```

## 1 台の欄 — 「Node Properties」 タブにそのまま入れる

全体図が要らない時は、`xray-node-panel.js` が**1 台**のコントロールプレーンの表 — **経路表 + BGP の表 + Best-Path Decision** — を、**位置に依存しない**素の欄として描きます (D3 も座標も依存も無し)。レイアウトを自分で決められないトポロジの GUI の隣に置く用 — 例えば **containerlab / vscode-containerlab のノードの欄**: 利用者がノードを選んだら、そのノードの状態を入れると、グラフには出ない「ルータの中」が見えます。

```html
<script src="../../xray-node-panel.js"></script>
<div id="xray-panel"></div>
<script>
  // nodeState = clab-collect.js が 1 ノード分出すオブジェクト (DATA-CONTRACT.md 参照)
  XrayNodePanel.render(document.getElementById('xray-panel'), nodeState);

  // 小さな図も欲しい時は、経路の矢印をクリックできるノードの図を足す:
  XrayNodePanel.render(document.getElementById('xray-panel'), nodeState, { figure: true });
</script>
```
- **位置に依存しない:** グラフの座標を読まないので、ノードがどこにあっても同じ出力 — ノードを自由に動かす時に向きます。
- **`{ figure: true }`:** ノードを透けた**円柱** (ルータ・中のプロセスはプロトコルの色の点) で描き、選んだ経路の出口 IF へ太い矢印が出る。経路表の行をクリックするとその宛先の出口 IF へ矢印が向く。リンクは**灰色の物理線**、隣接が上がっていればその上に**プロトコルのトンネル** (**OSPF は緑・BGP は紫**、down / 無しは灰色の点線)。`figureStyle: 'box'` (または skin の `panelFigure: "box"`) で箱 + RoutingEngine の円の絵に。`figure` を省くと表だけ。
- **`{ figure: true, positions: {r1:{x,y}, r2:{x,y}, …} }`:** トポロジの JSON / TopoViewer の注釈の座標を渡すと、各リンクを**相手への本当の角度**で描く (図がグラフと合う)。`positions` が無ければ扇形。
- **DeepDive と同じ Best-Path の順** (Weight → LocPrf → AS-Path → Origin → MED → eBGP > iBGP) = *なぜその経路が勝ったか*を同じように説明します。
- **データ:** `clab-collect.js` が出す `routing_table`・`bgp_routes`・`route_resolution` (もう出している物)。
- **ブラウザ無しでファイルに:** `node scripts/xray-render.js <state> r1 --out r1.html` で同じパネルを 1 枚の静的なページに (スクリプト無し・
  外から何も読まない) = どこでも開ける・チケットに付けられる。`--skin slate-light` で明るい地・`--figure box`・`--detail summary`・
  `--before <state>` でそのルータで変わった所と前 | 今。どの見せ方でも同じ印の意味: [docs/ja/showing.md](showing.md)。
- **テーマ:** 色はすべて CSS 変数 (`--xnp-bg`・`--xnp-accent`・`--xnp-ok` …・既定は暗色)。`.xnp-root` で上書きして自分の UI に合わせる、例 `--xnp-bg: var(--vscode-editor-background)`。
- **動く例:** `node-panel.html` (ノードとテーマを選べる・バックエンド無し)。

## 全体図のオーバーレイ — グラフ全体をライブで

`xray-topo-overlay.js` は**全体図そのもの**をライブのコントロールプレーンの絵にします (1 台の欄は 1 台の*中*を、こちらは*全部をまたいで*見る):

1. **リンクを隣接で色分け** — OSPF Full = 緑のリンクの線・BGP Established = 紫のリンクの線・セッション無し = 灰色の破線。ラボが収束する様子やリンクが切れる様子を一目で見られます。
2. **宛先をグラフの上でたどる** — 宛先を選んで送信元のノードをクリックすると、各ルータが報告する経路表 (最長一致) から**推定した経路**が 1 ホップずつ矢印で光ります。経路の無いルータは **✕ DROP**。最後のホップが接続 (leaf) の IF から出す時は、**宛先のネットワークを小さなノードで描き**、最後の矢印がそこに届く — **DELIVERED** (報告された経路表からの推定で、パケットの試験ではありません)。リンクを切ると経路が変わります — 集めた状態が変わったからです。

```html
<script src="../../xray-topo-overlay.js"></script>
<div id="xray-topo"></div>
<script>
  // states = clab-xray-collect.js の window.LIVE_STATES ({ r1:{…}, r2:{…} });
  // positions = トポロジの JSON / TopoViewer の注釈から取ったノードの座標。
  XrayTopoOverlay.render(document.getElementById('xray-topo'), { states, positions });
</script>
```
- **そのまま入れられ・依存なし:** 素の DOM + SVG・D3 無し。各ノードの `<peer>_iface` から辺を求めるので、collector が出すノードごとの状態だけを渡せばよい (辺の一覧は要らない)。
- **推定した経路:** 各ルータが報告する経路表 (`routing_table`・最長一致) をたどります。障害の後も含め、集めた経路が変わると変わります。
- **テーマ:** 色はすべて CSS 変数 (`--xto-ospf`・`--xto-bgp`・`--xto-trace` …) を `.xto-root` で (1 台の欄と同じ仕組み) — 自分の UI / VS Code のテーマの変数に合わせる。
- **`{ draggable: true }`:** ノードをドラッグで動かせる (containerlab の TopoViewer のように)。動かさないクリックは宛先のたどりの起点を変えるだけ。`onMove(name, {x,y})` を渡すと新しい座標を自分のトポロジの注釈に保存できる。タッチも動く (pointer events)。
- **動く例:** `topo-overlay.html` (場面とテーマを選べる・ワンクリックでリンクを切る・ドラッグできる)。

### ノードをクリック → 中を見る (2 つを組み合わせる)

オーバーレイと 1 台の欄は一緒に使う作りです: `onSelect(name, state)` がノードのクリック時 (と既定のノードで 1 回) に呼ばれるので、`XrayNodePanel.render` につなぐと全体図が**クリックで中を見られるツール**になります — 左に全体図、右に選んだルータの**経路 / BGP / Best-Path + 図**。「Node Properties」 タブと同じ形です:

```html
<script src="../../xray-topo-overlay.js"></script>
<script src="../../xray-node-panel.js"></script>
<div id="graph"></div><div id="detail"></div>
<script>
  var positions = { r1:{x,y}, r2:{x,y}, … };          // トポロジの JSON / 注釈から
  XrayTopoOverlay.render(document.getElementById('graph'), { states, positions }, {
    draggable: true,
    onSelect: function (name, state) {                 // ← グラフのノードをクリック
      XrayNodePanel.render(document.getElementById('detail'), state, { figure: true, positions });
    }
  });
</script>
```
両方を同じ `clab-collect.js` の状態が動かすので、そろえる物はありません。`onMoving(name, {x,y})` (ドラッグ中ずっと呼ばれる) で詳細を描き直すと、図の**IF の角度がドラッグに追いかけます**。**動く例:** `topo-explorer.html` (全体図と詳細が並ぶ・ドラッグに追いかける・リンク断の場面)。

## 何に使えるか

- **インタラクティブ教材** — OSPF/BGP の解説をブログ記事や講座に埋め込む。
- **ラボのダッシュボード** — `startPolling()` をラボの collector へ (本番の監視向けではありません)。
- **貼って可視化** — CLI 出力をブラウザに貼るだけでトポロジを再構築、セットアップ不要。
- **ポストモーテム・MOP 図** — 障害前後の状態を描いて「何が迂回したか」を報告書に。

(データはあなたが用意、描くのはエンジン。)

## 自分のネットワークを入れる

2つの方法:

1. **貼る(最速)** — `frr-paste.html` を開いて `show ip route` + `show ip ospf neighbor` を貼る。
   **すべてブラウザ内で動き、config はアップロードされません。** 現在の対応範囲:
   **FRR・OSPF・小規模トポロジ**。BGP は **`bgp-paste.html`** (`show bgp summary` + `show ip bgp` を貼る)。大規模メッシュ・他ベンダーはまだ自動解析しません。
2. **`state` を直接渡す(任意ベンダー)** — ドキュメント化された `config`/`state` を作って
   `view.applyState(state)` を呼ぶ。**Arista・Juniper・containerlab の `cisco_iol` 以外の Cisco の kind** はこの方法:自分の OS の
   `show` 出力を **[DATA-CONTRACT.md](../../DATA-CONTRACT.md)** の形 (state の JSON Schema は [docs/dev/states-schema.json](../dev/states-schema.json))(FRR ↔ Cisco IOS の `show`
   コマンド対応表と、2つの任意シーム付き)に変換する小さなアダプタを書く。
   **`frr-parse.js` がそのアダプタの雛形**なので、コピーして正規表現を自分のベンダー用に差し替える。

自分のページに埋め込むには、このフォルダをコピーして `data.js`(動く参照例)を差し替える。
ping/パケットのアニメはこれらのデモでは非表示(通信内容依存・任意の trace シーム駆動)ですが、
エンジン自体は対応しています — DATA-CONTRACT §Seam B を参照。

## テーマ

`xrayCore.applyTheme('troubleshoot' | 'capture' | 'destroy')` で3つの組み込みパレットを切替。
エンジンは自前の CSS を持つ(自己注入)ため、任意の CSS 変数で自由にテーマ化できるウィジェットでは
まだありません。**この3テーマが対応する見た目**と捉えてください。

## 導入 / 組み込み

現状は**ブラウザにそのまま入れる**形:上の `<script>` を2つ読み込み `window.xrayCore` を使う。
**npm パッケージ・ES Module・TypeScript 型はまだありません** — バンドラ依存ではなく埋め込み第一
(ブログ記事・ダッシュボード・社内ツール)。ESM/型が必要ならフォークして包んでください。

## 自分のツールに DeepDive を埋め込む

X-Ray のノードごとの **DeepDive** は、ほかの UI (containerlab の GUI・NOC のダッシュボード・社内ツール) に**共同開発なしで**入れられるモジュールです。1 ノードの `state` を渡すと、ルータの中の図を描きます。約束はそれだけです。

```html
<script src="../../xray-core.js"></script>
<script src="../../xray-api.js"></script>
<div id="topo"></div>
<div class="xray-deep-engine"></div>   <!-- DeepDive の置き場。全体図を自分で持っているなら #topo は隠す -->

<script>
  var view = xrayCore.renderTopology('#topo', config, { topology });
  // *自分の* UI でノードが選ばれたら、そのノードの state を X-Ray に渡す:
  view.openDeepDiveFor('r1', stateForR1);   // state = show コマンド 1 回分 — DATA-CONTRACT §4
  view.startPolling(() => fetch('/state/r1').then(r => r.json()), 3000);  // …ライブにする
</script>
```
**`state` の出どころは自由** — 決まった形を出せれば何でも。containerlab / FRR なら **`clab-collect.js`** が `vtysh … json` からノードごとに作ります (経路・OSPF/BGP の隣接・インストールされた next-hop)。ほかのベンダーも `show` の出力を同じように対応付けます (DATA-CONTRACT の FRR↔Cisco の表)。

**全体図の GUI を既に持っている** (containerlab の `graph`・VS Code の画面など) なら、それはそのまま — X-Ray に要るのは DeepDive の置き場 (`.xray-deep-engine`) とノードごとの `state` だけ。全体図を補うもので、置き換えるものではありません。

<!-- rcl-readme-ja-catchup-20261104 -->
