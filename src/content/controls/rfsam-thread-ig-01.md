---
id: RFSAM-THREAD-IG-01
title: Inventory Thread/Matter device identity and commissioning posture
protocol: THREAD
layer: IG
criticality: low
applicability:
  - Thread
  - Matter-over-Thread
  - Matter-over-Wi-Fi
deferred: false
objective: >-
  Determine what an observer can learn about a Thread/Matter device without any
  RF capture, from its printed onboarding payload, from on-network DNS-SD, and
  from public records, and whether that inventory discloses an exploitable
  weakness: is the device Thread/Matter rather than Zigbee, over which transport,
  is its Vendor ID/Product ID a certified product on the Distributed Compliance
  Ledger or a Test-Vendor VID on shipping hardware, is the setup passcode a
  unique high-entropy value or a weak/default/printed one, and is a commissioning
  window left open.
intro: >-
  Before any RF work you settle what the device is and how exposed its onboarding
  is, and almost all of it is in plain sight: the Matter label and setup code, the
  Vendor ID/Product ID that the Distributed Compliance Ledger resolves to a known
  product, and the transport and commissioning state that DNS-SD advertises. The
  honest headline is that Thread's link crypto and Matter's operational crypto are
  both strong, so this inventory targets the real attack surface (commissioning,
  weak or exposed setup codes, an open onboarding window), not the cipher. It is a
  passive OSINT and inventory step, the frame-level link capture is the paired
  control /RFSAM/controls/rfsam-thread-ll-01.
prerequisites:
  hardware:
    - 'No RF capture radio is required for the OSINT inventory itself'
    - 'A host Bluetooth LE adapter only if you also run BLE discovery of commissionable Matter nodes (receive-only scan); on-network DNS-SD discovery needs no radio'
  software:
    - 'chip-tool from the connectedhomeip SDK (payload parsing and commissionable/operational discovery)'
    - 'A DNS-SD/mDNS browser (avahi-browse or dns-sd) for on-network service discovery'
    - 'A Distributed Compliance Ledger client or the public DCL web UI to resolve Vendor ID / Product ID and attestation roots'
  signal:
    freq: '2.405 to 2.480 GHz (IEEE 802.15.4 channels 11 to 26) for Thread; Matter-over-Wi-Fi rides 2.4/5 GHz; this control is OSINT and DNS-SD, not a raw RF capture'
    bandwidth: 'n/a (inventory is from the printed payload, DNS-SD, and public records, not a spectrum capture)'
    modulation: 'O-QPSK (DSSS) 802.15.4 under Thread; the inventory itself reads labels, IPv6/UDP DNS-SD, and public data, not a demodulated waveform'
  skill: beginner
attacks:
  - name: Printed onboarding payload and setup-code exposure
    refs:
      - matter-core-spec
      - matter-chip-tool-guide
    impact: >-
      Reading (or photographing) the printed Matter QR / manual code recovers the
      27-bit setup passcode that keys the first PASE session, so a weak, default,
      or exposed code collapses the commissioning gate that otherwise protects the
      device; the passcode, not the cipher, is the weak link.
    preconditions: >-
      Physical or photographic sight of the device label / onboarding payload, or
      an onboarding payload exposed in documentation, packaging images, or an asset
      system; no RF access needed.
    summary: >-
      The onboarding payload (QR 'MT:' Base-38 or the 11-digit manual code) carries
      the setup passcode, discriminator, and (in the QR / 21-digit manual code) the
      Vendor ID and Product ID, all readable off the label with no radio.
  - name: Uncertified or Test-Vendor device via the DCL
    refs:
      - dcl-whitepaper
    impact: >-
      Resolving the Vendor ID / Product ID against the Distributed Compliance
      Ledger exposes whether the device is a certified product with real
      attestation roots; a Test-Vendor VID (0xFFF1 to 0xFFF4) on a shipping
      product, or a VID/PID absent from the DCL, is a commissioning-trust red flag.
    preconditions: >-
      The Vendor ID / Product ID decoded from the onboarding payload or read from
      the device's Basic Information; the DCL query is public OSINT.
    summary: >-
      The CSA Distributed Compliance Ledger turns the VID/PID off a device into a
      known vendor, product, and certification record and flags Test-Vendor VIDs on
      production hardware.
  - name: Transport and open-commissioning-window disclosure via DNS-SD
    refs:
      - matter-core-spec
      - ot-mdns-discovery
    impact: >-
      An observer on the same LAN learns the device's transport and whether an
      onboarding window is open without any RF capture: a commissionable node
      advertising an open window is a timed opportunity to commission, and the
      presence of a Border Agent reveals Matter-over-Thread rather than Wi-Fi.
    preconditions: >-
      On-network (same-LAN) reach to the device or its Border Router; DNS-SD
      browsing only, no credentials and no radio.
    summary: >-
      DNS-SD advertises the posture: _matterc._udp means commissionable (an open
      window), _matter._tcp means already on a fabric, and a co-located
      _meshcop._udp Border Agent means Matter-over-Thread.
  - name: Stack and SoC CVE exposure via fingerprinting
    cve:
      - CVE-2024-3297
      - CVE-2024-3454
    refs:
      - cve-2024-3297
      - cve-2024-3454
    impact: >-
      Fingerprinting the SoC/SDK and the Matter/OpenThread version (from the FCC
      ID, a teardown, or Basic Information) lets you cross-reference known stack
      issues, for example the CASE Sigma1-replay DoS and intra-fabric footprinting,
      so the inventory already bounds the device's known exposure.
    preconditions: >-
      Identification of the chipset and stack version from public records or the
      device's self-declared identity; no exploitation at this step.
    summary: >-
      Known Thread/Matter stack CVEs (representative, check current advisories)
      attach to a device once its SoC/SDK and version are inventoried.
references:
  - key: matter-core-spec
    title: 'Matter Core Specification, Version 1.0'
    authors: Connectivity Standards Alliance
    venue: CSA (document 22-27349-001)
    year: 2022
    url: 'https://csa-iot.org/wp-content/uploads/2022/11/22-27349-001_Matter-1.0-Core-Specification.pdf'
    type: spec
  - key: matter-chip-tool-guide
    title: 'Working with the CHIP Tool (discovering commissionables, parsing the onboarding setup payload, determining discriminator and setup PIN)'
    authors: Project CHIP / connectedhomeip
    venue: 'project-chip/connectedhomeip (docs/development_controllers/chip-tool/chip_tool_guide.md)'
    year: 2024
    url: 'https://project-chip.github.io/connectedhomeip-doc/development_controllers/chip-tool/chip_tool_guide.html'
    type: blog
  - key: dcl-whitepaper
    title: Distributed Compliance Ledger and the IoT (white paper)
    authors: Connectivity Standards Alliance
    venue: CSA
    year: 2022
    url: 'https://csa-iot.org/wp-content/uploads/2022/09/DCL_Whitepaper.pdf'
    type: standard
  - key: ot-mdns-discovery
    title: 'OpenThread Border Router: mDNS-Based Service Discovery (_meshcop._udp Border Agent)'
    venue: OpenThread (Google / Thread Group)
    year: 2024
    url: 'https://openthread.io/guides/border-router/mdns-discovery'
    type: spec
  - key: ot-network-discovery
    title: 'OpenThread Thread Primer: Network Discovery and Formation'
    venue: OpenThread (Google / Thread Group)
    year: 2024
    url: 'https://openthread.io/guides/thread-primer/network-discovery'
    type: spec
  - key: cve-2024-3297
    title: 'CVE-2024-3297: Matter CASE Sigma1 replay denial of service (before Matter 1.1)'
    venue: NVD
    year: 2024
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2024-3297'
    type: cve
  - key: cve-2024-3454
    title: 'CVE-2024-3454: Matter (connectedhomeip) intra-fabric device footprinting'
    venue: NVD
    year: 2024
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2024-3454'
    type: cve
tools:
  - matter-dcl
  - chip-tool
bsam: []
resources: []
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

Thread is an IPv6 mesh over the IEEE 802.15.4 2.4 GHz O-QPSK PHY, the same radio layer
as Zigbee, so a spectrum view alone cannot tell the two apart; you distinguish them by
what rides on top (Thread carries 6LoWPAN-compressed IPv6 and MLE, Zigbee carries its own
NWK/APS layers) [ot-network-discovery]. That frame-level call belongs to the paired link
capture control (/RFSAM/controls/rfsam-thread-ll-01). At this layer the job is OSINT and
inventory with no RF: for a Matter product almost everything that matters is in plain
sight, and the honest headline from the Thread Wayfinder (/RFSAM/wayfinder/thread) is that
both the Thread link cipher and Matter's operational crypto are strong, so what you are
inventorying is the commissioning surface, not a way to break AES.

The first public artifact is the **onboarding payload** printed on the device: a QR code
(an `MT:` Base-38 string) and an 11-digit manual pairing code. The payload carries a
**27-bit setup passcode**, a **12-bit discriminator** (the manual code keeps only the
upper 4-bit short discriminator), the discovery/rendezvous capabilities, and, in the QR
code and the 21-digit manual code, the **16-bit Vendor ID and 16-bit Product ID**
[matter-core-spec]. The connectedhomeip `chip-tool` ships a parser for exactly this
payload (`payload parse-setup-payload`), and its guide documents reading the discriminator
and setup PIN alongside the Vendor ID and Product ID [matter-chip-tool-guide]. The passcode
is the weak link: it keys the first PASE (SPAKE2+) session, so a default, guessable, or
photographed setup code is what collapses the commissioning gate (the exploitation of that
code is assessed at /RFSAM/controls/rfsam-thread-cr-01, this control only inventories
whether the code is exposed or weak).

The second artifact is the **Distributed Compliance Ledger (DCL)**: the Vendor ID and
Product ID resolve, on the public CSA ledger, to a vendor, a product, a certification
record, and the Product Attestation Authority (PAA) roots a commissioner trusts
[dcl-whitepaper]. A Vendor ID/Product ID that the DCL does not know, or a **Test-Vendor
VID (0xFFF1 to 0xFFF4)** on a device that is shipping as a production product, is an
immediate commissioning-trust red flag [dcl-whitepaper].

The third artifact is **DNS-SD**. Without any radio, an observer on the same LAN reads the
transport and the commissioning state from the advertised service types:
`_matterc._udp` means the node is **commissionable** (an open onboarding window),
`_matter._tcp` means it is **operational** (already on a fabric) [matter-core-spec], and a
co-located `_meshcop._udp` service, which an OpenThread Border Router registers for the
Thread Border Agent, means the device is **Matter-over-Thread** rather than
Matter-over-Wi-Fi [ot-mdns-discovery]. Finally, identifying the **SoC/SDK** (nRF52840,
EFR32, ESP32-H2/C6, from an FCC ID or a teardown) and the Matter/OpenThread version lets
you cross-reference representative stack issues such as the CASE Sigma1-replay DoS
(CVE-2024-3297) and intra-fabric footprinting (CVE-2024-3454), which bound the device's
known exposure before any active work [cve-2024-3297][cve-2024-3454]. These CVEs are
representative, not exhaustive: check current CSA advisories for the shipped build.

## Procedure

> Authorised testing only. The inventory is passive OSINT (reading a label you have lawful
> access to, querying the public DCL, and browsing DNS-SD on a network you are permitted to
> assess). The only semi-active step, a BLE scan for commissionable nodes, is receive-only:
> run it against your own equipment and test devices, and browse DNS-SD only on a network
> you are authorised to be on. Do not attempt PASE, commissioning, or any join here; that is
> the Break-the-crypto and Attack controls (/RFSAM/controls/rfsam-thread-cr-01).

1. **Classify the technology and ecosystem from OSINT (no RF).** From the label, the Matter
   logo, the FCC ID (and its published internal photos), and the product documentation,
   decide whether the device is Thread/Matter or Zigbee, and whether Matter rides Thread or
   Wi-Fi. Record the SoC/SDK if the teardown or FCC filing names it. Frame-level
   confirmation (6LoWPAN + MLE means Thread, a Zigbee NWK/APS stack means Zigbee) is the
   link-capture control's job [ot-network-discovery].

2. **Decode the printed onboarding payload.** Parse the QR or manual code with chip-tool to
   recover the passcode, discriminator, and VID/PID:
   ```bash
   # Parse a scanned QR ('MT:...') or an 11-/21-digit manual pairing code:
   ./chip-tool payload parse-setup-payload MT:Y.K9042C00KA0648G00
   ```
   Expected: a readable breakdown with the discriminator, the setup PIN (passcode), and,
   from the QR / 21-digit code, the Vendor ID and Product ID [matter-chip-tool-guide]. Record
   whether the passcode looks like a unique per-device value or a shared/default one.

3. **Resolve the Vendor ID / Product ID against the DCL.** Look up the decoded VID/PID on the
   public CSA Distributed Compliance Ledger (the DCL web UI or a DCL client) for the vendor,
   product, certification record, and PAA roots [dcl-whitepaper].
   Expected: a VID/PID that resolves to a certified product with real attestation roots. A
   Test-Vendor VID (0xFFF1 to 0xFFF4) on a shipping product, or a VID/PID the DCL does not
   know, is a commissioning-trust finding, not a certified device [dcl-whitepaper].

4. **Read the transport and commissioning state from DNS-SD (on-network, no radio).** Browse
   the LAN for the Matter and Border Agent service types:
   ```bash
   avahi-browse -rt _matterc._udp   # commissionable Matter nodes (an open onboarding window)
   avahi-browse -rt _matter._tcp    # operational Matter nodes (already on a fabric)
   avahi-browse -rt _meshcop._udp   # Thread Border Agent (Matter-over-Thread)
   ```
   Expected: `_matterc._udp` present means a commissioning window is open [matter-core-spec];
   `_matter._tcp` means the node is on a fabric [matter-core-spec]; a `_meshcop._udp` Border
   Agent (registered by an OpenThread Border Router) means the transport is Thread, not Wi-Fi
   [ot-mdns-discovery]. Optionally confirm commissionable nodes over BLE with
   `./chip-tool discover commissionables` (a receive-only scan) [matter-chip-tool-guide].

5. **Cross-reference the stack against representative advisories.** With the SoC/SDK and the
   Matter/OpenThread version in hand, note whether the build predates the fixes for the CASE
   Sigma1-replay DoS (CVE-2024-3297, before Matter 1.1) and intra-fabric footprinting
   (CVE-2024-3454, Matter 1.2) [cve-2024-3297][cve-2024-3454]. Treat the list as
   representative and check current CSA advisories for the shipped build.

6. **Record the posture, do not commission.** Document: Thread vs Zigbee and the transport;
   whether the setup passcode is unique/high-entropy or default/printed/weak; whether the
   DCL confirms certification (and whether the VID is a Test-Vendor VID on a shipping
   product); whether a commissioning window is advertised as open; and the stack version
   against known CVEs. Any attempt to use the passcode or join is out of scope here.

## Field case

Illustrative; the decoded values below are the connectedhomeip SDK's own documented example
onboarding payload (public reference data), not a measured engagement against a third-party
device. Any value still marked `[FILL: ...]` is a capture-specific placeholder and must not
be treated as an observed finding.

Parsing the SDK's reference example payload, QR `MT:Y.K9042C00KA0648G00` (equivalently the
manual pairing code `749701123365521327694`), with `./chip-tool payload parse-setup-payload`
decodes to a setup passcode of `20202021`, discriminator `3840 (0xF00)`, Vendor Id
`65521 (0xFFF1)` and Product Id `32768 (0x8000)` [matter-chip-tool-guide]. That result is
itself the two findings this control looks for: `20202021` is the SDK's shared example/test
passcode baked into the reference apps (exactly the kind of common, non-unique credential a
production device must never ship), and `0xFFF1` is a **Test-Vendor VID** (in the
0xFFF1 to 0xFFF4 range), which the DCL identifies as a test vendor rather than a certified
product [dcl-whitepaper]. On real hardware either of those on a shipping product would be a
genuine commissioning-trust exposure; here they are expected because the payload is the
SDK's test vector.

On your own authorised inventory, substitute what you observe:

- Technology and transport (from label / FCC ID / docs, confirmed by DNS-SD): `[FILL: Thread/Matter vs Zigbee; Matter-over-Thread vs Wi-Fi]`
- Decoded onboarding payload (passcode entropy, discriminator, VID/PID): `[FILL: from parse-setup-payload]`
- DCL resolution of the VID/PID (vendor, product, certification record, PAA, or Test-Vendor/absent): `[FILL: DCL lookup result]`
- DNS-SD state (`_matterc._udp` open window vs `_matter._tcp` operational; `_meshcop._udp` Border Agent present): `[FILL: observed service types]`
- SoC/SDK and Matter/OpenThread version, with any matching advisories: `[FILL: stack and CVE cross-reference]`

The audit question that sets criticality is whether the inventory alone already hands an
observer a weak or exposed setup code, an uncertified or Test-Vendor device, or a
left-open commissioning window. Nothing here breaks a cipher or joins the mesh; the finding
is strictly the identity, transport, trust, and commissioning-posture exposure that a device
discloses before any RF work.

## Remediation

**Developer (device / stack).** Provision a unique, high-entropy setup passcode per device,
never a shared default and never one of the spec-prohibited codes, and store only the
SPAKE2+ verifier, not the passcode [matter-core-spec]. Ship a real production Vendor
ID/Product ID and register the device on the DCL with valid attestation roots; never ship a
Test-Vendor VID (0xFFF1 to 0xFFF4) on a production product [dcl-whitepaper]. Do not encode
secrets in human-readable identifiers (Network Name, PAN/XPAN ID), and keep the Matter and
OpenThread stacks current past the versions named in CVE-2024-3297 and CVE-2024-3454
[cve-2024-3297][cve-2024-3454].

**Integrator (product / commissioning workflow).** Treat the printed onboarding payload as a
secret: do not photograph setup codes into asset systems, logs, or packaging images, and do
not publish them in documentation. Keep the commissioning window closed except during an
intended onboarding so the device does not advertise `_matterc._udp` (an open window)
indefinitely [matter-core-spec]. Verify the device's DCL certification and attestation roots
before fielding it, and flag any Test-Vendor VID or DCL-absent VID/PID [dcl-whitepaper].

**Operator (deployment).** Assume that anyone with physical or on-network access can
inventory the device: read its printed setup code, resolve its VID/PID on the public DCL, and
see its transport and commissioning state over DNS-SD. Physically protect labels that carry
the setup code, close the BLE/Thread commissioning window after setup, and periodically
re-run this passive inventory to detect an unexpectedly open window, an uncertified or
Test-Vendor device, or a stale stack, profiling the deployed build against current CSA
advisories rather than any fixed CVE list [ot-mdns-discovery][dcl-whitepaper].
