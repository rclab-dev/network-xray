[日本語](ja/cml-faq.md)

# cml-xray FAQ (Cisco CML)

Frequently asked questions about using X-Ray (`cml-xray.js`) with a lab in Cisco Modeling Labs (CML). This describes network-xray v1.9.4. Error messages appear in the headings exactly as cml-xray prints them, so search for the message you see (Ctrl+F). To look up a `--check` code ([C1]–[C9]), use the table below the contents.

To hand out your own CML lab, see [cml-pack](cml-pack.md), and the [Cisco CML2](../README.md#cisco-cml2-cml-free-works) section of the README.

Not affiliated with or endorsed by Cisco. CML and IOS are trademarks of Cisco.

- **A. Before you start**
  - [1. Safety: What does X-Ray collect? Does it send anything anywhere?](#q1)
  - [2. Which CML versions work? Is CML-Free enough? What are the PC requirements and cost?](#q2)
  - [3. Can I use it on a company network (with a proxy or company CML)?](#q3)
  - [4. Can I use it for training or classes?](#q4)
  - [5. Can I use it with my own lab?](#q5)
  - [6. What do I need?](#q6)
- **B. Setup (once only)**
  - [7. How do I install and check Node.js and git? (`node` / `git` not found)](#q7)
  - [8. I cannot use git or reach GitHub from my company PC](#q8)
  - [9. Where is the X-Ray folder? How do I check the version?](#q9)
  - [10. [C9] How to create the key (`nx_jump`) and what to do if it fails](#q10)
  - [11. How does the syntax differ between Windows (PowerShell) and Mac / Linux?](#q11)
  - [12. How do I enter `<…>` in a command?](#q12)
  - [13. How do I update when a new version is released?](#q13)
- **C. Import and start**
  - [14. [C7] I see `5 of 5 … node licenses are in use` / `other labs are running`](#q14)
  - [15. [C5] I see `CML labs are titled "…"` (two labs have the same name)](#q15)
  - [16. [C4] I see `no CML lab titled "…"`](#q16)
  - [17. [C6] I see `the lab is not started`](#q17)
  - [18. [C8] `the lab has no nx-jump (no management network)` appears](#q18)
  - [19. What are `nx-jump` / `nx-mgmt` / `nx-lan`? I changed `Ethernet0/0`](#q19)
  - [20. How long after Start is the lab ready? I see `still booting (no SSH yet) - waiting`](#q20)
  - [21. A node does not reach BOOTED](#q21)
- **D. Connect X-Ray (cml-xray)**
  - [22. [C1] What should I enter for `CML_HOST`?](#q22)
  - [23. [C3] What are `CML_USER` / `CML_PASSWORD`?](#q23)
  - [24. What do I need to repeat after reopening the terminal (PowerShell)?](#q24)
  - [25. Where is the certificate first saved? What is saved?](#q25)
  - [26. [C2] A certificate error appears / The issuer (by) shows security software (such as Norton)](#q26)
  - [27. Which file do I pass to `--problem`? What if the path contains spaces?](#q27)
  - [28. On the first run, “putting your public key” appears and nx-jump is recreated](#q28)
  - [29. I see `the jump host has no address yet`](#q29)
  - [30. [C9] I see `the jump host did not take your key`](#q30)
  - [31. I see `SSH did not log in …` / `the router does not answer over SSH`](#q31)
  - [32. I see `another cml-xray (or another program) uses port 8710`](#q32)
  - [33. The browser page (`http://127.0.0.1:8710/`) does not open](#q33)
  - [34. A router stays gray / turned gray](#q34)
  - [35. After the lab ran for a long time, X-Ray stopped responding / every router turned gray](#q35)
  - [36. A message above a router says it is not read (unsupported configuration)](#q36)
- **E. Solve and inspect**
  - [37. How do I open a router console in CML?](#q37)
  - [38. Do console changes appear in X-Ray? Does X-Ray enter commands on its own?](#q38)
  - [39. I fixed it, but it does not show “✓ Solved”](#q39)
  - [40. What do the buttons and indicators mean? (DeepDive: Simple / Standard; 💡 Hints; Japanese / English)](#q40)
- **F. Finish and clean up**
  - [41. What order should I stop things in?](#q41)
  - [42. What is the difference between Stop / Wipe / Delete? How do I keep my corrected configuration?](#q42)
  - [43. What remains on my PC and in CML afterward?](#q43)
- **G. When cml-pack stops (handing out your own lab)**
  - [44. What is the order of the cml-pack steps? I cannot tell where `build` stopped](#q44)
  - [45. `write title_en / title_ja and problem_en / problem_ja first` appears](#q45)
  - [46. `the check in problem.json does not tell the broken lab from the solved one` appears](#q46)
  - [47. `note: the problem text names r1 but the check looks at r3 - if the problem is about r1, see its candidates with …` appears](#q47)
  - [48. I edited problem.json by hand and `build` stopped (`Unexpected token` and so on)](#q48)
  - [49. `has a real SSH key in it` / `nx-jump has no <your public key> line` appears](#q49)
  - [50. `mgmt` stops with `the two files have different nodes` / `different links`](#q50)
- **H. Other questions**
  - [51. Where can I get help or report a mistake?](#q51)

### `--check` codes

| Code | What it checks | See |
|---|---|---|
| [C1](#c1) | CML is reachable (`CML_HOST`) | [22](#q22) |
| [C2](#c2) | the CML certificate | [26](#q26) |
| [C3](#c3) | the CML user and password | [23](#q23) |
| [C4](#c4) | a lab with that title exists | [16](#q16) |
| [C5](#c5) | only one lab has that title | [15](#q15) |
| [C6](#c6) | the lab is started | [17](#q17) |
| [C7](#c7) | the nodes are up (node limit) | [14](#q14) |
| [C8](#c8) | nx-jump and the management network are there | [18](#q18) |
| [C9](#c9) | the key (`NX_JUMP_KEY` / `~/.ssh/nx_jump`) | [10](#q10) · [30](#q30) |

## A. Before you start

### <a id="q1"></a>1. Safety: What does X-Ray collect? Does it send anything anywhere?

- It only sends `show` commands to routers and collects the output. It does not change their configuration. It only reads from the CML API (GET).
- It only displays what it collects on your PC (`http://127.0.0.1:8710/`). It does not send it to an external service.
- It does not save passwords. `--setup` only remembers the CML address, user, certificate file, and key file locations (`~/.network-xray/cml.json`).
- It changes only the configuration of the X-Ray jump host `nx-jump`: it replaces `<your public key>` with your public key, and, from v1.9.4, when nx-jump gets no IP address (no DHCP on its network) it writes a free fixed address into the `NX_STATIC=""` line (→ [29](#q29)). Each time it recreates only nx-jump (Stop → Wipe → Start). Also, from v1.9.3, if no router has been read for three minutes after a first successful read and nx-jump does not answer on port 22, cml-xray restarts nx-jump only (at most once an hour; not with `--console` or `--jump`; → [35](#q35)). The routers are not changed.
- The jump host `nx-jump` is a small Linux host that lets your PC reach the routers' management links (`Ethernet0/0`). It accepts your key, not a password. If you do not need it, use `lab-plain.yaml` (no jump host; cml-pack makes it).

### <a id="q2"></a>2. Which CML versions work? Is CML-Free enough? What are the PC requirements and cost?

Tested with CML 2.11 and CML-Free. CML-Free 2.11 counts 5 network devices and 5 auxiliary nodes (such as Linux) separately (unmanaged switches and external connections do not count). X-Ray adds only one node, the jump host nx-jump (counted as an auxiliary Linux node; the management switch and the external connector do not count). CML-Free 2.10 and earlier allow 5 nodes in total, so a lab of up to 4 routers fits with nx-jump.
The PC requirements are those of CML (CML-Free). X-Ray only needs a PC that can run Node.js. There is no charge.

### <a id="q3"></a>3. Can I use it on a company network (with a proxy or company CML)?

It has not been tested on a company network. Here is how to check.

- If you can open the CML page in your PC's browser, your PC can reach CML ([C1] in `--check`).
- X-Ray also needs the jump host `nx-jump` to get an address from the network (DHCP), and your PC must be able to reach that address over SSH. This may not be possible on a company network. Check [C8] (whether nx-jump is there) in `node cml-xray.js --check --lab "<lab title>"` and the startup messages after it.
- If it does not work, consult the CML and network administrators. Without X-Ray, you can use the lab with the CML interface only.

### <a id="q4"></a>4. Can I use it for training or classes?

It is intended for individuals using their own CML instance with CML-Free. Shared CML instances and large groups are not assumed or tested. network-xray is MIT licensed and free to use for training and classes.

### <a id="q5"></a>5. Can I use it with my own lab?

Yes. The “Cisco CML2” section of the network-xray README explains how to add management links and a jump host to your lab (`node scripts/cml-pack.js mgmt`). To create and distribute your own problems, see the cml-pack guide (docs/cml-pack.md; Japanese: docs/ja/cml-pack.md).
It is fine if your lab already uses `Ethernet0/0`: `cml-pack mgmt` uses the last unused interface for the management link (add an interface if an IOL node has none free). To specify an interface, use `--mgmt-port r1=Ethernet1/3,…`.
If a router already has its own login (`username` / `line vty`), cml-pack mgmt keeps it by default and adds only the management interface and SSH (then set cml-xray's `NX_IOS_USER` / `NX_IOS_PASSWORD` to that login). Use `--login add` to add network-xray's admin login instead, or `--login stop` to stop. A lab without its own login gets the admin login.

### <a id="q6"></a>6. What do I need?

With X-Ray: Node.js (18 or later recommended), git (or a ZIP if unavailable → [8](#q8)), and OpenSSH (included in Windows 10 / 11). You do not need `npm install` (there are no external dependencies).
Without X-Ray: CML only.

## B. Setup (once only)

### <a id="q7"></a>7. How do I install and check Node.js and git? (`node` / `git` not found)

Install the Node.js LTS release from nodejs.org and git from git-scm.com. After installation, open a new terminal (PowerShell) and check that `node -v` and `git --version` print versions. A terminal opened before installation may not find them, so reopen it.

### <a id="q8"></a>8. I cannot use git or reach GitHub from my company PC

You can instead download and extract “Source code (zip)” for the release (for example v1.9.4) from network-xray's Releases on GitHub. Check that it contains `cml-xray.js`. If that PC cannot reach GitHub, download the ZIP on a PC that can and transfer it.

### <a id="q9"></a>9. Where is the X-Ray folder? How do I check the version?

It is the folder you named under the location where you ran `git clone` (for example `network-xray`). Run `git describe --tags` in that folder to see the version. A single `warning: refs/tags/… is not a commit!` line is harmless (the contents are the correct version).

### <a id="q10"></a><a id="c9"></a>10. [C9] How to create the key (`nx_jump`) and what to do if it fails

`node cml-xray.js --setup` creates it (`~/.ssh/nx_jump` and `nx_jump.pub`, with permissions so only you can read it; it warns you if it cannot). If it already exists, it is reused.

- `ssh-keygen did not make the key (is OpenSSH installed?)` = The OpenSSH client is not installed (install it through Windows Optional Features).
- `!! could not make … readable by you only` = Run the displayed icacls command exactly as shown in PowerShell (on Mac / Linux, use `chmod 600 ~/.ssh/nx_jump`).
- The key is only used to access the jump host. You do not need to recreate it each time.

### <a id="q11"></a>11. How does the syntax differ between Windows (PowerShell) and Mac / Linux?

With `--setup`, you rarely need to enter environment variables. When you do:

| | bash / zsh (Mac, Linux, WSL) | PowerShell (Windows) |
|---|---|---|
| Set a variable | `export CML_HOST=192.0.2.10` | `$env:CML_HOST='192.0.2.10'` |
| Your home folder | `~/.ssh/nx_jump` | `$HOME\.ssh\nx_jump` |
| Continue a command on the next line | `\` at the end of the line | `` ` `` at the end of the line |

### <a id="q12"></a>12. How do I enter `<…>` in a command?

It is a placeholder for your own value. Replace it along with the `<` and `>`, and keep the surrounding quotes (`"` or `'`). Example: `--lab "<lab title>"` → `--lab "my-lab"`.

### <a id="q13"></a>13. How do I update when a new version is released?

Clone the new version into a separate folder (or use the ZIP) and use that folder. You can keep using the settings saved by `--setup` (`~/.network-xray/cml.json`).

## C. Import and start

### <a id="q14"></a><a id="c7"></a>14. [C7] I see `5 of 5 … node licenses are in use` / `other labs are running`

Other labs are running. Stop them in CML (CML-Free counts nodes across all labs; 2.11 counts network and auxiliary nodes separately). This appears as [C7] in `--check`.

### <a id="q15"></a><a id="c5"></a>15. [C5] I see `CML labs are titled "…"` (two labs have the same name)

A previously imported lab with the same name remains. In CML, Stop → Wipe → Delete the older one; or select the number prompted for in the terminal (`Which one? (1-2, Enter = 1)`); or use `--lab-id <id>` with the displayed id. This is [C5] in `--check`.

### <a id="q16"></a><a id="c4"></a>16. [C4] I see `no CML lab titled "…"`

CML has no lab with that title. Check that you imported the lab and that the title matches (the name at the top when you open the lab in CML, with the same characters as `--lab "<lab title>"`). A list of lab titles in CML follows the message (`(no labs)` when CML has none).

### <a id="q17"></a><a id="c6"></a>17. [C6] I see `the lab is not started`

The lab has not been started. Start it in CML, wait 1–3 minutes, and try again (→ [20](#q20)).

### <a id="q18"></a><a id="c8"></a>18. [C8] `the lab has no nx-jump (no management network)` appears

The imported lab has no `nx-jump` and no management network for X-Ray. If the folder was made by cml-pack, import `lab.yaml` (`lab-plain.yaml` is for solving without X-Ray). For your own lab, add them with `node scripts/cml-pack.js mgmt` (→ [5](#q5)).

### <a id="q19"></a>19. What are `nx-jump` / `nx-mgmt` / `nx-lan`? I changed `Ethernet0/0`

These are the X-Ray components in `lab.yaml` (jump host, management switch, and external connector to your local network). Each router's `Ethernet0/0` is its management link; **problem links start at `Ethernet0/1`**. Changing `Ethernet0/0` prevents X-Ray from collecting the state of that router. To restore access, restore that router's `Ethernet0/0` to its original configuration (as imported), or Wipe and reimport the lab.

### <a id="q20"></a>20. How long after Start is the lab ready? I see `still booting (no SSH yet) - waiting`

It takes about 1 minute for everything to reach BOOTED, then another 1–3 minutes for IOS to generate the router's SSH key. The message means it is still starting and X-Ray will collect its state when it responds. Just wait (the message appears once per router).

### <a id="q21"></a>21. A node does not reach BOOTED

Check the node's status and console in CML. Common causes are the node limit (→ [14](#q14)), insufficient CML memory, or a missing image (the cml-pack examples use the IOL images included with CML). Stop → Wipe → Start may also resolve it.

## D. Connect X-Ray (cml-xray)

### <a id="q22"></a><a id="c1"></a>22. [C1] What should I enter for `CML_HOST`?

Only the CML IP address (for example `192.0.2.10`). Do not include `https://` or a trailing `/`. With `--setup`, enter it when prompted. An incorrect address results in [C1] `cannot reach CML` in `--check`.

### <a id="q23"></a><a id="c3"></a>23. [C3] What are `CML_USER` / `CML_PASSWORD`?

They are the username and password you use to sign in to CML (for example `admin` and the password you chose when installing CML). The password is not saved. If you have not set `CML_PASSWORD`, you will be prompted in the terminal at startup. Incorrect credentials produce [C3] `CML did not accept the user or the password`.

### <a id="q24"></a>24. What do I need to repeat after reopening the terminal (PowerShell)?

If you used `--setup`, go to the X-Ray folder and run `node cml-xray.js --lab "<lab title>"` (you will be prompted for the password unless `CML_PASSWORD` is set). If you used environment variables, enter them again because they disappear when the terminal closes.

### <a id="q25"></a>25. Where is the certificate first saved? What is saved?

`--setup` prompts you and saves it (`~/.network-xray/cml-<address>.pem`). To do it manually, run `node cml-xray.js --save-cert cml.pem` in the X-Ray folder, then set `CML_CA_FILE=cml.pem`. Only the certificate presented by CML is saved; nothing is sent.

### <a id="q26"></a><a id="c2"></a>26. [C2] A certificate error appears / The issuer (by) shows security software (such as Norton)

When security software on your PC intercepts HTTPS, its name appears as the issuer. If it is your PC's software, you can save and use that certificate (answer y to “Keep this certificate?” in `--setup`). If the CML certificate changes, [C2] `the CML certificate is not the one you saved` → run `--setup` (or `--save-cert`) again. `--insecure` (no certificate check) is a last resort on your local network.

### <a id="q27"></a>27. Which file do I pass to `--problem`? What if the path contains spaces?

Use `problem.json` in the problem folder (made by cml-pack). Enter the full path and enclose it in `"` if it contains spaces (for example `--problem "C:\labs\my labs\q5\problem.json"`). You can omit it if you start from the problem folder.

### <a id="q28"></a>28. On the first run, “putting your public key” appears and nx-jump is recreated

This is normal. It replaces `<your public key>` in the jump host configuration with your public key and recreates only the jump host (Wipe → Start; about 30 seconds; the routers keep running). It will not appear on subsequent runs.

### <a id="q29"></a>29. I see `the jump host has no address yet` or `the jump host nx-jump is up but has no IP address`

The jump host `nx-jump` is still starting or has not received an IP address from your local network (DHCP). Wait 30 seconds. If it persists, check the end of the nx-jump console in CML for a `NX-JUMP ip=…` line (→ [3](#q3)).

**No DHCP on that network** (CML on a host-only network, a LAN without a DHCP server): nx-jump says `NX-JUMP ip=none`. cml-xray then gives it a free fixed address from the network CML itself is on (the top of its /24, .250 down to .241; each one is checked with `arping` first, and only nx-jump is changed) and restarts nx-jump only (about 1 minute). The console then says `NX-JUMP ip=<address> (static, no DHCP)`. This needs the `NX_STATIC=""` line in nx-jump's configuration (labs made from the v1.9.4 template or later). If that is not possible (CML is not on a private IPv4 network, that network is not a /24, an older nx-jump, or every address is in use):
- put a free address on the network your PC can reach in the `NX_STATIC=""` line of nx-jump's configuration (for example `NX_STATIC="192.168.56.250/24"`), then Wipe and Start nx-jump in CML. cml-xray does not change a line you wrote. An older nx-jump without that line: put `ip link set dev eth0 up; ip address add 192.168.56.250/24 dev eth0` in place of the `udhcpc` line.
- or pass `--jump <user@host>` with another jump host your PC can reach.

### <a id="q30"></a><a id="c9-jump"></a>30. [C9] I see `the jump host did not take your key`

The key is wrong or the key file is readable by others (OpenSSH on Windows will not use it). Run `--setup` again; it also fixes the private key file permissions. This is [C9] in `--check`.

`--setup` keeps a key that is already there, and cml-xray puts your key into nx-jump only while its configuration still says `<your public key>`. If you made a new key, put it in nx-jump yourself: in CML, stop nx-jump and Wipe it, and in its configuration put `<your public key>` back in the `echo '...' > /home/nx/.ssh/authorized_keys` line (cml-xray then puts the new key in) or paste the new public key there.

### <a id="q31"></a>31. I see `SSH did not log in …` / `the router does not answer over SSH`

If the router is still starting, wait while it generates its SSH key (→ [20](#q20)). If the problem persists after several minutes, check that the router login and `NX_IOS_USER` / `NX_IOS_PASSWORD` match: admin / admin if cml-pack added the login, or, if the lab keeps its own login (the cml-pack default), set `NX_IOS_USER` / `NX_IOS_PASSWORD` to that login (the README of the handed-out folder shows it before the cml-xray line).

### <a id="q32"></a>32. I see `another cml-xray (or another program) uses port 8710`

A previous cml-xray process is still running, or another tool is using port 8710. Press Ctrl+C in the previous terminal, or change the port with `--port 8711` (then open `http://127.0.0.1:8711/`).

### <a id="q33"></a>33. The browser page (`http://127.0.0.1:8710/`) does not open

Open it in a browser on the PC running X-Ray (`127.0.0.1` refers to that PC). Check that cml-xray is still running and printing messages in the terminal, and that you have not changed the port (→ [32](#q32)).

### <a id="q34"></a>34. A router stays gray / turned gray

This means X-Ray cannot collect the state of that router. If it is still starting, wait (→ [20](#q20)). If you Stop the router in CML, it turns gray and keeps the last collected state; Start restores it. If it stays gray, check the messages in the terminal (→ [29](#q29)–[31](#q31)).

### <a id="q35"></a>35. After the lab ran for a long time, X-Ray stopped responding / every router turned gray

In labs started with v1.9.3 or later, cml-xray follows the jump host `nx-jump` (when its address changes, the log shows `jump host nx-jump moved: <old> -> <new>`), and if no router has been read for three minutes after a first successful read and `nx-jump` does not answer on port 22, it restarts `nx-jump` automatically (at most once an hour; not with `--console` or `--jump`). Labs started earlier are also restarted automatically, on the same conditions, by cml-xray v1.9.3 or later (wait a moment; it polls again). If that does not bring it back, Stop and then Start `nx-jump` only in CML (the routers keep running). Leave cml-xray running; it polls again shortly.

### <a id="q36"></a>36. A message above a router says it is not read (unsupported configuration)

This indicates that the router configuration contains something X-Ray does not support (HSRP / VRRP / NAT / Layer 2 ports = switchport, LACP, STP). The cml-pack example labs do not contain these, so the message appears if you add them yourself. The diagram omits them.

## E. Solve and inspect

### <a id="q37"></a>37. How do I open a router console in CML?

Open the lab in CML, select the router, and open “Console”. No login is needed (the consoles of the cml-pack example labs have no password).

### <a id="q38"></a>38. Do console changes appear in X-Ray? Does X-Ray enter commands on its own?

Changes appear in X-Ray (it polls about every 10 seconds). X-Ray does not enter anything in the console. It only sends `show` commands to the router over a separate SSH connection (one login line appears in the router log at startup).

### <a id="q39"></a>39. I fixed it, but it does not show “✓ Solved”

After making the fix, wait a little (several tens of seconds) for routes to converge and X-Ray to poll again. Some problem statements explain how to verify the fix (for example, stopping a link to observe failover). The surest check is to use your own `show` / `ping` commands to perform the checks at the end of the problem statement.

### <a id="q40"></a>40. What do the buttons and indicators mean? (DeepDive: Simple / Standard; 💡 Hints; Japanese / English)

- **DeepDive: Simple / Standard** = Switches how the diagram inside a router is displayed. It opens in Standard (a three-dimensional view with boxes, cylinders, and glowing lines). Simple removes the three-dimensional effect and displays a flat view; the values are the same. Choose whichever is easier to read.
- **💡 Hints** (next to Close) = Shows or hides a small panel with what is wrong, changes since the snapshot, and collected values. You can move and collapse the panel (its state is remembered only while the page is open).
- **◎ Snapshot the state now (change the config, then see the diff)** = Records each router's current state. When you change a configuration, the differences from the snapshot appear in the Hints panel. Use “retake” to take a new snapshot and “clear” to remove it. It lasts only while the page is open and is not saved anywhere.
- Switch between Japanese / English at the top right of the screen.
- Router positions in the diagram follow the CML lab. Move them in CML (the diagram follows).

## F. Finish and clean up

### <a id="q41"></a>41. What order should I stop things in?

From v1.9.3: Stop the lab in CML and cml-xray also stops (`the lab was stopped in CML - stopping too`). Then Wipe → Delete. To stop only cml-xray, press Ctrl+C in its terminal.

> Through v1.9.2: cml-xray does not stop when you Stop the lab in CML, so press Ctrl+C first → Stop in CML.

### <a id="q42"></a>42. What is the difference between Stop / Wipe / Delete? How do I keep my corrected configuration?

Stop stops the nodes (their state remains). Wipe clears the nodes and restores their imported state (including removing your fixes). Delete removes the lab itself. To keep your corrected configuration, copy `show running-config` output from the router before Stop, or export the configuration from CML.

### <a id="q43"></a>43. What remains on my PC and in CML afterward?

PC: the X-Ray folder, `~/.network-xray/` (the address, user, and certificate from `--setup`), the key (`~/.ssh/nx_jump`), and the `cml-view` folder used for the display (under the folder you started cml-xray in; `--out` changes it; `cml-pack snapshot` keeps its own under `<folder>/states/`). Temporary files are removed when cml-xray stops. CML: the lab remains until you Delete it. You may remove all of these (start with `--setup` if you use it again).

## G. When cml-pack stops (handing out your own lab)

### <a id="q44"></a>44. What is the order of the cml-pack steps? I cannot tell where `build` stopped

The order is `mgmt` → import the broken lab in CML and Start it → `snapshot --as broken` → Start the solved lab → `snapshot --as solved` → `check` → write the title and problem text in problem.json → `build`. If `build` stops with `no state for the broken lab` / `no problem.json - run "cml-pack.js check" first` / `no cml-pack.json - run "cml-pack.js mgmt" first`, the step named in the message has not been done yet (see the cml-pack guide for details).

### <a id="q45"></a>45. `write title_en / title_ja and problem_en / problem_ja first` appears

problem.json does not yet have the title (`title_en` or `title_ja`) and the problem text (`problem_en` or `problem_ja`) that the person solving it reads. Add them to the problem.json that `check` made, then run `build` again.

### <a id="q46"></a>46. `the check in problem.json does not tell the broken lab from the solved one` appears

The check in problem.json gives the same result for the broken and the solved lab (for example, it looks at a value the fix does not change, or the broken lab already meets it). To start over, delete problem.json and run `node scripts/cml-pack.js check <folder>` (it makes a new one from the two states; when problem.json exists, `check` only verifies it). To see every candidate, run `node scripts/xray-query.js check suggest <folder>/states/broken.js <folder>/states/solved.js --focus <router>`, copy the condition you want into problem.json, then run `check` again to verify it. The candidates for the router you fixed come first and may not match the wording of the problem (when the problem text names a different router from the check, `check` prints a note with this command).

### <a id="q47"></a>47. `note: the problem text names r1 but the check looks at r3 - if the problem is about r1, see its candidates with …` appears

The router the problem text (title and text) names, for example r1, is not in any of the check's conditions (they look at the state of r3, the router you fixed). This is only a note; nothing stops. The person solving it reads the problem and checks r1, so if the problem is about r1, run the command in the note, `node scripts/xray-query.js check suggest <folder>/states/broken.js <folder>/states/solved.js --focus r1`, to see r1's candidates, copy the condition you want into problem.json, then run `check` again to verify it. If judging by r3's state is what you intend, you can leave it (naming r3 in the problem text as well makes it clearer to the person solving it).

### <a id="q48"></a>48. I edited problem.json by hand and `build` stopped (`Unexpected token` and so on)

The JSON in problem.json is not written correctly. Check that strings are in `"`, that there is no `,` after the last item, and that a `"` inside a string is written as `\"`. The message shows the position. Fix it and run `build` again.

### <a id="q49"></a>49. `has a real SSH key in it` / `nx-jump has no <your public key> line` appears

A file to hand out contains a real SSH key, or the key placeholder `<your public key>` is gone (for example, a lab.yaml used after running cml-xray yourself). The handout is made from files that still have the placeholder: run `node scripts/cml-pack.js mgmt` again to make them. A private key never goes into a handout.

### <a id="q50"></a>50. `mgmt` stops with `the two files have different nodes` / `different links`

The broken and the solved files are not the same lab (the nodes or links differ). Use, as the solved lab, the broken lab fixed in CML and exported (do not add or remove nodes). Other messages: `the lab already has nx-jump …` = the lab already has a management network (use the lab from before it was added) / `too many nodes for CML-Free` = more nodes than CML-Free allows (on a paid CML, use `--max-nodes`) / `every port is used by the lab` = no free interface (→ [5](#q5)).

## H. Other questions

### <a id="q51"></a>51. Where can I get help or report a mistake?

If you need help or find a mistake, open an issue on network-xray's GitHub (paste the exact message you saw, after removing passwords, keys and your own network's IP addresses).
