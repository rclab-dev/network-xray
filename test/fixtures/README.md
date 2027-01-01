# test/fixtures

Saved router output for the offline self-tests. No router, no containerlab, no network needed.

## Layout

```
test/fixtures/<vendor>-<lab>/
  <node>/<command>.txt      # one file per command, exactly as the router printed it
  state_<node>.json         # the state the collector must build from those files
```

- `<vendor>` is the `name` of the collector's row in `VENDORS` (`clab-xray-collect.js`): `iosxe`, `srlinux`, `frr`.
  A new vendor (for example `eos`) adds its row there and its own `test/fixtures/eos-<lab>/`.
- `<lab>` is the example lab the output came from (`q15` = iBGP next-hop-self).
- `<command>.txt`: the command with spaces as `_` (`show ip ospf neighbor` -> `show_ip_ospf_neighbor.txt`).
- Only output we captured ourselves from our own labs. Do not add output copied from other projects.

`frr-unnumbered-bgp/`, `frr-bgp-one-down/`, `frr-bgp-no-hostname/` (and similar `frr-bgp-*` directories)
are a flatter exception for `bgp-paste.html`'s own text-paste parser tests (`<node>_<command>.txt`, no
per-node subfolder) — they feed `bgp-parse.js` directly, not the collector.
- `frr-bgp-one-down/leaf1_*.txt`: captured on a running spine-leaf lab by running `interface eth2` /
  `shutdown` on leaf1's own side of one of its 2 BGP sessions (not the peer's), then `no shutdown` right
  after capturing, to get a real "one session down, one up" reading instead of a synthetic one.
- `frr-bgp-no-hostname/leaf1_*.txt`: same lab/link, `no bgp default show-hostname` run on leaf1 first
  (then `bgp default show-hostname` right after capturing, to restore it), so the Neighbor column reads
  the bare interface with no resolved name — a real capture of the case the self-test already covered
  synthetically.

## Run

```
node clab-iosxe-collect.js --self-test
```
