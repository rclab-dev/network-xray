# Problem 15 — "The route is in the BGP table, but packets don't arrive?"

**RouteCrushLab Q15 as a containerlab lab, with the X-Ray view.** This is the **solved version** (the broken one is `examples/q15-bgp-ospf-static/`) — use it to see what the fixed lab looks like.
Nodes: r1 (FRR), r2 (FRR), r3 (FRR)

> A ping from r1 to r3's loopback (`8.8.8.8`) fails.
> r1-r2 are connected with iBGP and OSPF, and r2-r3 with eBGP.
> r1's BGP table shows `8.8.8.0/24`, yet packets are not forwarded.
> Change r2's configuration so that a ping from r1 to `8.8.8.8` succeeds.
> After fixing it, confirm on r1 that 8.8.8.0/24 has `*>` in `show ip bgp` and that `ping 8.8.8.8` gets a reply.

**Why "static" in the name:** r3 has two static routes only as setup: `ip route 8.8.8.0/24 lo` so that `network 8.8.8.0/24` has a matching route to advertise over BGP, and a default route back toward r2. The problem itself is not about them.

[日本語は下にあります](#日本語)

## Requirements
- Linux with **Docker**, **containerlab**, and **Node.js 18+**
- Your user in the `docker` group (or run with `sudo`)
- The FRR image is pulled on first start: `docker pull frrouting/frr@sha256:990e83490108b686fd6df3b1cafa6bdbb2714acb00eedb9a89693946f46f45ce`

## Start
From the repository root (`git clone https://github.com/rclab-dev/network-xray.git && cd network-xray`):
```bash
./xray.sh examples/q15-bgp-ospf-static-solved/q15.clab.yml      # deploy -> keep collecting -> serve the graph
```
Open **http://localhost:8080/** (from another machine: run it with `--bind 0.0.0.0`, then `http://<host-ip>:8080/`). (`./xray.sh` uses 8080; the `docker run` in the main README uses 8600.) Port in use? add a port: `./xray.sh examples/q15-bgp-ospf-static-solved/q15.clab.yml 8081`.
The broken version (the problem): `./xray.sh examples/q15-bgp-ospf-static/q15.clab.yml` (stop this one first).
From a release package (one folder per problem): run `./run.sh` in that folder and open `:50080`.

## What you see
1. **Problem card** — the question (EN / 日本語 toggle) and a **"Solve it on RouteCrushLab (guest)"** button.
2. **Topology view** — the whole lab (containerlab graph, NeXt UI).
3. **DeepDive** — click a node to look inside the router: Routing Engine, routing table, LSDB / BGP Table, OSPF Hellos, tunnels. Red link = that interface is down.
The view follows the live lab (it re-collects every few seconds), so it changes as you fix things.
The band at the top turns **✓ Solved** once the lab is in the fixed state (a few seconds after the routes settle).

## Work on the lab
```bash
docker exec -it clab-q15-bgp-ospf-static-solved-r1 vtysh      # router (FRR CLI)
```
The lab is closed: nodes cannot reach the real internet, just like on RouteCrushLab.

## Stop
```bash
# Ctrl-C stops the graph and the collector. Then remove the lab:
sudo containerlab destroy -t examples/q15-bgp-ospf-static-solved/q15.clab.yml --cleanup
# release package: ./stop.sh
```

## Troubleshooting
| Symptom | Fix |
|---|---|
| `address already in use` / `port … is already in use` | another graph is on the port: add a port (`./xray.sh <lab.clab.yml> 8081`; release package: `PORT=50081 ./run.sh`) or stop it |
| deploy says the lab `already exists` | from the repository: `sudo containerlab destroy -t examples/q15-bgp-ospf-static-solved/q15.clab.yml --cleanup` · release package: `./stop.sh` |
| `http://…:8080/xray-core.js` returns HTML | normal — containerlab graph serves files under `/static/` |
| `permission denied` from docker | add your user to the `docker` group, log in again |
| a collector is left after stopping | find it with `pgrep -af clab-xray-collect.js` and `kill <its pid>` (not `pkill -f`, which also stops the collectors of your other labs), then remove the lab (from the repository: `sudo containerlab destroy -t examples/q15-bgp-ospf-static-solved/q15.clab.yml --cleanup` · release package: `./stop.sh`) |

## Answer and explanation
This package gives you the solved lab and the X-Ray view. **Hints and the explanation are on RouteCrushLab** — use the "Solve it on RouteCrushLab (guest)" button (no account needed).

---

## 日本語

# 第15問「BGP テーブルに経路情報があるのに、パケットが届かない？」

**RouteCrushLab の第15問を containerlab で動かし、X-Ray で中を見られるラボです。** これは**直した版**です (壊れた版は `examples/q15-bgp-ospf-static/`)。直した後の様子と比べるために使ってください。
ノード: r1(FRR)・r2(FRR)・r3(FRR)

> r1 から r3 のループバック (`8.8.8.8`) に ping が通りません。
> r1-r2 間は iBGP と OSPF、r2-r3 間は eBGP でつながっています。
> r1 の BGP テーブルには `8.8.8.0/24` が見えているのに、パケットが転送されません。
> r2 の設定を変えて、r1 から `8.8.8.8` に ping が通るようにしてください。
> 直したら、r1 で `show ip bgp` の 8.8.8.0/24 に `*>` が付き、`ping 8.8.8.8` が応答することを確認してください。

**名前の static について:** r3 の 2 つの static はラボの下ごしらえです。`ip route 8.8.8.0/24 lo` は BGP の `network 8.8.8.0/24` で広告する経路を作るため、default は r2 の方へ戻るためのものです。問題はこの static ではありません。

## 必要なもの
- Linux + **Docker**・**containerlab**・**Node.js 18 以上**
- 自分のユーザが `docker` グループに入っていること(または `sudo` で実行)
- 初回は FRR のイメージを取得: `docker pull frrouting/frr@sha256:990e83490108b686fd6df3b1cafa6bdbb2714acb00eedb9a89693946f46f45ce`

## 起動
リポジトリの直下で (`git clone https://github.com/rclab-dev/network-xray.git && cd network-xray`):
```bash
./xray.sh examples/q15-bgp-ospf-static-solved/q15.clab.yml      # deploy → 状態を集め続ける → graph を配信
```
ブラウザで **http://localhost:8080/** を開く (別の PC からは `--bind 0.0.0.0` を付けて動かし、`http://<このマシンの IP>:8080/`)。(`./xray.sh` は 8080、本体の README の `docker run` は 8600 です。)ポートが使用中なら末尾にポート: `./xray.sh examples/q15-bgp-ospf-static-solved/q15.clab.yml 8081`。
壊れた版 (問題) と比べるなら: `./xray.sh examples/q15-bgp-ospf-static/q15.clab.yml` (先にこちらを止めてから)。
リリースのパッケージ (1 問ずつのフォルダ) なら、そのフォルダで `./run.sh` を実行して `:50080` を開く。

## 画面の見方
1. **問題カード** — 問題文(EN / 日本語 切替)と **「RouteCrushLab で解く (guest)」** ボタン。
2. **全体図** — トポロジ全体(containerlab graph・NeXt UI)。
3. **DeepDive** — ノードをクリックするとルータの中が見える: Routing Engine・経路表・LSDB / BGP Table・OSPF の Hello・トンネル。赤いリンク = その IF が down。
画面は動いているラボに追従します(数秒ごとに取り直し)。直すと表示も変わります。
ラボが直った状態になると、上の帯が **✓ Solved** になります(経路が落ち着いてから数秒)。

## ラボを操作する
```bash
docker exec -it clab-q15-bgp-ospf-static-solved-r1 vtysh      # ルータ(FRR の CLI)
```
このラボは外部と切り離されています(RouteCrushLab と同じく、本物のインターネットには出られません)。

## 止める
```bash
# Ctrl-C で graph と状態の収集が止まる。そのあとラボを消す:
sudo containerlab destroy -t examples/q15-bgp-ospf-static-solved/q15.clab.yml --cleanup
# リリースのパッケージなら: ./stop.sh
```

## 困ったとき
| 症状 | 対処 |
|---|---|
| `address already in use` / `port … is already in use` | 別の graph がそのポートを使っている: 末尾にポートを付ける (`./xray.sh <lab.clab.yml> 8081`・リリースのパッケージなら `PORT=50081 ./run.sh`) か、それを止める |
| deploy で `already exists` | リポジトリなら: `sudo containerlab destroy -t examples/q15-bgp-ospf-static-solved/q15.clab.yml --cleanup`・リリースのパッケージなら: `./stop.sh` |
| `http://…:8080/xray-core.js` が HTML になる | 正常。containerlab graph は部品を `/static/` の下で配る |
| docker で `permission denied` | ユーザを `docker` グループに入れてログインし直す |
| 止めた後に収集プロセスが残る | `pgrep -af clab-xray-collect.js` で探して `kill <pid>` で止める(`pkill -f` は使わない。ほかのラボの collector も止まる)。そのあとラボを消す(リポジトリなら: `sudo containerlab destroy -t examples/q15-bgp-ospf-static-solved/q15.clab.yml --cleanup`・リリースのパッケージなら: `./stop.sh`) |

## 答えと解説
このパッケージは「直したラボ」と X-Ray の画面です。**ヒントと解説は RouteCrushLab にあります** — 問題カードの「RouteCrushLab で解く (guest)」から(アカウント不要)。
