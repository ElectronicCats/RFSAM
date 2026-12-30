---
id: RFSAM-GNSS-IG-01
title: Inventory the GNSS receiver and its position/time dependency
protocol: GNSS
layer: IG
criticality: low
applicability:
  - GNSS
  - GPS
  - Galileo
  - GLONASS
  - BeiDou
deferred: false
objective: >-
  Produce a complete trust-surface inventory for the target's GNSS use, entirely
  from passive observation and OSINT with no transmission and no capture: which
  constellations and bands the receiver tracks, its chipset/module identity,
  whether it consumes any authenticated signal (Galileo OSNMA), which anti-spoof
  or anti-jam mitigations it implements, what downstream functions trust its
  position and time, and how it behaves when the fix is lost.
intro: >-
  GNSS security is decided entirely by what the receiver trusts, not by any
  secret it holds: civilian signals are unauthenticated, so the whole attack
  surface is the receiver's trust in whatever signal it hears. This control maps
  that surface before any RF work, enumerating the constellations, chipset,
  authentication posture, downstream dependency and loss-of-fix behaviour that a
  later survey (RFSAM-GNSS-SP-01), authentication check (RFSAM-GNSS-CR-01) or
  resilience test (RFSAM-GNSS-AT-01) acts on.
prerequisites:
  hardware:
    - 'A standard GNSS receiver module for the receiver-eye view (a u-blox NEO-class USB/serial module), used passively to read what the receiver reports'
    - 'An active GPS/GNSS antenna with a bias-tee to power it, for a usable live read (optional; much of this control is datasheet/OSINT work)'
  software:
    - 'gpsd (gpsmon/cgps, and the ubxtool helper) to read the receiver NMEA/UBX stream on Linux/BSD'
    - 'u-center to inspect the raw NMEA/UBX, satellite view and configuration of a u-blox module on Windows'
  signal:
    freq: 'L1 1575.42 MHz (GPS L1 C/A, Galileo E1 OS overlap). Neighbours: GLONASS L1 ~1602 MHz, BeiDou B1 1561.098 MHz; wider band L2 1227.60 MHz, L5 1176.45 MHz'
    bandwidth: 'No capture at this layer; the inventory only records which bands the receiver tracks'
    modulation: 'BPSK on the carrier; 1023-chip C/A code at 1.023 Mcps repeating every 1 ms; received power about -128.5 dBm, below the noise floor (recorded as context, not measured here)'
  skill: intermediate
attacks:
  - name: Dependency profiling for a tailored spoof or jam
    refs:
      - kriezis2025cots
      - psiaki2016survey
    impact: >-
      Knowing the exact constellation/band set and the absence of anti-spoof or
      anti-jam mitigations lets an attacker synthesise the minimal signal that
      will capture the receiver (a GPS-L1-only spoof against a GPS-L1-only
      receiver) and predict that no OSNMA or RAIM check will reject it, turning a
      generic threat into a targeted one.
    preconditions: >-
      The target's constellations, bands, chipset and mitigation posture are
      discoverable passively: from its NMEA/UBX output, FCC ID, teardown or
      datasheet, none of which requires touching the air.
    summary: >-
      The reconnaissance that makes a later spoof or jam efficient: inventorying
      what the receiver trusts and which checks it lacks.
  - name: Identifying a GNSS single point of failure
    refs:
      - easa2025gnss
      - spsps2020
    impact: >-
      Discovering that a system derives safety- or timing-critical decisions
      (navigation, geofencing, timestamping, a PPS timing reference) from an
      unauthenticated civilian fix with no independent fallback marks it as a
      high-value jam/spoof target whose compromise disrupts everything
      downstream that trusts the position or time.
    preconditions: >-
      The downstream reliance on GNSS position/time is observable, from the
      device function, timing/PPS wiring, or published documentation.
    summary: >-
      The inventory finding that matters most: an undocumented, unmitigated GNSS
      dependency in a critical path.
references:
  - key: spsps2020
    title: 'Global Positioning System Standard Positioning Service (SPS) Performance Standard, 5th Edition'
    authors: U.S. Department of Defense
    venue: gps.gov
    year: 2020
    url: 'https://www.gps.gov/sites/default/files/2025-07/2020-SPS-performance-standard.pdf'
    type: standard
  - key: osnma-sis-icd
    title: Galileo Open Service Navigation Message Authentication (OSNMA) Signal-in-Space Interface Control Document (SIS ICD), Issue 1.1
    authors: European Union Agency for the Space Programme (EUSPA) / European GNSS Service Centre
    venue: European GNSS Service Centre
    year: 2023
    url: 'https://www.gsc-europa.eu/sites/default/files/sites/all/files/Galileo_OSNMA_SIS_ICD_v1.1.pdf'
    type: standard
  - key: nmea-revealed
    title: 'NMEA Revealed (NMEA 0183 sentence reference: GGA, RMC, GSA, GSV and talker IDs)'
    authors: Eric S. Raymond (gpsd project)
    venue: gpsd.io
    year: 2023
    url: 'https://gpsd.io/NMEA.html'
    type: spec
  - key: qiao2023survey
    title: A survey of GNSS interference monitoring technologies
    authors: 'J. Qiao, Z. Lu, B. Lin, J. Song, Z. Xiao, Z. Wang, B. Li'
    venue: 'Frontiers in Physics, vol. 11'
    year: 2023
    url: 'https://www.frontiersin.org/journals/physics/articles/10.3389/fphy.2023.1133316/full'
    type: paper
  - key: kriezis2025cots
    title: GNSS Jamming and Spoofing Monitoring Using Low-Cost COTS Receivers
    authors: 'A. Kriezis, Y.-H. Chen, D. Akos, S. Lo, T. Walter'
    venue: 'arXiv:2509.13600'
    year: 2025
    url: 'https://arxiv.org/abs/2509.13600'
    type: paper
  - key: psiaki2016survey
    title: GNSS Spoofing and Detection
    authors: 'M. L. Psiaki, T. E. Humphreys'
    venue: 'Proceedings of the IEEE, vol. 104, no. 6'
    year: 2016
    url: 'https://doi.org/10.1109/JPROC.2016.2526658'
    type: paper
  - key: easa2025gnss
    title: EASA and IATA outline comprehensive plan to mitigate GNSS interference risks
    authors: EASA / IATA
    venue: EASA newsroom
    year: 2025
    url: 'https://www.easa.europa.eu/en/newsroom-and-events/press-releases/easa-and-iata-outline-comprehensive-plan-mitigate-gnss'
    type: blog
tools:
  - gpsd
  - ublox-neo-gps
  - u-center
bsam: []
resources: []
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

A GNSS receiver derives position, velocity and time entirely from a one-way broadcast it cannot authenticate. Civilian signals (GPS L1 C/A, GLONASS, BeiDou B1, Galileo E1 OS) are unencrypted and unauthenticated by design: the spreading codes and message format are published, so any receiver decodes them and, equally, anyone can imitate them [spsps2020]. There is no key to recover and no credential to forge, so the entire security posture of a GNSS-dependent system is fixed by two things the attacker cannot change from the air but the assessor can inventory from the ground: what the receiver tracks, and what it does with the result. That is the whole point of this layer: before any capture or transmission, establish the trust surface.

The inventory has six parts. First, the **constellations and bands**: a GPS-L1-only module, a multi-constellation L1 module, and a multi-band L1/L2/L5 module present very different surfaces, and the set the target tracks is exactly the set an attacker must imitate to move it. The receiver advertises this in its own output: NMEA 0183 reports satellites in view per constellation through GSV sentences, whose talker ID (GP for GPS, GL for GLONASS, GA for Galileo, GB for BeiDou) names the constellation, while GGA and RMC carry the solved fix [nmea-revealed]. Second, the **chipset/module identity** (from the FCC ID, a teardown, the datasheet, or the firmware version the module reports), which cross-references to known weaknesses and to the mitigations the silicon can support. Third, the **authentication posture**: legacy GPS C/A has none, but Galileo OSNMA adds optional cryptographic authentication of the Open Service navigation message, and whether the specific receiver consumes and enforces it changes the trust model entirely (assessed in depth at RFSAM-GNSS-CR-01) [osnma-sis-icd]. Fourth, the **anti-spoof and anti-jam mitigations present**: RAIM and consistency checks, power and distortion monitoring, clock- and position-jump limits, and multi-antenna angle-of-arrival are the non-cryptographic defences a receiver may or may not implement [psiaki2016survey]. Many modules also surface an interference or jamming indicator and an AGC level that the inventory should note as available signals [qiao2023survey]. Fifth, the **downstream dependency**: what the target does with the position and time (navigation, geofencing, timestamping, a PPS reference for a network or power grid) is what a jam or spoof actually disrupts. Sixth, the **behaviour on loss of fix**: a receiver that silently accepts the first plausible fix it reacquires is far more exploitable than one that alarms and holds over.

None of this requires touching the air, and that is the value: the receiver's own reported fields distinguish a healthy, mitigated, authenticated dependency from an unmonitored single point of failure. Low-cost COTS receivers already expose enough (satellite count, per-satellite C/N0, fix status, and in many cases a jamming indicator) to tell much of this story from passive observation alone [kriezis2025cots]. The operational stakes are current: aviation authorities report GNSS jamming and spoofing incidents rising sharply, and the systems most affected are exactly those with an unmitigated GNSS dependency in a safety-critical path [easa2025gnss].

## Procedure

All steps are passive and OSINT only. Nothing is transmitted at this layer, so no transmit authorisation is required; the live reads below are of a receiver you own or have permission to test, and if you connect an antenna outdoors normal site-access rules apply. No RF capture is produced here.

1. Identify the receiver from the module itself and from OSINT. Where you have physical or serial access, read the module and firmware version directly; ubxtool ships with gpsd and queries a u-blox module over its serial/USB port:
   ```bash
   ubxtool -p MON-VER /dev/ttyACM0
   ```
   Expected: a UBX-MON-VER reply naming the software/hardware version and the protocol/extension strings (which identify the module generation). In parallel, look up the host device's FCC ID in the FCC OET Equipment Authorization database, and cross-reference teardown photos and the module datasheet, to confirm the chipset family and the bands it supports. Record the chipset, firmware and the bands the datasheet claims.

2. Enumerate the constellations and bands actually tracked. Read the live output and count the GSV talker IDs:
   ```bash
   gpsd -n /dev/ttyACM0
   cgps -s          # or: gpsmon /dev/ttyACM0
   ```
   Expected: GSV sentences whose talker IDs reveal the constellations in use (GP GPS, GL GLONASS, GA Galileo, GB BeiDou), and GGA/RMC a solved fix [nmea-revealed]. Record whether the target is GPS-L1-only, multi-constellation L1, or multi-band L1/L2/L5: this is the set a later survey or resilience test must cover.

3. Read the quality and health fields the receiver exposes. From the same stream, note per-satellite C/N0 (typically 35 to 50 dB-Hz on a healthy band), satellites-used, fix quality, and any jamming or interference indicator and AGC level the module reports [kriezis2025cots][qiao2023survey]. On a u-blox module, u-center shows these plus the raw UBX in a GUI. Record which health fields exist, because a dependency you cannot monitor is itself a finding.

4. Determine the authentication posture. From the datasheet, the chipset generation, and the European GNSS Service Centre list of receivers implementing OSNMA, establish whether the target can consume Galileo OSNMA (authenticated E1 OS) at all, and whether it exposes an authentication status in its output [osnma-sis-icd]. Do not credit a receiver with authentication resilience here; this step only records support. Whether it validates and enforces OSNMA is tested at RFSAM-GNSS-CR-01.

5. Inventory the anti-spoof and anti-jam mitigations the receiver claims. From the datasheet and configuration (RAIM/integrity, spoofing-detection or interference-monitoring flags, multi-band or multi-antenna support), record which of the non-cryptographic consistency checks are present versus absent [psiaki2016survey]. A legacy single-band C/A module with none of these is the weakest posture; note it as such.

6. Map the downstream dependency and loss-of-fix behaviour. Document what the system does with the position and time (navigation, geofencing, timestamping, a timing/PPS reference) and whether GNSS is a single input or cross-checked against inertial, odometry or a holdover clock. Then, on your own test receiver, observe passively how it behaves when the fix is lost (obstruct the antenna or disconnect it): does it alarm, coast on the last fix, or silently go stale and accept the first reacquired fix. Record the behaviour; the silent-accept case is what a spoofer exploits [kriezis2025cots].

7. Record the trust-surface inventory. Capture constellations/bands, chipset/firmware, authentication support, mitigations present/absent, downstream dependency, and loss-of-fix behaviour as one baseline. This is the input to RFSAM-GNSS-SP-01 (which bands to survey), RFSAM-GNSS-CR-01 (whether authentication is enforced) and RFSAM-GNSS-AT-01 (what signal to synthesise and what the receiver should reject).

## Field case

A representative, reproducible inventory of one GNSS dependency; substitute the values you observe. No first-party measurements were taken for this control, and every `[FILL: ...]` marker is an unmeasured placeholder for the operator to complete from an actual passive read, not an asserted finding.

Target: a u-blox NEO-class module on `/dev/ttyACM0` with an active L1 patch antenna, read passively.

- **Identity.** `ubxtool -p MON-VER /dev/ttyACM0` reports module/firmware [FILL: exact MON-VER strings], and the host device FCC ID [FILL: FCC ID] resolves in the FCC OET database to [FILL: grantee / chipset]. Datasheet bands claimed: [FILL: L1 only / L1+L2 / L1+L2+L5].
- **Constellations.** `cgps -s` shows GSV talker IDs [FILL: which of GP/GL/GA/GB are present], so the receiver tracks [FILL: GPS-L1-only / multi-constellation L1 / multi-band] [nmea-revealed].
- **Health fields.** Per-satellite C/N0 [FILL: measured dB-Hz range], satellites-used [FILL: N], and a jamming/interference indicator [FILL: present and value / not exposed].
- **Authentication.** OSNMA support per datasheet and the GSC receiver list: [FILL: supported / not supported]; authentication field in output [FILL: present / absent] [osnma-sis-icd].
- **Mitigations.** RAIM/integrity [FILL: present/absent], spoofing/interference flags [FILL: present/absent], multi-band or multi-antenna [FILL: yes/no] [psiaki2016survey].
- **Downstream and loss-of-fix.** The fix feeds [FILL: navigation / geofence / timestamp / PPS], cross-checked against [FILL: none / inertial / holdover clock]. On antenna loss the receiver [FILL: alarms / coasts / goes stale and silently reacquires] [kriezis2025cots].

The inventory alone is the finding: a multi-band, OSNMA-capable receiver with RAIM and a holdover clock is a hard target, while a GPS-L1-only module with no mitigations feeding an unmonitored timing reference is a single point of failure, and the stakes of that distinction are not hypothetical given the sharp rise in reported GNSS interference [easa2025gnss]. The bracketed figures are method scaffolding for a real passive read on your own hardware.

## Remediation

Inventory is a defender's tool too: you cannot protect a GNSS dependency you have not written down. Remediation is layered.

- **Developer (receiver / firmware).** Expose the inventory fields so a dependency is assessable and monitorable: constellations and bands in use, per-satellite C/N0, satellites-used, an interference/jamming indicator and AGC level, and any authentication status, all in the receiver output rather than hidden in the chip [qiao2023survey][kriezis2025cots]. Document the implemented anti-spoof and anti-jam mitigations honestly in the datasheet, and where the silicon supports Galileo OSNMA, surface a per-signal authentication state [osnma-sis-icd].
- **Integrator (device / system).** Keep an explicit inventory of every GNSS dependency in the system, recording for each receiver its constellations/bands, chipset, authentication support, mitigations and whether it is a single input or cross-checked against an independent source. Treat an undocumented GNSS single point of failure in a safety- or timing-critical path as a finding to remediate, not a default to accept, and prefer multi-constellation, multi-band and authenticated receivers where the application warrants it [psiaki2016survey].
- **Operator.** Maintain an asset inventory of GNSS-dependent systems and know which derive safety- or timing-critical decisions from the fix. Use this inventory to scope the interference survey (RFSAM-GNSS-SP-01), the authentication-enforcement check (RFSAM-GNSS-CR-01) and the spoofing/jamming resilience test (RFSAM-GNSS-AT-01) against the bands and posture each receiver actually has, and re-run the inventory when hardware or firmware changes [easa2025gnss].
