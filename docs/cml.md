[日本語](ja/cml.md)

# Cisco CML2: the management network

### Add a management network to a CML lab

**Or let a tool do it:** `node scripts/cml-pack.js mgmt "<broken>.yaml" "<solved>.yaml" --out mylab` (your two exported lab files) adds all of the below to them, and `cml-pack` goes on to make a solved check and a folder to hand out ([docs/cml-pack.md](cml-pack.md)). <!-- nx_cml_pack -->

The routers are reached through one small **jump host** — the only thing in the lab that is on your network:

```
your PC (cml-xray) ── your LAN ── [External Connector: System Bridge] ── nx-jump (Alpine) ── [nx-mgmt: unmanaged switch]
                                                                          r1 Ethernet0/0 (172.31.255.11) ─┤
                                                                          r2 Ethernet0/0 (172.31.255.12) ─┤ ...
```
**CML-Free node limits.** From CML 2.11, CML-Free counts network devices and auxiliary nodes (Linux hosts such as the Alpine jump host)
separately, 5 of each at a time, so 5 routers and the jump host fit. Up to CML 2.10 it runs at most 5 nodes at a time with the jump host
counted as one of them: 4 routers and the jump host. The switch and the External Connector are not counted in either. With more routers,
leave a host out or use a router's loopback in its place.
1. Add an **unmanaged switch** (label `nx-mgmt`) and connect every router's **Ethernet0/0** to it (the lab's own links start at Ethernet0/1, as in containerlab).
2. Add an **Alpine** node labelled **`nx-jump`**: one port to `nx-mgmt` (address `172.31.255.254/24`), one port to an **External Connector** set to **System Bridge**
   (it gets an address on your LAN by DHCP). It must run sshd that takes **your public key only** (`PasswordAuthentication no`, no root password,
   no default password left), and print `NX-JUMP ip=<its LAN address>` on its console once it has one (and again whenever it changes) —
   cml-xray reads that line from the console log (nothing is typed there). Or skip that and pass `--jump <user>@<its address>`: then put your public key into nx-jump yourself (cml-xray does not put it in, and does not restart nx-jump).
   CML's Alpine comes with the user `cisco` / password `cisco` and sshd on — **as it is, it would let anyone on your LAN in with a password**.
   Its configuration in CML (a shell script it runs as root at boot) can close that, open the jump, and print the line:
   ```sh
   hostname nx-jump
   ip link set dev eth1 up; ip address add 172.31.255.254/24 dev eth1
   udhcpc -i eth0 -b -t 10 || true      # stays on and renews the address
   sed -i -E 's/^#?(PasswordAuthentication|KbdInteractiveAuthentication).*/\1 no/' /etc/ssh/sshd_config
   grep -q '^PasswordAuthentication no' /etc/ssh/sshd_config || echo 'PasswordAuthentication no' >> /etc/ssh/sshd_config
   sed -i -E 's/^#?AllowTcpForwarding.*/AllowTcpForwarding yes/' /etc/ssh/sshd_config      # SSH through nx-jump (ssh -W / ProxyJump) needs it; Alpine has it off
   grep -q '^AllowTcpForwarding yes' /etc/ssh/sshd_config || echo 'AllowTcpForwarding yes' >> /etc/ssh/sshd_config
   id nx >/dev/null 2>&1 || adduser -D nx      # made here: CML adds its own user (cisco) only after this script
   for u in root nx; do echo "$u:*" | chpasswd -e; done      # no password at all ("*", so a key still works)
   mkdir -p /home/nx/.ssh && echo '<your public key>' > /home/nx/.ssh/authorized_keys
   chown -R nx /home/nx/.ssh && chmod 700 /home/nx/.ssh && chmod 600 /home/nx/.ssh/authorized_keys
   rc-service sshd restart
   NX_STATIC=""      # no DHCP answer: fixed addresses to try, the first free one is taken (cml-xray fills them in from the network CML is on)
   a=$(ip -4 -o addr show dev eth0 | awk '{print $4}' | cut -d/ -f1 | head -n 1); f=""
   if [ -z "$a" ]; then ip link set dev eth0 up; for c in $NX_STATIC; do if arping -q -D -c 2 -I eth0 "${c%/*}"; then killall udhcpc 2>/dev/null; ip address add "$c" dev eth0 && { a="${c%/*}"; f=" (static, no DHCP)"; break; }; fi; done; fi      # arping -D: no machine answers for that address = free
   echo "NX-JUMP ip=${a:-none}$f" > /dev/ttyS0      # ttyS0: the line CML keeps in the console log (none = no address yet)
   (a0=$a; while sleep 30; do a=$(ip -4 -o addr show dev eth0 | awk '{print $4}' | cut -d/ -f1 | head -n 1); if [ "$a" != "$a0" ]; then echo "NX-JUMP ip=${a:-none}" > /dev/ttyS0; a0=$a; fi; done) &      # a renewed DHCP lease can bring a new address: say the new one
   ```
   You can leave `<your public key>` as it is: when `NX_JUMP_KEY` is set and its `.pub` is next to it, cml-xray puts that line in
   (if nx-jump already runs, cml-xray stops, wipes and starts nx-jump only — about 30 s; the routers keep running; the graph says so meanwhile). A key you put in yourself is never touched.
   Don't use `192.168.255.0/24` for the management network: CML's NAT connector uses it.
3. On each router (in its configuration in the lab), a management port in its own VRF — the management routes then stay out of the lab's routing table:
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
   The user must have **privilege 15** (cml-xray does not type `enable` over SSH). With a user other than admin / admin, set
   `NX_IOS_USER` and `NX_IOS_PASSWORD` before you start cml-xray (PowerShell: `$env:NX_IOS_USER='...'`).
   Keep a `hostname` other than `Router`: with the default name, IOS makes no SSH key and the router cannot be read.
   CML uses a router's configuration only when the node starts for the first time, and does not let you edit it while the node is
   started or stopped. In a lab that has already run: Stop the router, Wipe it, edit its configuration, Start it — or type the same
   lines on its console.
- cml-xray finds the rest itself: the jump host, its switch and its External Connector are not drawn, and each router's management address is taken from
  its configuration (or `--mgmt r1=<address>,r2=<address>`). The jump host: `NX_JUMP_USER` (default `nx`, the user the script above makes) and your key —
  `NX_JUMP_KEY=<private key file>`, or your ssh agent / `~/.ssh` keys (on Windows the key file must be readable by you only, or ssh will not use it: `icacls <file> /inheritance:r /grant:r "%USERNAME%:F"`). cml-xray never sends the jump host a password.
- **Security:** the jump host is the only thing on your LAN, and it takes a key only; the routers are reached only through it (not from your LAN).
  Stop the lab when you are done. The SSH host keys of the jump host and the routers are **not checked** (they change every time the lab is
  wiped): someone on your LAN who poses as the jump host could see the routers' login. Use it on a LAN you trust, and give the lab's routers a
  password used nowhere else.
- **No management network?** The routers are drawn, greyed, with a note; their state is not read. Or read them over the console with **`--console`**:
  the tool then types its `show` commands on the CML consoles (you see them there; it waits while you type and has a Pause button). Off by default.
- **Node positions come from your CML lab.** On the graph you can't drag a node (click it for DeepDive, zoom and move the whole view as usual), and the Horizontal / Vertical buttons are not shown.
  Move a node in CML and the graph follows. network-xray never moves nodes in your lab.
- **A router that stops answering** (stopped in CML, or its SSH hangs) turns grey within about 20 s, with a note; its DeepDive keeps the last state it
  read, marked with the time. The other routers keep being read. Start it again and it is read again once it has booted.
- **Problem band and "✓ Solved":** `--problem <file>` (or `<lab title>.problem.json` in the folder you start cml-xray in) shows the problem above the
  graph, as for the containerlab examples, and "✓ Solved" when its `check` passes ([problem format](problem-format.md)).
- Tried on CML 2.11 with IOL 17.18 (`iol-xe`). The other IOS node types use the same `show` commands but have not been tried yet.
