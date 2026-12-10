[日本語](ja/query.md)

# Query the state from a script or an AI assistant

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
`state_diff` gives the same answer ([docs/mcp.md](mcp.md#state_diff)). <!-- nx_state_diff -->

`check run <problem.json> <state>` judges a lab's `check` without the page (exit 0 solved, 1 not, 2 cannot judge), and
`check verify <problem.json> <broken> <solved>` tells you whether your check fails on the broken lab and holds on the
solved one, and `check suggest` / `check init <broken> <solved>` propose the check (and a problem.json draft) from what
your fix changed ([docs/problem-format.md](problem-format.md#check-a-lab-without-the-page-solvedkit)). <!-- nx_solvedkit -->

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
| Does it change the routers? | No. The MCP server reads state files and never contacts a router. The collector that writes them sends only fixed read commands (`show` and the like); the few exceptions, such as restarting FRR in a router where it did not come up when an example lab starts, are listed under [Read-only](../README.md#read-only). |
| Which files can the AI read? | Only under `--path` (or `NX_MCP_PATH`; without either, the folder the server started in), and anywhere only with `--allow-any-path`. A state file over 64 MB is not read, and the server writes no files. It does not look at your computer's own network. |
| Can the AI make it read the routers? | Not by default: `collect` is off so that an AI does not go and read the routers on its own. Start the server with `--allow-collect` to offer it; it uses the same read commands on a running containerlab lab. |
| Does the state hold the router configuration? | No: only what the page shows (neighbors, routes, interfaces). Started with `--policy-config` (or `XRAY_POLICY_CONFIG=1`), the collector also keeps the route-map and prefix-list names and prefixes, for `explain_plan`; passwords, keys, descriptions and community values never. |
| Does anything leave your machine? | No. The tools make no network connections, and the MCP Apps picture loads nothing from outside. |
| Passwords? | The MCP server needs none and reads none. The collector takes router logins from environment variables (`NX_IOS_USER` / `NX_IOS_PASSWORD`, `CML_USER` / `CML_PASSWORD`). |
| Why does the page's image need the Docker socket? | containerlab's routers are read with `docker exec`, so the collector needs the socket. It gives the same power as any user who can run `docker` (root on the host): use it on lab machines only. The image's `mcp` mode does not need it. |
| Who can open the page? | `xray.sh` and the `docker run` line in this README serve it on this machine only (`127.0.0.1`); it has no login. Use `--bind 0.0.0.0` only on a network you trust. |

`scripts/xray-mcp.js` serves the same questions to an MCP client (Claude Desktop, Claude Code, …) over stdio,
with no dependencies. It has 15 tools: 10 that read the lab state, 4 for a solved check (`check_run`, `check_verify`, `check_suggest`, `check_init`; see [SolvedKit](solvedkit.md)) and `walkthrough_check` (`walkthrough`: a [Walkthrough](#walkthrough-scenes-of-a-lab-played-as-one-page) file checked, scene by scene). The ones that read the state: `lab_state` (`path`), `why_best_path` (`path`, `node`, `prefix`, optional `vrf`),
`list_routers` (`path`), `ospf_neighbors`, `ospf_interfaces` and `bgp_neighbors` (`path`, optional `router`), `route_lookup`
(`path`, `router`, `destination`, optional `vrf`: the longest match in the routing table the collector saved), and
`why_path` (`path`, `router`, `prefix`, optional `vrf`: the selected BGP path, the other candidates and the deciding step), and `state_diff` (`before`, `after`: what changed from a state you kept), and `explain_plan` (`path`, `router`, `lines`, optional `problem`, `requirements`, `prefix`: what each line of a proposed fix is for).
It is read-only: it only reads the path it is given, never runs commands on routers and never writes files.
Started with `--allow-collect`, it also offers `collect` (`topology`, optional `proto`): it reads a running containerlab lab's routers again with the collector's read-only commands (this tool reads the local Docker) and returns a new `path` for the other tools ([docs/mcp.md](mcp.md#read-the-lab-again-collect-opt-in)). <!-- nx_mcp_collect -->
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
Add `--path <state>` after `xray-mcp.js` (or set `NX_MCP_PATH`) and the tools read that state when the client gives no `path`; the server reads only under that folder (without `--path`, the folder it starts in; `--allow-any-path` reads anywhere) ([docs/mcp.md](mcp.md)).

More detail (which files `path` can point at, a lab running with `xray.sh`, other clients): [docs/mcp.md](mcp.md).

A client that draws MCP Apps (the `io.modelcontextprotocol/ui` extension) also gets a picture under the answer of `lab_state`, `why_best_path`, `why_path`
and `ospf_neighbors`: the X-Ray view of that router, with the prefix picked. It is one HTML resource that loads nothing from outside; no URL is
returned and the answers the model reads are the same. Other clients see the tools as before ([docs/mcp.md](mcp.md#a-picture-in-the-chat-mcp-apps)). <!-- nx_mcp_apps -->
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
in [docs/dev/genie-mapping.md](dev/genie-mapping.md).

**Another device or source?** Write a reader in your own repository and list it: [docs/readers.md](readers.md).

## Walkthrough: scenes of a lab, played as one page <!-- nx_walkthrough -->

A **Walkthrough** is a list of scenes, each one the whole state of the lab at one moment (what the collector wrote), with a
title, a caption and a label saying where the state came from (observed, answer example, illustrative, ...).
`scripts/xray-walkthrough.js` checks it and writes **one HTML page** that plays it: the scenes on the left (click one,
Back / Next, Play), the lab and the open router's X-Ray on the right, and under each scene what changed from the scene
before (worked out from the two states, not written by hand). The engine is inside the page: it loads nothing and
works offline (attach it to a ticket, put it in a wiki). The format is [WALKTHROUGH-CONTRACT.md](../WALKTHROUGH-CONTRACT.md).

```sh
node scripts/xray-walkthrough.js demo/walkthrough-q21/walkthrough.json --out q21.html     # or: ./xray.sh walkthrough demo/walkthrough-q21/walkthrough.json --out q21.html
node scripts/capture-frames.js lab.clab.yml steps.json out/ --walkthrough      # frames of a running lab + a draft out/walkthrough.json
```

From an AI assistant: the MCP tool `walkthrough_check` checks a Walkthrough file and says what each scene shows and what changed;
it writes nothing ([docs/mcp.md](mcp.md#walkthrough_check)).
