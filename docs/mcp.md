[日本語](ja/mcp.md)

# MCP server: ask an AI assistant about a lab

`scripts/xray-mcp.js` is a small [Model Context Protocol](https://modelcontextprotocol.io) server. It lets an MCP
client (Claude Code, Claude Desktop, or any other client that starts stdio servers) ask rclab-dev/network-xray about a lab:
which routers are up, what their OSPF and BGP neighbors are, which BGP path a router chose and why, and which route
it uses for an address.

It is **read-only**. It answers from state files the collectors have already written (for a containerlab, netlab or
Cisco CML lab); it does not look at your computer's own network. By default it does not log in to a router,
run a command, write a file or open a network socket. The one exception is opt-in: `collect`, offered
only with `--allow-collect`, runs the collector once (see [Read the lab again](#read-the-lab-again-collect-opt-in)). It uses the same functions as
`scripts/xray-query.js`, so it gives the same answers.

## The usual setup <!-- nx_mcp_usual -->

With a lab running under `./xray.sh`, add the server, then give it the state file `xray.sh` keeps up to date.
**The one thing every tool needs is `path`: give it `/path/to/network-xray/xray-states.js` (an absolute path).**

```
claude mcp add network-xray -- node /path/to/network-xray/scripts/xray-mcp.js --path /path/to/your-lab
```

In Cursor, put the same server in `.cursor/mcp.json` instead ([Cursor](#cursor)).

Then ask, for example: "Use lab_state on /path/to/network-xray/xray-states.js. Which links are down?"

To avoid repeating it in every question, start the server with that path (or set `NX_MCP_PATH`; the option wins). The tools then
read it when no `path` is given, and a `path` you do give is still used:

```
claude mcp add network-xray -- node /path/to/network-xray/scripts/xray-mcp.js --path /path/to/network-xray/xray-states.js
```

**Which files it reads:** only under one folder - the `--path` folder (for a file, its folder), or without `--path` the
folder the server was started in. A `path` outside it is an error: symbolic links are followed first, also for every file
inside a folder, so they cannot lead outside. Started in the root of the file system without `--path`, it reads nothing.
Give `--path <folder>` for the folder your lab states are in (with `xray.sh` that is the network-xray folder). To read any path the client gives, as before
v1.4.3, start it with `--allow-any-path` (or `NX_MCP_ALLOW_ANY_PATH=1`; in a JSON config, `"env": { "NX_MCP_ALLOW_ANY_PATH": "1" }`).
A state file over 64 MB is not read.

`--path` takes a folder (the tools read under it) or a state file (the tools read it when the client gives no `path`,
and read under its folder). A `path` outside answers
`outside the folder this server reads (<folder>): start it with --path <folder>, or --allow-any-path`: check the
`--path` in your client's settings, or start it with `--allow-any-path`.

With `docker run` or the netlab tool the state is inside that container: run the MCP server in the same container with
`docker exec` (the command is under [Where the state comes from](#where-the-state-comes-from)).

## Where the state comes from

Each tool takes a `path` argument, which can be any of these:

| `path` | Written by |
|---|---|
| a `state_<node>.json` file | `frr-collect.js` / `clab-collect.js` (`--out`), and the fixtures in `test/fixtures/<lab>/` |
| a directory of `state_<node>.json` files | the same, one file per node (for example `test/fixtures/iosxe-q15`) |
| an `xray-states.js` file, or a directory that contains one | `clab-xray-collect.js <topo.clab.yml> <out-dir>` |
| a directory of saved FRR `show … json` files (node = directory name), or a directory of such node directories | the `frr-collect.js --from-dir` layout (for example `fixtures/frr-collect-sample/r1`) |

Collect first, then point the tools at the output. The server reads the files again on every call, so if you run the
collector again, the next answer uses the new state. A relative `path` is resolved from the server's working
directory, which is set by the client and is often not the repo. Use absolute paths.

**A lab running with `xray.sh`:** `xray.sh` runs the collector with the repo folder as its output, so the live state is
`/path/to/network-xray/xray-states.js`; the collector rewrites it whenever the routers' state changes. Give that file (or
the repo folder) as `path` while the lab is running; each call reads the latest state. After you stop `xray.sh`, the file keeps the last state.

**A containerlab lab you graph yourself** (the README's "Labs started another way"): `clab-xray-collect.js … --watch`
writes `xray-states.js` into the folder you give it. Give that folder as `path`; it stays live the same way.

**`docker run` or the netlab tool:** the state is inside the container, in `/tmp/network-xray`, and the collector keeps it
current. Start the MCP server in that container with `docker exec`; each call reads the latest state and nothing is copied
out: <!-- nx_mcp_docker_exec -->

```
docker exec -i <container> network-xray mcp --path /tmp/network-xray
```

`<container>` is the name `docker ps` shows: add `--name nx` to the `docker run` line to choose one; the netlab tool names it
`<lab>_network_xray`. In a client's JSON config, `"command": "docker"` and `"args": ["exec", "-i", "nx", "network-xray", "mcp",
"--path", "/tmp/network-xray"]`. The server ends when the container stops. To keep a snapshot instead (for example a baseline
for `state_diff`), save a copy from the page and give that file as `path` (use the port the page is on):
`mkdir -p ~/nx-state && curl -s http://localhost:8600/static/xray-states.js -o ~/nx-state/xray-states.js`.

## Read the lab again: collect (opt-in) <!-- nx_mcp_collect -->

Started with `--allow-collect`, the server offers one more tool, `collect`, so an assistant can change a router and
then see the new state without leaving the MCP tools (change → `collect` → `why_path`). Without the flag the tool is
not listed and a call to it is refused.

```
claude mcp add network-xray -- node /path/to/network-xray/scripts/xray-mcp.js --allow-collect --path /path/to/your-lab
```

- `collect` takes only `topology` (the running lab's `*.clab.yml`, absolute path, under the `--path` folder), an optional `keep_previous` and an optional `proto` (`bgp`, the
  default, which reads OSPF too, or `ospf` for an OSPF-only lab). It runs `clab-xray-collect.js` once on that lab.
- This tool reads the local Docker: it runs the same read-only commands as the page's collector (`docker exec … vtysh`
  / `sr_cli` `show`, SSH `show` on Cisco IOS). It changes nothing on the routers, but it needs the access the collector
  needs (Docker; `NX_IOS_PASSWORD` for IOS).
- So `--allow-collect` needs the right to use Docker: the user who starts the MCP client must be able to run `docker`
  (on Linux: root, or a member of the `docker` group, which is root-equivalent on the host). Not tested: Docker Desktop
  on macOS, and a remote Docker (`DOCKER_HOST`).
- It writes `xray-states.js` into a directory of its own (removed when the server exits), never into the repo, so a
  page that `xray.sh` serves keeps its own state. The answer is the `lab_state` summary plus `path` (that file):
  give that `path` to the other tools.
- With `keep_previous: true` it keeps the state this run replaces and returns it as `previous`, so you can ask
  `state_diff` with `before: previous, after: path` (change → `collect` → `state_diff`). Without it nothing older is kept.
  If this run fails (the collector itself, or reading the state it wrote), the error answer still gives `previous`
  when `keep_previous: true` was asked, since the swap already happened before the failure; `previous` is `null`
  only when there was no earlier collect of this lab to keep.
- One run at a time (a second call while one runs is refused), and at most 120 s.

## Start it

```
node scripts/xray-mcp.js
```

The server needs Node.js 18 or later and nothing else (no npm install). It speaks JSON-RPC 2.0 on stdin/stdout, one
message per line (the MCP stdio transport), and writes logs to stderr. It supports the initialize-based MCP
revisions 2024-11-05 to 2025-11-25. The stateless 2026-07-28 revision is not implemented. When you run it by hand it
waits for input on stdin and exits when stdin closes. Normally the MCP client starts it for you.

To check it without a client, pipe requests in from the repo root (this is bash; on Windows use Git Bash or WSL). The
server runs in the repo here, so the relative `path` works; from a client, use an absolute path:

```
printf '%s\n' \
  '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"example","version":"0"}}}' \
  '{"jsonrpc":"2.0","method":"notifications/initialized"}' \
  '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"list_routers","arguments":{"path":"test/fixtures/iosxe-q15"}}}' \
  | node scripts/xray-mcp.js
```

The reply to `initialize`:

```json
{"jsonrpc":"2.0","id":1,"result":{"protocolVersion":"2025-06-18","capabilities":{"tools":{"listChanged":false}},"serverInfo":{"name":"network-xray","version":"1"},"instructions":"Read-only questions about a network-xray lab from saved state files. No router is contacted."}}
```

### From the image (no Node on your machine) <!-- nx_image_mcp -->

The Docker image starts the MCP server on stdio when the first argument is `mcp`. Mount the folder with the lab's
state files read-only and give it as `--path` (no Docker socket is needed: it reads files only):

```
docker run -i --rm -v /path/to/your-lab:/lab:ro ghcr.io/rclab-dev/network-xray:1 mcp --path /lab
```

In a client's JSON config, `"command": "docker"` and `"args": ["run", "-i", "--rm", "-v", "/path/to/your-lab:/lab:ro",
"ghcr.io/rclab-dev/network-xray:1", "mcp", "--path", "/lab"]`. The `collect` tool is not offered this way (no Docker
socket). The MCP Registry entry (`server.json` in this repository) starts the image the same way.

## Configure a client

### Claude Code

```
claude mcp add network-xray -- node /path/to/network-xray/scripts/xray-mcp.js --path /path/to/your-lab
```

This adds the server for the current project, for you only (the default `--scope local`). Use `--scope user` to make
it available in all your projects. Use `--scope project` to write it to `.mcp.json` in the project so it can be
shared:

```
claude mcp add --scope project network-xray -- node /path/to/network-xray/scripts/xray-mcp.js --path /path/to/your-lab
```

That writes:

```json
{
  "mcpServers": {
    "network-xray": {
      "type": "stdio",
      "command": "node",
      "args": [
        "/path/to/network-xray/scripts/xray-mcp.js",
        "--path",
        "/path/to/your-lab"
      ],
      "env": {}
    }
  }
}
```

`claude mcp list` should then show `network-xray: node …/scripts/xray-mcp.js - √ Connected`. On Windows, give the
`C:\...\scripts\xray-mcp.js` path.

### Cursor

Cursor reads MCP servers from `.cursor/mcp.json` in the project (or `~/.cursor/mcp.json` for all your projects),
in the same `mcpServers` form:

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

Then ask in the chat as under [Ask](#ask), with the absolute path of `xray-states.js`. On Windows, give the
`C:\...\scripts\xray-mcp.js` path (JSON needs the backslashes doubled). It was checked in Cursor's Agent chat (3.24; see the
table under [A picture in the chat](#a-picture-in-the-chat-mcp-apps)). The server is a plain stdio server, the same for every client.

### Any other MCP client (JSON config)

Most clients that start stdio servers, Claude Desktop among them, take an `mcpServers` block like this. In Claude
Desktop it goes in `claude_desktop_config.json` (Settings → Developer → Edit Config); other clients name their own file.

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

If `node` is not on the client's `PATH`, set `command` to the full path of the Node.js binary.

### First use: approving the server

The first time a client uses the server, it may ask you to approve it. Claude Code asks before it starts a server
from a project's `.mcp.json`. Until you approve it, `claude mcp get network-xray` shows:

```
  Status: ⏸ Pending approval (run `claude` to approve)
```

Many clients also ask before each tool call, or the first
time a tool is called. Every default tool is marked read-only (`readOnlyHint: true`, `destructiveHint: false`), and they
only read the `path` you give them (the opt-in `collect` is marked `readOnlyHint: false`, `destructiveHint: false`). A file that does not hold network-xray state is refused with
`not a network-xray state file`; the error never quotes the file. `test/mcp-description-hygiene.test.js` checks these marks, and that the server's instructions and the tool texts carry no orders to the model (such as "ignore the previous ..." or "always call ...") and no hidden characters.

## Ask

Once the client knows about the server, ask in plain language and give the path, for example:

- "Use lab_state on /path/to/network-xray/test/fixtures/iosxe-q15. Which links are down?"
- "Same lab: why does r1 pick its path to 8.8.8.0/24?"
- "Same lab: which route does r1 use for 8.8.8.8?"

If the assistant does not know which lab you mean, give the path again.

## Tools

The router is `node` in `why_best_path` and `router` in the other tools; every tool takes either name (giving both with different routers is an error).

| Tool | Input | Returns |
|---|---|---|
| `lab_state` | `path`, `only_problems` (optional) | `wrong` first (what is wrong, one `text` line each), then nodes and interfaces, links, OSPF adjacencies, BGP sessions, `selected_routes` (the routes each router selected: prefix, protocol, next hop, out interface; at most 60 per router and 600 in all), counts. `only_problems: true` returns only `wrong` and `counts` |
| `why_best_path` | `path`, `node`, `prefix`, `vrf?` | BGP best path for the prefix and the reason stored with it |
| `list_routers` | `path` | router names, which protocols have state, whether a routing table was collected, row counts |
| `ospf_neighbors` | `path`, `router?` | per router: neighbor ID, address, state, interface, DR/BDR role, peer node |
| `ospf_interfaces` | `path`, `router?` | per OSPF interface: MTU, hello / dead, network type, area, cost, role, passive, authentication; the other end of each link and `mismatches` (one line per value that must match but does not, e.g. `r1 eth1 MTU 1500 ⇔ r2 eth1 MTU 1400`); `mismatch_details` gives each line as fields with `odd_end`, the end whose value differs from its own router's other OSPF interfaces (inferred; null when that does not decide it) |
| `bgp_neighbors` | `path`, `router?` | per router: peer, remote AS, iBGP/eBGP, state, prefixes received |
| `route_lookup` | `path`, `router`, `destination`, `vrf?` | longest-prefix match in the collected routing table |
| `why_path` | `path`, `router`, `prefix`, `vrf?` | the selected BGP path, the other candidates with their attributes, the deciding step and where that reason came from |
| `state_diff` | `before`, `after`, `router?`, `mgmt_subnet?` | what changed from a baseline state to now, by kind with the most disruptive first (`none` when nothing changed) |
| `check_run` | `problem`, `path` | SolvedKit: is the lab solved in this state, by the problem.json `check` (`solved` / `not_solved` / `cannot_judge`, one result per condition) |
| `check_verify` | `problem`, `broken`, `solved` | SolvedKit: does the `check` fail on the broken state and hold on the solved one (a verdict per condition: `tells` / `both` / `wrong` / `unknown`) |
| `check_suggest` | `broken`, `solved`, `focus?`, `prefix?`, `mgmt_subnet?` | SolvedKit: candidate conditions from what the fix changed, and a proposed `check` verified on both states (`status` `ok`, or `none` with `reason`) |
| `check_init` | `broken`, `solved`, `focus?`, `prefix?`, `mgmt_subnet?` | SolvedKit: a problem.json draft (`problem`) with that check and empty text fields; writes no file |
| `explain_plan` | `path`, `router`, `lines`, `problem?`, `requirements?`, `prefix?` | what each line of a proposed fix is for (`fixes` / `requirement` / `not_linked` / `?` with the state values behind it) and, with `problem`, the check now; changes and predicts nothing |
| `walkthrough_check` | `walkthrough` | a Walkthrough file ([WALKTHROUGH-CONTRACT.md](../WALKTHROUGH-CONTRACT.md)) checked: each scene's router, prefix and what changed from the scene before (`ok: false` with every problem when it is not valid); writes nothing |

`why_best_path` gives only the reason stored in the data (`null` with a note when there is none). `why_path` also lists
the other candidates, and when the router gave no reason it compares their attributes itself (`reason_source`).

All arguments are strings. `?` marks an optional argument. Each successful call returns the same JSON object twice:
as text in `content[0].text` and as `structuredContent`. For example, here is the full wire reply to the
`list_routers` call above:

```json
{"jsonrpc":"2.0","id":2,"result":{"content":[{"type":"text","text":"{\n  \"routers\": [\n    {\n      \"name\": \"r1\",\n      \"nos\": \"ios-xe\",\n      \"protocols\": [\n        \"ospf\",\n        \"bgp\"\n      ],\n      \"routing_table\": true,\n      \"counts\": {\n        \"ospf_neighbors\": 1,\n        \"bgp_neighbors\": 1,\n        \"bgp_routes\": 1,\n        \"routes\": 4\n      }\n    },\n    {\n      \"name\": \"r2\",\n      \"nos\": \"ios-xe\",\n      \"protocols\": [\n        \"ospf\",\n        \"bgp\"\n      ],\n      \"routing_table\": true,\n      \"counts\": {\n        \"ospf_neighbors\": 1,\n        \"bgp_neighbors\": 2,\n        \"bgp_routes\": 1,\n        \"routes\": 5\n      }\n    },\n    {\n      \"name\": \"r3\",\n      \"nos\": \"ios-xe\",\n      \"protocols\": [\n        \"bgp\"\n      ],\n      \"routing_table\": true,\n      \"counts\": {\n        \"ospf_neighbors\": 0,\n        \"bgp_neighbors\": 1,\n        \"bgp_routes\": 1,\n        \"routes\": 4\n      }\n    }\n  ],\n  \"count\": 3\n}"}],"structuredContent":{"routers":[{"name":"r1","nos":"ios-xe","protocols":["ospf","bgp"],"routing_table":true,"counts":{"ospf_neighbors":1,"bgp_neighbors":1,"bgp_routes":1,"routes":4}},{"name":"r2","nos":"ios-xe","protocols":["ospf","bgp"],"routing_table":true,"counts":{"ospf_neighbors":1,"bgp_neighbors":2,"bgp_routes":1,"routes":5}},{"name":"r3","nos":"ios-xe","protocols":["bgp"],"routing_table":true,"counts":{"ospf_neighbors":0,"bgp_neighbors":1,"bgp_routes":1,"routes":4}}],"count":3}}}
```

The examples below show the request line and the `structuredContent` of the reply. They were produced by running the
server from the repo root against `test/fixtures/iosxe-q15` (three Cisco IOS-XE routers: r1 and r2 in AS 65001 with
OSPF between them, r3 in AS 65002 announcing 8.8.8.0/24) and `test/fixtures/iosxe-ecmp`.

### lab_state

Input: `path`.

```json
{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"lab_state","arguments":{"path":"test/fixtures/iosxe-q15"}}}
```

```json
{
  "wrong": [],
  "nodes": [
    { "name": "r1", "nos": "ios-xe", "protocol": "bgp", "interfaces": [
      { "name": "Loopback0", "up": true, "ip": "1.1.1.1/32" },
      { "name": "Ethernet0/1", "up": true, "ip": "10.10.0.10/24" } ] },
    { "name": "r2", "nos": "ios-xe", "protocol": "bgp", "interfaces": [
      { "name": "Loopback0", "up": true, "ip": "2.2.2.2/32" },
      { "name": "Ethernet0/1", "up": true, "ip": "10.10.0.20/24" },
      { "name": "Ethernet0/2", "up": true, "ip": "10.11.0.10/24" } ] },
    { "name": "r3", "nos": "ios-xe", "protocol": "bgp", "interfaces": [
      { "name": "Ethernet0/1", "up": true, "ip": "10.11.0.20/24" },
      { "name": "Loopback0", "up": true, "ip": "8.8.8.8/32" } ] }
  ],
  "links": [
    { "a": "r1", "a_iface": "Ethernet0/1", "b": "r2", "b_iface": "Ethernet0/1", "up": true, "ospf_state": "Full" },
    { "a": "r2", "a_iface": "Ethernet0/2", "b": "r3", "b_iface": "Ethernet0/1", "up": true, "ospf_state": "Down" }
  ],
  "ospf_adjacencies": [
    { "node": "r1", "neighbor_id": "2.2.2.2", "address": "10.10.0.20", "iface": "Ethernet0/1", "state": "Full", "role": "DR", "peer": "r2" },
    { "node": "r2", "neighbor_id": "1.1.1.1", "address": "10.10.0.10", "iface": "Ethernet0/1", "state": "Full", "role": "Backup", "peer": "r1" }
  ],
  "bgp_sessions": [
    { "node": "r1", "peer_ip": "2.2.2.2", "remote_as": 65001, "type": "iBGP", "state": "Established", "established": true, "pfx_rcvd": 1 },
    { "node": "r2", "peer_ip": "1.1.1.1", "remote_as": 65001, "type": "iBGP", "state": "Established", "established": true, "pfx_rcvd": 0 },
    { "node": "r2", "peer_ip": "10.11.0.20", "remote_as": 65002, "type": "eBGP", "state": "Established", "established": true, "pfx_rcvd": 1 },
    { "node": "r3", "peer_ip": "10.11.0.10", "remote_as": 65001, "type": "eBGP", "state": "Established", "established": true, "pfx_rcvd": 0 }
  ],
  "counts": { "nodes": 3, "links": 2, "ospf_full": 2, "ospf_total": 2, "ospf_ifaces_expected": 0, "ospf_ifaces_full": 0, "ospf_ifaces_without_adjacency": 0, "bgp_established": 4, "bgp_total": 4 }
}
```

The r2–r3 link has `ospf_state: "Down"` because OSPF is not running toward r3. Only eBGP runs on that link.

`wrong` comes first in `lab_state`, `ospf_interfaces`, `ospf_neighbors` and `bgp_neighbors`: an interface that is down, an OSPF interface that faces a neighbor (not passive) and has no adjacency, with the values both ends must share and do not (e.g. `"r1 eth1 ⇔ r2 eth1: OSPF no adjacency — hello 2 ⇔ 3"`), a Full adjacency whose ends still differ, a BGP session that is not Established, and a route that cannot be used because its next hop is not reachable: a BGP prefix whose paths the router marks not valid (an inaccessible next hop; a next hop the router resolves recursively is valid and not listed) and that nothing else installs, a static route that is not installed while nothing else is (its interface not down), and, as a warning, an installed route whose recursive next hop is resolved only through the containerlab management network. It is empty when nothing is wrong (as here). An adjacency that never came up is not in a neighbor table, so `ospf_full` / `ospf_total` alone can read "all Full": `ospf_ifaces_expected`, `ospf_ifaces_full` and `ospf_ifaces_without_adjacency` count the OSPF interfaces (from `ospf_ifaces`; this capture has none, hence 0).

### why_best_path

Input: `path`, `node`, `prefix` (the prefix length can be left out when only one prefix matches), and `vrf` (needed only
when the prefix is in more than one VRF).

```json
{"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"why_best_path","arguments":{"path":"test/fixtures/iosxe-q15","node":"r1","prefix":"8.8.8.0/24"}}}
```

```json
{
  "node": "r1",
  "prefix": "8.8.8.0/24",
  "paths": 1,
  "best": { "next_hop": "2.2.2.2", "as_path": "65002", "status": "*>", "local_pref": 100, "weight": 0, "metric": 0, "origin": "IGP", "best": true },
  "reason": "First path received",
  "reason_source": "bgp_routes[].reason (IOS-XE: derived by the collector from the printed columns)",
  "candidates": [
    { "next_hop": "2.2.2.2", "as_path": "65002", "status": "*>", "local_pref": 100, "weight": 0, "metric": 0, "origin": "IGP", "best": true }
  ]
}
```

`reason` is the reason stored in the data: FRR's own `selectionReason`, or for IOS-XE the reason the collector derives
from the printed columns. `reason_source` says which. If the data has no reason, `reason` is `null` and a `note` says
the reason is not in the data. The server does not guess one.

A path the router printed with no local preference (FRR and IOS-XE leave the default out) has no `local_pref`, and
`local_pref_note` says how many paths have none and that BGP then uses the default local preference (100, unless the
router is configured with another default). The server does not fill a value in.

When the representative path (`best: true`) is itself marked `multipath` by FRR, at least one other path shares that
mark (2+ total, ECMP `maximum-paths`), and a reason is stored for it, a `multipath_note` is added: it says how many
of the paths are used equally in the forwarding table, and that the stored reason only decided which one is the
representative, not which path(s) carry traffic. `reason` itself names the step that made that pick either way -
that has not changed.

### list_routers

Input: `path`.

```json
{"jsonrpc":"2.0","id":5,"method":"tools/call","params":{"name":"list_routers","arguments":{"path":"test/fixtures/iosxe-q15"}}}
```

```json
{
  "routers": [
    { "name": "r1", "nos": "ios-xe", "protocols": ["ospf", "bgp"], "routing_table": true,
      "counts": { "ospf_neighbors": 1, "bgp_neighbors": 1, "bgp_routes": 1, "routes": 4 } },
    { "name": "r2", "nos": "ios-xe", "protocols": ["ospf", "bgp"], "routing_table": true,
      "counts": { "ospf_neighbors": 1, "bgp_neighbors": 2, "bgp_routes": 1, "routes": 5 } },
    { "name": "r3", "nos": "ios-xe", "protocols": ["bgp"], "routing_table": true,
      "counts": { "ospf_neighbors": 0, "bgp_neighbors": 1, "bgp_routes": 1, "routes": 4 } }
  ],
  "count": 3
}
```

`protocols` lists `ospf` when the data has OSPF neighbors or an LSDB, and `bgp` when it has BGP neighbors or BGP routes.

### ospf_neighbors

Input: `path`, and `router` (optional; leave it out to get all routers).

```json
{"jsonrpc":"2.0","id":6,"method":"tools/call","params":{"name":"ospf_neighbors","arguments":{"path":"test/fixtures/iosxe-q15","router":"r1"}}}
```

```json
{
  "routers": [
    { "router": "r1", "neighbors": [
      { "neighbor": "2.2.2.2", "address": "10.10.0.20", "state": "Full", "interface": "Ethernet0/1", "role": "DR", "peer": "r2" } ] }
  ],
  "counts": { "total": 1, "full": 1 }
}
```

`role` and `peer` (the neighbor's node name) appear only when the data has them.

### bgp_neighbors

Input: `path`, and `router` (optional; leave it out to get all routers).

```json
{"jsonrpc":"2.0","id":7,"method":"tools/call","params":{"name":"bgp_neighbors","arguments":{"path":"test/fixtures/iosxe-q15","router":"r2"}}}
```

```json
{
  "routers": [
    { "router": "r2", "peers": [
      { "peer": "1.1.1.1", "remote_as": 65001, "type": "iBGP", "state": "Established", "established": true, "prefixes_received": 0 },
      { "peer": "10.11.0.20", "remote_as": 65002, "type": "eBGP", "state": "Established", "established": true, "prefixes_received": 1 } ] }
  ],
  "counts": { "total": 2, "established": 2 }
}
```

`prefixes_received` is `null` when the data has no count. A router with no BGP is listed with `"peers": []`.

For an unnumbered peer (`peer` is a local interface name, e.g. `"eth1"`, not an address), `peer_device` names the
router on the other end when the collected data says exactly one device sits on that interface; it is left out
when that is not known (no such data, or more than one device on the same interface). The same applies to an ECMP
next hop over a link-local (fe80) address.

### route_lookup

Input: `path`, `router`, `destination` (an IPv4 or IPv6 address with no prefix length), and `vrf` (optional; the
default is the default VRF).

```json
{"jsonrpc":"2.0","id":8,"method":"tools/call","params":{"name":"route_lookup","arguments":{"path":"test/fixtures/iosxe-q15","router":"r1","destination":"8.8.8.8"}}}
```

```json
{
  "router": "r1",
  "destination": "8.8.8.8",
  "vrf": "default",
  "route": { "prefix": "8.8.8.0/24", "protocol": "bgp", "next_hop": "2.2.2.2", "out_iface": "Ethernet0/1" },
  "next_hop": "2.2.2.2",
  "out_iface": "Ethernet0/1"
}
```

With ECMP, `route.nexthops` lists every next hop (`test/fixtures/iosxe-ecmp`):

```json
{"jsonrpc":"2.0","id":9,"method":"tools/call","params":{"name":"route_lookup","arguments":{"path":"test/fixtures/iosxe-ecmp","router":"r1","destination":"4.4.4.4"}}}
```

```json
{
  "router": "r1",
  "destination": "4.4.4.4",
  "vrf": "default",
  "route": {
    "prefix": "4.4.4.4/32", "protocol": "ospf", "next_hop": "10.13.0.3", "out_iface": "Ethernet0/2",
    "nexthops": [ { "ip": "10.13.0.3", "iface": "Ethernet0/2" }, { "ip": "10.12.0.2", "iface": "Ethernet0/1" } ]
  },
  "next_hop": "10.13.0.3",
  "out_iface": "Ethernet0/2"
}
```

Only installed rows of the routing table the collector saved are searched. The server does not compute routing.
`next_hop` is `null` for a directly connected route. If nothing matches, `route` is `null` and a `note` says so. If
the router has no collected routing table, the `note` says there is no routing table in the data.
When a row's own "selected" state could not be read from the device (not that it is confirmed not selected), `route.selected_unknown`
is `true`; such a row is still preferred to answer from once nothing better-confirmed ties at the same prefix length.
When the next hop is recursive (FRR: `via 10.0.12.1 (recursive)`, for example a BGP next hop), `resolved_via` gives the next
hop the router resolved it through, and a `note` says so. `resolved_via.via_mgmt` is `true` when that is the containerlab
management network (left out of the view with `--exclude-mgmt`): inside the lab topology the next hop is not reachable.

When the data has the OSPF database (`ospf_router_id`, `ospf_stubs`, `ospf_lsdb`, `ospf_routes`: collected by
`clab-collect.js` from network-xray 1.4 on), the answer starts with `why`, one line per reason the destination has no OSPF
route on this router (or a different one), worked out from every router's database. Examples, from FRR 10.7.1
(`test/fixtures/frr-ospf-lsdb`):

- `"r2 has 2.2.2.2/32 on lo but does not advertise it in OSPF (no network statement or ip ospf area for lo)"`
- `"r3 advertises 3.3.3.3/32 (area 0.0.0.0), but r3 and r2 have the same OSPF router ID 2.2.2.2: one router LSA replaces the other, so 3.3.3.3/32 is lost"`
- `"r1 has the OSPF route 2.2.2.2/32 but it is not in the routing table (no better route either: filtered)"`
- `"r3 has a static route 192.0.2.0/24 but no AS-external LSA for it is in the OSPF database (not redistributed)"`
- `"2.2.2.2/32 is an inter-area route here (N IA, advertised by 2.2.2.2)"`

LSAs at MaxAge (being flushed) are not counted. `lab_state`'s `wrong` also lists two routers with the same OSPF router ID and
an OSPF route the routing table did not install.

### why_path

Input: `path`, `router`, `prefix` (a prefix such as `8.8.8.0/24`, or an address inside it; a bare address is matched to the
longest BGP prefix that contains it), and `vrf` (needed only when the prefix is in several VRFs). When the prefix (or,
for a bare address, the BGP prefix it matches) exists in more than one VRF and `vrf` is not given, the call is refused
with an error naming the VRFs it is in, rather than guessing one.

The answer has the selected path, the other `candidates` with their attributes, the `deciding_step`, and `reason_source`:
`"device"` when the router reported the reason (FRR `selectionReason`), `"derived"` when the collector worked it out from what
the router printed (Cisco IOS-XE prints no reason; the same reason `why_best_path` returns), `"comparison"` when network-xray
inferred it by comparing the attributes in the data (Weight, LocPrf, AS-Path, Origin, MED, then eBGP > iBGP when every path
still compared has `peer_type`), or `null` with a note when neither says. With `"device"` or `"derived"`, `comparison` adds what
the attribute comparison says, as a cross-check.

Each path has `peer`, the router its next hop belongs to, when exactly one router in the data has that address. `summary`
says the answer in one line: the path, and the step that chose it with the two values when the comparison names it (and
agrees with the router's reason, if there is one); otherwise the router's reason, or that the deciding step is not in the data.

"First path received" and "Nothing to Select" are not a step that decided between paths (nothing was compared), so they
are not a `deciding_step`: the comparison gives it (e.g. `"Only path"`) and the text is kept in `device_reason`.

`multipath` is `true` when the selected path itself is marked `multipath` by FRR - on its own, this does not mean
there are 2+ such paths. A `multipath_note` is added only when, in addition, a device-reported or collector-derived
deciding step is known (not just the attribute comparison's own guess) and at least one other path shares that mark
(2+ total, ECMP): it says how many paths are used equally in the forwarding table, and that the step only decided
which one is the representative.

```json
{"jsonrpc":"2.0","id":11,"method":"tools/call","params":{"name":"why_path","arguments":{"path":"test/fixtures/iosxe-q15","router":"r1","prefix":"8.8.8.0/24"}}}
```

```json
{
  "router": "r1",
  "prefix": "8.8.8.0/24",
  "selected": {
    "next_hop": "2.2.2.2",
    "as_path": "65002",
    "status": "*>",
    "local_pref": 100,
    "weight": 0,
    "metric": 0,
    "origin": "IGP",
    "peer_type": "ibgp",
    "best": true,
    "peer": "r2"
  },
  "candidates": [],
  "device_reason": "First path received",
  "deciding_step": "Only path",
  "reason_source": "comparison",
  "summary": "r1 8.8.8.0/24 uses the path via r2 (2.2.2.2), AS 65002: the only path"
}
```

### explain_plan

Input: `path`, `router`, `lines` (the config lines someone wants to type on that router, FRR / IOS, with their
`router ospf` / `interface` / `router bgp` / `route-map` lines), and optionally `problem` (a problem.json whose check holds
the requirements), `requirements` (requirements in words) and `prefix`.

Each line gets a tag against the lab state, with `because` giving the state values behind it:
`fixes` (it touches something listed as wrong: the same interface, OSPF value, BGP neighbor or route), `requirement` (it makes
a route or adjacency that a condition of the check asks for and is not met now, e.g. a backup route), `not_linked` (shown as "no link found";
not a warning: linked to nothing the tool knows, and a requirement in words may need it) or `?` (not read, or its effect is not decided
by the state). A route-map value is shown next to the comparison now (`sets LocPrf 90 — ... LocPrf now 50; the comparison now:
LocPrf 100 > 50`) without saying which path would win. A route-map line is tied to its neighbor by the plan's own `neighbor … route-map … in` line, or by the running-config when the collector ran with `--policy-config` (by default the state holds no running-config text). Requirements in words come back as given and are not interpreted.
With `problem`, `checks` lists every condition of its check: `met_now` (true / false in the state now) and `lines`, the
lines of the plan tied to it (a condition with no line is one the plan does not reach as far as the tool can tell).
`scripts/xray-plan.js <state> <router> <lines.txt|-> [--problem p] [--requirements text] [--format table]` gives the same
answer on the command line, and `scripts/xray-render.js ... --plan <lines.txt>` puts it on the static page.

When a line is tied to nothing, `because` says why where the state tells it: an interface name that is not in the
data (with the names that are), a network or next hop in none of the router's subnets (with the subnets), or the
first words of a line that is not read (another `router` process, a keyword not read). The tags do not change.

At a review or approval, read `no link found` and `?` as "the tool cannot vouch for this line", not as "wrong":
- Stop and check it when `because` names a mismatch (an interface not in the data, a network or next hop on no subnet).
  This is often a typo or a plan written for another router.
- Let it pass as a procedure line when it is a step the change needs but the state does not judge, such as a
  description, a logging line or a requirement in words, and someone has said why it is there.
- When `problem` was given, a condition in `checks` with no line means the plan does not reach it as far as the tool
  can tell. Ask which line is meant to meet it.

### check_run and check_verify (SolvedKit)

The page's ✓ Solved rules on saved states ([docs/problem-format.md](problem-format.md#check-a-lab-without-the-page-solvedkit)).
`problem` is the lab's problem.json or the folder that has it; the states are the same input as `lab_state`.
`check_run` answers `status` `solved`, `not_solved` or `cannot_judge` (no check, or a router in the check is not
in the state or cannot be read; `reason` says which) with one entry per condition in `results` (`ok`: true, false,
or null when it cannot be judged). `check_verify` judges a broken and a solved state of the same lab: `status` `ok`
when the check fails on the broken one and holds on the solved one; `conditions` gives each condition's verdict and
`problems` what to fix. A problem.json that is not JSON gets one fixed message (its text is not quoted).

```
{"jsonrpc":"2.0","id":13,"method":"tools/call","params":{"name":"check_verify","arguments":{"problem":"examples/q21-bgp-lp","broken":"demo/bgp-lp/frameA.json","solved":"demo/bgp-lp/frameB.json"}}}
```

`status` is `ok`; the first condition (the route via AS 65002 is best) is `tells` and the second (the route via
AS 65003 is still there as the backup) is `both`.

`check_suggest` takes the two states only and proposes the check from what changed
([how](problem-format.md#let-it-suggest-the-check)); for the same two q21 frames it proposes these two conditions.
Each entry in `candidates` has `kind` (path / evidence / backup / gone), `tells`, `in_check`, and `binds_method`
with a `note` when it names how a route is learned (such a candidate is not in the proposed check unless nothing else
tells the two apart; `warnings` then says so). `check_init` returns the same check inside a problem.json
draft; the client saves it.

### state_diff

What changed from a baseline you kept to the state now. The baseline is any path you pass as `before`: a state you
saved, or `previous` from `collect` with `keep_previous: true`. The changes come first, by kind with the most disruptive first; `none` is
`true` when nothing changed. Here the recorded q21 lab before and after one Local Preference changed on r1:

```
{"jsonrpc":"2.0","id":12,"method":"tools/call","params":{"name":"state_diff","arguments":{"before":"demo/bgp-lp/frameA.json","after":"demo/bgp-lp/frameB.json"}}}
```

```json
{
  "changes": [
    { "kind": "best_path_changed", "node": "r1", "item": "8.8.8.0/24", "before": "via 10.11.0.20", "after": "via 10.10.0.20", "reason": "Local Pref" },
    { "kind": "route_changed", "node": "r1", "item": "8.8.8.0/24", "before": "bgp 10.11.0.20 on eth2", "after": "bgp 10.10.0.20 on eth1" }
  ],
  "none": false,
  "counts": { "changes": 2, "by_kind": { "best_path_changed": 1, "route_changed": 1 }, "nodes": 3 },
  "unchanged": ["r2", "r3"]
}
```

Kinds, causes before what they broke: `node_removed`, `node_unread`, `iface_down`, `ospf_if_left`, `ospf_if_value`,
`bgp_peer_removed`, `ospf_adjacency_lost`, `bgp_session_down`, `best_path_changed`, `route_removed`, `route_changed`,
`ospf_adjacency_state`, then what came back or was added (an interface new is `iface_added`; one removed while it was already down is `iface_removed`). The order is by kind, not a traced chain: a line above another is not proven to be its cause. A route now resolved through the containerlab management network
(`via_mgmt: true`) comes just before the best-path changes: inside the lab topology its next hop is not reachable. A route carries `originated_by` when it is known: the router where that prefix is directly connected (on its
loopback when there is one); without it the key is left out. Uptimes, counters and the management network are not
compared (172.20.20.0/24 unless you give `mgmt_subnet`; a netlab lab uses `192.168.121.0/24`). A field one side does not have (not collected there) is not compared either, and is listed under
`not_compared` (`node`, `field`, `missing_in`: before / after); the key is there only when something was left out.
BGP peers are told apart by address and VRF. The same changes come from `node scripts/xray-query.js diff <before> <after> [router]`
(`--format table` for people); errors are worded the way each tool words them (see Errors).

### walkthrough_check

A Walkthrough ([WALKTHROUGH-CONTRACT.md](../WALKTHROUGH-CONTRACT.md)) is a list of scenes, each the whole lab state at one moment, with a
title, a caption and a source label. `walkthrough_check` checks a Walkthrough file and says what each scene shows: the router and
prefix it opens, the routers it has a state for, and what changed from the scene before (the same heaviest-first
changes as `state_diff`, three lines at most, `more_changes` for the rest). The files the Walkthrough names (its topology and
each scene's state) are read under the same folder as the other tools' paths; a file that is not what it should be gets
a fixed message that says nothing of what is in it. When the Walkthrough is not valid, `ok` is `false` and `problems` lists
every problem. It writes nothing: `page` is the command that writes the Walkthrough as one HTML page.

```
{"jsonrpc":"2.0","id":14,"method":"tools/call","params":{"name":"walkthrough_check","arguments":{"walkthrough":"demo/walkthrough-q21/walkthrough.json"}}}
```

```json
{
  "ok": true,
  "title": "Q21: why the slow ISP wins, and the fix",
  "lang": "en",
  "scenes": [
    { "id": "fault", "title": "The slow ISP r3 is best", "source": "observed", "node": "r1", "prefix": "8.8.8.0/24", "dwell": 7000,
      "routers": ["r1", "r2", "r3"], "changes": [], "more_changes": 0 },
    { "id": "fix", "title": "LocPref 150 on r2: the fast ISP wins", "source": "observed", "node": "r1", "prefix": "8.8.8.0/24", "dwell": 6500,
      "routers": ["r1", "r2", "r3"],
      "changes": ["r1 8.8.8.0/24: best path via 10.11.0.20 → via 10.10.0.20 (Local Pref)",
                  "r1 8.8.8.0/24: route bgp 10.11.0.20 on eth2 → bgp 10.10.0.20 on eth1"], "more_changes": 0 },
    { "id": "link-down", "title": "r1-r2 link down: only r3 is left", "source": "observed", "node": "r1", "prefix": "8.8.8.0/24", "dwell": 6000,
      "routers": ["r1", "r2", "r3"],
      "changes": ["r1 eth1: interface up → down", "r2 eth1: interface up → down", "r1 10.10.0.20: BGP session Established → Active"],
      "more_changes": 5 }
  ],
  "page": "node scripts/xray-walkthrough.js demo/walkthrough-q21/walkthrough.json --out walkthrough.html   (one HTML page that plays it, works offline)"
}
```

(The fourth scene is left out here.) The source label is what the author says; it is not checked.

## A picture in the chat (MCP Apps) <!-- nx_mcp_apps -->

A client that draws MCP Apps says so when it starts (the `io.modelcontextprotocol/ui` extension, `text/html;profile=mcp-app`). For that client only:

- `lab_state`, `why_best_path`, `why_path` and `ospf_neighbors` point at the resource `ui://network-xray/view.html`; the client shows it under the answer.
- The page is the X-Ray view of the router the tool was about (`node` / `router`; for `lab_state`, the most connected one), with `prefix` picked when the
  tool had one (the Best-Path Decision opens when the BGP table has it).
- It is one HTML file with the engine inside: it loads nothing from outside and declares no CSP, so the client's default (nothing allowed) applies.
  No URL is returned and the server still opens no socket.
- To draw, the page asks for the lab state with `view_data`, a tool the client keeps from the model (visibility `app`): the lab state does not go into
  the conversation. It reads the same `path` as the other tools, under the same folder.
- The text answers are unchanged. A client that does not draw MCP Apps gets exactly the tools it got before (no `view_data`, no resources).

Checked in November 2026 (the tools answer / the picture shows):

| Client | Tools | Picture |
|---|---|---|
| Cursor (Agent chat, 3.24) | yes | yes |
| Claude Desktop (6.28) | yes | yes |
| Claude Code (CLI) | yes | no (it does not draw MCP Apps: text answers only) |
| Codex (CLI) | yes | no (text answers only) |

Other clients have not been checked yet. In Cursor, ask in its own Agent chat: the Claude Code panel inside Cursor is Claude Code.

## Errors

If a tool call has bad input (a missing or unknown file, an unknown router, a missing argument, an argument that is
not a string, or a destination that is not an address), the reply has `isError: true` and an `{"error": "..."}` text
instead of `structuredContent`:

```json
{"jsonrpc":"2.0","id":10,"method":"tools/call","params":{"name":"why_best_path","arguments":{"path":"test/fixtures/iosxe-q15","node":"r9","prefix":"8.8.8.0/24"}}}
```

```json
{"jsonrpc":"2.0","id":10,"result":{"content":[{"type":"text","text":"{\n  \"error\": \"unknown node: r9 (known: r1, r2, r3)\"\n}"}],"isError":true}}
```

Arguments are checked against the schema in `tools/list` first. A value of the wrong type, a string longer than its
`maxLength` (`lines` and `requirements`: 1048576 characters; every other string: 4096), a string with a NUL character, or a
`mgmt_subnet` that is not an IPv4 subnet is an error (for example `argument too long: path (max 4096)`). An argument given as
`null` counts as not given. An argument the tool does not have is not an error: it is left out and the answer names it in
`ignored_arguments`.

Protocol problems are answered as JSON-RPC errors. An unknown tool returns `-32602`, an unknown method returns
`-32601`, a line that is not JSON returns `-32700`, and a malformed request (or a line longer than 8 MiB) returns `-32600`.

## See also

- `scripts/xray-query.js`: the same questions from the command line (`state` and `why`).
- `test/xray-mcp.test.js`: the tests that start the server and check these replies.
