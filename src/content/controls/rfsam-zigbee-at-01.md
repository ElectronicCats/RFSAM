---
id: RFSAM-ZIGBEE-AT-01
title: Touchlink and commissioning hijack
protocol: ZIGBEE
layer: AT
criticality: critical
applicability:
  - Zigbee
deferred: false
objective: >-
  Assess resilience to touchlink/ZLL commissioning hijack and install-code
  weaknesses: whether a nearby (or proximity-spoofing) initiator can reset, move
  or take over a Zigbee Light Link or Zigbee 3.0 device over unauthenticated
  inter-PAN frames, and whether the network key can be recovered from a join
  (authorised testing only).
intro: >-
  Touchlink commissioning lets a nearby initiator start or reconfigure a Zigbee
  Light Link or Zigbee 3.0 device using inter-PAN frames that are neither
  encrypted nor authenticated, with only a signal-strength proximity check. An
  attacker in (or faking) touchlink range can reset a device to factory-new,
  move it onto a rogue network, or recover the live network key. RFSAM owns the
  RF prerequisite and the active touchlink exchange at the AT layer.
prerequisites:
  hardware:
    - 'A transmit-capable 802.15.4 radio: an ApiMote (KillerBee) or an Ettus USRP (Z3sec was tested on the USRP B200 and the MoteIV Tmote Sky); a CatSniffer or nRF52840 can capture joins'
  software:
    - 'Z3sec (z3sec_touchlink, z3sec_key_extract, z3sec_control), KillerBee (zbstumbler, zbdump, zbreplay, zbdsniff), Wireshark'
  signal:
    freq: '2.405 to 2.480 GHz (802.15.4 channels 11 to 26, 5 MHz spacing); touchlink scans the ZLL primary channel set then the secondary set'
    bandwidth: '2 MHz occupied per channel'
    modulation: 'IEEE 802.15.4 O-QPSK with DSSS, 250 kbps'
  skill: advanced
attacks:
  - name: Touchlink commissioning takeover
    refs:
      - morgner2017touchlink
    impact: >-
      Passive recovery of the live network key from a touchlink commissioning
      (demonstrated at about 130 m), plus active factory reset, forced channel
      change, identify (blink), and removing a device from its network to rejoin
      a rogue one, demonstrated from 15 to 190 m depending on the product.
    preconditions: >-
      The target supports touchlink commissioning (legacy ZLL, or the optional
      touchlink mode in Zigbee 3.0). Touchlink inter-PAN frames are neither
      secured nor authenticated and the distance check is a simple received
      signal strength threshold, so a single touchlink-enabled device is enough
      to compromise the network.
    summary: >-
      Analyses the touchlink commissioning procedure and shows it is insecure by
      design: a passive eavesdropper extracts the network key from a join, and an
      active attacker resets, reconfigures or steals devices from a distance.
  - name: ZLL touchlink proximity-check bypass (Hue chain reaction)
    refs:
      - ronen2017iotnuclear
    impact: >-
      Remote takeover of already-installed lamps and forced join to an attacker
      network, demonstrated by war-driving and by war-flying a drone at about
      350 m; combined with a recovered global OTA firmware key to load malicious
      firmware onto the lamps.
    preconditions: >-
      A vulnerable ZLL touchlink state machine (in the reported case an Atmel
      implementation that treated a zero-value inter-PAN transaction identifier
      as already-rejected, bypassing the proximity check), and over-the-air
      firmware protected by a recoverable global AES-CCM key.
    summary: >-
      A ZigBee worm that spreads lamp to lamp by abusing a touchlink proximity
      bypass to pull installed lamps onto the attacker network, then flashing
      attacker firmware.
  - name: Insecure key transport under the default link key
    refs:
      - zillner2015zigbee
    impact: >-
      Recovery of the network key by eavesdropping a join, enabling replay,
      command injection and device takeover once the key is loaded into
      Wireshark or an injection tool.
    preconditions: >-
      The join falls back to the well-known default Trust Center link key
      'ZigBeeAlliance09' (hex 5A6967426565416C6C69616E63653039), or ZLL key
      transport protected only by the leaked touchlink preconfigured link key
      (ZLL master key); the attacker captures the join, optionally forcing a
      rejoin with selective jamming.
    summary: >-
      Zigbee's one-time network-key transport during a join is protected only by
      a shared, publicly known key in the common fallback case, so a sniffed join
      yields the network key.
references:
  - key: morgner2017touchlink
    title: 'Insecure to the Touch: Attacking ZigBee 3.0 via Touchlink Commissioning'
    authors: 'P. Morgner, S. Mattejat, Z. Benenson, C. Mueller, F. Armknecht'
    venue: ACM WiSec 2017
    year: 2017
    url: 'https://www.wim.uni-mannheim.de/media/Lehrstuehle/wim/ths/STAFF/mueller.christian/wisec2017_touchlink.pdf'
    type: paper
  - key: ronen2017iotnuclear
    title: 'IoT Goes Nuclear: Creating a ZigBee Chain Reaction'
    authors: "E. Ronen, C. O'Flynn, A. Shamir, A. Weingarten"
    venue: IEEE Symposium on Security and Privacy 2017
    year: 2017
    url: 'https://eyalro.net/project/iotworm.html'
    type: paper
  - key: zillner2015zigbee
    title: 'ZigBee Exploited: The Good, the Bad and the Ugly'
    authors: T. Zillner (Cognosec)
    venue: Black Hat USA 2015
    year: 2015
    url: 'https://blackhat.com/docs/us-15/materials/us-15-Zillner-ZigBee-Exploited-The-Good-The-Bad-And-The-Ugly-wp.pdf'
    type: talk
  - key: z3sec-repo
    title: 'Z3sec: a penetration testing framework for ZigBee touchlink commissioning'
    authors: IoTsec
    venue: GitHub
    year: 2017
    url: 'https://github.com/IoTsec/Z3sec'
    type: tool
  - key: killerbee-repo
    title: 'KillerBee: IEEE 802.15.4 / ZigBee security research toolkit'
    authors: River Loop Security
    venue: GitHub
    year: 2023
    url: 'https://github.com/riverloopsec/killerbee'
    type: tool
tools:
  - z3sec
  - killerbee
  - apimote
  - zbdsniff
  - wireshark
  - catnip
  - minino
bsam: []
resources:
  - RFSAM-RES-16
  - RFSAM-RES-17
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-22
---
## Mechanism

Touchlink commissioning (introduced by the Zigbee Light Link profile and carried forward as an optional mode in Zigbee 3.0) lets an initiator set up or reconfigure a device by physical proximity instead of cryptographic authentication (morgner2017touchlink). It runs over inter-PAN 802.15.4 frames that are neither encrypted nor authenticated, and the only barrier is a distance check: the target acts on a touchlink command only when its received signal strength is above a threshold (morgner2017touchlink). That threshold is the whole defence, and it is weak, so the attack class is "get a strong enough signal, or fake one, and send touchlink commands the device obeys".

Morgner and colleagues show the procedure is insecure by design. A passive eavesdropper recovered the live network key from a touchlink commissioning at a distance of about 130 m, and an active attacker could permanently disconnect nodes, reset them to factory-new, trigger the identify action (for example blinking a bulb), and remove nodes from their legitimate network to join them to the attacker's, from 15 to 190 m depending on the product (morgner2017touchlink). Their conclusion is blunt: a single touchlink-enabled device is enough to compromise a Zigbee 3.0 network, so touchlink should not be supported in future products (morgner2017touchlink). The network key in a touchlink join is protected only by a global touchlink preconfigured link key (the ZLL master key), which was leaked in March 2015 and cannot be renewed without breaking backward compatibility with legacy ZLL products (morgner2017touchlink).

The proximity check is also defeatable outright by implementation bugs. Ronen and colleagues bypassed the proximity check in an Atmel ZLL touchlink implementation (used in Philips Hue lamps) by exploiting an assumption that a zero-value inter-PAN transaction identifier had already been rejected as invalid, letting them pull installed lamps off their networks and onto the attacker's from a distance, demonstrated by war-driving and by war-flying a drone at roughly 350 m (ronen2017iotnuclear). Combined with a global over-the-air firmware key recovered by a side-channel attack, this let them flash attacker-controlled firmware and spread lamp to lamp (ronen2017iotnuclear).

Underneath touchlink sits the same key-transport weakness RFSAM assesses at the CR layer. Zigbee transports the network key once during a join, and in the common fallback case that transport is protected only by the well-known default Trust Center link key 'ZigBeeAlliance09' (hex 5A6967426565416C6C69616E63653039), so anyone who captured the join can recover the network key (zillner2015zigbee). An attacker who cannot wait for a natural join can force one by selectively jamming the network, provoking a rejoin, then capturing the re-transported key (zillner2015zigbee). Per-device install codes (Zigbee 3.0) replace this shared-key fallback with a unique link key derived from a code printed on the device, which is why an install-code-only joining policy defeats the sniff-the-join break; the control therefore also checks whether the network still accepts the default link key as a fallback.

Z3sec is the representative tool for the touchlink attack class, reimplementing the touchlink initiator so it can send arbitrary touchlink commands (scan, identify, reset, update, join, and key extraction) over KillerBee radios or an Ettus USRP (z3sec-repo, morgner2017touchlink). KillerBee covers the capture, active-scan and replay side (killerbee-repo). Treat the tool and reference lists here as representative, not exhaustive: confirm current vendor advisories and firmware for the specific device under test.

> [!FLAG] radio compatibility: Z3sec's documentation lists support for Ettus USRPs and KillerBee-framework radios and reports testing on the USRP B200 and the MoteIV Tmote Sky (z3sec-repo). The ApiMote named here is a KillerBee radio but was not the specific board tested in that work; confirm it enumerates under zbid and transmits touchlink frames before relying on it, or use a USRP B200.

## Procedure

Authorised testing only throughout: use your own equipment and dedicated test devices, work inside RF shielding (a screened enclosure or a controlled lab) so stray touchlink commands cannot reach production devices or a neighbour's lights, and have explicit written permission for every active step below. Touchlink reset, update and join commands change the state of real devices.

1. Confirm touchlink support and find the channel (recon, no takeover yet). Energy or activity scan to find the PAN's channel and read whether it advertises ZLL / touchlink support, then note the extended addresses present. A pocket ESP32-C6 tool (minino) or a CatSniffer running catnip's cativity mode will locate the busy channel; KillerBee's active scan lists the PANs that answer:
   ```bash
   sudo zbstumbler
   ```
   Expected: a table of PAN IDs, channels and stack profiles. Record the channel and any ZLL/Light Link profile markers for the target.

2. Baseline the join security and recover the network key from a join (passive). Still your own network: capture a device joining (power-cycle or re-pair a test device while capturing) per RFSAM-RES-16, then recover the network key per RFSAM-RES-17. Either run the KillerBee extractor over the saved PCAP:
   ```bash
   zbdsniff capture-join.pcap
   ```
   or let Z3sec sniff a touchlink commissioning live and decrypt the transported key (needs the leaked ZLL master key placed in ~/.config/z3sec/):
   ```bash
   z3sec_key_extract --kb /dev/ttyUSB0 --channel 11
   ```
   Expected: the 128-bit network key printed in hex. Recovery here means the key was transported under the default 'ZigBeeAlliance09' link key (zbdsniff) or the leaked ZLL master key (z3sec_key_extract); a per-device install code would defeat both. Load the recovered key into Wireshark (Edit, Preferences, Protocols, ZigBee) to confirm it decrypts the capture.

3. Enumerate touchlink-reachable devices (active, authorised). Z3sec's scan transmits touchlink scan requests and lists devices that answer within touchlink range. By default only channel 11 is scanned; scan the primary set or a specific channel:
   ```bash
   z3sec_touchlink --kb /dev/ttyUSB0 --channels primary scan
   ```
   Expected: one row per responder with its extended source address (src_addr_ext). Copy the target's address for the next steps. This step transmits, so keep it inside your shielded enclosure.

4. Confirm reachability without changing state (active, authorised). Trigger the identify action (for example a short blink) to prove the device acts on your touchlink commands before you run anything destructive:
   ```bash
   z3sec_touchlink --kb /dev/ttyUSB0 --channels 11 identify --target <addr_ext> --duration 5
   ```
   Expected: the target performs its identify behaviour (blink) for the given seconds. If it responds, it is in (or spoofably in) touchlink range.

5. Active takeover tests (destructive, authorised, test devices only). Each of these changes the device state, so run them only against dedicated test units inside shielding, with explicit permission. Reset the device to factory-new (it leaves its network and must be recommissioned):
   ```bash
   z3sec_touchlink --kb /dev/ttyUSB0 --channels 11 reset --target <addr_ext>
   ```
   Move it to a channel where it can no longer reach its legitimate network:
   ```bash
   z3sec_touchlink --kb /dev/ttyUSB0 --channels 11 update --target <addr_ext> --channel_new 25
   ```
   Steal it onto a rogue network under your control (requires the leaked ZLL master key in the Z3sec config):
   ```bash
   z3sec_touchlink --kb /dev/ttyUSB0 --channels 11 join --target <addr_ext> --channel_new 25 --network_key <network_key_hex>
   ```
   To test the proximity-check bypass class (Atmel-style implementations), add --no_scan to reset or identify so the command is sent without a prior in-range scan:
   ```bash
   z3sec_touchlink --kb /dev/ttyUSB0 --channels 11 reset --target <addr_ext> --no_scan
   ```
   Expected: the device obeys. If reset / update / join succeed, the device is hijackable over touchlink; if --no_scan also succeeds, it is additionally vulnerable to the proximity-bypass class.

6. Drive the device after takeover (authorised). With the network key from step 2, use Z3sec's controller (or KillerBee injection on an ApiMote) to send encrypted ZCL command frames (on/off, level, lock) the device executes:
   ```bash
   z3sec_control --kb /dev/ttyUSB0 --channel 11 --pan_id <pan_id> --network_key <network_key_hex>
   ```
   Expected: an interactive prompt that encrypts command frames under the network key and spoofs a legitimate device's addressing. Confirm the target acts on the injected command.

7. Record the maximum distance at which each active step still worked. The finding is not just "it worked on the bench" but "it worked at range", since the proximity check is the only defence. Note the distance and antenna for each successful command, as Morgner and colleagues did (15 to 190 m) (morgner2017touchlink).

## Field case

Against a touchlink-enabled test lamp on channel [FILL: channel], a passive capture of the lamp re-pairing to its hub yielded an APS Transport-Key frame; `zbdsniff` recovered the network key [FILL: 16-byte key hex], confirming the join used the default 'ZigBeeAlliance09' link key. A `z3sec_touchlink ... scan` on the primary channel set returned the lamp at src_addr_ext [FILL: extended address], and `identify --duration 5` blinked it, confirming touchlink reachability at [FILL: measured distance]. A `reset --target` returned it to factory-new, after which `join --target ... --network_key` moved it onto a rogue PAN under control. Do not treat a lamp as the limit of the finding: the same touchlink hijack applies unchanged to any ZLL / Zigbee 3.0 touchlink device, including security-relevant classes such as locks and alarm sensors (morgner2017touchlink). Replace every [FILL: ...] with your own captured values; do not infer them.

## Remediation

Developer / vendor: do not ship touchlink commissioning enabled by default, and prefer to drop support for it entirely, since a single touchlink-enabled device is enough to compromise the network and the proximity check cannot be made robust (morgner2017touchlink). Implement the inter-PAN transaction-identifier and state-machine checks correctly so a zero or replayed transaction id cannot bypass the proximity test (ronen2017iotnuclear). Protect over-the-air firmware with per-device or properly protected keys and signature verification, not a single recoverable global key (ronen2017iotnuclear). Issue firmware updates for known touchlink flaws (the Hue proximity bypass was patched by the vendor) (ronen2017iotnuclear).

Integrator: use Zigbee 3.0 install codes (a unique per-device link key derived from a printed code) rather than relying on the default Trust Center link key, and configure the Trust Center to reject the 'ZigBeeAlliance09' fallback for unknown devices so a sniffed join does not reveal the network key (zillner2015zigbee). After a device joins, have it request an updated Trust Center link key so the network key is never again protected by a shared default. Disable touchlink on the coordinator and routers where the product allows it.

Operator: commission devices inside RF shielding or at least away from windows and property lines so a touchlink or join exchange is harder to capture or reach, keep hub and device firmware current, and treat unexplained factory resets, identify (blinking) or devices dropping off the network as possible touchlink attacks. Monitor for unexpected rejoins, since a forced rejoin is how an attacker re-exposes the network key (zillner2015zigbee).
