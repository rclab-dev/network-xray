# X-Ray Walkthrough — Walkthrough Contract / Walkthrough の形

> **EN** — A **Walkthrough** is a list of scenes, each one the whole state of a lab at one moment (the state the
> collectors write, see `DATA-CONTRACT.md`), with a title, a caption and a label saying where the state came from.
> `scripts/xray-walkthrough.js` checks a Walkthrough and writes it as **one HTML page** that plays it: the scenes on the left
> (click one, Back / Next, Play), the lab and the open router's X-Ray on the right. The engine is inside the page,
> so it loads nothing from outside and works offline (`file://`, an attachment, a wiki).
>
> **JA** — **Walkthrough** は段 (scene) の並びです。各段はある時点のラボの状態をまるごと持ち (collector が書く状態
> = `DATA-CONTRACT.md`)、題・説明・その状態の出所の札を付けます。`scripts/xray-walkthrough.js` が Walkthrough を確かめ、
> 再生する **1 枚の HTML** に書き出します: 左に段の一覧 (押す・前へ / 次へ・再生)、右にラボと開いたルータの X-Ray。
> engine を中に入れるので外から何も読まず、オフライン (`file://`・添付・wiki) で動きます。

- **Status**: version `"0.1"` (2026-11). / 版 `"0.1"`。
- **Related**: `DATA-CONTRACT.md` (the state of each scene / 各段の状態)、`scripts/capture-frames.js --walkthrough` (a draft
  Walkthrough from a running lab / 動いているラボから下書き)、`demo/walkthrough-q21/` (an example / 例)。

```sh
node scripts/xray-walkthrough.js demo/walkthrough-q21/walkthrough.json              # writes demo/walkthrough-q21/walkthrough.html (not kept in git)
node scripts/xray-walkthrough.js my-walkthrough.json --out /tmp/my-walkthrough.html
node scripts/xray-walkthrough.js my-walkthrough.json --check                  # check only / 確かめだけ
./xray.sh walkthrough my-walkthrough.json --out my-walkthrough.html                 # the same / 同じ
node scripts/capture-frames.js lab.clab.yml steps.json out/ --walkthrough   # frames + a draft out/walkthrough.json
```

The draft's title is the steps file's `"title"`, else `--title <text>`, else the lab's name; a lab netlab made (named
`ml-<n>`, or with netlab's `topology.yml` next to its `clab.yml`) takes the name of its folder instead. / 下書きの題は
steps のファイルの `"title"`、無ければ `--title <文>`、無ければラボの名前。netlab が作ったラボ (名前が `ml-<数>`・
`clab.yml` の隣に netlab の `topology.yml`) は、代わりにそのフォルダの名前。

From an AI assistant, the MCP tool `walkthrough_check` checks a Walkthrough file and returns what each scene shows; it writes
nothing ([docs/mcp.md](docs/mcp.md#walkthrough_check)). / AI アシスタントからは MCP の `walkthrough_check` (ファイルは書かない)。

Exit codes / 終了コード: 0 written or valid / 書いた・正しい, 1 not valid (every problem is listed) / 正しくない
(問題を全部出す), 2 a usage or read error / 使い方・読めない。

---

## 1. The Walkthrough / Walkthrough

```json
{
  "walkthrough": "0.1",
  "title": "Q21: why the slow ISP wins, and the fix",
  "description": "Two ISPs both advertise 8.8.8.0/24 ...",
  "lang": "en",
  "source": "observed",
  "topology": "../../examples/q21-bgp-lp/q21.clab.yml",
  "scenes": [
    {
      "id": "fault",
      "title": "The slow ISP r3 is best",
      "caption": "8.8.8.0/24 is heard from both ISPs ...",
      "state": "../bgp-lp/frameA.json",
      "show": { "node": "r1", "prefix": "8.8.8.0/24", "highlight": { "nodes": ["r3"], "links": [["r1", "r3"]] } },
      "dwell": 7000
    }
  ]
}
```

| key | needed | what / 何 |
|---|---|---|
| `walkthrough` | yes | `"0.1"` (the format version / 形の版) |
| `title` | yes | 1–120 characters / 1〜120 文字 |
| `description` | no | up to 2000 characters, shown under the title / 題の下に出る文 (2000 文字まで) |
| `lang` | no | `en` (default) or `ja`: the page's own words (buttons, labels) / 頁の決まった言葉 (ボタン・札) の言語 |
| `source` | no | the label of every scene that has none (default `unknown`) / 札の既定 (既定は `unknown`) |
| `topology` | yes | a `.clab.yml`, a `.json` with the containerlab graph data (`{nodes: [{name, kind}], links: [{source, target}]}`), or that object itself / `.clab.yml`・グラフの JSON・その物 |
| `scenes` | yes | 1–50 scenes / 1〜50 段 |
| `ext` | no | anything of your own (§4) / 自分用の欄 (§4) |

File names are relative to the Walkthrough file. / ファイル名は Walkthrough のファイルからの相対。

## 2. A scene / 段

Each scene holds the **whole** state of the lab: nothing is carried over from the scene before, so any scene can be
shown first, and going back is the same as going forward. / 各段は状態を**まるごと**持ちます。前の段から何も引き
継がないので、どの段から見ても・戻っても同じに描けます。

| key | needed | what / 何 |
|---|---|---|
| `id` | yes | a plain name (letters, digits, `_ . -`, up to 64), not used twice; the page's address can open it (`#scene=fix`) / 重ならない名前 (頁のアドレス `#scene=fix` で開ける) |
| `title` | yes | 1–120 characters / 1〜120 文字 |
| `caption` | no | up to 2000 characters, shown under the title of the scene being shown / 見せている段の題の下に出る文 |
| `state` | yes | a file (`frameN.json` from capture-frames, `state_<node>.json`, `xray-states.js`) or the state itself: a map router → state, or one router's state; it must pass `scripts/validate-states.js` / ファイルかその物。validate-states を通ること |
| `source` | no | where the state came from (§3) / 出所の札 (§3) |
| `show.node` | no | the router to open; it must have a state in this scene (default: the open one, else the most connected) / 開くルータ (この段に状態があること) |
| `show.prefix` | no | the destination to pick in the BGP table / routing table, e.g. `8.8.8.0/24` / 表で選ぶ宛先 |
| `show.highlight` | no | `{nodes: [...], links: [["r1", "r2"], ...]}`: drawn in yellow on the lab picture (up to 20 each) / ラボの絵で黄色にする所 |
| `dwell` | no | milliseconds Play stays on the scene, 500–60000 (default 6000) / 再生で留まる時間 (既定 6000) |
| `ext` | no | anything of your own (§4) / 自分用の欄 (§4) |

### Getting each scene's state / 各段の状態の採り方

From a running containerlab lab, write the steps of your story in a steps file (one step = one scene: a command run on
one node, or `"run": "none"` for the state as it is) and let `capture-frames.js` record a settled state after each step.
/ 動いている containerlab のラボから採ります。話の手順を steps のファイルに書き (1 手順 = 1 段: ノード 1 台で打つ
命令、または今のままの状態なら `"run": "none"`)、`capture-frames.js` が各手順の後の落ち着いた状態を記録します。

```json
{ "proto": "bgp",
  "steps": [ { "name": "the fault", "run": "none" },
             { "name": "the fix", "node": "r1", "run": "vtysh -c 'configure terminal' -c '...' -c 'end'", "wait": 5 } ] }
```

`node scripts/capture-frames.js lab.clab.yml steps.json out/ --walkthrough` writes `out/frame1.json`, `out/frame2.json`, ...
and a draft `out/walkthrough.json` (one scene per step, the step name as its title): edit the titles and captions, then
make the page. A full example is `demo/capture/q21-bgp-lp.steps.json`; every option is at the top of
`scripts/capture-frames.js`. A state you write by hand (`illustrative`) or save from a collector works the same.
/ `out/frame1.json`・`out/frame2.json`… と下書きの `out/walkthrough.json` (手順ごとに 1 段・題は手順の名前) を書きます。
題と説明を直して頁を作ります。例は `demo/capture/q21-bgp-lp.steps.json`、option は全部 `scripts/capture-frames.js`
の頭に。手で書いた状態 (`illustrative`) や collector が書いた物も同じに使えます。

### What the page says and what you say / 頁が言うこと・作った人が言うこと

- **What changed** (from the 2nd scene) is worked out by the page from the two states (§6): the facts, the same for any
  author. / **変わった所** (2 段目から) は頁が 2 つの状態から出します (§6): 誰が作っても同じ事実。
- **`caption`** is your words: what to look at and why it matters. / **`caption`** は作った人の言葉: どこを見るか・
  なぜ大事か。
- **`show`** points at it: `node` and `prefix` open that router and route, `highlight` draws the nodes and links in
  yellow. / **`show`** は指さし: `node` と `prefix` でそのルータと宛先を開き、`highlight` でノードと線を黄色に。

## 3. Where the state came from / 出所の札

| `source` | page (en / ja) | meaning / 意味 |
|---|---|---|
| `observed` | observed / 実測 | read from a running lab (capture-frames: the state settled) / 動いているラボから読んだ (落ち着いた状態) |
| `observed-unsettled` | observed, not settled / 実測 (落ち着く前) | read from a lab, but it was still changing / 読んだが、まだ変わっている途中 |
| `answer-example` | answer example / 解答例 | the state of one way to solve it (written or recorded) / 解き方の 1 つの状態 |
| `illustrative` | illustrative / 説明用 | written by hand to explain / 説明のために手で書いた |
| `unknown` | source unknown / 出所不明 | not said / 言っていない |

**The label is what the author says. It is not checked** (the page says so). A state written by hand still has to
pass the states schema. / **札は作った人の申告で、確かめた物ではありません** (頁にもそう出ます)。手で書いた状態も
状態の schema を通る必要があります。

## 4. Your own fields: `ext` / 自分用の欄

Any key the format does not know is refused, so a typo is found. The one exception is `ext` (on the Walkthrough and on each
scene): put your own fields under it, e.g. `"ext": {"myapp": {...}}`. `xray-walkthrough.js` accepts it and does **not** put it
into the page; a tool that reads the same Walkthrough file can use it to draw more. / 形が知らない欄はエラー (書き間違いが
見つかる)。例外は `ext` (Walkthrough と各段) だけで、自分用の欄はその下に置きます。`xray-walkthrough.js` は受け取り、頁には
**入れません**。同じファイルを読む別の道具が細かく描くのに使えます。

## 5. Rules the checker follows / 確かめの決まり

- Unknown keys are errors (except under `ext`); ids are not repeated; every node in `show` and in a state is in the
  topology; a highlighted link is a link of the topology. / 知らない欄・重なる id・トポロジに無い名前・無い線はエラー。
- Every problem is listed at once, and nothing is written for a Walkthrough that is not valid. / 問題は全部まとめて出し、
  正しくない Walkthrough からは何も書きません。
- The Walkthrough file is at most 16 MiB. / Walkthrough のファイルは 16 MiB まで。

## 6. The page / 頁

- Every text from the Walkthrough is set as text, never as HTML; the Walkthrough data cannot end its `<script>` (`<` is written
  `\u003c`). / Walkthrough の文は全部文字として出し、HTML にしません。データの `<` は `\u003c` で書きます。
- No script, style, font or image is loaded from anywhere; nothing is sent. / 外から何も読まず、何も送りません。
- Play starts stopped, moves on after each scene's `dwell`, stops at the last scene, and stops when the tab is hidden.
  Keys: ← / → (Back / Next), Space (Play / stop). / 再生は止まった状態で始まり、`dwell` ごとに進み、最後の段・
  タブが隠れた時に止まります。キー: ← / → (前へ / 次へ)、Space (再生 / 止める)。
- The router picture is the same engine as the containerlab graph page (`xray-graph.html`): a scene's state is what
  that page shows for the same state. / ルータの絵は containerlab の graph の頁と同じ engine で、同じ状態なら同じに
  描きます。
- Under each scene after the first, the page shows what changed from the scene before: worked out from the two states
  by `xray-diff.js` (the same changes as `state_diff`, heaviest first, three lines at most and how many more), each line
  with its router, and headed as worked out by network-xray (not written by the author). / 2 段目からは、前の段からの差を
  出します: 2 つの状態から `xray-diff.js` が出した物 (`state_diff` と同じ・重い順に 3 行まで・残りの数)、各行にルータの
  名前。作った人が書いた物でないと見出しで分かるようにします。
  After those, a BGP path that stayed but whose attributes changed (LocPref, Weight, MED, AS path, Origin; e.g. LocPref
  set on the path that is not chosen) gets a line per attribute, per router, prefix and next hop; `(none)` = the router
  did not give the value. When nothing changed, one line says so. / その後に、残っている BGP の経路で属性 (LocPref・
  Weight・MED・AS path・Origin) が変わった物 (例: 選ばれていない経路に LocPref を付けた) をルータ・prefix・次の段ごとに
  1 行ずつ。`(無し)` = ルータが値を出していない。何も変わっていなければ、そう言う 1 行。
- The lab picture puts the most connected router on top and the others in a row only when the others have no links
  between them; otherwise the routers go round a circle (a link is never drawn behind a router). The kind `linux` is not
  shown under a router's name. / ラボの絵は、一番つながったルータを上・ほかを横一列にするのは、ほか同士に線が無い時
  だけ。線があれば円に並べます (線がルータの後ろを通らない)。kind の `linux` は名前の下に出しません。
