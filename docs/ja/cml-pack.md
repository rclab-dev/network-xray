# cml-pack: 自分の CML のラボを X-Ray と答え合わせ付きで配布する

Cisco CML で障害を仕込んだラボと、直した版のラボがあれば、`cml-pack` がその 2 つのラボのファイルから配布できるフォルダを 1 つ作ります。
受け取った人は自分の CML に取り込み、コンソールで解きます。network-xray を使う人には X-Ray の画面が出て、直せば **✓ Solved** が付きます。
あなたのラボは変えません。どこにも送りません (全部あなたの PC と あなたの CML の間で動きます)。

[English](../cml-pack.md)

**はじめに: 下のコマンドの読み方。** `<...>` は自分の値に置き換える目印です。`< >` ごと消して書き、前後の `'` は残します。
`CML_HOST` は IP アドレスだけ (`192.0.2.10` の形・`https://` や `/` は付けない) です。

```bash
export CML_HOST=<CML の IP アドレス>          # 例 192.0.2.10
export CML_USER=<CML のユーザ名>              # 例 admin
export CML_PASSWORD='<そのパスワード>'        # ' で囲む・ツールのコマンドラインには書かない
```

```powershell
$env:CML_HOST='<CML の IP アドレス>'
$env:CML_USER='<CML のユーザ名>'
$env:CML_PASSWORD='<そのパスワード>'
```

または `node cml-xray.js --setup` を 1 回: IP アドレスとユーザを聞き、CML の証明書を残し、鍵を作ります。あとで聞かれるのはパスワードだけです (残しません)。
`snapshot` は先に `node cml-xray.js --check` を打ち、直す所を言います。

Node.js 18 以上と network-xray (`git clone https://github.com/rclab-dev/network-xray.git`) が要ります。コマンドは network-xray のフォルダで打ちます。

## 4 つのステップ

```bash
node scripts/cml-pack.js mgmt     "<壊れた版>.yaml" "<直した版>.yaml" --out mylab   # 1. 管理用ネットワークを足す (ファイルだけ)
node scripts/cml-pack.js snapshot mylab --as broken --lab "<壊れた版のラボ名>"   # 2. 壊れた版の状態を 1 回取得する
node scripts/cml-pack.js snapshot mylab --as solved --lab "<直した版のラボ名>"   #    直した版も
node scripts/cml-pack.js check    mylab                                    # 3. 答え合わせの条件 (problem.json)
node scripts/cml-pack.js build    mylab --out mylab-handout                # 4. 配るフォルダ
```

`<壊れた版>.yaml` と `<直した版>.yaml` は、CML から書き出した自分の 2 つのラボのファイル名に置き換えます (例 `my-lab-broken.yaml`)。
ほかの名前 (`mylab`・`mylab-handout`) は cml-pack が作るフォルダなので、そのままで構いません。

**1. mgmt。** CML から 2 つのラボを書き出します (**Lab → Download Lab**)。壊れた版と直した版で 1 つずつです。
Download Lab が書くのは、各ルータを初めて起動した時の設定です。コンソールで壊した・直したルータは、先にそのルータで CML の
**Extract** をして、動いている設定をラボに取り込んでください (CML 2.11 で確かめました)。
同じラボ (ノードとリンクが同じ・違うのは設定だけ) にしてください。`mgmt` は network-xray がルータの状態を取得するための物を足します:
X-Ray 用の中継ノード `nx-jump` (ジャンプホスト・Alpine・あなたの鍵だけ・パスワードなし)・スイッチ `nx-mgmt`・`nx-lan` (LAN への External Connector)・
各ルータの管理用インターフェース (管理用の独立した経路表 = VRF `MGMT` の中 = 管理の経路はラボのルーティング表に混ざりません)。自動で選ぶ物:

- インターフェース: ラボが `Ethernet0/0` を使っていなければそれ、使っていれば使っていない最後のインターフェース (`--mgmt-port r1=Ethernet1/3` で選べます)
- ネットワーク: `172.31.255.0/24`。ラボが使っていれば下の `172.31.x.0/24` (`--mgmt-net`)
- network-xray がルータに入るログイン: `admin` / `admin` (`--ios-password`。コマンドの行と配布するラボのファイルに入るので、このラボだけのパスワードにし、ほかで使う物は使わない)。nx-jump は鍵でしか入れないので、このログインには nx-jump 越しでしか届きません。ラボの設定に自分の `username` / `line vty` があるルータは、それを残して管理用のインターフェースと SSH だけを足します (cml-xray はそのログインで入る = `NX_IOS_USER` / `NX_IOS_PASSWORD`・配布用のフォルダの README にも出ます)。`--login add` で network-xray の admin のログインを足す形に、`--login stop` で止める形にできます

止まる時 (理由を 1 行で出します): ルータが既に `MGMT` という VRF を使っている・2 つのファイルが同じラボでない・CML-Free の台数を超える
(CML 2.11 から ネットワーク機器 5 台。2.10 までは nx-jump 込みで 5 台 = `--cml 2.10`。有料の CML は `--max-nodes`)。
あなたが直した設定の行も、ルータごとに出します。

`--out` のフォルダには 5 つのファイルを書きます:

| ファイル | 何か |
|---|---|
| `broken.yaml`・`solved.yaml` | 管理用ネットワークを足した 2 つのラボ: これを CML に取り込みます |
| `broken-plain.yaml`・`solved-plain.yaml` | あなたの 2 つのファイルのそのままのコピー (`build` は `broken-plain.yaml` を `lab-plain.yaml` として配ります)。手を加えないでください |
| `cml-pack.json` | `mgmt` が選んだ物 (ポート・ネットワーク・題・あなたの直し)。`snapshot`・`check`・`build` が読みます |

**2. snapshot。** `mylab/broken.yaml` を CML に取り込んで Start し、1 つ目の `snapshot` を打ちます。全部のルータの状態を取得できて経路が 30 秒変わらなくなるまで
cml-xray を動かし、その状態を `mylab/states/broken.js` に残して自分で止まります。
(cml-xray を自分で動かした時は、CML でラボを Stop すれば cml-xray も止まります。Ctrl+C でも止まります。)そのラボを止め、`mylab/solved.yaml` を取り込んで Start し、2 つ目を打ちます。
15 分以内に全部のルータの状態を取得できない時は、`snapshot` はそう言って止まります (`--timeout <秒>`)。
`--setup` をした後は鍵と証明書は自動で見つけます。`--setup` を使わない時は、`NX_JUMP_KEY` に秘密鍵のファイル (横に `.pub`) を入れておけば、cml-xray が公開鍵を nx-jump に入れます。証明書 (`--save-cert` を 1 回 → `CML_CA_FILE`) は
README の「Cisco CML2」を見てください。

**3. check。** SolvedKit が 2 つの状態を比べ、壊れた版で外れて直した版で当たる条件を `mylab/problem.json` に書きます。あなたが設定を直したルータから始めます。
「どう覚えたか」より「どこへ流れるか (ルーティング表)」を先に選び、BGP の経路は next hop で名指しするので、別の正しい直し方
(local preference の代わりに prepend 等) でも ✓ になります。`problem.json` にタイトルと問題文 (`title_ja` / `problem_ja`・英語なら `_en`) を書き、
直したら `check` を打ち直します。条件そのものの直し方: [SolvedKit の判定を直す](solvedkit.md)。

**4. build。** 1 つのフォルダ:

| ファイル | 何のため |
|---|---|
| `lab.yaml` | 管理用ネットワーク入りの壊れた版 = network-xray で解く |
| `lab-plain.yaml` | あなたが作ったままの壊れた版 (ラボ名は `<ラボ名>-plain`) = CML だけで解く・LAN への接続なし |
| `problem.json` | 問題文と答え合わせの条件 (network-xray がバナーと ✓ Solved を出す) |
| `README.md` | 解き方 (2 通り) |
| `README.ja.md` | 同じ物の日本語版。`problem.json` に英語と日本語の両方の文がある時 (日本語だけの時は `README.md` が日本語) |
| `solved/lab.yaml` | `--with-solved` の時だけ = 答え |

本物の SSH 公開鍵がラボのファイルに入っている (鍵は受け取る人が自分のを入れる)・タイトルか問題文が空・条件が 2 つのラボを見分けない、のどれかなら `build` は止まります。

`build` はこれらのファイルを動かすたびに書き直すので、手で足した所は消えます。README に足したい事は `problem.json` の問題文に書くか、最後の `build` の後に README を直します。

## 配る前の確かめ

1. `check` が `Check: ok` と出て、`note:` の行 (出た時) が「問題文が名指すルータと条件のルータが違う」と言っていない。
2. `problem.json` にタイトルと問題文がある (`title_ja` / `problem_ja`・英語の README も要るなら `_en` も)。問題文に直したかの確かめ方が書いてある。
3. 配るフォルダの `lab-plain.yaml` を一度 CML に取り込み、コンソールで解いてみる = network-xray なしでも解ける。
4. `lab.yaml` を取り込み (ラボ名は snapshot を取った壊れた版と同じ = その版が CML に残っていれば先に Stop → Wipe → Delete で消す・残っていると `--check` が [C5](cml-faq.md#c5) で止まる)、`node cml-xray.js --check --lab "<そのラボ名>"` → `--lab` で動かし、ラボを直す = ページに ✓ Solved が出る。
5. フォルダにパスワード・秘密鍵・自分のネットワークの IP アドレスが入っていない (SSH の鍵は `build` が止める・README とメモは自分の目でも)。
6. 答えを配るつもりでなければ、フォルダに `solved/` が無い (`--with-solved` を付けた時だけできる)。

## 空のラボから始める

`templates/cml/empty-mgmt.yaml` は管理用ネットワークとルータ 1 台 (`r1`) のラボです。ルータを足し、それぞれの `Ethernet0/0` を `nx-mgmt` の空いたポートにつなぎ、
r1 の管理の行を次の番号でコピーします。これらのノード無しでラボを作り、`mgmt` に足させても同じです。ラボのタイトルは `my-lab` です。取り込んだ後は
`--lab "my-lab"` (変えた時はそのタイトル) を使います。`nx-mgmt` のポートは 6 つ (`port0` は nx-jump・ルータ用は 5 つ) です。それより多い時は CML でポートを足します。

うまく動かない時: [CML 版の FAQ](cml-faq.md) (`--check` の番号 [C1]〜[C9] から答えに飛べます)。

## しないこと

- CML や IOS のイメージは入れません (ラボのファイルはノードの種類の名前だけ)。受け取る人は自分の CML が要ります (CML-Free で動きます)。
- CML の中のあなたのラボは変えません。`mgmt` と `build` はファイルだけ、`snapshot` は読み取り専用 (show のコマンドと API の GET) で、変えるのは cml-xray と同じく nx-jump だけです (鍵の 1 行、DHCP の応答が無い時の `NX_STATIC` の 1 行、3 分どのルータの状態も取得できない時の nx-jump の再起動)。
- network-xray が状態を取得するのは IOS のノード (`iol-xe`・`ioll2-xe`・`iosv`・`iosvl2`・`csr1000v`・`cat8000v`) です。ほかは描くだけで状態は取得しません。

Cisco とは関係がなく、Cisco の承認も受けていません。Cisco・CML・IOS は Cisco Systems, Inc. の商標です。
