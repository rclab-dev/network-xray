# network-xray

<img src="docs/logo/logo.svg" width="96" alt="network-xray logo">

[![rclab-dev/network-xray MCP server](https://glama.ai/mcp/servers/rclab-dev/network-xray/badges/score.svg)](https://glama.ai/mcp/servers/rclab-dev/network-xray) [![Listed on mcpservers.org](https://mcpservers.org/badge.svg)](https://mcpservers.org/servers/rclab-dev/network-xray)

**rclab-dev/network-xray** — explains, to people and to AI agents, why the routers in a containerlab or netlab lab are in the state they are in: which BGP path each router chose and why, and which OSPF adjacency is missing and what differs (FRR, SR Linux, Cisco IOL). Read-only.
You can also use the same state from an MCP server for AI agents ([quickest setup](docs/mcp.md#the-usual-setup)), from [SolvedKit](docs/solvedkit.md) for a solved check (exercises handed out as a HandsOn Pack), and in [Grafana](#into-grafana) or any page by embedding. It is a read-only part that fits into the lab tools you already use; it does not change router configurations.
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

Under the hood the drawing is a plain-JS library (`xray-core.js`) you can also embed in your own page — see [Embed the engine](#embed-the-engine).

It is **descriptive**, not a simulator: it draws the state your feed reports. And it is
**vendor-neutral** in its state shape — the fields it draws are standard `show`-command concepts. FRRouting,
**Nokia SR Linux** and **Cisco IOS-XE (IOL)** are implemented today (a mixed lab renders uniformly).
Other NOSes (Arista, Junos, …) would need their own collector that maps their `show` output to the same
state shape (see [DATA-CONTRACT.md](./DATA-CONTRACT.md)); the IOL collector is a worked example.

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

**Or let a tool do it:** `node scripts/cml-pack.js mgmt "<broken>.yaml" "<solved>.yaml" --out mylab` (your two exported lab files) adds all of the below to them, and `cml-pack` goes on to make a solved check and a folder to hand out ([docs/cml-pack.md](docs/cml-pack.md)). <!-- nx_cml_pack -->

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
   cml-xray reads that line from the console log (nothing is typed there). Or skip that and pass `--jump <user>@<its address>`.
   CML's Alpine comes with the user `cisco` / password `cisco` and sshd on — **as it is, it would let anyone on your LAN in with a password**.
   Its configuration in CML (a shell script it runs as root at boot) can close that, open the jump, and print the line:
   ```sh
   hostname nx-jump
   ip link set dev eth1 up; ip address add 172.31.255.254/24 dev eth1
   udhcpc -i eth0 -b -t 10 || true      # stays on and renews the address
   sed -i -E 's/^#?(PasswordAuthentication|KbdInteractiveAuthentication).*/\1 no/' /etc/ssh/sshd_config
   grep -q '^PasswordAuthentication no' /etc/ssh/sshd_config || echo 'PasswordAuthentication no' >> /etc/ssh/sshd_config
   sed -i -E 's/^#?AllowTcpForwarding.*/AllowTcpForwarding yes/' /etc/ssh/sshd_config      # the jump needs it; Alpine has it off
   grep -q '^AllowTcpForwarding yes' /etc/ssh/sshd_config || echo 'AllowTcpForwarding yes' >> /etc/ssh/sshd_config
   id nx >/dev/null 2>&1 || adduser -D nx      # made here: CML adds its own user (cisco) only after this script
   for u in root nx; do echo "$u:*" | chpasswd -e; done      # no password at all ("*", so a key still works)
   mkdir -p /home/nx/.ssh && echo '<your public key>' > /home/nx/.ssh/authorized_keys
   chown -R nx /home/nx/.ssh && chmod 700 /home/nx/.ssh && chmod 600 /home/nx/.ssh/authorized_keys
   rc-service sshd restart
   echo "NX-JUMP ip=$(ip -4 -o addr show dev eth0 | awk '{print $4}' | cut -d/ -f1)" > /dev/ttyS0      # ttyS0: the line CML keeps in the console log
   (a0=$(ip -4 -o addr show dev eth0 | awk '{print $4}' | cut -d/ -f1); while sleep 30; do a=$(ip -4 -o addr show dev eth0 | awk '{print $4}' | cut -d/ -f1); if [ -n "$a" ] && [ "$a" != "$a0" ]; then echo "NX-JUMP ip=$a" > /dev/ttyS0; a0=$a; fi; done) &      # a renewed lease can bring a new address (two DHCP servers on the LAN): say the new one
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
   The user must have **privilege 15** (cml-xray does not type `enable` over SSH).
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
  graph, as for the containerlab examples, and "✓ Solved" when its `check` passes ([problem format](docs/problem-format.md)).
- Tried on CML 2.11 with IOL 17.18 (`iol-xe`). The other IOS node types use the same `show` commands but have not been tried yet.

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

## Embed the engine

`network-xray` turns live router & network **state** (OSPF/BGP adjacency, routes, interfaces) into a
picture you can **reason about** — where the packet goes, why the route is (or isn't) there, and how a
failure propagates and recovers. It renders a **topology view** and an **"inside the router"
DeepDive cylinder** (forwarding plane, OSPF/BGP process, hello and an LSDB-sync indicator derived from neighbor state, and the installed route the router reports).
You control it with a few calls through the `xrayCore` API.

> This is the **same rendering core that powers [RouteCrushLab](https://routecrushlab.com/?ref=oss&lang=en)**,
> not a fork — extracted as a shared module to keep them from drifting apart.

It runs **on top of your execution engine** — paste a **containerlab** topology, replay a recorded lab,
or point it at live FRR / SR Linux / Cisco IOS-XE (IOL) — the **"why"** layer above the "what".

**On someone else's page (yours, a tool, a dashboard): use the iframe.** The engine's CSS and the classes it puts on
`<body>` style the whole page it runs in (while X-Ray is on, the page gets a dark background and light text, and class names it shares with the engine are restyled).
`xray-embed.js` puts the view in an iframe (`embed.html`, served from the same place as `xray-core.js`), so it stays
in its frame and your page's CSS does not reach it either. The calls are the same as the facade below:

```html
<div id="xray"></div>
<script src="xray-embed.js"></script>
```

```js
var x = xrayEmbed.mount('#xray', { src: 'embed.html', height: 520 });   // autoHeight: true follows the content
x.render(config, { topology, trace });
x.applyState(state);                                                     // or x.startPolling(fetcher, 3000)
x.openDeepDive();  x.on('deepdive', e => console.log(e.open));          // also 'ready', 'size', 'error'
```

Messages go only to the frame's origin and are taken only from it. A working page: `embed-example.html`. <!-- nx_embed_iframe -->

**With no script on the embedding page (a dashboard panel, a link from another tool): a URL only.** <!-- nx_embed_url -->
`embed.html?state=<URL>&poll=<seconds>` reads one JSON and draws it — `{"version": 1, "config": {...}, "topology": {...},
"trace": {...}, "state": {...}}` (the DATA-CONTRACT shapes; `"states": {"r1": {...}, ...}` for one state per router).
`poll` reads it again every 2–300 s and draws again only when it changed. Try `embed.html?state=embed-state-example.json`.

- The URL is read only from the site that serves `embed.html`. To read from another site, put `embed-allow.json` next to
  `embed.html`: `{"origins": ["https://grafana.example"]}` (that site must also allow it with CORS). A link cannot add a site,
  because anyone can write a link. Only http(s), no cookies, and the file is read as JSON (never run, never inserted as HTML).
- **containerlab:** the graph page on :8600 already redraws as the routers change, so the URL for an iframe is
  `http://<host>:8600/?embed=1&node=r1`.

| In the URL (`?` or `#`) | What it does | Where |
|---|---|---|
| `node=r1` | opens that router (only a router in the picture) | embed.html, the :8600 page, the demos |
| `deepdive=1` | opens the DeepDive | the same |
| `prefix=8.8.8.0/24` | picks that prefix, as a click on its Routing-table row does; its Best-Path Decision opens when the BGP table has it | the same |
| `embed=1` | hides the page's title, intro, top bar and footer (the replay buttons and the DeepDive stay) | the :8600 page, the demos (`embed.html` has none) |
| `embed=1&view=deepdive` | the X-Ray answer first, for a dashboard panel: the topology is hidden, the DeepDive opens and is shrunk to the frame | the :8600 page, the demos, `embed.html` |
| `skin=containerlab` | a preset skin (`signature`, `containerlab`, `flat-docs`, `accessible`, `slate-light` = the single-node panel on a light ground) | pages that load `xray-skin.js` |
| `state=…&poll=3` | the JSON to draw, read again every 3 s | `embed.html` |

The same from code: `x.openDeepDiveFor('r1')`, `x.selectPrefix('8.8.8.0/24')`, `x.setSkin('containerlab')` (or a skin object, see SKIN-CONTRACT.md).
A name that is not in the picture is ignored. `#node=r2` can be changed without reloading the page.

**The embedding page's CSP:** allow the frame with `frame-src <where network-xray is served>` (and `script-src` for the same
place if the page loads `xray-embed.js`). Some tools clean the HTML in a panel and may remove an `<iframe>` (for Grafana's Text
panel, see `disable_sanitize_html` in its docs). A tool that offers links instead (for example a NetBox custom link) can point at
`http://<host>:8600/?node={{ object.name }}&deepdive=1`.

**On a page of its own (only X-Ray on it):** load the engine and the facade directly.

```html
<script src="xray-core.js"></script>   <!-- the engine (self-injects its CSS) -->
<script src="xray-api.js"></script>    <!-- the xrayCore facade -->
```

```js
var view = xrayCore.renderTopology('#topo', config, { topology, trace });
view.applyState(state);                                   // one snapshot
view.startPolling(() => fetch('/api/state').then(r => r.json()), 3000);  // …or live
view.openDeepDive();                                      // inside the router
```

`config` / `state` shapes are in **[DATA-CONTRACT.md](./DATA-CONTRACT.md)**.

### Into Grafana

Tried with Grafana OSS 12; nothing to build on the Grafana side.

**Start in three lines** (Linux, network-xray already running on the same host at `:8600`):

```bash
cd demo/grafana
docker compose up -d          # Grafana 12 with the two plugins, the data source and the dashboard
# open http://localhost:3000  (no login, view only, this host only); network-xray elsewhere: NX_URL=http://<host>:8600 docker compose up -d
```

**Your own Grafana:** install the plugins *Infinity* (`yesoreyeram-infinity-datasource`) and *Video* (`innius-video-panel`), add an
Infinity data source, then *Dashboards → New → Import* [demo/grafana/network-xray-dashboard.json](./demo/grafana/network-xray-dashboard.json)
and type where network-xray is in its **network-xray** box. That address is opened by your browser (the picture) and by the
Grafana server (the tables), so it has to work from both. The Node graph draws an arrow on every link; it has no meaning (an
adjacency has no direction). Routers are placed where the lab's `graph-posX` / `graph-posY` labels say when every router has
them, otherwise the Node graph lays them out.

What is inside:

- **The X-Ray answer in a panel** — a panel that shows a URL in an iframe (the community panel *Video*
  `innius-video-panel`, iFrame source) with `http://<host>:8600/?embed=1&view=deepdive&node=r1` (add `&prefix=8.8.8.0/24`
  for a route): the DeepDive of r1 fits the panel - what is wrong, the routing table, the Best-Path Decision. network-xray
  sends no X-Frame-Options; if your Grafana sends a Content-Security-Policy, add the network-xray host to its `frame-src`.
  Avoid the Text panel's `disable_sanitize_html` (Grafana discourages it; Grafana Cloud does not allow it).
- **The answers as tables and a graph** — the collector writes `xray-states.json` next to `xray-states.js`
  (`http://<host>:8600/static/xray-states.json`, [DATA-CONTRACT.md](./DATA-CONTRACT.md#xray-statesjson-schema-1)). Read it with
  the Infinity data source, **Backend** parser (Grafana's server fetches it, so no CORS):
  - root `routes` → a Table: router, prefix, next hop and **why it won** (e.g. `BGP: Local Pref (100 vs 50)`);
  - root `adjacencies` → a Table: **what is wrong** on each adjacency (e.g. OSPF down, `hello 10 ⇔ 5, dead 40 ⇔ 20`), BGP state;
  - roots `nodes` and `edges` (two queries) → a Node graph: red, thick links = down or mismatched; each router shows its issue count.

## Examples (the gallery)

Open `index.html` for the gallery, or open a page directly:

| Example | What it shows |
|---|---|
| **`frr-paste.html`** | Paste your own `show ip route` + `show ip ospf neighbor` → it reconstructs the topology and draws it. *Bring your own data, zero setup.* |
| **`bgp-paste.html`** | Paste your own `show bgp summary` + `show ip bgp` → it draws your eBGP neighbors, the session state, and the prefixes you learned; the cylinder shows the BGP processor + table. *Small eBGP, bring your own data.* |
| **`clab-paste.html`** | Paste a **containerlab** `.clab.yml` → it maps your lab's nodes & links to an X-Ray diagram (OSPF state, fault, DeepDive). *Small FRR labs: 2–3 nodes (link / path / triangle).* |
| **`srl-paste.html`** | Paste a **Nokia SR Linux** node's `info from state … \| as json` → it draws that node's OSPF/BGP DeepDive. *Same X-Ray view as FRR, from real `sr_cli` state.* |
| **`xray-graph.html`** | A **containerlab `graph --template`** drop-in: render your *live* lab as a topology view with no fixed limit on nodes or links (speed depends on lab size), then click any node for its X-Ray DeepDive. *See [containerlab graph template](#containerlab-graph-template) below.* |
| **`ccna-ospf.html`** | Step the OSPF neighbor states (Down→Full) without booting a router. DeepDive shows hello, LSDB sync, and the route appearing at Full. (Shows the neighbor states described in RFC 2328 §10.1, except Attempt, which is used only on NBMA networks. Each step is a fixed example, not a running state machine.) |
| **`bgp-session.html`** | Step the eBGP FSM (Idle→Established) between two ASes. DeepDive shows the BGP processor and the session tunnel; at Established it learns `203.0.113.0/24`. (RFC 4271 §8.) |
| **`noc-live.html`** | Demo: wire `startPolling()` to a state feed; the view redraws when it changes. |
| **`failover.html`** | A redundant OSPF triangle: cut the shortest path → detour, cut the backup → isolation. |
| **`embed-example.html`** | The same triangle inside an iframe on an ordinary light page (`xray-embed.js` + `embed.html`): the page keeps its own look. |

## containerlab graph template

Already running a **[containerlab](https://containerlab.dev)** lab? `xray-graph.html` is a drop-in for
`containerlab graph --template`. It renders your live topology as a topology view with no fixed limit on nodes or links (speed depends on lab size) (the
layout is basic — it does not try to compete with NeXt UI), and then **clicking any node opens
that node's X-Ray DeepDive**: reported OSPF/BGP adjacencies, the LSDB display (prefixes from reported
OSPF/OSPFv3 routes; a local interface subnet and the resolved target prefix are used as a fallback, not a full LSDB read — SR Linux is the exception: it is read from its OSPF link-state database), and the reported installed route. However many neighbors
a node has, the DeepDive draws **all of its links at once**, each tunnel coming from the direction that
neighbor sits in the topology view (link labels are shown only where they fit).

![containerlab deploy, then `graph --template xray-graph.html` — click any node to look inside the router (OSPF/BGP, LSDB, installed route), recorded. Recorded from a real containerlab/FRR lab.](docs/clab-workflow.gif)

```
containerlab graph \
  --topo lab.clab.yml \
  --template xray-graph.html \
  --static-dir <this gallery dir> \
  -s 127.0.0.1:8080   # serves xray-core.js, xray-api.js, clab-xray-bridge.js
```

Clone this repo and point `--static-dir` at it. The topology view comes from clab's own
`{{ .Name }}` / `{{ .Data }}` injection (nodes + links), so there is no fixed limit on nodes or links; speed depends on lab size — X-Ray adds
the per-node DeepDive on top.

> `--static-dir` serves every file in that folder. When it is your clone, keep `-s 127.0.0.1:…`; to open the page from other machines, use `./xray.sh --bind 0.0.0.0`, which serves only the page files.

### Interactive topology view — `xray-graph-nextui.html`

`xray.sh`, the Docker image and the netlab tool use `xray-graph-nextui.html` by default. Explicitly selecting `xray-graph.html` gives a **static, zero-dependency** SVG topology view (plain DOM + SVG, MIT).
The **interactive** graph lets you drag nodes, pan/zoom, and watch the open DeepDive's link angles
follow the drag. To select it explicitly:

```
containerlab graph --topo lab.clab.yml --template xray-graph-nextui.html --static-dir <this gallery dir> -s 127.0.0.1:8080
```

![Recorded NeXt UI interactive graph — drag a node and the open DeepDive's tunnels re-angle live; click any node to look inside the router.](docs/nextui-deepdive.gif)

Same DeepDive engine (skin, routing table, Best-Path Decision) — only the topology view differs. The
variant bundles the NeXt UI Toolkit (**EPL-1.0**, kept in `js/` `css/` `fonts/` and attributed in
`THIRD_PARTY_NOTICES.md`); `xray-graph.html` stays pure MIT.

Want it as a panel inside your own GUI instead of a standalone graph? → see
[Embed the DeepDive in your own tool](#embed-the-deepdive-in-your-own-tool).

**Live state (optional):** `clab-collect.js` is a small Node tool that reads ONE node's real FRR
state from a running lab (`docker exec clab-<lab>-<node> vtysh -c "show … json"`) and emits a `state`
object you feed straight to the DeepDive — so the cylinder shows the *actual* OSPF/BGP adjacency,
prefixes used for the LSDB display and the reported installed route:

```
node clab-collect.js --lab <lab> --node <node> --adj eth0:peerA,eth1:peerB > state.json
# then in the browser:  view.openDeepDiveFor('<node>', state)   // state loaded from state.json
```

It maps each neighbor to its clab peer by interface (so it works on any IP plan), and supports
OSPF and BGP. The collector is checked by self-tests on recorded FRR JSON output, was run once end-to-end against a live
3-node containerlab FRR 8.4 lab (live state drives the DeepDive), and its JSON shapes are also checked against FRR 10.7.1
(netlab 26.10's default — see **Tested with** above). If your FRR version's `… json` keys
differ, collect the json yourself and pass `--fixtures <dir>` (one file per command: `ospf-neighbor.json`,
`ospf-interface.json`, `interface.json`, `route.json`, `bgp-summary.json`, `bgp.json` — not the `show_ip_….json`
names of `frr-collect.js --from-dir`; a file with another name is read as absent),
and please open an issue with the raw output. *(Without the collector the template has no router state: it draws the shape from the topology file,
marks the page **Sample view — not connected to the routers**, and its colors, lines and states are not real.)*

**Auto-wire the whole graph (optional):** `clab-xray-collect.js` does the above for *every* node in
one step — it derives each node's adjacency from the topology links, runs `clab-collect.js` per node,
and writes `xray-states.js` (`window.LIVE_STATES`) next to the assets. `xray-graph.html` loads it
automatically when present, so every node's DeepDive shows its **reported** state; if it's absent the graph
falls back to the sample view (marked as such; this step is purely additive):

```
node clab-xray-collect.js lab.clab.yml <this gallery dir>     # writes <dir>/xray-states.js
containerlab graph --topo lab.clab.yml --template xray-graph.html --static-dir <this gallery dir> -s 127.0.0.1:8080
```

**Mixed FRR + SR Linux + Cisco IOS-XE (IOL) labs:** `clab-xray-collect.js` uses its `VENDORS` table:
SR Linux kinds go to `clab-srl-collect.js` (`sr_cli`), `cisco_iol` to `clab-iosxe-collect.js` (SSH),
and every other node is tried with `clab-collect.js` (FRR `vtysh`); a node that does not answer like FRR
(for example a Linux host) is drawn but not read. All three collectors emit the **same** `state`
shape in one `window.LIVE_STATES`. To bring a single SR Linux node by hand,
`srl-paste.html` takes the same `sr_cli … | as json` output directly.

**Live mode (optional):** add `--watch` and the collector keeps re-collecting on an interval, only
rewriting `xray-states.js` when something actually changed. It also sets `window.LIVE_WATCH`, which
tells the graph to poll for updates (an ordinary HTTP read of a small signature file every 1 s on the default NeXt UI page, every 3 s on `xray-graph.html`, and of `xray-states.js` only when a router changed — no WebSocket, no server push) and refresh the **open node in place** (`applyState`, no flicker —
it redraws only when the state moves). Without `--watch` the snapshot is static and the graph never
polls, so this is purely opt-in:

```
node clab-xray-collect.js lab.clab.yml <this gallery dir> --watch &
containerlab graph --topo lab.clab.yml --template xray-graph.html --static-dir <this gallery dir> -s 127.0.0.1:8080
# shut a link in the lab → the open node's DeepDive updates within a few seconds.
```

**Hide the management interface (optional):** containerlab attaches a management network (default
`172.20.20.0/24`) to every node. Add `--exclude-mgmt` so the collector drops that interface and the
DeepDive panel shows only your topology's data links. If your lab uses a non-default mgmt subnet, pass
`--mgmt-subnet <cidr>` instead. It matches by **subnet, not interface name**, so a lab that legitimately
uses `eth0` as a data link is left untouched. Default is off (nothing hidden):

```
node clab-xray-collect.js lab.clab.yml <this gallery dir> --exclude-mgmt
```

## Single-node panel — drop-in for a "Node Properties" tab

Don't need the full graph? `xray-node-panel.js` renders **one** node's control-plane tables —
**Routing table + BGP table + Best-Path Decision** — as plain, **position-independent** panels
(no D3, no coordinates, zero dependencies). It's built for embedding beside a topology GUI whose
layout you don't control — e.g. a **containerlab / vscode-containerlab node panel**: the user picks a
node, you drop that node's state in and get the "inside the router" view the graph doesn't show.

```html
<script src="xray-node-panel.js"></script>
<div id="xray-panel"></div>
<script>
  // nodeState = the object clab-collect.js emits for one node (see DATA-CONTRACT.md)
  XrayNodePanel.render(document.getElementById('xray-panel'), nodeState);

  // want the little picture too? add the node figure with a clickable route arrow:
  XrayNodePanel.render(document.getElementById('xray-panel'), nodeState, { figure: true });
</script>
```

- **Position-independent:** nothing reads the graph geometry, so the output is identical no matter
  where the node sits — perfect when nodes are dragged around freely.
- **`{ figure: true }`:** draws the node as a see-through **cylinder** (the router; its process as a dot in the
  protocol's colour) with a thick arrow leaving it toward the chosen route's out-interface; click any
  routing-table row and the arrow swings to that prefix's out-interface. Each link runs out to the peer as a
  **gray physical wire** with a **protocol tunnel** over it when the adjacency is up — **green for OSPF,
  purple for BGP** (down/none stays gray, dashed). `figureStyle: 'box'` (or a skin with `panelFigure: "box"`)
  draws it as a box with the RoutingEngine circle instead. Omit `figure` for tables only.
- **`{ figure: true, positions: {r1:{x,y}, r2:{x,y}, …} }`:** pass the node coordinates straight from the
  topology JSON / TopoViewer annotations and each interface link is drawn at the **real angle toward its
  peer** (so the picture matches the graph). Without `positions` it falls back to a neutral fan.
- **Same Best-Path logic** as the DeepDive (Weight → LocPrf → AS-Path → Origin → MED → eBGP > iBGP), so *why a path
  won* is explained the same way.
- **Data:** `routing_table`, `bgp_routes`, `route_resolution` from `clab-collect.js` (already emitted).
- **As a file, without a browser:** `node scripts/xray-render.js <state> r1 --out r1.html` writes the same panel as one
  static page (no script, nothing loaded from elsewhere) to open anywhere or attach to a ticket. `--skin slate-light` for
  a light ground, `--figure box`, `--detail summary`, and `--before <state>` for what changed on that router, then
  before | now. What each mark means, the same in every view: [docs/showing.md](docs/showing.md).
- **Themeable:** every colour is a CSS variable (`--xnp-bg`, `--xnp-accent`, `--xnp-ok`, …) with a dark
  default — override them on `.xnp-root` to match your UI, e.g. `--xnp-bg: var(--vscode-editor-background)`.
- **Interactive example:** open `node-panel.html` (node picker + theme picker + the panel, no backend).

## Topology overlay — the whole graph, live

`xray-topo-overlay.js` is the companion that turns the **topology view itself** into a live control-plane
picture (the single-node panel looks *inside* one router; this one looks *across all of them*):

1. **Every link is coloured by its adjacency** — OSPF Full = green tunnel, BGP Established = purple
   tunnel, no session = a dashed gray wire. You watch a lab converge, or a link break, at a glance.
2. **Trace a prefix across the graph** — pick a destination and click a source node, and the
   **inferred path lights up hop by hop** with arrows, using each router’s reported routing table
   (longest-prefix match). A router with no route shows a **✕ DROP**; when the last hop delivers the
   packet off a connected (leaf) interface, the **destination network is drawn as a stub node** and the
   final arrow lands on it — a **DELIVERED** verdict (inferred from the reported routing tables, not a packet test). Break a link and the path re-routes — because the
   collected state changed.

```html
<script src="xray-topo-overlay.js"></script>
<div id="xray-topo"></div>
<script>
  // states = clab-xray-collect.js's window.LIVE_STATES ({ r1:{…}, r2:{…} });
  // positions = node coords from the topology JSON / TopoViewer annotations.
  XrayTopoOverlay.render(document.getElementById('xray-topo'), { states, positions });
</script>
```

- **Drop-in & zero-deps:** plain DOM + SVG, no D3. Derives the graph from each node's `<peer>_iface`
  fields, so you only pass the per-node states the collector already emits — no separate edge list.
- **Inferred path:** the trace follows the routing table each router reports (`routing_table`, longest-prefix
  match). It updates when the collected routes change, including after a failure.
- **Themeable:** every colour is a CSS variable (`--xto-ospf`, `--xto-bgp`, `--xto-trace`, …) on
  `.xto-root`, the same hook as the node panel — map them to your UI / VS Code theme vars.
- **`{ draggable: true }`:** drag nodes to reposition them (like the containerlab TopoViewer) — a
  click that doesn't move still just re-sources the trace. Pass `onMove(name, {x,y})` to persist the
  new coordinate back into your topology annotations. Touch works too (pointer events).
- **Interactive example:** open `topo-overlay.html` (scenario + theme picker, a one-click link-break button,
  draggable nodes).

### Click a node → look inside it (the two modules composed)

The overlay and the single-node panel are designed to work together: `onSelect(name, state)` fires when
a node is clicked (and once for the default node), so you wire it straight to `XrayNodePanel.render`
and the topology view becomes a **click-through explorer** — the graph on the left, the selected router's
**Routing / BGP / Best-Path + figure** on the right, exactly like a "Node Properties" tab:

```html
<script src="xray-topo-overlay.js"></script>
<script src="xray-node-panel.js"></script>
<div id="graph"></div><div id="detail"></div>
<script>
  var positions = { r1:{x,y}, r2:{x,y}, … };          // from the topology JSON / annotations
  XrayTopoOverlay.render(document.getElementById('graph'), { states, positions }, {
    draggable: true,
    onSelect: function (name, state) {                 // ← click a node in the graph
      XrayNodePanel.render(document.getElementById('detail'), state, { figure: true, positions });
    }
  });
</script>
```

The same `clab-collect.js` states drive both, so there's nothing to keep in sync. Add
`onMoving(name, {x,y})` (fires continuously while dragging) and re-render the detail from it, and the
figure's **interface link angles follow the layout live** as you drag nodes around. **Interactive example:**
open `topo-explorer.html` (topology view + detail side by side, draggable with live follow, link-break scenario).

## What you could build with it

- **Interactive teaching modules** — embed an OSPF/BGP walkthrough in a blog post or course.
- **Lab dashboards** — point `startPolling()` at a lab collector (not meant for production monitoring).
- **Paste-to-visualize** — drop CLI output in the browser to reconstruct a topology, no setup.
- **Postmortem & MOP figures** — render before/after state to show what rerouted, for a writeup.

(You bring the data; the engine draws it.)

## Bring your own network

Two ways to feed it:

1. **Paste (fastest)** — open `frr-paste.html` and paste a router's `show ip route` +
   `show ip ospf neighbor`. **It runs entirely in your browser — your config is never uploaded.**
   Scope of this paste page: **FRR, OSPF, small topologies**. For BGP, use
   **`bgp-paste.html`** (paste `show bgp summary` + `show ip bgp`); large meshes and other
   vendors aren't auto-parsed yet.
2. **Feed `state` directly (any vendor)** — build the documented `config`/`state` objects and call
   `view.applyState(state)`. This is how you support **Arista, Juniper or Cisco kinds other than `cisco_iol` in containerlab**: write a small
   adapter from your OS's `show` output to the shapes in
   **[DATA-CONTRACT.md](./DATA-CONTRACT.md)** (a JSON Schema of the state is in [docs/dev/states-schema.json](docs/dev/states-schema.json); the contract includes a FRR ↔ Cisco IOS `show`-command
   mapping table and the two optional seams). **`frr-parse.js` is the worked adapter template** —
   copy it and swap the regexes for your vendor.

To embed in your own page, copy this folder and replace `data.js` (the worked reference example).
The live ping/packet animation is hidden in these demos (it is traffic-specific, driven by the
optional trace seam); the engine fully supports it — see DATA-CONTRACT §Seam B.

## Theming

`xrayCore.applyTheme('troubleshoot' | 'capture' | 'destroy')` switches the three built-in palettes.
The engine ships its own CSS (self-injected) — it is not a fully CSS-variable-themeable widget yet;
treat the three themes as the supported looks.

## Install / integrate

Today this is **drop-in for the browser**: include the two `<script>` tags (above) and use the
`window.xrayCore` global. There is **no npm package, ES module, or TypeScript types yet** — it is
embedding-first (blog posts, dashboards, internal tools), not a bundler dependency. If you need
ESM/types, fork and wrap it.

## Walkthrough: scenes of a lab, played as one page <!-- nx_walkthrough -->

A **Walkthrough** is a list of scenes, each one the whole state of the lab at one moment (what the collector wrote), with a
title, a caption and a label saying where the state came from (observed, answer example, illustrative, ...).
`scripts/xray-walkthrough.js` checks it and writes **one HTML page** that plays it: the scenes on the left (click one,
Back / Next, Play), the lab and the open router's X-Ray on the right, and under each scene what changed from the scene
before (worked out from the two states, not written by hand). The engine is inside the page: it loads nothing and
works offline (attach it to a ticket, put it in a wiki). The format is [WALKTHROUGH-CONTRACT.md](WALKTHROUGH-CONTRACT.md).

```sh
node scripts/xray-walkthrough.js demo/walkthrough-q21/walkthrough.json --out q21.html     # or: ./xray.sh walkthrough demo/walkthrough-q21/walkthrough.json --out q21.html
node scripts/capture-frames.js lab.clab.yml steps.json out/ --walkthrough      # frames of a running lab + a draft out/walkthrough.json
```

From an AI assistant: the MCP tool `walkthrough_check` checks a Walkthrough file and says what each scene shows and what changed;
it writes nothing ([docs/mcp.md](docs/mcp.md#walkthrough_check)).

## Query from a script or an AI assistant

`scripts/xray-query.js` answers questions about a lab's state without a browser. It is read-only (no router is
contacted) and prints one JSON object. Input: a state file the collectors already write — a `state_<node>.json`
or a directory of them (`test/fixtures/<lab>/`), the `xray-states.js` that `clab-xray-collect.js` writes, or a
directory of saved FRR `show … json` files (`frr-collect.js --from-dir` layout).

```
node scripts/xray-query.js state test/fixtures/iosxe-q15
node scripts/xray-query.js why test/fixtures/iosxe-q15 r1 8.8.8.0/24
node scripts/xray-query.js diff demo/bgp-lp/frameA.json demo/bgp-lp/frameB.json
```

`diff` shows what changed from a baseline state you kept to the state now, by kind with the most disruptive first (an interface down, an
adjacency lost, a best path that moved, routes removed or moved), and says `none` when nothing changed; the MCP tool
`state_diff` gives the same answer ([docs/mcp.md](docs/mcp.md#state_diff)). <!-- nx_state_diff -->

`check run <problem.json> <state>` judges a lab's `check` without the page (exit 0 solved, 1 not, 2 cannot judge), and
`check verify <problem.json> <broken> <solved>` tells you whether your check fails on the broken lab and holds on the
solved one, and `check suggest` / `check init <broken> <solved>` propose the check (and a problem.json draft) from what
your fix changed ([docs/problem-format.md](docs/problem-format.md#check-a-lab-without-the-page-solvedkit)). <!-- nx_solvedkit -->

To check what a change did (an Ansible playbook, a config push), keep the state before it and compare after the next read:

```
cp -r <out-dir> before/            # the collector's output folder (state_<node>.json files)
ansible-playbook change.yml
# wait for the next read (a few seconds), then:
node scripts/xray-query.js diff before/ <out-dir> --format table
```

On a netlab lab add `--mgmt-subnet 192.168.121.0/24` (its management network; containerlab's 172.20.20.0/24 is the default).

`state` starts with `wrong` (what is wrong: an interface down, an OSPF interface with no adjacency and the values both ends must share and do not, a BGP session not Established; empty here), then nodes, links, OSPF adjacencies and BGP sessions (trimmed here):

```json
{
  "wrong": [],
  "counts": { "nodes": 3, "links": 2, "ospf_full": 2, "ospf_total": 2, "ospf_ifaces_expected": 0, "ospf_ifaces_full": 0, "ospf_ifaces_without_adjacency": 0, "bgp_established": 4, "bgp_total": 4 },
  "ospf_adjacencies": [ { "node": "r1", "neighbor_id": "2.2.2.2", "iface": "Ethernet0/1", "state": "Full", "role": "DR", "peer": "r2" } ],
  "bgp_sessions": [ { "node": "r1", "peer_ip": "2.2.2.2", "remote_as": 65001, "type": "iBGP", "state": "Established", "established": true } ]
}
```

`why` gives the BGP best path for a prefix on a node and the reason stored with it, the same field the Best-Path panel
shows: FRR's own `selectionReason`; for Cisco IOS-XE the collector derives it from the printed columns (`reason_source`
says which). When the data has no reason, `reason` is `null` with a `note` — it is not guessed (trimmed):

```json
{
  "node": "r1", "prefix": "8.8.8.0/24", "paths": 1,
  "best": { "next_hop": "2.2.2.2", "as_path": "65002", "status": "*>", "local_pref": 100, "origin": "IGP", "best": true },
  "reason": "First path received",
  "reason_source": "bgp_routes[].reason (IOS-XE: derived by the collector from the printed columns)",
  "candidates": [ "…every path for the prefix…" ]
}
```

This example is an IOS-XE capture with one path: IOS prints no reason, and the collector writes FRR's wording "First path
received" because there was nothing to compare. It is not a reason the router reported.

If the prefix is in more than one VRF, add the VRF name as a fifth argument (`why <dir> r1 10.0.0.0/24 red`).
`ospf-if <path> [node]` lists each OSPF interface's values (MTU, hello / dead, network type, area, cost, role, passive,
authentication) and, for each link, one line per value that must be equal for an adjacency but is not, e.g.
`r1 eth1 MTU 1500 ⇔ r2 eth1 MTU 1400`. A value the router did not report is `null` (`?` in the table) and is not compared.
Add `--format table` to print a plain-text table instead of JSON (`--color` adds colors in a terminal).
A missing file, an unknown node, an unknown prefix or a wrong number of arguments prints `{"error": "..."}` and exits
with code 2.

### MCP server (stdio)

**MCP security at a glance** <!-- nx_mcp_safety -->

| Question | Answer |
|---|---|
| Does it change the routers? | No. The MCP server reads state files and never contacts a router. The collector that writes them sends only fixed read commands (`show` and the like); the few exceptions, such as restarting FRR in a router where it did not come up when an example lab starts, are listed under [Read-only](#read-only). |
| Which files can the AI read? | Only under `--path` (or `NX_MCP_PATH`; without either, the folder the server started in), and anywhere only with `--allow-any-path`. A state file over 64 MB is not read, and the server writes no files. It does not look at your computer's own network. |
| Can the AI make it read the routers? | Not by default: `collect` is off so that an AI does not go and read the routers on its own. Start the server with `--allow-collect` to offer it; it uses the same read commands on a running containerlab lab. |
| Does the state hold the router configuration? | No: only what the page shows (neighbors, routes, interfaces). Started with `--policy-config` (or `XRAY_POLICY_CONFIG=1`), the collector also keeps the route-map and prefix-list names and prefixes, for `explain_plan`; passwords, keys, descriptions and community values never. |
| Does anything leave your machine? | No. The tools make no network connections, and the MCP Apps picture loads nothing from outside. |
| Passwords? | The MCP server needs none and reads none. The collector takes router logins from environment variables (`NX_IOS_USER` / `NX_IOS_PASSWORD`, `CML_USER` / `CML_PASSWORD`). |
| Why does the page's image need the Docker socket? | containerlab's routers are read with `docker exec`, so the collector needs the socket. It gives the same power as any user who can run `docker` (root on the host): use it on lab machines only. The image's `mcp` mode does not need it. |
| Who can open the page? | `xray.sh` and the `docker run` line in this README serve it on this machine only (`127.0.0.1`); it has no login. Use `--bind 0.0.0.0` only on a network you trust. |

`scripts/xray-mcp.js` serves the same questions to an MCP client (Claude Desktop, Claude Code, …) over stdio,
with no dependencies. It has 15 tools: 10 that read the lab state, 4 for a solved check (`check_run`, `check_verify`, `check_suggest`, `check_init`; see [SolvedKit](docs/solvedkit.md)) and `walkthrough_check` (`walkthrough`: a [Walkthrough](#walkthrough-scenes-of-a-lab-played-as-one-page) file checked, scene by scene). The ones that read the state: `lab_state` (`path`), `why_best_path` (`path`, `node`, `prefix`, optional `vrf`),
`list_routers` (`path`), `ospf_neighbors`, `ospf_interfaces` and `bgp_neighbors` (`path`, optional `router`), `route_lookup`
(`path`, `router`, `destination`, optional `vrf`: the longest match in the routing table the collector saved), and
`why_path` (`path`, `router`, `prefix`, optional `vrf`: the selected BGP path, the other candidates and the deciding step), and `state_diff` (`before`, `after`: what changed from a state you kept), and `explain_plan` (`path`, `router`, `lines`, optional `problem`, `requirements`, `prefix`: what each line of a proposed fix is for).
It is read-only: it only reads the path it is given, never runs commands on routers and never writes files.
Started with `--allow-collect`, it also offers `collect` (`topology`, optional `proto`): it reads a running containerlab lab's routers again with the collector's read-only commands (this tool reads the local Docker) and returns a new `path` for the other tools ([docs/mcp.md](docs/mcp.md#read-the-lab-again-collect-opt-in)). <!-- nx_mcp_collect -->
It speaks the initialize-based MCP revisions (2024-11-05 to 2025-11-25), which current MCP clients use over stdio;
the stateless 2026-07-28 revision is not implemented.

```json
{
  "mcpServers": {
    "network-xray": {
      "command": "node",
      "args": ["/path/to/network-xray/scripts/xray-mcp.js", "--path", "/path/to/your-lab"]
    }
  }
}
```

With Claude Code: `claude mcp add network-xray -- node /path/to/network-xray/scripts/xray-mcp.js --path /path/to/your-lab` (on Windows, give the
`C:\...\scripts\xray-mcp.js` path). If you add it with `--scope project`, Claude Code asks once before it starts the server.
Add `--path <state>` after `xray-mcp.js` (or set `NX_MCP_PATH`) and the tools read that state when the client gives no `path`; the server reads only under that folder (without `--path`, the folder it starts in; `--allow-any-path` reads anywhere) ([docs/mcp.md](docs/mcp.md)).

More detail (which files `path` can point at, a lab running with `xray.sh`, other clients): [docs/mcp.md](docs/mcp.md).

A client that draws MCP Apps (the `io.modelcontextprotocol/ui` extension) also gets a picture under the answer of `lab_state`, `why_best_path`, `why_path`
and `ospf_neighbors`: the X-Ray view of that router, with the prefix picked. It is one HTML resource that loads nothing from outside; no URL is
returned and the answers the model reads are the same. Other clients see the tools as before ([docs/mcp.md](docs/mcp.md#a-picture-in-the-chat-mcp-apps)). <!-- nx_mcp_apps -->
Checked: the picture shows in Cursor (its Agent chat) and Claude Desktop; Claude Code and Codex give the text answers.

Then ask, for example, "use lab_state on /path/to/network-xray/test/fixtures/iosxe-q15" or "why does r1 pick
its path to 8.8.8.0/24?" or "which route does r1 use for 8.8.8.8?". Relative paths are resolved from the server's working directory, so absolute paths are safest.

### From Cisco pyATS / Genie output

If you already collect `show` output with Cisco pyATS, network-xray can read Genie's parsed JSON instead of logging
in to the routers itself. One folder per router, one file per command (`genie_` + the command with `_` for spaces):

```
<dir>/r1/genie_show_ip_bgp.json
<dir>/r1/genie_show_ip_route.json
<dir>/r2/genie_show_ip_bgp.json
```

It reads `show ip ospf neighbor`, `show ip ospf interface` (and `brief`), `show ip interface` (and `brief`), `show ip route`,
`show ip bgp summary`, `show ip bgp` and `show ip protocols` (IOS-XE). The same folder works as `path` for every
MCP tool and for `xray-query.js`:

```
node scripts/xray-query.js why test/fixtures/genie-iosxe/q21 r1 8.8.8.0/24
node genie-to-xray.js test/fixtures/genie-iosxe/q21 --out /tmp/q21-genie     # writes xray-states.js for the graph pages
```

Links between routers come from `--topo <lab.clab.yml>`, else from interfaces in the same subnet (addresses in
`--mgmt-subnet`, default containerlab's 172.20.20.0/24, are left out). A value Genie does not give stays unknown (`?`):
the BGP reason is derived from the printed columns, as for IOS-XE, and marked as derived. Checked against IOS-XE
(Cisco IOL 17.18.02) captures: OSPF and BGP, default VRF, IPv4. No pyATS code is included or needed; the key map is
in [docs/dev/genie-mapping.md](docs/dev/genie-mapping.md).

**Another device or source?** Write a reader in your own repository and list it: [docs/readers.md](docs/readers.md).

## Embed the DeepDive in your own tool

X-Ray's per-node **DeepDive** is a self-contained component you can drop into another UI —
a containerlab GUI, a NOC dashboard, an internal tool — **without any co-development**. You give
it one node's `state`; it renders the inside-the-router view. That is the whole contract.

```html
<script src="xray-core.js"></script>
<script src="xray-api.js"></script>
<div id="topo"></div>
<div class="xray-deep-engine"></div>   <!-- DeepDive host; hide #topo if you already have a topology view -->

<script>
  var view = xrayCore.renderTopology('#topo', config, { topology });
  // when the user selects a node in *your* UI, hand X-Ray that node's state:
  view.openDeepDiveFor('r1', stateForR1);   // state = one show-command dump — see DATA-CONTRACT §4
  view.startPolling(() => fetch('/state/r1').then(r => r.json()), 3000);  // …keep it live
</script>
```

**Where `state` comes from is up to you** — anything that can emit the documented shape. For
containerlab / FRR, **`clab-collect.js`** builds it per node from `vtysh … json` (routes, OSPF/BGP
adjacency, the installed next-hop). Any other vendor: map its `show` output the same way (FRR↔Cisco
table in DATA-CONTRACT).

**Already have a topology GUI** (containerlab's `graph`, a VS Code view, …)? Keep your topology view —
X-Ray only needs the DeepDive host (`.xray-deep-engine`) and a per-node `state`. It complements a
topology view; it doesn't replace it.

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

[MIT](./LICENSE) — Copyright (c) 2026 RouteCrushLab (@routecrushlab).

Third-party: the NeXt UI view bundles the NeXt UI Toolkit (EPL-1.0) — see [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).

The DeepDive shows a small "Powered by RCL" link in its bottom-right corner. You're free to remove it (MIT): add `.rcl-fb-badge { display: none !important; }` to your page's CSS, or delete the `_xrayEnsureFbBadge()` call in `xray-core.js`.

---

# 日本語

**rclab-dev/network-xray** — containerlab と netlab のラボのルータが、なぜ今の状態なのかを、人と AI エージェントに説明する道具です: 各ルータがどの BGP の経路をなぜ選んだか、どの OSPF の隣接が無く、何が違うか (FRR・SR Linux・Cisco IOL)。読むだけです。
同じ状態をほかの方法でも: AI エージェント向けの MCP のサーバ ([いちばん短い設定](docs/ja/mcp.md#よくある使い方))・判定を作る [SolvedKit](docs/ja/solvedkit.md) (演習は HandsOn Pack で配布できます)・埋め込みで [Grafana](#grafana-に入れる) などのページへ。今ある仕組みに組み込むモジュールで、ネットワークの設定は変えません。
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

描画の中身は素の JS のライブラリ (`xray-core.js`) で、自分のページにも組み込めます — [エンジンを組み込む](#エンジンを組み込む) を見てください。

**シミュレータではなく、実機の状態をそのまま描く (descriptive)**: 入力で報告された状態を描くだけで、経路の計算もプロトコルの実行も
しません。また状態の形が**ベンダー中立**で、描く項目は標準的な `show` コマンドの概念です。
FRRouting・**Nokia SR Linux**・**Cisco IOS-XE (IOL)** は実装済みです (混ざったラボも同じように描けます)。
ほかの OS (Arista・Junos など) は、その `show` の出力を同じ状態の形に直す collector がそれぞれ要ります ([DATA-CONTRACT.md](./DATA-CONTRACT.md))。IOL の collector がその例です。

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

**ツールに任せる:** `node scripts/cml-pack.js mgmt "<壊れた版>.yaml" "<直した版>.yaml" --out mylab` (書き出した自分の 2 つのラボのファイル) で、そのファイルに下の全部を足します。`cml-pack` はそのまま答え合わせの条件と配布用のフォルダまで作ります ([docs/ja/cml-pack.md](docs/ja/cml-pack.md))。 <!-- nx_cml_pack -->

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
   (cml-xray はこの行をコンソールのログから取得します・そこには何も打ちません)。この行を出さない時は `--jump <ユーザ>@<そのアドレス>` を渡します。
   CML の Alpine は既定でユーザ `cisco` / パスワード `cisco`・sshd が動いています — **そのままだと LAN の誰でもパスワードで入れます**。
   CML でのその設定 (起動の時に root で走るシェルの手順) で閉じ、中継ノードとして通れる様にし、行を出します:
   ```sh
   hostname nx-jump
   ip link set dev eth1 up; ip address add 172.31.255.254/24 dev eth1
   udhcpc -i eth0 -b -t 10 || true      # 動き続けて DHCP で IP アドレスを更新する
   sed -i -E 's/^#?(PasswordAuthentication|KbdInteractiveAuthentication).*/\1 no/' /etc/ssh/sshd_config
   grep -q '^PasswordAuthentication no' /etc/ssh/sshd_config || echo 'PasswordAuthentication no' >> /etc/ssh/sshd_config
   sed -i -E 's/^#?AllowTcpForwarding.*/AllowTcpForwarding yes/' /etc/ssh/sshd_config      # 中継に要る (Alpine は既定で off)
   grep -q '^AllowTcpForwarding yes' /etc/ssh/sshd_config || echo 'AllowTcpForwarding yes' >> /etc/ssh/sshd_config
   id nx >/dev/null 2>&1 || adduser -D nx      # ここで作る (CML のユーザ cisco はこの手順の後に作られる)
   for u in root nx; do echo "$u:*" | chpasswd -e; done      # パスワードを無しに ("*" = 鍵では入れる)
   mkdir -p /home/nx/.ssh && echo '<あなたの公開鍵>' > /home/nx/.ssh/authorized_keys
   chown -R nx /home/nx/.ssh && chmod 700 /home/nx/.ssh && chmod 600 /home/nx/.ssh/authorized_keys
   rc-service sshd restart
   echo "NX-JUMP ip=$(ip -4 -o addr show dev eth0 | awk '{print $4}' | cut -d/ -f1)" > /dev/ttyS0      # ttyS0 = CML がコンソールのログに残す行
   (a0=$(ip -4 -o addr show dev eth0 | awk '{print $4}' | cut -d/ -f1); while sleep 30; do a=$(ip -4 -o addr show dev eth0 | awk '{print $4}' | cut -d/ -f1); if [ -n "$a" ] && [ "$a" != "$a0" ]; then echo "NX-JUMP ip=$a" > /dev/ttyS0; a0=$a; fi; done) &      # DHCP の更新で IP アドレスが変わる事がある (LAN に DHCP サーバが 2 つ等): 新しい IP アドレスを書き直す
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
   ユーザは **privilege 15** にします (cml-xray は SSH では `enable` を打ちません)。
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
- **応答しなくなったルータ** (CML で止めた・SSH が詰まった) は約 20 秒で灰色になり、注記が出ます。DeepDive は最後に取得できた状態を、その時刻の印付きで
  出します。ほかのルータは取得し続けます。Start し直すと、起動し終わった後にまた取得します。
- **問題文のバナーと「✓ Solved」:** `--problem <ファイル>` (または cml-xray を起動したフォルダの `<ラボの名前>.problem.json`) で、containerlab の
  例題と同じく図の上に問題文が出て、`check` が通ると「✓ Solved」が出ます ([問題の形式](docs/problem-format.md))。
- 試したのは CML 2.11 + IOL 17.18 (`iol-xe`) です。ほかの IOS のノードの種類も同じ `show` を使いますが、まだ試していません。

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

## エンジンを組み込む

`network-xray` は、生きたルータ／ネットワークの**状態**(OSPF/BGP の隣接・経路・インターフェース)を、
**筋道立てて考えられる絵**にします — パケットがどこへ向かうか、なぜ経路が在る(または無い)のか、
障害がどう波及し復旧するか。**全体トポロジ**と、**「ルータの中」を見る DeepDive 円柱**(転送プレーン、
OSPF/BGP プロセス、hello とネイバー状態から出す LSDB 同期の表示、ルータが報告するインストール経路)を描きます。操作は
`xrayCore` API を数回呼び出すだけです。

> これは **[RouteCrushLab](https://routecrushlab.com/?ref=oss&lang=ja) を動かしているのと同じ描画コア**で、
> フォークではありません — 共有モジュールとして切り出し、本体と食い違わないようにしています。

**実行エンジンの"上"に乗ります** — containerlab のトポロジを貼る／記録したラボを再生する／ライブの
FRR・SR Linux・Cisco IOS-XE (IOL) に向ける。「何が(what)」の上に立つ「なぜ(why)」の層です。

**よそのページ (あなたのページ・ツール・ダッシュボード) には iframe で入れてください。** エンジンの CSS と、エンジンが `<body>` に
付ける印は、動いているページ全体に効きます (X-Ray を開いている間、ページは黒地に明るい文字になり、エンジンと同じ名前の class を使うコンポーネントも見た目が変わります)。
`xray-embed.js` は画面を iframe (`embed.html`・`xray-core.js` と同じ所に置く) の中に入れるので、効き目は枠の中に留まり、
あなたのページの CSS も画面に届きません。呼び方は下のファサードと同じです:

```html
<div id="xray"></div>
<script src="xray-embed.js"></script>
```

```js
var x = xrayEmbed.mount('#xray', { src: 'embed.html', height: 520 });   // autoHeight: true で中身の高さに合わせる
x.render(config, { topology, trace });
x.applyState(state);                                                     // または x.startPolling(fetcher, 3000)
x.openDeepDive();  x.on('deepdive', e => console.log(e.open));          // ほかに 'ready'・'size'・'error'
```

メッセージは枠の origin にだけ送り、枠からの物だけを受けます。動くページ: `embed-example.html`。 <!-- nx_embed_iframe -->

**埋め込むページで script を動かせない時 (ダッシュボードの枠・ほかのツールからのリンク): URL だけで。** <!-- nx_embed_url -->
`embed.html?state=<URL>&poll=<秒>` が JSON を 1 つ読んで描きます — `{"version": 1, "config": {...}, "topology": {...},
"trace": {...}, "state": {...}}` (DATA-CONTRACT の形・ルータごとなら `"states": {"r1": {...}, ...}`)。
`poll` は 2〜300 秒ごとに読み直し、変わった時だけ描き直します。試す: `embed.html?state=embed-state-example.json`。

- 読むのは `embed.html` を置いた所と同じサイトの URL だけです。別のサイトから読むには、`embed.html` の隣に
  `embed-allow.json` を置きます: `{"origins": ["https://grafana.example"]}` (そのサイト側も CORS で許すこと)。リンクでは
  サイトを足せません (リンクは誰でも書けるため)。http(s) だけ・cookie は送らず・JSON として読むだけ (動かさない・HTML として入れない)。
- **containerlab:** :8600 の graph のページはルータが変わると自分で描き直すので、iframe には
  `http://<host>:8600/?embed=1&node=r1` を置けば足ります。

| URL に (`?` か `#`) | すること | どこで |
|---|---|---|
| `node=r1` | そのルータを開く (絵にあるルータだけ) | embed.html・:8600 のページ・デモ |
| `deepdive=1` | DeepDive を開く | 同じ |
| `prefix=8.8.8.0/24` | その経路を選ぶ (Routing table の行を押したのと同じ)・BGP の表にあれば Best-Path Decision も開く | 同じ |
| `embed=1` | ページの見出し・説明・上部のバナー・フッターを隠す (再生のボタンと DeepDive は残る) | :8600 のページ・デモ (`embed.html` には元から無い) |
| `embed=1&view=deepdive` | X-Ray の答えを先に (ダッシュボードの枠向け): 全体図を隠し、DeepDive を開いて枠に合わせて縮める | :8600 のページ・デモ・`embed.html` |
| `skin=containerlab` | 決まった skin (`signature`・`containerlab`・`flat-docs`・`accessible`・`slate-light` = 単ノードパネルを明るい地で) | `xray-skin.js` を読むページ |
| `state=…&poll=3` | 描く JSON・3 秒ごとに読み直す | `embed.html` |

コードからも同じ: `x.openDeepDiveFor('r1')`・`x.selectPrefix('8.8.8.0/24')`・`x.setSkin('containerlab')` (skin の形でも可・SKIN-CONTRACT.md)。
絵に無い名前は何もしません。`#node=r2` はページを読み直さずに変えられます。

**埋め込むページの CSP:** `frame-src <network-xray を置いた所>` で枠を許します (`xray-embed.js` を読むなら、同じ所を `script-src` にも)。
枠の中の HTML を掃除するツールは `<iframe>` を消すことがあります (Grafana の Text パネルは、その文書の `disable_sanitize_html` を参照)。
リンクを置く形のツール (例: NetBox の custom link) は `http://<host>:8600/?node={{ object.name }}&deepdive=1` を指せます。

**X-Ray だけのページなら:** エンジンとファサードを直接読み込みます。

```html
<script src="xray-core.js"></script>   <!-- エンジン本体(CSS を自己注入) -->
<script src="xray-api.js"></script>    <!-- xrayCore ファサード -->
```

```js
var view = xrayCore.renderTopology('#topo', config, { topology, trace });
view.applyState(state);                                   // スナップショット1枚
view.startPolling(() => fetch('/api/state').then(r => r.json()), 3000);  // …またはライブ
view.openDeepDive();                                      // ルータの中へ
```

`config` / `state` の形は **[DATA-CONTRACT.md](./DATA-CONTRACT.md)** にあります。

### Grafana に入れる

Grafana OSS 12 で試しました。Grafana の側で作る物はありません。

**3 行で始める** (Linux・network-xray が同じマシンの `:8600` で動いている時):

```bash
cd demo/grafana
docker compose up -d          # Grafana 12 とプラグイン 2 つ・data source・dashboard が一度に立つ
# http://localhost:3000 を開く (ログイン無し・見るだけ・この機械からだけ)。network-xray が別の機械なら NX_URL=http://<host>:8600 docker compose up -d
```

**自分の Grafana に入れる:** プラグイン *Infinity* (`yesoreyeram-infinity-datasource`) と *Video* (`innius-video-panel`) を入れ、
Infinity の data source を足して、*Dashboards → New → Import* で [demo/grafana/network-xray-dashboard.json](./demo/grafana/network-xray-dashboard.json)
を読み、**network-xray** の欄に network-xray の場所を書きます。この場所はブラウザ (絵) と Grafana のサーバー (表) の両方から開くので、
両方から届く場所にします。Node graph は線に矢印を付けますが、意味はありません (隣接に向きは無い)。ラボの全ルータに
`graph-posX` / `graph-posY` のラベルがあればその位置に、無ければ Node graph が自分で並べます。

中身:

- **X-Ray の答えをパネルに** — URL を iframe で出すパネル (community の *Video* `innius-video-panel` の iFrame) に
  `http://<host>:8600/?embed=1&view=deepdive&node=r1` (経路なら `&prefix=8.8.8.0/24` も) を入れると、r1 の DeepDive が
  パネルに収まります (何が悪いか・経路表・Best-Path Decision)。network-xray は X-Frame-Options を付けません。Grafana が
  Content-Security-Policy を送る時は、その `frame-src` に network-xray の場所を足します。Text パネルの
  `disable_sanitize_html` は使わない (Grafana が勧めておらず、Grafana Cloud では使えない)。
- **答えを表と図に** — collector は `xray-states.js` の隣に `xray-states.json` も書きます
  (`http://<host>:8600/static/xray-states.json`・[DATA-CONTRACT.md](./DATA-CONTRACT.md#xray-statesjson-schema-1))。Infinity data
  source の **Backend** の parser で状態を取得する (Grafana のサーバーが取りに行くので CORS は掛からない):
  - root `routes` → Table: ルータ・prefix・次の hop・**勝った理由** (例 `BGP: Local Pref (100 vs 50)`)
  - root `adjacencies` → Table: 隣接ごとの**何が悪いか** (例 OSPF down・`hello 10 ⇔ 5, dead 40 ⇔ 20`)・BGP の状態
  - root `nodes` と `edges` (query 2 つ) → Node graph: 赤く太い線 = down か食い違い・ルータに問題の数

## 例(ギャラリー)

`index.html` でランディング、または各ファイルを直接開く:

| 例 | 何を見せるか |
|---|---|
| **`frr-paste.html`** | 自分の `show ip route` + `show ip ospf neighbor` を貼る → トポロジを再構築して描画。*データ持ち込み・セットアップ不要。* |
| **`bgp-paste.html`** | 自分の `show bgp summary` + `show ip bgp` を貼る → eBGP 隣接・セッション状態・学習プレフィックスを描画。円柱で BGP プロセッサ + テーブルを表示。*小規模 eBGP・データ持ち込み。* |
| **`clab-paste.html`** | **containerlab** の `.clab.yml` を貼る → ラボのノード/リンクを X-Ray 図にマップ(OSPF 状態・障害・DeepDive)。*小規模 FRR ラボ: 2〜3 ノード(link / path / triangle)。* |
| **`srl-paste.html`** | **Nokia SR Linux** のノードの `info from state … \| as json` を貼る → そのノードの OSPF/BGP の DeepDive を描画。*FRR と同じ X-Ray の見た目を、実際の `sr_cli` の状態から。* |
| **`xray-graph.html`** | **containerlab `graph --template`** の drop-in:稼働中ラボをノード数・リンク数に固定上限のない全体図で描き、ノードをクリックでそのノードの X-Ray DeepDive (速度はラボの規模によります)。*下記 [containerlab graph テンプレート](#containerlab-graph-テンプレート) 参照。* |
| **`ccna-ospf.html`** | OSPF のネイバー状態(Down→Full)をルータを起動せずに1歩ずつ。DeepDive で hello・LSDB 同期・Full での経路出現を表示(RFC 2328 §10.1 に記載されたネイバー状態を表示。NBMA だけで使う Attempt は除く。各ステップは固定の例で、状態マシンを動かしてはいません)。 |
| **`bgp-session.html`** | eBGP の FSM(Idle→Established)を2つの AS 間で1歩ずつ。DeepDive で BGP プロセッサとセッショントンネルを表示し、Established で `203.0.113.0/24` を学習(RFC 4271 §8)。 |
| **`noc-live.html`** | 見本: `startPolling()` を状態の入力に繋ぐと、変わった時にビューが描き直す。 |
| **`failover.html`** | 冗長 OSPF 三角形:最短路を切る→迂回、バックアップも切る→孤立。 |
| **`embed-example.html`** | 同じ三角形を、普通の明るいページの iframe の中に (`xray-embed.js` + `embed.html`)。ページは自分の見た目のまま。 |

## containerlab graph テンプレート

すでに **[containerlab](https://containerlab.dev)** でラボを動かしているなら、`xray-graph.html` が
`containerlab graph --template` の drop-in です。稼働中トポロジをノード数・リンク数に固定上限のない全体図で描き
(レイアウトは基本的なもので、NeXt UI と競うことは目指していません)、**ノードをクリックするとその
ノードの X-Ray DeepDive** が開きます:報告された OSPF/BGP 隣接・LSDB 表示・インストール経路。LSDB 表示は報告された OSPF/OSPFv3 経路のプレフィックスを使い、無ければローカルのインターフェースのサブネットと解決した宛先を使います。LSDB 全体は取得していません (SR Linux だけは OSPF のリンク状態データベースから取得します)。隣が何台あっても、
そのノードの**リンクを全部いっぺんに**描き、どのトンネルも全体図でその相手がいる向きから入ります(リンクの名前は置ける所だけに出します)。

![containerlab deploy のあと graph --template xray-graph.html — ノードをクリックするとルータの中 (OSPF/BGP・LSDB・インストール経路) が見える。本物の containerlab/FRR のラボで記録](docs/clab-workflow.gif)

```
containerlab graph \
  --topo lab.clab.yml \
  --template xray-graph.html \
  --static-dir <この gallery ディレクトリ> \
  -s 127.0.0.1:8080   # xray-core.js / xray-api.js / clab-xray-bridge.js を serve
```

このリポジトリを clone して `--static-dir` をそこへ向けるだけ。全体図は clab 自身の
`{{ .Name }}` / `{{ .Data }}`(nodes + links)注入から作るのでノード数・リンク数に固定上限はありません (速度はラボの規模によります) — X-Ray は
その上に per-node DeepDive を足します。

> `--static-dir` はそのフォルダの全部のファイルを配信します。clone をそのまま指す時は `-s 127.0.0.1:…` のままに。ほかのマシンから開くなら `./xray.sh --bind 0.0.0.0` を使ってください (ページのファイルだけを配信します)。

### インタラクティブな全体図 — `xray-graph-nextui.html`

`xray.sh`・Docker イメージ・netlab tool の既定は `xray-graph-nextui.html` です。`xray-graph.html` を明示すると**静的・依存ゼロ**の SVG 全体図(素の DOM + SVG・MIT)になります。
**インタラクティブ**なグラフ(ノードをドラッグ・パン/ズームし、開いた DeepDive のリンク角度が
ドラッグに追随する)を明示的に選ぶには:

```
containerlab graph --topo lab.clab.yml --template xray-graph-nextui.html --static-dir <この gallery ディレクトリ> -s 127.0.0.1:8080
```

![記録済みの NeXt UI インタラクティブグラフ — ノードをドラッグすると開いた DeepDive のトンネルがライブで角度追随・ノードクリックでルータの中を見る。](docs/nextui-deepdive.gif)

DeepDive エンジン(skin・routing table・Best-Path Decision)は共通で、違いは全体図だけ。変種は
NeXt UI Toolkit(**EPL-1.0**・`js/` `css/` `fonts/` に同梱し `THIRD_PARTY_NOTICES.md` に帰属明記)を bundle します。
`xray-graph.html` は純 MIT のままです。

単独のグラフではなく、自分の GUI の中の欄として使いたい時は → [自分のツールに DeepDive を埋め込む](#自分のツールに-deepdive-を埋め込む)

**live state(任意):** `clab-collect.js` は、稼働中ラボの1ノードの実 FRR 状態を取得し
(`docker exec clab-<lab>-<node> vtysh -c "show … json"`)、DeepDive にそのまま渡せる `state` を出す
小さな Node ツールです。円柱には報告された OSPF/BGP 隣接・LSDB 表示用のプレフィックス・インストール経路が出ます:

```
node clab-collect.js --lab <lab> --node <node> --adj eth0:peerA,eth1:peerB > state.json
# ブラウザ側:  view.openDeepDiveFor('<node>', state)   // state.json を読み込んで渡す
```

neighbor を interface で clab ピアにマップする(任意 IP プランで動く)・OSPF/BGP 対応。collector は
記録した FRR の JSON 出力の self-test で確かめ、3 台の containerlab FRR 8.4 ラボで一度 live で通しました(live state が
DeepDive を駆動)。JSON の形は FRR 10.7.1 (netlab 26.10 の既定) でも確かめています。それ以外の FRR で `… json` のキーが違う
場合は自分で json を集め `--fixtures <dir>` で渡し (コマンドごとに 1 ファイル: `ospf-neighbor.json`・`ospf-interface.json`・
`interface.json`・`route.json`・`bgp-summary.json`・`bgp.json`。`frr-collect.js --from-dir` の `show_ip_….json` の名前ではありません。
ほかの名前のファイルは無いものとして読みます)、raw 出力を issue で報告ください。*(collector 無しではルータの状態がありません。トポロジのファイルから形だけを描き、
ページに **見本の図 — ルータにはつないでいません** と出します。色・線・状態は実物ではありません。)*

**全体を一度に (任意):** `clab-xray-collect.js` は上のことを*全部の*ノードに一度に行います — トポロジのリンクから各ノードの隣接を求め、ノードごとに `clab-collect.js` を動かし、`xray-states.js` (`window.LIVE_STATES`) を資産の隣に書きます。`xray-graph.html` はこれがあれば自動で読み、各ノードの DeepDive に**報告された**状態を出します。無ければ合成の雛形に戻ります (足すだけの手順です):

```
node clab-xray-collect.js lab.clab.yml <この gallery ディレクトリ>     # writes <dir>/xray-states.js
containerlab graph --topo lab.clab.yml --template xray-graph.html --static-dir <この gallery ディレクトリ> -s 127.0.0.1:8080
```
**混在ラボ:** `clab-xray-collect.js` は `VENDORS` 表で振り分けます。SR Linux の kind は `clab-srl-collect.js` (`sr_cli`)、`cisco_iol` は `clab-iosxe-collect.js` (SSH)、その他のノードは、FRR 用の `clab-collect.js` (`vtysh`) で収集を試みます。FRR の様に答えないノード (Linux のホストなど) は図には出ますが、状態は取得しません (未対応)。3 つの collector は同じ `state` の形を使い、1 つの `window.LIVE_STATES` に入ります。SR Linux 1 台を手で渡すには `srl-paste.html` に `sr_cli … | as json` の出力を貼れます。

**ライブ (任意):** `--watch` を付けると collector は一定の間隔で集め直し、何か変わった時だけ `xray-states.js` を書き換えます。`window.LIVE_WATCH` も立てるので、グラフは更新を問い合わせ (既定の NeXt UI の画面は 1 秒ごと・`xray-graph.html` は 3 秒ごとに小さな印のファイルを普通の HTTP で読み、ルータが変わった時だけ `xray-states.js` を読む。WebSocket やサーバからの push はありません)、**開いているノードをその場で**書き換えます (`applyState`・ちらつかず、状態が動いた時だけ描き直す)。`--watch` 無しなら静的なスナップショットで、問い合わせもしません:

```
node clab-xray-collect.js lab.clab.yml <この gallery ディレクトリ> --watch &
containerlab graph --topo lab.clab.yml --template xray-graph.html --static-dir <この gallery ディレクトリ> -s 127.0.0.1:8080
# ラボでリンクを止める → 開いているノードの DeepDive が数秒で変わる。
```
**管理インターフェースを隠す (任意):** containerlab は全ノードに管理用ネットワーク (既定 `172.20.20.0/24`) を付けます。`--exclude-mgmt` を付けると collector がその IF を外し、DeepDive にはトポロジのデータ用リンクだけが出ます。既定以外の管理用ネットワークなら `--mgmt-subnet <cidr>` を渡します。**IF の名前ではなくサブネット**で見分けるので、`eth0` をデータ用に使うラボもそのままです。既定は無効 (何も隠さない):

```
node clab-xray-collect.js lab.clab.yml <この gallery ディレクトリ> --exclude-mgmt
```
## 1 台の欄 — 「Node Properties」 タブにそのまま入れる

全体図が要らない時は、`xray-node-panel.js` が**1 台**のコントロールプレーンの表 — **経路表 + BGP の表 + Best-Path Decision** — を、**位置に依存しない**素の欄として描きます (D3 も座標も依存も無し)。レイアウトを自分で決められないトポロジの GUI の隣に置く用 — 例えば **containerlab / vscode-containerlab のノードの欄**: 利用者がノードを選んだら、そのノードの状態を入れると、グラフには出ない「ルータの中」が見えます。

```html
<script src="xray-node-panel.js"></script>
<div id="xray-panel"></div>
<script>
  // nodeState = clab-collect.js が 1 ノード分出すオブジェクト (DATA-CONTRACT.md 参照)
  XrayNodePanel.render(document.getElementById('xray-panel'), nodeState);

  // 小さな図も欲しい時は、経路の矢印をクリックできるノードの図を足す:
  XrayNodePanel.render(document.getElementById('xray-panel'), nodeState, { figure: true });
</script>
```
- **位置に依存しない:** グラフの座標を読まないので、ノードがどこにあっても同じ出力 — ノードを自由に動かす時に向きます。
- **`{ figure: true }`:** ノードを透けた**円柱** (ルータ・中のプロセスはプロトコルの色の点) で描き、選んだ経路の出口 IF へ太い矢印が出る。経路表の行をクリックするとその宛先の出口 IF へ矢印が向く。リンクは**灰色の物理線**、隣接が上がっていればその上に**プロトコルのトンネル** (**OSPF は緑・BGP は紫**、down / 無しは灰色の点線)。`figureStyle: 'box'` (または skin の `panelFigure: "box"`) で箱 + RoutingEngine の円の絵に。`figure` を省くと表だけ。
- **`{ figure: true, positions: {r1:{x,y}, r2:{x,y}, …} }`:** トポロジの JSON / TopoViewer の注釈の座標を渡すと、各リンクを**相手への本当の角度**で描く (図がグラフと合う)。`positions` が無ければ扇形。
- **DeepDive と同じ Best-Path の順** (Weight → LocPrf → AS-Path → Origin → MED → eBGP > iBGP) = *なぜその経路が勝ったか*を同じように説明します。
- **データ:** `clab-collect.js` が出す `routing_table`・`bgp_routes`・`route_resolution` (もう出している物)。
- **ブラウザ無しでファイルに:** `node scripts/xray-render.js <state> r1 --out r1.html` で同じパネルを 1 枚の静的なページに (スクリプト無し・
  外から何も読まない) = どこでも開ける・チケットに付けられる。`--skin slate-light` で明るい地・`--figure box`・`--detail summary`・
  `--before <state>` でそのルータで変わった所と前 | 今。どの見せ方でも同じ印の意味: [docs/ja/showing.md](docs/ja/showing.md)。
- **テーマ:** 色はすべて CSS 変数 (`--xnp-bg`・`--xnp-accent`・`--xnp-ok` …・既定は暗色)。`.xnp-root` で上書きして自分の UI に合わせる、例 `--xnp-bg: var(--vscode-editor-background)`。
- **動く例:** `node-panel.html` (ノードとテーマを選べる・バックエンド無し)。

## 全体図のオーバーレイ — グラフ全体をライブで

`xray-topo-overlay.js` は**全体図そのもの**をライブのコントロールプレーンの絵にします (1 台の欄は 1 台の*中*を、こちらは*全部をまたいで*見る):

1. **リンクを隣接で色分け** — OSPF Full = 緑のトンネル・BGP Established = 紫のトンネル・セッション無し = 灰色の破線。ラボが収束する様子やリンクが切れる様子を一目で見られます。
2. **宛先をグラフの上でたどる** — 宛先を選んで送信元のノードをクリックすると、各ルータが報告する経路表 (最長一致) から**推定した経路**が 1 ホップずつ矢印で光ります。経路の無いルータは **✕ DROP**。最後のホップが接続 (leaf) の IF から出す時は、**宛先のネットワークを小さなノードで描き**、最後の矢印がそこに届く — **DELIVERED** (報告された経路表からの推定で、パケットの試験ではありません)。リンクを切ると経路が変わります — 集めた状態が変わったからです。

```html
<script src="xray-topo-overlay.js"></script>
<div id="xray-topo"></div>
<script>
  // states = clab-xray-collect.js の window.LIVE_STATES ({ r1:{…}, r2:{…} });
  // positions = トポロジの JSON / TopoViewer の注釈から取ったノードの座標。
  XrayTopoOverlay.render(document.getElementById('xray-topo'), { states, positions });
</script>
```
- **そのまま入れられ・依存なし:** 素の DOM + SVG・D3 無し。各ノードの `<peer>_iface` から辺を求めるので、collector が出すノードごとの状態だけを渡せばよい (辺の一覧は要らない)。
- **推定した経路:** 各ルータが報告する経路表 (`routing_table`・最長一致) をたどります。障害の後も含め、集めた経路が変わると変わります。
- **テーマ:** 色はすべて CSS 変数 (`--xto-ospf`・`--xto-bgp`・`--xto-trace` …) を `.xto-root` で (1 台の欄と同じ仕組み) — 自分の UI / VS Code のテーマの変数に合わせる。
- **`{ draggable: true }`:** ノードをドラッグで動かせる (containerlab の TopoViewer のように)。動かさないクリックは宛先のたどりの起点を変えるだけ。`onMove(name, {x,y})` を渡すと新しい座標を自分のトポロジの注釈に保存できる。タッチも動く (pointer events)。
- **動く例:** `topo-overlay.html` (場面とテーマを選べる・ワンクリックでリンクを切る・ドラッグできる)。

### ノードをクリック → 中を見る (2 つを組み合わせる)

オーバーレイと 1 台の欄は一緒に使う作りです: `onSelect(name, state)` がノードのクリック時 (と既定のノードで 1 回) に呼ばれるので、`XrayNodePanel.render` につなぐと全体図が**クリックで中を見られるツール**になります — 左に全体図、右に選んだルータの**経路 / BGP / Best-Path + 図**。「Node Properties」 タブと同じ形です:

```html
<script src="xray-topo-overlay.js"></script>
<script src="xray-node-panel.js"></script>
<div id="graph"></div><div id="detail"></div>
<script>
  var positions = { r1:{x,y}, r2:{x,y}, … };          // トポロジの JSON / 注釈から
  XrayTopoOverlay.render(document.getElementById('graph'), { states, positions }, {
    draggable: true,
    onSelect: function (name, state) {                 // ← グラフのノードをクリック
      XrayNodePanel.render(document.getElementById('detail'), state, { figure: true, positions });
    }
  });
</script>
```
両方を同じ `clab-collect.js` の状態が動かすので、そろえる物はありません。`onMoving(name, {x,y})` (ドラッグ中ずっと呼ばれる) で詳細を描き直すと、図の**IF の角度がドラッグに追いかけます**。**動く例:** `topo-explorer.html` (全体図と詳細が並ぶ・ドラッグに追いかける・リンク断の場面)。

## 何に使えるか

- **インタラクティブ教材** — OSPF/BGP の解説をブログ記事や講座に埋め込む。
- **ラボのダッシュボード** — `startPolling()` をラボの collector へ (本番の監視向けではありません)。
- **貼って可視化** — CLI 出力をブラウザに貼るだけでトポロジを再構築、セットアップ不要。
- **ポストモーテム・MOP 図** — 障害前後の状態を描いて「何が迂回したか」を報告書に。

(データはあなたが用意、描くのはエンジン。)

## 自分のネットワークを入れる

2つの方法:

1. **貼る(最速)** — `frr-paste.html` を開いて `show ip route` + `show ip ospf neighbor` を貼る。
   **すべてブラウザ内で動き、config はアップロードされません。** 現在の対応範囲:
   **FRR・OSPF・小規模トポロジ**。BGP は **`bgp-paste.html`** (`show bgp summary` + `show ip bgp` を貼る)。大規模メッシュ・他ベンダーはまだ自動解析しません。
2. **`state` を直接渡す(任意ベンダー)** — ドキュメント化された `config`/`state` を作って
   `view.applyState(state)` を呼ぶ。**Arista・Juniper・containerlab の `cisco_iol` 以外の Cisco の kind** はこの方法:自分の OS の
   `show` 出力を **[DATA-CONTRACT.md](./DATA-CONTRACT.md)** の形 (state の JSON Schema は [docs/dev/states-schema.json](docs/dev/states-schema.json))(FRR ↔ Cisco IOS の `show`
   コマンド対応表と、2つの任意シーム付き)に変換する小さなアダプタを書く。
   **`frr-parse.js` がそのアダプタの雛形**なので、コピーして正規表現を自分のベンダー用に差し替える。

自分のページに埋め込むには、このフォルダをコピーして `data.js`(動く参照例)を差し替える。
ping/パケットのアニメはこれらのデモでは非表示(通信内容依存・任意の trace シーム駆動)ですが、
エンジン自体は対応しています — DATA-CONTRACT §Seam B を参照。

## テーマ

`xrayCore.applyTheme('troubleshoot' | 'capture' | 'destroy')` で3つの組み込みパレットを切替。
エンジンは自前の CSS を持つ(自己注入)ため、任意の CSS 変数で自由にテーマ化できるウィジェットでは
まだありません。**この3テーマが対応する見た目**と捉えてください。

## 導入 / 組み込み

現状は**ブラウザにそのまま入れる**形:上の `<script>` を2つ読み込み `window.xrayCore` を使う。
**npm パッケージ・ES Module・TypeScript 型はまだありません** — バンドラ依存ではなく埋め込み第一
(ブログ記事・ダッシュボード・社内ツール)。ESM/型が必要ならフォークして包んでください。

## Walkthrough: ラボのステップを 1 枚のページで再生する

**Walkthrough** はステップの並びです。各ステップはある時点のラボの状態をまるごと持ち (collector が書いた物)、タイトル・説明・その状態の
出所のラベル (実測・解答例・説明用 など) を付けます。`scripts/xray-walkthrough.js` が確かめて、再生する **1 枚の HTML** を書きます:
左にステップの一覧 (押す・前へ / 次へ・再生)、右にラボと開いたルータの X-Ray、各ステップの下に前のステップからの差 (2 つの状態から
出した物で、手書きではない)。engine を中に入れるので外から何も読まず、オフラインで動きます (チケットに添付・wiki に
置く)。形は [WALKTHROUGH-CONTRACT.md](WALKTHROUGH-CONTRACT.md)。

```sh
node scripts/xray-walkthrough.js demo/walkthrough-q21/walkthrough.ja.json --out q21.html     # または ./xray.sh walkthrough demo/walkthrough-q21/walkthrough.ja.json --out q21.html
node scripts/capture-frames.js lab.clab.yml steps.json out/ --walkthrough         # 動いているラボのステップ + 下書きの out/walkthrough.json
```

AI アシスタントからは MCP の `walkthrough_check` が、Walkthrough のファイルを確かめ、各ステップが何を見せ何が変わったかを返します。
ファイルは書きません ([docs/ja/mcp.md](docs/ja/mcp.md#walkthrough_check))。

## スクリプトや AI アシスタントから問い合わせる

`scripts/xray-query.js` はブラウザ無しでラボの状態に答えます。読むだけ (ルータには接続しない) で、JSON を 1 つ出します。入力は collector が書く `state_<node>.json` かそのディレクトリ (`test/fixtures/<lab>/`)、`clab-xray-collect.js` が書く `xray-states.js`、または保存した FRR の `show … json` のディレクトリ (`frr-collect.js --from-dir` の並び)。

```
node scripts/xray-query.js state test/fixtures/iosxe-q15
node scripts/xray-query.js why test/fixtures/iosxe-q15 r1 8.8.8.0/24
node scripts/xray-query.js diff demo/bgp-lp/frameA.json demo/bgp-lp/frameB.json
```

`diff` は、取っておいた基準の state から今までに変わった所を種類ごとに影響の大きい順に出します (落ちた interface・消えた隣接・動いた最良経路・
消えた / 変わった経路)。何も変わっていなければ `none` と言います。MCP の `state_diff` も同じ答えです ([docs/ja/mcp.md](docs/ja/mcp.md#state_diff))。 <!-- nx_state_diff -->

変更 (Ansible の playbook・設定の投入) が何を変えたかを見るには、前の state を取っておき、次の取得の後に比べます:

```
cp -r <out-dir> before/            # 集める側の出力のフォルダ (state_<node>.json)
ansible-playbook change.yml
# 次の読み (数秒) を待ってから:
node scripts/xray-query.js diff before/ <out-dir> --format table
```

netlab のラボでは `--mgmt-subnet 192.168.121.0/24` を足します (netlab の管理用ネットワーク・既定は containerlab の 172.20.20.0/24)。

`state` は最初に `wrong` (問題のある所: down の interface・隣接の無い OSPF の interface と両端で食い違う値・確立していない BGP。ここでは空)、続いてノード・リンク・OSPF の隣接・BGP のセッション (ここでは一部省略):

```json
{
  "wrong": [],
  "counts": { "nodes": 3, "links": 2, "ospf_full": 2, "ospf_total": 2, "ospf_ifaces_expected": 0, "ospf_ifaces_full": 0, "ospf_ifaces_without_adjacency": 0, "bgp_established": 4, "bgp_total": 4 },
  "ospf_adjacencies": [ { "node": "r1", "neighbor_id": "2.2.2.2", "iface": "Ethernet0/1", "state": "Full", "role": "DR", "peer": "r2" } ],
  "bgp_sessions": [ { "node": "r1", "peer_ip": "2.2.2.2", "remote_as": 65001, "type": "iBGP", "state": "Established", "established": true } ]
}
```
`why` はノードの宛先の BGP の最良経路と、一緒に保存された理由 (Best-Path の欄と同じ: FRR 自身の `selectionReason`。Cisco IOS-XE では collector が表示の列から求め、`reason_source` がどちらかを示す)。理由が無い時は `reason` が `null` で `note` が付く — 推測しない (一部省略):

```json
{
  "node": "r1", "prefix": "8.8.8.0/24", "paths": 1,
  "best": { "next_hop": "2.2.2.2", "as_path": "65002", "status": "*>", "local_pref": 100, "origin": "IGP", "best": true },
  "reason": "First path received",
  "reason_source": "bgp_routes[].reason (IOS-XE: derived by the collector from the printed columns)",
  "candidates": [ "…every path for the prefix…" ]
}
```
この例は経路が 1 本の IOS-XE の取り込み: IOS は理由を出さず、比べる相手が無いので collector が FRR の言い方「First path received」を書いている (ルータが報告した理由ではない)。
宛先が複数の VRF にある時は 5 つ目の引数に VRF 名 (`why <dir> r1 10.0.0.0/24 red`)。`ospf-if <path> [node]` は OSPF の interface ごとの値 (MTU・hello / dead・network type・area・cost・役・passive・認証) と、リンクごとに「合わないと隣接できないのに合っていない値」を 1 行ずつ (例 `r1 eth1 MTU 1500 ⇔ r2 eth1 MTU 1400`)。ルータが報告しない値は `null` (表では `?`) で、比べません。`--format table` で JSON の代わりに表 (`--color` で端末に色)。ファイルが無い・ノードや宛先が不明・引数の数が違う時は `{"error": "..."}` を出して終了コード 2。

### MCP サーバ (stdio)

**MCP の安全、ひと目で** <!-- nx_mcp_safety -->

| 問い | 答え |
|---|---|
| ルータを変える? | 変えません。MCP のサーバは状態のファイルを読むだけで、ルータには繋ぎません。そのファイルを書く collector が送るのも、決まった読み取り専用のコマンド (`show` など) だけです。例外 (例のラボを立てた時に、起動しなかった FRR を起動し直す等) は [読み取り専用](#read-only-ja) にまとめてあります。 |
| AI はどのファイルを読める? | `--path` (か `NX_MCP_PATH`。どちらも無ければ起動したフォルダ) の下だけです。どこでも読めるのは `--allow-any-path` の時だけ。64 MB を超える状態のファイルは読まず、ファイルは書きません。手元の PC のネットワークは調べません。 |
| AI がルータの状態を取得しに行ける? | 初めはできません。AI が自分の判断でルータの状態を取得しに行かない様に、`collect` は切ってあります。`--allow-collect` で起動した時だけ出て、動いている containerlab のラボを同じ読み取り専用のコマンドで状態を取得します。 |
| 状態のファイルにルータの設定が入る? | 入りません: ページに出す物 (隣接・経路・インターフェース) だけです。`--policy-config` (か `XRAY_POLICY_CONFIG=1`) で起動した時だけ、`explain_plan` のために route-map と prefix-list の名前と prefix も残します。password・鍵・description・community の値は残しません。 |
| 外に何か出る? | 出ません。ツールは外に通信せず、MCP Apps の絵も外の物を読み込みません。 |
| パスワードは? | MCP のサーバは使わず、読みもしません。collector はルータのログインを環境変数 (`NX_IOS_USER` / `NX_IOS_PASSWORD`・`CML_USER` / `CML_PASSWORD`) から取ります。 |
| Web 画面用の Docker イメージに Docker の socket が要るのはなぜ? | containerlab のルータは `docker exec` で状態を取得するので、collector に socket が要ります。`docker` を使える人と同じ力 (host の root と同じ) になるので、ラボのマシンだけで使ってください。イメージの `mcp` (MCP の機能) には要りません。 |
| ページは誰が開ける? | `xray.sh` と、この README の `docker run` の行では、このマシンだけ (`127.0.0.1`) に出します。ログインはありません。`--bind 0.0.0.0` は信頼できるネットワークでだけ。 |

`scripts/xray-mcp.js` は同じ問い合わせを MCP のクライアント (Claude Desktop・Claude Code など) に stdio で出します。依存なし。ツールは 15: ラボの状態を取得する 10・判定 (solved check) の 4 (`check_run`・`check_verify`・`check_suggest`・`check_init`。[SolvedKit](docs/ja/solvedkit.md))・`walkthrough_check` (`walkthrough`: [Walkthrough](#walkthrough-ラボのステップを-1-枚のページで再生する)のファイルをステップごとに確かめる)。状態を取得する物: `lab_state` (`path`)・`why_best_path` (`path`・`node`・`prefix`・任意で `vrf`)・`list_routers` (`path`)・`ospf_neighbors`・`ospf_interfaces`・`bgp_neighbors` (`path`・任意で `router`)・`route_lookup` (`path`・`router`・`destination`・任意で `vrf`: collector が保存した経路表での最長一致)・`why_path` (`path`・`router`・`prefix`・任意で `vrf`: 選ばれた BGP の経路・ほかの候補・決め手の段階)・`state_diff` (`before`・`after`: 取っておいた状態から何が変わったか)・`explain_plan` (`path`・`router`・`lines`・任意で `problem`・`requirements`・`prefix`: 直す案の各行が何のためか)。読み取り専用: 渡された path だけを読み、ルータでコマンドを打たず、ファイルも書きません。`--allow-collect` を付けて起動した時だけ `collect` (`topology`・任意で `proto`) も出ます: 動いている containerlab のラボのルータを collector の読み取り専用のコマンドで状態を取得し直し (このツールは手元の Docker のコンテナの状態を取得します)、ほかのツールに渡す新しい `path` を返します ([docs/ja/mcp.md](docs/ja/mcp.md))。<!-- nx_mcp_collect -->initialize で始まる MCP の版 (2024-11-05〜2025-11-25・今の MCP のクライアントが stdio で使う物) に対応。状態を持たない 2026-07-28 の版は未実装。

```json
{
  "mcpServers": {
    "network-xray": {
      "command": "node",
      "args": ["/path/to/network-xray/scripts/xray-mcp.js", "--path", "/path/to/your-lab"]
    }
  }
}
```
Claude Code では `claude mcp add network-xray -- node /path/to/network-xray/scripts/xray-mcp.js --path /path/to/your-lab` (Windows は `C:\...\scripts\xray-mcp.js` のパス)。`--scope project` で足すと、起動の前に 1 度確認されます。
`xray-mcp.js` の後ろに `--path <state>` を足す (か `NX_MCP_PATH` を設定する) と、クライアントが `path` を渡さない時はその state を読みます。読むのはそのフォルダの下だけです (`--path` が無ければ起動したフォルダ・`--allow-any-path` でどこでも) ([docs/ja/mcp.md](docs/ja/mcp.md))。

詳しく (`path` に渡せるファイル・`xray.sh` で動かしたラボ・ほかのクライアント): [docs/ja/mcp.md](docs/ja/mcp.md)。

MCP Apps (`io.modelcontextprotocol/ui` の拡張) を描けるクライアントには、`lab_state`・`why_best_path`・`why_path`・`ospf_neighbors` の答えの下に絵も出ます:
そのルータの X-Ray の画面 (経路は選んだ状態)。外から何も読まない HTML 1 枚で、URL は返さず、モデルが読む答えは同じ。ほかのクライアントではツールは今のまま
([docs/ja/mcp.md](docs/ja/mcp.md#チャットの中の絵-mcp-apps))。 <!-- nx_mcp_apps -->
確かめた所: 絵は Cursor (Agent のチャット) と Claude Desktop で出る・Claude Code と Codex は文字の答え。

例:「use lab_state on /path/to/network-xray/test/fixtures/iosxe-q15」「r1 はなぜ 8.8.8.0/24 にその経路を選ぶ?」「r1 は 8.8.8.8 にどの経路を使う?」。相対パスはサーバの作業ディレクトリから解決するので、絶対パスが確実です。

### Cisco pyATS / Genie の出力から

Cisco pyATS で `show` の出力を集めているなら、network-xray は自分でルータに入る代わりに Genie の parse の JSON を取り込めます。ルータごとに 1 つのフォルダ、コマンドごとに 1 つのファイル (`genie_` + 空白を `_` にしたコマンド):

```
<dir>/r1/genie_show_ip_bgp.json
<dir>/r1/genie_show_ip_route.json
<dir>/r2/genie_show_ip_bgp.json
```

取得するのは `show ip ospf neighbor`・`show ip ospf interface` (と `brief`)・`show ip interface` (と `brief`)・`show ip route`・`show ip bgp summary`・`show ip bgp`・`show ip protocols` (IOS-XE)。同じフォルダを MCP のツールと `xray-query.js` の `path` にそのまま渡せます:

```
node scripts/xray-query.js why test/fixtures/genie-iosxe/q21 r1 8.8.8.0/24
node genie-to-xray.js test/fixtures/genie-iosxe/q21 --out /tmp/q21-genie     # グラフのページ用の xray-states.js を書く
```

ルータ同士のリンクは `--topo <lab.clab.yml>` から、無ければ同じサブネットの interface から決めます (`--mgmt-subnet` のアドレス・既定は containerlab の 172.20.20.0/24 は除く)。Genie が出さない値は分からないまま (`?`) です: BGP の理由は IOS-XE と同じく表示の列から導き、導いた事を印で示します。IOS-XE (Cisco IOL 17.18.02) の取り込みで確かめた範囲 = OSPF と BGP・既定の VRF・IPv4。pyATS のコードは含まず、要りません。鍵の対応表は [docs/dev/genie-mapping.md](docs/dev/genie-mapping.md)。

**ほかの機器やデータは?** 自分の repo で読み取りモジュールを書いて、一覧に載せられます: [docs/ja/readers.md](docs/ja/readers.md)。

## 自分のツールに DeepDive を埋め込む

X-Ray のノードごとの **DeepDive** は、ほかの UI (containerlab の GUI・NOC のダッシュボード・社内ツール) に**共同開発なしで**入れられるモジュールです。1 ノードの `state` を渡すと、ルータの中の図を描きます。約束はそれだけです。

```html
<script src="xray-core.js"></script>
<script src="xray-api.js"></script>
<div id="topo"></div>
<div class="xray-deep-engine"></div>   <!-- DeepDive の置き場。全体図を自分で持っているなら #topo は隠す -->

<script>
  var view = xrayCore.renderTopology('#topo', config, { topology });
  // *自分の* UI でノードが選ばれたら、そのノードの state を X-Ray に渡す:
  view.openDeepDiveFor('r1', stateForR1);   // state = show コマンド 1 回分 — DATA-CONTRACT §4
  view.startPolling(() => fetch('/state/r1').then(r => r.json()), 3000);  // …ライブにする
</script>
```
**`state` の出どころは自由** — 決まった形を出せれば何でも。containerlab / FRR なら **`clab-collect.js`** が `vtysh … json` からノードごとに作ります (経路・OSPF/BGP の隣接・インストールされた next-hop)。ほかのベンダーも `show` の出力を同じように対応付けます (DATA-CONTRACT の FRR↔Cisco の表)。

**全体図の GUI を既に持っている** (containerlab の `graph`・VS Code の画面など) なら、それはそのまま — X-Ray に要るのは DeepDive の置き場 (`.xray-deep-engine`) とノードごとの `state` だけ。全体図を補うもので、置き換えるものではありません。

<!-- rcl-readme-ja-catchup-20261104 -->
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

[MIT](./LICENSE) — Copyright (c) 2026 RouteCrushLab (@routecrushlab)。

第三者のライセンス: NeXt UI 版は NeXt UI Toolkit(EPL-1.0)を同梱しています — [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) を参照。

DeepDive の右下に、小さな「Powered by RCL」のリンクが出ます。外してもかまいません(MIT)。ページの CSS に `.rcl-fb-badge { display: none !important; }` を足すか、`xray-core.js` の `_xrayEnsureFbBadge()` を呼ぶ行を消してください。
