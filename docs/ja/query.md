[English](../query.md)

# スクリプトや AI アシスタントから状態を問い合わせる

## スクリプトや AI アシスタントから問い合わせる

`scripts/xray-query.js` はブラウザ無しでラボの状態に答えます。読むだけ (ルータには接続しない) で、JSON を 1 つ出します。入力は collector が書く `state_<node>.json` かそのディレクトリ (`test/fixtures/<lab>/`)、`clab-xray-collect.js` が書く `xray-states.js`、または保存した FRR の `show … json` のディレクトリ (`frr-collect.js --from-dir` の並び)。

```
node scripts/xray-query.js state test/fixtures/iosxe-q15
node scripts/xray-query.js why test/fixtures/iosxe-q15 r1 8.8.8.0/24
node scripts/xray-query.js diff demo/bgp-lp/frameA.json demo/bgp-lp/frameB.json
```

`diff` は、取っておいた基準の state から今までに変わった所を種類ごとに影響の大きい順に出します (落ちた interface・消えた隣接・動いた最良経路・
消えた / 変わった経路)。何も変わっていなければ `none` と言います。MCP の `state_diff` も同じ答えです ([docs/ja/mcp.md](mcp.md#state_diff))。 <!-- nx_state_diff -->

変更 (Ansible の playbook・設定の投入) が何を変えたかを見るには、前の state を取っておき、次の取得の後に比べます:

```
cp -r <out-dir> before/            # 集める側の出力のフォルダ (state_<node>.json)
ansible-playbook change.yml
# 次の読み (数秒) を待ってから:
node scripts/xray-query.js diff before/ <out-dir> --format table
```

netlab のラボでは `--mgmt-subnet 192.168.121.0/24` を足します (netlab の管理用ネットワーク・既定は containerlab の 172.20.20.0/24)。

`state` は最初に `wrong` (問題のある所: down の interface・隣接の無い OSPF の interface と両端で食い違う値・確立していない BGP。ここでは空)、続いてノード・リンク・OSPF の隣接・BGP のセッション (ここでは一部省略):

```json
{
  "wrong": [],
  "counts": { "nodes": 3, "links": 2, "ospf_full": 2, "ospf_total": 2, "ospf_ifaces_expected": 0, "ospf_ifaces_full": 0, "ospf_ifaces_without_adjacency": 0, "bgp_established": 4, "bgp_total": 4 },
  "ospf_adjacencies": [ { "node": "r1", "neighbor_id": "2.2.2.2", "iface": "Ethernet0/1", "state": "Full", "role": "DR", "peer": "r2" } ],
  "bgp_sessions": [ { "node": "r1", "peer_ip": "2.2.2.2", "remote_as": 65001, "type": "iBGP", "state": "Established", "established": true } ]
}
```
`why` はノードの宛先の BGP の最良経路と、一緒に保存された理由 (Best-Path の欄と同じ: FRR 自身の `selectionReason`。Cisco IOS-XE では collector が表示の列から求め、`reason_source` がどちらかを示す)。理由が無い時は `reason` が `null` で `note` が付く — 推測しない (一部省略):

```json
{
  "node": "r1", "prefix": "8.8.8.0/24", "paths": 1,
  "best": { "next_hop": "2.2.2.2", "as_path": "65002", "status": "*>", "local_pref": 100, "origin": "IGP", "best": true },
  "reason": "First path received",
  "reason_source": "bgp_routes[].reason (IOS-XE: derived by the collector from the printed columns)",
  "candidates": [ "…every path for the prefix…" ]
}
```
この例は経路が 1 本の IOS-XE の取り込み: IOS は理由を出さず、比べる相手が無いので collector が FRR の言い方「First path received」を書いている (ルータが報告した理由ではない)。
宛先が複数の VRF にある時は 5 つ目の引数に VRF 名 (`why <dir> r1 10.0.0.0/24 red`)。`ospf-if <path> [node]` は OSPF の interface ごとの値 (MTU・hello / dead・network type・area・cost・役・passive・認証) と、リンクごとに「合わないと隣接できないのに合っていない値」を 1 行ずつ (例 `r1 eth1 MTU 1500 ⇔ r2 eth1 MTU 1400`)。ルータが報告しない値は `null` (表では `?`) で、比べません。`--format table` で JSON の代わりに表 (`--color` で端末に色)。ファイルが無い・ノードや宛先が不明・引数の数が違う時は `{"error": "..."}` を出して終了コード 2。

### MCP サーバ (stdio)

**MCP の安全、ひと目で** <!-- nx_mcp_safety -->

| 問い | 答え |
|---|---|
| ルータを変える? | 変えません。MCP のサーバは状態のファイルを読むだけで、ルータには繋ぎません。そのファイルを書く collector が送るのも、決まった読み取り専用のコマンド (`show` など) だけです。例外 (例のラボを立てた時に、起動しなかった FRR を起動し直す等) は [読み取り専用](../../README.md#read-only-ja) にまとめてあります。 |
| AI はどのファイルを読める? | `--path` (か `NX_MCP_PATH`。どちらも無ければ起動したフォルダ) の下だけです。どこでも読めるのは `--allow-any-path` の時だけ。64 MB を超える状態のファイルは読まず、ファイルは書きません。手元の PC のネットワークは調べません。 |
| AI がルータの状態を取得しに行ける? | 初めはできません。AI が自分の判断でルータの状態を取得しに行かない様に、`collect` は切ってあります。`--allow-collect` で起動した時だけ出て、動いている containerlab のラボを同じ読み取り専用のコマンドで状態を取得します。 |
| 状態のファイルにルータの設定が入る? | 入りません: ページに出す物 (隣接・経路・インターフェース) だけです。`--policy-config` (か `XRAY_POLICY_CONFIG=1`) で起動した時だけ、`explain_plan` のために route-map と prefix-list の名前と prefix も残します。password・鍵・description・community の値は残しません。 |
| 外に何か出る? | 出ません。ツールは外に通信せず、MCP Apps の絵も外の物を読み込みません。 |
| パスワードは? | MCP のサーバは使わず、読みもしません。collector はルータのログインを環境変数 (`NX_IOS_USER` / `NX_IOS_PASSWORD`・`CML_USER` / `CML_PASSWORD`) から取ります。 |
| Web 画面用の Docker イメージに Docker の socket が要るのはなぜ? | containerlab のルータは `docker exec` で状態を取得するので、collector に socket が要ります。`docker` を使える人と同じ力 (host の root と同じ) になるので、ラボのマシンだけで使ってください。イメージの `mcp` (MCP の機能) には要りません。 |
| ページは誰が開ける? | `xray.sh` と、この README の `docker run` の行では、このマシンだけ (`127.0.0.1`) に出します。ログインはありません。`--bind 0.0.0.0` は信頼できるネットワークでだけ。 |

`scripts/xray-mcp.js` は同じ問い合わせを MCP のクライアント (Claude Desktop・Claude Code など) に stdio で出します。依存なし。ツールは 15: ラボの状態を取得する 10・判定 (solved check) の 4 (`check_run`・`check_verify`・`check_suggest`・`check_init`。[SolvedKit](solvedkit.md))・`walkthrough_check` (`walkthrough`: [Walkthrough](#walkthrough-ラボのステップを-1-枚のページで再生する)のファイルをステップごとに確かめる)。状態を取得する物: `lab_state` (`path`)・`why_best_path` (`path`・`node`・`prefix`・任意で `vrf`)・`list_routers` (`path`)・`ospf_neighbors`・`ospf_interfaces`・`bgp_neighbors` (`path`・任意で `router`)・`route_lookup` (`path`・`router`・`destination`・任意で `vrf`: collector が保存した経路表での最長一致)・`why_path` (`path`・`router`・`prefix`・任意で `vrf`: 選ばれた BGP の経路・ほかの候補・決め手の段階)・`state_diff` (`before`・`after`: 取っておいた状態から何が変わったか)・`explain_plan` (`path`・`router`・`lines`・任意で `problem`・`requirements`・`prefix`: 直す案の各行が何のためか)。読み取り専用: 渡された path だけを読み、ルータでコマンドを打たず、ファイルも書きません。`--allow-collect` を付けて起動した時だけ `collect` (`topology`・任意で `proto`) も出ます: 動いている containerlab のラボのルータを collector の読み取り専用のコマンドで状態を取得し直し (このツールは手元の Docker のコンテナの状態を取得します)、ほかのツールに渡す新しい `path` を返します ([docs/ja/mcp.md](mcp.md))。<!-- nx_mcp_collect -->initialize で始まる MCP の版 (2024-11-05〜2025-11-25・今の MCP のクライアントが stdio で使う物) に対応。状態を持たない 2026-07-28 の版は未実装。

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
Claude Code では `claude mcp add network-xray -- node /path/to/network-xray/scripts/xray-mcp.js --path /path/to/your-lab` (Windows は `C:\...\scripts\xray-mcp.js` のパス)。`--scope project` で足すと、起動の前に 1 度確認されます。
`xray-mcp.js` の後ろに `--path <state>` を足す (か `NX_MCP_PATH` を設定する) と、クライアントが `path` を渡さない時はその state を読みます。読むのはそのフォルダの下だけです (`--path` が無ければ起動したフォルダ・`--allow-any-path` でどこでも) ([docs/ja/mcp.md](mcp.md))。

詳しく (`path` に渡せるファイル・`xray.sh` で動かしたラボ・ほかのクライアント): [docs/ja/mcp.md](mcp.md)。

MCP Apps (`io.modelcontextprotocol/ui` の拡張) を描けるクライアントには、`lab_state`・`why_best_path`・`why_path`・`ospf_neighbors` の答えの下に絵も出ます:
そのルータの X-Ray の画面 (経路は選んだ状態)。外から何も読まない HTML 1 枚で、URL は返さず、モデルが読む答えは同じ。ほかのクライアントではツールは今のまま
([docs/ja/mcp.md](mcp.md#チャットの中の絵-mcp-apps))。 <!-- nx_mcp_apps -->
確かめた所: 絵は Cursor (Agent のチャット) と Claude Desktop で出る・Claude Code と Codex は文字の答え。

例:「use lab_state on /path/to/network-xray/test/fixtures/iosxe-q15」「r1 はなぜ 8.8.8.0/24 にその経路を選ぶ?」「r1 は 8.8.8.8 にどの経路を使う?」。相対パスはサーバの作業ディレクトリから解決するので、絶対パスが確実です。

### Cisco pyATS / Genie の出力から

Cisco pyATS で `show` の出力を集めているなら、network-xray は自分でルータに入る代わりに Genie の parse の JSON を取り込めます。ルータごとに 1 つのフォルダ、コマンドごとに 1 つのファイル (`genie_` + 空白を `_` にしたコマンド):

```
<dir>/r1/genie_show_ip_bgp.json
<dir>/r1/genie_show_ip_route.json
<dir>/r2/genie_show_ip_bgp.json
```

取得するのは `show ip ospf neighbor`・`show ip ospf interface` (と `brief`)・`show ip interface` (と `brief`)・`show ip route`・`show ip bgp summary`・`show ip bgp`・`show ip protocols` (IOS-XE)。同じフォルダを MCP のツールと `xray-query.js` の `path` にそのまま渡せます:

```
node scripts/xray-query.js why test/fixtures/genie-iosxe/q21 r1 8.8.8.0/24
node genie-to-xray.js test/fixtures/genie-iosxe/q21 --out /tmp/q21-genie     # グラフのページ用の xray-states.js を書く
```

ルータ同士のリンクは `--topo <lab.clab.yml>` から、無ければ同じサブネットの interface から決めます (`--mgmt-subnet` のアドレス・既定は containerlab の 172.20.20.0/24 は除く)。Genie が出さない値は分からないまま (`?`) です: BGP の理由は IOS-XE と同じく表示の列から導き、導いた事を印で示します。IOS-XE (Cisco IOL 17.18.02) の取り込みで確かめた範囲 = OSPF と BGP・既定の VRF・IPv4。pyATS のコードは含まず、要りません。鍵の対応表は [docs/dev/genie-mapping.md](../dev/genie-mapping.md)。

**ほかの機器やデータは?** 自分の repo で読み取りモジュールを書いて、一覧に載せられます: [docs/ja/readers.md](readers.md)。

## Walkthrough: ラボのステップを 1 枚のページで再生する

**Walkthrough** はステップの並びです。各ステップはある時点のラボの状態をまるごと持ち (collector が書いた物)、タイトル・説明・その状態の
出所のラベル (実測・解答例・説明用 など) を付けます。`scripts/xray-walkthrough.js` が確かめて、再生する **1 枚の HTML** を書きます:
左にステップの一覧 (押す・前へ / 次へ・再生)、右にラボと開いたルータの X-Ray、各ステップの下に前のステップからの差 (2 つの状態から
出した物で、手書きではない)。engine を中に入れるので外から何も読まず、オフラインで動きます (チケットに添付・wiki に
置く)。形は [WALKTHROUGH-CONTRACT.md](../../WALKTHROUGH-CONTRACT.md)。

```sh
node scripts/xray-walkthrough.js demo/walkthrough-q21/walkthrough.ja.json --out q21.html     # または ./xray.sh walkthrough demo/walkthrough-q21/walkthrough.ja.json --out q21.html
node scripts/capture-frames.js lab.clab.yml steps.json out/ --walkthrough         # 動いているラボのステップ + 下書きの out/walkthrough.json
```

AI アシスタントからは MCP の `walkthrough_check` が、Walkthrough のファイルを確かめ、各ステップが何を見せ何が変わったかを返します。
ファイルは書きません ([docs/ja/mcp.md](mcp.md#walkthrough_check))。
