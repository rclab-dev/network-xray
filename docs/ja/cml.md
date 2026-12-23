[English](../cml.md)

# Cisco CML2: 管理用ネットワーク

### CML のラボに管理用ネットワークを足す

**ツールに任せる:** `node scripts/cml-pack.js mgmt "<壊れた版>.yaml" "<直した版>.yaml" --out mylab` (書き出した自分の 2 つのラボのファイル) で、そのファイルに下の全部を足します。`cml-pack` はそのまま答え合わせの条件と配布用のフォルダまで作ります ([docs/ja/cml-pack.md](cml-pack.md))。 <!-- nx_cml_pack -->

ルータへは小さな **X-Ray 用の中継ノード (nx-jump・ジャンプホスト)** 1 台を通って入ります。あなたのネットワークに出るのは、ラボの中でこの nx-jump だけです:

```
あなたの PC (cml-xray) ── LAN ── [External Connector: System Bridge] ── nx-jump (Alpine) ── [nx-mgmt: unmanaged switch]
                                                                          r1 Ethernet0/0 (172.31.255.11) ─┤
                                                                          r2 Ethernet0/0 (172.31.255.12) ─┤ ...
```
**CML-Free の台数**: CML 2.11 からは、ネットワーク機器と補助のノード (nx-jump の Alpine などの Linux) を別に数え、それぞれ同時に 5 台までです
= ルータ 5 台 + nx-jump が入ります。CML 2.10 までは nx-jump も 1 台に数えて同時に 5 台まで = ルータ 4 台 + nx-jump です。switch と
External Connector はどちらでも数えません。ルータがそれより多い時はホストを外すか、ルータの Loopback で代えます。
1. **unmanaged switch** (ラベル `nx-mgmt`) を置き、全部のルータの **Ethernet0/0** をつなぎます (ラボの本来の線は containerlab と同じく Ethernet0/1 から)。
2. **Alpine** のノードをラベル **`nx-jump`** で置きます: インターフェースの 1 つを `nx-mgmt` に (アドレス `172.31.255.254/24`)、もう 1 つを **System Bridge** にした
   **External Connector** に (LAN の DHCP から IP アドレスを取ります)。sshd は **あなたの公開鍵だけ**で入れる様にし (`PasswordAuthentication no`・root のパスワード無し・
   既定のパスワードを残さない)、アドレスが付いたらコンソールに `NX-JUMP ip=<LAN のアドレス>` と 1 行出します (変わった時も出し直します)
   (cml-xray はこの行をコンソールのログから取得します・そこには何も打ちません)。この行を出さない時は `--jump <ユーザ>@<そのアドレス>` を渡します。その時は公開鍵を自分で nx-jump に入れてください (cml-xray は鍵を入れず、nx-jump の再起動もしません)。
   CML の Alpine は既定でユーザ `cisco` / パスワード `cisco`・sshd が動いています — **そのままだと LAN の誰でもパスワードで入れます**。
   CML でのその設定 (起動の時に root で走るシェルの手順) で閉じ、中継ノードとして通れる様にし、行を出します:
   ```sh
   hostname nx-jump
   ip link set dev eth1 up; ip address add 172.31.255.254/24 dev eth1
   udhcpc -i eth0 -b -t 10 || true      # 動き続けて DHCP で IP アドレスを更新する
   sed -i -E 's/^#?(PasswordAuthentication|KbdInteractiveAuthentication).*/\1 no/' /etc/ssh/sshd_config
   grep -q '^PasswordAuthentication no' /etc/ssh/sshd_config || echo 'PasswordAuthentication no' >> /etc/ssh/sshd_config
   sed -i -E 's/^#?AllowTcpForwarding.*/AllowTcpForwarding yes/' /etc/ssh/sshd_config      # nx-jump を通る SSH (ssh -W / ProxyJump) に要る (Alpine は既定で off)
   grep -q '^AllowTcpForwarding yes' /etc/ssh/sshd_config || echo 'AllowTcpForwarding yes' >> /etc/ssh/sshd_config
   id nx >/dev/null 2>&1 || adduser -D nx      # ここで作る (CML のユーザ cisco はこの手順の後に作られる)
   for u in root nx; do echo "$u:*" | chpasswd -e; done      # パスワードを無しに ("*" = 鍵では入れる)
   mkdir -p /home/nx/.ssh && echo '<あなたの公開鍵>' > /home/nx/.ssh/authorized_keys
   chown -R nx /home/nx/.ssh && chmod 700 /home/nx/.ssh && chmod 600 /home/nx/.ssh/authorized_keys
   rc-service sshd restart
   NX_STATIC=""      # DHCP の応答が無い時に試す固定の IP アドレス・空いている最初の物を使う (cml-xray が CML と同じネットワークから入れる)
   a=$(ip -4 -o addr show dev eth0 | awk '{print $4}' | cut -d/ -f1 | head -n 1); f=""
   if [ -z "$a" ]; then ip link set dev eth0 up; for c in $NX_STATIC; do if arping -q -D -c 2 -I eth0 "${c%/*}"; then killall udhcpc 2>/dev/null; ip address add "$c" dev eth0 && { a="${c%/*}"; f=" (static, no DHCP)"; break; }; fi; done; fi      # arping -D: そのアドレスに応える機器が無い = 空いている
   echo "NX-JUMP ip=${a:-none}$f" > /dev/ttyS0      # ttyS0 = CML がコンソールのログに残す行 (none = まだ IP アドレスが無い)
   (a0=$a; while sleep 30; do a=$(ip -4 -o addr show dev eth0 | awk '{print $4}' | cut -d/ -f1 | head -n 1); if [ "$a" != "$a0" ]; then echo "NX-JUMP ip=${a:-none}" > /dev/ttyS0; a0=$a; fi; done) &      # DHCP の更新で IP アドレスが変わることがある: 新しい IP アドレスを書き直す
   ```
   `<あなたの公開鍵>` はそのままでも構いません: `NX_JUMP_KEY` を設定し、その隣に `.pub` があれば cml-xray がその 1 行を入れます
   (nx-jump が既に動いていれば、cml-xray が nx-jump だけを止めて・Wipe して・起動し直します。約 30 秒・ルータは動いたまま・その間は図にもそう出ます)。自分で入れた鍵には触りません。
   管理用ネットワークに `192.168.255.0/24` は使わないでください (CML の NAT のコネクタが使います)。
3. 各ルータ (ラボの中の設定) に、管理用の独立した経路表 (VRF) に入れた管理用インターフェースを — 管理の経路がラボの経路表に混ざりません:
   ```
   vrf definition MGMT
    address-family ipv4
   interface Ethernet0/0
    vrf forwarding MGMT
    ip address 172.31.255.11 255.255.255.0
    no shutdown
   ip domain name lab.local
   crypto key generate rsa modulus 3072
   ip ssh version 2
   username admin privilege 15 secret admin
   line vty 0 4
    login local
    transport input ssh
   ```
   ユーザは **privilege 15** にします (cml-xray は SSH では `enable` を打ちません)。admin / admin 以外のユーザにした時は、
   cml-xray を起動する前に `NX_IOS_USER` と `NX_IOS_PASSWORD` を設定します (PowerShell: `$env:NX_IOS_USER='...'`)。
   `hostname` は `Router` 以外にします。既定の名前のままだと IOS は SSH の鍵を作らず、状態を取得できません。
   CML がルータの設定を使うのはノードを初めて起動する時だけで、起動中や停止中は設定を変えさせません。一度動かしたラボでは、
   ルータを Stop → Wipe → 設定を直す → Start とするか、そのコンソールで同じ行を打ちます。
- 残りは cml-xray が自分で見つけます: nx-jump・その switch・その External Connector は図に描かず、各ルータの管理のアドレスはその設定から取得します
  (または `--mgmt r1=<アドレス>,r2=<アドレス>`)。nx-jump: `NX_JUMP_USER` (既定は `nx` = 上の手順で作るユーザ) とあなたの鍵 —
  `NX_JUMP_KEY=<秘密鍵のファイル>`、または ssh agent / `~/.ssh` の鍵 (Windows では鍵のファイルを自分だけが読める様に。でないと ssh が使いません (Windows では icacls で秘密鍵のアクセス権を自分だけに): `icacls <ファイル> /inheritance:r /grant:r "%USERNAME%:F"`)。cml-xray は nx-jump にパスワードを送りません。
- **安全:** LAN に出るのは nx-jump だけで、鍵でしか入れません。ルータへは nx-jump を通ってだけ届きます (LAN から直には届きません)。
  使い終わったらラボを止めてください。nx-jump とルータの SSH のホスト鍵は**確かめません** (ラボを wipe するたびに変わるため): 同じ LAN の誰かが
  nx-jump になりすますと、ルータへのログインを見られえます。信頼できる LAN で使い、ラボのルータには他で使っていないパスワードを。
- **管理用ネットワークが無い時:** ルータは灰色で注記付きで描き、状態は取得しません。コンソールで読む **`--console`** もあります:
  その時はツールが CML のコンソールに `show` を打ちます (その画面に流れます・打っている間は待ち・一時停止のボタンあり)。既定ではしません。
- **ノードの位置は CML のラボの通り:** 図ではノードを引っ張って動かせません (押して DeepDive・拡大縮小・全体をずらす はいつもどおり)。Horizontal / Vertical のボタンも出しません。
  CML でノードを動かすと、図も動きます。network-xray がラボのノードを動かす事はありません。
- **応答しなくなったルータ** (CML で止めた・SSH が詰まった) は約 20 秒で灰色になり、注記が出ます。DeepDive は最後に取得できた状態を、そのタイムスタンプ付きで
  出します。ほかのルータは取得し続けます。Start し直すと、起動し終わった後にまた取得します。
- **問題文のバナーと「✓ Solved」:** `--problem <ファイル>` (または cml-xray を起動したフォルダの `<ラボの名前>.problem.json`) で、containerlab の
  例題と同じく図の上に問題文が出て、`check` が通ると「✓ Solved」が出ます ([問題の形式](../problem-format.md))。
- 試したのは CML 2.11 + IOL 17.18 (`iol-xe`) です。ほかの IOS のノードの種類も同じ `show` を使いますが、まだ試していません。
