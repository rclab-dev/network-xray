# network-xray

<img src="docs/logo/logo.svg" width="96" alt="network-xray logo">

[![rclab-dev/network-xray MCP server](https://glama.ai/mcp/servers/rclab-dev/network-xray/badges/score.svg)](https://glama.ai/mcp/servers/rclab-dev/network-xray) [![Listed on mcpservers.org](https://mcpservers.org/badge.svg)](https://mcpservers.org/servers/rclab-dev/network-xray)

**rclab-dev/network-xray** — explains, to people and to AI agents, why the routers in a containerlab or netlab lab are in the state they are in: which BGP path each router chose and why, and which OSPF adjacency is missing and what differs (FRR, SR Linux, Cisco IOL). Read-only.
You can also use the same state from an MCP server for AI agents ([quickest setup](docs/mcp.md#the-usual-setup)), from [SolvedKit](docs/solvedkit.md) for a solved check (exercises handed out as a HandsOn Pack), and in [Grafana](docs/embed.md#into-grafana) or any page by embedding. It is a read-only part that fits into the lab tools you already use; it does not change router configurations.
**Why is an OSPF adjacency not coming up?** It compares the values both ends must share — area, MTU, hello and dead intervals, network type, authentication — and names the one that differs, e.g. `r1 Ethernet0/1 ⇔ r2 Ethernet0/1: OSPF no adjacency — hello 10 ⇔ 5, dead 40 ⇔ 20`. **Which BGP session is down?** It lists each session that is not Established with its state, e.g. `r1 → 10.0.0.2 (AS 65002): BGP Active` (the state, not the cause).

**Why did BGP pick this path?** network-xray shows, for a network lab, which path each router chose, what the other candidates were, and why. It reads the live state of the FRR, Nokia SR Linux and Cisco IOL routers in your containerlab or netlab lab and draws it in the browser.

*English | [日本語](#日本語)*

**Already have containerlab?** Jump to the [Quick start](#quick-start-run-a-lab-in-containerlab).

<!-- nx_readme_entry (2026-10-20) -->
**Fastest: the recorded demo (no routers, no setup).**

### ▶ [Open the recorded Best-Path Decision demo](https://rclab-dev.github.io/network-xray/demo/index-bgp-lp.html) — no routers needed

[![BGP Best-Path Decision, recorded — 8.8.8.0/24 is heard from two upstreams; change the LocPref and the best path flips in place with no reload (via r3 at 100 ⇄ via r2 at 150) — X-Ray re-reads the real FRR state and redraws. Recorded from a real FRR/containerlab lab](docs/bgp-best-path-live.gif)](https://rclab-dev.github.io/network-xray/demo/index-bgp-lp.html)

Recorded from a real FRR / containerlab lab and replayed in the browser. Three things to look at:
1. Click **r1** to look inside it.
2. In its BGP table, compare the two candidates for `8.8.8.0/24`.
3. Read the **Best-Path Decision** panel: why the winner won (here, Local Preference).

<!-- nx_readme_three_ways (2026-10-28) -->
**Three ways to try it** — start with 1; open 2 when you want to break and fix something yourself:
1. **Just look — opens at once, no setup** — the recorded demo above, or the [recorded 30-second video](https://rclab-dev.github.io/network-xray/docs/demo-30s.mp4) (1.4 MB) of the best path moving after one Local Preference change. Or paste your own router's output: [`frr-paste.html`](https://rclab-dev.github.io/network-xray/frr-paste.html) (OSPF, routes) · [`bgp-paste.html`](https://rclab-dev.github.io/network-xray/bgp-paste.html) (BGP). It all runs in your browser.
2. **Change a router — GitHub Codespaces, about 2–3 minutes** — a real 3-router FRR lab in your browser that you can change: [Live lab — GitHub Codespaces](#-live-lab--github-codespaces).
3. **Your own running containerlab lab — one line** — run in the lab's folder, then open <http://localhost:8600/>:
   ```bash
   docker run --rm -v /var/run/docker.sock:/var/run/docker.sock -v "$(pwd)":/lab:ro -p 127.0.0.1:8600:8600 ghcr.io/rclab-dev/network-xray:1 --topo /lab/<lab>.clab.yml
   ```
   **Before you run it:**
   - **Memory:** about 20 MB per FRR router, plus about 30 MB for network-xray between reads; while it reads the routers (one reader per router), up to about 110 MB with 3 routers and 260 MB with 10.
   - **Windows:** run it in WSL2 ([WSL2 guide](docs/windows-wsl2.md)).
   - **Routers it reads:** FRR, Nokia SR Linux, Cisco IOL ([the table](#when-to-use)).
   - **Your lab files:** your `.clab.yml` is not changed (the folder is mounted read-only).
   You can pin the image as `ghcr.io/rclab-dev/network-xray@sha256:<digest>` (the digest is in that version's release notes; a made-up one will not pull); see the [release page](https://github.com/rclab-dev/network-xray/releases/latest).

> [!CAUTION]
> Way 3 gives the container the Docker socket (root-equivalent on the host): use it on lab machines only. It sends only read-only commands (`show`; Cisco IOL also gets `terminal length 0` / `terminal width 0`, which set only its own SSH session). [Security notes](#security-notes)
>
> - **Why the socket:** to run `show` in each router's container ([FAQ](docs/faq.md#why-does-the-container-need-the-docker-socket), with three more ways to do without it).
> - **No socket needed:** the recorded demo, the paste pages ([`frr-paste.html`](https://rclab-dev.github.io/network-xray/frr-paste.html) · [`bgp-paste.html`](https://rclab-dev.github.io/network-xray/bgp-paste.html)) and [GitHub Codespaces](#-live-lab--github-codespaces).

<!-- nx_readme_wrong_first -->
<img src="docs/whats-wrong-first.png" width="380" alt="The DeepDive&#39;s Routing Engine panel starts with what is wrong: on r10, eth4 has no OSPF adjacency to r11 because the hello / dead timers differ (hello 3 ⇔ 10, dead 12 ⇔ 40); the other OSPF interfaces are Full">

Using netlab? Add the `tools: network_xray:` declaration and load `docker/netlab-defaults.yml` through `defaults.sources.extra`: [netlab tool](#netlab-tool).

<!-- nx_readme_not_shown -->
**What the page does not show on a live lab:** a route-map result, a prefix-list deny, `next-hop-self`,
`update-source` or a duplicate BGP Router ID (two OSPF neighbors with the same router ID and no adjacency are shown).
The bundled collectors do not fill those fields
([see the full list](DATA-CONTRACT.md#fields-the-bundled-collectors-do-not-fill)); an adapter you write can.

## Other ways to try it

**Live example lab** — clone this repository and run `./xray.sh examples/q21-bgp-lp/q21.clab.yml` (q21 = example problem 21, a BGP Local Preference lab; [Quick start](#quick-start-run-a-lab-in-containerlab); `xray.sh` listens on `127.0.0.1` by default and has no login; see the [security notes](#security-notes)).

### ▶ Live lab — GitHub Codespaces

Needs a GitHub login · starts in about 2–3 minutes · runs a real 3-router FRR lab where you can change the config and watch the picture follow.

> **Before you start:** it runs on your own Codespaces quota (delete the codespace when you are done). The page is forwarded on port 8600; Codespaces keeps a forwarded port private to you (signed in to GitHub) unless you make it public — keep it private.

[![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://codespaces.new/rclab-dev/network-xray?quickstart=1)

**Try it in your browser** — the button starts a GitHub Codespace that deploys a 3-router FRR lab with containerlab and opens the X-Ray graph on port 8600 (about 2–3 minutes). Click any router to look inside it; shut an interface (`sudo docker exec clab-q21-bgp-lp-r1 vtysh -c 'conf t' -c 'interface eth2' -c 'shutdown'`) and the picture updates by itself in a few seconds.
- Uses your own Codespaces quota (personal accounts: 120 core-hours/month free; this demo asks for a 4-core machine, so about 30 hours of it a month). **Delete the codespace when you are done.**
- Container-based nodes only (FRR etc.) — Codespaces has no nested virtualization.

**Next:** [your own containerlab lab](#quick-start-run-a-lab-in-containerlab) · [netlab](#netlab-tool) · [what it supports](#scope--maintenance)

**Live hosted lab with hints and explanations:** The same X-Ray runs on RouteCrushLab — [try Q21 (the same BGP problem) as a guest](https://routecrushlab.com/lab/tl/q21?try=guest&lang=en&ref=oss) (no sign-up; the lab is ready in under a minute).

## When to use

- **Use it when** you run **FRR**, **Nokia SR Linux** or **Cisco IOS-XE (IOL)** routers in **containerlab** or **netlab** (or IOS routers in a **Cisco CML2** lab, with `cml-xray.js` — tried on CML 2.11 with IOL) and want to see, from the routers' current state, *why* BGP chose a path or *why* an OSPF adjacency is not Full (OSPFv2 on all three; on FRR, OSPFv3 and VRFs too: the BGP table and the routing table of each VRF, one VRF at a time).
- **Not for:** production monitoring; checking configurations before deployment (that is [Batfish](https://www.batfish.org/) — it reads configs, network-xray reads live state); collecting and querying state across many devices over time (that is [SuzieQ](https://github.com/netenglabs/suzieq) — tables of state; network-xray draws one router's decision); modelling a production network from its LSDB / BGP feeds and simulating failures (that is [Topolograph](https://github.com/Vadims06/topolograph) — a model of the network; network-xray reads a lab's routers as they are now); devices other than FRR / SR Linux / Cisco IOL, or in CML the IOS node types listed in the CML section (they appear in the topology, but are not read). Not read yet, even on those three: the IPv6 BGP table, IS-IS, EVPN, and VRFs on IOL. A `bridge`, `ovs-bridge` or `host` node with links is drawn as a node of its own (there is no router in it to read), so routers on a shared LAN behind it appear linked to the bridge, not to one another.
- **What it reads** (read-only commands; the collector changes nothing. Only the example labs (their `exec:` lines), `xray.sh` and the `run.sh` in a release folder, right after deploying, restart FRR in a router whose FRR did not come up — see Troubleshooting):
  - FRR, through `docker exec <node> vtysh -c '…'`: `show ip bgp vrf all json` (for each path: `bestpath` and `selectionReason` — the winner and FRR's own reason — plus `locPrf`, `weight`, `path` (AS path), `origin`, `metric` and the next hop; the Best-Path Decision panel lines the candidates up on these), `show ip bgp vrf all summary json`, `show ip ospf vrf all neighbor json`, `show ip ospf vrf all interface json`, `show ip route vrf all json`, `show interface json`, `show running-config` (an FRR that does not answer `vrf all` in JSON is read with the plain command; the configuration is read only to see which protocols are configured, the BGP AS number and the configured static routes, and its text is not saved in the state or sent to the page; only with `--policy-config` / `XRAY_POLICY_CONFIG=1` are the BGP / OSPF policy names and prefixes (route-maps, prefix-lists) kept as `policy_config`, for `explain_plan` - never a password, key, description or community); OSPFv3 on routers with `router ospf6`: `show ipv6 ospf6 vrf all neighbor json`, `show ipv6 ospf6 vrf all interface json`, `show ipv6 route vrf all json`. On a router with VRFs, the Routing table and the BGP Table show one VRF at a time: use the VRF buttons above them to switch (the management VRF `mgmt` gets no button). The IPv6 BGP table is not read.
  - netlab `validate:` tests use the same per-prefix check as `netlab validate` (`show bgp ipv4 unicast <prefix> json`), where the winner is `bestpath.overall`.
  - SR Linux: `sr_cli 'info from state … | as json'`.
  - Cisco IOS-XE (containerlab kind `cisco_iol`), over SSH: plain-text `show` commands — see [Cisco IOS-XE (IOL)](#cisco-ios-xe-iol).

<!-- nx_readme_which_routers -->
**Which routers it reads:**

| Router (containerlab kind) | Read through | OSPF | BGP |
|---|---|---|---|
| FRR (`linux`, FRR images) | `docker exec … vtysh` | ✓ (OSPFv2; OSPFv3 too) | ✓ (IPv4) |
| Nokia SR Linux (`nokia_srlinux`) | `docker exec … sr_cli` | ✓ | ✓ |
| Cisco IOS-XE IOL (`cisco_iol`) | SSH `show` | ✓ | ✓ |
| Arista cEOS, Juniper, Linux hosts, … | — | drawn, not read ([FAQ](docs/faq.md#what-happens-with-a-vendor-it-does-not-read-arista-ceos-juniper-linux-hosts-)) | |

The IPv6 BGP table is not read.

<!-- nx_readme_checked_versions (2026-10-28) -->
**Tested with** (only these versions have been tried; others may work):

| | Versions |
|---|---|
| containerlab | 0.81.0 and 0.82.0 (host) · 0.83.0 (inside the image) |
| FRR | 8.4 (the example labs, pinned) · 10.7.1 (netlab 26.10's default) |
| SR Linux | 26.3.3 (read by network-xray, containerlab). 26.7.2 appeared only as the device under test in netlab's BGP tests; network-xray read its FRR neighbors, not the SR Linux itself |
| Cisco IOL (IOS-XE) | 17.18.02 (containerlab `cisco_iol`, image built with vrnetlab) |
| netlab | 26.10 |
| Node.js | 18 and 24 (for `xray.sh` / the collector without the image; the tests run on both, and CI and the image use 24) |

<a id="maintenance-policy"></a>
Issues and ideas are very welcome: open one with the raw output and I'll make the fix here, and the release notes name you (unless you'd rather not be named). The code keeps a single author so the license stays simple, so pull requests aren't merged; a pull request is still a fine way to show an idea.
Released versions stay MIT, and forks are welcome.

**Walkthrough:** [See why BGP picked that path — a browser X-ray for your containerlab lab](https://dev.to/routecrushlab/see-why-bgp-picked-that-path-a-browser-x-ray-for-your-containerlab-lab-3e) (dev.to)

**See *why* a router chose its path.** `network-xray` turns a router's live state (`show` / JSON) into a picture of the forwarding decision — which route won, which lost, and why. The gallery pages (below) are zero-install, browser-only.

Under the hood the drawing is a plain-JS library (`xray-core.js`) you can also embed in your own page — see [Embed the engine](docs/embed.md#embed-the-engine).

It is **descriptive**, not a simulator: it draws the state your feed reports. And it is
**vendor-neutral** in its state shape — the fields it draws are standard `show`-command concepts. FRRouting,
**Nokia SR Linux** and **Cisco IOS-XE (IOL)** are implemented today (a mixed lab renders uniformly).
Other NOSes (Arista, Junos, …) would need their own collector that maps their `show` output to the same
state shape (see [DATA-CONTRACT.md](DATA-CONTRACT.md)); the IOL collector is a worked example.

**Status:** network-xray supports containerlab and netlab with FRR, SR Linux and Cisco IOL (IOS-XE), and Cisco CML2 labs with `cml-xray.js` (tried on CML 2.11 with IOL).

**Not a config verifier.** network-xray reads **live state** (`show` / JSON = the state the device reports) to show *why* a
router decided as it did — it is **not** a config checker. For pre-deployment simulation from config
(intent), use **Batfish**. Different input (state vs config), different question.

**On CLI parsing.** CLI parsing is best-effort and version-fragile; the robust path is **structured
input** (`show … json`, or the collector reading device state directly — the FRR collector already
reads `vtysh … json`). Screen-scraped CLI is a convenience fallback — **for a vendor or version it does not read,
please open an issue with the raw output (`show … json`) attached as a fixture**.

## Why

I learned to think about networks by drawing them. At an ISP support desk I'd take what a customer
described over the phone — what connects to what — and turn it into a topology diagram I could reason
about and ask others about. Later, while learning routing protocols myself, I drew a different kind of
diagram: what's happening *inside* a router as OSPF/BGP do their thing. Both taught me the same lesson —
a picture in your own head is worthless if the person you're talking to can't see the same one. X-Ray is
those two diagrams turned into a tool: the topology at a glance, and a look *inside* the
router at the forwarding decision (the deepdive).

<!-- nx-how-it-works-20261107 -->
## How it works

```text
 lab (containerlab / netlab)          network-xray (on the lab host, or in the image)         browser
+-------------------------+          +--------------------------------------------+          +------------------------+
| FRR        docker exec, |<--read---| collector (clab-xray-collect.js)           |          | the page               |
|            vtysh show   |          |  every 1 s with xray.sh, 2 s in the image  |          | xray-graph-nextui.html |
| SR Linux   docker exec, |<--read---|  (Cisco IOL: every 10 s)                   |          |  (the default)         |
|            sr_cli info  |          |  writes xray-states.js                     |          |                        |
| Cisco IOL  SSH, show    |<--read---|     and xray-states.sig.js                 |          | every 1 s: GET         |
+-------------------------+          |                                            |   HTTP   |  xray-states.sig.js;   |
                                     | containerlab graph = static file server    |<---------|  if it changed: GET    |
                                     |  :8080 (xray.sh) / :8600 (image)           |    GET   |  xray-states.js        |
                                     +--------------------------------------------+          +------------------------+
   scripts/xray-query.js and the MCP server read the same state files from disk (no router, no network).
   Arrows point from the side that asks; the answer flows back.
```

- The collector never changes a router: it only reads (`show` on FRR and Cisco IOL, `info from state` on SR Linux; Cisco IOL
  every 10 s with both `./xray.sh` and the image). It writes `xray-states.js` and `xray-states.sig.js` next to the page.
- The page is static files served by `containerlab graph`; the browser asks for them with ordinary HTTP GET. There is no
  WebSocket and no push: the page reads the small `.sig.js` every second (the simpler `xray-graph.html`: every 3 s) and loads
  `xray-states.js` only when it changed.
- `./xray.sh` runs the collector and `containerlab graph` on the lab host; the image (`docker run`, the netlab tool) runs both
  inside one container, and `:8600` is the port it publishes on the lab host (`-p 127.0.0.1:8600:8600`). With the image the
  state files are inside the container: from the host, `curl http://localhost:8600/static/xray-states.js`. That file is
  JavaScript for the page (`window.LIVE_STATES = {…};`); for JSON, give it to `node scripts/xray-query.js state <file>` (JSON is
  the default output) or to the MCP tools. The image also
  reads each router's running configuration every 30 s to choose OSPF or BGP (`show running-config` / `sr_cli 'info from
  running …'`, read-only; Cisco IOL from the last collected state, no second login).
- Viewing a lab only reads the routers; it never changes them. Only starting a lab can (it restarts FRR that did not come up): see [Read-only](#read-only) below.

<a id="read-only"></a>
### Read-only: what it means, and the exceptions <!-- nx-readonly-20261108 -->

network-xray reads; it does not configure. "Read-only" means the commands are fixed in the source: `show` on FRR and
Cisco IOL (on IOL also `terminal length 0` / `terminal width 0`, which set only its own SSH session), `info from state` / `info from running` on SR Linux, and `show running-config` on FRR for the image's 30 s
check. Nothing on the router side enforces that (there is no allowlist), and the login it uses may be allowed to do more:
the limit is the code. The exceptions, all on purpose:

- **Starting a lab:** `./xray.sh` and a release's `run.sh`, right after deploy, restart FRR (`watchfrr.sh restart all`,
  at most 3 times) in a router whose FRR did not come up. The configuration is not changed. `--attach` skips this, and
  viewing a lab never does it.
- **Logins:** Cisco IOL is read over SSH with containerlab's default login (`admin` / `admin`, or `NX_IOS_USER` /
  `NX_IOS_PASSWORD`); it does not type `enable`. For the same reason `cml-xray.js` needs a user with privilege 15 in a
  Cisco CML lab.
- **The CML jump host:** if nx-jump's configuration still says `<your public key>`, `cml-xray.js` writes the public key of
  `NX_JUMP_KEY` into it and stops, wipes and starts nx-jump. When nx-jump has gone away after the routers had been read (no
  router read for 3 minutes and nothing on its port 22), it stops and starts nx-jump, at most once an hour and not with
  `--jump` or `--console`. These are its only changes to the lab (the routers keep running);
  its other CML API calls are reads (GET, and the login).
- **`--console` (CML, off by default):** types `enable`, `terminal length 0` and the `show` commands on the CML consoles,
  so they appear on the console you use. A console whose log has not changed for `--quiet-wait` (default 60 s) and does
  not end with a prompt (a router nobody has pressed Enter on since it booted) first gets one return, to show the prompt;
  a console whose log is changing (someone is on it) is not touched.
- **Files on your machine:** the collector writes `xray-states.js` and `xray-states.sig.js` next to the page; the netlab
  tool writes `network-xray.json` (it holds the lab's passwords; `netlab down` removes it).
- **Nothing is sent anywhere else:** no telemetry, no analytics, no account. The "Powered by RCL" link in the DeepDive and
  the routecrushlab.com links in this README are ordinary links with `ref=` / `utm_` tags, so the site can count visits
  that came from here; nothing is sent until you click one. Every connection is listed in [docs/network.md](docs/network.md).

### What the router reports, and what network-xray works out

| On the page | Where it comes from |
|---|---|
| Neighbors, sessions, routes, the routing table | Reported by the router (`show … json`, `info from state`, IOS `show`) |
| Which BGP path won | Reported by the router (its `>` mark or `best: true`); network-xray never picks one |
| Why it won: Weight, LocPref, AS path, Origin, MED, eBGP over iBGP | Worked out by network-xray from the collected attributes (eBGP over iBGP only when the collector recorded how each path was learned) |
| A tie past those | FRR's own `selectionReason`, marked "(FRR)"; with no stored reason, "a step the table does not show", without naming one |
| Why it won on Cisco IOL | Worked out by the collector from the printed columns (IOS prints no reason); the panel says it is inferred |
| IGP metric, router ID, cluster list | Not compared |

The MCP `why_path` tool gives the same split in `reason_source` (`device` = the router reported it, `derived` = the IOS-XE
collector worked it out from the printed columns, `comparison` = network-xray compared the attributes, `null`); the CLI
`xray-query.js why` returns the stored `reason` with a `reason_source` that says where it came from (or `reason: null` and a `note`). More in
[docs/dev/likely-questions.md](docs/dev/likely-questions.md) (§14).

## See it

**Why one BGP route wins — and the picture follows live.** r1 hears `8.8.8.0/24` from two upstreams, r2 and r3, and
gives each path a different Local Preference on the way in (an inbound route-map on r1). Open r1: the BGP table shows both candidates and a **Best-Path
Decision** panel that explains *why* the winner won (LocPref) — then change the LocPref on the running
lab and the best path flips **in place, no reload** (in the GIF below, recorded on the q21 example: via r3 at 100 ⇄ via r2 at 150). X-Ray re-reads the
real FRR state and redraws — it's *descriptive*, not a simulator. **The winner is always the path the router itself marked best** (FRR's `bestpath`, the `*>` line on Cisco IOL, SR Linux's `best-route`); the panel finds the reason by lining the candidates up on the attributes in order (Weight, Local Preference, AS path, origin, MED), and where those do not decide it shows FRR's own `selectionReason`; when no reason is stored, it says a step the table does not show decided it and does not name one. The later steps (eBGP over iBGP, IGP cost to the next hop, router ID, cluster list) are not compared, and MED only between paths from the same neighbor AS. network-xray never re-runs the decision or picks a different winner. Or open the recorded, no-install
version: [Best-Path Decision demo](https://rclab-dev.github.io/network-xray/demo/index-bgp-lp.html):

![BGP Best-Path Decision, recorded — 8.8.8.0/24 is heard from two upstreams; change the LocPref and the best path flips in place with no reload (via r3 at 100 ⇄ via r2 at 150) — X-Ray re-reads the real FRR state and redraws. Recorded from a real FRR/containerlab lab](docs/bgp-best-path-live.gif)

**The same in one script:** `bash scripts/demo-locpref-flip.sh` deploys the q21 lab, changes one Local Preference on r1 and prints the winner and the reason before and after (it shows the answer of q21). A real run: [docs/demo-locpref-flip.md](docs/demo-locpref-flip.md).

**Also a recorded OSPF lab** — OSPF goes Full (green tunnels, LSDB sync indicator), a link drops and a router is isolated
(route lost, packet dropped), then it recovers and re-converges:

![OSPF adjacency goes Full, a link drops and the route is lost, then it recovers — recorded from a real FRR/containerlab lab](docs/ospf-fail-recover.gif)

**Inside the router — the DeepDive cylinder** (an OSPF adjacency at Full: hello, LSDB sync indicator based on neighbor state, the reported installed route):

![Inside the router — the DeepDive cylinder](docs/deepdive.png)

**▶ Paste reported state — no install:** paste a router's `show` output → it draws the topology, then click a
router to look inside. **<https://rclab-dev.github.io/network-xray/>** (or jump straight to
[paste-your-output](https://rclab-dev.github.io/network-xray/frr-paste.html)).

**▶ Watch a recorded lab converge & recover** — frames captured from a running FRR/containerlab lab,
replayed in the browser with no backend (steady → link down / router isolated → re-forms → converged):
**[Best-Path Decision](https://rclab-dev.github.io/network-xray/demo/index-bgp-lp.html)** (eBGP: competing LocPref → why one path wins) ·
**[OSPF replay](https://rclab-dev.github.io/network-xray/demo/)** ·
**[BGP replay](https://rclab-dev.github.io/network-xray/demo/index-bgp.html)** (eBGP sessions, AS-paths, BGP table).

<!-- nx_readme_quickstart (2026-10-07) -->
## Quick start: run a lab in containerlab

![Recorded quick start (recorded with the old name demo.sh): git clone, ./demo.sh, open the browser, click a router, Ctrl-C and destroy](docs/quickstart.gif)

**You need:** Linux (or Windows with **WSL2** — [WSL2 guide](docs/windows-wsl2.md) — or a Linux VM) · **Docker** · **[containerlab](https://containerlab.dev/install/)** · **Node.js 18+** · about **2 GB of free memory** (each FRR router is a small container; measured with `docker stats` on FRR 8.4: about 20 MB per router, and the network-xray container about 30 MB between reads and, while it reads the routers (one Node.js reader per router), up to about 110 MB with 3 routers and 260 MB with 10; a memory limit on the container should be above that peak, e.g. `docker run --memory 300m` or `deploy.resources.limits.memory: 300m` in compose for up to 10 routers) · your user can run `docker` without `sudo` (the `docker` group: [how](docs/troubleshooting.md#docker-socket-permission)).

**Which way?** **First time? To try an example lab, use `xray.sh` below:** it deploys the lab and serves the page on port **8080**. To look at a lab that is **already running**, use the `docker run` line at the top (port **8600**) instead — `xray.sh` deploys the lab again (`containerlab deploy --reconfigure`), which wipes anything you changed by hand (or run `./xray.sh --attach <lab.clab.yml>`, which graphs the running lab without redeploying it). A problem downloaded from Releases runs with its own `run.sh` (port **50080**).

> **Before you start:** use a lab machine — containerlab runs with `sudo`. `xray.sh` serves the page on this machine only (`127.0.0.1`, port 8080 by default). To open it from other machines, add `--bind 0.0.0.0`; the page has no login, so anyone who can reach the machine can then see the lab — keep it on a trusted network. `--interval <seconds>` reads the routers less often (default 1). [More](#security-notes)

```bash
git clone https://github.com/rclab-dev/network-xray.git
cd network-xray
./xray.sh --check examples/q21-bgp-lp/q21.clab.yml   # optional: check docker, containerlab, node, the port and the lab (starts nothing)
./xray.sh examples/q21-bgp-lp/q21.clab.yml     # deploy -> keep collecting -> serve the graph
```
`xray.sh` was called `demo.sh` before; `./demo.sh` still works (it runs `xray.sh`).

1. Wait for `==> open  http://<this machine>:8080/` (the first run pulls the FRR image — this can take a few minutes).
   Stuck or failing (Docker Hub rate limit, Docker permission, port in use)? See [FAQ / Troubleshooting](#faq--troubleshooting)
   and [docs/troubleshooting.md](docs/troubleshooting.md).
2. Open **http://localhost:8080/** (from another machine: run it with `--bind 0.0.0.0`, then `http://<host-ip>:8080/`).
3. The **problem** is the band at the top (English / 日本語 toggle at the top right). Below it: the **topology view** (the whole lab) — click a router to open its **DeepDive** (Routing Engine, Routing table, BGP Table / LSDB, Best-Path Decision).
4. Fix the lab in a router's shell — the picture follows within a few seconds:
   ```bash
   docker exec -it clab-q21-bgp-lp-r1 vtysh
   ```
5. Compare with the solved version: stop (Ctrl-C) and run `./xray.sh examples/q21-bgp-lp-solved/q21.clab.yml`.
6. Clean up: Ctrl-C, then `sudo containerlab destroy -t examples/q21-bgp-lp/q21.clab.yml --cleanup` (if you also started the solved version: `sudo containerlab destroy -t examples/q21-bgp-lp-solved/q21.clab.yml --cleanup`).

**More labs:** `examples/` has 21 problems (q1–q21, OSPF / BGP / static) plus one BGP best-path sample, each with a broken version and a `-solved` version, and a README (the problem, how to check it, how to start and stop). Run any of them the same way: `./xray.sh examples/<problem>/<file>.clab.yml`.
No git? Download one problem as a folder from the **[Releases](https://github.com/rclab-dev/network-xray/releases/latest)** page and run `./run.sh` in it (opens on :50080).

**Your own problem:** put a `problem.json` next to your `*.clab.yml` (the problem text, the route to focus on, and a `check` that turns the band to **✓ Solved**) — the format is in [docs/problem-format.md](docs/problem-format.md).

**Labs started another way (e.g. with netlab):** `xray.sh` redeploys the lab, which would wipe the configuration netlab pushed, so don't use it there. Start the lab as usual (`netlab up`), then, in the lab folder, run the collector and the graph yourself:

> **Before you start:** the graph below binds to `127.0.0.1:8080`. If you change it to `0.0.0.0:8080` for remote access, it has no login — keep the machine on a trusted network. [More](#security-notes)

```bash
node <network-xray>/clab-xray-collect.js clab.yml <network-xray> bgp --exclude-mgmt --watch &
containerlab graph --topo clab.yml --template <network-xray>/xray-graph-nextui.html --static-dir <network-xray> -s 127.0.0.1:8080
```
> `--static-dir` serves every file in that folder. When it is your clone, keep `-s 127.0.0.1:…`; to open the page from other machines, use `./xray.sh --bind 0.0.0.0`, which serves only the page files.
Use `ospf` instead of `bgp` for an OSPF-only lab. For a lab with both OSPF and BGP, use `bgp`: it reads the OSPF neighbors too (the container and `xray.sh` choose this by themselves). `--exclude-mgmt` takes the management subnet from `clab.yml`. `<network-xray>` is the folder you cloned. Then open `http://localhost:8080/`. The path display is inferred from the routing table each router reports. To stop: Ctrl-C, then `kill %1` for the collector.
If a `problem.json` is left in `<network-xray>` (e.g. from an older `xray.sh`), remove it first (`rm -f <network-xray>/problem.json`): otherwise the previous problem's band shows on this lab. A lab without a problem has no band. <!-- nx_demo_pj_cleanup -->
Any topology `prefix:` works (no prefix, `clab`, `""`, `__lab-name` or your own word): the routers are found by the labels containerlab puts on their containers. Routers with no links are read too. <!-- nx_prefix_any -->
A node labelled `graph-hide` with no links (nrx's graphite web view, which hides itself from its own picture with this label) is left out, not shown as a node network-xray cannot read. <!-- nx_graph_hide -->

<a id="netlab-tool"></a>

> **Before you start (netlab tool / `docker run`):** the container is given the **Docker socket (root-equivalent on the host)** — lab machines only. Its page has no login: the `docker run` example below publishes it on this machine only (`127.0.0.1`), and the netlab defaults file does too. With netlab, `network-xray.json` holds the lab's values, passwords included, while the lab is up (with network-xray's `netlab-defaults.yml`, `netlab down` removes it). With `docker run`, `-p 127.0.0.1:8600:8600` (instead of `-p 8600:8600`) opens the page to this machine only. [More](#security-notes)

**netlab tool (Docker image):** network-xray also comes as a container that **netlab starts for you** next to the lab. In your netlab topology, add <!-- nx_netlab_tool -->
```yaml
defaults.sources.extra: [ <network-xray>/docker/netlab-defaults.yml ]   # the tool definition (netlab 26.10)
tools:
  network_xray:
```
The bundled defaults file publishes the page on the lab host only (`-p 127.0.0.1:8600:8600`). To open it from other machines, change that `-p` line in your copy of `docker/netlab-defaults.yml` to `-p 8600:8600`; the page has no login, so use it on a trusted network only. You can also pin the image there as `ghcr.io/rclab-dev/network-xray@sha256:<digest>` (the digest is in that version's release notes; a made-up one will not pull) (see the [release page](https://github.com/rclab-dev/network-xray/releases/latest)). [Security notes](#security-notes)

**In CI:** do not keep the lab folder (`network-xray.json` and netlab's own files) as a CI artifact; it holds the lab's passwords. Stop the lab with `netlab down --cleanup`.
On a shared machine, keep the lab folder readable by you only (for example `chmod 700 <lab folder>`); the network-xray container still reads it, as root.

In netlab the tool is named `network_xray` (underscore), because tool names are also used in environment variable names; the product, repository and image keep the name network-xray.
netlab 26.11 and later also have their own `network_xray` tool definition ([netlab's page](https://netlab.tools/extool/network_xray/)): there `tools: network_xray:` alone starts network-xray (graph and DeepDive). netlab's own definition publishes the page on all host interfaces; network-xray's defaults file above publishes it on 127.0.0.1 only. That definition does not write `network-xray.json`: the band where network-xray checks the `validate:` tests itself (below) does not appear — netlab's own results from `network_xray/validate.json` (below) still do — and a `network-xray.json` you write yourself is not removed by `netlab down`. For network-xray's own check, keep the `defaults.sources.extra` line above (its tool definition also removes the file on `netlab down`). <!-- nx_readme_builtin_tool -->
If your topology already has a `defaults.sources.extra` list (the BGP Labs do), add the file to that list instead of adding a second line. Then run `netlab up`: when the lab is configured, netlab starts `ghcr.io/rclab-dev/network-xray:1` and prints `Open http://localhost:8600/ in a browser on this host`. It finds OSPF / BGP by itself (and follows you if you add BGP later), and `netlab down` removes it. With the `multilab` plugin (`plugin: [ multilab ]`, `defaults.multilab.id: N`) each lab gets its own port, 8600 + N (the plugin is needed: without it the labs' management addresses clash). Checked as a netlab tool with FRR labs (ipSpace BGP Labs 3-rr, an OSPF example); SR Linux routers are read too (checked with containerlab). network-xray reads FRR, SR Linux and Cisco IOS-XE (containerlab kind `cisco_iol`): other devices (Linux hosts, cEOS, …) are drawn in the topology and their DeepDive says so. A router that is stopped or does not answer is drawn grey with the reason; one that stops answering keeps its last state, marked as old, and the rest of the picture keeps updating. <!-- nx_v105_readme -->
Without netlab (any running containerlab lab): `docker run --rm -v /var/run/docker.sock:/var/run/docker.sock -v "$(pwd)":/lab:ro -p 127.0.0.1:8600:8600 ghcr.io/rclab-dev/network-xray:1 --topo /lab/<lab>.clab.yml` (`<lab>.clab.yml` = the topology file in the current folder, e.g. `q21-bgp-lp.clab.yml`; the page opens on this machine only; use `-p 8600:8600` to open it to other machines) — the page has no login, so use a trusted network for remote access. You can pin the image as `ghcr.io/rclab-dev/network-xray@sha256:<digest>` (the digest is in that version's release notes; a made-up one will not pull) (see the [release page](https://github.com/rclab-dev/network-xray/releases/latest)). For the example labs (`examples/`) the problem band and **✓ Solved** show too (from the `problem.json` next to the topology); a lab without one has no band. The image is built for linux/amd64 and linux/arm64.
If `netlab up` says the lab is already running, a lab with the same name is still up from another folder (`netlab status --all`): run `netlab down` there first.

**netlab validate tests on the page:** if the lab has `validate:` tests (the ipSpace BGP Labs do), the page shows them as a band above the graph — "3 / 12", one line per test (done = green ✓), **✓ Solved** when all pass — and colours the BGP session or the router a failing test is about. network-xray judges the tests itself every few seconds (FRR routers, `bgp_neighbor` and `bgp_prefix`, using the checks and messages of netlab's FRR rules for those two tests), so the band follows you while you configure. Tests it does not read (ping, OSPF, `show`/`valid`, other devices) stay grey and keep ✓ Solved off — run `netlab validate` for those. Right after the lab starts the band waits instead of judging too early (these waits are network-xray's own, so for a short time its verdict can differ from `netlab validate`): no ✓ Solved for 60 s, a check that a route is *not* there waits until the router's BGP sessions have been up for 30 s (or the test's `wait:`), and ✓ Solved needs all checks to keep passing for 20 s. BGP Labs: use a copy from 2026-10-15 or later (bgplab commit 02b8860) — with an older copy `netlab validate` cannot run the tests that use `bgp.originate` on netlab 26.x. <!-- nx_v105_readme_final --> The tool definition makes `netlab create` / `netlab up` also write `network-xray.json` (the lab data the tests refer to) for this. While the lab is up, that file holds what netlab writes about the lab, passwords in the topology included (it is not shown on the page); `netlab down` removes it — stop the lab with `netlab down` (not only `docker kill` or a power-off), or delete the file yourself. If `netlab up` fails part-way, the tool's clean-up does not run either: delete `network-xray.json` yourself. <!-- nx_review_1017 --> <!-- nx_netlab_validate -->

<!-- nx_netlab_json -->
**netlab's results come first:** if the lab folder has `network_xray/validate.json` (the output of `netlab validate --format json`, netlab 26.11 or later), the band shows those results as they are — netlab's own verdict, in netlab's words, for every test kind and every device, under "netlab validate results" with how old the results are. When the file gets old, the band stays and is dimmed, with its age shown. Only without the file does network-xray check the `bgp_neighbor` / `bgp_prefix` tests itself (above) — a guide while you configure, not netlab's verdict. network-xray does not run `netlab validate`. With netlab 26.11 or later, netlab's `network_xray` tool keeps the file up to date: `tools: { network_xray: { validate: True } }` runs it every `validate_interval` seconds (default 30) while the lab is up ([netlab's page](https://netlab.tools/extool/network_xray/#validation-results)). This only helps when the topology has `validate:` tests: without them there are no results for the band to show. Otherwise run it yourself in the lab folder, for example: `mkdir -p network_xray; while sleep 30; do netlab validate --format json > network_xray/validate.json.tmp && mv network_xray/validate.json.tmp network_xray/validate.json; done` (each run logs in to the devices, which is heavy on a large lab: pick the interval yourself).

**Rows in the graph:** a netlab lab opens with its routers in rows — top row = groups named like `provider` / `isp*` / `spine(s)` / `external`, bottom row = `leaf(s)` / `customer(s)` / `host(s)` …, the rest in between (`external` is looked at last: in the BGP Labs it means "pre-configured", so a customer router in it can land on top — set the rows as below). To set the rows yourself, give nodes containerlab's `graph-level` label (1 = top row; it wins over the group names): in netlab `nodes.s1.clab.labels: { graph-level: 1 }` (only with this repository's tool definition — the `defaults.sources.extra` line above — which allows `clab.labels`; without it netlab stops at that line), in a containerlab topology `labels: { graph-level: 1 }` under the node. Horizontal / Vertical re-arrange the rows; nodes you drag keep their place in this browser. <!-- nx_netlab_tiers -->
<a id="security-notes"></a>
**Note:** the container reads the routers with `docker exec … vtysh -c 'show …'` on FRR, `sr_cli 'info from state …'` on SR Linux and SSH `show` commands on Cisco IOS-XE (IOL) (read-only commands, it changes nothing), but it is given the **Docker socket, which is root-equivalent on the host** — run it only on a lab machine. The `docker run` examples publish port 8600 on this machine only (`127.0.0.1`); the netlab defaults file does too. If you publish it more widely, anyone who can reach the port can see the lab's state without a login — use a trusted network.

**Security notes:** anyone who can use the Docker socket (the `-v /var/run/docker.sock` mount, or membership in the `docker` group) can run anything as root on the host. The page has no login: with `docker run` publish it as `-p 127.0.0.1:8600:8600` (this machine only), and with `containerlab graph` use `-s 127.0.0.1:8080` unless others must see it. For Cisco IOS-XE the collector does not check SSH host keys (lab routers get new keys on every deploy) — use it on the lab's management network only; the password comes from `NX_IOS_PASSWORD` and is not printed or written to the state. The collectors take names from the topology as data only (no shell; a name that is not a plain name is left out) and write only `xray-states.js` into the output directory; their per-node temporary files are in a directory only your user can open.

<a id="where-the-page-listens"></a>
**Where the page listens.** Every way of starting it keeps the page on this machine unless you open it, and none has a login:

| Started with | Port | Listens on by default | To open it to other machines |
|---|---|---|---|
| `./xray.sh <lab.clab.yml>` or `./xray.sh --attach <lab.clab.yml>` | 8080 (the second argument changes it) | `127.0.0.1` | `--bind 0.0.0.0` |
| `docker run … -p 127.0.0.1:8600:8600` (also `xray.clab.yml` for the VS Code extension) | 8600 | `127.0.0.1` (the `-p` / `ports:` line) | `-p 8600:8600` |
| The netlab tool (`docker/netlab-defaults.yml`) | 8600, plus the multilab id | `127.0.0.1` | change `-p` in your copy to `-p 8600:8600` |
| `./run.sh` in a release folder | 50080 (`PORT=`) | `127.0.0.1` | `BIND=0.0.0.0 ./run.sh` |
| `containerlab graph … -s 127.0.0.1:8080` by hand | the one you give `-s` | the one you give `-s` | `-s 0.0.0.0:8080` |
| CML: `node cml-xray.js` | 8710 (`--port`) | `127.0.0.1` | `--listen 0.0.0.0` |
| The compose demos (`demo/compose-*`) | 8080 | `127.0.0.1` | `"8080:8080"` in `compose.yml` |

<!-- nx_readme_vscode (2026-11-09) -->
### Open it from the containerlab VS Code extension

The [containerlab VS Code extension](https://marketplace.visualstudio.com/items?itemName=srl-labs.vscode-containerlab) can open a running node's published port in the browser (the node's **Open Port in Browser** action). To use it, run network-xray as a one-node lab of its own next to the lab's topology file: the lab you watch is not redeployed, and its graph shows only its own nodes. Save this as `xray.clab.yml` in the lab folder (put your topology file in place of `q21.clab.yml`; the `name:` must not be the lab's own name):

```yaml
name: q21-bgp-lp-xray
topology:
  nodes:
    xray:
      kind: linux
      image: ghcr.io/rclab-dev/network-xray:1
      cmd: --topo /lab/q21.clab.yml
      binds:
        - /var/run/docker.sock:/var/run/docker.sock
        - .:/lab:ro
      ports:
        - 127.0.0.1:8600:8600
```

When the lab is up, run `sudo containerlab deploy -t xray.clab.yml`, then use **Open Port in Browser** on the node `xray` in the extension (for a lab on this machine it opens `http://localhost:8600`; over Remote SSH, VS Code forwards it). `sudo containerlab destroy -t xray.clab.yml --cleanup` removes only the viewer; the lab keeps running. It is the same container as the `docker run` line above: it is given the Docker socket (root-equivalent on the host, lab machines only), and `127.0.0.1:8600:8600` keeps the page on this machine ([Security notes](#security-notes)). Checked with containerlab 0.83.0 (example q21: the page and the routers' state).

The containerlab Web app has the same action (the node's **Open Browser** in its explorer), and so does the extension when it is connected to a remote lab host, but they open the port on the name of the lab host they are connected to (`http://<lab host>:8600`), so with `127.0.0.1:8600:8600` the page opens only in a browser on the lab host itself. To open it from another machine, publish `8600:8600` instead (the page has no login: a trusted network only).

<!-- nx_readme_iosxe (2026-10-29 / 2026-10-30) -->
## Cisco IOS-XE (IOL)

network-xray reads **Cisco IOS-XE** routers in containerlab too: nodes of kind `cisco_iol` go to `clab-iosxe-collect.js`, which logs in
over SSH, runs read-only `show` commands and builds the same state as for FRR — the same DeepDive, Best-Path and topology views, and a lab
can mix FRR, SR Linux and IOL. Example labs: `examples/q5-ospf-iol`, `examples/q15-bgp-ospf-static-iol`, `examples/q21-bgp-lp-iol` (each with a
`-solved` version).

- **No image is included.** network-xray does not ship the IOL binary or a built image — obtain IOL under your own Cisco license, build a
  container image with [vrnetlab](https://containerlab.dev/manual/kinds/cisco_iol/), and put its name on the `image:` line of your `kind: cisco_iol` nodes.
- **Login:** containerlab's defaults (`admin` / `admin`); set `NX_IOS_USER` / `NX_IOS_PASSWORD` if yours differ. The password is handed to ssh
  through an askpass file, never on the command line.
- **What is read** (plain text, every 10 s by default — change it with `NX_IOS_INTERVAL` (seconds)): `show ip ospf neighbor`, `show ip ospf interface` (brief and full),
  `show ip interface brief`, `show ip route`, `show ip bgp summary`, `show ip bgp`, `show ip protocols`, `show bridge-domain`, `show vrf`. ECMP routes, unnumbered
  interfaces (`ip unnumbered Loopback0`) and OSPF on a bridge-domain interface (`BDI`, shown as e.g. `Ethernet0/2 (BDI500)`) are read.
  **VRFs are not read yet** — only the global routing table is read, so routes and neighbors inside a VRF are not shown; a lab with VRFs is told so, with their names (from `show vrf`; the management VRF is ignored).
- **When something cannot be read** (output cut by `--More--`, a command the image does not know, an empty answer, a line no parser understands) the state carries
  `parse_warnings` and the page shows how many — it does not guess.
- **Differences from FRR you will see:** IOS's `show ip route` lists only the chosen routes, so the routing table has no "candidate" rows.
  A shut-down OSPF interface is drawn red, and the OSPF heading counts only the interfaces that are up.
- In containerlab, only `cisco_iol` has been tried on a real lab; other IOS-XE kinds (`cisco_c8000v`, `cisco_csr1000v`, `cisco_cat9kv`) are not read yet. (In CML, `cml-xray.js` sends more IOS node types to the same reader — see [Cisco CML2](#cisco-cml2-cml-free-works).)

## Cisco CML2 (CML-Free works)

Already have a lab in **Cisco Modeling Labs** (CML2, including the free CML-Free)? Open it in network-xray — no containerlab, no docker. The same lines work in PowerShell (Windows), Terminal (macOS) and Linux:

```bash
git clone https://github.com/rclab-dev/network-xray.git
cd network-xray
node cml-xray.js --setup                                  # once: CML's address and user, its certificate, your key
node cml-xray.js --check --lab "<the lab's title in CML>"  # what to fix, if anything, one line each
node cml-xray.js --lab "<the lab's title in CML>"          # asks CML's password, then open the page
```
`<...>` marks a value of your own: replace it, angle brackets included, and keep the quotes around it.
Start the lab in CML first, then open **http://127.0.0.1:8710/**. The view fills in as the routers finish booting: expect 1–3 minutes after the start (each IOS router makes its SSH key while it boots); cml-xray keeps trying until they answer. Stopping the lab in CML also stops cml-xray (or press Ctrl+C).

- **`--setup`** asks CML's address (like `192.0.2.10`, no `https://`) and user, shows the certificate CML gives with its fingerprint (compare it with CML, then keep it), and makes a key for the lab's jump host (`~/.ssh/nx_jump`, made readable by you only; it warns you if it cannot). It writes these places to `~/.network-xray/cml.json` and keeps **no password**: each run asks for it unless `CML_PASSWORD` is set.
- **`--check`** reads only. Each line is `ok` or `FAIL` with a number (`[C1]`..`[C9]`: CML answers, its certificate, the login, the lab, one lab with that title, started, its nodes up, nx-jump, your key) and, for `FAIL`, how to fix it.
- **Something does not work?** The [CML FAQ](docs/cml-faq.md) has the messages cml-xray prints as its headings, and each `--check` code ([C1]–[C9]) links to its answer. <!-- nx_cml_faq -->
- **The lab needs a small management network** for network-xray to reach the routers (below). `node scripts/cml-pack.js mgmt` adds it to your lab files ([docs/cml-pack.md](docs/cml-pack.md)).

<details><summary>Without <code>--setup</code>: the same values in the environment (scripts, CI)</summary>

```bash
# bash / zsh
export CML_HOST=<your CML address> CML_USER=<your CML user> CML_PASSWORD='<its password>'
export NX_IOS_USER=admin NX_IOS_PASSWORD=<the routers' password>          # default admin / admin
export NX_JUMP_KEY=~/.ssh/nx_jump                                         # its .pub next to it
node cml-xray.js --save-cert cml.pem          # once: saves the certificate CML shows and prints its fingerprint
export CML_CA_FILE=cml.pem                    # from now on only that certificate is accepted
node cml-xray.js --lab "<the lab's title in CML>"
```

```powershell
# PowerShell (Windows)
$env:CML_HOST='<your CML address>'; $env:CML_USER='<your CML user>'; $env:CML_PASSWORD='<its password>'
$env:NX_JUMP_KEY="$HOME\.ssh\nx_jump"
node cml-xray.js --save-cert cml.pem
$env:CML_CA_FILE='cml.pem'
node cml-xray.js --lab "<the lab's title in CML>"
```

The environment wins over what `--setup` kept.
</details> <!-- nx_cml_ease -->

- **What it does:** reads the lab's nodes and links from the CML REST API and serves the same graph + DeepDive page as for containerlab. It also writes `xray-states.json` next to `xray-states.js` in `--out` (the same document as for containerlab, for Grafana or a script; `--no-json` turns it off).
  The IOS nodes (`iol-xe`, `ioll2-xe`, `iosv`, `iosvl2`, `csr1000v`, `cat8000v`) are read over **SSH on the lab's management network** with read-only
  `show` commands (the same reader as IOL in containerlab) every 10 s (`--interval`). Other nodes are drawn but not read.
- **Your consoles stay yours:** nothing is typed on the CML consoles. Use them exactly as you would without network-xray. One SSH session per router
  stays open, so the router logs the login (`%SEC_LOGIN-5-LOGIN_SUCCESS` ...) once when cml-xray starts, not every round.
- **Read only:** it sends `show` commands and API GETs. It never configures a router. It changes the lab only on nx-jump: to put your public key into it
  (above, while it still says `<your public key>`), and to restart it when it cannot be reached - no router read for 3 minutes and nothing
  answering on the jump host's port 22, after the routers had been read - at most once an hour, and not with `--jump` or `--console` (the routers keep running; the page and the terminal say so).
- **Passwords** are taken from the environment only (never from the command line) and handed to ssh through a short-lived askpass helper.
- **Certificates:** CML's certificate is issued by CML itself for the name `cml-controller`, so a normal check fails. `--save-cert <file>` saves the
  certificate CML shows (nothing else is sent; compare the fingerprint with CML if you can), and `CML_CA_FILE=<file>` then accepts that one
  certificate only (a real CA in `CML_CA_FILE` is checked as usual). `--insecure` skips the check (only on a network you trust). Some security
  software looks into HTTPS and shows its own certificate: cml-xray then says who issued what it sees. Configure that software to allow the connection to CML; use `--insecure` only as a last resort.
- Port / address: `--port 8710`, `--listen 127.0.0.1` (this PC only; `0.0.0.0` to open it from another machine — by its IP address: the page
  answers to `localhost` and IP addresses only, and serves only its own files). The page has no login: with `0.0.0.0` anyone who can reach
  this PC can see the lab's state (the Pause button works from this PC only).

### Add a management network to a CML lab

How the management network and nx-jump look, and how to add them by hand: [docs/cml.md](docs/cml.md).

## FAQ / Troubleshooting

New to network-xray? Start with the [FAQ](docs/faq.md): what it reads, what it never does, how it differs from other tools, and security.
For a message you see in the terminal or on the page and what to do about it, see [Troubleshooting](docs/troubleshooting.md).

| Symptom | What to do |
|---|---|
| `containerlab: command not found` | Install it: <https://containerlab.dev/install/> (one line: `bash -c "$(curl -sL https://get.containerlab.dev)"`). |
| `permission denied` / asks for a password | containerlab needs root: `xray.sh` runs it with `sudo`. If your user is in the `clab_admins` and `docker` groups, run `SUDO= ./xray.sh …`. |
| `cannot reach Docker: permission denied on /var/run/docker.sock` | Your user cannot use the Docker socket: `sudo usermod -aG docker "$USER"`, then log in again. See [Docker socket permission](docs/troubleshooting.md#docker-socket-permission). |
| `address already in use` / `port 8080 is already in use` | Another graph is on 8080. Add a port: `./xray.sh <lab.clab.yml> 8081`, or stop the other one. |
| The page does not open from another PC | Run `./xray.sh` with `--bind 0.0.0.0`, use the machine's IP (`http://<host-ip>:8080/`), and allow the port in its firewall. On WSL2, open `http://localhost:8080/` from Windows. |
| The first start is slow | It pulls the FRR image once — **FRR 8.4** from Docker Hub `frrouting/frr`, pinned by digest so everyone runs the same build (moving to FRR 10.x from quay.io is planned). You can pull it beforehand: `docker pull frrouting/frr@sha256:990e83490108b686fd6df3b1cafa6bdbb2714acb00eedb9a89693946f46f45ce`. |
| The collector feels heavy on a large lab | Read the routers less often: `./xray.sh --interval 3 <lab.clab.yml>` (seconds; the default is 1). A slow or stopped router does not hold up the others: it keeps its last state (marked as not read on the default page, `xray-graph-nextui.html`) and is read again on the next round. The `docker run` / netlab container collects every 2 s by default; pass `--interval N` after `--topo …` to change it. `scripts/scale-bench.js` times the Node steps on synthetic labs of growing size. |
| `docker pull` fails with "toomanyrequests" / rate limit | Docker Hub limits pulls without a login, counted per IP address — a classroom or office behind one connection can hit it when many people start at once. Run `docker login` first (a free Docker account raises the limit). |
| `zebra is not running` / a router has no IP address or routes right after start | The example labs, `run.sh` (in a release folder) and `xray.sh` restart FRR by themselves when this happens (up to 3 times, also with a plain `containerlab deploy`). With packages from v1.0.0 / v1.0.1 or your own labs, restart it by hand: `docker exec clab-<lab>-<node> /usr/lib/frr/watchfrr.sh restart all`. Why: zebra sometimes crashes right after the container starts (in our tests a few in 100 router starts with FRR 8.4, sometimes without any message) and leaves the router without its IP addresses and routes. We have not traced the cause; it is not caused by anything you typed. |
| A router shows nothing / routes do not appear | Give it 30–60 seconds (OSPF/BGP need time to come up). If it stays empty, check `docker ps` (the router is running) and `docker exec -it clab-<lab>-r1 vtysh -c 'show running-config'`. Then ask the router directly: `docker exec clab-<lab>-r1 vtysh -c 'show ip bgp summary json'` (or `show ip ospf neighbor json`) — if that is empty too, the router has nothing yet; if it answers but the page stays empty, look at the log (`docker logs <network-xray container> 2>&1 | tail -30`: it names the containers it reads, `clab-<lab>-*`) and open an issue with both. |
| A previous lab is still running | `sudo containerlab inspect --all` lists the labs; `sudo containerlab destroy -t <lab.clab.yml> --cleanup` removes one. |
| WSL2 | Docker Desktop with the WSL2 backend (or Docker inside the WSL2 distro) is fine. Run everything inside the Linux shell, not in PowerShell. |
| My fix is gone after restarting the lab | A fix lives only inside the running containers. Redeploying the lab (`./xray.sh`, `containerlab deploy`) starts again from the broken config — and restarting only FRR inside a router can bring the original config back too, even after `write memory`. |
| A lab advertises a BGP default route (e.g. netlab), but `0.0.0.0/0` is not selected | In labs where the management interface brings its own default route, that route may beat the BGP-learned default. X-Ray infers the path from the routing table the router reports; management routes may be hidden by `--exclude-mgmt`. |

**Coming from Cisco IOS?** The example labs are FRR (Cisco IOL versions: `q5-ospf-iol`, `q15-bgp-ospf-static-iol`, `q21-bgp-lp-iol`). Common differences on FRR:

| Cisco IOS | FRR |
|---|---|
| `show ip interface brief` | `show interface brief` |
| `show ip protocols` | `show ip protocol` (the output differs) |
| `show run \| section …` / `\| begin …` | `show running-config \| include …` (no `section` / `begin`) |
| `router ospf 1` | `router ospf` (no process ID) |
| `network 10.0.0.0 0.0.0.255 area 0` | `network 10.0.0.0/24 area 0` (/length, not a wildcard) |
| `ip address 10.0.0.1 255.255.255.0` | `ip address 10.0.0.1/24` |
| `passive-interface eth1` (under the router) | `ip ospf passive` (under `interface eth1`) |
| `show cdp neighbors` / `show arp` / `show mac address-table` | not in FRR (it is routing software) |

## Try it live

The same X-Ray visualizations power **[RouteCrushLab](https://routecrushlab.com/?ref=oss&lang=en)** —
hands-on FRR network-troubleshooting labs you run in your browser to see *why* a
network behaves the way it does. No install, no signup.

→ **[Start with a BGP best-path lab (English, beta)](https://routecrushlab.com/lab/tl/q21?try=guest&lang=en&ref=oss)**
Two ISPs advertise the same route — watch why traffic takes the slow one, then fix it.

## Open the gallery locally

Open **`index.html`** in a browser — no build, no server, no install. (Or
`python -m http.server --bind 127.0.0.1` then `http://localhost:8000/`.)

## Embed it in your own page or tool

The engine, the single-node panel, the topology overlay, the containerlab graph template, Grafana, theming and
your own network: [docs/embed.md](docs/embed.md).

## Examples (the gallery)

Open `index.html` for the gallery, or open a page directly:

| Example | What it shows |
|---|---|
| **`frr-paste.html`** | Paste your own `show ip route` + `show ip ospf neighbor` → it reconstructs the topology and draws it. *Bring your own data, zero setup.* |
| **`bgp-paste.html`** | Paste your own `show bgp summary` + `show ip bgp` → it draws your eBGP neighbors, the session state, and the prefixes you learned; the cylinder shows the BGP processor + table. *Small eBGP, bring your own data.* |
| **`clab-paste.html`** | Paste a **containerlab** `.clab.yml` → it maps your lab's nodes & links to an X-Ray diagram (OSPF state, fault, DeepDive). *Small FRR labs: 2–3 nodes (link / path / triangle).* |
| **`srl-paste.html`** | Paste a **Nokia SR Linux** node's `info from state … \| as json` → it draws that node's OSPF/BGP DeepDive. *Same X-Ray view as FRR, from real `sr_cli` state.* |
| **`xray-graph.html`** | A **containerlab `graph --template`** drop-in: render your *live* lab as a topology view with no fixed limit on nodes or links (speed depends on lab size), then click any node for its X-Ray DeepDive. *See [containerlab graph template](docs/embed.md#containerlab-graph-template) below.* |
| **`ccna-ospf.html`** | Step the OSPF neighbor states (Down→Full) without booting a router. DeepDive shows hello, LSDB sync, and the route appearing at Full. (Shows the neighbor states described in RFC 2328 §10.1, except Attempt, which is used only on NBMA networks. Each step is a fixed example, not a running state machine.) |
| **`bgp-session.html`** | Step the eBGP FSM (Idle→Established) between two ASes. DeepDive shows the BGP processor and the session tunnel; at Established it learns `203.0.113.0/24`. (RFC 4271 §8.) |
| **`noc-live.html`** | Demo: wire `startPolling()` to a state feed; the view redraws when it changes. |
| **`failover.html`** | A redundant OSPF triangle: cut the shortest path → detour, cut the backup → isolation. |
| **`embed-example.html`** | The same triangle inside an iframe on an ordinary light page (`xray-embed.js` + `embed.html`): the page keeps its own look. |

## Query it from a script or an AI assistant

The JSON query, the MCP server (stdio), Cisco pyATS / Genie output and walkthroughs: [docs/query.md](docs/query.md).

## Scope & maintenance

- **Descriptive renderer, not a network simulator** — it draws the state you feed it; it does
  not compute routes or run protocols.
- **Routing, not Layer 2** — it reads interfaces, OSPF, BGP and the routing table. Layer 2 (STP, LACP / EtherChannel,
  trunks, VLANs) is not read. In a lab that is only switching, the page still names the protocol it was started with (e.g.
  "(ospf)") and the OSPF / BGP parts are empty: that is outside what it reads, not the state of the lab.
  HSRP, VRRP and NAT are not read either; on a CML lab, a router whose configuration uses them (or trunks / LACP / STP)
  gets a note above its DeepDive saying so.
- **Vendor-neutral via adapter** — map your router OS's `show` output to the documented shapes
  (`frr-parse.js` is the template; DATA-CONTRACT has the mapping).
- **Browser-only / private** — the paste demo sends nothing to a server.
- **Why `docker exec` and CLI / JSON (not gNMI or BMP)** — it reads each router the way you would by hand: `vtysh -c 'show … json'` on FRR, `sr_cli` on SR Linux, `show` over SSH on Cisco IOL. No agent or extra daemon is installed on the routers and their configuration is not changed, so the stock containerlab images work as they are. It only reads: `show` commands (and, on IOL, `terminal length 0` / `terminal width 0` for its own SSH session).
- **Sized for labs** — made for lab-sized topologies, not for full Internet routing tables. On synthetic FRR labs (`scripts/scale-bench.js`, one run on Node 24, one core of an older desktop PC), the Node side of one round (parse every router's JSON and merge it into one state file) took about 6 ms for 10 routers, 75 ms for 50, 240 ms for 100 and 1 s for 200. Reading each router with `docker exec` comes on top of that and depends on the machine.
- **Minimal maintenance / single maintainer:** see the [policy after Tested with](#maintenance-policy).

## License

[MIT](LICENSE) — Copyright (c) 2026 RouteCrushLab (@routecrushlab).

Third-party: the NeXt UI view bundles the NeXt UI Toolkit (EPL-1.0) — see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

The DeepDive shows a small "Powered by RCL" link in its bottom-right corner. You're free to remove it (MIT): add `.rcl-fb-badge { display: none !important; }` to your page's CSS, or delete the `_xrayEnsureFbBadge()` call in `xray-core.js`.

---

# 日本語

**rclab-dev/network-xray** — containerlab と netlab のラボのルータが、なぜ今の状態なのかを、人と AI エージェントに説明する道具です: 各ルータがどの BGP の経路をなぜ選んだか、どの OSPF の隣接が無く、何が違うか (FRR・SR Linux・Cisco IOL)。読むだけです。
同じ状態をほかの方法でも: AI エージェント向けの MCP のサーバ ([いちばん短い設定](docs/ja/mcp.md#よくある使い方))・判定を作る [SolvedKit](docs/ja/solvedkit.md) (演習は HandsOn Pack で配布できます)・埋め込みで [Grafana](docs/ja/embed.md#grafana-に入れる) などのページへ。今ある仕組みに組み込むモジュールで、ネットワークの設定は変えません。
**OSPF の隣接が上がらないのはなぜ?** 両端でそろっていないといけない値 (area・MTU・hello と dead の間隔・network type・認証) を比べ、違う物を名指します。例 `r1 Ethernet0/1 ⇔ r2 Ethernet0/1: OSPF no adjacency — hello 10 ⇔ 5, dead 40 ⇔ 20`。**どの BGP のセッションが落ちている?** Established でないセッションを、その状態とともに並べます。例 `r1 → 10.0.0.2 (AS 65002): BGP Active` (状態であって、原因ではありません)。

*[English](#network-xray) | 日本語*

**BGP はなぜこの経路を選んだのか。** network-xray は、ネットワークのラボで各ルータが選んだ経路、ほかの候補、その経路を選んだ理由を表示します。containerlab / netlab のラボの FRR・Nokia SR Linux・Cisco IOL のルータの今の状態を取得し、ブラウザに描きます。

<!-- nx_readme_entry (2026-10-20) -->
**いちばん速い試し方: 記録済みのデモ (ルータ不要・準備なし)。**

### ▶ [記録済み (recorded) Best-Path Decision デモを開く](https://rclab-dev.github.io/network-xray/demo/index-bgp-lp.html) — ルータ不要

[![BGP Best-Path Decision の記録 — 8.8.8.0/24 を 2 つの上流から受け、LocPref を変えると再読み込みなしで最良経路がその場で切り替わる (r3 経由 100 ⇄ r2 経由 150)。X-Ray が本物の FRR の状態を取得し直して描き直す。本物の FRR/containerlab のラボで記録](docs/bgp-best-path-live.gif)](https://rclab-dev.github.io/network-xray/demo/index-bgp-lp.html)

本物の FRR / containerlab のラボで記録した物を、ブラウザで再生します。見るところは 3 つ:
1. **r1** をクリックして中を見る。
2. BGP の表で、`8.8.8.0/24` の 2 つの候補を比べる。
3. **Best-Path Decision** の欄で、勝った方が勝った理由を読む (この例では Local Preference)。

**試し方は 3 つ** — まず 1。自分で壊して直したくなったら 2:
1. **見るだけ — すぐ開く・準備なし** — 上の記録済みのデモ、または [記録済みの 30 秒動画](https://rclab-dev.github.io/network-xray/docs/demo-30s.mp4) (1.4 MB・Local Preference を 1 つ変えると最良経路が変わる様子)。自分のルータの出力を貼るページもあります: [`frr-paste.html`](https://rclab-dev.github.io/network-xray/frr-paste.html) (OSPF・経路)・[`bgp-paste.html`](https://rclab-dev.github.io/network-xray/bgp-paste.html) (BGP)。どれもブラウザの中だけで動きます。
2. **ルータを変えてみる — GitHub Codespaces・2〜3 分ほど** — 本物の 3 台の FRR のラボをブラウザで動かし、設定も変えられます: [ライブ (live) ラボ — GitHub Codespaces](#-ライブ-live-ラボ--github-codespaces)。
3. **自分の稼働中の containerlab ラボ — 1 行** — ラボのフォルダで実行し、<http://localhost:8600/> を開きます:
   ```bash
   docker run --rm -v /var/run/docker.sock:/var/run/docker.sock -v "$(pwd)":/lab:ro -p 127.0.0.1:8600:8600 ghcr.io/rclab-dev/network-xray:1 --topo /lab/<lab>.clab.yml
   ```
   **動かす前に:** メモリ — FRR のルータ 1 台 20 MB ほど + network-xray は取得の合間は 30 MB ほど・ルータの状態を取得する間 (ルータ 1 台に取得プロセス 1 つ) は 3 台で最大 110 MB ほど・10 台で 260 MB ほど。Windows — WSL2 の中で ([WSL2 の手引き](docs/ja/windows-wsl2.md))。状態を取得できるルータ — FRR・Nokia SR Linux・Cisco IOL ([表](#いつ使うか))。`.clab.yml` は変えません (フォルダは読み取り専用でマウント)。
   イメージは `ghcr.io/rclab-dev/network-xray@sha256:<digest>` (digest はその版のリリースノートに書いた値。作った値では取得できません) で固定できます。[リリースページ](https://github.com/rclab-dev/network-xray/releases/latest) を参照してください。

> [!CAUTION]
> 3 はコンテナに Docker ソケット (ホスト上の root 権限と同等) を渡します。ラボ用のマシンでだけ使ってください。打つのは読み取り専用のコマンドです (`show`・Cisco IOL には自分の SSH の session だけの設定 `terminal length 0` / `terminal width 0` も送ります)。[詳しく](#security-notes-ja)
>
> - **ソケットが要る訳:** 各ルータのコンテナで `show` を打つため ([FAQ](docs/ja/faq.md#コンテナに-docker-のソケットが要るのはなぜですか)・ソケットなしで使うほかの 3 つの道も)。
> - **ソケットが要らない道:** 記録済みのデモ・貼るページ ([`frr-paste.html`](https://rclab-dev.github.io/network-xray/frr-paste.html) · [`bgp-paste.html`](https://rclab-dev.github.io/network-xray/bgp-paste.html))・[GitHub Codespaces](#-ライブ-live-ラボ--github-codespaces)。

<!-- nx_readme_wrong_first -->
<img src="docs/whats-wrong-first.png" width="380" alt="DeepDive の Routing Engine の板は問題から始まる: r10 の eth4 は hello / dead のタイマーが違うので r11 と OSPF の隣接ができない (hello 3 ⇔ 10・dead 12 ⇔ 40)。ほかの OSPF の IF は Full">

netlab では `tools: network_xray:` の宣言と、`defaults.sources.extra` での `docker/netlab-defaults.yml` の読み込みが必要です。[netlab tool](#netlab-tool-ja) を参照してください。

<!-- nx_readme_not_shown -->
**生きたラボで画面が出さない物:** route-map の結果・prefix-list の拒否・`next-hop-self`・`update-source`・
BGP の Router ID の重複 (OSPF で隣接が無く両端の router ID が同じ時は出します)。同梱の collector はこれらの欄を埋めません ([一覧](DATA-CONTRACT.md#fields-the-bundled-collectors-do-not-fill))。
自分で書く adapter なら渡せます。

## ほかの試し方

**ライブ (live) の例題ラボ** — clone して `./xray.sh examples/q21-bgp-lp/q21.clab.yml` を実行します (q21 = 例題 21 番・BGP の Local Preference のラボ。[クイックスタート](#クイックスタート-containerlab-で例題を動かす)。`xray.sh` は既定で `127.0.0.1` で待ち受け、ログインはありません。[セキュリティ](#security-notes-ja) を参照してください)。

### ▶ ライブ (live) ラボ — GitHub Codespaces

GitHub のログインが要ります・起動は 2〜3 分・FRR のルータ 3 台の本物のラボで、設定を変えると図が追いかけます。

> **始める前に:** ご自身の Codespaces の枠を使います (使い終わったら codespace を削除してください)。画面はポート 8600 で転送されます。Codespaces の転送は、公開に切り替えない限り本人 (GitHub にログインした人) だけが見られます — 公開にしないでください。

[![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://codespaces.new/rclab-dev/network-xray?quickstart=1)

**ブラウザで試す** — このボタンで Codespace が立ち上がり、containerlab で FRR のルータ 3 台のラボを作って、ポート 8600 で X-Ray の画面を開きます (2〜3 分ほど)。ルータをクリックすると中が見えます。インターフェースを止めると (`sudo docker exec clab-q21-bgp-lp-r1 vtysh -c 'conf t' -c 'interface eth2' -c 'shutdown'`)、数秒で図が自分で書き換わります。
- ご自身の Codespaces の枠を使います (個人のアカウントは月 120 コア時間まで無料・このデモは 4 コアのマシンなので月 30 時間ほど)。**使い終わったら codespace を削除してください。**
- コンテナのノード (FRR など) だけ動きます — Codespaces では入れ子の仮想化ができません。

**次に:** [自分の containerlab のラボで](#クイックスタート-containerlab-で例題を動かす) · [netlab で](#netlab-tool-ja) · [対応範囲](#スコープと保守)

**ヒントと解説付きのライブ (live) ラボ:** 同じ X-Ray が RouteCrushLab で動きます — [Q21 (同じ BGP の問題) をゲストで試す](https://routecrushlab.com/lab/tl/q21?try=guest&lang=ja&ref=oss) (登録不要・1 分以内にラボが立ちます)

## いつ使うか

- **使う時:** containerlab や netlab (Cisco CML2 のラボの IOS のルータなら `cml-xray.js`・試したのは CML 2.11 と IOL) で **FRR**・**Nokia SR Linux**・**Cisco IOS-XE (IOL)** のルータを動かしていて、ルータの今の状態から、BGP が*なぜ*その経路を選んだか・OSPF の隣接が*なぜ* Full にならないかを見たい時 (OSPFv2 は 3 つとも。FRR は OSPFv3 と VRF も: VRF ごとの BGP の表と経路表を、1 つの VRF ずつ)。
- **使わない時:** 本番の監視。デプロイ前のコンフィグの確かめ (それは [Batfish](https://www.batfish.org/) — コンフィグを読むツール。network-xray は今の状態を取得する)。多くの機器の状態を集めて時間を追って問い合わせること (それは [SuzieQ](https://github.com/netenglabs/suzieq) — 状態の表。network-xray は 1 台のルータの判断を描く)。本番のネットワークの LSDB / BGP の情報からネットワークのモデルを作って障害を試すこと (それは [Topolograph](https://github.com/Vadims06/topolograph) — ネットワークのモデル。network-xray はラボのルータの今の状態をそのまま取得する)。FRR / SR Linux / Cisco IOL (CML では CML の節に書いた IOS のノード) 以外の機器 (全体図には出るが、中の状態は取得しない = 未対応)。この 3 つでもまだ取得しない物: IPv6 の BGP の表・IS-IS・EVPN・IOL の VRF。線のある `bridge`・`ovs-bridge`・`host` のノードは 1 つのノードとして描きます (中に状態を取得するルータはありません)。bridge を挟んだ共有の LAN のルータは、互いにではなく bridge と線でつながって見えます。
- **取得する情報** (読み取り専用コマンドのみ。collector は何も変更しません。例題のラボ (その `exec:` の行)・`xray.sh`・リリースのフォルダの `run.sh` だけは、deploy の直後に FRR が立ち上がらなかったルータの FRR を再起動します = トラブルシューティングを参照):
  - FRR は `docker exec <ノード> vtysh -c '…'` で: `show ip bgp vrf all json` (経路ごとの `bestpath` と `selectionReason` = 勝った経路と FRR 自身の理由。ほかに `locPrf`・`weight`・`path` (AS パス)・`origin`・`metric`・ネクストホップ。Best-Path Decision の欄はこれで候補を並べる)、`show ip bgp vrf all summary json`、`show ip ospf vrf all neighbor json`、`show ip ospf vrf all interface json`、`show ip route vrf all json`、`show interface json`、`show running-config` (`vrf all` に JSON で応答しない FRR では、通常のコマンドで状態を取得します。設定は、どのプロトコルが設定されているか・BGP の AS 番号・設定した静的経路を見るためだけに取得し、設定の文そのものは state に残さず、画面にも送らない。`--policy-config` / `XRAY_POLICY_CONFIG=1` を付けた時だけ、BGP / OSPF のポリシーの名前と prefix (route-map・prefix-list) を `explain_plan` のために `policy_config` として残す。password・鍵・description・community は残さない)。`router ospf6` のあるルータは OSPFv3 も: `show ipv6 ospf6 vrf all neighbor json`、`show ipv6 ospf6 vrf all interface json`、`show ipv6 route vrf all json`。VRF のあるルータでは、経路表と BGP の表を 1 つの VRF ずつ出す (上の VRF のボタンで切り替え。管理用の VRF `mgmt` にはボタンを出さない)。IPv6 の BGP の表は取得しない。
  - netlab の `validate:` の検査は `netlab validate` と同じ読み方: 宛先ごとの形 (`show bgp ipv4 unicast <宛先> json`) で、勝った経路は `bestpath.overall`。
  - SR Linux は `sr_cli 'info from state … | as json'`。
  - Cisco IOS-XE (containerlab の kind `cisco_iol`) は、SSH 経由でテキスト形式の `show` コマンド出力を取得します — [Cisco IOS-XE (IOL)](#cisco-ios-xe-iol-1) を見てください。

<!-- nx_readme_which_routers -->
**状態を取得できるルータ:**

| ルータ (containerlab の kind) | 取得の方法 | OSPF | BGP |
|---|---|---|---|
| FRR (`linux`・FRR のイメージ) | `docker exec … vtysh` | ✓ (OSPFv2・OSPFv3 も) | ✓ (IPv4) |
| Nokia SR Linux (`nokia_srlinux`) | `docker exec … sr_cli` | ✓ | ✓ |
| Cisco IOS-XE IOL (`cisco_iol`) | SSH の `show` | ✓ | ✓ |
| Arista cEOS・Juniper・Linux のホスト ほか | — | 描くが状態は取得しない ([FAQ](docs/ja/faq.md)) | |

IPv6 の BGP の表は取得しません。

**動作確認した版** (これらだけ確認済み。ほかの版も動く可能性があります):

| | 版 |
|---|---|
| containerlab | 0.81.0 と 0.82.0 (ホスト)・0.83.0 (イメージ内) |
| FRR | 8.4 (例題、固定)・10.7.1 (netlab 26.10 の既定) |
| SR Linux | 26.3.3 (network-xray が状態を取得した・containerlab)。26.7.2 は netlab の BGP テストの対象として出ただけで、network-xray が状態を取得したのは隣の FRR です (SR Linux そのものの状態は取得していません) |
| Cisco IOL (IOS-XE) | 17.18.02 (containerlab `cisco_iol`、vrnetlab で構築したイメージ) |
| netlab | 26.10 |
| Node.js | 18 と 24 (`xray.sh` / イメージを使わない collector。試験は両方で流し、CI とイメージは 24) |

<a id="maintenance-policy-ja"></a>
issue や案を歓迎します。生の出力を添えて issue を開いてください。修正はここで行い、Release の文に issue を開いた人の名前を書きます (書かれたくなければ書きません)。ライセンスを単純に保つため作者を 1 人にしているので Pull Request はマージしませんが、案を見せる形として PR を出すのは構いません。
公開済みの版は MIT のままで、フォークは歓迎します。

**解説記事:** [network-xray の紹介 (Zenn)](https://zenn.dev/routecrushlab/articles/network-xray-oss)

**ルータが *なぜ* その経路を選んだかを見る。** `network-xray` は、ルータの稼働状態 (`show` / JSON) をもとに、パケット転送の判断を図解します — どの経路が勝ち、どれが負け、なぜか。ギャラリーはインストール不要・ブラウザだけ。

描画の中身は素の JS のライブラリ (`xray-core.js`) で、自分のページにも組み込めます — [エンジンを組み込む](docs/ja/embed.md#エンジンを組み込む) を見てください。

**シミュレータではなく、実機の状態をそのまま描く (descriptive)**: 入力で報告された状態を描くだけで、経路の計算もプロトコルの実行も
しません。また状態の形が**ベンダー中立**で、描く項目は標準的な `show` コマンドの概念です。
FRRouting・**Nokia SR Linux**・**Cisco IOS-XE (IOL)** は実装済みです (混ざったラボも同じように描けます)。
ほかの OS (Arista・Junos など) は、その `show` の出力を同じ状態の形に直す collector がそれぞれ要ります ([DATA-CONTRACT.md](DATA-CONTRACT.md))。IOL の collector がその例です。

**現状:** containerlab と netlab の FRR・SR Linux・Cisco IOL (IOS-XE) に対応しています。Cisco CML2 のラボは `cml-xray.js` で状態を取得します (試したのは CML 2.11 と IOL)。

**コンフィグ検証ツールではありません。** network-xray は**生きた状態**(`show` / JSON = 機器が報告する状態)を取得し、
ルータが *なぜ* そう判断したかを示します — コンフィグ(意図)からの事前シミュレーションには **Batfish** を。
入力が違い(状態 vs コンフィグ)、問いが違います。

**CLI パースについて。** CLI の解析はベストエフォートで、バージョン差異に弱いため、堅牢な方法は**構造化された入力**を使うことです
(`show … json`、またはコレクタがデバイス状態を直接取得する — FRR コレクタは既に `vtysh … json` で状態を取得します)。
画面スクレイプの CLI は簡便なフォールバック — **状態を取得できないベンダー／版は、生の出力 (`show … json`) をテスト用データ (fixture) として issue に付けてください** 。

## なぜ

私はネットワークを「絵を描く」ことで考えるようになりました。ISP のサポート窓口で、お客さんが電話越しに
話す構成 ——何が何につながっているか—— を、自分で考えて人に相談できる一枚のトポロジ図に起こす。のちに
自分でルーティングプロトコルを学ぶときには、別の種類の図を描いていました:OSPF/BGP が動くとき、ルータの
**「中」で何が起きているか**の図です。どちらも同じことを教えてくれました ——**自分の頭の中に絵があっても、
話す相手に同じ絵が浮かばなければ意味がない**。X-Ray はこの2つの図をツールにしたものです:全体を一目で見る
**全体図**と、ルータの中の転送判断を覗く **DeepDive**。

## 仕組み

```text
 lab (containerlab / netlab)          network-xray (on the lab host, or in the image)         browser
+-------------------------+          +--------------------------------------------+          +------------------------+
| FRR        docker exec, |<--read---| collector (clab-xray-collect.js)           |          | the page               |
|            vtysh show   |          |  every 1 s with xray.sh, 2 s in the image  |          | xray-graph-nextui.html |
| SR Linux   docker exec, |<--read---|  (Cisco IOL: every 10 s)                   |          |  (the default)         |
|            sr_cli info  |          |  writes xray-states.js                     |          |                        |
| Cisco IOL  SSH, show    |<--read---|     and xray-states.sig.js                 |          | every 1 s: GET         |
+-------------------------+          |                                            |   HTTP   |  xray-states.sig.js;   |
                                     | containerlab graph = static file server    |<---------|  if it changed: GET    |
                                     |  :8080 (xray.sh) / :8600 (image)           |    GET   |  xray-states.js        |
                                     +--------------------------------------------+          +------------------------+
   scripts/xray-query.js and the MCP server read the same state files from disk (no router, no network).
   Arrows point from the side that asks; the answer flows back.
```

- collector はルータの状態を取得するだけです (FRR と Cisco IOL は `show`・SR Linux は `info from state`)。画面の隣に `xray-states.js` と
  `xray-states.sig.js` を書きます。画面は `containerlab graph` が配信する静的なファイルで、ブラウザは普通の HTTP GET で取ります。
- WebSocket や push はありません。画面は小さな `.sig.js` を 1 秒ごと (簡単な方の `xray-graph.html` は 3 秒ごと) に読み、変わった時だけ
  `xray-states.js` を読み直します。`scripts/xray-query.js` と MCP サーバは同じ状態のファイルを読むだけです。
- collector はルータの状態を取得するだけで、変えません。ルータを変えうるのはラボを立てる時だけです (起動しなかった FRR を起動し直す・下の [読み取り専用](#read-only-ja))。image の時、状態のファイルはコンテナの中です
  (host からは `curl http://localhost:8600/static/xray-states.js`)。<!-- nx-how-it-works2-20261107 -->
  このファイルはページのための JavaScript (`window.LIVE_STATES = {…};`) です。JSON が欲しい時は `node scripts/xray-query.js state <ファイル>`
  (出力は既定で JSON) か MCP のツールに渡してください。

<a id="read-only-ja"></a>
### 読み取り専用: その意味と例外

network-xray は読み取り専用で、設定はしません。「読み取り専用」とは、送るコマンドがソースで決まっているという意味です (FRR と
Cisco IOL は `show` (IOL には自分の SSH の session だけの設定 `terminal length 0` / `terminal width 0` も)・SR Linux は `info from state` / `info from running`・image の 30 秒ごとの確かめは FRR の
`show running-config`)。ルータの側でそれを強いる物 (allowlist) はありません。使うログインはもっと多くの事ができる場合もあり、
限っているのはコードです。例外 (どれも意図した物):

- **ラボを立てる時:** `./xray.sh` とリリースの `run.sh` は deploy の直後に、FRR が上がらなかったルータで FRR を再起動します
  (`watchfrr.sh restart all`・最大 3 回)。設定は変えません。`--attach` の時はしません。ラボを見ている間もしません。
- **ログイン:** Cisco IOL は SSH で、containerlab の既定のログイン (`admin` / `admin`、または `NX_IOS_USER` /
  `NX_IOS_PASSWORD`) で状態を取得します。`enable` は打ちません。同じ理由で、Cisco CML のラボの `cml-xray.js` には privilege 15 (ログイン直後から特権 EXEC モードを使える権限) の
  ユーザが要ります。
- **CML の中継ノード (nx-jump):** nx-jump の設定がまだ `<your public key>` のままなら、`cml-xray.js` は `NX_JUMP_KEY` の公開鍵をそこに書き、
  nx-jump を止めて・消して・起動します。一度状態を取得できた後に nx-jump が消えた時 (3 分どのルータも取得できず、ポート 22 も答えない) は、nx-jump を止めて起動します (1 時間に 1 回まで・`--jump` / `--console` の時はしない)。ラボへの変更はこれだけです (ルータは動いたまま)。ほかの CML の API は読み取り専用 (GET とログイン) です。
- **`--console` (CML・既定では使わない):** CML のコンソールで `enable`・`terminal length 0` と `show` のコマンドを打ちます。
  使っているコンソールにそれが出ます。記録が `--quiet-wait` (既定 60 秒) の間変わらず、プロンプトで終わっていない
  コンソール (起動の後に誰も Enter を押していないルータ) には、プロンプトを出すために先に改行を 1 つだけ送ります。
  記録が動いているコンソール (誰かが使っている) には何も送りません。
- **手元のファイル:** collector は画面の隣に `xray-states.js` と `xray-states.sig.js` を書きます。netlab のツールは
  `network-xray.json` を書きます (ラボのパスワードが入ります・`netlab down` で消えます)。
- **ほかへは何も送りません:** テレメトリ・アクセス解析・アカウントはありません。DeepDive の「Powered by RCL」と、この README の
  routecrushlab.com へのリンクは普通のリンクで、ここから来た訪問をサイトが数えられる様に `ref=` / `utm_` が付いています。
  押すまで何も送りません。通信する先はすべて [docs/ja/network.md](docs/ja/network.md) にあります。

### ルータが報告する所、network-xray が推定する所

| 画面のどこ | どこから来るか |
|---|---|
| ネイバー・セッション・経路・ルーティングテーブル | ルータが報告 (`show … json`・`info from state`・IOS の `show`) |
| どの BGP の経路が勝ったか | ルータが報告 (`>` の印か `best: true`)。network-xray が選ぶことはありません |
| なぜ勝ったか: Weight・LocPref・AS パス・Origin・MED・eBGP と iBGP | 集めた属性から network-xray が推定する (eBGP と iBGP は、経路ごとの学び方を collector が記録した時だけ) |
| そこまで同じ時 | FRR 自身の `selectionReason`・「(FRR)」の印。理由が保存されていなければ「表に出ない判定の段階」とだけ書き、どの段階かは言い切らない |
| Cisco IOL でなぜ勝ったか | 表示された列から collector が推定する (IOS は理由を出さない)。パネルにも推定した物と出ます |
| IGP のメトリック・router ID・cluster list | 比べない |

MCP の `why_path` も同じ区別を `reason_source` (`device` = ルータが報告・`derived` = IOS-XE の collector が表示の列から割り出した・
`comparison` = network-xray が属性を比べた・`null`) で返します。CLI の `xray-query.js why` は、保存された
`reason` と、それがどこから来たかを書いた `reason_source` を返します (理由が無ければ `reason: null` と `note`)。詳しくは
[docs/dev/likely-questions.md](docs/dev/likely-questions.md) (§14・英語)。

## 見る

**BGP の経路が 1 つ勝つ理由 — 図はライブで追いかけます。** r1 は `8.8.8.0/24` を 2 つの上流 (r2・r3) から受け、受ける時に経路ごとに違う Local Preference を付けます (r1 の受信側の route-map)。r1 を開くと、BGP の表に 2 つの候補が並び、**Best-Path Decision** の欄が勝った理由 (LocPref) を示します。動いているラボで LocPref を変えると、最良経路が**再読み込みなしでその場で**切り替わります (下の GIF・q21 の例題で録った物: r3 経由 100 ⇄ r2 経由 150)。X-Ray は本物の FRR の状態を取得し直して描き直すだけで、シミュレータではありません。**勝つのは常にルータ自身が best にした経路です** (FRR の `bestpath`・Cisco IOL の `*>` の行・SR Linux の `best-route`)。 欄は候補を属性の順 (Weight・Local Preference・AS パス・origin・MED) に並べて理由を探し、それで決まらない時は FRR 自身の `selectionReason` を出します。理由が保存されていない時は、表に出ない判定の段階で決まったと書き、どの段階かは言い切りません。その後の段階 (iBGP より eBGP・next hop までの IGP のコスト・router ID・cluster list) は比べません。MED は同じ隣の AS から来た経路の間だけで比べます。network-xray が判断をやり直したり、別の勝者を選んだりすることはありません。インストール不要の記録版: [Best-Path Decision デモ](https://rclab-dev.github.io/network-xray/demo/index-bgp-lp.html):

![BGP Best-Path Decision の記録 — 8.8.8.0/24 を 2 つの上流から受け、LocPref を変えると再読み込みなしで最良経路がその場で切り替わる (r3 経由 100 ⇄ r2 経由 150)。X-Ray が本物の FRR の状態を取得し直して描き直す。本物の FRR/containerlab のラボで記録](docs/bgp-best-path-live.gif)

**同じことを 1 本のスクリプトで:** `bash scripts/demo-locpref-flip.sh` が q21 のラボを立て、r1 の Local Preference を 1 か所変え、変える前と後の勝者と理由を出します (q21 の答えが出ます)。本物の出力例: [docs/demo-locpref-flip.md](docs/demo-locpref-flip.md)。

**記録した OSPF のラボも** — OSPF が Full になり (緑のトンネル = 隣接を示す図の線で、GRE などのトンネルではない・LSDB 同期の表示)、リンクが落ちてルータが孤立し (経路が消え、パケットは捨てられる)、その後に戻って収束し直します:

![OSPF の隣接が Full になり、リンクが落ちて経路が消え、その後に復旧する — 本物の FRR/containerlab のラボで記録](docs/ospf-fail-recover.gif)

![ルータの中 — DeepDive 円柱](docs/deepdive.png)

**DeepDive 円柱**(OSPF 隣接が Full:hello・ネイバー状態からの LSDB 同期表示・報告された経路)。
**▶ 報告された状態を貼って試す(インストール不要)**:ルータの `show` 出力を貼る → トポロジが描かれ、ルータをクリックすると
中が見える — **<https://rclab-dev.github.io/network-xray/>**(貼って試すなら
[frr-paste.html](https://rclab-dev.github.io/network-xray/frr-paste.html))。

**▶ 記録したラボの収束と復旧を見る** — 動いている FRR/containerlab のラボで取った場面を、バックエンド無しでブラウザで再生します (平常 → リンク断 / ルータ孤立 → 張り直し → 収束):
**[Best-Path Decision](https://rclab-dev.github.io/network-xray/demo/index-bgp-lp.html)** (eBGP: LocPref の競合 → なぜ 1 つが勝つか) ·
**[OSPF の再生](https://rclab-dev.github.io/network-xray/demo/)** ·
**[BGP の再生](https://rclab-dev.github.io/network-xray/demo/index-bgp.html)** (eBGP のセッション・AS パス・BGP の表)。

<!-- nx_readme_quickstart (2026-10-07) -->
## クイックスタート: containerlab で例題を動かす

![記録済みのクイックスタート (前の名前 demo.sh で録った物): git clone → ./demo.sh → ブラウザで開く → ルータをクリック → Ctrl-C と destroy](docs/quickstart.gif)

**必要なもの:** Linux (または Windows の **WSL2** ([WSL2 の手引き](docs/ja/windows-wsl2.md))・Linux の VM)・**Docker**・**[containerlab](https://containerlab.dev/install/)**・**Node.js 18 以上**・空きメモリ **2 GB ほど** (FRR のルータ 1 台が小さなコンテナ 1 つ。FRR 8.4 で `docker stats` で測った値: ルータ 1 台 20 MB ほど・network-xray のコンテナは取得の合間は 30 MB ほど・ルータの状態を取得する間 (ルータ 1 台に Node.js の取得プロセス 1 つ) は 3 台で最大 110 MB ほど・10 台で 260 MB ほど。コンテナにメモリの上限を掛ける時は、このピークより上に。例: ルータ 10 台までなら `docker run --memory 300m`・compose なら `deploy.resources.limits.memory: 300m`)・自分のユーザで `sudo` なしに `docker` が使えること (`docker` グループ: [やり方](docs/ja/troubleshooting.md#docker-socket-permission))。

**どちらで始めるか:** **初めてなら下の `xray.sh` を。** 例題のラボで試すなら下の `xray.sh` (ラボを立てて、画面はポート **8080**)。**もう動いている**ラボを見るなら、上の `docker run` の 1 行 (ポート **8600**) を使ってください — `xray.sh` はラボを作り直す (`containerlab deploy --reconfigure`) ので、手で変えた設定は消えます (`./xray.sh --attach <ラボ>.clab.yml` なら、動いているラボを作り直さずに繋げます)。Releases からダウンロードした 1 問は、その中の `run.sh` で動きます (ポート **50080**)。

> **始める前に:** ラボ用のマシンで使ってください — containerlab は `sudo` で動きます。`xray.sh` はこのマシンの中だけ (`127.0.0.1`、既定ポート: 8080) で画面を配信します。ほかのマシンから開く時は `--bind 0.0.0.0` を付けます。画面にログインは無いので、そのマシンに届く人なら誰でもラボを見られます。信頼できるネットワークの中で使ってください。`--interval <秒>` でルータの状態を取得する間隔を延ばせます (既定 1)。[詳しく](#security-notes-ja)

```bash
git clone https://github.com/rclab-dev/network-xray.git
cd network-xray
./xray.sh --check examples/q21-bgp-lp/q21.clab.yml   # 任意: docker・containerlab・node・ポート・ラボを先に確かめる (何も起動しない)
./xray.sh examples/q21-bgp-lp/q21.clab.yml     # deploy → 状態を集め続ける → graph を配信
```
`xray.sh` は前は `demo.sh` という名前でした。`./demo.sh` も今まで通り動きます (`xray.sh` を動かします)。

1. `==> open  http://<this machine>:8080/` が出るまで待つ (初回は FRR のイメージを取得するので数分かかることがある)。
   止まる・失敗する (Docker Hub の回数制限・Docker の権限・ポートが使用中) 時は [よくある質問 / 困ったとき](#よくある質問--困ったとき) と
   [docs/ja/troubleshooting.md](docs/ja/troubleshooting.md) を見てください。
2. ブラウザで **http://localhost:8080/** を開く (別の PC からは `--bind 0.0.0.0` を付けて動かし、`http://<このマシンの IP>:8080/`)。
3. **問題文**は上部のバナー (右上の 日本語 / English で切り替え)。その下が **全体図** (ラボ全体)。ルータをクリックすると **DeepDive** (Routing Engine・Routing table・BGP Table / LSDB・Best-Path Decision) が開く。
4. ルータのシェルでラボを直す。数秒で図が追いかける:
   ```bash
   docker exec -it clab-q21-bgp-lp-r1 vtysh
   ```
5. 解決版と比べる: Ctrl-C で止めて `./xray.sh examples/q21-bgp-lp-solved/q21.clab.yml`。
6. 片付け: Ctrl-C のあと `sudo containerlab destroy -t examples/q21-bgp-lp/q21.clab.yml --cleanup`。解決版も立てたなら `sudo containerlab destroy -t examples/q21-bgp-lp-solved/q21.clab.yml --cleanup` も。

**ほかの例題:** `examples/` に 21 問 (q1〜q21・OSPF / BGP / static) と BGP の best path の見本 1 つ。各問に壊れた版と `-solved` の版、README (問題文・確かめ方・起動と停止) がある。どれも同じく `./xray.sh examples/<問>/<ファイル>.clab.yml` で動く。
git を使わない場合は **[Releases](https://github.com/rclab-dev/network-xray/releases/latest)** から 1 問ずつのフォルダを取って、その中で `./run.sh` (:50080 で開く)。

**自分の問題を作る:** `*.clab.yml` の隣に `problem.json` (問題文・注目する経路・バナーを **✓ Solved** にする `check`) を置く — 書き方は [docs/problem-format.md](docs/problem-format.md) (英語)。

**別の方法で立てたラボ (netlab など):** `xray.sh` はラボを作り直すので、netlab が入れた設定が消えます。こちらは使わず、いつもどおり (`netlab up`) ラボを立ててから、ラボのフォルダで collector と図を手で起動してください:

> **始める前に:** 下の図は `127.0.0.1:8080` で待ち受けます。ほかのマシンから開くため `0.0.0.0:8080` に変える場合、ログインはないため信頼できるネットワークの中で使ってください。[詳しく](#security-notes-ja)

```bash
node <network-xray>/clab-xray-collect.js clab.yml <network-xray> bgp --exclude-mgmt --watch &
containerlab graph --topo clab.yml --template <network-xray>/xray-graph-nextui.html --static-dir <network-xray> -s 127.0.0.1:8080
```
> `--static-dir` はそのフォルダの全部のファイルを配信します。clone をそのまま指す時は `-s 127.0.0.1:…` のままに。ほかのマシンから開くなら `./xray.sh --bind 0.0.0.0` を使ってください (ページのファイルだけを配信します)。
OSPF だけのラボは `bgp` を `ospf` に。`--exclude-mgmt` は管理用ネットワークを `clab.yml` から取得します。`<network-xray>` は clone したフォルダです。`http://localhost:8080/` を開きます。パス表示は各ルータが報告する経路表から推定します。OSPF と BGP の両方があるラボでは `bgp` を使ってください (OSPF の隣接も取得します。コンテナと `xray.sh` は自動で選びます)。止める時は Ctrl-C のあと `kill %1` (collector)。
`<network-xray>` に `problem.json` が残っていたら (古い `xray.sh` の残りなど)、先に消してください (`rm -f <network-xray>/problem.json`)。残っていると、前の例題のバナーがこのラボに出ます。問題文の無いラボにはバナーは出ません。
topology の `prefix:` はどれでも動きます (書かない・`clab`・`""`・`__lab-name`・自分の言葉): ルータは containerlab がコンテナに付ける label で探します。リンクの無いルータの状態も取得します。 <!-- nx_prefix_any -->
`graph-hide` の label が付いたリンクの無いノード (nrx の graphite = トポロジの Web 表示。graphite はこの label で自分を図から隠します) は、状態を取得できないノードとして出さず、図にも出しません。 <!-- nx_graph_hide -->

<a id="netlab-tool-ja"></a>

> **始める前に (netlab の tool / `docker run`):** コンテナには **Docker ソケット (ホスト上の root 権限と同等)** を渡します — ラボ用のマシンでだけ。画面にはログインがありません。下の `docker run` の例はこのマシンの中だけ (`127.0.0.1`) に公開し、netlab の defaults ファイルも同じです。netlab では、ラボを立てている間 `network-xray.json` にラボの値 (パスワードも) が入ります (network-xray の `netlab-defaults.yml` を使う時は `netlab down` で消えます)。`docker run` なら `-p 8600:8600` の代わりに `-p 127.0.0.1:8600:8600` で、このマシンの中からだけ開けます。[詳しく](#security-notes-ja)

**netlab の tool として (Docker のイメージ):** network-xray はコンテナとしても動き、**netlab がラボと一緒に起動**します。netlab の topology に次を足して
```yaml
defaults.sources.extra: [ <network-xray>/docker/netlab-defaults.yml ]   # tool の定義 (netlab 26.10)
tools:
  network_xray:
```
同梱の defaults ファイルは画面をラボのマシンの中だけに公開します (`-p 127.0.0.1:8600:8600`)。ほかのマシンから開く時は、手元の `docker/netlab-defaults.yml` の `-p` の行を `-p 8600:8600` に変えます。ログインはないため、信頼できるネットワークの中で使ってください。イメージもそこで `ghcr.io/rclab-dev/network-xray@sha256:<digest>` (digest はその版のリリースノートに書いた値。作った値では取得できません) に固定できます ([リリースページ](https://github.com/rclab-dev/network-xray/releases/latest))。[セキュリティ](#security-notes-ja)

**CI で使う時:** ラボのフォルダ (`network-xray.json` と netlab のファイル) を CI の成果物に入れないでください。ラボのパスワードが入ります。止める時は `netlab down --cleanup`。
共有のマシンでは、ラボのフォルダを自分だけが読める様にしてください (例 `chmod 700 <ラボのフォルダ>`)。network-xray のコンテナは root で状態を取得するので、そのままで動きます。

netlab では tool の名前は `network_xray` (アンダースコア) です。netlab の tool の名前は環境変数の名前にも使われるためです。製品・リポジトリ・イメージの名前は network-xray のままです。
netlab 26.11 以降には、netlab 自身の `network_xray` の tool の定義もあります ([netlab のページ](https://netlab.tools/extool/network_xray/))。そこでは `tools: network_xray:` だけで network-xray が起動します (図と DeepDive)。netlab 自身の定義は画面をホストのすべての IF で開きます。network-xray の defaults ファイル (上) は 127.0.0.1 だけです。ただしこの定義は `network-xray.json` を書きません。network-xray が `validate:` の検査を自分で見るバナー (下) は出ません — `network_xray/validate.json` からの netlab 自身の結果 (下) は出ます。自分で書いた `network-xray.json` は `netlab down` で消えません。network-xray が自分で見るバナーを出すには、上の `defaults.sources.extra` の 1 行を残してください (その tool の定義は `netlab down` でファイルも消します)。<!-- nx_readme_builtin_tool -->
(topology に `defaults.sources.extra` の一覧が既にある時 — BGP Labs はそう — は、2 行目を作らずその一覧に足してください)。`netlab up` すると、ラボの設定が終わった後に netlab が `ghcr.io/rclab-dev/network-xray:1` を起動し、`Open http://localhost:8600/ in a browser on this host` と案内します。OSPF / BGP は自分で見分けます (後から BGP を足しても追いかけます)。`netlab down` で一緒に片付きます。`multilab` プラグイン (`plugin: [ multilab ]`・`defaults.multilab.id: N`) を使うと、ラボごとに 8600 + N の番号になります (プラグインが要ります。無いとラボどうしの管理用の IP がぶつかります)。netlab の tool として確かめたのは FRR のラボ (ipSpace の BGP Labs の 3-rr・OSPF の例)。SR Linux の状態も取得できます (containerlab で確かめ済)。network-xray が中の状態を取得するのは FRR・SR Linux・Cisco IOS-XE (containerlab の kind `cisco_iol`) です。ほかの機器 (Linux のホスト・cEOS など) は全体図に出て、DeepDive にもそう出ます。止まっている・応答の無いルータは理由を添えて灰色で出ます。応答が無くなったルータは最後に取得できた状態を「古い」と印を付けて残し、ほかのルータは書き換わり続けます。
netlab を使わない場合 (動いている containerlab のラボなら何でも): `docker run --rm -v /var/run/docker.sock:/var/run/docker.sock -v "$(pwd)":/lab:ro -p 127.0.0.1:8600:8600 ghcr.io/rclab-dev/network-xray:1 --topo /lab/<lab>.clab.yml` (画面はこのマシンの中からだけ開けます。ほかのマシンから開く時は `-p 8600:8600`) — ログインはないため、ほかのマシンに公開する時は信頼できるネットワークで使ってください。イメージは `ghcr.io/rclab-dev/network-xray@sha256:<digest>` (digest はその版のリリースノートに書いた値。作った値では取得できません) で固定できます ([リリースページ](https://github.com/rclab-dev/network-xray/releases/latest))。例題 (`examples/`) なら問題のバナーと **✓ Solved** も出ます (topology の隣の `problem.json` から)。それが無いラボにはバナーは出ません。image は linux/amd64 と linux/arm64 です。
`netlab up` が「already running」と言う時は、同じ名前のラボが別のフォルダで動いたままです (`netlab status --all`)。先にそこで `netlab down` してください。

**netlab validate の検査をページに:** ラボに `validate:` の検査がある時 (ipSpace の BGP Labs はある)、図の上にバナーで出します — 「3 / 12」・検査ごとに 1 行 (済んだ物は緑の ✓)・全部通ると **✓ Solved**。不合格 (失敗) となっているテスト項目に関連する BGP セッションやルータにも色が付きます。network-xray が数秒ごとに自分で判定するので (FRR のルータ・`bgp_neighbor` と `bgp_prefix`・netlab の FRR 用の規則からこの 2 種の判定と文を写した物)、設定している間もバナーが追いかけます。network-xray が取得しない検査 (ping・OSPF・`show`/`valid`・ほかの機器) は灰色のままで ✓ Solved を出しません — それは `netlab validate` で確かめてください。ラボを立てた直後は、早すぎる判定をしないようバナーが待ちます (この待ちは network-xray 独自なので、少しの間 `netlab validate` と判定が違うことがあります): 60 秒は ✓ Solved を出さず、経路が「無い」ことの検査はそのルータの BGP が確立して 30 秒 (検査に `wait:` があればその秒数) たってから判定し、✓ Solved は全部の合格が 20 秒続いた時だけ出します。BGP Labs は 2026-10-15 以降の写し (bgplab の commit 02b8860 以降) を使ってください — それより古い写しでは、netlab 26.x の `netlab validate` が `bgp.originate` を使う検査を実行できません。このため tool の定義は `netlab create` / `netlab up` に `network-xray.json` (検査が参照するラボの値) も書かせます。ラボを立てている間、このファイルには netlab が書くラボの値がそのまま入ります (topology のパスワードも。画面には出ません)。`netlab down` で消えます — ラボは `netlab down` で止めてください (`docker kill` や電源断だけだと残ります。その時は手で消してください)。`netlab up` が途中で失敗した時も片付けは走らないので、`network-xray.json` を手で消してください。 <!-- nx_netlab_validate -->

<!-- nx_netlab_json -->
**netlab の結果が先:** ラボのフォルダに `network_xray/validate.json` (`netlab validate --format json` の出力・netlab 26.11 以降) があれば、バナーはその結果をそのまま出します — netlab 自身の判定を netlab の言葉で、検査の種類も機種も全部。バナーには「netlab validate の結果」と、結果がどれだけ前の物かが出ます。ファイルが古くなってもバナーは消えず、薄くなって経過が出ます。ファイルが無い時だけ、network-xray が `bgp_neighbor` / `bgp_prefix` の検査を自分で見ます (上のとおり) — 設定している間の目安で、netlab の判定ではありません。network-xray は `netlab validate` を実行しません。netlab 26.11 以降なら、netlab の `network_xray` の tool がファイルを新しく保ちます: `tools: { network_xray: { validate: True } }` で、ラボを立てている間 `validate_interval` 秒ごと (既定 30) に実行します ([netlab のページ](https://netlab.tools/extool/network_xray/#validation-results))。これが役に立つのは topology に `validate:` の検査がある時だけです。無ければバナーに出す結果がありません。それ以外は、ラボのフォルダで自分で実行してください。例: `mkdir -p network_xray; while sleep 30; do netlab validate --format json > network_xray/validate.json.tmp && mv network_xray/validate.json.tmp network_xray/validate.json; done` (1 回ごとに機器にログインするので、大きなラボでは重くなります。間隔は自分で選んでください)。

**トポロジ図の行配置:** netlab のラボでは、ルータを行ごとに並べて表示します — 上の段 = `provider` / `isp*` / `spine(s)` / `external` のような名前のグループ、下の段 = `leaf(s)` / `customer(s)` / `host(s)` など、その他は間 (`external` は最後に見ます: BGP Labs では「設定済みの機器」の意味なので、客のルータが上に来ることがあります — その時は次の指定で直せます)。段を自分で決めるには、ノードに containerlab の `graph-level` ラベルを付けます (1 = 上の段・グループ名より優先): netlab では `nodes.s1.clab.labels: { graph-level: 1 }` (この repository の tool の定義 = 上の `defaults.sources.extra` の行を使う時だけ。それが `clab.labels` を使えるようにしています。無いと netlab がその行で止まります)、containerlab の topology ではノードの下に `labels: { graph-level: 1 }`。Horizontal / Vertical で段のまま並べ直し、ドラッグした位置はこのブラウザが覚えます。 <!-- nx_netlab_tiers -->
<a id="security-notes-ja"></a>
**注意:** コンテナは FRR を `docker exec … vtysh -c 'show …'`、SR Linux を `sr_cli 'info from state …'`、Cisco IOS-XE (IOL) を SSH の `show` で読み取り専用 (読み取り専用のコマンドだけで、何も変えません) ですが、**Docker ソケット (ホスト上の root 権限と同等) を渡します**。ラボ用のマシンでだけ使ってください。`docker run` の例はポート 8600 をこのマシンの中だけ (`127.0.0.1`) に公開し、netlab の defaults ファイルも同じです。広く公開すると、そのポートに届く人ならログインなしでラボの状態を見られます。信頼できるネットワークで使ってください。

**セキュリティの注意:** Docker のソケットを使える人 (`-v /var/run/docker.sock` のマウント、または `docker` グループ) は、ホストで root として何でも動かせます。画面にはログインがありません: `docker run` なら `-p 127.0.0.1:8600:8600` (このマシンだけ)、`containerlab graph` なら他の人に見せる必要がなければ `-s 127.0.0.1:8080` にしてください。Cisco IOS-XE では collector は SSH のホスト鍵を確かめません (ラボのルータは起動のたびに鍵が変わるため) — ラボの管理用ネットワークの中でだけ使ってください。パスワードは `NX_IOS_PASSWORD` から取り、表示も状態ファイルへの書き込みもしません。collector はトポロジの名前をデータとしてだけ使い (シェルを通さず、普通の名前でないものは外します)、出力先には `xray-states.js` だけを書きます。ノードごとの一時ファイルは自分のユーザーだけが開けるディレクトリに置きます。

<a id="where-the-page-listens-ja"></a>
**画面が待ち受ける所。** どの始め方でも、開かない限り画面はこのマシンの中だけにあり、ログインはどれにもありません:

| 始め方 | ポート | 既定の待ち受け | ほかのマシンから開く時 |
|---|---|---|---|
| `./xray.sh <lab.clab.yml>` または `./xray.sh --attach <lab.clab.yml>` | 8080 (2 つ目の引数で変わる) | `127.0.0.1` | `--bind 0.0.0.0` |
| `docker run … -p 127.0.0.1:8600:8600` (VS Code 拡張の `xray.clab.yml` も) | 8600 | `127.0.0.1` (`-p` / `ports:` の行) | `-p 8600:8600` |
| netlab のツール (`docker/netlab-defaults.yml`) | 8600 (multilab の id を足す) | `127.0.0.1` | 写しの `-p` を `-p 8600:8600` に |
| リリースのフォルダの `./run.sh` | 50080 (`PORT=`) | `127.0.0.1` | `BIND=0.0.0.0 ./run.sh` |
| 手で `containerlab graph … -s 127.0.0.1:8080` | `-s` に渡した物 | `-s` に渡した物 | `-s 0.0.0.0:8080` |
| CML: `node cml-xray.js` | 8710 (`--port`) | `127.0.0.1` | `--listen 0.0.0.0` |
| compose のデモ (`demo/compose-*`) | 8080 | `127.0.0.1` | `compose.yml` を `"8080:8080"` に |

### containerlab の VS Code 拡張から開く

[containerlab の VS Code 拡張](https://marketplace.visualstudio.com/items?itemName=srl-labs.vscode-containerlab) は、動いているノードが公開しているポートをブラウザで開けます (ノードの **Open Port in Browser**)。これを使うには、network-xray をラボの topology の隣に置いた 1 ノードだけの別のラボとして立てます。見るラボは作り直されず、ラボの図にはラボ自身のノードだけが出ます。ラボのフォルダに `xray.clab.yml` として保存してください (`q21.clab.yml` は自分の topology のファイルに。`name:` はラボ自身の名前と別にします):

```yaml
name: q21-bgp-lp-xray
topology:
  nodes:
    xray:
      kind: linux
      image: ghcr.io/rclab-dev/network-xray:1
      cmd: --topo /lab/q21.clab.yml
      binds:
        - /var/run/docker.sock:/var/run/docker.sock
        - .:/lab:ro
      ports:
        - 127.0.0.1:8600:8600
```

ラボが動いている所で `sudo containerlab deploy -t xray.clab.yml` を実行し、拡張でノード `xray` の **Open Port in Browser** を使います (このマシンのラボなら `http://localhost:8600` が開きます。Remote SSH では VS Code が転送します)。`sudo containerlab destroy -t xray.clab.yml --cleanup` で消えるのは画面の側だけで、ラボは動いたままです。上の `docker run` の 1 行と同じコンテナです: Docker ソケット (ホスト上の root 権限と同等・ラボ用のマシンでだけ) を渡し、`127.0.0.1:8600:8600` で画面をこのマシンの中だけに置きます ([セキュリティの注意](#security-notes-ja))。containerlab 0.83.0 で確かめました (例題 q21: 画面とルータの状態)。

containerlab の Web app にも同じ操作 (explorer のノードの **Open Browser**) があり、拡張も遠くのラボのホストに繋いでいる時は同じですが、繋いでいるラボのホストの名前でポートを開きます (`http://<ラボのホスト>:8600`)。`127.0.0.1:8600:8600` だと、ラボのホスト自身のブラウザでだけ開けます。ほかのマシンから開く時は `8600:8600` で公開してください (画面にログインは無いので、信頼できるネットワークでだけ)。

## Cisco IOS-XE (IOL)

network-xray は containerlab の **Cisco IOS-XE** のルータの状態も取得します。kind が `cisco_iol` のノードは `clab-iosxe-collect.js` が SSH で入り、
読み取り専用の `show` を打って、FRR と同じ state を作ります (同じ DeepDive・Best-Path・全体図。FRR・SR Linux・IOL を混ぜたラボも可)。
例題: `examples/q5-ospf-iol`・`examples/q15-bgp-ospf-static-iol`・`examples/q21-bgp-lp-iol` (それぞれ `-solved` 版あり)。

- **image は付いていません。** network-xray には IOL の本体も、作った image も入っていません。IOL は自分の Cisco のライセンスで手に入れ、
  [vrnetlab](https://containerlab.dev/manual/kinds/cisco_iol/) で image を作り、`kind: cisco_iol` のノードの `image:` の行にその名前を書いてください。
- **ログイン:** containerlab の既定 (`admin` / `admin`)。違う時は `NX_IOS_USER` / `NX_IOS_PASSWORD`。パスワードはコマンドの引数に出しません (ssh の askpass)。
- **取得する物** (文字の出力・既定は 10 秒ごと = `NX_IOS_INTERVAL` (秒) で変えられます): `show ip ospf neighbor`・`show ip ospf interface` (brief と全部)・`show ip interface brief`・
  `show ip route`・`show ip bgp summary`・`show ip bgp`・`show ip protocols`・`show bridge-domain`・`show vrf`。ECMP の経路・unnumbered の IF (`ip unnumbered Loopback0`)・
  bridge-domain の IF (`BDI`・`Ethernet0/2 (BDI500)` のように出る) の上の OSPF も取得します。**VRF はまだ取得しません** — global の経路表だけを取得するので、VRF の中の経路やネイバーは出ません。VRF のあるラボでは、その名前つきでそう出します (`show vrf` から・管理の VRF は数えません)。
- **取得・解析できない場合** (`--More--` で出力が途切れた・そのイメージが対応していないコマンド・出力が空・どのパーサーでも解析できない行) は state に `parse_warnings` が付き、画面に数が出ます (推測しません)。
- **FRR と違って見える所:** IOS の `show ip route` は選ばれた経路だけを出すので、経路表に「候補」の行は出ません。shutdown した OSPF の IF は赤で描き、OSPF の見出しは up の IF だけを数えます。
- containerlab で実際のラボで試したのは `cisco_iol` だけです。ほかの IOS-XE の kind (`cisco_c8000v`・`cisco_csr1000v`・`cisco_cat9kv`) はまだ取得しません。(CML では `cml-xray.js` がもっと多くの IOS のノードを同じ取得の方法を使います — [Cisco CML2](#cisco-cml2-cml-free-でも) を参照。)

## Cisco CML2 (CML-Free でも)

**Cisco Modeling Labs** (CML2・無料の CML-Free も) にラボがあるなら、そのまま network-xray で開けます (containerlab も docker も要りません)。PowerShell (Windows)・ターミナル (macOS)・Linux で同じ行が使えます:

```bash
git clone https://github.com/rclab-dev/network-xray.git
cd network-xray
node cml-xray.js --setup                                  # 1 回だけ: CML の IP アドレスとユーザ・証明書・鍵
node cml-xray.js --check --lab "<CML でのラボのタイトル>"  # 直す所があれば 1 行ずつ
node cml-xray.js --lab "<CML でのラボのタイトル>"          # CML のパスワードを聞かれ、そのあとページを開く
```
`<...>` は自分の値に置き換える目印です。`< >` ごと消して書き、前後の `"` は残します。
先に CML でラボを Start してから **http://127.0.0.1:8710/** を開きます。ルータが起動し終わると図が埋まっていきます。Start から状態を取得できるまで 1〜3 分ほどかかります (IOS のルータは起動の時に SSH の鍵を作るため)。cml-xray は答えるまで取得し直し続けます。CML でラボを Stop すると cml-xray も止まります (Ctrl+C でも止まります)。

- **`--setup`** は CML の IP アドレス (`192.0.2.10` の形・`https://` は付けない) とユーザを聞き、CML が見せる証明書をフィンガープリントつきで見せ (CML の画面と比べてから残す)、ラボの中継ノード (nx-jump) に入る鍵 (`~/.ssh/nx_jump`・自分だけが読める様にする・できない時は警告) を作ります。場所を `~/.network-xray/cml.json` に書き、**パスワードは残しません** (`CML_PASSWORD` を入れていなければ打つたびに聞きます)。
- **`--check`** は読み取り専用です。1 行ずつ `ok` か `FAIL` と番号 (`[C1]`〜`[C9]`: CML が答える・証明書・ログイン・ラボ・同じラボ名が 1 つ・Start 済み・ノードが上がっている・nx-jump・鍵)、`FAIL` には直し方が付きます。
- **うまく動かない時:** [CML 版の FAQ](docs/ja/cml-faq.md) は cml-xray が出す文をそのまま見出しにしています。`--check` の番号 ([C1]〜[C9]) からも答えに飛べます。 <!-- nx_cml_faq -->
- **ラボには小さな管理用ネットワークが要ります** (network-xray がルータに届くため・下)。`node scripts/cml-pack.js mgmt` がラボのファイルに足します ([docs/ja/cml-pack.md](docs/ja/cml-pack.md))。

<details><summary><code>--setup</code> を使わない時: 同じ値を環境変数で (スクリプト・CI)</summary>

```bash
# bash / zsh
export CML_HOST=<CML のアドレス> CML_USER=<CML のユーザ> CML_PASSWORD='<そのパスワード>'
export NX_IOS_USER=admin NX_IOS_PASSWORD=<ルータのパスワード>          # 既定は admin / admin
export NX_JUMP_KEY=~/.ssh/nx_jump                                       # 横に .pub
node cml-xray.js --save-cert cml.pem          # 1 回だけ: CML が見せる証明書を保存し、フィンガープリントを出す
export CML_CA_FILE=cml.pem                    # 以後はその証明書だけを受け入れる
node cml-xray.js --lab "<CML でのラボのタイトル>"
```

```powershell
# PowerShell (Windows)
$env:CML_HOST='<CML のアドレス>'; $env:CML_USER='<CML のユーザ>'; $env:CML_PASSWORD='<そのパスワード>'
$env:NX_JUMP_KEY="$HOME\.ssh\nx_jump"
node cml-xray.js --save-cert cml.pem
$env:CML_CA_FILE='cml.pem'
node cml-xray.js --lab "<CML でのラボのタイトル>"
```

環境変数は `--setup` が残した物より先に使われます。
</details> <!-- nx_cml_ease -->

- **何をするか:** CML の REST API からラボのノードとリンクを取得し、containerlab の時と同じ図 + DeepDive のページを配信します。`--out` の `xray-states.js` の隣に `xray-states.json` も書きます (containerlab の時と同じ物・Grafana やスクリプト向け・`--no-json` で止める)。
  IOS のノード (`iol-xe`・`ioll2-xe`・`iosv`・`iosvl2`・`csr1000v`・`cat8000v`) は **ラボの管理用ネットワークを通った SSH** で、読み取り専用の `show` を打って状態を取得します
  (containerlab の IOL と同じ取得の方法・既定は 10 秒ごと = `--interval`)。ほかのノードは描くだけです。
- **コンソールはあなたの物のまま:** CML のコンソールには何も打ちません。network-xray が無い時と同じに使えます。ルータ 1 台に SSH を 1 本
  つないだままにするので、ルータのログインのログ (`%SEC_LOGIN-5-LOGIN_SUCCESS` …) は cml-xray の起動の時に 1 回だけ出ます (毎回ではありません)。
- **読み取り専用:** 送るのは `show` と API の GET だけ。ルータの設定は変えません。ラボで変えるのは nx-jump だけです: あなたの公開鍵を入れる時
  (下の `<あなたの公開鍵>` のままの時だけ) と、nx-jump に届かない時 (3 分間どのルータの状態も取得できず、nx-jump の 22 番ポートに何も答えない) に再起動する時
  (一度状態を取得できた後だけ・1 時間に 1 回まで・`--jump` / `--console` の時はしない・ルータは動いたまま・ページと端末に出します)。
- **パスワード**は環境変数からだけ読み (コマンドの引数には出しません)、ssh へは一時的な askpass で渡します。
- **証明書:** CML の証明書は CML 自身が `cml-controller` という名前で出した物なので、ふつうの確かめは通りません。`--save-cert <ファイル>` で
  CML が見せる証明書を保存し (ほかには何も送りません・できればフィンガープリントを CML の物と見比べる)、`CML_CA_FILE=<ファイル>` にするとその 1 枚だけを
  受け入れます (本物の CA を `CML_CA_FILE` に入れた時はふつうに確かめます)。`--insecure` は確かめを外します (信頼できるネットワークの中だけで)。
  HTTPS の中を見るセキュリティのツールが入っていると、そのツールの証明書が見えます: cml-xray は見えた証明書の発行者を出します。その時は
  ツールに CML を通してもらってください (`--insecure` は最後の手)。
- ポート / アドレス: `--port 8710`・`--listen 127.0.0.1` (この PC だけ。ほかのマシンから開くなら `0.0.0.0` にして IP アドレスで開く: ページは
  `localhost` と IP アドレスにだけ答え、ページのファイルしか返しません)。ページにログインはありません: `0.0.0.0` にすると、この PC に届く人は
  誰でもラボの状態を見られます (一時停止のボタンはこの PC からだけ)。

### CML のラボに管理用ネットワークを足す

管理用ネットワークと nx-jump の形と、手で足す方法: [docs/ja/cml.md](docs/ja/cml.md)。

## よくある質問 / 困ったとき

はじめての方は [FAQ](docs/ja/faq.md) から: 何を読むか・何をしないか・ほかのツールとの違い・セキュリティ。
端末や画面に出た文と、その時にする事は [困ったとき](docs/ja/troubleshooting.md) にまとめています。

| 症状 | 対処 |
|---|---|
| `containerlab: command not found` | 入れる: <https://containerlab.dev/install/> (1 行で: `bash -c "$(curl -sL https://get.containerlab.dev)"`)。 |
| `permission denied` / パスワードを聞かれる | containerlab は root が要る。`xray.sh` は `sudo` で動かす。ユーザが `clab_admins` と `docker` のグループにいれば `SUDO= ./xray.sh …`。 |
| `cannot reach Docker: permission denied on /var/run/docker.sock` | 自分のユーザが Docker のソケットを使えない: `sudo usermod -aG docker "$USER"` の後、ログインし直す。[Docker のソケットの権限](docs/ja/troubleshooting.md#docker-socket-permission) を参照。 |
| `address already in use` / `port 8080 is already in use` | 別の graph が 8080 を使っている。末尾にポート: `./xray.sh <lab.clab.yml> 8081`、または前のものを止める。 |
| 別の PC から開けない | `./xray.sh` に `--bind 0.0.0.0` を付けて動かし、そのマシンの IP で開く (`http://<IP>:8080/`)・ファイアウォールでポートを許可。WSL2 なら Windows から `http://localhost:8080/`。 |
| 初回の起動が遅い | FRR のイメージを 1 回取得している — Docker Hub の `frrouting/frr` の **FRR 8.4** を digest で固定 (誰でも同じ版で動く・quay.io の FRR 10.x への移行は今後)。先に `docker pull frrouting/frr@sha256:990e83490108b686fd6df3b1cafa6bdbb2714acb00eedb9a89693946f46f45ce` しておくと早い。 |
| ノードの多いラボで collector が重い | ルータの状態を取得する間隔を空ける: `./xray.sh --interval 3 <ラボ>.clab.yml` (秒・既定は 1)。遅いルータや止まったルータがあっても、ほかのルータは待たされません (そのルータは前の状態のまま = 既定のページ `xray-graph-nextui.html` では取得できなかった印が付く・次の回にまた取得する)。`docker run` / netlab のコンテナは既定で 2 秒ごと。変える時は `--topo …` の後に `--interval N`。`scripts/scale-bench.js` で、大きさを変えた合成のラボで Node の処理の時間を測れます。 |
| `docker pull` が "toomanyrequests" (回数の上限) で失敗する | Docker Hub はログインなしの pull に回数の上限があり、IP アドレスごとに数える — 教室や会社など、同じ回線から大勢が一斉に始めると当たることがある。先に `docker login` しておく (無料のアカウントで上限が上がる)。 |
| 起動直後に `zebra is not running` / ルータに IP や経路が無い | 例題のラボ・`run.sh` (リリースのフォルダの中)・`xray.sh` は、この時に自分で FRR を再起動します (最大 3 回・`containerlab deploy` だけで立てた時も)。v1.0.0 / v1.0.1 のパッケージや自分で作ったラボでは、手で `docker exec clab-<ラボ名>-<ノード> /usr/lib/frr/watchfrr.sh restart all`。わけ: まれに (FRR 8.4 の試しでルータの起動 100 回に数回)、コンテナの起動直後に zebra が落ちて (何も出さずに落ちることもある)、ルータに IP アドレスや経路が入らないまま残ります。原因はまだ突き止めていません。操作の誤りではありません。 |
| ルータの中が空 / 経路が出ない | 30〜60 秒待つ (OSPF/BGP は立ち上がりに時間がかかる)。空のままなら `docker ps` (ルータが動いているか) と `docker exec -it clab-<lab>-r1 vtysh -c 'show running-config'`。次に、ルータに直接聞く: `docker exec clab-<lab>-r1 vtysh -c 'show ip bgp summary json'` (または `show ip ospf neighbor json`)。それも空なら、ルータにはまだ何も無い。ルータは答えるのに画面が空のままなら、ログ (`docker logs <network-xray のコンテナ> 2>&1 | tail -30`: 状態を取得するコンテナ `clab-<lab>-*` の名前が出る) を見て、両方を付けて issue を開いてください。 |
| 前のラボが残っている | `sudo containerlab inspect --all` で一覧、`sudo containerlab destroy -t <lab.clab.yml> --cleanup` で消す。 |
| WSL2 | Docker Desktop (WSL2 バックエンド) か WSL2 の中の Docker で動く。PowerShell ではなく Linux のシェルで打つ。 |
| ラボを作り直したら直した設定が消えた | 直した設定は動いているコンテナの中だけに残る。ラボを作り直す(`./xray.sh`・`containerlab deploy`)と壊れた初期の設定から始まる。ルータの中で FRR だけを再起動しても、`write memory` の後でも初期の設定に戻ることがある。 |
| BGP で既定経路を流すラボ(netlab など)で `0.0.0.0/0` が選ばれない | 管理インターフェースが独自の既定経路を持つラボでは、それが BGP で学習した既定経路より優先される場合があります。X-Ray はルータが報告する経路表からパスを推定します。`--exclude-mgmt` で管理用の経路が非表示になる場合もあります。 |

**Cisco IOS に慣れている人へ:** 例題のルータは FRR です (Cisco IOL 版: `q5-ospf-iol`・`q15-bgp-ospf-static-iol`・`q21-bgp-lp-iol`)。FRR でよくある違い:

| Cisco IOS | FRR |
|---|---|
| `show ip interface brief` | `show interface brief` |
| `show ip protocols` | `show ip protocol` (出力の形も違う) |
| `show run \| section …` / `\| begin …` | `show running-config \| include …` (`section` / `begin` は無い) |
| `router ospf 1` | `router ospf` (プロセス ID なし) |
| `network 10.0.0.0 0.0.0.255 area 0` | `network 10.0.0.0/24 area 0` (ワイルドカードではなく /長さ) |
| `ip address 10.0.0.1 255.255.255.0` | `ip address 10.0.0.1/24` |
| `passive-interface eth1` (router の下) | `ip ospf passive` (`interface eth1` の下) |
| `show cdp neighbors` / `show arp` / `show mac address-table` | FRR には無い (ルーティングのソフトなので) |

## ライブで試す

同じ X-Ray の可視化が **[RouteCrushLab](https://routecrushlab.com/?ref=oss&lang=ja)** で動いています — ブラウザで動かす FRR のトラブルシュートのラボで、ネットワークが*なぜ*そう動くかを見られます。インストール不要・登録不要。

→ **[BGP の best path のラボから始める](https://routecrushlab.com/lab/tl/q21?try=guest&lang=ja&ref=oss)**
2 つの ISP が同じ経路を広告します — なぜ遅い方を通るのかを見て、直してください。

## ギャラリーを手元で開く

ブラウザで **`index.html`** を開くだけ — ビルド・サーバ・インストール不要
(または `python -m http.server --bind 127.0.0.1` → `http://localhost:8000/`)。

## 自分のページやツールに組み込む

エンジン・1 台の欄・全体図のオーバーレイ・containerlab graph テンプレート・Grafana・テーマ・自分のネットワーク: [docs/ja/embed.md](docs/ja/embed.md)。

## 例(ギャラリー)

`index.html` でランディング、または各ファイルを直接開く:

| 例 | 何を見せるか |
|---|---|
| **`frr-paste.html`** | 自分の `show ip route` + `show ip ospf neighbor` を貼る → トポロジを再構築して描画。*データ持ち込み・セットアップ不要。* |
| **`bgp-paste.html`** | 自分の `show bgp summary` + `show ip bgp` を貼る → eBGP 隣接・セッション状態・学習プレフィックスを描画。円柱で BGP プロセッサ + テーブルを表示。*小規模 eBGP・データ持ち込み。* |
| **`clab-paste.html`** | **containerlab** の `.clab.yml` を貼る → ラボのノード/リンクを X-Ray 図にマップ(OSPF 状態・障害・DeepDive)。*小規模 FRR ラボ: 2〜3 ノード(link / path / triangle)。* |
| **`srl-paste.html`** | **Nokia SR Linux** のノードの `info from state … \| as json` を貼る → そのノードの OSPF/BGP の DeepDive を描画。*FRR と同じ X-Ray の見た目を、実際の `sr_cli` の状態から。* |
| **`xray-graph.html`** | **containerlab `graph --template`** の drop-in:稼働中ラボをノード数・リンク数に固定上限のない全体図で描き、ノードをクリックでそのノードの X-Ray DeepDive (速度はラボの規模によります)。*下記 [containerlab graph テンプレート](docs/ja/embed.md#containerlab-graph-テンプレート) 参照。* |
| **`ccna-ospf.html`** | OSPF のネイバー状態(Down→Full)をルータを起動せずに1歩ずつ。DeepDive で hello・LSDB 同期・Full での経路出現を表示(RFC 2328 §10.1 に記載されたネイバー状態を表示。NBMA だけで使う Attempt は除く。各ステップは固定の例で、状態マシンを動かしてはいません)。 |
| **`bgp-session.html`** | eBGP の FSM(Idle→Established)を2つの AS 間で1歩ずつ。DeepDive で BGP プロセッサとセッショントンネルを表示し、Established で `203.0.113.0/24` を学習(RFC 4271 §8)。 |
| **`noc-live.html`** | 見本: `startPolling()` を状態の入力に繋ぐと、変わった時にビューが描き直す。 |
| **`failover.html`** | 冗長 OSPF 三角形:最短路を切る→迂回、バックアップも切る→孤立。 |
| **`embed-example.html`** | 同じ三角形を、普通の明るいページの iframe の中に (`xray-embed.js` + `embed.html`)。ページは自分の見た目のまま。 |

## スクリプトや AI アシスタントから問い合わせる

JSON の問い合わせ・MCP サーバ (stdio)・Cisco pyATS / Genie の出力・Walkthrough: [docs/ja/query.md](docs/ja/query.md)。

## スコープと保守

- **実機の状態をそのまま描くツールであってシミュレータではない** — 与えた状態を描くだけ。経路計算もプロトコル実行もしない。
- **経路の状態を取得するツールで、L2 は取得しない (未対応)** — 取得するのは interface・OSPF・BGP・経路表です。L2 (STP・LACP / EtherChannel・
  トランク・VLAN) は取得しません。スイッチだけのラボでも、ページは起動の時のプロトコル (例「(ospf)」) をタイトルに出し、OSPF / BGP の
  所は空になります。それは対応範囲外という意味で、ラボの状態ではありません。
  HSRP・VRRP・NAT も取得しません (未対応)。CML のラボでは、設定でそれら (やトランク・LACP・STP) を使うルータの DeepDive の上に、
  「未対応の設定あり」と書いた注を出します。
- **アダプタでベンダー中立** — 自分のルータ OS の `show` 出力をドキュメントの形に対応付ける
  (`frr-parse.js` が雛形、DATA-CONTRACT に対応表)。
- **ブラウザ完結・プライベート** — 貼るデモはサーバへ何も送らない。
- **なぜ `docker exec` と CLI / JSON か (gNMI や BMP でなく)** — 人が手で見るのと同じ道でルータの状態を取得します: FRR は `vtysh -c 'show … json'`、SR Linux は `sr_cli`、Cisco IOL は SSH で `show`。ルータにエージェントやデーモンを入れることも設定を変えることもないので、containerlab のふつうのイメージのまま動きます。読み取り専用です: 打つのは `show` (IOL では、自分の SSH の接続の中だけ `terminal length 0` / `terminal width 0` も)。
- **ラボの大きさ向け** — ラボの大きさのトポロジ向けで、インターネットの全経路は対象外です。合成の FRR のラボ (`scripts/scale-bench.js`・Node 24 で 1 回・古めのデスクトップ PC の 1 コア) では、1 回分の Node の処理 (全ルータの JSON を読んで 1 つの state にまとめる) が 10 台で約 6 ms・50 台で約 75 ms・100 台で約 240 ms・200 台で約 1 秒でした。これに、各ルータを `docker exec` で状態を取得する時間 (マシンによる) が加わります。
- **最小限の保守・単独メンテナ:** [動作確認した版の直後の方針](#maintenance-policy-ja) を参照してください。

## ライセンス

[MIT](LICENSE) — Copyright (c) 2026 RouteCrushLab (@routecrushlab)。

第三者のライセンス: NeXt UI 版は NeXt UI Toolkit(EPL-1.0)を同梱しています — [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) を参照。

DeepDive の右下に、小さな「Powered by RCL」のリンクが出ます。外してもかまいません(MIT)。ページの CSS に `.rcl-fb-badge { display: none !important; }` を足すか、`xray-core.js` の `_xrayEnsureFbBadge()` を呼ぶ行を消してください。
