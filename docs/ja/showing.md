# どの見せ方でも、絵の意味は同じ

*[English](../showing.md) | 日本語*

network-xray は同じ状態をいくつかの形で見せます: DeepDive (ページの上でルータ 1 台の中)・単ノードパネル (`xray-node-panel.js` の 2D の絵と表)・
`scripts/xray-render.js` が作る静的なページ・CLI と MCP のツールの文字の答え。skin は見た目 (色・暗い地か明るい地か・ルータを円柱か箱で描くか)
を変えますが、言っていることは変えません。どの見せ方も次の決まりを守ります。

| 意味 | 絵では | 文字の答えでは |
|---|---|---|
| ルータが選んだ経路 | `*>` の行を勝ちの色で。矢印がルータからその経路の出口 IF へ出る | `selected` (why_path)・`best: true` |
| 選んだ段 | その列を枠で囲む・`best path by <段> (<値> > <値>)`・その前の段は同じ (`=`)、決めた段に ✅ | `deciding_step`・`steps[]` (`tie` / `win`)・1 行の `summary` |
| ルータがわけを言った | `best path by <わけ> (FRR)` / `(reported by FRR)`。IOS-XE は `derived` (collector が割り出した) | `reason_source`: `device` / `derived` / `comparison` |
| データにわけが無い | 「表に出ない段」とその先の段を書く・どの段かは言い切らない | `deciding_step: null` と `note` |
| 隣接・セッションが上がっている | 線は線の色の実線、リンクの線 (図の部品) はその横に別の線で・状態の描き方は DeepDive と同じ: OSPF Full 緑の実線・ExStart / Exchange / Loading 緑の点線・2-Way オレンジの実線・Init オレンジの点線 / BGP Established 紫の実線・確立前 紫の点線 (薄く) | 状態の語 (`Full`・`Established`) |
| 上がっていない | 線の横にリンクの線無し。shutdown の IF は赤の点線。**What's wrong** にルータ自身の状態の語で | ルータが出したままの状態の語 (`Active`・`Idle (Admin)`・`ExStart` …) |
| 何かがおかしい | **What's wrong** に先に並べる・両端で揃うべき値は両方を | `wrong[]` (lab_state)・`mismatch` (ospf_interfaces) |
| 集めたデータに無い | `?` — down やおかしいとは見せない | `null` と note |
| 直す案の各行が何のためか | **Proposed fix** の欄: 各行に `fixes` / `for a requirement` / `no link found` / `?` とわけ。触る線に `· fix` / `· for a requirement` | `explain_plan`: 行ごとの `tag` と `because` |
| 控えた状態から変わった | **覚えた時との差** (ページ)・**What changed on \<router\>** (render の `--before`) | `changes[]` (diff / state_diff) |

DeepDive のページでは、**What's wrong** (問題のある所)・控えた状態からの変化・読み (「Hello 送信中・相手なし」等) は **💡 ヒント** のパネルに出ます:
見出しをつまんで動かす・たたむ・消す。消しても Close の隣の **💡 ヒント** の釦でまた出せます。Routing Engine の欄は機器の状態
(1 行に名前と値) だけ。ON / OFF と動かした位置はページを開いている間だけ覚えます (どこにも保存しません)。幅の狭い画面ではパネルは画面の下に出ます。

決まりの元:

1. **勝ちはルータが決めたもの。** network-xray は経路を選びません。ルータが best とした物に印を付け、データの属性からわけを説明します。
2. **推定しない。** 決めた段がデータに無い時は、どの見せ方も段を言い切らずにそう書きます。
3. **色だけに頼らない。** 色の印にはどれも語か印 (`*>`・✅・`=`・点線・状態の語) が付く = 明るい地・印刷・色の見え方が違う人にも同じ答え。
4. **どこでも同じ語。** 段の名 (Weight・LocPrf・AS-Path・Origin・MED・eBGP > iBGP) とルータの状態の語は絵と文字で同じ。ルータ自身の語は出したままに。
