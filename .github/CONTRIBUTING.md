# Contributing

Issues and ideas are welcome, and fixes are made in this repository; the release notes name the person who opened the issue (unless they'd rather not be named).
Pull requests are not merged, because the code keeps a single author so the license stays simple; a pull request is still a fine way to show an idea. Forks are welcome.

A bug report one maintainer can act on has:

- the network-xray version: the image tag or digest, or the commit (`git rev-parse --short HEAD`) if you run from a clone;
- how it was started: the `docker run …` line, the `./xray.sh …` line, or the netlab `tools:` part;
- the device type and OS version of the routers involved;
- the raw output of the show commands involved, as printed (remove passwords, keys and anything else you do not want public);
- a screenshot of the page.

When a supported router's output is read wrong, use the "Device output not understood" form and say what the device really meant.
Please do not attach `network-xray.json` (netlab writes it; it holds the lab's passwords).

## Running the tests

From the repo root, with Node 18 or later (no dependencies, no `npm install`):

- `node --test` runs the quick set, the one to run while you change the code.
- `NX_SLOW_TESTS=1 node --test` runs every test, also the slow ones (the scale-bench labs, the iosxe-q15 / iosxe-unnumbered fixtures of states-write, the real-time watch runs with a slow router, the --settle rounds, the long CLI table / JSON comparisons, --help and the unknown-option check of every entry point, every check-i18n case, the 60 s SSH timeout). Run this before you share a fix; CI runs it on every push.
  On Windows PowerShell: `$env:NX_SLOW_TESTS=1; node --test; Remove-Item Env:NX_SLOW_TESTS` (the variable stays set in that window otherwise). Only the value `1` turns the slow tests on.
