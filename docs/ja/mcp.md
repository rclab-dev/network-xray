[English](../mcp.md)

# MCP サーバ: AI アシスタントにラボのことを聞く

`scripts/xray-mcp.js` は小さな [Model Context Protocol](https://modelcontextprotocol.io) のサーバです。MCP の
クライアント (Claude Code・Claude Desktop・そのほか stdio のサーバを起動できるクライアント) から、rclab-dev/network-xray にラボの
ことを聞けます。どのルータが動いているか、OSPF と BGP のネイバーは何か、ルータがどの BGP の経路をなぜ選んだか、
あるアドレスにどの経路を使うか、などです。

**読み取り専用**です。collector が既に書いた state のファイル (containerlab・netlab・Cisco CML のラボ) から答えます。手元の PC のネットワークを調べるツールではありません。既定ではルータにログインせず、コマンドを打たず、
ファイルを書かず、ネットワークのソケットも開きません (例外は使う時だけ: `--allow-collect` を付けた時の `collect` は collector を 1 回走らせます。[ラボの状態を取得し直す](#ラボの状態を取得し直す-collect-使う時だけ))。`scripts/xray-query.js` と同じ関数を使うので、答えも同じです。

## よくある使い方 <!-- nx_mcp_usual -->

`./xray.sh` でラボを動かしているなら、サーバを足して、`xray.sh` が最新に保つ state のファイルを渡します。
**どのツールにも要るのは `path` だけです: `/path/to/network-xray/xray-states.js` (絶対パス) を渡してください。**

```
claude mcp add network-xray -- node /path/to/network-xray/scripts/xray-mcp.js --path /path/to/your-lab
```

Cursor では、同じサーバを `.cursor/mcp.json` に書きます ([Cursor](#cursor))。

聞き方の例: 「/path/to/network-xray/xray-states.js で lab_state を使って。どのリンクが落ちている?」

毎回の問いで書かずに済ませるには、サーバをその path つきで起動します (または `NX_MCP_PATH` に書く・起動の引数が勝ちます)。
ツールは `path` が無い時にそれを読み、`path` を渡した時はそちらを使います:

```
claude mcp add network-xray -- node /path/to/network-xray/scripts/xray-mcp.js --path /path/to/network-xray/xray-states.js
```

**読むファイル:** 1 つのフォルダの下だけです。`--path` のフォルダ (ファイルならその置かれたフォルダ)、`--path` が無ければ
サーバを起動したフォルダ。その外の `path` は誤りになります。シンボリックリンクは先にたどり、フォルダの中のファイルも 1 つずつ確かめるので、外へは出られません。
ファイルシステムの根で `--path` 無しに起動すると何も読みません。ラボの state があるフォルダを `--path <folder>` で渡してください
(`xray.sh` なら network-xray のフォルダ)。v1.4.3 より前の様にクライアントが渡すどの path も読むには
`--allow-any-path` (か `NX_MCP_ALLOW_ANY_PATH=1`・JSON の設定なら `"env": { "NX_MCP_ALLOW_ANY_PATH": "1" }`) で起動します。
64 MB を超える state のファイルは読みません。

`--path` にはフォルダ (その下を読む) か state のファイル (クライアントが `path` を渡さない時にそれを読み、その置かれたフォルダの下を読む)
を渡せます。外の `path` は
`outside the folder this server reads (<folder>): start it with --path <folder>, or --allow-any-path` と答えます。
クライアントの設定の `--path` を見直すか、`--allow-any-path` で起動してください。

`docker run` や netlab の tool の時は state がそのコンテナの中にあります: 同じコンテナの中で MCP のサーバを `docker exec` で
動かしてください (コマンドは [state はどこから来るか](#state-はどこから来るか) にあります)。

## state はどこから来るか

どのツールも引数 `path` を取ります。`path` には次のどれでも渡せます:

| `path` | 書く物 |
|---|---|
| `state_<node>.json` のファイル | `frr-collect.js` / `clab-collect.js` (`--out`)、および `test/fixtures/<lab>/` の fixture |
| `state_<node>.json` のファイルが入ったディレクトリ | 同じ物。ノードごとに 1 ファイル (例: `test/fixtures/iosxe-q15`) |
| `xray-states.js` のファイル、またはそれが入ったディレクトリ | `clab-xray-collect.js <topo.clab.yml> <out-dir>` |
| 保存した FRR の `show … json` のファイルが入ったディレクトリ (ノード = ディレクトリ名)、またはそういうノードのディレクトリが入ったディレクトリ | `frr-collect.js --from-dir` の置き方 (例: `fixtures/frr-collect-sample/r1`) |

先に collect してから、その出力をツールに渡します。サーバは呼ばれるたびにファイルを読み直すので、collector を
もう一度動かせば、次の答えは新しい state を使います。相対の `path` はサーバの作業ディレクトリから解決されます。
作業ディレクトリはクライアントが決め、リポジトリではないことが多いので、絶対パスを使ってください。

**`xray.sh` で動いているラボ:** `xray.sh` は collector の出力先をリポジトリのフォルダにするので、生きた state は
`/path/to/network-xray/xray-states.js` です。collector はルータの状態が変わった時にこのファイルを書き直します。ラボが動いている間、
このファイル (またはリポジトリのフォルダ) を `path` に渡します。呼ぶたびに最新の状態を取得します。`xray.sh` を止めた後も、ファイルには最後の状態が残ります。

**自分で graph を動かす containerlab のラボ** (README の「Labs started another way」): `clab-xray-collect.js … --watch` は
渡したフォルダに `xray-states.js` を書きます。そのフォルダを `path` に渡します。同じように最新の状態を取得します。

**`docker run` か netlab のツール:** state はコンテナの中の `/tmp/network-xray` にあり、collector が今の状態に保ちます。そのコンテナの中で
MCP のサーバを `docker exec` で動かします。呼ぶたびに最新の状態を取得し、外に写しません: <!-- nx_mcp_docker_exec -->

```
docker exec -i <container> network-xray mcp --path /tmp/network-xray
```

`<container>` は `docker ps` に出る名前です。`docker run` の行に `--name nx` を足すと決められます。netlab のツールでは
`<lab>_network_xray` です。クライアントの JSON の設定では `"command": "docker"`、`"args": ["exec", "-i", "nx", "network-xray", "mcp",
"--path", "/tmp/network-xray"]`。コンテナが止まるとサーバも終わります。その時の状態を取っておきたい時 (`state_diff` の基準など) は、
画面から状態のファイルを保存して、そのファイルを `path` に渡します (ポートは画面のポート):
`mkdir -p ~/nx-state && curl -s http://localhost:8600/static/xray-states.js -o ~/nx-state/xray-states.js`。

## ラボの状態を取得し直す: collect (使う時だけ) <!-- nx_mcp_collect -->

`--allow-collect` を付けて起動すると、ツールが 1 つ増えます (`collect`)。AI アシスタントがルータの設定を変えた後、
MCP のツールだけで新しい状態を見られます (変える → `collect` → `why_path`)。旗が無い時は一覧に出ず、呼んでも断ります。

```
claude mcp add network-xray -- node /path/to/network-xray/scripts/xray-mcp.js --allow-collect --path /path/to/your-lab
```

- `collect` が受けるのは `topology` (動いているラボの `*.clab.yml`・絶対パス・`--path` のフォルダの下)・任意の `keep_previous`・任意の `proto` (既定の `bgp` = OSPF も取得する /
  OSPF だけのラボは `ospf`) だけ。そのラボに `clab-xray-collect.js` を 1 回走らせます。
- このツールは手元の Docker のコンテナの状態を取得します: 画面の collector と同じ読み取り専用のコマンド (`docker exec … vtysh` / `sr_cli` の
  `show`・Cisco IOS は SSH の `show`)。ルータは何も変わりませんが、collector と同じ権限 (Docker・IOS は `NX_IOS_PASSWORD`) が要ります。
- つまり `--allow-collect` には Docker を使う権限が要ります: MCP のクライアントを起動するユーザが `docker` を打てること
  (Linux では root か `docker` グループ。どちらもホストの root と同等)。試していない物: macOS の Docker Desktop・
  リモートの Docker (`DOCKER_HOST`)。
- `xray-states.js` は自分のディレクトリ (サーバが終わると消す) に書き、repo には書きません。`xray.sh` の画面の状態はそのままです。
  答えは `lab_state` と同じ形 + `path` (そのファイル)。ほかのツールにはその `path` を渡してください。
- `keep_previous: true` を付けると、この回で置き換わる state を残して `previous` で返します。`state_diff` に
  `before: previous, after: path` を渡せば、変えた所が分かります (変える → `collect` → `state_diff`)。付けなければ古い物は残しません。
- 同時に 1 本 (走っている間の 2 本目は断る)・最大 120 秒。

## 起動する

```
node scripts/xray-mcp.js
```

サーバに要るのは Node.js 18 以降だけです (npm install は不要)。stdin/stdout で JSON-RPC 2.0 を話し、1 行に 1 つの
メッセージ (MCP の stdio トランスポート) で、ログは stderr に書きます。対応するのは initialize を使う MCP の
リビジョン 2024-11-05 から 2025-11-25 までです。ステートレスな 2026-07-28 のリビジョンは実装していません。手で動かすと
stdin の入力を待ち、stdin が閉じると終わります。普段は MCP クライアントが起動してくれます。

クライアントなしで確かめるには、リポジトリのルートでリクエストをパイプで流し込みます (bash の書き方です。Windows では
Git Bash か WSL で)。ここではサーバをリポジトリで動かすので相対の `path` で動きます。クライアントからは絶対パスにします:

```
printf '%s\n' \
  '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"example","version":"0"}}}' \
  '{"jsonrpc":"2.0","method":"notifications/initialized"}' \
  '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"list_routers","arguments":{"path":"test/fixtures/iosxe-q15"}}}' \
  | node scripts/xray-mcp.js
```

`initialize` への返事:

```json
{"jsonrpc":"2.0","id":1,"result":{"protocolVersion":"2025-06-18","capabilities":{"tools":{"listChanged":false}},"serverInfo":{"name":"network-xray","version":"1"},"instructions":"Read-only questions about a network-xray lab from saved state files. No router is contacted."}}
```

### image から (手元に Node が無くても) <!-- nx_image_mcp -->

Docker の image は、最初の引数が `mcp` の時に MCP のサーバを stdio で起動します。ラボの state のファイルのあるフォルダを
読み取り専用で mount し、`--path` に渡します (Docker のソケットは要りません。ファイルを読むだけです):

```
docker run -i --rm -v /path/to/your-lab:/lab:ro ghcr.io/rclab-dev/network-xray:1 mcp --path /lab
```

クライアントの JSON の設定では `"command": "docker"`、`"args": ["run", "-i", "--rm", "-v", "/path/to/your-lab:/lab:ro",
"ghcr.io/rclab-dev/network-xray:1", "mcp", "--path", "/lab"]` です。この形では `collect` のツールは出ません (Docker のソケットが
無いため)。MCP Registry の登録 (このリポジトリの `server.json`) も、同じ形で image を起動します。

## クライアントの設定

### Claude Code

```
claude mcp add network-xray -- node /path/to/network-xray/scripts/xray-mcp.js --path /path/to/your-lab
```

これで、今のプロジェクトに自分だけのサーバとして追加されます (既定の `--scope local`)。すべてのプロジェクトで使うには
`--scope user` を使います。`--scope project` を使うと、共有できるようにプロジェクトの `.mcp.json` に書き込みます:

```
claude mcp add --scope project network-xray -- node /path/to/network-xray/scripts/xray-mcp.js --path /path/to/your-lab
```

書き込まれる内容:

```json
{
  "mcpServers": {
    "network-xray": {
      "type": "stdio",
      "command": "node",
      "args": [
        "/path/to/network-xray/scripts/xray-mcp.js",
        "--path",
        "/path/to/your-lab"
      ],
      "env": {}
    }
  }
}
```

その後 `claude mcp list` で `network-xray: node …/scripts/xray-mcp.js - √ Connected` と出るはずです。Windows では
`C:\...\scripts\xray-mcp.js` のパスを渡します。

### Cursor

Cursor は MCP のサーバをプロジェクトの `.cursor/mcp.json` (全プロジェクト共通なら `~/.cursor/mcp.json`) から取得します。
形は同じ `mcpServers` です:

```json
{
  "mcpServers": {
    "network-xray": {
      "command": "node",
      "args": ["/path/to/network-xray/scripts/xray-mcp.js", "--path", "/path/to/your-lab"]
    }
  }
}
```

あとはチャットで [聞く](#聞く) のとおりに、`xray-states.js` の絶対パスを付けて聞きます。Windows では
`C:\...\scripts\xray-mcp.js` のパスを書きます (JSON ではバックスラッシュを 2 つ重ねる)。Cursor の Agent のチャット (3.24) で確かめました
([チャットの中の絵](#チャットの中の絵-mcp-apps) の表)。サーバはただの stdio のサーバで、どのクライアントでも同じです。

### そのほかの MCP クライアント (JSON の設定)

stdio のサーバを起動するクライアントの多く (Claude Desktop もその 1 つ) は、次のような `mcpServers` のブロックを取ります。
Claude Desktop では `claude_desktop_config.json` に書きます (Settings → Developer → Edit Config)。ほかのクライアントは
それぞれのファイル名を使います。

```json
{
  "mcpServers": {
    "network-xray": {
      "command": "node",
      "args": ["/path/to/network-xray/scripts/xray-mcp.js", "--path", "/path/to/your-lab"]
    }
  }
}
```

`node` がクライアントの `PATH` に無い時は、`command` に Node.js の実行ファイルのフルパスを書きます。

### 初めて使う時: サーバの承認

クライアントが初めてサーバを使う時、承認を求められることがあります。Claude Code は、プロジェクトの `.mcp.json` の
サーバを起動する前に確認します。承認するまで、`claude mcp get network-xray` は次のように出します:

```
  Status: ⏸ Pending approval (run `claude` to approve)
```

多くのクライアントは、ツールを呼ぶたび、または初めてツールを呼ぶ時にも確認します。既定のツールはすべて読むだけと
印が付いており (`readOnlyHint: true`・`destructiveHint: false`)、渡した `path` だけを読みます (選んで使う `collect` の印は `readOnlyHint: false`・`destructiveHint: false`)。network-xray の state を
持たないファイルは `not a network-xray state file` で断り、エラーにファイルの中身は出しません。この印と、サーバの instructions とツールの説明 (description) にモデルへの命令 (「前の指示を無視して」「必ず先に呼んで」等) や見えない文字が無いことは `test/mcp-description-hygiene.test.js` が確かめます。

## 聞く

クライアントがサーバを知ったら、普通の言葉で、パスを付けて聞きます。例:

- 「/path/to/network-xray/test/fixtures/iosxe-q15 に lab_state を使って。どのリンクが落ちている?」
- 「同じラボで、r1 はなぜ 8.8.8.0/24 にその経路を選ぶの?」
- 「同じラボで、r1 は 8.8.8.8 にどの経路を使う?」

AI がどのラボのことか分からない時は、もう一度パスを付けて聞きます。

## ツール

ルータの名前の引数は `why_best_path` では `node`、ほかのツールでは `router` です。どのツールもどちらの名前でも受けます (両方に違うルータを書くとエラー)。

| ツール | 入力 | 返す物 |
|---|---|---|
| `lab_state` | `path`・`only_problems` (任意) | 最初に `wrong` (問題のある所・1 件 1 行の `text`)、続いて ノードとインターフェース・リンク・OSPF の隣接・`selected_routes` (各ルータが選んだ経路: prefix・protocol・next hop・出口の IF・ルータごと 60 行・全体 600 行まで)・BGP のセッション・件数。`only_problems: true` なら `wrong` と件数だけ |
| `why_best_path` | `path`, `node`, `prefix`, `vrf?` | そのプレフィックスの BGP の最良経路と、一緒に保存されている理由 |
| `list_routers` | `path` | ルータの名前・state のあるプロトコル・ルーティングテーブルを集めたか・行の数 |
| `ospf_neighbors` | `path`, `router?` | ルータごと: ネイバー ID・アドレス・状態・インターフェース・DR/BDR の役割・相手のノード |
| `ospf_interfaces` | `path`, `router?` | OSPF の interface ごと: MTU・hello / dead・network type・area・cost・役・passive・認証。リンクの向こう側と `mismatches` (合わないと隣接できないのに合っていない値を 1 行ずつ。例 `r1 eth1 MTU 1500 ⇔ r2 eth1 MTU 1400`)。`mismatch_details` は同じ行を欄で持ち、`odd_end` = 同じルータのほかの OSPF の interface と違う方の端 (推定・決まらなければ null) |
| `bgp_neighbors` | `path`, `router?` | ルータごと: ピア・リモート AS・iBGP/eBGP・状態・受け取ったプレフィックスの数 |
| `route_lookup` | `path`, `router`, `destination`, `vrf?` | 集めたルーティングテーブルでの最長一致 |
| `why_path` | `path`, `router`, `prefix`, `vrf?` | 選ばれた BGP の経路・ほかの候補と属性・決め手になったステップ・そのわけの出どころ |
| `state_diff` | `before`, `after`, `router?`, `mgmt_subnet?` | 基準の state から今までに変わった所 (種類ごとに影響の大きい順・何も変わっていなければ `none`) |
| `check_run` | `problem`, `path` | SolvedKit: problem.json の `check` で、この state のラボが解けているか (`solved` / `not_solved` / `cannot_judge`・条件ごとの結果) |
| `check_verify` | `problem`, `broken`, `solved` | SolvedKit: `check` が壊れた版で不合格・解いた版で合格になるか (条件ごとに `tells` / `both` / `wrong` / `unknown`) |
| `check_suggest` | `broken`, `solved`, `focus?`, `prefix?`, `mgmt_subnet?` | SolvedKit: 直して変わった所から条件の候補と、両方の state で確かめた `check` の案 (`status` `ok`・出せなければ `none` と `reason`) |
| `check_init` | `broken`, `solved`, `focus?`, `prefix?`, `mgmt_subnet?` | SolvedKit: その check を入れた problem.json の下書き (`problem`・文は空欄)。ファイルは書きません |
| `explain_plan` | `path`, `router`, `lines`, `problem?`, `requirements?`, `prefix?` | 直す案の各行が何のためか (`fixes` / `requirement` / `not_linked` / `?` と元の状態の値)・`problem` を渡すと今の check の合否。何も変えず・予想もしない |
| `walkthrough_check` | `walkthrough` | Walkthrough のファイル ([WALKTHROUGH-CONTRACT.md](../../WALKTHROUGH-CONTRACT.md)) を確かめ、各段のルータ・prefix・前の段からの差を返す (正しくなければ `ok: false` と問題の全部)。ファイルは書かない |

`why_best_path` は、データに保存されているわけだけを返します (無ければ `null` と注記)。`why_path` はほかの候補も並べ、
ルータがわけを出していない時は、属性を自分で比べます (`reason_source`)。

引数はすべて文字列です。`?` は省ける引数の印です。うまくいった呼び出しは、同じ JSON のオブジェクトを 2 回返します:
`content[0].text` の文字として、そして `structuredContent` として。例えば、上の `list_routers` の呼び出しへの
返事の全体はこうなります:

```json
{"jsonrpc":"2.0","id":2,"result":{"content":[{"type":"text","text":"{\n  \"routers\": [\n    {\n      \"name\": \"r1\",\n      \"nos\": \"ios-xe\",\n      \"protocols\": [\n        \"ospf\",\n        \"bgp\"\n      ],\n      \"routing_table\": true,\n      \"counts\": {\n        \"ospf_neighbors\": 1,\n        \"bgp_neighbors\": 1,\n        \"bgp_routes\": 1,\n        \"routes\": 4\n      }\n    },\n    {\n      \"name\": \"r2\",\n      \"nos\": \"ios-xe\",\n      \"protocols\": [\n        \"ospf\",\n        \"bgp\"\n      ],\n      \"routing_table\": true,\n      \"counts\": {\n        \"ospf_neighbors\": 1,\n        \"bgp_neighbors\": 2,\n        \"bgp_routes\": 1,\n        \"routes\": 5\n      }\n    },\n    {\n      \"name\": \"r3\",\n      \"nos\": \"ios-xe\",\n      \"protocols\": [\n        \"bgp\"\n      ],\n      \"routing_table\": true,\n      \"counts\": {\n        \"ospf_neighbors\": 0,\n        \"bgp_neighbors\": 1,\n        \"bgp_routes\": 1,\n        \"routes\": 4\n      }\n    }\n  ],\n  \"count\": 3\n}"}],"structuredContent":{"routers":[{"name":"r1","nos":"ios-xe","protocols":["ospf","bgp"],"routing_table":true,"counts":{"ospf_neighbors":1,"bgp_neighbors":1,"bgp_routes":1,"routes":4}},{"name":"r2","nos":"ios-xe","protocols":["ospf","bgp"],"routing_table":true,"counts":{"ospf_neighbors":1,"bgp_neighbors":2,"bgp_routes":1,"routes":5}},{"name":"r3","nos":"ios-xe","protocols":["bgp"],"routing_table":true,"counts":{"ospf_neighbors":0,"bgp_neighbors":1,"bgp_routes":1,"routes":4}}],"count":3}}}
```

下の例は、リクエストの行と、返事の `structuredContent` を示しています。リポジトリのルートでサーバを動かし、
`test/fixtures/iosxe-q15` (3 台の Cisco IOS-XE ルータ: AS 65001 の r1 と r2 の間で OSPF、AS 65002 の r3 が
8.8.8.0/24 を広告) と `test/fixtures/iosxe-ecmp` に対して出した物です。

### lab_state

入力: `path`。

```json
{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"lab_state","arguments":{"path":"test/fixtures/iosxe-q15"}}}
```

```json
{
  "wrong": [],
  "nodes": [
    { "name": "r1", "nos": "ios-xe", "protocol": "bgp", "interfaces": [
      { "name": "Loopback0", "up": true, "ip": "1.1.1.1/32" },
      { "name": "Ethernet0/1", "up": true, "ip": "10.10.0.10/24" } ] },
    { "name": "r2", "nos": "ios-xe", "protocol": "bgp", "interfaces": [
      { "name": "Loopback0", "up": true, "ip": "2.2.2.2/32" },
      { "name": "Ethernet0/1", "up": true, "ip": "10.10.0.20/24" },
      { "name": "Ethernet0/2", "up": true, "ip": "10.11.0.10/24" } ] },
    { "name": "r3", "nos": "ios-xe", "protocol": "bgp", "interfaces": [
      { "name": "Ethernet0/1", "up": true, "ip": "10.11.0.20/24" },
      { "name": "Loopback0", "up": true, "ip": "8.8.8.8/32" } ] }
  ],
  "links": [
    { "a": "r1", "a_iface": "Ethernet0/1", "b": "r2", "b_iface": "Ethernet0/1", "up": true, "ospf_state": "Full" },
    { "a": "r2", "a_iface": "Ethernet0/2", "b": "r3", "b_iface": "Ethernet0/1", "up": true, "ospf_state": "Down" }
  ],
  "ospf_adjacencies": [
    { "node": "r1", "neighbor_id": "2.2.2.2", "address": "10.10.0.20", "iface": "Ethernet0/1", "state": "Full", "role": "DR", "peer": "r2" },
    { "node": "r2", "neighbor_id": "1.1.1.1", "address": "10.10.0.10", "iface": "Ethernet0/1", "state": "Full", "role": "Backup", "peer": "r1" }
  ],
  "bgp_sessions": [
    { "node": "r1", "peer_ip": "2.2.2.2", "remote_as": 65001, "type": "iBGP", "state": "Established", "established": true, "pfx_rcvd": 1 },
    { "node": "r2", "peer_ip": "1.1.1.1", "remote_as": 65001, "type": "iBGP", "state": "Established", "established": true, "pfx_rcvd": 0 },
    { "node": "r2", "peer_ip": "10.11.0.20", "remote_as": 65002, "type": "eBGP", "state": "Established", "established": true, "pfx_rcvd": 1 },
    { "node": "r3", "peer_ip": "10.11.0.10", "remote_as": 65001, "type": "eBGP", "state": "Established", "established": true, "pfx_rcvd": 0 }
  ],
  "counts": { "nodes": 3, "links": 2, "ospf_full": 2, "ospf_total": 2, "ospf_ifaces_expected": 0, "ospf_ifaces_full": 0, "ospf_ifaces_without_adjacency": 0, "bgp_established": 4, "bgp_total": 4 }
}
```

r2–r3 のリンクが `ospf_state: "Down"` なのは、r3 に向けて OSPF が動いていないからです。このリンクでは eBGP だけが動いています。

`lab_state`・`ospf_interfaces`・`ospf_neighbors`・`bgp_neighbors` は最初に `wrong` を返します: down の interface、隣に面していて (passive でない) 隣接の無い OSPF の interface と両端で食い違う値 (例 `"r1 eth1 ⇔ r2 eth1: OSPF no adjacency — hello 2 ⇔ 3"`)、Full でも両端が食い違う隣接、確立していない BGP。何も無ければ空です (この例)。一度も上がらなかった隣接は neighbor の表に載らないので、`ospf_full` / `ospf_total` だけでは「全部 Full」に見えることがあります: `ospf_ifaces_expected`・`ospf_ifaces_full`・`ospf_ifaces_without_adjacency` が OSPF の interface を数えます (`ospf_ifaces` から・この取り込みには無いので 0)。

### why_best_path

入力: `path`・`node`・`prefix` (合うプレフィックスが 1 つだけならプレフィックス長は省けます)・`vrf` (そのプレフィックスが
複数の VRF にある時だけ必要)。

```json
{"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"why_best_path","arguments":{"path":"test/fixtures/iosxe-q15","node":"r1","prefix":"8.8.8.0/24"}}}
```

```json
{
  "node": "r1",
  "prefix": "8.8.8.0/24",
  "paths": 1,
  "best": { "next_hop": "2.2.2.2", "as_path": "65002", "status": "*>", "local_pref": 100, "weight": 0, "metric": 0, "origin": "IGP", "best": true },
  "reason": "First path received",
  "reason_source": "bgp_routes[].reason (IOS-XE: derived by the collector from the printed columns)",
  "candidates": [
    { "next_hop": "2.2.2.2", "as_path": "65002", "status": "*>", "local_pref": 100, "weight": 0, "metric": 0, "origin": "IGP", "best": true }
  ]
}
```

`reason` はデータに保存されているわけです。FRR 自身の `selectionReason`、または IOS-XE では collector が出力の列から
割り出したわけです。どちらかは `reason_source` で分かります。データにわけが無い時は `reason` が `null` になり、`note` が
データにわけが無いことを示します。サーバがわけを推測することはありません。

ルータが local preference を出さなかった経路 (FRR と IOS-XE は既定の値を出しません) には `local_pref` が無く、
`local_pref_note` が、無い経路の数と、その時 BGP は既定の local preference を使うこと (100。ルータで別の既定を設定していればその値)
を示します。サーバが値を埋めることはありません。

代表の経路 (`best: true`) 自身にFRRが `multipath` を付けていて、他にもう1本以上それが付いた経路があり (計2本以上、ECMP)、
わけがデータにある時、`multipath_note` が加わります: 何本が転送表で対等に使われているか、その段は代表を決めただけで
どの経路が実際に転送に使われるかは決めていない事を示します。`reason` はどちらの場合もその段をそのまま示します (変わりません)。

### list_routers

入力: `path`。

```json
{"jsonrpc":"2.0","id":5,"method":"tools/call","params":{"name":"list_routers","arguments":{"path":"test/fixtures/iosxe-q15"}}}
```

```json
{
  "routers": [
    { "name": "r1", "nos": "ios-xe", "protocols": ["ospf", "bgp"], "routing_table": true,
      "counts": { "ospf_neighbors": 1, "bgp_neighbors": 1, "bgp_routes": 1, "routes": 4 } },
    { "name": "r2", "nos": "ios-xe", "protocols": ["ospf", "bgp"], "routing_table": true,
      "counts": { "ospf_neighbors": 1, "bgp_neighbors": 2, "bgp_routes": 1, "routes": 5 } },
    { "name": "r3", "nos": "ios-xe", "protocols": ["bgp"], "routing_table": true,
      "counts": { "ospf_neighbors": 0, "bgp_neighbors": 1, "bgp_routes": 1, "routes": 4 } }
  ],
  "count": 3
}
```

`protocols` には、データに OSPF のネイバーか LSDB があれば `ospf`、BGP のネイバーか BGP の経路があれば `bgp` が入ります。

### ospf_neighbors

入力: `path`・`router` (省略可。省くとすべてのルータ)。

```json
{"jsonrpc":"2.0","id":6,"method":"tools/call","params":{"name":"ospf_neighbors","arguments":{"path":"test/fixtures/iosxe-q15","router":"r1"}}}
```

```json
{
  "routers": [
    { "router": "r1", "neighbors": [
      { "neighbor": "2.2.2.2", "address": "10.10.0.20", "state": "Full", "interface": "Ethernet0/1", "role": "DR", "peer": "r2" } ] }
  ],
  "counts": { "total": 1, "full": 1 }
}
```

`role` と `peer` (ネイバーのノード名) は、データにある時だけ出ます。

### bgp_neighbors

入力: `path`・`router` (省略可。省くとすべてのルータ)。

```json
{"jsonrpc":"2.0","id":7,"method":"tools/call","params":{"name":"bgp_neighbors","arguments":{"path":"test/fixtures/iosxe-q15","router":"r2"}}}
```

```json
{
  "routers": [
    { "router": "r2", "peers": [
      { "peer": "1.1.1.1", "remote_as": 65001, "type": "iBGP", "state": "Established", "established": true, "prefixes_received": 0 },
      { "peer": "10.11.0.20", "remote_as": 65002, "type": "eBGP", "state": "Established", "established": true, "prefixes_received": 1 } ] }
  ],
  "counts": { "total": 2, "established": 2 }
}
```

データに数が無い時、`prefixes_received` は `null` です。BGP の無いルータは `"peers": []` で出ます。

番号なしの隣 (`peer` が `"eth1"` のような自分の IF 名で、アドレスでない時) は、収集したデータでその IF に
乗っている機器がちょうど 1 つと分かる時だけ `peer_device` にその名を出します。分からない時 (そのデータが無い・
同じ IF に 2 台いる) は出しません。ECMP の next hop が link-local (fe80) アドレスの時も同じです。

### route_lookup

入力: `path`・`router`・`destination` (プレフィックス長の無い IPv4 か IPv6 のアドレス)・`vrf` (省略可。既定は
default VRF)。

```json
{"jsonrpc":"2.0","id":8,"method":"tools/call","params":{"name":"route_lookup","arguments":{"path":"test/fixtures/iosxe-q15","router":"r1","destination":"8.8.8.8"}}}
```

```json
{
  "router": "r1",
  "destination": "8.8.8.8",
  "vrf": "default",
  "route": { "prefix": "8.8.8.0/24", "protocol": "bgp", "next_hop": "2.2.2.2", "out_iface": "Ethernet0/1" },
  "next_hop": "2.2.2.2",
  "out_iface": "Ethernet0/1"
}
```

ECMP では、`route.nexthops` にすべてのネクストホップが入ります (`test/fixtures/iosxe-ecmp`):

```json
{"jsonrpc":"2.0","id":9,"method":"tools/call","params":{"name":"route_lookup","arguments":{"path":"test/fixtures/iosxe-ecmp","router":"r1","destination":"4.4.4.4"}}}
```

```json
{
  "router": "r1",
  "destination": "4.4.4.4",
  "vrf": "default",
  "route": {
    "prefix": "4.4.4.4/32", "protocol": "ospf", "next_hop": "10.13.0.3", "out_iface": "Ethernet0/2",
    "nexthops": [ { "ip": "10.13.0.3", "iface": "Ethernet0/2" }, { "ip": "10.12.0.2", "iface": "Ethernet0/1" } ]
  },
  "next_hop": "10.13.0.3",
  "out_iface": "Ethernet0/2"
}
```

探すのは、collector が保存したルーティングテーブルのうち、実際に入っている行だけです。サーバがルーティングを計算することは
ありません。直結の経路では `next_hop` が `null` です。何も合わない時は `route` が `null` になり、`note` がそう示します。
ルータのルーティングテーブルを集めていない時は、データにルーティングテーブルが無いと `note` が示します。
次の段が再帰の時 (FRR の `via 10.0.12.1 (recursive)`。たとえば BGP の次の段) は、ルータがそれを何で解いたかを `resolved_via` が示し、
`note` もそう言います。解いた先が containerlab の管理用ネットワーク (`--exclude-mgmt` で表から外れる) の時は `resolved_via.via_mgmt` が `true` です。
ラボのトポロジの中では、その次の段に届いていません。

データに OSPF のデータベース (`ospf_router_id`・`ospf_stubs`・`ospf_lsdb`・`ospf_routes`: network-xray 1.4 からの `clab-collect.js`
が集める) がある時は、答えの最初が `why` です。この宛先にこのルータで OSPF の経路が無い (または別の経路になる) わけを、全部のルータの
データベースから 1 件 1 行で言います。例 (FRR 10.7.1・`test/fixtures/frr-ospf-lsdb`):

- `"r2 has 2.2.2.2/32 on lo but does not advertise it in OSPF (no network statement or ip ospf area for lo)"` (広告していない)
- `"r3 advertises 3.3.3.3/32 (area 0.0.0.0), but r3 and r2 have the same OSPF router ID 2.2.2.2: …"` (Router ID の重複)
- `"r1 has the OSPF route 2.2.2.2/32 but it is not in the routing table (no better route either: filtered)"` (RIB に入らない)
- `"r3 has a static route 192.0.2.0/24 but no AS-external LSA for it is in the OSPF database (not redistributed)"` (再配布していない)
- `"2.2.2.2/32 is an inter-area route here (N IA, advertised by 2.2.2.2)"` (area をまたぐ経路)

MaxAge (消える途中) の LSA は数えません。`lab_state` の `wrong` にも、同じ OSPF の Router ID を持つ 2 台と、ルーティングテーブルに
入らなかった OSPF の経路が出ます。

### why_path

入力: `path`・`router`・`prefix` (`8.8.8.0/24` のようなプレフィックス、またはその中のアドレス。アドレスだけを渡すと、それを含む
最も長い BGP のプレフィックスに合わせます)・`vrf` (そのプレフィックスが複数の VRF にある時だけ必要)。

答えには、選ばれた経路・ほかの `candidates` とその属性・`deciding_step`・`reason_source` が入ります。`reason_source` は、
ルータがわけを報告した時 (FRR の `selectionReason`) は `"device"`、collector がルータの表示から割り出した時 (Cisco IOS-XE は
わけを出さない・`why_best_path` と同じわけ) は `"derived"`、network-xray がデータの属性 (Weight・LocPrf・AS-Path・Origin・MED、
比べている経路がみな `peer_type` を持つ時はその次の eBGP > iBGP) を比べて割り出した時は `"comparison"`、どちらでもない時は `null` で note が付きます。`"device"` と `"derived"` の時は、
属性を比べた結果を `comparison` に添えます (突き合わせ用)。
"First path received" と "Nothing to Select" は経路を比べて決めた段ではない (何も比べていない) ので `deciding_step` にせず、
比べた結果 (例 `"Only path"`) を入れ、その文は `device_reason` に残します。

各経路の `peer` は next hop のアドレスを持つルータの名前です (データの中でそのアドレスを持つルータが 1 つだけの時)。`summary` は
答えの 1 行です: どの経路か、と、比べた結果が段を言える時 (ルータのわけがあればそれと同じ時) はその段と 2 つの値。そうでなければ
ルータのわけ、またはわけがデータに無いこと。

選ばれた経路自身にFRRが`multipath`を付けている時、`multipath`は`true`になります(これだけでは2本以上ある事は意味しません)。
加えて、機器が出した・または収集側が導いた段が分かっていて(比べた結果の推測だけではなく)、他にも1本以上同じ印が
付いた経路がある時(計2本以上、ECMP)に限り、`multipath_note`が加わり、何本が転送表で対等に使われているか、
その段は代表を決めただけである事を示します。

```json
{"jsonrpc":"2.0","id":11,"method":"tools/call","params":{"name":"why_path","arguments":{"path":"test/fixtures/iosxe-q15","router":"r1","prefix":"8.8.8.0/24"}}}
```

```json
{
  "router": "r1",
  "prefix": "8.8.8.0/24",
  "selected": {
    "next_hop": "2.2.2.2",
    "as_path": "65002",
    "status": "*>",
    "local_pref": 100,
    "weight": 0,
    "metric": 0,
    "origin": "IGP",
    "best": true,
    "peer": "r2"
  },
  "candidates": [],
  "device_reason": "First path received",
  "deciding_step": "Only path",
  "reason_source": "comparison",
  "summary": "r1 8.8.8.0/24 uses the path via r2 (2.2.2.2), AS 65002: the only path"
}
```

### explain_plan

入力: `path`・`router`・`lines` (そのルータに打とうとしている設定の行・FRR / IOS・`router ospf` / `interface` / `router bgp` /
`route-map` の行も)・任意で `problem` (要件を check に持つ problem.json)・`requirements` (文の要件)・`prefix`。

各行に状態と照らしたラベルが付き、`because` にその元の状態の値が入ります: `fixes` (おかしい所として出ている物に触る = 同じ IF・
OSPF の値・BGP のネイバー・経路)・`requirement` (check の条件が求めていて今は満たされていない経路や隣接を作る = 例 予備の経路)・
`not_linked` (画面では「no link found」・警告ではない = ツールの知る物のどれにも結び付かないだけで、文の要件が要るかもしれない)・`?` (読めない・効き目が
状態から決まらない)。route-map の値は今の比べの横に並べる (`sets LocPrf 90 — ... LocPrf now 50; the comparison now: LocPrf 100 > 50`)
だけで、どちらが勝つかは言いません。route-map の行は案の中の `neighbor … route-map … in` の行で、または collector を `--policy-config` で動かした時だけ running-config で、ネイバーに結びます (既定では状態に running-config の文は入りません)。文の要件はそのまま返し、読み解きません。
`problem` を渡すと `checks` に check の条件が全部並び、`met_now` (今の状態で満たすか) と `lines` (その条件に結び付いた案の行) が付きます
(行の無い条件 = ツールの見る限り案が届いていない条件)。コマンドでは `scripts/xray-plan.js <state> <router>
<lines.txt|-> [--problem p] [--requirements 文] [--format table]`、静的なページには `scripts/xray-render.js ... --plan <lines.txt>`。

どれにも結び付かない行は、状態から言える時に `because` に理由が入ります: データに無い IF 名 (ある名前を添えて)・
ルータのどのサブネットにも入らないネットワークやネクストホップ (サブネットを添えて)・読めない行の頭の語 (別の `router` の
プロセス・対応していないキーワード)。ラベルの付け方は変わりません。

レビューや承認の場では、`no link found` と `?` を「誤り」でなく「ツールがこの行を裏付けられない」と読んでください:
- `because` が食い違いを言う時 (データに無い IF・どのサブネットにも無いネットワークやネクストホップ) は止めて確かめる。
  打ち間違いや、別のルータ向けに書いた案であることが多い。
- 変更に要るが状態では判定しない手順の行 (description・logging の行・文の要件 等) で、なぜ要るかを誰かが言えるなら、
  手順書の行として通す。
- `problem` を渡した時、`checks` で行の無い条件は、ツールの見る限り案が届いていない条件。どの行で満たすつもりかを聞く。

### check_run と check_verify (SolvedKit)

ページの ✓ Solved と同じ決まりで、保存した state を判定します ([docs/problem-format.md](../problem-format.md#check-a-lab-without-the-page-solvedkit))。
`problem` はラボの problem.json か、それがあるフォルダ。state は `lab_state` と同じ入力です。
`check_run` は `status` を `solved`・`not_solved`・`cannot_judge` (check が無い・check の中のルータが state に無いか状態を取得できない =
`reason` にどれか) で返し、`results` に条件ごとの結果 (`ok`: true / false / 判定できない時は null) を返します。
`check_verify` は同じラボの壊れた版と解いた版の state を判定します。check が壊れた版で不合格・解いた版で合格なら
`status` は `ok`。`conditions` に条件ごとの判定、`problems` に直す所が入ります。JSON でない problem.json には決まった
1 文だけを返します (中身は引用しません)。

```
{"jsonrpc":"2.0","id":13,"method":"tools/call","params":{"name":"check_verify","arguments":{"problem":"examples/q21-bgp-lp","broken":"demo/bgp-lp/frameA.json","solved":"demo/bgp-lp/frameB.json"}}}
```

`status` は `ok`。1 つ目の条件 (AS 65002 経由の経路が best) は `tells`、2 つ目 (AS 65003 経由の経路が予備として
残っている) は `both` です。

`check_suggest` は 2 つの state だけを受け取り、変わった所から check を出します
([やり方](../problem-format.md#let-it-suggest-the-check))。同じ q21 の 2 枚では、上の 2 つの条件が出ます。
`candidates` の 1 つずつに `kind` (path / evidence / backup / gone)・`tells`・`in_check` があり、経路の覚え方を
名指しする条件には `binds_method` と `note` が付きます (その条件は、他に見分けられる物が無い時だけ check に入り、その時は
`warnings` に出ます)。`check_init` は同じ check を problem.json の下書きに入れて
返します (保存はクライアント側)。

### state_diff

取っておいた基準から今の状態までに変わった所。基準は `before` に渡した物なら何でも (保存した state、または
`keep_previous: true` を付けた `collect` の `previous`)。変わった所を先に、種類ごとに影響の大きい順に返し、何も変わっていなければ `none` が
`true` です。例は、記録した q21 のラボで r1 の Local Preference を 1 つ変えた前と後です:

```
{"jsonrpc":"2.0","id":12,"method":"tools/call","params":{"name":"state_diff","arguments":{"before":"demo/bgp-lp/frameA.json","after":"demo/bgp-lp/frameB.json"}}}
```

```json
{
  "changes": [
    { "kind": "best_path_changed", "node": "r1", "item": "8.8.8.0/24", "before": "via 10.11.0.20", "after": "via 10.10.0.20", "reason": "Local Pref" },
    { "kind": "route_changed", "node": "r1", "item": "8.8.8.0/24", "before": "bgp 10.11.0.20 on eth2", "after": "bgp 10.10.0.20 on eth1" }
  ],
  "none": false,
  "counts": { "changes": 2, "by_kind": { "best_path_changed": 1, "route_changed": 1 }, "nodes": 3 },
  "unchanged": ["r2", "r3"]
}
```

種類 (原因を先に、それで壊れた物を後に): `node_removed`・`node_unread`・`iface_down`・`ospf_if_left`・`ospf_if_value`・
`bgp_peer_removed`・`ospf_adjacency_lost`・`bgp_session_down`・`best_path_changed`・`route_removed`・`route_changed`・
`ospf_adjacency_state`、その後に戻った物・足された物 (増えた interface は `iface_added`・もともと down で消えた物は `iface_removed`)。並びは種類の順で、たどった因果ではありません (上の行が下の行の原因と確かめたわけではない)。containerlab の管理用ネットワークで解くようになった経路 (`via_mgmt: true`) は
最良経路の変化のすぐ前に来ます (ラボのトポロジの中では、その次の段に届かないので)。経路には、分かる時は `originated_by` (その prefix を直結で持つルータ・loopback があればそれ) が付きます (分からない時はキーごと無し)。uptime・
カウンタ・管理用ネットワークは比べません (`mgmt_subnet` を渡さなければ 172.20.20.0/24・netlab のラボは `192.168.121.0/24`)。片方に無い欄 (そちらでは集めていない) も比べず、`not_compared` (`node`・`field`・`missing_in`: before / after) に並べます
(比べなかった物がある時だけのキー)。BGP の相手はアドレスと VRF で見分けます。同じ変化は `node scripts/xray-query.js diff <before> <after> [router]` でも
(人向けは `--format table`)。エラーの言い方はツールごとです (エラーの節)。

### walkthrough_check

Walkthrough ([WALKTHROUGH-CONTRACT.md](../../WALKTHROUGH-CONTRACT.md)) は段の並びで、各段はある時点のラボの状態をまるごと持ち、タイトル・
説明・出所のラベルを付けます。`walkthrough_check` は Walkthrough のファイルを確かめ、各段が何を見せるかを返します: 開くルータと
prefix、状態のあるルータ、前の段からの差 (`state_diff` と同じ重い順の変化を 3 行まで・残りの数は `more_changes`)。
Walkthrough が名指すファイル (トポロジと各段の状態) は、ほかのツールの path と同じフォルダの下だけを読みます。あるべき
形でないファイルには、中身に触れない決まった文を返します。Walkthrough が正しくない時は `ok` が `false` で、`problems`
に問題を全部並べます。ファイルは書きません: `page` が、Walkthrough を 1 枚の HTML に書くコマンドです。

```
{"jsonrpc":"2.0","id":14,"method":"tools/call","params":{"name":"walkthrough_check","arguments":{"walkthrough":"demo/walkthrough-q21/walkthrough.ja.json"}}}
```

返る形は英語の [docs/mcp.md](../mcp.md#walkthrough_check) の例と同じです (タイトル・説明・差の文は日本語、`lang` は `ja`)。出所のラベルは
作った人の申告で、確かめた物ではありません。

## チャットの中の絵 (MCP Apps) <!-- nx_mcp_apps -->

MCP Apps を描けるクライアントは、始めにそれを伝えます (`io.modelcontextprotocol/ui` の拡張・`text/html;profile=mcp-app`)。そのクライアントにだけ:

- `lab_state`・`why_best_path`・`why_path`・`ospf_neighbors` が資源 `ui://network-xray/view.html` を指し、クライアントが答えの下に出します。
- 中身は、ツールが聞いたルータ (`node` / `router`・`lab_state` は一番つながりの多いルータ) の X-Ray の画面。ツールに `prefix` があればその経路を
  選んだ状態 (BGP の表にあれば Best-Path Decision も開く)。
- エンジンを中に入れた HTML 1 枚: 外から何も読まず、CSP も宣言しない = クライアントの既定 (何も許さない) のまま。URL は返さず、サーバは
  今まで通りソケットを開きません。
- 絵は `view_data` (クライアントがモデルに見せないツール・visibility `app`) でラボの状態を取ります = ラボの状態は会話に入りません。
  読むのはほかのツールと同じ `path`・同じフォルダの中だけ。
- 文字の答えは変わりません。MCP Apps を描かないクライアントのツールは今と同じ (`view_data` も資源も出ない)。

2026 年 11 月に確かめた所 (ツールが答える / 絵が出る):

| クライアント | ツール | 絵 |
|---|---|---|
| Cursor (Agent のチャット・3.24) | 出る | 出る |
| Claude Desktop (6.28) | 出る | 出る |
| Claude Code (CLI) | 出る | 出ない (MCP Apps を描かない = 文字の答えだけ) |
| Codex (CLI) | 出る | 出ない (文字の答えだけ) |

ほかのクライアントはまだ確かめていません。Cursor では Cursor 自身の Agent のチャットで聞く (Cursor の中の Claude Code のパネルは Claude Code)。

## エラー

ツールの呼び出しの入力が悪い時 (ファイルが無い・知らないファイル・知らないルータ・引数が足りない・引数が文字列でない・
destination がアドレスでない) は、返事に `isError: true` が付き、`structuredContent` の代わりに `{"error": "..."}` の
文字が入ります:

```json
{"jsonrpc":"2.0","id":10,"method":"tools/call","params":{"name":"why_best_path","arguments":{"path":"test/fixtures/iosxe-q15","node":"r9","prefix":"8.8.8.0/24"}}}
```

```json
{"jsonrpc":"2.0","id":10,"result":{"content":[{"type":"text","text":"{\n  \"error\": \"unknown node: r9 (known: r1, r2, r3)\"\n}"}],"isError":true}}
```

引数は先に `tools/list` の schema と照らします。型の違う値・`maxLength` より長い文字列 (`lines` と `requirements` は 1048576 文字・
ほかの文字列は 4096 文字)・NUL の文字を含む文字列・IPv4 のサブネットでない `mgmt_subnet` はエラーです (例:
`argument too long: path (max 4096)`)。`null` の引数は「渡していない」と同じです。そのツールに無い引数はエラーにせず、
使わずに答えの `ignored_arguments` にその名前を書きます。

プロトコルの問題は JSON-RPC のエラーで返します。知らないツールは `-32602`、知らないメソッドは `-32601`、JSON で
ない行は `-32700`、形の崩れたリクエスト (と 8 MiB より長い行) は `-32600` を返します。

## 関連

- `scripts/xray-query.js`: 同じ質問をコマンドラインから (`state` と `why`)。
- `test/xray-mcp.test.js`: サーバを起動して、ここの返事を確かめるテスト。
