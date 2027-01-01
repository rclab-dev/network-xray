[English](../faq.md)

# network-xray FAQ (よくある質問)

rclab-dev/network-xray を初めて見るネットワークエンジニア向けの短い答えです。どの答えにも、詳しく書いてある
[README](../../README.md) の場所を付けています (README の該当部分は英語です)。

## 何を取得するのか

### network-xray は実際に何をするのですか?

動いている containerlab か netlab のラボのルータから今の状態 (ネイバー・経路・BGP テーブル) を取得し、
ブラウザに描きます。ラボ全体のトポロジの画面と、1 台のルータの中を見る「DeepDive」の画面があります。主に答えるのは
「ルータがなぜその経路を選んだか」です。Best-Path Decision のパネルが BGP の候補を並べ、勝った経路が勝ったわけを
示します。[When to use](../../README.md#when-to-use) と [See it](../../README.md#see-it) を参照してください。

### どのルータの状態を取得できますか?

FRR・Nokia SR Linux (containerlab の kind `nokia_srlinux`)・Cisco IOS-XE IOL (containerlab の kind `cisco_iol`) です。
collector はノードごとの containerlab の `kind` で取得の方法を選ぶので、1 つのラボに 3 つを混ぜられます。試した版は
[When to use](../../README.md#when-to-use) の **Tested with** にあります。

### どうやって取得するのですか?

FRR は `docker exec <node> vtysh -c 'show … json'`、SR Linux は `sr_cli 'info from state … | as json'`、
Cisco IOL は SSH で文字の `show` コマンドを使って取得します。コマンドの一覧は
[When to use](../../README.md#when-to-use) と [Cisco IOS-XE (IOL)](../../README.md#cisco-ios-xe-iol) にあります。ルータに入れる
エージェントは無く、SNMP・gNMI・ストリーミングテレメトリも使いません。

### ルータの設定を変えることはありますか?

ありません。collector が打つのは `show` コマンド (FRR・IOL) と `info from state` (SR Linux) だけで、設定モードには
入りません。IOL では SSH のセッションで `terminal length 0` と `terminal width 0` も打ちますが、そのセッションの間だけの設定です。変えるのは FRR そのものだけで、設定ではありません: `./xray.sh` とリリースの
`run.sh` は、deploy の直後に FRR が上がらなかったルータで FRR を再起動します。絵に出る変化は、すべて自分でラボに加えた変化から来ます。

### Best-Path の勝者は network-xray が計算したものですか?

違います。勝者は必ず、ルータ自身が best と印を付けた経路 (FRR の `bestpath`) です。パネルは候補を
Weight・Local Preference・AS path・origin・MED と、経路ごとの学び方を collector が記録した時はその次の iBGP より eBGP で比べてわけを説明し、
それで決まらない時は FRR 自身の `selectionReason` を出します。理由が保存されていない時は、表に出ない判定の段階 (比べなかった時の iBGP より eBGP・IGP のメトリック・
Older Path・Router ID) で決まったと書き、どの段階かは言い切りません。Cisco IOL では、`show ip bgp` に出る列からわけを割り出します。
[See it](../../README.md#see-it) と [Query from a script or an AI assistant](query.md#スクリプトや-ai-アシスタントから問い合わせる) を参照してください。

## ほかのツールとの違い

### トポロジを描くツール (containerlab graph・NeXt UI・TopoViewer) とどう違いますか?

トポロジを描くツールは、何が何に配線されているかを示します。network-xray はその画面の上に乗るもので、リンクを
その上で動くプロトコルのセッションで色分けし、ルータをクリックするとルーティングテーブル・BGP テーブル・実際に入った
経路を見せます。トポロジ自体には `containerlab graph --template` を使っています。
[containerlab graph template](embed.md#containerlab-graph-テンプレート) を参照してください。

### Batfish のような設定を解析するツールとどう違いますか?

Batfish は設定を読んで、ネットワークがどう動くかをモデルで求めます (多くは deploy の前)。network-xray は、もう動いている
ルータの今の状態 (`show` の出力) を取得し、実際にどう動いたかを描きます。入力も、答える問いも違います。
[When to use](../../README.md#when-to-use) を参照してください。

### SuzieQ のような状態を集めるツールとどう違いますか?

SuzieQ は多くの機器の状態を継続的に集め、表として問い合わせられるようにします。network-xray はラボの各ルータの
最新の状態だけを持ち、1 台のルータの判断を描きます。履歴は残しません。
[When to use](../../README.md#when-to-use) を参照してください。

### 手で `show` の出力を読むのとどう違いますか?

読むのは同じ出力 (`show ip bgp`・`show ip route` など) なので、ルータが出さない事は分かりません。足すのは次の 3 つです:
1 つの宛先の候補を並べて、勝者を決めた判定の段階に印を付ける事・ラボのルータを全部 1 枚の図に描く事・ラボを変えるたびに
描き直す事。`show ip bgp` をすらすら読める人には、判断をほかの人に説明する時に一番役に立ちます。
[Why](../../README.md#why) と [What the router reports, and what network-xray works out](../../README.md#what-the-router-reports-and-what-network-xray-works-out) を参照してください。

### Cisco pyATS / Genie との関係は?

pyATS は機器にログインし、Genie は `show` の出力を解析します。network-xray はルータに届くのに pyATS を使いません。
pyATS で既に出力を集めているなら、`genie-to-xray.js` が Genie の解析済みの JSON を読んで描きます。pyATS のコードは
含んでおらず、要りません (IOS-XE: OSPF と BGP・既定の VRF・IPv4)。
[From Cisco pyATS / Genie output](query.md#cisco-pyats--genie-の出力から) を参照してください。

### シミュレータですか? 監視ツールですか?

どちらでもありません。経路を計算したりプロトコルを動かしたりはせず、ルータが報告する状態を描くだけです。本番の監視に使う
ためのものでもありません。[Scope & maintenance](../../README.md#scope--maintenance) を参照してください。

## どのくらい追いつくか

### ルータの状態をどのくらいの間隔で取得し直しますか?

`xray.sh` と `clab-xray-collect.js --watch` は既定で 1 秒ごとに取得します。`docker run` / netlab のコンテナは
2 秒ごとです (`--interval N` で変えられます)。Cisco IOL のノードは 10 秒ごとです。1 回取得するごとに SSH のログインと
いくつもの `show` コマンドがあるためです (`NX_IOS_INTERVAL` で変えられます)。
[FAQ / Troubleshooting](../../README.md#faq--troubleshooting) と [Cisco IOS-XE (IOL)](../../README.md#cisco-ios-xe-iol) を参照してください。

### ラボでの変化に、画面はどのくらいで追いつきますか?

`xray.sh`・コンテナ・netlab のツールが使う画面 (`xray-graph-nextui.html`) は毎秒新しい状態を確かめ
(静的な `xray-graph.html` は 3 秒ごと)、変わった時だけ描き直すので、変化は数秒のうちに出ます。
ただしプロトコル自体の収束が先です。OSPF の隣接や BGP のセッションが上がる・落ちるには、それぞれの時間がかかります。
[Quick start](../../README.md#quick-start-run-a-lab-in-containerlab) を参照してください。

### ルータが応答しなくなったら?

止まったルータは、わけと一緒に灰色で描きます。応答しなくなったルータは最後の状態を古いという印付きで残し、
10 秒ほど後にまた問い合わせます。その間もほかの部分は更新され続けます。
[netlab tool](../../README.md#netlab-tool) の節を参照してください。

### 大きいラボだと重いですか?

メモリ (FRR 8.4 で `docker stats` で測った値): FRR のルータ 1 台 20 MB ほど。network-xray のコンテナは取得の
合間は 30 MB ほど・ルータの状態を取得する間 (ルータ 1 台に Node.js の取得プロセス 1 つ) は 3 台で最大 110 MB ほど・10 台で 260 MB ほど。
コンテナにメモリの上限を掛ける時は、このピークより上にしてください。1 回の取得し直しは、作り物の FRR のラボ (輪・OSPF のエリア 1 つ・コンテナなし・
`node scripts/scale-bench.js`・Node 24 で 1 回・古めのデスクトップ PC の 1 コア・README と同じ回) で Node の側が 10 台で
約 6 ms・50 台で約 75 ms・100 台で約 240 ms・200 台で約 1 秒。
200 台の state のファイルは 14 MB (OSPF) 〜 38 MB (OSPF と BGP) ほど。OSPF のエリアが多いラボは別には測っていません。

## 限界

### 状態を取得しない (未対応の) ベンダー (Arista cEOS・Juniper・Linux のホストなど) はどうなりますか?

ノードはトポロジに灰色で描かれ、DeepDive には network-xray が状態を取得するルータではないと出ます。ほかのルータは
いつもどおり状態を取得します。ほかの Cisco IOS-XE の kind (`cisco_c8000v`・`cisco_csr1000v`・`cisco_cat9kv`) もまだ取得しません。
[When to use](../../README.md#when-to-use) と [Cisco IOS-XE (IOL)](../../README.md#cisco-ios-xe-iol) を参照してください。
`graph-hide` の label が付いたリンクの無いノード (nrx の graphite = トポロジの Web 表示) はラボの機器ではないので、灰色で描かず、図から外します。

### VRF には対応していますか?

FRR では対応しています。VRF ごとのルーティングテーブルと BGP テーブルを取得し、VRF のボタンで 1 つずつ切り替えます
(管理の VRF `mgmt` には、BGP か OSPF が動いていない限りボタンを付けません)。SR Linux では `default` の network-instance だけを取得します。Cisco IOL では
VRF を取得しません。VRF のあるラボでは、間違った絵の代わりに警告を出します。
[When to use](../../README.md#when-to-use) と [Cisco IOS-XE (IOL)](../../README.md#cisco-ios-xe-iol) を参照してください。

### IPv6 の状態は取得しますか?

FRR では、`router ospf6` のあるルータで OSPFv3 のネイバー・インターフェース・IPv6 のルーティングテーブルを取得します。
IPv6 の BGP テーブルは取得しません。[When to use](../../README.md#when-to-use) を参照してください。

### BGP のどの値を描きますか?

宛先ごとに、ルータの BGP の表にある経路の全部と、その next hop・Local Preference・AS path・origin・MED (FRR と
Cisco IOL は weight も)・ルータが best にした経路 (FRR はルータ自身の理由も)・ECMP の経路。取得しない (未対応の) 物: community・
IPv6 の BGP の表・ルータが表に入れる前に捨てた経路 (隣から届いた、ポリシーの前の物)。

### route-map で変えた事は画面に出ますか?

route-map で変わった値 (Local Preference・MED・AS path の prepend・weight) は次の取得で取り込み、画面に出ます。
Best-Path Decision の欄も新しい値で比べます。route-map そのもの (どの行に当たったか・deny) と community は取得しません:
[同梱の collector が埋めない欄](../../DATA-CONTRACT.md#fields-the-bundled-collectors-do-not-fill)。

### 解析できない出力があったら?

Cisco IOL では、パーサーが分からない行を `parse_warnings` に記録し、画面にその数を出します。推測はしません。
ルータは応えているのに画面が空のままの時は、[経路が出ない](troubleshooting.md#routes-do-not-show) の手順で
ルータを直接確かめられます。

## セキュリティ

### ルータの設定を、どこかのサーバや AI に送りますか?

network-xray が自分から送ることはありません。テレメトリ・アクセス解析・アカウントはありません。ルータから読んだ結果は、
動かしたマシンの画面に出すだけです。貼り付けて使うページもブラウザの中だけで動き、何もアップロードしません。その
マシンは、いつも目の前のマシンとは限りません — 画面をほかのインターフェースに開いた時や、GitHub Codespaces で動かした
時は、「自分のブラウザ」は開いた先のマシンになります。すぐ下の問「**画面を自分のマシンだけに絞るには?**」を参照して
ください。

例外は、自分で AI をつないだ時です。[MCP サーバ](mcp.md)で AI アシスタントをつなぐか、`scripts/xray-query.js` のような
台本を動かしてその出力を AI アシスタントに見せると、その答えが AI に渡ります。クラウドの AI なら、その内容は社外に出ます。
社外に出せない場合は、つながない・そうした使い方をしない、または手元で動く AI を使ってください ([local.md](local.md))。
network-xray 自身が通信する先はすべて [network.md](network.md) にあります。

### 画面にログインはありますか?

ありません。そのポートに届く人なら誰でもラボの状態を見られます。`xray.sh` は既定でこのマシンだけ (`127.0.0.1`) で待ち受けます。
`./xray.sh --bind 0.0.0.0` と `containerlab graph … -s 0.0.0.0:8080` はすべてのインターフェースで待ち受けるので、その時は
マシンを信頼できるネットワークに置いてください。
[Security notes](../../README.md#security-notes) を参照してください。

### コンテナに Docker のソケットが要るのはなぜですか?

`docker run` / netlab のコンテナは FRR と SR Linux を `docker exec` で状態を取得するので、
`/var/run/docker.sock` を渡します。このソケットを使える人はホストの上で何でも root で動かせるので、ラボ用の
マシンでだけ動かしてください。[Security notes](../../README.md#security-notes) を参照してください。

### Docker のソケットを渡さずに動かせますか?

はい、3 つの道があります。イメージの代わりにホストで `./xray.sh` を動かす: ソケットはマウントしませんが、自分の
ユーザで `docker` の CLI を動かすので、そのユーザに同じ権限 (`docker` グループ) が要ります。ホストで collector と
`containerlab graph` を手で動かす (同じ権限が要ります)。または compose のデモ (`demo/compose-ospf`・
`demo/compose-bgp-lp`) を試す: FRR を共有した vty のソケットで状態を取得するので、Docker のソケットは要りません。Docker に
読み取り専用のソケットは無いので、マウントした時の守りは決まったコマンドの一覧で、技術的な境目ではありません。詳しくは
[docs/dev/likely-questions.md](../dev/likely-questions.md) (§8)。

### 画面を自分のマシンだけに絞るには?

`docker run` では、ポートを `-p 127.0.0.1:8600:8600` で公開します (README のコマンドは既にそうなっています)。`-p 8600:8600`
にすると、ほかのマシンからも開けます。`containerlab graph` では `-s 127.0.0.1:8080` を使います。どの始め方のポートと
開き方も 1 つの表にあります: [画面が待ち受ける所](../../README.md#where-the-page-listens-ja)。

### パスワードはどこかに保存されますか?

Cisco IOL では、SSH のパスワードは `NX_IOS_PASSWORD` (既定は `admin`) から取り、askpass のファイルで渡し、
画面にも state にも出しません。SSH のホスト鍵は確かめないので、ラボの管理ネットワークだけで使ってください。
netlab のツールでは、ラボが動いている間 `network-xray.json` にパスワードを含むラボの値が入っており、`netlab down` で
消えます。[Security notes](../../README.md#security-notes) と [netlab tool](../../README.md#netlab-tool) の節を参照してください。

## 試してみる

### 何も入れずに試せますか?

試せます。[録画した Best-Path Decision のデモ](https://rclab-dev.github.io/network-xray/demo/index-bgp-lp.html) は、
実際の FRR のラボをブラウザで再生します。貼り付け用のページ (`frr-paste.html`・`bgp-paste.html`・`srl-paste.html`) は
自分の `show` の出力を描き、すべてブラウザの中で動きます。何もアップロードしません。ネットが無くても動きます: repo の zip (か Release の付属) をダウンロードし、`frr-paste.html` / `bgp-paste.html` をディスクから開きます (読むのは隣の `.js` だけ)。
[See it](../../README.md#see-it) と [Bring your own network](embed.md#自分のネットワークを入れる) を参照してください。

### 手元に何も入れずに、本物のラボを変えてみられますか?

GitHub Codespaces で試せます。README のボタンで 3 台の FRR のラボが立ち上がり、2〜3 分ほどでポート 8600 の画面が
開きます。GitHub のログインが要り、自分の Codespaces の枠を使います (終わったら codespace を消してください)。動かせるのは
FRR のようなコンテナのノードだけです。
[ライブ (live) ラボ — GitHub Codespaces](../../README.md#-ライブ-live-ラボ--github-codespaces) を参照してください。

### 保存した出力から、オフラインで使えますか?

使えます。`clab-collect.js --fixtures <dir>` と `frr-collect.js --from-dir <dir>` は、保存した FRR の
`show … json` のファイル (`fixtures/` に例があります) から state を作ります。`scripts/xray-query.js` は保存した state から
質問に答え、ルータには接続しません。
[containerlab graph template](embed.md#containerlab-graph-テンプレート) と
[Query from a script or an AI assistant](query.md#スクリプトや-ai-アシスタントから問い合わせる) を参照してください。

### 自分のラボで動かすには何が要りますか?

コンテナのイメージ (`docker run … ghcr.io/rclab-dev/network-xray:1 --topo /lab/<lab>.clab.yml`)、netlab のツール、
またはこのリポジトリのクローンと Node.js 18 以降・Docker・containerlab (Linux か WSL2) のどれかです。
[Quick start](../../README.md#quick-start-run-a-lab-in-containerlab) と [netlab tool](../../README.md#netlab-tool) の節を参照してください。

### macOS で動きますか?

macOS では試していません。試したのは Linux と、Windows の WSL2 です。containerlab は Linux が要るので、Mac では
ラボを Linux の VM で動かすことになりますが、それも試していません。記録版のデモと貼り付けのページは静的なファイルなので、
どのブラウザでも開けます。

## プロジェクト

### ライセンスは?

MIT です (copyright RouteCrushLab)。NeXt UI の graph (`xray-graph-nextui.html`・`xray.sh`・コンテナ・netlab のツールの既定の画面)
には、EPL-1.0 の NeXt UI Toolkit が同梱されています。明示して選んだ `xray-graph.html` は MIT だけです。[License](../../README.md#license) と
[THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md) を参照してください。

### コードで貢献できますか?

issue や案を歓迎します。生の出力を添えて issue を開いてください。修正はここで行い、Release の文に issue を開いた人の名前を書きます
(書かれたくなければ書きません)。作者を 1 人に保つためプルリクエストはマージしませんが、案を見せる形として出すのは構いません。公開済みの版は MIT のままで、fork は歓迎です。[Scope & maintenance](../../README.md#scope--maintenance) を参照してください。

### 絵がおかしい。どう報告すればいいですか?

"Something is wrong or missing in the picture" のテンプレートで issue を開き、ルータの生の出力
(`show … json`) を付けてください。fixture として使えます。未対応のルータの OS や版については、"A router OS or
version it does not read" のテンプレートを使います。`network-xray.json` は付けないでください。ラボのパスワードが入っています。
[FAQ / Troubleshooting](../../README.md#faq--troubleshooting) を参照してください。

### シミュレータか、設定の検証ツールか、解析はどれだけ確かか

**ルータが *なぜ* その経路を選んだかを見る。** `network-xray` は、ルータの稼働状態 (`show` / JSON) をもとに、パケット転送の判断を図解します — どの経路が勝ち、どれが負け、なぜか。ギャラリーはインストール不要・ブラウザだけ。

描画の中身は素の JS のライブラリ (`xray-core.js`) で、自分のページにも組み込めます — [エンジンを組み込む](embed.md#エンジンを組み込む) を見てください。

**シミュレータではなく、実機の状態をそのまま描く (descriptive)**: 入力で報告された状態を描くだけで、経路の計算もプロトコルの実行も
しません。また状態の形が**ベンダー中立**で、描く項目は標準的な `show` コマンドの概念です。
FRRouting・**Nokia SR Linux**・**Cisco IOS-XE (IOL)** は実装済みです (混ざったラボも同じように描けます)。
ほかの OS (Arista・Junos など) は、その `show` の出力を同じ状態の形に直す collector がそれぞれ要ります ([DATA-CONTRACT.md](../../DATA-CONTRACT.md))。IOL の collector がその例です。

**現状:** containerlab と netlab の FRR・SR Linux・Cisco IOL (IOS-XE) に対応しています。Cisco CML2 のラボは `cml-xray.js` で状態を取得します (試したのは CML 2.11 と IOL)。

**コンフィグ検証ツールではありません。** network-xray は**生きた状態**(`show` / JSON = 機器が報告する状態)を取得し、
ルータが *なぜ* そう判断したかを示します — コンフィグ(意図)からの事前シミュレーションには **Batfish** を。
入力が違い(状態 vs コンフィグ)、問いが違います。

**CLI パースについて。** CLI の解析はベストエフォートで、バージョン差異に弱いため、堅牢な方法は**構造化された入力**を使うことです
(`show … json`、またはコレクタがデバイス状態を直接取得する — FRR コレクタは既に `vtysh … json` で状態を取得します)。
画面スクレイプの CLI は簡便なフォールバック — **状態を取得できないベンダー／版は、生の出力 (`show … json`) をテスト用データ (fixture) として issue に付けてください** 。

### netlab: tool の定義・validate の結果・図の行

netlab 26.11 以降には、netlab 自身の `network_xray` の tool の定義もあります ([netlab のページ](https://netlab.tools/extool/network_xray/))。そこでは `tools: network_xray:` だけで network-xray が起動します (図と DeepDive)。netlab 自身の定義は画面をホストのすべての IF で開きます。network-xray の defaults ファイル (上) は 127.0.0.1 だけです。ただしこの定義は `network-xray.json` を書きません。network-xray が `validate:` の検査を自分で見るバナー (下) は出ません — `network_xray/validate.json` からの netlab 自身の結果 (下) は出ます。自分で書いた `network-xray.json` は `netlab down` で消えません。network-xray が自分で見るバナーを出すには、上の `defaults.sources.extra` の 1 行を残してください (その tool の定義は `netlab down` でファイルも消します)。<!-- nx_readme_builtin_tool -->

**netlab validate の検査をページに:** ラボに `validate:` の検査がある時 (ipSpace の BGP Labs はある)、図の上にバナーで出します — 「3 / 12」・検査ごとに 1 行 (済んだ物は緑の ✓)・全部通ると **✓ Solved**。不合格 (失敗) となっているテスト項目に関連する BGP セッションやルータにも色が付きます。network-xray が数秒ごとに自分で判定するので (FRR のルータ・`bgp_neighbor` と `bgp_prefix`・netlab の FRR 用の規則からこの 2 種の判定と文を写した物)、設定している間もバナーが追いかけます。network-xray が取得しない検査 (ping・OSPF・`show`/`valid`・ほかの機器) は灰色のままで ✓ Solved を出しません — それは `netlab validate` で確かめてください。ラボを立てた直後は、早すぎる判定をしないようバナーが待ちます (この待ちは network-xray 独自なので、少しの間 `netlab validate` と判定が違うことがあります): 60 秒は ✓ Solved を出さず、経路が「無い」ことの検査はそのルータの BGP が確立して 30 秒 (検査に `wait:` があればその秒数) たってから判定し、✓ Solved は全部の合格が 20 秒続いた時だけ出します。BGP Labs は 2026-10-15 以降の写し (bgplab の commit 02b8860 以降) を使ってください — それより古い写しでは、netlab 26.x の `netlab validate` が `bgp.originate` を使う検査を実行できません。このため tool の定義は `netlab create` / `netlab up` に `network-xray.json` (検査が参照するラボの値) も書かせます。ラボを立てている間、このファイルには netlab が書くラボの値がそのまま入ります (topology のパスワードも。画面には出ません)。`netlab down` で消えます — ラボは `netlab down` で止めてください (`docker kill` や電源断だけだと残ります。その時は手で消してください)。`netlab up` が途中で失敗した時も片付けは走らないので、`network-xray.json` を手で消してください。 <!-- nx_netlab_validate -->

<!-- nx_netlab_json -->
**netlab の結果が先:** ラボのフォルダに `network_xray/validate.json` (`netlab validate --format json` の出力・netlab 26.11 以降) があれば、バナーはその結果をそのまま出します — netlab 自身の判定を netlab の言葉で、検査の種類も機種も全部。バナーには「netlab validate の結果」と、結果がどれだけ前の物かが出ます。ファイルが古くなってもバナーは消えず、薄くなって経過が出ます。ファイルが無い時だけ、network-xray が `bgp_neighbor` / `bgp_prefix` の検査を自分で見ます (上のとおり) — 設定している間の目安で、netlab の判定ではありません。network-xray は `netlab validate` を実行しません。netlab 26.11 以降なら、netlab の `network_xray` の tool がファイルを新しく保ちます: `tools: { network_xray: { validate: True } }` で、ラボを立てている間 `validate_interval` 秒ごと (既定 30) に実行します ([netlab のページ](https://netlab.tools/extool/network_xray/#validation-results))。これが役に立つのは topology に `validate:` の検査がある時だけです。無ければバナーに出す結果がありません。それ以外は、ラボのフォルダで自分で実行してください。例: `mkdir -p network_xray; while sleep 30; do netlab validate --format json > network_xray/validate.json.tmp && mv network_xray/validate.json.tmp network_xray/validate.json; done` (1 回ごとに機器にログインするので、大きなラボでは重くなります。間隔は自分で選んでください)。

**トポロジ図の行配置:** netlab のラボでは、ルータを行ごとに並べて表示します — 上の段 = `provider` / `isp*` / `spine(s)` / `external` のような名前のグループ、下の段 = `leaf(s)` / `customer(s)` / `host(s)` など、その他は間 (`external` は最後に見ます: BGP Labs では「設定済みの機器」の意味なので、客のルータが上に来ることがあります — その時は次の指定で直せます)。段を自分で決めるには、ノードに containerlab の `graph-level` ラベルを付けます (1 = 上の段・グループ名より優先): netlab では `nodes.s1.clab.labels: { graph-level: 1 }` (この repository の tool の定義 = 上の `defaults.sources.extra` の行を使う時だけ。それが `clab.labels` を使えるようにしています。無いと netlab がその行で止まります)、containerlab の topology ではノードの下に `labels: { graph-level: 1 }`。Horizontal / Vertical で段のまま並べ直し、ドラッグした位置はこのブラウザが覚えます。 <!-- nx_netlab_tiers -->
