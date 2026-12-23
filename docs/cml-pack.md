# cml-pack: hand out your own CML lab with the X-Ray view and a solved check

You built a lab in Cisco CML with a fault in it, and you have the fixed version too. `cml-pack` turns those two lab
files into one folder you can hand out: the people who get it import the lab into their CML, solve it on the consoles,
and (if they use network-xray) see the X-Ray view and a **✓ Solved** mark when they have fixed it. Your lab is not
changed, and nothing is sent anywhere: everything runs on your PC, against your CML.

[日本語](ja/cml-pack.md)

**Before you start: how to read the commands below.** `<...>` marks a value of your own: replace it, angle brackets
included, and keep the quotes around it. `CML_HOST` is the address only (`192.0.2.10`, no `https://` and no `/`).

```bash
export CML_HOST=<your CML address>             # e.g. 192.0.2.10
export CML_USER=<your CML user>                # e.g. admin
export CML_PASSWORD='<its password>'           # in quotes; never on the command line of a tool
```

```powershell
$env:CML_HOST='<your CML address>'
$env:CML_USER='<your CML user>'
$env:CML_PASSWORD='<its password>'
```

Or run `node cml-xray.js --setup` once: it asks the address and the user, keeps CML's certificate and makes your key, so
only the password is asked later (it is never kept). `snapshot` runs `node cml-xray.js --check` first and says what to fix.

You need Node.js 18 or later and network-xray (`git clone https://github.com/rclab-dev/network-xray.git`). Run the
commands in its folder.

## The four steps

```bash
node scripts/cml-pack.js mgmt     "<broken>.yaml" "<solved>.yaml" --out mylab   # 1. add the management network (files only)
node scripts/cml-pack.js snapshot mylab --as broken --lab "<broken lab title>"   # 2. read the broken lab once
node scripts/cml-pack.js snapshot mylab --as solved --lab "<solved lab title>"   #    and the solved one
node scripts/cml-pack.js check    mylab                                    # 3. the solved check (problem.json)
node scripts/cml-pack.js build    mylab --out mylab-handout                # 4. the folder to hand out
```

`<broken>.yaml` and `<solved>.yaml` are your own two lab files exported from CML (for example `my-lab-broken.yaml`); the
other names (`mylab`, `mylab-handout`) are folders cml-pack makes, so they can stay as they are.

**1. mgmt.** Export both labs from CML (**Lab → Download Lab**): the broken lab and the solved lab, one file each. Download Lab writes
each router's configuration as it was when the node was first started: if you broke or fixed a router on its console, first take
its running configuration into the lab with CML's **Extract** for that router (checked on CML 2.11). The two labs must be the
same lab: the same nodes and links, only the configuration differs. `mgmt` adds what network-xray reads the routers
through — a jump host `nx-jump` (Alpine, your key only, no password), a switch `nx-mgmt` and `nx-lan` (an External
Connector to your LAN) — and a management port in its own VRF (`MGMT`) on each router, so the management routes stay
out of the lab's routing table. It picks:

- the port: `Ethernet0/0` when your lab does not use it, else the last port it does not use (`--mgmt-port r1=Ethernet1/3`);
- the network: `172.31.255.0/24`, or a lower `172.31.x.0/24` when your lab uses it (`--mgmt-net`);
- the routers' login for network-xray: `admin` / `admin` (`--ios-password`; it is on the command line and in the lab files you hand out,
  so use a password for this lab only, not one you use elsewhere); nx-jump takes a key only, so this login
  can be reached only through it. A router whose configuration has its own `username` / `line vty` keeps it: only the
  management port and SSH are added, and cml-xray then logs in with that login (`NX_IOS_USER` / `NX_IOS_PASSWORD`; the
  README of the folder you hand out says so). `--login add` puts network-xray's admin login in instead, `--login stop` stops.

It stops, saying why, when a router already uses a VRF named `MGMT`, when the two files are not the same lab, or when
there are too many nodes for CML-Free (5 network devices from CML 2.11; up to 2.10, 5 nodes with the jump host
counted: `--cml 2.10`; a paid CML: `--max-nodes`). It also prints what your fix changed, router by router.

It writes five files into the `--out` folder:

| File | What it is |
|---|---|
| `broken.yaml`, `solved.yaml` | your two labs with the management network: import these into CML |
| `broken-plain.yaml`, `solved-plain.yaml` | copies of your two files as they were (`build` hands out `broken-plain.yaml` as `lab-plain.yaml`); leave them as they are |
| `cml-pack.json` | what `mgmt` chose (port, network, titles, your fix), read by `snapshot`, `check` and `build` |

**2. snapshot.** Import `mylab/broken.yaml` into CML and start it, then run the first `snapshot`. It runs cml-xray until
every router is read and its routes stay the same for 30 seconds, keeps that state as `mylab/states/broken.js` and
stops by itself. Stop that lab, import and start `mylab/solved.yaml`, and run the second one. (When you run cml-xray
yourself, it stops when you stop the lab in CML, or with Ctrl+C.) If the routers are not all read within 15 minutes, `snapshot`
stops and says so (`--timeout <seconds>`). After `--setup` the key and the certificate are found by themselves; without it, set `NX_JUMP_KEY` to your private
key file (its `.pub` next to it) and cml-xray puts the public key into nx-jump for you; see the README, "Cisco CML2",
for the certificate (`--save-cert` once, then `CML_CA_FILE`).

**3. check.** SolvedKit compares the two states and writes `mylab/problem.json`: the conditions that fail on the broken
lab and hold on the solved one. It starts from the router your fix changed. It prefers where the traffic goes (the
routing table) over how the router got there, and it names a BGP path by its next hop, so another correct fix (a
prepend instead of a local preference) still counts. Write the title and the problem text in `problem.json`
(`title_en`, `problem_en`, and `_ja` if you like) and run `check` again after any edit. How to change the check
itself: [SolvedKit, editing the check](solvedkit.md#6-editing-the-check-in-problemjson).

**4. build.** One folder:

| File | For |
|---|---|
| `lab.yaml` | the broken lab with the management network: solve it with network-xray |
| `lab-plain.yaml` | the broken lab as you made it (title `<title>-plain`): solve it in CML only, no port to the LAN |
| `problem.json` | the problem text and the check (network-xray shows the band and ✓ Solved) |
| `README.md` | how to solve it, both ways |
| `README.ja.md` | the same in Japanese, when `problem.json` has both the English and the Japanese text (with the Japanese only, `README.md` is in Japanese) |
| `solved/lab.yaml` | only with `--with-solved`: the answer |

`build` stops if a real SSH public key is in a lab file (each person puts in their own), if the title or the problem
text is empty, or if the check does not tell the two labs apart.

`build` writes these files again each time you run it, over your own changes to them. To add to the README, add it to
the problem text in `problem.json`, or edit the README after the last `build`.

## Before you hand it out

1. `check` says `Check: ok`, and its `note:` line (if any) does not say the problem names another router than the check looks at.
2. `problem.json` has the title and the problem text (`title_en` / `problem_en`, and `_ja` for a Japanese README too); the text says how to confirm the fix.
3. Import the handout's `lab-plain.yaml` into CML once and solve it on the consoles: the problem can be solved without network-xray.
4. Import `lab.yaml` (it has the title of the broken lab you took the snapshot from: if that lab is still in CML, Stop, Wipe and
   Delete it first, or `--check` stops at [C5](cml-faq.md#c5)), run `node cml-xray.js --check --lab "<its title>"` and then `--lab`, and fix the lab: the page says ✓ Solved.
5. No password, private key or address of your own network is in the folder (`build` stops on SSH keys; look at the README and notes yourself).
6. The folder has no `solved/` unless you meant to hand out the answer (`--with-solved`).

## Starting from an empty lab

`templates/cml/empty-mgmt.yaml` is a lab with the management network and one router, `r1`. Add your routers, connect
each one's `Ethernet0/0` to a free port of `nx-mgmt`, and copy r1's management lines with the next address. Building
your lab without these nodes and letting `mgmt` add them is just as good. The lab's title is `my-lab`: after the import, use
`--lab "my-lab"` (or the title you gave it). `nx-mgmt` has six ports, `port0` for nx-jump and five for routers; add ports to it in CML for more.

When something does not work: the [CML FAQ](cml-faq.md) (the `--check` codes [C1]–[C9] link to their answers).

## What it does not do

- It does not include CML or IOS images: the lab files name the node types only. The people who get your lab need
  their own CML (CML-Free works).
- It does not change your lab in CML. `mgmt` and `build` work on files; `snapshot` reads (show commands and API GETs),
  and changes only nx-jump, as cml-xray does: its key line, its `NX_STATIC` line when no DHCP server answers, and a restart of nx-jump when no router could be read for 3 minutes.
- network-xray reads IOS nodes (`iol-xe`, `ioll2-xe`, `iosv`, `iosvl2`, `csr1000v`, `cat8000v`). Other nodes are drawn but not read.

Not affiliated with or endorsed by Cisco. Cisco, CML and IOS are trademarks of Cisco Systems, Inc.
