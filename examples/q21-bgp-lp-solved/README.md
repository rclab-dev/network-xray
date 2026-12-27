# Problem 21 — "Two ISPs, yet everything takes the slow one"

**RouteCrushLab Q21 as a containerlab lab, with the X-Ray view.** This is the **solved version** (the broken one is `examples/q21-bgp-lp/`) — use it to see what the fixed lab looks like.
Nodes: r1 (FRR), r2 (FRR), r3 (FRR)

> r1 is connected to two ISPs, r2 (fast ISP, AS65002) and r3 (slow ISP, AS65003), and receives `8.8.8.0/24` from both.
> But on r1, the path via r3 (the slow ISP) is the best path.
> Look into r1's BGP configuration and fix it so that the path via r2 (the fast ISP) becomes the best path.
> Keep the route from r3 as a backup.
> After fixing it, confirm with `show ip bgp` on r1 that the 8.8.8.0/24 path via r2 has `*>` and that the path via r3 is still there.

[日本語は下にあります](#日本語)

## Requirements
- Linux with **Docker**, **containerlab**, and **Node.js 18+**
- Your user in the `docker` group (or run with `sudo`)
- The FRR image is pulled on first start: `docker pull frrouting/frr@sha256:990e83490108b686fd6df3b1cafa6bdbb2714acb00eedb9a89693946f46f45ce`

## Start
From the repository root (`git clone https://github.com/rclab-dev/network-xray.git && cd network-xray`):
```bash
./xray.sh examples/q21-bgp-lp-solved/q21.clab.yml      # deploy -> keep collecting -> serve the graph
```
Open **http://localhost:8080/** (from another machine: run it with `--bind 0.0.0.0`, then `http://<host-ip>:8080/`). (`./xray.sh` uses 8080; the `docker run` in the main README uses 8600.) Port in use? add a port: `./xray.sh examples/q21-bgp-lp-solved/q21.clab.yml 8081`.
The broken version (the problem): `./xray.sh examples/q21-bgp-lp/q21.clab.yml` (stop this one first).
From a release package (one folder per problem): run `./run.sh` in that folder and open `:50080`.

## What you see
1. **Problem card** — the question (EN / 日本語 toggle) and a **"Solve it on RouteCrushLab (guest)"** button.
2. **Topology view** — the whole lab (containerlab graph, NeXt UI).
3. **DeepDive** — click a node to look inside the router: Routing Engine, routing table, LSDB / BGP Table, OSPF Hellos, tunnels. Red link = that interface is down.
The view follows the live lab (it re-collects every few seconds), so it changes as you fix things.
The band at the top turns **✓ Solved** once the lab is in the fixed state (a few seconds after the routes settle).

## Work on the lab
```bash
docker exec -it clab-q21-bgp-lp-solved-r1 vtysh      # router (FRR CLI)
```
The lab is closed: nodes cannot reach the real internet, just like on RouteCrushLab.

## Stop
```bash
# Ctrl-C stops the graph and the collector. Then remove the lab:
sudo containerlab destroy -t examples/q21-bgp-lp-solved/q21.clab.yml --cleanup
# release package: ./stop.sh
```

## Troubleshooting
| Symptom | Fix |
|---|---|
| `address already in use` / `port … is already in use` | another graph is on the port: add a port (`./xray.sh <lab.clab.yml> 8081`; release package: `PORT=50081 ./run.sh`) or stop it |
| deploy says the lab `already exists` | from the repository: `sudo containerlab destroy -t examples/q21-bgp-lp-solved/q21.clab.yml --cleanup` · release package: `./stop.sh` |
| `http://…:8080/xray-core.js` returns HTML | normal — containerlab graph serves files under `/static/` |
| `permission denied` from docker | add your user to the `docker` group, log in again |
| a collector is left after stopping | find it with `pgrep -af clab-xray-collect.js` and `kill <its pid>` (not `pkill -f`, which also stops the collectors of your other labs), then remove the lab (from the repository: `sudo containerlab destroy -t examples/q21-bgp-lp-solved/q21.clab.yml --cleanup` · release package: `./stop.sh`) |

## Answer and explanation
This package gives you the solved lab and the X-Ray view. **Hints and the explanation are on RouteCrushLab** — use the "Solve it on RouteCrushLab (guest)" button (no account needed).

---

## 日本語

# 第21問「2つのISPがあるのに遅い方ばかり」

**RouteCrushLab の第21問を containerlab で動かし、X-Ray で中を見られるラボです。** これは**直した版**です (壊れた版は `examples/q21-bgp-lp/`)。直した後の様子と比べるために使ってください。
ノード: r1(FRR)・r2(FRR)・r3(FRR)

> r1 は r2 (高速 ISP, AS65002) と r3 (低速 ISP, AS65003) の 2 つの ISP につながっていて、両方から `8.8.8.0/24` を受け取っています。
> ところが r1 では、r3 (低速 ISP) 経由が best path になっています。
> r1 の BGP の設定を調べて、r2 (高速 ISP) 経由が best path になるように直してください。
> r3 からの経路は予備として残してください。
> 直したら、r1 で `show ip bgp` を見て、8.8.8.0/24 の r2 経由の経路に `*>` が付き、r3 経由の経路も残っていることを確認してください。

## 必要なもの
- Linux + **Docker**・**containerlab**・**Node.js 18 以上**
- 自分のユーザが `docker` グループに入っていること(または `sudo` で実行)
- 初回は FRR のイメージを取得: `docker pull frrouting/frr@sha256:990e83490108b686fd6df3b1cafa6bdbb2714acb00eedb9a89693946f46f45ce`

## 起動
リポジトリの直下で (`git clone https://github.com/rclab-dev/network-xray.git && cd network-xray`):
```bash
./xray.sh examples/q21-bgp-lp-solved/q21.clab.yml      # deploy → 状態を集め続ける → graph を配信
```
ブラウザで **http://localhost:8080/** を開く (別の PC からは `--bind 0.0.0.0` を付けて動かし、`http://<このマシンの IP>:8080/`)。(`./xray.sh` は 8080、本体の README の `docker run` は 8600 です。)ポートが使用中なら末尾にポート: `./xray.sh examples/q21-bgp-lp-solved/q21.clab.yml 8081`。
壊れた版 (問題) と比べるなら: `./xray.sh examples/q21-bgp-lp/q21.clab.yml` (先にこちらを止めてから)。
リリースのパッケージ (1 問ずつのフォルダ) なら、そのフォルダで `./run.sh` を実行して `:50080` を開く。

## 画面の見方
1. **問題カード** — 問題文(EN / 日本語 切替)と **「RouteCrushLab で解く (guest)」** ボタン。
2. **全体図** — トポロジ全体(containerlab graph・NeXt UI)。
3. **DeepDive** — ノードをクリックするとルータの中が見える: Routing Engine・経路表・LSDB / BGP Table・OSPF の Hello・トンネル。赤いリンク = その IF が down。
画面は動いているラボに追従します(数秒ごとに取り直し)。直すと表示も変わります。
ラボが直った状態になると、上の帯が **✓ Solved** になります(経路が落ち着いてから数秒)。

## ラボを操作する
```bash
docker exec -it clab-q21-bgp-lp-solved-r1 vtysh      # ルータ(FRR の CLI)
```
このラボは外部と切り離されています(RouteCrushLab と同じく、本物のインターネットには出られません)。

## 止める
```bash
# Ctrl-C で graph と状態の収集が止まる。そのあとラボを消す:
sudo containerlab destroy -t examples/q21-bgp-lp-solved/q21.clab.yml --cleanup
# リリースのパッケージなら: ./stop.sh
```

## 困ったとき
| 症状 | 対処 |
|---|---|
| `address already in use` / `port … is already in use` | 別の graph がそのポートを使っている: 末尾にポートを付ける (`./xray.sh <lab.clab.yml> 8081`・リリースのパッケージなら `PORT=50081 ./run.sh`) か、それを止める |
| deploy で `already exists` | リポジトリなら: `sudo containerlab destroy -t examples/q21-bgp-lp-solved/q21.clab.yml --cleanup`・リリースのパッケージなら: `./stop.sh` |
| `http://…:8080/xray-core.js` が HTML になる | 正常。containerlab graph は部品を `/static/` の下で配る |
| docker で `permission denied` | ユーザを `docker` グループに入れてログインし直す |
| 止めた後に収集プロセスが残る | `pgrep -af clab-xray-collect.js` で探して `kill <pid>` で止める(`pkill -f` は使わない。ほかのラボの collector も止まる)。そのあとラボを消す(リポジトリなら: `sudo containerlab destroy -t examples/q21-bgp-lp-solved/q21.clab.yml --cleanup`・リリースのパッケージなら: `./stop.sh`) |

## 答えと解説
このパッケージは「直したラボ」と X-Ray の画面です。**ヒントと解説は RouteCrushLab にあります** — 問題カードの「RouteCrushLab で解く (guest)」から(アカウント不要)。
