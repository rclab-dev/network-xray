# test/fixtures/frr-ospf-lan4

Real router captures, not hand-made: `show ip ospf neighbor json` and `show ip ospf interface json` from a
four-router containerlab lab (FRRouting 8.4_git), captured 2026-12-27. The files are unchanged.

- One LAN 10.20.0.0/24 on eth1, joined by a Linux bridge: r1 (priority 0), r2 (DR, priority 100), r3 (BDR,
  priority 50), r4 (priority 0). r1 and r4 are both DROther, so they settle at 2-Way with each other (never
  Full - that is the designed-for steady state, not a problem).
- `early/` is a second capture of r1 and r2 taken ~3s after deploy, before any Hello was exchanged
  (`ospf_neighbors` is empty on both). r2 (DR-eligible, priority 100) was still in the interface-level
  "Waiting" state at that moment, deciding the DR/BDR election; r1 (priority 0, never DR-eligible) was
  already "DROther" immediately, no Waiting state (its own role never depends on the election's outcome).

| Node | eth1 own role (`show ip ospf interface json` `state`) | eth1 neighbors |
|---|---|---|
| r1 | DROther | r2 Full/DR, r3 Full/Backup, r4 2-Way/DROther |
| r2 | DR | r1 Full/DROther, r3 ExStart/Backup, r4 Full/DROther |
| r3 | Backup | r1 Full/DROther, r2 ExStart/DR, r4 Full/DROther |
| r4 | DROther | r1 2-Way/DROther, r2 Full/DR, r3 Full/Backup |

r2-r3 had not finished Database Exchange yet at the moment of capture (still ExStart on both sides) - this
was not forced or waited out, it is the lab's real state a few seconds after deploy.

`test/ospf-lsdb-sync.test.js` reads these the way `clab-collect.js --fixtures` does, to check that the OSPF
DeepDive panel's "LSDB:" line reads real DROther-DROther 2-Way as SYNCHRONIZED (r1, r4), does not hide r2/r3's
still-unfinished ExStart adjacency behind their other Full ones (SYNCING), and never says SYNCHRONIZED before
any neighbor has been heard from at all (the `early/` capture: "—").
