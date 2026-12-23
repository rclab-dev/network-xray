# network-xray for containerlab users

[日本語](ja/containerlab.md)

**In short.** network-xray reads the routing state of a running containerlab lab (FRR, Nokia SR Linux, Cisco IOL) with
`show` commands and draws it in the browser: which neighbors are up, which route each router chose and why (the BGP
best-path steps, OSPF), and what is wrong. It does not change the routers. It runs as one container next to your lab
(`ghcr.io/rclab-dev/network-xray:1`) or from a clone (`./xray.sh`), and also as an MCP server for AI assistants. MIT.

## The smallest lab to try it on

Two FRR routers with OSPF. Make a folder with these five files:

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

Then, in that folder:

```bash
sudo containerlab deploy -t ospf2.clab.yml
docker run --rm -v /var/run/docker.sock:/var/run/docker.sock -v "$(pwd)":/lab:ro -p 127.0.0.1:8600:8600 ghcr.io/rclab-dev/network-xray:1 --topo /lab/ospf2.clab.yml
```

Open http://localhost:8600/. Change something (for example `ip ospf area 1` on one end) and watch the page say what is wrong.
Remove the lab with `sudo containerlab destroy -t ospf2.clab.yml --cleanup`. The `examples/` folder has 21 ready-made
labs, each with a broken and a solved version.

## "Read-only" and what you give it

These are two different things:

- **What it does to the routers:** read-only. The commands are fixed in the source (`show` on FRR and IOL, `info from state` /
  `info from running` on SR Linux). The few exceptions (restarting FRR that did not come up when `./xray.sh` deploys a lab,
  the CML jump host) are listed in [Read-only: what it means, and the exceptions](../README.md#read-only).
- **What you give it:** the container gets the Docker socket (`-v /var/run/docker.sock`) to run `docker exec … vtysh`.
  Whoever can use that socket can do anything as root on the host, so run it on lab machines only. To use it without
  the socket, see the [FAQ](faq.md#can-i-run-it-without-giving-it-the-docker-socket).

## Where the page listens

The commands here open the page on `127.0.0.1` only (with `docker run`, that is the address in `-p`), and the page has no login. The ports (8600 for the image,
8080 for `./xray.sh`, and others) and how to open each one to other machines are in the
[table in the security notes](../README.md#security-notes).
