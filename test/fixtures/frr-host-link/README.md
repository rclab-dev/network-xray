# test/fixtures/frr-host-link

Real router captures, not hand-made, captured on 2026-12-11 with containerlab on Linux: two FRR 10.7.1 routers, each with
one host (alpine:3) behind it.

```
h1 (10.0.1.10) --eth2-- r1 --eth1-- r2 --eth2-- h2 (10.0.2.10)
```

- Both routers run OSPF with `network 10.0.0.0/16 area 0`, so the links to the hosts are OSPF interfaces too (not
  passive). This is a common way to write it in a small lab.
- r1 eth1 - r2 eth1 is FULL. The hosts do not run OSPF, so r1 eth2 and r2 eth2 have no neighbour, as expected.
- `r1/`, `r2/` = `show ip ospf interface json`, `show ip ospf neighbor json`, `show interface json`, `show ip route json`
  (the names `node clab-collect.js --fixtures <dir>` reads).
- The hosts have no captures: the collector cannot read them (`vtysh` is not there) and marks them `nx_unread: "device"`.

`test/ospf-host-link.test.js` reads these: a link to a host is not counted as a missing OSPF adjacency.
