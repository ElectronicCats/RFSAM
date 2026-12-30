---
id: RFSAM-THREAD-AT-01
title: Matter/Thread commissioning and DoS resilience
protocol: THREAD
layer: AT
criticality: medium
applicability:
  - Thread
  - Matter
deferred: false
objective: >-
  Assess resilience to malformed-command and secure-channel DoS against
  Thread/Matter devices: whether crafted 802.15.4/MLE frames, replayed CASE
  Sigma1 messages, or commissioning-window abuse can make the device
  unresponsive or let a rogue commissioner onto the fabric (authorised testing
  only).
intro: >-
  Thread's link crypto (AES-128-CCM*) and Matter's operational crypto (CASE) are
  both strong, so the practical attack surface is not the cipher but the
  machinery around it: the secure-channel handshake, the parser that handles
  mesh-management frames, and the commissioning window. This control exercises
  those paths for availability (does a malformed or replayed message lock the
  device up?) and for commissioning abuse (can an unauthorised controller join?).
prerequisites:
  hardware:
    - 'An 802.15.4 sniffer on the target channel: an nRF52840 dongle (nRF Sniffer for 802.15.4, or OpenThread RCP driven by pyspinel), or a CC1352-class CatSniffer'
    - 'A second nRF52840 dongle flashed with OpenThread (NCP/RCP) to stand up a test node and emit MLE/mesh traffic'
    - 'A host Bluetooth LE adapter for the Matter BLE onboarding transport'
    - 'Your own test devices and a shielded enclosure or an isolated test network, never a production mesh'
  software:
    - 'OpenThread (ot-cli / pyspinel), the connectedhomeip SDK (chip-tool, chip-repl), Wireshark with the 802.15.4/6LoWPAN/MLE dissector, and the nRF Sniffer for 802.15.4 extcap'
  signal:
    freq: '2.405 to 2.480 GHz (IEEE 802.15.4 channels 11 to 26, 5 MHz spacing); Matter onboarding rides the BLE advertising channels, captured separately'
    bandwidth: '5 MHz per 802.15.4 channel'
    modulation: 'O-QPSK (IEEE 802.15.4 2.4 GHz PHY)'
  skill: advanced
attacks:
  - name: CASE Sigma1 replay session lock-up
    cve:
      - CVE-2024-3297
    refs:
      - cve-2024-3297
      - bitdefender-sigma1
      - chip-sigma1-issue
    impact: The device stops answering operational sessions until it is power-cycled, a remote availability loss against anything that rides Matter.
    preconditions: Adjacent-network reach to a Matter device running a build before the fix (reported against Matter before 1.1); no credentials required.
    summary: >-
      Replaying manipulated CASE Sigma1 (session-establishment) messages drives
      the device into an unresponsive state that persists until a power cycle.
  - name: Malformed MLE packet denial of service
    cve:
      - CVE-2025-36939
    refs:
      - cve-2025-36939
      - google-nest-advisory
    impact: Crafted mesh-management frames trigger assertion failures and a stack-based buffer overflow, crashing or resetting the node.
    preconditions: An authenticated attacker on the same Thread network (holding the network key) sends specially crafted MLE packets; reported against OpenThread as shipped in Google Nest Wifi firmware.
    summary: >-
      Multiple flaws in OpenThread's handling of MLE packets let a node already
      on the mesh knock a peer offline with malformed mesh-management traffic.
  - name: Commissioner PSKc buffer overflow (historical)
    cve:
      - CVE-2019-20791
    refs:
      - cve-2019-20791
    impact: Stack-based buffer overflow in the commissioning path, memory corruption on the commissioner.
    preconditions: OpenThread before 2019-12-13; reached through the MeshCoP commissioner PSKc generation path.
    summary: >-
      An older but illustrative commissioning-path overflow (MeshCoP
      Commissioner::GeneratePskc), kept here as a reminder that the commissioning
      code, not the cipher, is where parsing bugs land.
  - name: Commissioning-window and rogue-commissioner abuse
    refs:
      - csa-matter
    impact: An unauthorised controller completes PASE and commissions the device onto a fabric it controls, becoming a full admin.
    preconditions: An open (or openable) commissioning window plus a weak, default, or exposed setup passcode; the device does not require the controller to prove trustworthiness.
    summary: >-
      Where the crypto holds, the way in is the onboarding gate: a left-open
      window, a guessable or photographed setup code, or a hijacked second window.
references:
  - key: cve-2024-3297
    title: 'CVE-2024-3297: Matter CASE Sigma1 replay session lock-up'
    venue: NVD
    year: 2024
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2024-3297'
    type: cve
  - key: bitdefender-sigma1
    title: Session establishment lock-up during replay of CASE Sigma1 messages
    authors: B. Genge (Bitdefender)
    venue: Bitdefender Security Advisories
    year: 2024
    url: 'https://www.bitdefender.com/support/security-advisories/session-establishment-lock-up-during-replay-of-case-sigma1-messages/'
    type: blog
  - key: chip-sigma1-issue
    title: '[1.2] Matter Denial of Service attack by replaying CASE Sigma1 messages'
    venue: project-chip/connectedhomeip issue 32908
    year: 2024
    url: 'https://github.com/project-chip/connectedhomeip/issues/32908'
    type: blog
  - key: cve-2025-36939
    title: 'CVE-2025-36939: OpenThread MLE packet denial of service and buffer overflow'
    venue: NVD
    year: 2026
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2025-36939'
    type: cve
  - key: google-nest-advisory
    title: Google Nest security bulletin (OpenThread MLE packet handling, CVE-2025-36939)
    authors: Google
    venue: Google Nest product documentation
    year: 2026
    url: 'https://support.google.com/product-documentation/answer/17072818?hl=en'
    type: blog
  - key: cve-2019-20791
    title: 'CVE-2019-20791: OpenThread MeshCoP Commissioner::GeneratePskc stack buffer overflow'
    venue: NVD
    year: 2020
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2019-20791'
    type: cve
  - key: cve-2024-3454
    title: 'CVE-2024-3454: Matter in-fabric device footprinting (information disclosure)'
    venue: NVD
    year: 2024
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2024-3454'
    type: cve
  - key: csa-matter
    title: Matter, the foundation for connected things
    authors: Connectivity Standards Alliance
    venue: CSA
    year: 2026
    url: 'https://csa-iot.org/all-solutions/matter/'
    type: blog
tools:
  - pyspinel
  - chip-tool
  - chip-repl
  - connectedhomeip
  - openthread
  - nrf-sniffer-802154
  - wireshark
bsam: []
resources:
  - RFSAM-RES-16
  - RFSAM-RES-17
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-22
---

## Mechanism

A Thread mesh protects its MAC payload with AES-128-CCM* under the network key, and Matter rides on top with SPAKE2+ at commissioning (PASE) and certificate-authenticated CASE for every operational session. None of this has an offline key-recovery shortcut the way weak BLE pairing does, so the availability and takeover surface is the code around the crypto: the session-establishment state machine, the parser for mesh-management frames, and the commissioning gate. See the Thread Wayfinder (/RFSAM/wayfinder/thread) for the same framing at the kit level, and the paired capture controls /RFSAM/controls/rfsam-thread-ll-01 and /RFSAM/controls/rfsam-thread-cr-01.

Two published denial-of-service issues anchor this control. On the Matter side, replaying manipulated CASE Sigma1 (the first session-establishment message) drives a device into an unresponsive state that persists until it is power-cycled; this was reported against Matter before 1.1 and carries an availability-only impact over an adjacent network with no credentials required (cve-2024-3297, bitdefender-sigma1). A public reproduction describes it against a node commissioned into multiple fabrics, with the Sigma1 message replayed repeatedly to force session setup (chip-sigma1-issue). On the Thread side, multiple flaws in OpenThread's handling of MLE packets let an attacker already authenticated on the mesh send specially crafted mesh-management frames to trigger assertion failures and a stack-based buffer overflow, crashing or resetting the node (cve-2025-36939, google-nest-advisory). An older commissioning-path overflow in MeshCoP Commissioner::GeneratePskc (cve-2019-20791) is kept here as an illustration that the commissioning and management code, not the cipher, is where these parsing bugs land.

Beyond crashing the device, the takeover path at this layer is commissioning abuse: Matter does not require the controller to prove its trustworthiness to the device, so anyone who clears the onboarding gate becomes a full fabric admin. The questions are whether the commissioning window is left open or can be opened, whether the 27-bit setup passcode is weak, default, or exposed (printed and photographed), and whether a rogue commissioner can win an open window (csa-matter). A related but distinct issue, in-fabric footprinting of other devices on the same fabric (cve-2024-3454), is an information-disclosure finding and is assessed at the application layer (/RFSAM/controls/rfsam-thread-ap-01), not here.

> [!FLAG] Matter's commissioning rate-limit specifics (a node leaving commissioning mode after roughly 20 failed PASE attempts, the time-boxed window of about 15 minutes once on a fabric, and the spec's list of disallowed passcodes): carried over from the Thread Wayfinder summary and not re-verified against the Matter specification here. Confirm the exact numbers against the current CSA Matter core specification before relying on them.

> [!FLAG] CVE-2025-36939 is described as "multiple vulnerabilities" in MLE handling; the exact byte-level construction of the crafted packets is not public in the advisory, so the malformed-MLE step below is exploratory fuzzing against your own test firmware, not a known-working exploit.

## Procedure

Authorised testing only: run every active and transmit step against your own test devices, inside a shielded enclosure or on a physically isolated test network, with explicit written permission. Crashing a node and opening a commissioning window are disruptive actions; never point them at a production mesh or a device you do not own.

1. Define scope and baseline. Record the target's firmware build, its OpenThread and Matter versions, and (from the onboarding payload and the DCL) its Vendor ID / Product ID, so you know whether it predates the fixes for cve-2024-3297 (Matter before 1.1) and cve-2025-36939.

2. Capture the mesh and confirm the device is responsive (RFSAM-RES-16). Park a sniffer on the target 802.15.4 channel and feed Wireshark:
   ```bash
   # OpenThread RCP as a sniffer via pyspinel
   python3 sniffer.py -c 15 -u /dev/ttyACM0 --crc -b 115200 | wireshark -k -i -
   ```
   Confirm you see beacons, MLE and (once you load the network key in Wireshark) 6LoWPAN/IPv6 traffic, and that the device answers normally. This is your "healthy" reference.

3. Malformed MLE handling (Thread, own test firmware only). Stand up an OpenThread node joined to your test network and use it to emit crafted or oversized mesh-management frames at the target, watching for the assertion failure or reset described in cve-2025-36939:
   ```bash
   # Bring up a test node, then join your authorised test network
   ot-cli-ftd 1
   > dataset set active <your-test-operational-dataset-hex>
   > ifconfig up
   > thread start
   ```
   Fuzz MLE/management frames from a Scapy/dot15d4 harness bound to your own radio, and after each burst poll the target (step 2 capture, plus `ping` to its mesh-local address) to detect a crash or reset. Record whether it recovers on its own or needs a power cycle.

4. Secure-channel DoS (Matter). Establish a CASE session with the test device, then replay a captured or manipulated Sigma1 to reproduce the lock-up of cve-2024-3297:
   ```bash
   # Discover and commission the test device onto your controller fabric first
   chip-tool pairing ble-thread 1 hex:<operational-dataset> <setup-passcode> <discriminator>
   # Confirm normal operation
   chip-tool onoff read on-off 1 1
   ```
   Then script the repeated Sigma1 replay from chip-repl (the Python controller) so you can send manipulated session-establishment messages in a loop and observe when the node stops answering operational reads. Note whether it stays unresponsive until power-cycled (chip-sigma1-issue).

5. Commissioning-window and rogue-commissioner abuse. On the test device, open a window and probe the onboarding gate:
   ```bash
   # From an existing admin, open a fresh commissioning window (multi-admin)
   chip-tool pairing open-commissioning-window 1 1 180 1000 3840
   # From a separate "attacker" controller, attempt PASE with wrong/guessed passcodes
   chip-tool pairing code 2 <candidate-manual-code>
   ```
   Record whether the device enforces a failed-attempt limit and leaves commissioning mode (a finding about its rate-limit posture), and whether a second, unauthorised controller can win the open window and reach full admin.

6. Record recovery behaviour. For every crash or lock-up, document the recovery path (self-recovery, watchdog reset, or manual power cycle), the time to recover, and anything the device logs, so the remediation can target auto-recovery and rate-limiting.

## Field case

Illustrative; replace every placeholder with your own captured values before promoting this control past draft. Do not fabricate a finding.

Target: [FILL: vendor / product, from the DCL lookup of its VID/PID]. Firmware: [FILL: build], Matter [FILL: version], OpenThread [FILL: version].

Baseline (step 2) showed the device answering `chip-tool onoff read on-off 1 1` in [FILL: ms] with a healthy MLE/6LoWPAN capture on channel [FILL: 11 to 26]. Replaying the CASE Sigma1 message in a loop (step 4) [FILL: did / did not] drive it into the unresponsive state of cve-2024-3297; recovery required [FILL: power cycle / self-recovered after N s]. The malformed-MLE burst (step 3) [FILL: did / did not] trigger a reset. The commissioning-window probe (step 5) showed the device [FILL: enforced / did not enforce] a failed-PASE limit and [FILL: did / did not] admit a second unauthorised controller.

> [!FLAG] This field case is an illustrative template with no real captured data; it must be filled from an authorised test before this control moves to reviewed or verified.

> [!FLAG] Whether a given production device is still vulnerable to cve-2024-3297 or cve-2025-36939 depends entirely on its shipped firmware; confirm the build and the vendor's advisory record rather than assuming the published affected ranges apply.

## Remediation

Developer. Take the upstream fixes: build on Matter 1.1 or later for the CASE Sigma1 lock-up (cve-2024-3297) and on an OpenThread build that includes the MLE packet-handling fixes (cve-2025-36939), and keep the MeshCoP commissioning path current (cve-2019-20791). Treat every externally reachable parser (MLE, mesh-management, session-establishment) as hostile input: bounds-check before copy, fail closed rather than asserting, and drive a watchdog so a wedged session state machine self-recovers instead of needing a power cycle. Rate-limit PASE attempts and keep the commissioning window time-boxed and single-use.

Integrator. Ship devices on current firmware and provide an update path; verify the device's certification and attestation roots through the Distributed Compliance Ledger, and flag Test-Vendor VIDs (0xFFF1 to 0xFFF4) on shipping products. Default to a closed commissioning window, a strong random setup passcode that is not printed where it can be photographed at a distance, and a setup payload that is not readable without physical access.

Operator. Treat the commissioning window as a privileged, short-lived state: open it only when adding a device and confirm it closes. Keep devices physically secured so their printed setup codes are not casually readable, monitor for unexpected resets or devices dropping off the mesh (the visible signature of these DoS issues), and keep firmware current against the vendor's advisories. Because clearing the onboarding gate makes a controller a full fabric admin, guard the gate accordingly.
