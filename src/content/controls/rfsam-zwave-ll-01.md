---
id: RFSAM-ZWAVE-LL-01
title: Map the network from the clear-text link layer and judge link integrity
protocol: ZWAVE
layer: LL
criticality: medium
applicability:
  - Z-Wave
  - Z-Wave Plus
  - Z-Wave Long Range
deferred: false
objective: >-
  Determine what a passive listener learns from the unencrypted Z-Wave
  link-layer header (Home ID, Node IDs, frame control and source-routing fields)
  that rides in the clear on every frame regardless of S0 or S2 payload
  encryption, reconstruct the network and the device roles from it, and judge
  whether the frame's non-cryptographic checksum and the routing nodes' implicit
  trust in one another leave link integrity unprotected.
intro: >-
  Z-Wave encrypts command-class payloads (under S0 or S2), but the G.9959 MAC
  header never is: the 32-bit Home ID, the source and destination Node IDs, the
  frame-control flags and the source-routing repeater list are sent in the clear
  on every frame. A receiver on the right regional channel can therefore map the
  whole mesh, name the controller, fingerprint device roles and infer occupancy
  from frame timing, all without any key, and the frame carries only a
  non-cryptographic checksum for integrity. This control reads that link layer
  and judges what it leaks.
prerequisites:
  hardware:
    - 'A receive SDR on the device region: RTL-SDR Blog V4 (cheap, narrow, one Z-Wave channel is well within range) or a HackRF One (wider span to watch several channels/rates); or a Silicon Labs UZB stick re-flashed with Zniffer firmware for a turnkey, fully-dissected capture'
  software:
    - 'waving-z or rtl-zwave (G.9959 FSK demodulators fed from rtl_sdr/HackRF I/Q) to print decoded frame headers; Scapy-radio or EZ-Wave for a scriptable dissect; the Wireshark Z-Wave dissector for frame-field detail; Silicon Labs Zniffer for the vendor capture path'
  signal:
    freq: '908.42 MHz (US) · 868.42 MHz (EU) · regional channels (ANZ 921.42, HK 919.82, JP 922 to 926 MHz); Z-Wave Long Range US 912/920 MHz, one region per device'
    bandwidth: 'Narrowband channel per data rate (9.6 / 40 / 100 kbps, R1/R2/R3)'
    modulation: '(G)FSK, ITU-T G.9959 PHY/MAC'
  skill: intermediate
attacks:
  - name: Passive network and topology enumeration from clear-text identifiers
    refs:
      - fouladi2013
      - badenhop2017routing
      - wavingz
    impact: >-
      Reconstruction of the target mesh with no key: the Home ID isolates the
      network, the set of Node IDs enumerates its members, the source-routing
      repeater list exposes which nodes relay for which, and frame timing on a
      sensor or lock leaks physical events (a door opening) even when the payload
      is encrypted. Works against S0 and S2 networks alike, because only the
      payload is protected.
    preconditions: >-
      RF range of the network and a receiver tuned to the correct regional
      channel and data rate. Receive-only; no transmission and no key required.
    summary: >-
      The G.9959 MAC header (Home ID, source/destination Node IDs, frame control,
      routing fields) is sent in the clear on every frame, so a passive listener
      can map the network and infer device roles and occupancy without breaking
      any encryption.
  - name: Routing-trust manipulation (Black Hole)
    refs:
      - badenhop2017routing
    impact: >-
      An outsider can alter the network's topology and routes by abusing the
      implicit trust routing nodes place in one another, up to a Black Hole in
      which routed commands are silently dropped (a routed command to a lock or
      sensor never arrives), an integrity and availability failure of the mesh
      independent of the payload cipher.
    preconditions: >-
      RF range and the ability to transmit crafted routed frames on the regional
      channel, abusing the unauthenticated routing and topology-management
      frames. Authorised testing only, on owned or explicitly permitted
      equipment.
    summary: >-
      Z-Wave's source-routed mesh trusts the unauthenticated routing and
      topology-management frames between nodes, so a reverse-engineered routing
      attack can reshape routes and stage a Black Hole that drops routed traffic.
references:
  - key: itu_g9959
    title: 'ITU-T G.9959: Short range narrow-band digital radiocommunication transceivers: PHY, MAC, SAR and LLC layer specifications'
    authors: ITU-T Study Group 15
    venue: International Telecommunication Union (ITU-T Recommendation)
    year: 2015
    url: 'https://www.itu.int/rec/T-REC-G.9959'
    type: standard
  - key: badenhop2017routing
    title: The Z-Wave routing protocol and its security implications
    authors: 'C. W. Badenhop, S. R. Graham, B. W. Ramsey, B. E. Mullins, L. O. Mailloux'
    venue: 'Computers & Security, vol. 68, pp. 112 to 129 (DOI 10.1016/j.cose.2017.04.004)'
    year: 2017
    url: 'https://scholar.afit.edu/facpub/207/'
    type: paper
  - key: fouladi2013
    title: Security Evaluation of the Z-Wave Wireless Protocol
    authors: B. Fouladi, S. Ghanoun
    venue: Black Hat USA / SensePost
    year: 2013
    url: 'https://web.archive.org/web/20251209224352/https://sensepost.com/cms/resources/conferences/2013/bh_zwave/Security%20Evaluation%20of%20Z-Wave_WP.pdf'
    type: paper
  - key: wavingz
    title: 'waving-z: an ITU-T G.9959 (Z-Wave) (de)modulator fed from rtl_sdr/HackRF I/Q'
    authors: baol (G. Bertelli) et al.
    venue: GitHub
    year: 2026
    url: 'https://github.com/baol/waving-z'
    type: tool
  - key: rtlzwave
    title: 'rtl-zwave: G.9959 (Z-Wave) demodulator for RTL-SDR'
    authors: A. Esbensen (andersesbensen)
    venue: GitHub
    year: 2026
    url: 'https://github.com/andersesbensen/rtl-zwave'
    type: tool
  - key: scapyradio
    title: 'scapy-radio: GNU Radio flowgraphs plus a patched Scapy with a Z-Wave layer'
    authors: Bastille Research
    venue: GitHub
    year: 2026
    url: 'https://github.com/BastilleResearch/scapy-radio'
    type: tool
tools:
  - waving-z
  - rtl-zwave
  - scapy-radio
  - ez-wave
  - zwave-zniffer
  - wireshark
  - rtl-sdr-v4
  - hackrf-one
  - silabs-uzb7
bsam: []
resources:
  - RFSAM-RES-01
  - RFSAM-RES-18
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---
## Mechanism

Z-Wave's link layer is the MAC half of the open ITU-T Recommendation G.9959: a preamble, a frame with addressing and frame control, a payload and a trailing frame checksum [itu_g9959]. The security classes (legacy S0 AES-128, modern S2 Curve25519) sit one level up and protect only the command-class payload. The MAC header itself is never encrypted, so the identifying and routing fields ride in the clear on every single frame, whatever the payload cipher. That is the property this control exercises: everything the header carries is readable with no key at all.

The header's fields are the ones a decoder such as waving-z or rtl-zwave prints when it demodulates a burst: a 32-bit Home ID, a source Node ID, a frame-control field, a length, a destination Node ID and then the command class and command [wavingz][rtlzwave]. The **Home ID** (32 bits) is fixed by the primary controller and is identical across every node in one network, so it isolates a target network from its neighbours; the **Node ID** (8 bits, 1 to 232) names each device within it [itu_g9959][fouladi2013]. Fouladi and Ghanoun describe these clear-text identifiers as the network's fingerprint, read directly off the air [fouladi2013]. Collecting the distinct (Home ID, Node ID) pairs seen over time therefore enumerates the mesh membership, and the **frame-control** flags (frame type: singlecast, acknowledgement, multicast or broadcast; a routed flag; the sequence number; an acknowledgement request) plus the **source-routing** repeater list let a listener tell originators from relays and reconstruct who forwards for whom, all passively.

> [!FLAG] Node ID 1 as the primary controller, and the exact layout and width of the frame-control and routing fields: stated here from the clear-text decoder output and the general G.9959 structure, but the per-field byte layout should be confirmed against the (paywalled) G.9959 text or the Scapy-radio/Wireshark Z-Wave dissector before a specific offset is asserted as a finding.

Two things make this a security finding rather than a protocol curiosity. First, the exposure is payload-cipher-independent: because only the command-class payload is encrypted under S0 or S2, the header map, who is talking to whom, which node is a battery sensor that reports rarely versus a mains repeater that relays constantly, and the timing of a door or window sensor's frames, leaks the same way on a fully S2-secured network as on an open one. That makes the link layer a standing confidentiality and privacy exposure that the crypto controls (see /RFSAM/controls/rfsam-zwave-cr-01) do not close.

Second, the mesh trusts its own control plane. Z-Wave is a source-routed mesh, and Badenhop et al. reverse-engineered its frame forwarding and topology management and found that an outsider can alter the network's topology and routes by abusing the implicit trust routing nodes place in one another, demonstrating a Black Hole attack in which routed commands are silently dropped [badenhop2017routing]. The frame carries only a non-cryptographic checksum (error detection, not authentication), so nothing at the link layer proves a header or a routing frame is genuine [itu_g9959][badenhop2017routing]. That is a link-integrity and availability finding distinct from the active command-class replay and S2-to-S0 downgrade work at /RFSAM/controls/rfsam-zwave-at-01: it attacks the routing of the mesh, not the command classes it carries.

> [!FLAG] Frame checksum detail: G.9959 uses a short non-cryptographic frame check (reported as an 8-bit checksum at the lower data rates and a wider CRC at 100 kbps), which provides error detection only and no authentication. The exact width per data rate (R1/R2 vs R3) should be confirmed against the G.9959 text before being cited as a precise value; the load-bearing claim here, that it is not a cryptographic integrity check, holds regardless [itu_g9959][badenhop2017routing].

The routing-trust result was shown against the Z-Wave networks of its era, and Badenhop et al. noted that conclusive proof would need broader testing; later work attributes several Z-Wave flaws to implementation choices and notes that S2-era networks are harder to exploit. Treat the clear-text-mapping finding as general to G.9959, and re-confirm the routing-manipulation exposure against the specific controller, generation and firmware before asserting it holds on a given target.

## Procedure

> Steps 1 to 4 are receive-only: you are listening to the link layer, not transmitting. Monitor only equipment you own or are explicitly authorised to assess, and stay within the regional spectrum rules for the band you tune. Step 5 transmits and is authorised testing only, confined to your own equipment or an RF-shielded, conducted path.

1. **Confirm the region, channel and data rate first (SP carry-over).** A radio on the wrong regional channel or data rate hears nothing. Pin the band from the device label and prove reception before mapping (RFSAM-RES-01, RFSAM-RES-18; see /RFSAM/controls/rfsam-zwave-sp-01):
   ```bash
   gqrx   # tune 908.420 MHz (US) / 868.420 MHz (EU); trigger the device and watch for the FSK bursts
   ```
   Expected: short narrowband FSK bursts when the device reports or is polled, confirming it is alive on the channel and rate you expect.

2. **Decode frames and read the clear-text header.** Pipe SDR I/Q into a G.9959 demodulator and read the header fields off stdout [wavingz][rtlzwave]:
   ```bash
   rtl_sdr -f 908420000 -s 2048000 -g 25 - | ./wave-in -
   ```
   Or the minimal RTL-SDR decoder [rtlzwave]:
   ```bash
   rtl_zwave
   ```
   Expected: decoded frames, each printing a 32-bit Home ID and source/destination Node IDs in the clear, with the frame-control and command-class fields. No key is involved. If energy is visible but nothing decodes, the data rate is mismatched (9.6 / 40 / 100 kbps use different deviation/bandwidth); retry across the rates the device may speak.

3. **Enumerate the network from the identifiers.** Leave the decoder running long enough to catch routine reports and polls, then collect the distinct identifiers to build the member list and spot the controller (conventionally Node ID 1, and the node that addresses many others):
   ```bash
   rtl_sdr -f 908420000 -s 2048000 -g 25 - | ./wave-in - | tee zwave-ll.log
   # then tabulate the clear-text addressing seen:
   grep -Eo 'HomeId[: ]+[0-9a-fA-F]+' zwave-ll.log | sort | uniq -c      # one Home ID = one network
   grep -Eo '(Source|Dest)ID[: ]+[0-9]+' zwave-ll.log | sort | uniq -c   # the Node IDs in use
   ```
   Expected: a single dominant Home ID for the target network and a set of Node IDs that is its membership. The relative frame counts already hint at roles (a chatty mains node versus a rarely-reporting battery sensor). Adjust the field names to your decoder's exact output.

4. **Read framing and routing to infer topology.** Dissect the frame-control flags (frame type, routed flag, sequence number, ACK request) and, on routed frames, the repeater list, with the Wireshark Z-Wave dissector or a Scapy-radio session [scapyradio]:
   ```bash
   # Scapy-radio: sniff and dissect Z-Wave frames from a Python/Scapy session over the SDR
   # (see the repo for the exact GNU Radio flowgraph and sniff verb)
   python2 - <<'PY'
   from scapy.all import *
   # load the Z-Wave layer, sniff, and inspect pkt for frame control + routing fields
   PY
   ```
   Expected: per-frame frame-control flags and, for routed frames, the ordered repeater hops, which together reconstruct which nodes relay for which. The vendor Zniffer on a UZB stick gives the same dissection turnkey when the SDR demod is fiddly.

5. **(Optional, transmit) Judge link integrity.** The frame carries only a non-cryptographic checksum and the mesh trusts its own routing frames [itu_g9959][badenhop2017routing]. On your own test mesh, inside RF shielding or on a conducted path, you may assess whether crafted routed or topology-management frames are accepted (the routing-trust / Black Hole class). Keep this strictly to owned equipment with explicit permission; do not transmit into any network you do not control. Record whether the controller authenticates routing changes or accepts them on the clear-text header alone.

6. **Record the link-layer profile.** Write down the Home ID, the enumerated Node IDs and inferred roles, the controller's Node ID, the observed routed paths, the data rate, and whether any link-integrity test was performed and its result. This profile feeds the crypto classification (/RFSAM/controls/rfsam-zwave-cr-01) and the active control (/RFSAM/controls/rfsam-zwave-at-01).

## Field case

Illustrative walkthrough, substitute the values you capture; the narration describes the expected behaviour of this method, not a single measured engagement, and the bracketed `[FILL: ...]` fields must come from your own capture before any of it is cited as a finding.

A US-market Z-Wave network is surveyed with an RTL-SDR Blog V4 tuned to 908.420 MHz at 2.048 MS/s, I/Q piped into waving-z's `wave-in`. Over a few minutes of normal activity the decoder prints frames whose clear-text headers resolve, and the distinct Home ID seen on nearly every frame isolates the target network from any neighbour.

For a documented public example of exactly these header fields, the waving-z project ships a field-labelled G.9959 frame [wavingz]: a transmit example of the form `./wave-out -p 'd6 b2 62 08 01 41 03 0d 07 25 01 ff'` maps to Home ID `d6 b2 62 08` (32-bit), Source/Node ID `01`, FrameCtl `41 03`, LEN `0d`, Dest ID `07`, command class `0x25` (COMMAND_CLASS_SWITCH_BINARY) and command `01 ff` (ON). That is the same clear-text header layout `wave-in` prints on a received burst, so it illustrates the network fingerprint a live survey reads: Home ID `0xD6B26208`, a controller/hub at Node ID `01` addressing a device at Node ID `07`. Note that this holds whether or not the payload is S0/S2 encrypted, only the command class above the header would be protected.

The reproducible lesson is that the header alone is a map. Collecting the (Home ID, Node ID) pairs enumerates the mesh with no key, the frame counts separate a chatty mains repeater from a rarely-reporting battery sensor, and the timing of a door/window sensor's frames tracks the physical event (the contact opening) even on an S2 network. Where routed frames appear, their repeater list exposes the mesh's forwarding structure, which is also the surface the routing-trust / Black Hole class abuses [badenhop2017routing].

Concrete values for a worked write-up (fill from a real capture; do not present placeholders as measured results):

- Target Home ID (32-bit): [FILL: e.g. 0xD6B26208].
- Enumerated Node IDs and inferred roles: [FILL: e.g. 01 controller, 07 switch, 0A door sensor].
- Controller Node ID: [FILL].
- Observed routed paths / repeater hops: [FILL].
- Data rate frames decoded at: [FILL: 9.6 / 40 / 100 kbps].
- Link-integrity test performed and result (owned equipment only): [FILL].

## Remediation

The clear-text link-layer header is a property of the open G.9959 MAC, not a fixable defect: anyone on the right regional channel can read the Home ID, Node IDs, frame control and routing fields of every frame. The mitigations are therefore about not depending on those fields and about hardening the routing control plane, layered by who owns the design:

- **Developer (device/silicon/stack).** Treat the entire MAC header as fully observable: never make a security decision based on a clear-text Home ID or Node ID, and do not assume payload encryption hides who is talking or when. Authenticate the routing and topology-management control plane so a node cannot reshape routes or stage a Black Hole on the strength of unauthenticated frames and a non-cryptographic checksum [badenhop2017routing][itu_g9959]. Minimise what the command-class layer reveals by its mere timing (for example batching or padding sensitive event reports).
- **Integrator (product/system).** Assume the network membership and topology are enumerable from outside the premises and design accordingly: do not treat the mesh as a private namespace. Choose certified S2 controllers and modern (700/800-series) stacks, which raise the bar on the routing and inclusion weaknesses that the older research exercised [badenhop2017routing]. Verify empirically by running the capture and enumeration above against your own deployment and confirming what the header map and frame timing give away.
- **Operator (deployment).** Understand that "wireless and proprietary" is not confidentiality: a listener can map your Z-Wave network and infer occupancy from sensor timing with a ~$30 dongle, with no key, regardless of S0/S2. For high-value functions (locks, entry sensors) prefer S2-capable devices and controllers, watch for unexplained loss of routed commands (a possible routing-integrity symptom), and rely on the upper-layer crypto controls for payload confidentiality rather than on the obscurity of the link layer.
