# Changelog

User-visible changes in each release of rclab-dev/network-xray, newest first. Dates are the release tag dates.

## v1.9.6 — (date not set)

- **The Best-Path box (node-panel) and the MCP/CLI `why`/`why_path` now say when 2+ paths are used equally (ECMP)**, instead of reading as if one path had won outright; the step that made one of them the representative is still named, and the sentence names no particular device ("the device marks", "maximum-paths") so it reads correctly on FRR, IOS-XE or SR Linux alike. A stored reason of "Nothing left to compare" (FRR's own "no step decided" marker) is no longer shown as if it were a named tie-breaker (`xray-node-panel.js`, `scripts/xray-query.js`).
- **The ECMP representative's wording in the HTML page changed from "FRR's last tie-breaker" to "the tie-breaker FRR reported"** (English and Japanese); the node-panel Best-Path box gains the same ECMP box for the first time (it had none before) (`xray-core.js`, `xray-node-panel.js`).
- **`bgp-paste.html` now recognizes a BGP neighbor shown with FRR's `bgp default show-hostname` (e.g. `edge2(10.0.0.2)`) and reads it as that resolved name**, while still using the real IP underneath. Previously this form was not recognized and no box appeared (`bgp-parse.js`).
- **2 or more BGP sessions to the same named peer (for example two unnumbered uplinks) are drawn as one box, and the box reads NOT established if any one of them is down.** A note names the interface that is down. v1.9.5 could not read this kind of paste, so no box appeared (`bgp-parse.js`).
- **A paste that holds 2 or more VRFs now gets a note: paste one VRF at a time.** The view still cannot separate VRFs; peers with the same IP address in two VRFs share one box, as before (`bgp-parse.js`).
- **When the only BGP neighbor in a paste is an unnumbered one that has not come up yet, `bgp-paste.html` now says so**, instead of the generic "no BGP neighbors parsed". If other neighbors are in the same paste, the one that is not up is left out without a message, as before (`bgp-paste.html`).
- **An unnumbered BGP neighbor, and an ECMP next hop over a link-local (fe80) address, now name the peer device** ("spine1 (eth1)") when `peer_links` names exactly one device on that interface; left unchanged (no guess) when no device, or more than one, is known. `bgp_neighbors` (CLI/MCP) gains a `peer_device` field alongside the existing `peer` (`xray-core.js`, `xray-node-panel.js`, `scripts/xray-query.js`).
- **`bgp-paste.html` now also reads a pasted unnumbered BGP neighbor** (`neighbor eth1 interface`), instead of failing with "no BGP neighbors parsed"; the neighbor's own interface and address still aren't drawn (not in the paste). The link is labeled "(unnumbered)" on the diagram, in place of its internal network id (`bgp-parse.js`, `xray-core.js`, `bgp-paste.html`, `README.md` — English and Japanese rows both done).
- **`frr-paste.html` no longer draws an OSPF point-to-point link's own borrowed-loopback address (`ip address X/32` + `ip ospf network point-to-point`, the real-world equivalent of Cisco's `ip unnumbered`) as if it were the link's shared subnet.** A `/32` can only ever contain that one address, never the peer's; the link is labeled "(unnumbered)" instead, and the interface keeps its real address with a new `unnumbered: true` flag, matching how the bundled collector already marks the same case. A normal (non-`/32`) interface, or an interface with no OSPF neighbor at all (e.g. `lo`), is unaffected (`frr-parse.js`, `xray-core.js`).
- **The node-panel Best-Path box now counts AS-Path length the way the page and the API already did**: confederation segments do not count (RFC 5065), and an AS_SET counts as 1, not one per AS inside it (RFC 4271) (`xray-node-panel.js`).
- **An invalid (unusable) BGP path is no longer compared as a live alternative in the Best-Path box, now also in the gallery (`xray-api.js`) and the embeddable node-panel** - the page (`xray-core.js`) already excluded it; "only usable path" or "no valid path" is said explicitly there instead of a misleading tie-break or silence, and the other two views now match (`xray-api.js`, `xray-node-panel.js`).
- **OSPF's "LSDB" line is more careful about when it says SYNCHRONIZED, SYNCING, or neither.** A neighbor that is Full but has not (yet) learned any other prefixes from it now reads SYNCHRONIZED, not SYNCING (Full already means the link-state database exchange with that neighbor finished). No neighbor at all now reads "—", not SYNCING (there is nothing to sync with). Two neighbors that are both DROther and resting at 2-Way (the normal steady state on that kind of link) now reads SYNCHRONIZED - before, this could read SYNCING. A 2-Way neighbor whose own role or the peer's role can't be confirmed now reads "?" instead of guessing. **A neighbor genuinely stuck (e.g. ExStart) is no longer hidden behind another, healthy Full neighbor on the same router**: previously that router's LSDB line could read SYNCHRONIZED - reading as fully synced - while one of its neighbors was in fact stuck; it now reads SYNCING (`xray-core.js`).
- **The "Neighbor: 2-Way" summary line now says when it cannot confirm a DROther pair is healthy, instead of staying silent about it.** Two DROther neighbors never reach Full by design; before, whenever this router's own role on that link could not be confirmed, the line stayed a plain "2-Way" with no further mark - reading as if everything were fine. It now shows "(?)" in that case, the same mark the LSDB line already uses for this exact situation; a neighbor with a confirmed problem still gets the existing "(n/m Full)" count (`xray-core.js`).
- **A BGP path FRR is currently suppressing by route-flap dampening is no longer compared as a live alternative to the best path.** Previously it was counted and compared just like any other usable path, and nothing in the CLI/MCP output said it was suppressed at all. Now it is shown as suppressed by dampening instead: a new `damped` field (alongside `valid: false`) appears in the collected data, and `why`/`why_path`'s no-best note and a lost best path's reason in `diff` both name dampening as the cause when that is why. The CLI/MCP's list of problems gains one line for it only when that prefix has no other usable path at all — neither another valid BGP path nor an installed route in the routing table (`clab-collect.js`, `xray-core.js`, `scripts/xray-query.js`, `xray-diff.js`).
- **A container runtime that cannot be reached at all (missing from PATH, denied permission, or not running) is now reported as a router that could not be read** (`nx_unread: "unavailable"`, and `clab-collect.js` run directly on such a host now exits 3 with a clear message) instead of returning exit code 0 and a JSON that reads exactly like a real, unconfigured router; distinct from an individual stopped container. In socket mode (`XRAY_VTY_SOCK_DIR`, talking to `vtysh` directly - no container runtime involved there at all), a missing `vtysh` on the host reads "no vtysh on this host" instead (`clab-collect.js`, `clab-srl-collect.js`, `clab-xray-collect.js`, `scripts/xray-query.js`).
- **The paste table parser and the live collector now both read FRR 8.4's own-aggregate next hop correctly.** FRR 8.4 prints the next hop of a router's own aggregate route as `::` (not `0.0.0.0` like a plain self-originated route); the paste parser did not recognize this shape and silently dropped the whole row, and the live collector's "Prefixes received" count did not exclude it as self-originated, counting the aggregate as if received from a peer (`bgp-parse.js`, `clab-collect.js`).
- **The topology overview box now shrinks to fit a narrow screen instead of spilling sideways**, on the graph page and the paste pages, which did not have this before. On the two docker-compose demo pages, the "Auto-refresh" toggle moved from a fixed box in the top-right corner (which could sit on top of other controls on a narrow screen) into the top bar, next to the language button — a visible layout change on any screen size, not only narrow ones (`xray-graph.html`, `clab-paste.html`, `demo/index.html`, `demo/compose-bgp-lp/web/index.html`, `demo/compose-ospf/web/index.html`).
- **capture-frames.js:**
  - A `--timeout` too short for `--settle`/`--interval` to ever be satisfied is now refused up front, instead of running every step anyway and only reporting it as unsettled (exit 1) at the very end.
  - `--force` now cleans up frames left over from a longer previous run (once it has captured at least one frame of its own) and leaves an `INCOMPLETE.txt` marker when it stops partway through; a re-run that itself captures nothing still leaves the out-dir untouched, as before.
  - Ctrl+C (SIGINT), SIGTERM and SIGHUP are now caught and finish the same cleanup a normal stop does (captions.json, stale-frame cleanup, the process group of a still-running command killed) instead of leaving a half-written out-dir with no handling at all; the exit code follows the usual shell convention (130/143/129).
  - and smaller fixes (a step named literally "constructor" no longer misread as a duplicate name; a list-shaped `topology.nodes` is now refused instead of silently read by array index; a command that actually reached the lab before failing is now distinguished, in the warning, from one that never did; an unsettled step now prefers the best read seen over just the last one; `nx_unread: "unavailable"` — the container runtime itself unreachable — is now also treated as never settled, same as `"timeout"`/`"error"`).
- **`frr-paste.html` no longer lets the OSPF Process panel overlap the last router box on a narrow screen or with a long link label.** When the panel would overlap the diagram, room is added below it with a separate spacer element — the diagram's own boxes, links and labels keep exactly the alignment they already had (`frr-paste.html`).
- **Docs: the MCP server's `why`/`why_path` description of when a `multipath_note` is added now matches the code** (it needs the representative path itself marked `multipath` with at least one other path sharing that mark, and for `why_path` a device-reported or collector-derived deciding step — not just "2+ paths marked multipath") (`docs/mcp.md`, `docs/ja/mcp.md`; no code change).

## v1.9.5 — 2026-12-27

- **`list_routers`'s "no state here yet" early answer now has `count: 0`,** matching its published schema like the normal answer (before, the field was missing) (`scripts/xray-mcp.js`).
- **`explain_plan`: a `shutdown` line with no direction given by the problem is now `?`,** not `fixes`, when it cannot tell what a plain shutdown would do here; the "what's wrong" entries it is tied to are kept either way (`scripts/xray-plan.js`).
- **`explain_plan` reads a `vrf X ... exit-vrf` block as that VRF's own lines** (before, such a block was not recognized, and its lines fell into whatever block came before). A plain (default-VRF) static route or OSPF `network` line is no longer tied to another VRF's interface or to another VRF's route of the same prefix; an interface that is not in the default VRF is left out of OSPF's "does not advertise it" check (`scripts/xray-plan.js`, `scripts/xray-query.js`).
- **The management-subnet exclusion (`mgmt_subnet`) now refuses a prefix length over 32** instead of silently wrapping the mask and misreading it as some other, shorter subnet: `xray-diff.js` (the page and `state_diff`), `scripts/xray-query.js` (`diff`, `check suggest`/`check init`) and `scripts/xray-mcp.js`'s own copy of the `check_suggest`/`check_init` check.
- **`collect` with `keep_previous: true` also gives `previous` when this run's own collected state could not be read** after the collector process itself finished without error (before, only a failure of the collector process said where the kept-aside state was) (`scripts/xray-mcp.js`).
- **`docs/mcp.md`** now documents `route_lookup`'s `selected_unknown`, `collect`'s `previous` on a failed run, and `why_path` refusing an address that is in more than one VRF without a `vrf`.
- **`why` / `why_path`'s "in several VRFs" refusal now says `give one as vrf`,** not a CLI positional-argument count that was never right for the MCP tools, where the argument has a name (`scripts/xray-query.js`).
- **`route_lookup`'s "why no OSPF route" reasoning no longer errors out** when the collected data has a node it could not build a state for; that node is simply left out of the reasoning instead (`scripts/xray-query.js`).
- **Cisco IOS-XE: a secondary address on an interface no longer takes its mask from the secondary's own subnet.** `show ip interface brief` has no mask, so it is taken from a connected route on the same interface; with two of them (a secondary address), the one read last used to win even when its subnet did not actually contain the primary address, misreporting it (e.g. `/30` for what is really a `/24`). Now only a connected route whose subnet actually contains the address may set the mask, and a route with an invalid prefix length (over 32) can no longer falsely appear to; with none, or more than one, matching, the mask is left unknown instead of guessed (`clab-iosxe-collect.js`, `genie-to-xray.js` for Genie-parsed captures); `explain_plan` does the same, leaving a line `?` instead of guessing when its answer depends on such an interface (`scripts/xray-plan.js`).
- **The paste pages (`frr-paste.html`) have the same fix:** a secondary address pasted alongside the primary no longer overwrites the primary's own subnet; when no pasted connected route matches the primary address, the page now says `?` (unknown) instead of guessing `/24` (`frr-parse.js`).
- **An old FRR that refuses a per-VRF `vrf all` command outright (not just answers it in an unexpected shape) no longer stops the router read.** Confirmed live on FRR 7.5.1, where `show interface vrf all json` exits non-zero (`% Unknown command`): the plain, non-VRF command is now tried instead, as already happened for an unexpected answer shape. A genuinely unreachable router (stopped, timed out, …) is still reported as such, not silently read as empty (`clab-collect.js`).

## v1.9.4 — 2026-12-23

- **The cause next to "What's wrong", when the other routers' states already say it:** when the other end of an OSPF link with no adjacency runs no OSPF (or none on that interface), the line says so; for a BGP session that is not Established it can say that the peer is in another AS than `remote-as` says, or that no router in the data has the neighbor address (only for an address inside one of the router's own link subnets, and when every router was read). The page and the JSON query / MCP `wrong` list use the same words (`xray-core.js`, `scripts/xray-query.js`).
- **A router that cannot be read is in `wrong`:** a stopped router, one with no answer or one whose read failed has its own line, and `bgp_total` counts its sessions from the other ends. Before, `only_problems` could answer "no problems" while a router was down (`scripts/xray-query.js`).
- **An OSPF neighbor short of Full with no topology:** when the other end of an interface is not known (saved show output), a neighbor that is not Full or 2-Way is listed. A BGP session that is still coming up no longer prints "AS 0" (`scripts/xray-query.js`).
- **Static-route labs with VRFs:** when the running config has a static route in the default VRF, a static route of another VRF (routes are read from every VRF) is no longer taken as the router's route; before, a working default route in a VRF made a broken default-VRF static look fine. `ip route` inside a `vrf` block (or with `vrf X`) is that VRF's. Labs with VRF static routes only read as before (`clab-collect.js`).
- **VRF-lite labs with the same link subnet in several VRFs:** a BGP session is put on the link of its own VRF; before, a VRF session was put on the default VRF's link (that neighbor got two sessions) and its own link was drawn Down (`clab-collect.js`).
- **Unnumbered BGP neighbors (`neighbor eth2 interface ...`)** are put on the link of their interface also before the session is up; before, a down session was put on the n-th `--adj` neighbor (`clab-collect.js`).
- **A jump host without DHCP takes a free address itself:** when no DHCP server answers on nx-jump's eth0 for 90 seconds (CML on a host-only network, a LAN without DHCP), cml-xray gives nx-jump a free fixed address, when there is one, from the private /24 CML is on (checked with arping first; only nx-jump is changed, and it is started again if a step fails) and restarts nx-jump only. nx-jump prints `NX-JUMP ip=none` when it has no address, and cml-xray says so instead of asking whether nx-jump is started; the hourly restart is skipped meanwhile. Needs the `NX_STATIC=""` line of the current nx-jump template; FAQ 29 has the steps by hand.
- **An OSPF interface towards a host is not a missing adjacency:** when the other end of a link is a device network-xray does not read as a router (a Linux host), the interface is no longer counted as "no adjacency" - `lab_state` / `ospf_interfaces` `wrong` and counts, the page's What's wrong and neighbor counts, and `xray-states.json` (the node was shown with "1 issue"). The row carries `peer_not_router: true` (`clab-collect.js`). A host has no OSPF neighbor to wait for; a router that is stopped or does not answer is still counted.
- **A collector that cannot find its parts says what the second argument is:** `clab-xray-collect.js <topo> <dir>` reads the per-node collectors from `<dir>` and writes `xray-states.json` there; when one is missing it now adds that the second argument is the network-xray folder, not an empty output folder (`clab-xray-collect.js`).
- **`check suggest` / `check init` (table):** the `not used` line counts the changes of the fix and, when they share one reason, gives it on the next line (`why: ...`, e.g. a configured value such as an OSPF timer); before, it only pointed to `--format json` (`scripts/xray-query.js`).
- **cml-pack:** the README of the folder you hand out puts the `--problem` path in quotes (a folder name with spaces) and gives the `--check` line to run when cml-xray does not start; `mgmt` reminds you of `--setup` after its `next:` line. `docs/cml-pack.md` has the PowerShell lines, says that `snapshot` stops after 15 minutes (`--timeout`) and that `--setup` finds the key and certificate, lists `README.ja.md` in the `build` table and says that `snapshot` may also restart nx-jump; the empty lab's title (`my-lab`) and its six `nx-mgmt` ports are written down. CML FAQ 11 has a bash / PowerShell table and FAQ 43 says where `cml-view` is.
- **The MCP server's `collect`, `capture-frames.js` and `scripts/demo-locpref-flip.sh` copy `policy-parse.js` with the collector.** Before, the copy left it out and the BGP / OSPF policy lines of the routers were not read, without a word. A test follows the collector's `require` calls and checks the three copy lists.
- **A collector copy without `policy-parse.js` next to it says so once on stderr** (the routes are still read).
- **docker compose bundles (`demo/compose-*`):** the page loads `xray-diff.js` and `xray-i18n.js` as `xray-graph.html` does, so the "Snapshot the state now" line and the English engine text are there. `scripts/gen_compose_bundle.js` and `scripts/check-copies.js` carry `xray-diff.js`; a test compares the two pages' file lists.
- **cml-pack `mgmt`:** an `--out` file that is a link (hard or symbolic) to an input file also stops it, so the lab as it was is never written over. Names that differ only in upper and lower case are one file only on Windows and macOS.
- **`scripts/check-i18n.js`** also reads `xray-diff.js`. Japanese text inside a `{ en, ja }` table that the check already compares is that table's text, not a missing dictionary entry.
- **`--adj` takes spaces around its parts** (`eth1:r2, eth2:r3`): before, the space stayed in the interface name, the link was not found and the neighbor showed as an extra Down link (`clab-collect.js`, `frr-collect.js`).
- **A router whose BGP sessions are all down is read once per collect:** its own `network` routes no longer make the collector read BGP four more times (`clab-collect.js`).
- **BGP neighbors in the running config:** `neighbor eth1 interface v6only remote-as ...` is a neighbor (the router showed as BGP with no neighbor), and a peer-group template alone (`neighbor PG peer-group`, `neighbor PG remote-as ...`) is not (the router showed a failed session) (`clab-collect.js`).
- **OSPF area mismatch with a stub or NSSA area:** FRR writes such an area as `0.0.0.1 [Stub]` / `0.0.0.2 [NSSA]`; the two ends of a link are now compared by the area number, so a mismatch is reported (it was read as area 0 and missed) (`clab-collect.js`).
- **The image** leaves out `scripts/dev` (a benchmark for working on network-xray).
- **README:** the `docker logs … | tail -30` cell of the troubleshooting table was cut at the `|` on GitHub; the line about the containerlab graph template points to `docs/embed.md`. A new test (`test/markdown-tables.test.js`) fails when a Markdown table row has more cells than its header.
- **CHANGELOG / docs:** names in angle brackets (`<iface>`) and a moved path are in backticks, so GitHub shows them.
- **Examples:** the Cisco IOL versions of q5, q15 and q21 are removed (the FRR versions stay; reading `cisco_iol` nodes is unchanged). README: the tested Cisco IOL is 17.18 in CML 2.11.
- **README and docs:** a shorter top; how to open the page from another PC; `docs/containerlab.md`, containerlab in one page (a two-router lab you can copy, what read-only means, the listening ports). English and Japanese.
- **README: use with the containerlab web sandbox.** Make the topology there (by hand or with its WebMCP tools such as `create_lab`), download the `.clab.yml`, deploy it on a Linux lab host (the sandbox does not deploy) and point network-xray at the lab. English and Japanese.
- **Tests:** a plain `node --test` is the quick set (about a minute and a half; Windows 672 s -> 106 s, Linux 199 s -> 103 s); the slow ones (the 10 / 50 / 200 router labs, real-time watch runs, most CLI and `--help` runs) run only with `NX_SLOW_TESTS=1`, which CI sets, so CI still runs every test. Only `NX_SLOW_TESTS=1` turns them on (`0` or an empty value does not). CONTRIBUTING and llms.txt list the slow tests.
- **A test for the MCP server's texts** (`test/mcp-description-hygiene.test.js`): the instructions and every tool's description and input descriptions carry no orders to the model ("ignore the previous ...", "system prompt", "always call ...", "do not tell the user", instruction-like tags) and no hidden or bidi characters; every default tool is marked read-only and `collect` is listed only with `--allow-collect`. `docs/mcp.md` points to it.
- **CML docs:** `docs/cml-pack.md` lists the five files `mgmt` writes and which to import; the jump host script's note on a renewed DHCP lease is general; the FAQ asks to remove keys and your own network's IP addresses before pasting a message, and its example folder is `network-xray`; plainer Japanese words. `docs/cml.md` says that with `--jump` you put your key into nx-jump yourself (cml-xray neither puts it in nor restarts nx-jump) and that a login other than admin / admin needs `NX_IOS_USER` / `NX_IOS_PASSWORD`; FAQ 30 says how to put a new key into nx-jump (`--setup` keeps the old one). `--check` says `(no labs)` when CML has no lab, instead of an empty list (`cml-xray.js`).
- **CML docs (checked on CML 2.11):** keep a router `hostname` other than `Router` (with the default name IOS makes no SSH key, so the router cannot be read); CML uses a router's configuration only on its first start and refuses changes while the node is started or stopped, so in a lab that has run: Stop, Wipe, edit, Start, or type the lines on the console.
- **cml-pack docs (checked on CML 2.11):** Download Lab writes each router's configuration as it was at its first start; a router you broke or fixed on its console needs CML's Extract first, or the exported lab does not have the change.

## v1.9.3 — 2026-12-10

- **A jump host whose address changed is followed:** a renewed lease can give nx-jump another address (seen with two DHCP servers on one LAN, after about five hours). nx-jump now writes `NX-JUMP ip=` to its console again whenever its address changes (README, cml-pack and the template), and cml-xray reads the newest one when the routers stop answering and says `jump host nx-jump moved: <old> -> <new>`.
- **cml-xray restarts a jump host that has gone away (not with `--jump` or `--console`):** when no router has been read for 3 minutes after they had been, and nothing answers on the jump host's port 22 (when following a new address is not enough), cml-xray stops and starts nx-jump alone through the CML API, at most once an hour. The routers keep running; the page and the terminal say so. README (the read-only note) says it.
- **DeepDive: a hints window.** What is wrong, the change since the kept state and the readings (Hello sent, no neighbor) move to a window you can drag by its title, fold or hide; a Hints button next to Close shows or hides it (on at first). Its place and state last only while the page is open; a narrow screen shows it at the bottom. Long rows wrap, and the rows follow a language switch at once.
- **DeepDive: the Routing Engine panel** lists the device state as name / value rows under a small heading. A changed OSPF value is a note (yellow), not bad (red): the change can be the fix. In Simple, the panel finds the router's hostname by its name (not the last label of the picture) and is never pushed out of the DeepDive.
- **The baseline line** reads "Snapshot the state now (change the config, then see the diff)", with a tooltip (every router is kept, only while the page is open, nothing is saved); keeping and clearing draw the panel again at once. The mode button on a Japanese page is 簡易 / 標準.
- **The solved banner's button** says Watch a sample video (was Preview). The Skin list stacks above the panels while it is open.
- **Example q21 (`examples/q21-bgp-lp*`):** the check now says where r1 sends the traffic (out of the link to r2) and that the path through r3 is still there by its next hop, instead of naming both AS paths exactly; a fix that makes the path through r3 longer (AS path prepend) now counts too. docs/solvedkit.md and docs/problem-format.md (en / ja) show the new check.
- **Example q19 (`examples/q19-bgp*`):** the problem says to set maximum-prefix to 15; the note says the limit itself is not judged (the state has no value for it) and to check it in the running config.
- **cml-pack (`scripts/cml-pack.js`):** hand out your own CML lab as a problem: `mgmt` adds the management network network-xray reads the routers through to the broken and the solved lab files (a free port and a free network are picked; files only), `snapshot` keeps one settled state of each running lab, `check` makes and verifies `problem.json` with SolvedKit, and `build` makes one folder with `lab.yaml`, `lab-plain.yaml` (the lab without the management network, for solving in CML only), `problem.json` and a README; it stops on a real SSH key in a lab file. `templates/cml/empty-mgmt.yaml` is an empty lab with the management network. [docs/cml-pack.md](docs/cml-pack.md) (en / ja).
- **`cml-xray.js --snapshot <file>`:** waits until every IOS router is read and its routes and neighbors (not their timers) stay the same for `--settle` seconds (default 30), writes that state and exits (`--snapshot-timeout`, default 900 s).
- **`cml-xray.js --setup`:** once, at a terminal: asks CML's address and user, keeps the certificate after you compare its fingerprint, makes a key for nx-jump (made readable by you only, with a warning when that fails) and writes these places to `~/.network-xray/cml.json` (no password). Later runs take them from there and ask for the password when `CML_PASSWORD` is not set.
- **`cml-xray.js --check`:** checks CML, its certificate, the login, the lab (one with that title), that it is started and its nodes are up, nx-jump and the key - one line each, numbered `[C1]`..`[C9]`, with how to fix it. Reads only.
- **cml-xray stops when the lab is stopped (or deleted) in CML;** before, it kept waiting until Ctrl+C. Two labs with one title: at a terminal, pick one by its number (newest first) instead of stopping.
- **SolvedKit `check suggest` / `check init`:** where the traffic goes (the routing table) comes before the BGP best path, so a check does not leave out the forwarding a problem is about; a BGP path is named by its next hop when that tells it from the other paths, so another correct fix (a prepend instead of a local preference) still counts; and a fix that changes only the AS path of the best path (same neighbor) is found (a warning says the whole AS path is named).
- **Docs: a shorter README.** Embedding (the engine, the panels, the graph template, Grafana), querying (the JSON query, the MCP server, pyATS / Genie, walkthroughs) and the CML management network moved to docs/embed.md, docs/query.md and docs/cml.md (en / ja), text unchanged. The README opens with what it explains and names CML; one GIF, one place for image pinning and one for the security notes; the CML section starts with what the lab needs; the CML IOS node types are split into tried (`iol-xe`) and not yet tried.

## v1.9.2 — 2026-12-04

- **MCP `lab_state`:** also returns `selected_routes`, the routes each router selected (static / connected / OSPF / BGP best; prefix, protocol, next hop, out interface), so a static route with a wrong mask or a next hop outside the connected networks can be compared without asking about one destination. At most 60 per router and 600 in all (`selected_routes_truncated` counts the rest); not with `only_problems`.
- **OSPF router IDs:** when two ends have the same router ID and no adjacency, `lab_state`, `ospf-if` and the DeepDive say so, also on a line that already names a value both ends must share. The IOS collector reads the ID from the OSPF interface output it already collects; if it finds different IDs, it keeps none.
- **Links without OSPF:** in an OSPF lab, `xray-states.json` marks an up link with no OSPF adjacency grey as "up, no OSPF". On a router running OSPF, the Full DeepDive and the single-node panel also show a grey line when neither end runs OSPF on the link (each of two parallel links to the same router is judged on its own). It is not counted as wrong.
- **IOS switchports:** an address-less port in the topology keeps its up/down state, so an up switchport link is no longer drawn as down.
- **CML: what is not read:** when the configuration CML gives contains HSRP, VRRP, NAT or Layer 2 settings on a port (switchport, LACP member, STP port), the page says above the router's DeepDive that network-xray does not read them. Global spanning-tree settings alone do not trigger the Layer 2 notice.
- **`capture-frames.js --walkthrough`:** the draft title comes from the steps file's `title`, then `--title`, then the lab name; for a netlab lab, the default is the topology folder's name.
- **MCP: arguments are checked against the schema:** a value of the wrong type, a string longer than its `maxLength` (now in `tools/list`: `lines` / `requirements` 1048576 characters, other strings 4096), a string with a NUL character, or a `mgmt_subnet` that is not an IPv4 subnet is an error (`argument too long: <name> (max <n>)`). `null` still counts as not given. An argument the tool does not have is not an error: it is left out and named in `ignored_arguments` in the answer (a later version may make it an error). A protocol line longer than 8 MiB (counted in UTF-8 bytes) is `-32600`.
- **Prefix lists are evaluated in seq order:** entries written out of seq order (seq 20 before seq 10) were evaluated in the order they were written; an entry without seq is numbered the highest seq so far + 5, as FRR numbers it (before: the last one read + 5).
- **Paste pages:** an error message is escaped before it is shown.
- **Genie reader (`genie-to-xray.js`):** entries of the wrong shape in a Genie JSON (a list or a number where an object is expected) are skipped, and a status, OSPF state, line protocol or address that is not of the expected type is left unknown (not read as down or up), instead of stopping the read.
- **Docs:** docs/mcp.md (en / ja): the Errors section is back under its own heading, and Cursor is listed as checked; README: the "Before you run it" notes are a list. README (CML): from CML 2.11, CML-Free counts the jump host apart from the routers (5 routers and the jump host fit). docs/troubleshooting.md (en / ja): the netlab tool stops with `0/1 external tools started` when port 8600 is taken; set another `defaults.multilab.id` to move it.

## v1.9.1 — 2026-11-28

- **CML 2.11 consoles (`cml-xray.js --console`):** CML 2.11 starts each line of a console log with a mark like `|0000152887|`; it is taken off before the log is read. Before, every console read as in use on 2.11, so no router was read. Logs without the mark read as before.
- **`--console`: an idle console is woken once:** a console whose log has not changed for `--quiet-wait` (default 60 s) and does not end with a prompt (a router nobody has pressed Enter on since it booted) first gets one return, to show the prompt. A console whose log is changing (someone is on it) is not touched.
- **`--console`: a router never read shows no state:** a router that has not been read yet (busy or paused, with no last good state) is no longer drawn as a state; the note says it has not been read yet and its DeepDive is not shown.
- **SR Linux collector:** also reads answers printed from the root (`{"network-instance":[{"name":"default","protocols":{"bgp":{"neighbor":[...]}}}]}`, reported on SR Linux 24.10), not only the node the path names (as 26.3 prints). Before, such a router read as having no BGP, no OSPF and no routes.
- **Not read is not empty:** when one part of a router could not be read (no answer for that command, or an answer in a shape this version does not read), the SR Linux collector marks it (`nx_unread_parts` in the state). MCP `lab_state` (also with `only_problems`), `list_routers`, `bgp_neighbors`, `ospf_neighbors`, `ospf_interfaces`, `route_lookup`, `why_best_path` and `why_path` then return `not_read` (router, part, why), `list_routers` gives that part a `null` count instead of 0, a `summary` line starts with "Not read: ...", and `xray.sh state` / `why` print a "not read" line.
- **Docs:** WALKTHROUGH-CONTRACT.md section 2 has a short `steps.json` example for `capture-frames.js --walkthrough` and says what the worked-out changes, the caption and `show.highlight` each do; `demo/walkthrough-q21/README.md` says what the example is and how to make and open the page. README: Layer 2 (STP, LACP / EtherChannel, trunks, VLANs) is not read; in a switching-only lab the OSPF / BGP parts are empty because that is outside what it reads.

## v1.9.0 — 2026-11-27

- **Walkthrough (new):** `scripts/xray-walkthrough.js` (or `./xray.sh walkthrough`) checks a Walkthrough, a list of scenes that each hold the whole lab state with a title, a caption and a source label (observed, answer example, illustrative, ...), and writes it as one HTML page that plays it: the scenes on the left (click, Back / Next, Play), the lab and the open router's X-Ray on the right. The engine is inside the page, so it works offline. Each scene after the first shows what changed from the scene before (worked out from the two states). The format is `WALKTHROUGH-CONTRACT.md`; `demo/walkthrough-q21` is the q21 recording as a Walkthrough (en, ja).
- **`capture-frames.js --walkthrough`:** also writes a draft Walkthrough of the frames (one scene per frame); a `walkthrough.json` already there is kept.
- **MCP `walkthrough_check`:** checks a Walkthrough file and returns each scene's router, prefix and what changed from the scene before. The files the Walkthrough names are read under the same folder as the other tools; nothing is written.
- **Walkthrough changes:** a BGP path whose attributes changed while it stayed (e.g. LocPref set on the path that is not chosen) is listed too; a scene where nothing changed says so.
- **Lab files:** a list written at its key's own indentation (`links:` then `- endpoints:` under it, as netlab writes a clab.yml) is read by the topology reader (`capture-frames.js`, `xray-walkthrough.js`, the example check).

## v1.8.3 — 2026-11-26

- **`explain_plan`:** a line tied to nothing now says why, where the state tells it: an interface name not in the data, a network or next hop in none of the router's subnets, or the first words of a line that is not read. Lines under another router process are no longer read as OSPF / BGP lines. The tags do not change.
- **docs/mcp.md (en / ja):** how to read "no link found" and `?` when reviewing a plan.
- **Collector:** `--settle` reports what differed between the last two rounds when it times out (exit 3). SolvedKit guide (ja) section 10: what to do on exit 3.
- **SolvedKit `--for change`:** also keeps the BGP paths (best and backup) that are the same before and after, and the selected route of the `--prefix` destination.
- **docs/ja/solvedkit.md:** section 10 step 1 restored (four lines had turned into question marks in v1.8.2).

## v1.8.2 — 2026-11-26

- **Single-node panel: links drawn as the DeepDive draws them:** the link is its own line (solid in the link colour; a shut-down interface red dashed) and each protocol's tunnel is a separate pair of lines beside it, by state: OSPF Full green solid, ExStart / Exchange / Loading green dashed, 2-Way orange solid, Init orange dashed; BGP Established purple solid, not established purple dashed. The legend says the same.
- **MCP `explain_plan` / `scripts/xray-plan.js`:** what each line of a proposed fix is for, against the lab state: `fixes` (touches something listed as wrong), `requirement` (makes what a check condition asks for, e.g. a backup route), `not_linked` (not "unrelated") or `?`, each with the state values behind it; requirements in words are returned, not interpreted; nothing is predicted. The single-node panel and `xray-render.js --plan` show it as a panel and mark the links the lines touch.
- **`explain_plan`:** `checks` (with `problem`): each condition of the check, met now or not, with the lines of the plan tied to it; the panel shows it as "The check now" at the head of the plan. The tag `not_linked` is shown as "no link found", and its note says it is not a warning.
- **Single-node panel:** the What's wrong red is the variable `--xnp-down-text` (the light skin uses a darker red that reads on white).
- **Collector and SolvedKit:** `--settle` waits for matching states before saving; the rehearsal guide puts the production checklist first.
- **Collector: `--policy-config` (or `XRAY_POLICY_CONFIG=1`):** keeps the route-map and prefix-list names and prefixes as `policy_config` for `explain_plan`; off by default, so the state still holds no configuration text. Passwords, keys, descriptions and community values are never kept. README: a row in "MCP security at a glance".
- **MCP:** `prompts/list` and `resources/templates/list` answer with empty lists instead of "Method not found" (clients that ask for every list no longer count two errors).
- **MCP `list_routers`:** with no lab state yet (no path, not found, a folder without state files) it answers `routers: []` with a note on where the state comes from, instead of an error. A path outside the server's folder or a broken state file is still an error.

## v1.8.1 — 2026-11-25

- **`scripts/xray-render.js`:** one router's 2D picture and tables as one static HTML page (no script, nothing loaded from elsewhere), made without a browser: `--skin`, `--figure cylinder|box`, `--prefix`, `--detail full|summary`, `--before <state>` (what changed on that router, then before | now). The single-node panel gets `toHtml()` and `cssText()` for it.
- **docs/showing.md:** what each mark means, the same in the DeepDive, the single-node panel, a rendered page and the text answers.
- **Single-node panel: the cylinder picture:** `{ figure: true }` now draws the router as a see-through cylinder with its process as a dot and a thick arrow toward the chosen route's out-interface (the logo's way of drawing); `figureStyle: 'box'` or a skin with `panelFigure: "box"` keeps the box picture. SKIN-CONTRACT §2c.
- **Skin: `surface` and the Slate (light) preset:** a skin can put the single-node panel (the 2D picture and its tables) on a light ground (`surface: "light"`); `?skin=slate-light` or the Skin menu picks it. The DeepDive and the topology stay dark. A skin without `surface` looks as before. SKIN-CONTRACT §2b.
- **SolvedKit: rehearsing a change.** `check suggest` / `check init --for change` make the check for planned network work tried on a lab: every changed path, there and back, and every OSPF adjacency and BGP session that must stay up (a puzzle still gets the fewest conditions that tell the fix). SolvedKit guide, section 10: a worked example on q6 (settled "before" state, the way back that did not move, the backup, the rollback). `check run` with its two arguments swapped, or on a problem.json without `check.all`, says what to do.
- **`cml-xray`: `xray-states.json` too:** a Cisco CML lab gets the same document as a containerlab lab (built by `scripts/states-doc.js`, shared with `clab-xray-collect.js`), so Grafana and other tools read it the same way. README (CML2): a lab is readable 1 to 3 minutes after it starts; `cml-xray` keeps reading until the routers answer.
- **MCP: `router` or `node`:** every tool takes the router under either name (the old names keep working; two different routers in one call is an error).
- **SolvedKit: `check to-procedure`.** The check as the show commands to type on each router and what each must show (Markdown; FRR, or Cisco IOS / IOS XE with `--vendor ios`; `--lang ja`), for the people doing the work. Tried on FRR and Cisco IOL labs.
- **`llms-install.md`:** install steps an AI assistant can follow (Node with a clone, or the Docker image; how to pick `--path`; a first check with `list_routers`).
- **docs/local.md (en / ja):** fully local use: network-xray sends nothing, the data leaves only through the AI client you pick, and the one local-model setup that was tried (Ollama with a small script that hands the MCP tools to the model).

## v1.8.0 — 2026-11-25

- **Logo:** `docs/logo/` (SVG, PNG 400 / 256 / 64, a small version for 32 px and below, favicon.ico); the pages' icon is the small version; README shows the logo; `server.json` lists it as `icons` for the MCP Registry.
- **Grafana in one line:** `demo/grafana`: `docker compose up -d` starts Grafana 12 with the two plugins, the Infinity data source and the network-xray dashboard (no login, view only, this host only; `NX_URL` for network-xray elsewhere). The dashboard is also a file to import into your own Grafana (`demo/grafana/network-xray-dashboard.json`): boxes for where network-xray is and which router; the DeepDive, the routes and adjacencies tables and the Node graph.
- **`xray-states.json`:** `nodes` carry `fixedx` / `fixedy` from the topology's `graph-posX` / `graph-posY` labels when every router has both, so Grafana's Node graph draws the routers where the lab places them.
- **`wrong`: routes whose next hop is not reachable:** a BGP prefix whose paths the router marks not valid (an inaccessible next hop) and that nothing else installs, and a static route that is not installed while nothing else is (an interface that is down stays its own line). A next hop the router resolves recursively (through OSPF, a static route) is valid and not listed. An installed route whose recursive next hop is resolved only through the containerlab management network is a warning. Read from the state the collectors already write.
- **MCP `lab_state`:** optional `only_problems: true` returns only `wrong` and `counts`. Without it the answer is unchanged.
- **Best-Path: eBGP > iBGP:** after MED, the DeepDive, the single-node panel and `why_path` compare eBGP over iBGP when every path still compared says how it was learned. The collector records it as `bgp_routes[].peer_type` (FRR `pathFrom`; the `i` in the IOS-XE status; a confederation peer counts with iBGP). A state without `peer_type` is explained as before. DATA-CONTRACT §4.4.
- **MCP `why_path`:** `summary`, the answer in one line (the path, and the step that chose it with the two values), and `peer` on each path, the router its next hop belongs to.
- **Pasted BGP table: a blank LocPrf:** is the default the router compares with, read from the table header (`Default local pref N`; 100 when the header is not pasted), not a fixed 100. Such routes are marked `local_pref_default`.
- **BGP state not in the data:** a paste of only the BGP table has no session state; the node panel, the logic lines and the DeepDive now say `?` (without the fault colour) instead of Idle or NOT CONFIGURED.
- **MCP `why_path`:** "First path received" and "Nothing to Select" are not a `deciding_step` (nothing was compared): the comparison gives it (e.g. `"Only path"`) and the text is kept in `device_reason`.
- **Node panel:** shows a router's own OSPF area only (a third router no longer shows another router's area).
- **Static DeepDive:** says "(nexthop unreachable)" only when the data says the next hop is not reachable (a static route can stay out of the RIB for other reasons).
- **MCP with `docker run` or the netlab tool:** `docker exec -i <container> network-xray mcp --path /tmp/network-xray` reads the live state in that container; no copy with `curl` first ([docs/mcp.md](docs/mcp.md#where-the-state-comes-from)).
- **docs/readers.md (en / ja):** how to write a reader for another device or source in your own repository (the state it writes, how to check it with `scripts/validate-states.js`), and an issue form to list it.
- **README:** the opening says what it explains (why the routers are in the state they are in), with MCP, SolvedKit and Grafana as other doors to the same state; "MCP security at a glance" (en / ja); the 13 MCP tools as 9 that read the state and 4 for a solved check; the mcpservers.org badge. Pull requests: the same policy in softer words, and the release notes name the person who opened the issue (unless they would rather not be named). DATA-CONTRACT 4.4: what network-xray compares itself (up to MED, then eBGP > iBGP) and what it takes from the router.

## v1.7.0 — 2026-11-24

- **MCP: a picture in the chat (MCP Apps):** a client that draws MCP Apps (the `io.modelcontextprotocol/ui` extension) gets the X-Ray view of the router under the answer of `lab_state`, `why_best_path`, `why_path` and `ospf_neighbors`, with the prefix picked. One HTML resource (`ui://network-xray/view.html`) that loads nothing from outside; the lab state reaches it through `view_data`, a tool kept from the model. No URL is returned, the text answers are the same, and other clients see the tools as before.
- **Docker image: `xray-states.json`:** carries `routes` and `adjacencies` (in v1.6.0 the image left them out, so the Grafana tables of why each route won and what is wrong were empty). DATA-CONTRACT.md: with `--watch`, `generated` is the time of the last change; a grey edge is a link whose interfaces were not read.
- **`embed.html?state=`:** does not follow redirects (a redirect from an allowed site no longer sends a request to a site that is not allowed).
- **MCP `why_path`:** a path with no `local_pref` gets the same `local_pref_note` as `why_best_path` (the comparison takes the default local preference). The other keys are unchanged.
- **MCP picture:** drawn wide and scaled to the client's width; See all decision steps opens over the picture in a frame (MCP Apps, `?embed=1`).

## v1.6.0 — 2026-11-23

- **MCP:** the description of `ospf_neighbors` says first what it lists, names what it returns, and points to `ospf_interfaces` for why an adjacency is missing. The `path` argument says what it takes, with an example, and that it may be left empty when the server was started with `--path` / `NX_MCP_PATH` (it no longer names that folder, so the tool definitions are the same wherever the server starts). The answers are unchanged (same keys).
- **Collector: `xray-states.json`:** the collector also writes the states as plain JSON next to `xray-states.js`, on every round: versioned (`schema` 1), `states` the same object the page reads, the X-Ray answers (`routes` with why each won, `adjacencies` with what is wrong, from xray-query), `nodes` / `edges` in the columns Grafana's Node graph reads. `xray.sh` serves it at `/static/xray-states.json`; `--no-json` leaves it out. See DATA-CONTRACT.md.
- **Grafana:** README section: the DeepDive in an iframe panel (`?embed=1&view=deepdive&node=`), and `xray-states.json` read with the Infinity data source (Backend parser, no CORS) as tables of routes with why each won and adjacencies with what is wrong, and a Node graph.
- **`?embed=1`:** a link that opens a router (`node=` / `deepdive=1`) scrolls the frame to the DeepDive, so it is in view in an iframe of normal height.
- **`?embed=1&view=deepdive`:** the X-Ray answer first for a dashboard panel (the topology hidden, the DeepDive shrunk to the frame); a DeepDive in a sandboxed iframe no longer turns to Simple.
- **Embed with a URL only:** `embed.html?state=<URL>&poll=<seconds>` reads one JSON (config, topology, trace, state) and draws it, for a page that cannot run script (a dashboard panel). Only the site that serves `embed.html` is read, or a site listed in `embed-allow.json` next to it; an example is `embed.html?state=embed-state-example.json`.
- **Links:** `?node=r1&deepdive=1&prefix=8.8.8.0/24` (or after `#`) opens that router, the DeepDive and that prefix on `embed.html`, the containerlab graph page and the demos; a name that is not in the picture is ignored.
- **`?embed=1`:** the containerlab graph page and the demos hide their title, intro, top bar and footer, for an iframe.
- **`?skin=<id>` and `setSkin`:** an embedding page can pick a preset skin or pass a skin object. The iframe embed (`xray-embed.js`) gets `selectPrefix` and `setSkin`.
- **Collector:** only `srl` / `nokia_srlinux` nodes go to the SR Linux reader; Nokia SR OS kinds (`nokia_sros`, `nokia_srsim`) are not SR Linux.
- **llms.txt:** a section on SolvedKit and HandsOn Pack for AI agents; the release notes carry the image digest from v1.1.9 on (it said v1.1.10).
- **SolvedKit guide:** an example of making a check with an AI assistant (MCP).
- **README / llms.txt:** what it says about an OSPF adjacency that is not up (the value that differs on the two ends) and a BGP session that is down (its state), with an example line of each.

## v1.5.2 — 2026-11-22

- **SolvedKit tables (`--format table` only):** the column TELLS is now TELLS APART, the legends under the tables say more, and `check init` says "still to fill in by hand". The JSON output and the MCP tools are unchanged (same keys).
- **`./xray.sh snapshot <name>`:** saves the lab's state now as `<name>.js` (SolvedKit's broken and solved states) from a lab started with `./xray.sh`, or with `--url http://localhost:8600` from the image or the netlab tool. An existing file is not overwritten; nothing is started.
- **SolvedKit guide:** the HandsOn Pack / SolvedKit line in bold; on netlab, `--mgmt-subnet 192.168.121.0/24` when the state includes the management network; a plainer section 4 heading.

## v1.5.1 — 2026-11-22

- **Image:** `docker run -i --rm -v <lab folder>:/lab:ro ghcr.io/rclab-dev/network-xray:1 mcp --path /lab` starts the MCP server on stdio (no page, no collector, no Docker socket); the image carries the `io.modelcontextprotocol.server.name` label.
- **MCP Registry:** `server.json` for the official MCP Registry (`io.github.rclab-dev/network-xray`, the image above).
- **DeepDive:** the Routing table is no longer rebuilt when a collect round brings the same routes (it was every 3 s on a live lab): text selected in it, its scroll position and hover stay.
- **DeepDive:** the LSDB panel is drawn above the link beams and their labels (a link label could sit on top of it).

## v1.5.0 — 2026-11-22

- **SolvedKit — `xray-query.js check run` / `check verify` / `check suggest` / `check init`, MCP `check_run` / `check_verify` / `check_suggest` / `check_init`:** judge a lab's problem.json `check` on saved states without the page or a running lab (the same rules as the ✓ Solved mark). `run` answers solved / not solved / cannot judge with exit code 0 / 1 / 2; `verify` says whether a check fails on the broken lab and holds on the solved one, with a verdict per condition; `suggest` proposes the check from what the fix changed between a broken and a solved state (verified on both; it does not guess other ways to solve), and `init` puts it in a problem.json draft.
- **MCP why_best_path / `xray-query.js why`:** a path with no `local_pref` (the router did not print one) gets a `local_pref_note`: BGP then uses the default local preference (100, unless the router is configured with another default); no value is filled in.
- **Docs:** README and docs say Cisco IOL also gets `terminal length 0` / `terminal width 0` for its own SSH session (besides `show`), that viewing a lab only reads the routers, and that the MCP server reads nothing from routers by default (`collect` is the opt-in exception); `diff` lists changes by kind, the most disruptive first; clearer English in several places.
- **SolvedKit guide** (docs/solvedkit.md, English and Japanese): a first five minutes on the recorded q21 states, how to read the tables, why the check keeps a backup line, the flow on your own lab (containerlab, netlab, CML), editing the check, every error message with what to do, and questions authors ask.
- **problem.json `solved_text_en` / `solved_text_ja`:** a short note shown under the problem only while the lab is solved (before `solved_cta`), with the same tags as the problem text; `check init` puts them in the draft empty. A problem handed out without a site of its own can explain the answer.
- **HandsOn Pack:** the name for a containerlab lab handed out as a problem (the lab and a `problem.json`, as since v1.0.0); docs/problem-format.md, the SolvedKit guide (with a diagram) and README say how the two fit together: hand out exercises as a HandsOn Pack, and make their check with SolvedKit.
- **docs/ja/problem-format.md:** the problem format in Japanese.
- **`check init --out`:** makes the folder when it is not there; with `--format table` it no longer runs twice (the second run stopped with "already exists" after the file was written).

## v1.4.4 — 2026-11-20

- **MCP:** the descriptions of `why_best_path` and `why_path` say which to pick (`why_best_path`: a quick look at one exact prefix and the reason stored in the data; `why_path`: also takes an address and compares the candidates step by step when the router gives no reason).
- **Docs:** README links the quickest MCP setup; README and docs/mcp.md say what the MCP server reads (the state files the collector writes for a containerlab, netlab or Cisco CML lab), not your computer's own network.
- **Docs:** README says netlab 26.11 and later have their own `network_xray` tool definition (it publishes the page on all host interfaces; this repository's defaults file uses 127.0.0.1 only), and with `validate: True` it keeps `network_xray/validate.json` up to date; docs/mcp.md: the `.mcp.json` that `claude mcp add` writes has `--path` too.
- **Docs:** docs/mcp.md says what `--path` takes (a folder or a state file), what the answer outside the folder says, and how to set `NX_MCP_ALLOW_ANY_PATH` in a JSON config.

## v1.4.3 — 2026-11-19

- **MCP (behaviour change):** the server reads only under one folder by default - the `--path` folder (for a file, its folder), or the folder it starts in. `--allow-any-path` (or `NX_MCP_ALLOW_ANY_PATH=1`) reads any path the client gives, as before. A state file over 64 MB is not read.
- **Pages:** the triangle lab's tools card shows the problem's id, its button label and the ping target as text.
- **Collector:** the small "vrf all not usable" note is kept in the user's cache folder (`~/.cache/network-xray`), not in the shared tmp folder.

## v1.4.2 — 2026-11-19

- **state_diff / `xray-query.js diff`:** an interface that is new is reported (`iface_added`), and one removed while it was already down is `iface_removed` (it was shown as `up → absent`). This was the known issue of v1.4.1.
- **state_diff:** a recursive route whose resolution moved to another interface (no address given) is reported; an interface written by hand as `"up": "false"` counts as down. The docs say the order is by kind, not a traced cause.
- **state_diff / `xray-query.js diff`:** the lab's management network can be given (`mgmt_subnet` / `--mgmt-subnet <cidr>`; netlab uses 192.168.121.0/24), as the collector's `--exclude-mgmt` already reads it from the topology. Without it nothing changes (172.20.20.0/24).
- **Pages:** on the 日本語 toggle the DeepDive's English panel headings (Router — Internal View, Routing table, BGP Table, Best-Path Decision, …) are shown in Japanese; Routing Engine, neighbor and the protocol words (OSPF, LSDB, Full) stay English.
- **DeepDive:** an LSDB row from the route to the target showed escaped characters (`&quot;`) for a prefix with quotes; a ping mode the page does not know, with a space in it, or a node name with a quote or a space, no longer stops the drawing.
- **bgp-paste:** the DeepDive's BGP Table shows the pasted routes (it said "No routes received (BGP session is up)" next to them).
- **FAQ:** the paste pages work with no network, opened from the repo zip on disk.
- **Docs:** README and llms.txt say how to give the MCP server a default state (`--path` / `NX_MCP_PATH`); `host` nodes are drawn, not read (with `bridge` / `ovs-bridge`); DATA-CONTRACT: `resolved_via` came in v1.3.1.
- **Examples:** the solved q21 lab's header comment says what the lab does (r2 wins with LocalPref 150, r3 is the backup; it still described the unsolved lab).
- **netlab:** the band shows netlab's own validate results when the lab folder has `network_xray/validate.json` (written by netlab's network_xray tool with `validate: True`, netlab 26.11 or later), in netlab's words; results older than two of the plugin's runs (`interval`, else a minute) are kept and dimmed. Without the file, the band checks the tests itself as before.
- **README:** the Caution box is two bullets (why the socket / no socket needed); the Codespaces quota in hours (about 30 a month); a memory-limit example (`--memory 300m`); how to check what a change (an Ansible playbook) did with `diff`.

## v1.4.1 — 2026-11-15

- **MCP:** start the server with `--path <state>` (or `NX_MCP_PATH`; the option wins) and the tools that take `path` read it when the client gives none; `tools/list` then shows `path` as optional. A `path` the client gives is still used. Without it nothing changes.
- **state_diff / `xray-query.js diff`:** a node given as `null` no longer stops the comparison; a field one side did not collect is not compared (it was reported as lost or new) and is listed under `not_compared`; BGP peers with the same address in two VRFs are kept apart.
- **Collector:** a `bridge`, `ovs-bridge` or `host` node with links is drawn, not read: no reader is started for it each round.
- **Recorded demos:** each frame stays 6–7 s, the pause button has a symbol, and closing the DeepDive pauses the replay (it kept playing on the overview).
- **Fixed:** in v1.4.0 the DeepDive's LSDB table had no rows for network LSAs (type 2): the networks of a broadcast segment were missing (the header counts were right).
- **Memory, corrected:** the network-xray container uses about 30 MB between reads; while it reads the routers (one reader per router) it peaks at about 110 MB with 3 routers and 260 MB with 10. v1.4.0's README said "up to about 100 MB in its first minute, then about 50 MB", which was wrong: the peak comes back on every read. A memory limit on the container should be above that peak.
- Docs (en / ja): the README top leads to the recorded demo first and says how quick each way to try it is; the Docker socket note is a caution box with the ways that need no socket; `xray-states.js` is JavaScript for the page (for JSON, use `xray-query.js state` or the MCP tools); on a shared machine keep the lab folder readable by you only; the FAQ answers how heavy a large lab is, which BGP values are drawn and whether a route-map change shows; docs/mcp.md says what `state_diff` returns more exactly.
- Known issue: `state_diff` does not report an interface that was added, and an interface removed while it was down is shown as `up → absent`.

## v1.4.0 — 2026-11-14

- **What changed from a baseline:** `xray-diff.js` compares two states and lists what changed, causes first (an interface down, an OSPF interface value, a lost adjacency or BGP session) before what they broke (best paths and routes, every ECMP next hop; a route now resolved through the management network comes before best-path changes). `xray-query.js diff` and the read-only MCP tool `state_diff` give the same answer for one router or the whole lab; `collect` (with `--allow-collect`) can keep the state it replaces (`keep_previous`).
- The page keeps a baseline in memory (never written) and shows "Changed since the baseline" under What's wrong in the DeepDive's Routing Engine panel and in the node panel: keep / new baseline / clear. With many changes the first three show and "N more" opens the rest.
- OSPF database: `clab-collect.js` reads the router ID, the LSDB (without MaxAge LSAs), every router LSA with its stub networks and OSPF's route table. `route_lookup` starts with why a destination has no OSPF route here (a router has it but does not advertise it, a duplicate router ID, OSPF has it but the routing table did not install it, a static route not redistributed, an inter-area route). With that database the DeepDive's LSDB panel is a small table of the LSAs (prefix, LSA type, the router it is from) and its header counts them by type; older states keep the panel as before.
- The OSPF Neighbor line in the Routing Engine panel (and the node panel's What's wrong) counts the interfaces facing a neighbor: "Full 2 · no adjacency 1", the same count as `lab_state`; older states keep the one word.
- `xray-query ospf-if` and MCP `ospf_interfaces`: `mismatch_details` gives each mismatch line as fields, with `odd_end` naming the end whose value differs from its own router's other OSPF interfaces (inferred, with a note; `null` when that does not decide it).
- DeepDive: the Routing Engine panel and the Routing table no longer cover each other. When the table cannot be capped under the panel, the panel is capped above it and scrolls inside (What's wrong stays at its top); a table placed from its top (many routes) is moved under the panel and capped.
- Recorded demos: the OSPF replay no longer asks for a file it does not need (a 404 in the console), the topology box fits a phone screen, and the replays point to the Best-Path Decision demo. The paste pages' text boxes have labels.
- README (en / ja): three ways to try it (just look, GitHub Codespaces, your own lab), what to know before you run it (memory, WSL2, the routers it reads, the `.clab.yml` is mounted read-only), a table of the routers it reads, that it is also an MCP server, how it differs from Topolograph, how a bridge between routers is drawn, why pull requests are not merged, and, for netlab in CI, not to keep the lab folder as an artifact. docs/mcp.md (en / ja) starts with the `path` every tool takes and has a Cursor `.cursor/mcp.json` example. The example READMEs say which port is which.

## v1.3.2 — 2026-11-13

- xray-query and MCP: the `lab_state`, `ospf_interfaces`, `ospf_neighbors` and `bgp_neighbors` answers start with `wrong` (one line of `text` each: an interface down, an OSPF interface facing a neighbor with no adjacency and the values both ends disagree on, Full but a value differs, a BGP session not up; `[]` when nothing is wrong). `lab_state` also counts the OSPF interfaces that should have an adjacency and those without one (`ospf_ifaces_expected`, `ospf_ifaces_full`, `ospf_ifaces_without_adjacency`): a neighbor that never came up is not in the neighbor table, so `ospf_full` / `ospf_total` alone can read all Full. `--format table` starts with "What's wrong" when there is something.
- Docs (en / ja): docs/mcp.md starts with the usual setup (one `claude mcp add` line for a lab started with `xray.sh`, how to ask, and how to copy the state out of the docker / netlab container) and says what `--allow-collect` needs (access to Docker; macOS Docker Desktop and a remote Docker are not tested). The README lists what the page does not report on a live lab (route-map results, prefix-list denies, `next-hop-self`, `update-source`, a duplicate Router ID) and shows the DeepDive starting with what is wrong.
- DATA-CONTRACT: what each collector puts in `lsdb_prefixes` (the LSDB panel), that `ospf_lsdb` comes from `frr-collect.js` only, that `area_match` is set only with a Full neighbor, and the Router ID fields among those the bundled collectors do not fill.

## v1.3.1 — 2026-11-12

- The DeepDive's Routing Engine panel starts with what is wrong: interfaces down, OSPF interfaces with no adjacency or with a value both ends must share that differs ("hello 3 ⇔ 10"), BGP sessions not up; a line opens that interface. Healthy OSPF interfaces fold to one line each, and a long routing table gets a filter with counts per exit interface. The node panel shows the same list first and keeps its routing and BGP tables in their own scroll boxes under the figure.
- Routing table and `route_lookup`: a recursive next hop says what the router resolved it through (`resolved_via`); when that is the containerlab management network (`via_mgmt`), the DeepDive says so under the routing table, because inside the lab topology the next hop is not reachable.
- Best path: a tie with no stored reason is put on the steps the table does not show (eBGP over iBGP, IGP metric, Older Path between eBGP paths only, Router ID) without naming one, on IOS-XE as on FRR; the README and FAQ say so.
- MCP: an opt-in `collect` tool (start the server with `--allow-collect`) reads a running containerlab lab's routers again and returns a new state path, so an assistant can change a router, `collect`, and ask `why_path` without leaving MCP. It takes only `topology` and `proto`, runs one collection at a time (at most 120 s), and writes into a directory of its own. Without the flag the tool is not listed. `docs/mcp.md` (en / ja) says which of the tools are read-only (the eight default ones) and how `collect` is marked.
- Embed in an iframe: `xray-embed.js` and `embed.html` put the view in a frame, so the engine's CSS and the classes it sets on `<body>` (a dark background and light text while X-Ray is on) stay off the page it is embedded in, and that page's CSS stays off the view. The calls are the same as the `xrayCore` facade; `embed-example.html` shows it, and the README puts the iframe first.
- Collector: a node labelled `graph-hide` with no links (nrx's graphite web view) is left out, not listed as a node network-xray cannot read; a `graph-hide` node with links is read as before. `graph-level` is read from the node's own `labels:`. README and FAQ (en / ja) say so.
- The XrayUnified copy in the pages: `fromLegacyState` keeps link state, the resolved exit interface and forwarding, as the standalone `xray-unified.js` does (a test holds the two together).
- README (en / ja): the containerlab VS Code extension opens the page on `localhost` for a lab on this machine; the Web app, and the extension on a remote connection, open it on the lab host's name, so with `127.0.0.1:8600:8600` the page opens only on the lab host itself. Checked with containerlab 0.83.0.
- Docs: one table of where the page listens for each way of starting it (README, en / ja); the FAQ (en / ja) says how to run without giving the container the Docker socket, how it differs from reading `show` output by hand, how it relates to Cisco pyATS / Genie, and that macOS has not been tried; llms.txt lists `show vrf` for IOL; DATA-CONTRACT lists the engine fields the bundled collectors do not fill (duplicate Router ID, `update-source`, `next-hop-self`, route-map result, prefix-list deny, static routes, …), so the page does not report them on a live lab.

## v1.3.0 — 2026-11-11

- **Listening address:** `xray.sh`, the netlab tool and the `run.sh` in each release folder now listen on `127.0.0.1` by default, so the page is on this machine only. To open it from other machines as before, use `./xray.sh --bind 0.0.0.0` (or publish `-p 8600:8600`, or start `BIND=0.0.0.0 ./run.sh`); the page has no login, and `xray.sh` and `run.sh` say so when they start.
- Any topology `prefix:` works (no prefix, `clab`, `""`, `__lab-name` or your own word): the collectors find the routers by containerlab's labels. Routers with no links are read too.
- OSPF interfaces: the collectors record MTU, hello / dead, network type, area, cost, role, passive and authentication per interface and compare both ends of each link. `xray-query.js ospf-if` and the MCP tool `ospf_interfaces` show the values, the fields that do not match, the neighbor state, and a hint when the neighbor is Full but a value that must match differs. DeepDive shows the same rows in the Routing Engine panel, with a warning line for the Full-but-different case.
- Cisco pyATS / Genie: `genie-to-xray.js` reads Genie parsed output (IOS-XE), and `xray-query.js` and the MCP tools accept a Genie folder.
- Best path: the node panel compares each step only among the paths still in play, names a stored reason when the visible attributes tie (instead of saying Router ID), keeps one destination per prefix length and VRF, and shows MED 0. The Best-Path panel decides a tie between iBGP paths by Router ID, as FRR does. The MCP tool `why_path` returns `reason_source: "derived"` for a reason the IOS-XE collector worked out (the same reason `why` returns), and `why` / `why_path` read `sel_reason` too.
- Topology and node panels: a path stops at a down exit interface, a down interface is drawn down, an adjacency is not taken from an interface being up, two links to the same neighbor stay two links, switching nodes resets the chosen prefix, and any node name is traced.
- `clab-to-xray.js`: endpoints outside the node list, more than one link between two nodes, flow-style mappings, self links, bridges and kinds from defaults / groups are read correctly.
- Example labs: each topology has a `.clab.yml.annotations.json`, so the containerlab Web app and VS Code extension open it in the same layout. The README (en / ja) says how to open the page from the VS Code extension and the Web app.
- README and FAQ (en / ja): how issues and pull requests are handled, `reason_source` as the CLI and MCP return it, CML tried on CML 2.10 with IOL, the `docker` group, and who restarts FRR after a deploy.
- Removed an unused IOS-only OSPF comparison and its `<peer>_ospf_mismatch` field from the states schema (nothing wrote it).

## v1.2.2 — 2026-11-10

- `cml-xray.js` (Cisco CML2): long runs keep reading the routers, Pause also stops a round already in progress, an interrupted key setup on the jump host is cleaned up, and the askpass helper on Windows takes no arguments. The README says that `--listen` other than `127.0.0.1` has no login.
- Paste pages (FRR 10): every BGP route is read (7-digit MED, wrapped prefixes), `(Policy)` is an established session, "BGP instance not found" means no BGP rather than an idle session, the forward arrow follows a learned best route, and two OSPF links to one router stay one router.
- Paste pages: every neighbor on a LAN is linked, FRR 10.7 local routes (`L`) are read, route flags are kept as printed, and a new "Estimated by network-xray" box lists what the paste does not show (for example, no green Ping OK without a ping).
- README and `docs/network.md` (en / ja): what read-only means, and what is not read-only.
- The NeXt UI page uses the system fonts instead of bundled webfonts.
- `netlab-validate.js`: values under more key names are not shown in test results, and only known address families are read.

## v1.2.1 — 2026-11-09

- Docker image: containerlab 0.83.0.
- `xray.sh` and the image: containerlab's own update check is off unless you set `CLAB_VERSION_CHECK`; the image finds the lab's containers by their containerlab label (a lab named `a` no longer picks up the containers of a lab named `a-b`).
- `xray.sh` says when it starts that it listens on all interfaces and that the page has no login; `SECURITY.md` states the default.
- Collectors: in labs that mix FRR and SR Linux, the OSPF Hellos of SR Linux neighbors are found; node names such as `constructor` are left out with a warning; `frr-collect.js` marks a router whose answer is too large as unread.
- `xray-query.js`: unread routers in the list and the table, IPv6 prefixes in any case or zero padding, and a note when you ask by address. The MCP server reports version 1.
- `netlab-validate.js`: values under password / secret / token / private key names are not read (the test shows as not checked).
- Simple view: interface and node names in the labels are written as text, as in the other views.
- The BGP paste page reads FRR up-times with three units (`1d02h03m`, `02w3d04h`), so a session up for more than a day is shown as Established.
- New: `scripts/demo-locpref-flip.sh` deploys the q21 example, changes one LocPref and shows the best path flip (`docs/demo-locpref-flip.md`, en / ja).
- Docs: a "How it works" diagram, where to start the first time, the image digest in each release's notes, how the page checks for updates (no WebSocket), released versions stay MIT; troubleshooting by symptom (en / ja); `llms.txt` with rules for AI agents.

## v1.2.0 — 2026-11-08

- Cisco CML2 labs (CML-Free works): `node cml-xray.js --lab "<the lab's title>"` reads the lab's nodes and links from the CML REST API and the IOS nodes over SSH on the lab's management network (through a jump host that takes a key only), and serves the same graph and DeepDive page. Read only: `show` commands and API GETs; nothing is typed on the CML consoles unless you pass `--console`.
- The CML page: node positions come from the CML lab, a Pause button, routers that stop answering turn grey with a note, and the problem band with "✓ Solved".
- CML's own certificate: `--save-cert <file>` saves the certificate CML shows and prints its fingerprint, and `CML_CA_FILE=<file>` then accepts that one certificate only; `--insecure` skips the check.
- README: a Cisco CML2 section (en / ja), with how to add a management network and a jump host to a lab. Tried on CML 2.10 with IOL 17.18.

## v1.1.9 — 2026-11-07

- OSPF on the page: the neighbor-state text and the OSPF process circle use the same colors as the line (Init / 2-Way orange, ExStart to Loading and Full green), and a link to a single neighbor is drawn in the same four styles as the others.
- Best-Path panel and `xray-query.js why`: a reason that the collector derived for Cisco IOS-XE is shown as inferred by network-xray, not as reported by FRR.
- Collectors: a router whose answer is too large to read is marked unread instead of being shown with every neighbor down (FRR, SR Linux); on Cisco IOS-XE an OSPF interface that is down is no longer counted in the router's own LSA.
- The recorded OSPF and BGP replay demos and the OSPF GIF were recorded again from real labs.
- `xray.sh` no longer stops with exit code 141 on systems with busybox `sed`.
- The Docker image's healthcheck counts only a 2xx / 3xx answer as healthy and uses the last `--port`.
- The MCP server answers one fixed error message for a file that is not network-xray state.
- Docs: README and `docs/dev/likely-questions.md` say what is not read yet, which best-path steps are not compared, what the collectors run, ways to avoid mounting the Docker socket, Node 18 and 24, and one scale-bench run.
- New tools and checks: `scripts/capture-frames.js` and `demo/build-replay-bgp.js` (recording replay demos), `scripts/check-doc-commands.js`, `check-copies` fails on an unlisted copy, `.gitattributes` with a test that text files have no CR, CI on every push and pull request.

## v1.1.8 — 2026-11-06

- Lighter refresh: the collector writes the state once per round (to a temp file, then renamed) together with a small signature file, and the pages reload the state only when a router changed and not while the tab is hidden.
- `xray.sh` and the Docker image say what is wrong when Docker cannot be reached (no socket, not a socket, permission denied) and stop before deploying. A `docker info` that hangs is cut at 10 s, and other Docker errors with a usable socket do not stop the run, as before.
- containerlab: a `prefix:` other than `clab` stops with a clear message, and a lab name followed by a comment is read.
- Cisco IOS-XE: `show vrf` is read, and VRFs other than the global table are named as not read yet.
- A router that does not answer, or ignores SIGTERM, is cut at the collector's own timeout; `frr-collect.js` reports it as not answering after 8 s.
- The compose demo server sends security headers and serves only the page files.
- Recorded output from real routers: FRR 8.4 and 10.7 for each BGP best-path step, and Cisco IOL for BGP best-path steps and OSPF neighbor states other than Full; the hand-written FRR samples now use the words FRR really prints.
- Docs: `docs/network.md` (every connection, en / ja), `docs/windows-wsl2.md` (en / ja), "Filename too long" on Windows in troubleshooting, the netlab tool defaults explained, and `THIRD_PARTY_NOTICES` says what is known and unknown.
- New checks and tests: `scripts/check-problem-json.js`, `scripts/check-no-external.js`, `scripts/dev/graph-bench.js`; tests for collectors that hang, the `xray-query.js` subcommands, FRR OSPFv3, SR Linux output variants, every FRR best-path reason and IOS-XE best-path steps.

## v1.1.7 — 2026-11-05

- Security: node names are escaped in the DeepDive labels, and `xray.sh` serves only the page files.
- `xray.sh --check`: checks docker, containerlab, node, the port, the topology and the IOL images, says what to fix, and starts nothing.
- `xray.sh --attach`: graphs a lab that is already running without redeploying it (changes made by hand are kept); `xray.sh` warns before redeploying a running lab.
- All command-line tools answer `-h` / `--help`, and an unknown option prints one line and exits.
- The compose demos listen on `127.0.0.1` only.
- The Docker image has a healthcheck and also runs with `--read-only --tmpfs /tmp`.
- Cisco IOS-XE: more `show` output variants are read (timestamp lines, `O*E2`, wrapped route lines, RPKI marks, a default route without mask).
- The node panel reads the BGP Origin words (IGP / EGP / incomplete).
- IPv6 addresses are no longer read as IPv4 when matching prefixes.
- Tests no longer share temp folders or depend on file order, so they pass reliably on busy machines.
- Replay pages: one shared replay bar (buttons, frame dots, arrow / Space keys) that no longer covers the title.
- The DeepDive "Powered by" link is plain text.
- Docs: `SECURITY.md`, `CHANGELOG.md`, Japanese versions of the FAQ, the MCP guide and the troubleshooting page, `docs/dev/likely-questions.md`, a README section on which way to start, and the Japanese README caught up with the English one.
- New checks: `scripts/release-check.js`, `scripts/check-links.js`, `scripts/check-examples.js` (complete list), `scripts/check-solved-pairs.js`, `scripts/check-example-topologies.js`, and `check-i18n` reads inline pairs and `data-i18n-aria`.

## v1.1.6 — 2026-11-04

- The collector no longer waits for a slow or stopped router: the others keep updating, and that router keeps its last state until it answers again.
- `xray.sh`: `--bind <address>` (default `0.0.0.0`) and `--interval <seconds>`.
- MCP server: new `why_path` tool (the selected BGP path, the other candidates and the deciding step).
- `xray-query.js`: `--format table` prints the answers as a plain-text table (`--color` in a terminal).
- FRR: the OSPF link-state database is read (with the area), and the JSON of more FRR versions is understood.
- BGP best path: a path dropped at one step is left out of the later steps; MED is compared only between paths from the same neighbor AS; Router IDs are compared as numbers.
- Cisco IOS-XE: a multipath BGP route is counted as installed.
- SR Linux: OSPF neighbors in the middle states (2-Way, ExStart, ...) are shown by that name.
- OSPF walkthrough: ExStart and 2-Way are described as in RFC 2328.
- `route_lookup` rejects ambiguous addresses (leading zeros, empty parts).
- Router-supplied values are escaped before they are inserted into the page.
- Graph pages: a router's DeepDive opens from the keyboard, focus is visible, and text contrast meets WCAG AA.
- A JSON Schema for the state files, and `scripts/validate-states.js` to check them.
- New docs: `docs/troubleshooting.md` and `docs/mcp.md`.

## v1.1.5 — 2026-11-03

- MCP server: new read-only tools `list_routers`, `ospf_neighbors`, `bgp_neighbors` and `route_lookup`.
- `xray.sh`: checks the port number, ignores `CDPATH`, stops when the page template is missing, and allows only one run per copy at a time.
- Error messages say what to fix when `ssh` is missing or the login is refused, point at `docker ps -a` for a stopped container, and give the SR Linux `sr_cli` hint.
- SR Linux: a malformed netmask no longer makes the collector loop forever.
- `llms.txt` rewritten as a short plain-text guide to the project for AI tools.

## v1.1.4 — 2026-11-03

- When no state was collected (the paste page, or the graph opened without the collector), the view is grey, has no moving light, and a note says it is not connected to the routers.
- BGP: a neighbor that cannot be placed on a link is left unplaced instead of guessed.
- The graph overview drew nothing (a script error); fixed.
- Three Cisco IOS-XE patterns no longer stall on long runs of spaces; FRR JSON fields that are not text are treated as missing.

## v1.1.3 — 2026-11-02

- `demo.sh` is renamed `xray.sh` (it runs any containerlab lab); `demo.sh` still works and runs `xray.sh`.
- New read-only MCP server (`scripts/xray-mcp.js`, stdio).
- A router with `router bgp <AS>` and no neighbor is no longer shown as a failed BGP (FRR and IOS-XE).
- OSPF states from IOS-XE use the same names as FRR, so the adjacency colours apply to every state.
- "Hello sent, no neighbor" also appears when the router's neighbor list is empty.
- Cisco IOS-XE best path: an invalid iBGP row is read as iBGP, and paths that are not valid are left out of the comparison.
- Best-Path Decision box: redraws on a live change while open; closes on an outside click or Esc.
- IOL labs: start-up messages say the routers take about a minute and point to `ssh`.
- Every string on the page has English and Japanese text.
- New `docs/faq.md`.

## v1.1.2 — 2026-11-02

- Router and topology text (names, descriptions, BGP and route fields) is escaped before it reaches the page.
- The collector rejects unsafe names and paths from topology files.
- The SR Linux reader no longer fails on malformed or unexpected JSON; the IOS-XE reader counts lines it cannot read instead of guessing.
- BGP best path: fixes found by the new FRR best-path tests (confederations and others).
- The OSPF neighbor count is the router's own neighbor list; a LAN link with several neighbors is drawn from all of them.
- New `scripts/xray-query.js`: answer questions about a collected state from the command line.

## v1.1.1 — 2026-10-30

- BGP paths that cannot be used are shown in light red, with the router's own mark and a reason on click (FRR and IOS-XE).
- FRR OSPF over VLAN interfaces is drawn on its link.
- `demo.sh` reads the IOL examples as BGP / OSPF.
- IOS-XE: OSPF area on BDI interfaces and the BGP prefix length are read.

## v1.1.0 — 2026-10-30

- Cisco IOS-XE (IOL in containerlab) is read over SSH and drawn like FRR.
- ECMP, unnumbered and BDI links.
- The collector no longer crashes on malformed FRR JSON.
- A 1-second OSPF Hello no longer overflows the animation.
- DeepDive panel fixes.

## v1.0.13 — 2026-10-27

- Image: containerlab 0.82.0 (pinned by checksum); npm, npx, corepack and yarn are removed from the image (not used at run time).

## v1.0.12 — 2026-10-27

- Image build pinned (actions by commit, Node.js by digest, containerlab by checksum).
- The `docker run` examples publish the page on `127.0.0.1` only.
- The Preview pop-up is offered only for links to the project's own lab site.

## v1.0.11 — 2026-10-26

- After an example lab is solved, an optional link (`solved_cta`) to a matching hands-on lab, with a preview on click.

## v1.0.10 — 2026-10-26

- The BGP table of every VRF, one VRF at a time.
- The process ball is drawn behind the link lines.

## v1.0.9 — 2026-10-26

- Node.js 24 in the image and the compose demos.
- One arrow per ECMP path.
- Links in containerlab's extended form are read.
- The badge link follows the page language.

## v1.0.8 — 2026-10-23

- OSPFv3, VRFs and OSPF areas.
- ECMP, and prefix lengths in the BGP table.
- Long AS paths are no longer cut.
- Pages fit phone-sized screens.
- The netlab tool is renamed `network_xray`.

## v1.0.7 — 2026-10-22

- The page starts updating even when it is opened right after the lab starts (for example right after `netlab up`).

## v1.0.6 — 2026-10-20

- The spare tunnel devices the kernel adds to every container (`gre0`, `ip6tnl0`, ...) are left out.

## v1.0.5 — 2026-10-19

- Names from the topology are never passed to a shell.
- No false **Solved** right after the lab starts.
- Routers that cannot be read are shown as such.
- arm64 image.

## v1.0.4 — 2026-10-15

- netlab validate tests are shown on the page.
- Rows in the graph (graph-level and netlab groups).

## v1.0.3 — 2026-10-15

- Docker image and netlab tool definition.
- The problem band also shows with `docker run`.
- Translation fix in the best-path pop-up.

## v1.0.2 — 2026-10-15

- Example labs: FRR is restarted when zebra stops at start-up (FRR 8.4).

## v1.0.1 — 2026-10-14

- OSPF neighbors without an adjacency are shown as Down.
- The DeepDive panel you click comes to the front.
- Codespaces uses containerlab 0.81.

## v1.0.0 — 2026-10-12

- First public release: live OSPF / BGP state from containerlab labs drawn in the browser, with the DeepDive panel, the Best-Path view, the paste pages and the example labs.
