# containerlab で使う network-xray

[English](../containerlab.md)

**ひとことで。** network-xray は、動いている containerlab のラボ (FRR・Nokia SR Linux・Cisco IOL) のルーティングの状態を
`show` のコマンドで取得し、ブラウザに描きます: どの隣接が上がっているか、各ルータがどの経路をなぜ選んだか (BGP の最良経路の
段・OSPF)、どこがおかしいか。ルータは変えません。ラボの横でコンテナ 1 つ (`ghcr.io/rclab-dev/network-xray:1`) か、clone から
(`./xray.sh`) 動かします。AI アシスタント向けの MCP サーバとしても使えます。MIT ライセンスです。

## 試すための一番小さいラボ

FRR のルータ 2 台と OSPF です。フォルダを作り、次の 5 つのファイルを置きます:

`ospf2.clab.yml`
```yaml
name: ospf2
topology:
  kinds:
    linux:
      image: frrouting/frr@sha256:990e83490108b686fd6df3b1cafa6bdbb2714acb00eedb9a89693946f46f45ce
  nodes:
    r1: { kind: linux, binds: [daemons:/etc/frr/daemons, r1.conf:/etc/frr/frr.conf, vtysh.conf:/etc/frr/vtysh.conf] }
    r2: { kind: linux, binds: [daemons:/etc/frr/daemons, r2.conf:/etc/frr/frr.conf, vtysh.conf:/etc/frr/vtysh.conf] }
  links:
    - endpoints: ["r1:eth1", "r2:eth1"]
```

`daemons`
```
zebra=yes
ospfd=yes
staticd=yes
vtysh_enable=yes
```

`vtysh.conf`
```
no service integrated-vtysh-config
```

`r1.conf`
```
router ospf
 ospf router-id 1.1.1.1
interface eth1
 ip address 10.0.12.1/24
 ip ospf area 0
interface lo
 ip address 1.1.1.1/32
 ip ospf area 0
```

`r2.conf`
```
router ospf
 ospf router-id 2.2.2.2
interface eth1
 ip address 10.0.12.2/24
 ip ospf area 0
interface lo
 ip address 2.2.2.2/32
 ip ospf area 0
```

そのフォルダで:

```bash
sudo containerlab deploy -t ospf2.clab.yml
docker run --rm -v /var/run/docker.sock:/var/run/docker.sock -v "$(pwd)":/lab:ro -p 127.0.0.1:8600:8600 ghcr.io/rclab-dev/network-xray:1 --topo /lab/ospf2.clab.yml
```

http://localhost:8600/ を開きます。どこかを変えると (例: 片側を `ip ospf area 1` に)、画面がどこがおかしいかを表示します。
ラボは `sudo containerlab destroy -t ospf2.clab.yml --cleanup` で消します。`examples/` には、壊れた版と直した版のある
ラボが 21 問あります。

## 「読み取り専用」と「渡す権限」

この 2 つは別の話です:

- **ルータに対してすること:** 読み取り専用です。打つコマンドはソースコードで決まっています (FRR と IOL は `show`・SR Linux は
  `info from state` / `info from running`)。少しの例外 (`./xray.sh` がラボを起動した直後に、立ち上がらなかった FRR を再起動する・
  CML の中継ノード) は [読み取り専用の意味と例外](../../README.md#read-only-ja) にあります。
- **あなたが渡す物:** コンテナには `docker exec … vtysh` を打つために Docker のソケット (`-v /var/run/docker.sock`) を渡します。
  このソケットを使える人はホストで root として何でもできます。ラボ用のマシンでだけ使ってください。ソケットなしで使う方法は
  [FAQ](faq.md#コンテナに-docker-のソケットが要るのはなぜですか) にあります。

## 画面の待ち受け

ここの命令では、画面は `127.0.0.1` だけで開きます (`docker run` では `-p` に書いたアドレスです)。画面にログインはありません。ポート (イメージは 8600・`./xray.sh` は 8080 等) と、
それぞれをほかのマシンに開く方法は [セキュリティの注意の表](../../README.md#security-notes-ja) にあります。
