[日本語](ja/faq.md)

# network-xray FAQ

Short answers for network engineers looking at rclab-dev/network-xray for the first time. Each answer points to the part of the
[README](../README.md) that has the details.

## What it reads

### What does network-xray actually do?

It reads the current state of the routers in a running containerlab or netlab lab (neighbors, routes, the BGP table)
and draws it in the browser: a topology view of the whole lab, and a "DeepDive" view inside one router. The main
question it answers is why a router chose a path: the Best-Path Decision panel lines up the BGP candidates and shows the
reason the winner won. See [When to use](../README.md#when-to-use) and [See it](../README.md#see-it).

### Which routers can it read?

FRR, Nokia SR Linux (containerlab kind `nokia_srlinux`) and Cisco IOS-XE IOL (containerlab kind `cisco_iol`). The
collector picks the reader from each node's containerlab `kind`, so one lab can mix the three. The versions that have
been tried are listed under **Tested with** in [When to use](../README.md#when-to-use).

### How does it read them?

FRR is read with `docker exec <node> vtysh -c 'show … json'`, SR Linux with `sr_cli 'info from state … | as json'`,
and Cisco IOL over SSH with plain-text `show` commands. The full list of commands is in
[When to use](../README.md#when-to-use) and [Cisco IOS-XE (IOL)](../README.md#cisco-ios-xe-iol). There is no agent to
install on the routers and no SNMP, gNMI or streaming telemetry.

### Does it ever change the routers' configuration?

No. The collectors only run `show` commands (FRR, IOL) and `info from state` (SR Linux), and never enter configuration
mode. On IOL the SSH session also sets `terminal length 0` and `terminal width 0`, which last only for that session. The one thing that is changed is FRR itself, not its configuration: `./xray.sh` and a
release's `run.sh`, right after deploy, restart FRR in a router whose FRR did not come up. Any change you see in the picture
comes from a change you made yourself in the lab.

### Is the Best-Path winner network-xray's own calculation?

No. The winner is always the path the router itself marked best (FRR's `bestpath`). The panel explains the reason by
comparing the candidates on Weight, Local Preference, AS path, origin and MED, then eBGP over iBGP when the collector
recorded how each path was learned, and, where those do not decide it, shows FRR's own `selectionReason`. When no reason
is stored, it says a step the table does not show (eBGP over iBGP when it was not compared, IGP metric, Older Path, Router ID) decided it, and does not name one. For Cisco IOL the reason is worked out from the printed `show ip bgp` columns. See
[See it](../README.md#see-it) and [Query from a script or an AI assistant](query.md#query-from-a-script-or-an-ai-assistant).

## How it compares

### How is it different from a topology drawer (containerlab graph, NeXt UI, TopoViewer)?

A topology drawer shows what is cabled to what. network-xray sits on top of that view: it colours each link by the
protocol session running over it, and lets you click a router to see its routing table, BGP table and the route it
installed. It uses `containerlab graph --template` for the topology itself. See
[containerlab graph template](embed.md#containerlab-graph-template).

### How is it different from config analysis tools such as Batfish?

Batfish reads configurations and models what the network would do, usually before deployment. network-xray reads the
live state of routers that are already running (`show` output) and draws what they actually did. Different input,
different question. See [When to use](../README.md#when-to-use).

### How is it different from state collectors such as SuzieQ?

SuzieQ collects state from many devices over time and lets you query it as tables. network-xray keeps only the latest
state of each router in a lab and draws one router's decision; it does not store history. See
[When to use](../README.md#when-to-use).

### How is it different from reading `show` output by hand?

It reads the same output (`show ip bgp`, `show ip route`, …), so it knows nothing the router does not print. What it adds:
the candidates for one prefix side by side with the step that decided the winner, every router of the lab on one
picture, and a redraw after each change you make in the lab. If you read `show ip bgp` fluently, it helps most when you
explain a decision to someone else. See [Why](../README.md#why) and
[What the router reports, and what network-xray works out](../README.md#what-the-router-reports-and-what-network-xray-works-out).

### How does it relate to Cisco pyATS / Genie?

pyATS logs in to devices and Genie parses their `show` output. network-xray does not use pyATS to reach the routers;
if you already collect output with pyATS, `genie-to-xray.js` reads Genie's parsed JSON and draws it, with no pyATS code
included or needed (IOS-XE: OSPF and BGP, default VRF, IPv4). See
[From Cisco pyATS / Genie output](query.md#from-cisco-pyats--genie-output).

### Is it a simulator or a monitoring tool?

Neither. It does not compute routes or run protocols; it draws the state the routers report. It is also not meant for
production monitoring. See [Scope & maintenance](../README.md#scope--maintenance).

## How live it is

### How often does it re-read the routers?

`xray.sh` and `clab-xray-collect.js --watch` read once per second by default. The `docker run` / netlab container reads
every 2 seconds (change it with `--interval N`). Cisco IOL nodes are read every 10 seconds, because each read is an SSH
login and several `show` commands (change it with `NX_IOS_INTERVAL`). See
[FAQ / Troubleshooting](../README.md#faq--troubleshooting) and [Cisco IOS-XE (IOL)](../README.md#cisco-ios-xe-iol).

### How quickly does the page follow a change in the lab?

The page used by `xray.sh`, the container and the netlab tool (`xray-graph-nextui.html`) checks for new state every
second (the static `xray-graph.html` every 3 seconds) and redraws only when the state has changed, so a change shows up within a few seconds.
The protocol itself still has to converge first: an OSPF adjacency or BGP session needs its own time to come up or go
down. See [Quick start](../README.md#quick-start-run-a-lab-in-containerlab).

### What if a router stops answering?

A router that is stopped is drawn grey with the reason. One that stops answering keeps its last state, marked as old, and
is asked again about 10 seconds later, while the rest of the picture keeps updating. See the
[netlab tool](../README.md#netlab-tool) section.

### How heavy is a large lab?

Memory, measured with `docker stats` on FRR 8.4: about 20 MB per FRR router, and the network-xray container about
30 MB between reads and, while it reads the routers (one Node.js reader per router), up to about 110 MB with 3
routers and 260 MB with 10. A memory limit on the container should be above that peak. One round of reading, on synthetic FRR labs (a ring, one OSPF area, no
containers; `node scripts/scale-bench.js`, one run on Node 24 on one core of an older desktop PC — the same run as the
README): the Node side takes about 6 ms for 10 routers, 75 ms for 50, 240 ms for 100 and 1 s for 200, and the state
file at 200 routers is about 14 MB (OSPF) to 38 MB (OSPF and BGP). Labs with several OSPF areas
have not been measured on their own.

## Limits

### What happens with a vendor it does not read (Arista cEOS, Juniper, Linux hosts, …)?

The node still appears in the topology, drawn grey, and its DeepDive says that network-xray does not read inside this device. The
other routers are read as usual. Other Cisco IOS-XE kinds (`cisco_c8000v`, `cisco_csr1000v`, `cisco_cat9kv`) are not read
either. See [When to use](../README.md#when-to-use) and [Cisco IOS-XE (IOL)](../README.md#cisco-ios-xe-iol).
A node labelled `graph-hide` with no links (nrx's graphite web view) is not a device of the lab: it is left out, not drawn grey.

### Are VRFs supported?

On FRR, yes: the routing table and BGP table of each VRF are read, and VRF buttons switch between them, one VRF at a
time (the management VRF `mgmt` gets no button unless BGP or OSPF runs in it). On SR Linux only the `default` network-instance is read. On Cisco IOL,
VRFs are not read: a lab with VRFs shows a warning instead of a wrong picture. See
[When to use](../README.md#when-to-use) and [Cisco IOS-XE (IOL)](../README.md#cisco-ios-xe-iol).

### Is IPv6 read?

On FRR, OSPFv3 neighbors, interfaces and the IPv6 routing table are read on routers with `router ospf6`. The IPv6 BGP
table is not read. See [When to use](../README.md#when-to-use).

### Which BGP values does it draw?

For each prefix, every path in the router's BGP table with its next hop, Local Preference, AS path, origin and MED
(and weight on FRR and Cisco IOL), the path the router marked best (on FRR with its own reason), and ECMP paths. Not read:
communities, the IPv6 BGP table, and paths the router dropped before its table (what a neighbor sent before policy).

### Does a route-map change show on the page?

What a route-map changes in those values (Local Preference, MED, an AS path prepend, weight) is read on the next round
and shown, and the Best-Path Decision panel uses the new values. The route-map itself (which entry matched, a deny) and
communities are not read: see [the fields the bundled collectors do not fill](../DATA-CONTRACT.md#fields-the-bundled-collectors-do-not-fill).

### What if some output cannot be parsed?

For Cisco IOL, lines the parser does not understand are recorded as `parse_warnings`, and the page shows how many; it
does not guess. If a router answers but the page stays empty, the steps in
[Routes do not show](troubleshooting.md#routes-do-not-show) show how to check the router directly.

## Security

### Does it send my router configs to a server or an AI?

Not by itself. network-xray has no telemetry, no analytics and no account. It reads the routers and shows the result
on the machine where you started it; the paste pages run in your browser and upload nothing. That machine is not
always the one in front of you — if you opened the page to another interface, or started it on GitHub Codespaces,
"your browser" is wherever you reached that page from. See the next question, **How do I keep the page to my own
machine?**

The exception is one you set up yourself: if you connect an AI assistant through the [MCP server](mcp.md), or instead
run a script such as `scripts/xray-query.js` and show an AI assistant its output, that assistant gets the result, and a
hosted model receives it outside your network. If your rules do not allow that, do not connect or run one that way, or
use a local model ([local.md](local.md)). Every connection network-xray itself makes is listed in [network.md](network.md).

### Does the page have a login?

No. Anyone who can reach the port can see the lab's state. `xray.sh` listens on `127.0.0.1` (this machine) by default;
`./xray.sh --bind 0.0.0.0` and `containerlab graph … -s 0.0.0.0:8080` listen on all interfaces, so then keep the machine on a
trusted network. See
[Security notes](../README.md#security-notes).

### Why does the container need the Docker socket?

The `docker run` / netlab container reads FRR and SR Linux with `docker exec`, so it is given
`/var/run/docker.sock`. Anyone who can use that socket can run anything as root on the host, so run the container only on a lab
machine. See [Security notes](../README.md#security-notes).

### Can I run it without giving it the Docker socket?

Yes, in three ways. Run `./xray.sh` on the host instead of the image: it does not mount the socket, but it runs the
`docker` CLI as your user, so that user needs the same access (the `docker` group). Run the collector and
`containerlab graph` by hand on the host, with the same access. Or try the compose demos (`demo/compose-ospf`,
`demo/compose-bgp-lp`): they read FRR through shared vty sockets and need no Docker socket at all. Docker has no
read-only socket, so when it is mounted the safeguard is the fixed command list, not a technical boundary. More in
[docs/dev/likely-questions.md](dev/likely-questions.md) (§8).

### How do I keep the page to my own machine?

With `docker run`, publish the port as `-p 127.0.0.1:8600:8600` (the README's command already does this); `-p 8600:8600`
opens it to other machines. With `containerlab graph`, use `-s 127.0.0.1:8080`. Every way of starting it, with its port
and how to open it, is in one table: [Where the page listens](../README.md#where-the-page-listens).

### Are passwords stored anywhere?

For Cisco IOL, the SSH password comes from `NX_IOS_PASSWORD` (default `admin`), is passed through an askpass file, and is
not printed or written to the state; SSH host keys are not checked, so use this only on the lab's management network. With
the netlab tool, `network-xray.json` holds the lab's values, passwords included, while the lab is up, and `netlab down`
removes it. See [Security notes](../README.md#security-notes) and the [netlab tool](../README.md#netlab-tool) section.

## Trying it

### Can I try it without installing anything?

Yes. The [recorded Best-Path Decision demo](https://rclab-dev.github.io/network-xray/demo/index-bgp-lp.html) replays a
real FRR lab in the browser. The paste pages (`frr-paste.html`, `bgp-paste.html`, `srl-paste.html`) draw your own
`show` output and run entirely in the browser: nothing is uploaded. They also work with no network: download the repo zip
(or the release assets) and open `frr-paste.html` / `bgp-paste.html` from disk (they read only the `.js` files next to them). See [See it](../README.md#see-it) and
[Bring your own network](embed.md#bring-your-own-network).

### Can I change a real lab without installing anything locally?

Yes, with GitHub Codespaces: the button in the README starts a 3-router FRR lab and opens the page on port 8600 in about
2–3 minutes. It needs a GitHub login, uses your own Codespaces quota (delete the codespace when you are done), and only
runs container-based nodes such as FRR. See
[Live lab — GitHub Codespaces](../README.md#-live-lab--github-codespaces).

### Can I use it offline, from saved output?

Yes. `clab-collect.js --fixtures <dir>` and `frr-collect.js --from-dir <dir>` build the state from saved FRR
`show … json` files (`fixtures/` has samples), and `scripts/xray-query.js` answers questions from saved state with no
router contacted. See [containerlab graph template](embed.md#containerlab-graph-template) and
[Query from a script or an AI assistant](query.md#query-from-a-script-or-an-ai-assistant).

### What do I need to run it on my own lab?

Either the container image (`docker run … ghcr.io/rclab-dev/network-xray:1 --topo /lab/<lab>.clab.yml`), the netlab tool,
or a clone of this repository with Node.js 18+, Docker and containerlab on Linux or WSL2. See
[Quick start](../README.md#quick-start-run-a-lab-in-containerlab) and the [netlab tool](../README.md#netlab-tool) section.

### Does it run on macOS?

It has not been tried on macOS. What has been tried is Linux and Windows with WSL2. containerlab needs Linux, so on a
Mac the lab would run in a Linux VM, which has not been tried either. The recorded demo and the paste pages are static
files and open in any browser.

## Project

### What is the licence?

MIT, copyright RouteCrushLab. The NeXt UI graph (`xray-graph-nextui.html`, the default page of `xray.sh`, the container
and the netlab tool) bundles the NeXt UI Toolkit under EPL-1.0; `xray-graph.html`, when you select it explicitly, is MIT only. See [License](../README.md#license) and
[THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md).

### Can I contribute code?

Issues and ideas are very welcome: open one with the raw output and the fix is made here, and the release notes name you
(unless you'd rather not be named). Pull requests are not merged, so that the code keeps a single author; a pull request is still a fine way to show an idea. Released versions stay MIT, and forks are welcome. See [Scope & maintenance](../README.md#scope--maintenance).

### The picture looks wrong. How do I report it?

Open an issue with the "Something is wrong or missing in the picture" template, and attach the router's raw output
(`show … json`) so it can be used as a fixture. For a router OS or version it does not read, use the "A router OS or
version it does not read" template. Do not attach `network-xray.json`: it holds the lab's passwords. See
[FAQ / Troubleshooting](../README.md#faq--troubleshooting).

### Is it a simulator or a config checker, and how robust is the parsing?

**See *why* a router chose its path.** `network-xray` turns a router's live state (`show` / JSON) into a picture of the forwarding decision — which route won, which lost, and why. The gallery pages (below) are zero-install, browser-only.

Under the hood the drawing is a plain-JS library (`xray-core.js`) you can also embed in your own page — see [Embed the engine](embed.md#embed-the-engine).

It is **descriptive**, not a simulator: it draws the state your feed reports. And it is
**vendor-neutral** in its state shape — the fields it draws are standard `show`-command concepts. FRRouting,
**Nokia SR Linux** and **Cisco IOS-XE (IOL)** are implemented today (a mixed lab renders uniformly).
Other NOSes (Arista, Junos, …) would need their own collector that maps their `show` output to the same
state shape (see [DATA-CONTRACT.md](../DATA-CONTRACT.md)); the IOL collector is a worked example.

**Status:** network-xray supports containerlab and netlab with FRR, SR Linux and Cisco IOL (IOS-XE), and Cisco CML2 labs with `cml-xray.js` (tried on CML 2.11 with IOL).

**Not a config verifier.** network-xray reads **live state** (`show` / JSON = the state the device reports) to show *why* a
router decided as it did — it is **not** a config checker. For pre-deployment simulation from config
(intent), use **Batfish**. Different input (state vs config), different question.

**On CLI parsing.** CLI parsing is best-effort and version-fragile; the robust path is **structured
input** (`show … json`, or the collector reading device state directly — the FRR collector already
reads `vtysh … json`). Screen-scraped CLI is a convenience fallback — **for a vendor or version it does not read,
please open an issue with the raw output (`show … json`) attached as a fixture**.

### netlab: the tool definition, validate results and the rows in the graph

netlab 26.11 and later also have their own `network_xray` tool definition ([netlab's page](https://netlab.tools/extool/network_xray/)): there `tools: network_xray:` alone starts network-xray (graph and DeepDive). netlab's own definition publishes the page on all host interfaces; network-xray's defaults file in the [README](../README.md#netlab-tool) publishes it on 127.0.0.1 only. That definition does not write `network-xray.json`: the band where network-xray checks the `validate:` tests itself (below) does not appear — netlab's own results from `network_xray/validate.json` (below) still do — and a `network-xray.json` you write yourself is not removed by `netlab down`. For network-xray's own check, keep the `defaults.sources.extra` line in the [README](../README.md#netlab-tool) (its tool definition also removes the file on `netlab down`). <!-- nx_readme_builtin_tool -->

**netlab validate tests on the page:** if the lab has `validate:` tests (the ipSpace BGP Labs do), the page shows them as a band above the graph — "3 / 12", one line per test (done = green ✓), **✓ Solved** when all pass — and colours the BGP session or the router a failing test is about. network-xray judges the tests itself every few seconds (FRR routers, `bgp_neighbor` and `bgp_prefix`, using the checks and messages of netlab's FRR rules for those two tests), so the band follows you while you configure. Tests it does not read (ping, OSPF, `show`/`valid`, other devices) stay grey and keep ✓ Solved off — run `netlab validate` for those. Right after the lab starts the band waits instead of judging too early (these waits are network-xray's own, so for a short time its verdict can differ from `netlab validate`): no ✓ Solved for 60 s, a check that a route is *not* there waits until the router's BGP sessions have been up for 30 s (or the test's `wait:`), and ✓ Solved needs all checks to keep passing for 20 s. BGP Labs: use a copy from 2026-10-15 or later (bgplab commit 02b8860) — with an older copy `netlab validate` cannot run the tests that use `bgp.originate` on netlab 26.x. <!-- nx_v105_readme_final --> The tool definition makes `netlab create` / `netlab up` also write `network-xray.json` (the lab data the tests refer to) for this. While the lab is up, that file holds what netlab writes about the lab, passwords in the topology included (it is not shown on the page); `netlab down` removes it — stop the lab with `netlab down` (not only `docker kill` or a power-off), or delete the file yourself. If `netlab up` fails part-way, the tool's clean-up does not run either: delete `network-xray.json` yourself. <!-- nx_review_1017 --> <!-- nx_netlab_validate -->

<!-- nx_netlab_json -->
**netlab's results come first:** if the lab folder has `network_xray/validate.json` (the output of `netlab validate --format json`, netlab 26.11 or later), the band shows those results as they are — netlab's own verdict, in netlab's words, for every test kind and every device, under "netlab validate results" with how old the results are. When the file gets old, the band stays and is dimmed, with its age shown. Only without the file does network-xray check the `bgp_neighbor` / `bgp_prefix` tests itself (above) — a guide while you configure, not netlab's verdict. network-xray does not run `netlab validate`. With netlab 26.11 or later, netlab's `network_xray` tool keeps the file up to date: `tools: { network_xray: { validate: True } }` runs it every `validate_interval` seconds (default 30) while the lab is up ([netlab's page](https://netlab.tools/extool/network_xray/#validation-results)). This only helps when the topology has `validate:` tests: without them there are no results for the band to show. Otherwise run it yourself in the lab folder, for example: `mkdir -p network_xray; while sleep 30; do netlab validate --format json > network_xray/validate.json.tmp && mv network_xray/validate.json.tmp network_xray/validate.json; done` (each run logs in to the devices, which is heavy on a large lab: pick the interval yourself).

**Rows in the graph:** a netlab lab opens with its routers in rows — top row = groups named like `provider` / `isp*` / `spine(s)` / `external`, bottom row = `leaf(s)` / `customer(s)` / `host(s)` …, the rest in between (`external` is looked at last: in the BGP Labs it means "pre-configured", so a customer router in it can land on top — set the rows as below). To set the rows yourself, give nodes containerlab's `graph-level` label (1 = top row; it wins over the group names): in netlab `nodes.s1.clab.labels: { graph-level: 1 }` (only with this repository's tool definition — the `defaults.sources.extra` line in the [README](../README.md#netlab-tool) — which allows `clab.labels`; without it netlab stops at that line), in a containerlab topology `labels: { graph-level: 1 }` under the node. Horizontal / Vertical re-arrange the rows; nodes you drag keep their place in this browser. <!-- nx_netlab_tiers -->
