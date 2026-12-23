[English](../cml-faq.md)

# CML で cml-xray を使う時の FAQ (よくある質問)

Cisco Modeling Labs (CML) のラボで X-Ray (`cml-xray.js`) を使う時の よくある質問です。network-xray v1.9.4 の動きです。エラーメッセージは見出しにそのまま書いてあるので、出たメッセージで探してください (Ctrl+F)。`--check` の番号 ([C1]〜[C9]) から引く時は 目次の下の表を。

自分の CML のラボを配る作り方は [cml-pack](cml-pack.md) を、README の [Cisco CML2](../../README.md#cisco-cml2-cml-free-でも) の節も見てください。

Cisco とは関係がありません (Cisco が認めた物でもありません)。CML と IOS は Cisco の商標です。

- **A. 始める前に知りたい事**
  - [1. 安全: X-Ray は何を取得する? どこかに送る?](#q1)
  - [2. どの CML で動く? CML-Free で足りる? PC の要件と費用は?](#q2)
  - [3. 会社のネットワーク (プロキシ・会社の CML) で使える?](#q3)
  - [4. 研修や授業で使える?](#q4)
  - [5. 自分のラボでも使える?](#q5)
  - [6. 要る物は?](#q6)
- **B. 準備 (1 回だけ)**
  - [7. Node.js と git のインストールと確認 (`node` / `git` が見つからないと出る)](#q7)
  - [8. git が使えない・会社の PC で GitHub に届かない](#q8)
  - [9. X-Ray のフォルダはどこ? バージョンの確かめ方は?](#q9)
  - [10. [C9] 鍵 (`nx_jump`) の作り方と、失敗した時](#q10)
  - [11. Windows (PowerShell) と Mac / Linux での書き方の違いは?](#q11)
  - [12. コマンドに出てくる `<…>` はどう打つ?](#q12)
  - [13. 新しいバージョンが出たらどう更新する?](#q13)
- **C. 取り込む・起動する**
  - [14. [C7] `5 of 5 … node licenses are in use` / `other labs are running` と出る](#q14)
  - [15. [C5] `CML labs are titled "…"` (同じ名前のラボが 2 つ) と出る](#q15)
  - [16. [C4] `no CML lab titled "…"` と出る](#q16)
  - [17. [C6] `the lab is not started` と出る](#q17)
  - [18. [C8] `the lab has no nx-jump (no management network)` と出る](#q18)
  - [19. `nx-jump` / `nx-mgmt` / `nx-lan` は何? `Ethernet0/0` を触ってしまった](#q19)
  - [20. Start してからどれくらいで使える? `still booting (no SSH yet) - waiting` と出る](#q20)
  - [21. ノードが BOOTED にならない](#q21)
- **D. X-Ray をつなぐ (cml-xray)**
  - [22. [C1] `CML_HOST` には何を書く?](#q22)
  - [23. [C3] `CML_USER` / `CML_PASSWORD` は何?](#q23)
  - [24. ターミナル (PowerShell) を開き直したら、何をもう一度する?](#q24)
  - [25. 最初の証明書の保存はどこで? 何が保存される?](#q25)
  - [26. [C2] 証明書のエラーが出る / 発行者 (by) にセキュリティソフト (Norton 等) の名が出る](#q26)
  - [27. `--problem` に渡すファイルは? 場所に空白がある時は?](#q27)
  - [28. 初回に「putting your public key」と出て nx-jump が作り直される](#q28)
  - [29. `the jump host has no address yet` と出る](#q29)
  - [30. [C9] `the jump host did not take your key` と出る](#q30)
  - [31. `SSH did not log in …` / `the router does not answer over SSH` と出る](#q31)
  - [32. `another cml-xray (or another program) uses port 8710` と出る](#q32)
  - [33. ブラウザの画面 (`http://127.0.0.1:8710/`) が開かない](#q33)
  - [34. ルータが灰色のまま / 灰色になった](#q34)
  - [35. ラボを長く置いたら、X-Ray が応答しなくなった / ルータが全部灰色になった](#q35)
  - [36. ルータの上に「読まない」と出る (未対応の設定がある)](#q36)
- **E. 解く・見る**
  - [37. CML でルータのコンソールを開くには?](#q37)
  - [38. コンソールで直した物は X-Ray に出る? X-Ray が勝手にコマンドを打つことは?](#q38)
  - [39. 直したのに「✓ Solved」にならない](#q39)
  - [40. 画面のボタンや表示の意味は? (DeepDive: 簡易 / 標準・💡 ヒント・日本語 / 英語)](#q40)
- **F. 終わる・片付け**
  - [41. 止める順は?](#q41)
  - [42. Stop / Wipe / Delete は何が違う? 直した設定を残したい時は?](#q42)
  - [43. 終わった後、PC や CML に何が残る?](#q43)
- **G. 自分のラボを配る (cml-pack) で止まった時**
  - [44. cml-pack の手順の順番は? `build` がどこで止まったか分からない](#q44)
  - [45. `write title_en / title_ja and problem_en / problem_ja first` と出る](#q45)
  - [46. `the check in problem.json does not tell the broken lab from the solved one` と出る](#q46)
  - [47. `note: the problem text names r1 but the check looks at r3 - if the problem is about r1, see its candidates with …` と出る](#q47)
  - [48. problem.json を手で直したら `build` が止まった (`Unexpected token` 等)](#q48)
  - [49. `has a real SSH key in it` / `nx-jump has no <your public key> line` と出る](#q49)
  - [50. `mgmt` が `the two files have different nodes` / `different links` で止まる](#q50)
- **H. その他**
  - [51. 困った時・間違いを見つけた時はどこに聞く?](#q51)

### `--check` の番号

| 番号 | 何を確かめる | 見る所 |
|---|---|---|
| [C1](#c1) | CML に届くか (`CML_HOST`) | [22](#q22) |
| [C2](#c2) | CML の証明書 | [26](#q26) |
| [C3](#c3) | CML のユーザとパスワード | [23](#q23) |
| [C4](#c4) | その名前のラボがあるか | [16](#q16) |
| [C5](#c5) | 同じ名前のラボが 2 つ無いか | [15](#q15) |
| [C6](#c6) | ラボが Start されているか | [17](#q17) |
| [C7](#c7) | ノードが動いているか (台数の枠) | [14](#q14) |
| [C8](#c8) | nx-jump と管理用ネットワークがあるか | [18](#q18) |
| [C9](#c9) | 鍵 (`NX_JUMP_KEY` / `~/.ssh/nx_jump`) | [10](#q10) · [30](#q30) |

## A. 始める前に知りたい事

### <a id="q1"></a>1. 安全: X-Ray は何を取得する? どこかに送る?

- ルータには `show` コマンドを送って状態を取得するだけです。設定は変えません。CML の API も取得するだけ (GET) です。
- 読んだ物は、自分の PC の画面 (`http://127.0.0.1:8710/`) に出すだけです。外のサービスには送りません。
- パスワードは保存しません。`--setup` が保存するのは CML の IP アドレス・ユーザ・証明書のファイル・鍵のファイルの場所だけです (`~/.network-xray/cml.json`)。
- ラボで変えるのは X-Ray 用の中継ノード `nx-jump` (ジャンプホスト) の設定だけです: `<your public key>` をあなたの公開鍵に置き換えます。また v1.9.4 から、nx-jump が IP アドレスを取れない時 (そのネットワークに DHCP が無い時) は、`NX_STATIC=""` の行に空いている固定の IP アドレスを書きます (→ [29](#q29))。どちらの時も nx-jump だけを作り直します (Stop → Wipe → Start)。もう 1 つ、v1.9.3 以降の cml-xray は、一度取得できた後に 3 分間どのルータの状態も取得できず、nx-jump の 22 番ポートも応答しない時、nx-jump だけを自動で再起動します (1 時間に 1 回まで・`--console` / `--jump` の時はしません・→ [35](#q35))。ルータは変えません。
- `nx-jump` は、PC からルータの管理用インターフェース (`Ethernet0/0`) に届くための小さな Linux ノードです。パスワードでは入れず、あなたの鍵だけで接続できます。要らなければ nx-jump の無いラボ (cml-pack が作る `lab-plain.yaml` 等) を使ってください。

### <a id="q2"></a>2. どの CML で動く? CML-Free で足りる? PC の要件と費用は?

CML 2.11 と CML-Free で確かめています。CML-Free 2.11 は ネットワーク機器 5 台 + 補助 (Linux 等) 5 台 を別に数えます (管理なしのスイッチと外への接続は数えない)。X-Ray が足すのは nx-jump 1 台 (補助の Linux として数える) だけです (管理用スイッチと外部接続は数えません)。CML 2.10 以前の Free は全部で 5 台なので、ルータ 4 台までのラボに nx-jump を足せます。
PC の要件は CML (CML-Free) の要件のとおりです。X-Ray の側は Node.js が動けば足ります。費用はかかりません。

### <a id="q3"></a>3. 会社のネットワーク (プロキシ・会社の CML) で使える?

社内ネットワークでは確かめていません。見分け方だけ書きます。

- PC のブラウザで CML の画面が開けば、PC から CML に接続できています (`--check` の [C1])。
- X-Ray はそのほかに、`nx-jump` がネットワークから IP アドレス (DHCP) を取得し、PC からその IP アドレスに SSH で届く必要があります。社内ネットワークではこれが出来ないことがあります。`node cml-xray.js --check --lab "<ラボ名>"` の [C8] (nx-jump があるか) と、その後の起動時のメッセージで分かります。
- 出来ない時の相談先は、その CML とネットワークの管理者です。X-Ray なしなら CML の画面だけで使えます。

### <a id="q4"></a>4. 研修や授業で使える?

CML-Free で 1 人ずつ、自分の CML で使う形を前提にしています。共有の CML や大人数での使い方は前提にしていません (確かめていません)。network-xray は MIT ライセンスで、研修や授業でも費用はかかりません。

### <a id="q5"></a>5. 自分のラボでも使える?

使えます。network-xray の README の「Cisco CML2」の節に、自分のラボに管理用ネットワークと nx-jump を足す方法があります (`node scripts/cml-pack.js mgmt`)。自分の問題を作って配るには cml-pack の手引き (docs/cml-pack.md・日本語は docs/ja/cml-pack.md) を。
自分のラボが `Ethernet0/0` を使っていても大丈夫です: `cml-pack mgmt` は使われていない最後のインターフェースを管理用インターフェースにします (IOL = CML 付属の Cisco IOS のイメージ で空きが無ければインターフェースを 1 つ足す)。使うインターフェースを決めたい時は `--mgmt-port r1=Ethernet1/3,…`。
ルータに自前のログイン (`username` / `line vty`) があれば、cml-pack mgmt は既定でそれを残し、管理用インターフェースと SSH だけを足します (その時は cml-xray の `NX_IOS_USER` / `NX_IOS_PASSWORD` をそのログインに)。`--login add` で network-xray の admin のログインを足し、`--login stop` で止めます。自前のログインが無いラボには admin のログインを足します。

### <a id="q6"></a>6. 要る物は?

X-Ray あり = Node.js (18 以上が目安)・git (無ければ ZIP でも → [8](#q8))・OpenSSH (Windows 10 / 11 には入っている)。`npm install` は要りません (外部のパッケージを使わない)。
X-Ray なし = CML だけ。

## B. 準備 (1 回だけ)

### <a id="q7"></a>7. Node.js と git のインストールと確認 (`node` / `git` が見つからないと出る)

Node.js は nodejs.org の LTS を、git は git-scm.com から入れます。入れた後、新しいターミナル (PowerShell) で `node -v` と `git --version` がバージョンを表示すれば OK です。インストール前に開いていたターミナルでは見つからないことがあるので、ターミナルを開き直してください。

### <a id="q8"></a>8. git が使えない・会社の PC で GitHub に届かない

GitHub の network-xray の Releases から、版 (例 v1.9.4) の「Source code (zip)」を落として展開しても同じです。中に `cml-xray.js` があれば OK です。その PC から GitHub に届かない時は、届く PC で ZIP を落として持ち込んでください。

### <a id="q9"></a>9. X-Ray のフォルダはどこ? バージョンの確かめ方は?

`git clone` した時にいた場所の下の、名前を付けたフォルダです (例 `network-xray`)。そのフォルダで `git describe --tags` がバージョンを表示します。`warning: refs/tags/… is not a commit!` の 1 行が出ても害はありません (中身は正しい版です)。

### <a id="q10"></a><a id="c9"></a>10. [C9] 鍵 (`nx_jump`) の作り方と、失敗した時

`node cml-xray.js --setup` が作ります (`~/.ssh/nx_jump` と `nx_jump.pub`・アクセス権を自分だけに絞る・絞れない時は警告を出します)。もうあれば、そのまま使います。

- `ssh-keygen did not make the key (is OpenSSH installed?)` = OpenSSH のクライアントが入っていない (Windows の「オプション機能」で入れる)。
- `!! could not make … readable by you only` = 出ている icacls コマンドを PowerShell でそのまま打つ (Mac / Linux は `chmod 600 ~/.ssh/nx_jump`)。
- 鍵は nx-jump に入るためだけに使います。何度も作り直す必要はありません。

### <a id="q11"></a>11. Windows (PowerShell) と Mac / Linux での書き方の違いは?

`--setup` を使えば、環境変数を設定する場面はほとんど無くなります。設定する時は:

| | bash / zsh (Mac・Linux・WSL) | PowerShell (Windows) |
|---|---|---|
| 変数を設定する | `export CML_HOST=192.0.2.10` | `$env:CML_HOST='192.0.2.10'` |
| ホームフォルダ | `~/.ssh/nx_jump` | `$HOME\.ssh\nx_jump` |
| コマンドを次の行に続ける | 行の終わりに `\` | 行の終わりに `` ` `` |

### <a id="q12"></a>12. コマンドに出てくる `<…>` はどう打つ?

自分の値に置き換える目印です。`<` `>` ごと消し、前後の引用符 (`"` か `'`) は残します。例: `--lab "<ラボ名>"` → `--lab "my-lab"`。

### <a id="q13"></a>13. 新しいバージョンが出たらどう更新する?

新しいバージョンを別のフォルダに clone (または ZIP) して、そちらを使います。`--setup` で覚えた物 (`~/.network-xray/cml.json`) はそのまま使えます。

## C. 取り込む・起動する

### <a id="q14"></a><a id="c7"></a>14. [C7] `5 of 5 … node licenses are in use` / `other labs are running` と出る

他のラボが動いています。CML で停止してください (CML-Free は全部のラボの台数を数えます・2.11 は機器と補助を別に数える)。`--check` では [C7] に出ます。

### <a id="q15"></a><a id="c5"></a>15. [C5] `CML labs are titled "…"` (同じ名前のラボが 2 つ) と出る

前に取り込んだ同じ名前のラボが残っています。CML で古い方を Stop → Wipe → Delete するか (Wipe = 取り込んだ時の状態に戻す・→ [42](#q42))、ターミナルで聞かれる番号 (`Which one? (1-2, Enter = 1)`) で選ぶか、出ている id で `--lab-id <id>`。`--check` では [C5]。

### <a id="q16"></a><a id="c4"></a>16. [C4] `no CML lab titled "…"` と出る

そのラボ名のラボが CML にありません。CML にラボを取り込んだか、ラボ名が合っているかを見てください (CML でラボを開いた時の一番上の名前。`--lab "<ラボ名>"` と同じ字で)。文の後ろに CML にあるラボ名の一覧が出ます (CML にラボが 1 つも無い時は `(no labs)`)。

### <a id="q17"></a><a id="c6"></a>17. [C6] `the lab is not started` と出る

ラボがまだ Start されていません。CML で Start して、1〜3 分待ってからもう一度 (→ [20](#q20))。

### <a id="q18"></a><a id="c8"></a>18. [C8] `the lab has no nx-jump (no management network)` と出る

取り込んだラボに X-Ray 用の `nx-jump` と管理用ネットワークがありません。cml-pack で作ったフォルダなら `lab.yaml` を取り込みます (`lab-plain.yaml` は X-Ray なしで解く人向けです)。自分のラボなら `node scripts/cml-pack.js mgmt` で足せます (→ [5](#q5))。

### <a id="q19"></a>19. `nx-jump` / `nx-mgmt` / `nx-lan` は何? `Ethernet0/0` を触ってしまった

`lab.yaml` にある X-Ray 用の構成要素です (nx-jump・管理用スイッチ・ローカルネットワークへの外部接続 = External Connector)。各ルータの `Ethernet0/0` は管理用インターフェースで、**問題用のインターフェースは `Ethernet0/1` から**です。`Ethernet0/0` を変えると X-Ray がそのルータの状態を取得できなくなります。戻すには、そのルータの `Ethernet0/0` を元の設定 (取り込んだ時の設定) に戻すか、ラボを Wipe して取り込み直してください。

### <a id="q20"></a>20. Start してからどれくらいで使える? `still booting (no SSH yet) - waiting` と出る

全部 BOOTED まで約 1 分、IOS がルータの SSH の鍵を作るまで更に 1〜3 分です。そのメッセージは「起動の途中・応答したら取得する」の意味で、待つだけです (ルータごとに 1 回だけ出ます)。

### <a id="q21"></a>21. ノードが BOOTED にならない

CML の画面でそのノードの状態とコンソールを見てください。台数の枠 (→ [14](#q14))・CML のメモリ不足・イメージが CML に無い (cml-pack の見本は CML 付属の IOL を使う) が多い原因です。ラボを Stop → Wipe → Start で直ることもあります。

## D. X-Ray をつなぐ (cml-xray)

### <a id="q22"></a><a id="c1"></a>22. [C1] `CML_HOST` には何を書く?

CML の IP アドレスだけです (例 `192.0.2.10`)。`https://` や最後の `/` は付けません。`--setup` なら聞かれた時に打ちます。違うと `--check` の [C1] `cannot reach CML` になります。

### <a id="q23"></a><a id="c3"></a>23. [C3] `CML_USER` / `CML_PASSWORD` は何?

CML の画面にログインする時のユーザとパスワードです (例 `admin` と、CML をインストールした時に設定したパスワード)。パスワードは保存されません。`CML_PASSWORD` を入れていなければ、起動時にターミナルで聞かれます。違うと [C3] `CML did not accept the user or the password`。

### <a id="q24"></a>24. ターミナル (PowerShell) を開き直したら、何をもう一度する?

`--setup` を使っていれば、X-Ray のフォルダに移って `node cml-xray.js --lab "<ラボ名>"` だけです (パスワードは聞かれます・`CML_PASSWORD` を入れていれば聞かれません)。環境変数で入れていた時は、ターミナルを閉じると消えるので設定し直してください。

### <a id="q25"></a>25. 最初の証明書の保存はどこで? 何が保存される?

`--setup` が聞きながら保存します (`~/.network-xray/cml-<IP アドレス>.pem`)。手で行う時は X-Ray のフォルダで `node cml-xray.js --save-cert cml.pem` → `CML_CA_FILE=cml.pem`。保存するのは CML が見せる証明書だけで、何も送信しません。

### <a id="q26"></a><a id="c2"></a>26. [C2] 証明書のエラーが出る / 発行者 (by) にセキュリティソフト (Norton 等) の名が出る

自分の PC のセキュリティソフトが HTTPS を中継している時、発行者にその名が出ます。自分の PC の物なら、その証明書を保存してそのまま使えます (`--setup` で「Keep this certificate?」に y)。CML の証明書が変わった時は [C2] `the CML certificate is not the one you saved` → `--setup` (か `--save-cert`) をもう一度。`--insecure` (証明書を確かめない) はローカルネットワークの中での最後の手段です。

### <a id="q27"></a>27. `--problem` に渡すファイルは? 場所に空白がある時は?

問題のフォルダ (cml-pack が作る) の `problem.json` です。フルパスを書き、空白があれば `"` で囲みます (例 `--problem "C:\labs\my labs\q5\problem.json"`)。問題のフォルダの中で起動すれば省けます。

### <a id="q28"></a>28. 初回に「putting your public key」と出て nx-jump が作り直される

正常です。nx-jump の設定の `<your public key>` をあなたの公開鍵に置き換え、nx-jump だけを作り直します (Wipe → Start) (約 30 秒・ルータは動いたまま)。2 回目からは出ません。

### <a id="q29"></a>29. `the jump host has no address yet` または `the jump host nx-jump is up but has no IP address` と出る

`nx-jump` がまだ起動中か、ローカルネットワークから IP アドレス (DHCP) を取得できていません。30 秒待ってください。続く時は、CML で nx-jump のコンソールの最後に `NX-JUMP ip=…` の行があるか見てください (→ [3](#q3))。

**そのネットワークに DHCP が無い時** (CML をホストオンリーのネットワークで動かしている・DHCP サーバの無い LAN 等): nx-jump は `NX-JUMP ip=none` と出します。cml-xray は、CML 自身と同じネットワークから空いている固定の IP アドレスを付け (その /24 の .250 から .241 へ・1 つずつ先に `arping` で使われていないか確かめる・変えるのは nx-jump だけ)、nx-jump だけを再起動します (1 分ほど)。コンソールには `NX-JUMP ip=<アドレス> (static, no DHCP)` と出ます。これには nx-jump の設定に `NX_STATIC=""` の行が要ります (v1.9.4 以降のテンプレートで作ったラボ)。それができない時 (CML がプライベートの IPv4 のネットワークに無い・そのネットワークが /24 でない・古い nx-jump・アドレスが全部使われている):
- nx-jump の設定の `NX_STATIC=""` の行に、あなたの PC から届くネットワークの空いているアドレスを書く (例 `NX_STATIC="192.168.56.250/24"`)。その後 CML で nx-jump を Wipe して Start する。自分で書いた行は cml-xray は変えません。その行の無い古い nx-jump では、`udhcpc` の行の代わりに `ip link set dev eth0 up; ip address add 192.168.56.250/24 dev eth0` を書く。
- または `--jump <ユーザ@ホスト>` で、PC から届く別の中継ノードを指定する。

### <a id="q30"></a><a id="c9-jump"></a>30. [C9] `the jump host did not take your key` と出る

鍵が違うか、秘密鍵ファイルのアクセス権が広すぎます (自分以外も読める) (Windows では OpenSSH が使いません)。`--setup` をもう一度 (秘密鍵ファイルのアクセス権 (パーミッション) も自動で直します)。`--check` では [C9]。

`--setup` は既にある鍵を残し、cml-xray が nx-jump に鍵を入れるのは nx-jump の設定が `<your public key>` のままの時だけです。鍵を作り直した時は自分で入れます: CML で nx-jump を Stop して Wipe し、設定の `echo '...' > /home/nx/.ssh/authorized_keys` の行を `<your public key>` に戻す (cml-xray が新しい鍵を入れます) か、新しい公開鍵を貼ります。

### <a id="q31"></a>31. `SSH did not log in …` / `the router does not answer over SSH` と出る

起動の途中ならルータが SSH の鍵を作っている所なので待ちます (→ [20](#q20))。数分待っても続く時は、ルータのログインと `NX_IOS_USER` / `NX_IOS_PASSWORD` が合っているかを見てください。cml-pack が追加したログインなら admin / admin のままか。ラボが自前のログインを残している時 (cml-pack の既定) は、`NX_IOS_USER` / `NX_IOS_PASSWORD` をそのログインに (配るフォルダの README の cml-xray の行の前に書いてあります)。

### <a id="q32"></a>32. `another cml-xray (or another program) uses port 8710` と出る

前の cml-xray が動いたままか、他のツールが 8710 番ポートを使っています。前のターミナルで Ctrl+C するか、`--port 8711` で番号を変えます (その時は `http://127.0.0.1:8711/` を開く)。

### <a id="q33"></a>33. ブラウザの画面 (`http://127.0.0.1:8710/`) が開かない

X-Ray を動かしている PC のブラウザで開いてください (`127.0.0.1` はその PC 自身です)。ターミナルに cml-xray のメッセージが出続けているか (止まっていないか)、番号を変えていないか (→ [32](#q32)) を見てください。

### <a id="q34"></a>34. ルータが灰色のまま / 灰色になった

そのルータの状態を取得できていない表示です。起動の途中なら待ちます (→ [20](#q20))。CML でそのルータを Stop すると、最後に取得できた状態のまま灰色になり、Start で戻ります。ずっと灰色ならターミナルのメッセージ (→ [29](#q29)〜[31](#q31)) を見てください。

### <a id="q35"></a>35. ラボを長く置いたら、X-Ray が応答しなくなった / ルータが全部灰色になった

v1.9.3 以降で立てたラボは、cml-xray が `nx-jump` を追いかけ (IP アドレスが変わった時はログに `jump host nx-jump moved: 旧 -> 新` と出ます)、一度ルータの状態を取得できた後に 3 分間どのルータの状態も取得できず、`nx-jump` の 22 番ポートも応答しない時は、自動で `nx-jump` を再起動します (Stop → Start・1 時間に 1 回まで・`--console` / `--jump` の時はしません)。それより前に立てたラボも、v1.9.3 以降の cml-xray なら同じ条件で自動で再起動します (少し待つと取得し直します)。それでも戻らない時は、CML で `nx-jump` だけを Stop → Start してください (ルータは動いたまま)。cml-xray はそのままで、少しすると取得し直します。

### <a id="q36"></a>36. ルータの上に「読まない」と出る (未対応の設定がある)

そのルータの設定に、X-Ray が対応していない設定 (HSRP / VRRP / NAT / ポートの L2 = switchport・LACP・STP) がある印です。cml-pack のサンプルのラボには無いので、自分で足した時に出ます。図はそれを除いた形です。

## E. 解く・見る

### <a id="q37"></a>37. CML でルータのコンソールを開くには?

CML でラボを開き、ルータを選んで「Console」を開きます。ログインは要りません (cml-pack のサンプルのラボのコンソールにはパスワードを付けていません)。

### <a id="q38"></a>38. コンソールで直した物は X-Ray に出る? X-Ray が勝手にコマンドを打つことは?

出ます (約 10 秒ごとに取得し直します)。X-Ray はコンソールに何も打ちません。ルータへは別の SSH で `show` を送るだけです (起動の時、ルータのログに 1 回ログインの行が出ます)。

### <a id="q39"></a>39. 直したのに「✓ Solved」にならない

直した後、経路が落ち着いて X-Ray が状態を取得し直すまで少し (数十秒) 待ってください。問題によっては確かめ方が問題文に書いてあります (回線を止めて切り替わるのを見る等)。問題文の最後の「確認してください」を自分の `show` / `ping` で見るのが確かです。

### <a id="q40"></a>40. 画面のボタンや表示の意味は? (DeepDive: 簡易 / 標準・💡 ヒント・日本語 / 英語)

- **DeepDive: 簡易 / 標準** (Simple / Standard) = ルータの中の絵の見せ方の切り替え。開いた時は「標準」(箱・円柱・光の線の立体の絵)。「簡易」は立体の絵を消して平らにした見せ方で、出る値は同じです。見やすい方を選んでください。
- **💡 ヒント** (Hints・閉じるの隣) = 「何がおかしいか」・覚えた時からの変化・取得した値を出す小さなパネルの表示 / 非表示。パネルは動かせて、畳めます (ページを開いている間だけ覚えます)。
- **◎ 変更前の状態を覚える** = 押すと、そのときの各ルータの状態を覚えます。設定を変えると、覚えた時からの差がヒントのパネルに出ます。「今で覚え直す」で今の状態を基準にし直し、「解除」でやめます。ページを開いている間だけで、どこにも保存しません。
- 日本語 / 英語の切り替え = 画面の右上。
- 図のルータの位置は CML のラボの通りです。動かすのは CML の画面で (図も追って動きます)。

## F. 終わる・片付け

### <a id="q41"></a>41. 止める順は?

v1.9.3 から: CML でラボを Stop すれば cml-xray も止まります (`the lab was stopped in CML - stopping too`)。その後 Wipe → Delete。cml-xray だけ止めたい時は、そのターミナルで Ctrl+C。

> v1.9.2 まで: CML で Stop しても cml-xray は止まらないので、先に Ctrl+C → CML で Stop。

### <a id="q42"></a>42. Stop / Wipe / Delete は何が違う? 直した設定を残したい時は?

Stop = ノードを止める (状態は残る)。Wipe = ノードの中身を消して、取り込んだ時の状態に戻す (直した設定も消える)。Delete = ラボそのものを消す。直した設定を残したい時は、Stop の前にルータで `show running-config` を写しておくか、CML の画面で設定を取り出してください。

### <a id="q43"></a>43. 終わった後、PC や CML に何が残る?

PC: X-Ray のフォルダ・`~/.network-xray/` (`--setup` の IP アドレス・ユーザ・証明書)・鍵 (`~/.ssh/nx_jump`)・画面のための `cml-view` のフォルダ (cml-xray を起動したフォルダの下・`--out` で変えられます・`cml-pack snapshot` の物は `<フォルダ>/states/` の下)。一時ファイルは cml-xray が止まる時に消します。CML: Delete するまでラボが残ります。どれも消して構いません (もう一度使う時は `--setup` から)。

## G. 自分のラボを配る (cml-pack) で止まった時

### <a id="q44"></a>44. cml-pack の手順の順番は? `build` がどこで止まったか分からない

順番は `mgmt` → CML で壊れた版を取り込んで Start → `snapshot --as broken` → 直した版を Start → `snapshot --as solved` → `check` → problem.json に題と問題文を書く → `build` です。`build` が `no state for the broken lab` / `no problem.json - run "cml-pack.js check" first` / `no cml-pack.json - run "cml-pack.js mgmt" first` で止まったら、その文に出ている手順がまだです (詳しくは cml-pack の手引き)。

### <a id="q45"></a>45. `write title_en / title_ja and problem_en / problem_ja first` と出る

problem.json に、解く人が読む題 (`title_en` か `title_ja`) と問題文 (`problem_en` か `problem_ja`) がまだありません。`check` が作った problem.json に書き足して、`build` をもう一度実行してください。

### <a id="q46"></a>46. `the check in problem.json does not tell the broken lab from the solved one` と出る

problem.json の判定の条件 (`check`) が、壊れた版と直した版で同じ結果になります (例: 直した所と関係の無い値を見ている・壊れた版でも満たす)。作り直すなら、problem.json を消して `node scripts/cml-pack.js check <フォルダ>` を実行します (2 つの状態から新しく作ります。problem.json がある時の `check` は、それを確かめるだけです)。全部の候補を見るなら `node scripts/xray-query.js check suggest <フォルダ>/states/broken.js <フォルダ>/states/solved.js --focus <ルータ>` を実行し、使いたい条件を problem.json に写してから `check` をもう一度実行して確かめてください。候補には直したルータの物が先に出て、問題文の言い方とずれる事があります (問題文の名前と条件のルータが違う時は、`check` が note でこのコマンドを出します)。

### <a id="q47"></a>47. `note: the problem text names r1 but the check looks at r3 - if the problem is about r1, see its candidates with …` と出る

問題文 (題・文) が名指すルータ (例 r1) が、判定の条件のどれにも出てきません (条件は直したルータ r3 の状態を見ている)。止まりはしません (note だけ)。解く人は問題文を見て r1 を確かめるので、問題が r1 についてなら、note に出ている `node scripts/xray-query.js check suggest <フォルダ>/states/broken.js <フォルダ>/states/solved.js --focus r1` で r1 の候補を見て、使う条件を problem.json に写し、`check` をもう一度実行して確かめてください。r3 の状態で判定するのが狙いなら、そのままで良いです (問題文に r3 も書くと解く人に分かりやすくなります)。

### <a id="q48"></a>48. problem.json を手で直したら `build` が止まった (`Unexpected token` 等)

problem.json の JSON の書き方の誤りです。文字列は `"` で囲む・最後の項目の後に `,` を付けない・文字列の中の `"` は `\"` にする、を見てください。出た文に場所 (position) が出ます。直したら `build` をもう一度実行してください。

### <a id="q49"></a>49. `has a real SSH key in it` / `nx-jump has no <your public key> line` と出る

配るファイルに本物の SSH の鍵が入っているか、鍵の印 `<your public key>` が消えています (自分で cml-xray を動かした後の lab.yaml を使った時など)。配る物は印のままのファイルから作ります = `node scripts/cml-pack.js mgmt` をもう一度実行して作り直してください。秘密鍵は配る物に入れません。

### <a id="q50"></a>50. `mgmt` が `the two files have different nodes` / `different links` で止まる

壊れた版と直した版が同じラボになっていません (ノードかリンクが違う)。直した版は、壊れた版を CML で直して書き出した物を使います (ノードを足したり消したりしない)。そのほか: `the lab already has nx-jump …` = もう管理用ネットワークが付いたラボ (付ける前のラボを使う) / `too many nodes for CML-Free` = CML-Free の台数を超えている (有料の CML なら `--max-nodes`) / `every port is used by the lab` = 空いたインターフェースが無い (→ [5](#q5))。

## H. その他

### <a id="q51"></a>51. 困った時・間違いを見つけた時はどこに聞く?

困った時・間違いを見つけた時は、network-xray の GitHub の issue へ (出た文をそのまま貼ってください。パスワード・鍵・自分のネットワークの IP アドレスは消してから)。
