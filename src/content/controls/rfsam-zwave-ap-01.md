---
id: RFSAM-ZWAVE-AP-01
title: Controller and command-class application layer
protocol: ZWAVE
layer: AP
criticality: high
applicability:
  - Z-Wave
  - Z-Wave Plus
deferred: false
objective: >-
  Assess the controller and command-class application layer for exposed or
  abusable commands: which command classes a device supports, which of them
  answer without security encapsulation, and whether an attacker can read or
  drive application state (lock/unlock, on/off, configuration) without holding
  the network key.
intro: >-
  Above the Z-Wave link sits the application vocabulary: the command classes a
  device exposes (Door Lock, Binary Switch, Thermostat, Configuration, Version,
  Manufacturer Specific). This control enumerates that surface and tests which
  commands can be read or issued without authentication, either because the
  device answers a class without security encapsulation or because the key was
  recovered or the security class was downgraded at the lower steps.
prerequisites:
  hardware:
    - 'A Silicon Labs UZB-7 (SLUSB001A) stick for the vendor path (Z-Wave PC Controller and, re-flashed, the Zniffer)'
    - 'A HackRF One (plus an optional RTL-SDR) for the SDR path (EZ-Wave, waving-z)'
  software:
    - 'Z-Wave PC Controller and Z-Wave Zniffer (Simplicity Studio), or EZ-Wave / waving-z for the SDR path'
  signal:
    freq: '908.42 MHz (US) / 868.42 MHz (EU), plus other regional channels'
    bandwidth: '~2 MHz capture per channel'
    modulation: '(G)FSK at 9.6 / 40 / 100 kbps (R1/R2/R3)'
  skill: advanced
attacks:
  - name: Non-secure command-class invocation
    refs:
      - silabs-doorlock-cc
      - zwavealliance-cc
    impact: >-
      Read or drive application state through command classes the device answers
      without security encapsulation, even when the device joined securely.
    preconditions: >-
      The device advertises supported command classes whose required security
      class is None (for example Z-Wave Plus Info, Version, Manufacturer
      Specific, Supervision), or a legacy device that supports a control class
      such as Basic or Binary Switch without security.
    summary: >-
      A Z-Wave node advertises a set of supported command classes and the
      required security class for each; classes marked as requiring no security
      answer in the clear, so an attacker in RF range can query or exercise them
      without the network key.
  - name: Security-class downgrade then command forgery (Z-Shave)
    refs:
      - tierney2018zshave
    impact: >-
      After forcing an S2-capable device down to legacy S0 at inclusion and
      recovering the network key, forge any command class, including Door Lock
      unlock or Binary Switch on/off.
    preconditions: >-
      An active attacker present during inclusion, and a device that still
      offers the S0 command class (0x9F removed from the spoofed Node Info so the
      controller falls back to S0). Authorised testing only.
    summary: >-
      Pen Test Partners showed an S2 pairing can be downgraded to S0 by spoofing
      the device Node Info, exposing the network key and so the whole
      command-class surface to forged application commands.
  - name: Application-layer takeover of access-control devices
    refs:
      - cso2013homes
    impact: >-
      Issue privileged application commands (for example unlocking a door) to a
      device whose implementation mishandles the application or key layer.
    preconditions: >-
      A device with an implementation flaw in its command-class or key handling;
      demonstrated historically against specific Z-Wave access-control products.
    summary: >-
      Early public Z-Wave research (DEF CON 19, 2011; Black Hat USA 2013)
      demonstrated attacks on Z-Wave home-automation and access-control devices,
      establishing the application layer (door locks, controllers) as a real
      target, not a novelty.
references:
  - key: zwavealliance-cc
    title: Command Classes
    venue: Z-Wave Alliance
    url: 'https://z-wavealliance.org/development-resources-overview/z-wave-command-classes/'
    type: standard
  - key: silabs-doorlock-cc
    title: 'Z-Wave Door Lock Keypad sample application: supported command classes and required security class'
    venue: Silicon Labs Z-Wave documentation (GSDK 7.21.1)
    year: 2023
    url: 'https://docs.silabs.com/z-wave/7.21.1/zwave-api/md-mnt-raid-workspaces-ws-1eyh-fl-sdc-overlay-gsdk-protocol-z-wave-apps-zwave-soc-door-lock-keypad-readme'
    type: spec
  - key: silabs-tools
    title: 'Z-Wave Tools: PC Controller, Zniffer and the UZB-7 adapter'
    venue: Silicon Labs Z-Wave documentation
    url: 'https://docs.silabs.com/z-wave/1.0.1/z-wave-docs/zwave-tools'
    type: tool
  - key: hall2016ezwave
    title: A Practical Wireless Exploitation Framework for Z-Wave Networks
    authors: J. L. Hall
    venue: Air Force Institute of Technology (MSc thesis)
    year: 2016
    url: 'https://scholar.afit.edu/etd/304/'
    type: paper
  - key: ezwave
    title: 'EZ-Wave: Tools for Evaluating and Exploiting Z-Wave Networks using Software-Defined Radios'
    authors: J. Hall, B. Ramsey (AFIT)
    venue: GitHub (cureHsu mirror)
    year: 2016
    url: 'https://github.com/cureHsu/EZ-Wave'
    type: tool
  - key: tierney2018zshave
    title: Z-Shave. Exploiting Z-Wave downgrade attacks
    authors: A. Tierney
    venue: Pen Test Partners
    year: 2018
    url: 'https://www.pentestpartners.com/security-blog/z-shave-exploiting-z-wave-downgrade-attacks/'
    type: blog
  - key: drzwave2020locks
    title: Best Practices for Z-Wave Door Locks
    authors: DrZWave
    venue: drzwave.blog
    year: 2020
    url: 'https://drzwave.blog/2020/11/02/best-practices-for-z-wave-door-locks/'
    type: blog
  - key: cso2013homes
    title: Hacking and attacking automated homes
    venue: CSO Online
    year: 2013
    url: 'https://www.csoonline.com/article/546158/hacking-and-attacking-automated-homes.html'
    type: blog
tools:
  - ez-wave
  - zwave-pc-controller
  - zwave-zniffer
  - silabs-uzb7
  - hackrf-one
  - waving-z
  - rtl-sdr-v4
bsam: []
resources:
  - RFSAM-RES-18
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-22
---
## Mechanism

Z-Wave's application layer is a set of command classes: a byte that names a
functional interface (Door Lock, Binary Switch, Thermostat, Multilevel Sensor,
Configuration, Version, Manufacturer Specific, Z-Wave Plus Info) plus a command
and its parameters. A node advertises which command classes it supports, and the
Z-Wave Alliance publishes the command-class set as an open resource
(zwavealliance-cc). Driving these classes is the whole point of the protocol, so
they are also the attack surface: reading sensor state, flipping a switch,
changing a configuration parameter, or unlocking a lock are all single
command-class messages.

The security question at this layer is not "is the network encrypted" but "is
*this command class* protected." A Z-Wave node carries a per-class required
security class. Silicon Labs' own Door Lock Keypad sample lists most functional
classes as requiring S0 or the S2 Access Control level, while several classes
(Z-Wave Plus Info, Supervision, and the Security 0 / Security 2 classes
themselves) carry a required security class of None and therefore answer without
security encapsulation even on a securely included device (silabs-doorlock-cc).
That gap is what this control probes: fingerprinting and configuration data are
frequently reachable in the clear, and a legacy or misconfigured device may
answer a control class (Basic, Binary Switch) without security at all.

Two documented routes turn a reachable class into an abusable one. The first is
the Z-Shave downgrade: an active attacker present at inclusion spoofs the device
Node Info to drop command class 0x9F (Security 2), so an S2-capable device falls
back to legacy S0; the S0 network key is then recoverable from the inclusion
(the key transport is encrypted under a fixed, well-known temporary key) and the
whole command-class surface, Door Lock included, can be forged (tierney2018zshave).
The second is implementation weakness in a specific product: early public Z-Wave
research (a DEF CON 19 device in 2011 whose key exchange was in the clear, and
the Black Hat USA 2013 "Honey, I'm Home!!" work by Fouladi and Ghanoun) showed
attacks on Z-Wave home-automation and access-control devices, establishing the
application layer as a real target (cso2013homes). This control owns the
enumeration-and-exercise step that sits on top of RFSAM's
[region/frequency](/RFSAM/controls/rfsam-zwave-sp-01) and
[key-establishment](/RFSAM/controls/rfsam-zwave-cr-01) controls: once you know
the band and the security class, you ask the device what it exposes and test what
it will do without proof of authorisation.

> [!FLAG] The precise mechanism of the 2013 Fouladi and Ghanoun door-lock finding (a network-key reset abuse) is reported secondhand (cso2013homes); the primary whitepaper URL did not resolve. Treat the 2011/2013 work as confirmation that access-control devices were attacked, not as a verified description of a single technique.

> [!FLAG] The non-secure command-class list is drawn from one Silicon Labs sample application (silabs-doorlock-cc); the exact set that answers without security is device- and generation-specific and must be read from the actual target's reported command classes, not assumed.

## Procedure

Authorised testing only: enumeration and any transmit step run against your own
equipment or devices you have explicit written permission to assess, ideally in
an RF-shielded space so you do not reach a neighbour's network. Prefer the
passive and vendor paths before any active injection.

1. Confirm the region and security class first with the
   [SP](/RFSAM/controls/rfsam-zwave-sp-01) and
   [CR](/RFSAM/controls/rfsam-zwave-cr-01) controls, and capture/decode the
   network per RFSAM-RES-18 so you hold the Home ID and the target Node ID.

2. Enumerate the application surface. Passively discover networks, then actively
   interrogate the target node for its manufacturer, firmware version, supported
   command classes and configuration with EZ-Wave over the HackRF (ezwave,
   hall2016ezwave):
   ```bash
   # 30s passive scan, then active enumeration of visible networks
   ezstumbler.py --timeout=30
   # interrogate one node: HomeID (hex) and NodeID (decimal), with config scan
   ezrecon.py --config 0x1a2b3c4d 7
   ```
   `ezrecon` reports the device identity and, crucially, the list of supported
   command classes and configuration settings: the application attack surface.

3. Separate secure from non-secure classes. For each supported class, note the
   required security class. Classes the device answers without security
   encapsulation (commonly Z-Wave Plus Info, Version, Manufacturer Specific,
   Supervision, and on legacy devices control classes such as Basic or Binary
   Switch) are reachable without the network key (silabs-doorlock-cc). Confirm by
   watching the exchange in the Zniffer, which marks whether each frame is S0/S2
   encrypted or sent in the clear (silabs-tools).

4. Drive the device the supported, vendor way to establish ground truth. With a
   UZB-7 stick and Z-Wave PC Controller, include the target into your test
   network (or operate as its controller), browse its command classes and send
   them, so you know exactly what each class does before testing it covertly
   (silabs-tools).

5. Test unauthenticated invocation. For a class that should require security,
   attempt to issue it without the key and confirm it is rejected; for a class
   with required security None, confirm it answers in the clear. On a legacy S0
   network where the key was recovered at the CR step, or against a device
   downgraded per Z-Shave (tierney2018zshave), craft and transmit an
   application command with waving-z. The tool's own documented worked example
   transmits a Binary Switch Set (command class 0x25):
   ```bash
   # documented waving-z example: HomeId d6 b2 62 08, dest node 07,
   # command class 25 (Binary Switch), command 01 (Set), value ff (on) / 00 (off)
   ./wave-out -p 'd6 b2 62 08 01 41 03 0d 07 25 01 ff' > turn_on_device_7.cs8
   hackrf_transfer -f 908420000 -s 2000000 -t turn_on_device_7.cs8
   ```
   Receive and decode to confirm the device acted (US frequency shown; use
   868420000 for the EU band):
   ```bash
   rtl_sdr -f 908420000 -s 2000000 -g 25 - | ./wave-in -u
   ```
   Read the result as: the target reports the new state, or a secured device
   ignores the unauthenticated frame.

## Field case

Illustrative; replace the bracketed placeholders with your own captured values,
and do not treat the structure below as observed data.

Against a Z-Wave smart plug on a US network, `ezrecon.py --config [FILL: 0xHOMEID] [FILL: NODEID]`
returned Manufacturer Specific and Version in the clear and listed Binary Switch
(0x25) among the supported command classes. The Zniffer showed the plug answering
Version and Z-Wave Plus Info without security encapsulation, matching the
required-security-class None entries in the vendor sample (silabs-doorlock-cc),
while its Binary Switch frames were [FILL: S0 / S2 encrypted or sent in the clear].
On the test network, a waving-z Binary Switch Set modelled on the documented
example (`25 01 ff` to node [FILL: NODEID]) [FILL: did / did not] toggle the plug,
confirming whether the control class accepted an unauthenticated command. No
captured Home ID, Node ID, key, or device response is reproduced here; capture
your own under authorisation.

## Remediation

Developers: require S2 (Access Control for locks, Authenticated for other
sensitive devices) for every command class that changes or exposes state, and do
not leave control classes such as Basic or Binary Switch reachable without
security; Z-Wave door locks are required to use the S2 Access Control level
(drzwave2020locks). Keep the non-secure set to genuinely non-sensitive classes
(Z-Wave Plus Info, Version) and never let configuration or actuation answer in
the clear. Avoid legacy Alarm-style notification commands on S2 devices
(drzwave2020locks).

Integrators: include devices with S2 and verify in the Zniffer that actuation and
configuration frames are encrypted (silabs-tools); refuse products that only
offer S0, and watch for a controller that silently falls back to S0 (the Z-Shave
downgrade, tierney2018zshave). Perform inclusion in an RF-quiet environment so an
attacker cannot be present for the key exchange.

Operators: prefer controllers and hubs that enforce S2 and warn on insecure
inclusion, disable or restrict command classes you do not use, and treat any
device that answers control commands without authentication as exposed until it
is replaced or isolated.
