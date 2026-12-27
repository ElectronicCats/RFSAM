---
id: RFSAM-SATCOM-IG-01
title: Inventory L-band satellite downlink services
protocol: SATCOM
layer: IG
criticality: low
applicability:
  - SATCOM
  - Iridium
  - Inmarsat
  - Classic Aero
  - STD-C
  - ACARS over satellite
deferred: false
objective: >-
  Inventory which civilian L-band satellite downlink services are present and
  receivable at the site (Iridium LEO bursts across 1616 to 1626.5 MHz; Inmarsat
  geostationary Classic Aero and STD-C carriers roughly 1518 to 1559 MHz),
  classify each observed signal by system and service, and record the receive
  setup, entirely receive-only from OSINT and a passive L-band survey, so the
  downstream confidentiality threat model and the applicable decoders are scoped
  before any decode work.
intro: >-
  Civilian satcom lives in a narrow slice of L-band, but what is in that slice
  forks the whole assessment: Iridium (low-earth-orbit, bursty) and Inmarsat
  (geostationary, steady carriers) need opposite capture chains and carry
  different, frequently unencrypted, traffic. This Information-gathering control
  establishes which systems and services are present and how they are received,
  receive-only, before anything is decoded. It is receive-only throughout:
  transmitting toward a satellite, jamming and uplink work are out of scope, and
  receiving, decoding and retaining other parties' traffic can be unlawful in
  your jurisdiction regardless of how readable it is.
prerequisites:
  hardware:
    - >-
      No capture hardware is required for the desk-research (OSINT) part. For the
      passive on-air survey, a wideband RX SDR covering civilian L-band (RTL-SDR
      Blog V4, which tunes to about 1.766 GHz and so covers the whole satcom
      range, for a 2.4 MHz slice; or a HackRF One / USRP for up to roughly 20 MHz
      to see the full 1616 to 1626.5 MHz Iridium band at once), and an active
      (powered) L-band patch antenna with a clear sky view. These are weak
      signals: a bias-tee must power the antenna LNA or the survey shows nothing.
  software:
    - >-
      gqrx or SDR++ for a live waterfall to tell the two systems apart and
      confirm you are not on the neighbouring GNSS band. For service
      confirmation: gr-iridium plus iridium-toolkit (Iridium burst detection and
      frame parsing), JAERO (Inmarsat Classic Aero and STD-C), and SatDump (an
      alternative STD-C pipeline). acarsdec is noted for the terrestrial VHF
      ACARS format only, not the L-band link.
  signal:
    freq: >-
      Civilian L-band downlink, roughly 1.5 to 1.6 GHz. Iridium: 1616 to 1626.5
      MHz. Inmarsat user downlinks: roughly 1518 to 1559 MHz, with Classic Aero
      and STD-C carriers typically in the 1530s to 1540s MHz. GNSS (GPS L1 at
      1575.42 MHz) sits immediately above and is a separate wayfinder.
    bandwidth: >-
      Iridium occupies a 10.5 MHz band as brief bursts (needs wideband capture);
      Inmarsat STD-C and Classic Aero are narrow continuous carriers at modest
      symbol rates.
    modulation: >-
      Iridium: short DQPSK bursts on a TDMA/FDMA grid. Inmarsat Classic Aero and
      STD-C: continuous BPSK/QPSK carriers.
  skill: intermediate
attacks:
  - name: Passive interception of unencrypted Inmarsat Classic Aero / STD-C
    refs:
      - pavur2020
      - jaero
    impact: >-
      A passive listener can read aircraft ACARS exchanged over satellite beyond
      VHF range (flight IDs, positions, free-text and operational messages via
      Classic Aero) and maritime EGC SafetyNET / FleetNET and vessel safety
      messaging (STD-C), because these civilian links are frequently carried in
      clear.
    preconditions: >-
      The Inmarsat carriers are present and receivable at the site and the
      service is unencrypted; a geostationary-pointed active L-band antenna and a
      carrier demodulator (JAERO or SatDump).
    summary: >-
      Identifying that an Inmarsat Aero or STD-C carrier is present and in clear
      scopes a confidentiality exposure: the plaintext is the asset, and the
      sending system assumes nobody is listening.
  - name: Iridium pager / short-burst-data plaintext recovery
    refs:
      - iridiumpager2014
      - iridium-toolkit
    impact: >-
      Parts of the Iridium link, notably the pager (ring-alert) channel and some
      short-burst-data traffic, have been shown reconstructable from captured
      bursts, so message content and device telemetry can be exposed to a passive
      receiver.
    preconditions: >-
      Wideband capture of Iridium bursts across 1616 to 1626.5 MHz with an
      upward-facing active L-band patch, then gr-iridium burst detection feeding
      iridium-toolkit; exposure is bounded by what is actually carried in clear.
    summary: >-
      Confirming Iridium burst activity and which service (voice vs paging vs SBD)
      is present scopes the representative public finding that parts of the
      Iridium link are unencrypted. It is not an encryption break.
  - name: Satphone voice cipher weakness (GMR-1 / GMR-2)
    refs:
      - driessen2012
    impact: >-
      Where GMR satphone voice (Thuraya / GMR-1 family) is present in the same
      L-band region, academic analysis showed the GMR-1 cipher is a weakened
      variant of GSM A5/2 open to a ciphertext-only attack and the GMR-2 cipher
      is open to a known-plaintext key-recovery attack, so the confidentiality of
      that voice traffic cannot be assumed.
    preconditions: >-
      GMR satphone carriers present (adjacent to, and in the same L-band family
      as, the services this control inventories); the cipher attacks are
      research-grade, not a push-button step.
    summary: >-
      Noting whether GMR satphone carriers are in the surveyed band scopes a known
      cryptographic weakness in satphone voice; the open toolchain here is
      strongest for Iridium and Inmarsat, so GMR is recorded as present, not
      decoded.
references:
  - key: pavur2020
    title: 'A Tale of Sea and Sky: On the Security of Maritime VSAT Communications'
    authors: 'J. Pavur, D. Moser, M. Strohmeier, V. Lenders, I. Martinovic'
    venue: 41st IEEE Symposium on Security and Privacy (S&P)
    year: 2020
    url: 'https://ora.ox.ac.uk/objects/uuid:92566006-9d2d-4696-b678-7125c802e36c'
    type: paper
  - key: driessen2012
    title: 'Don''t Trust Satellite Phones: A Security Analysis of Two Satphone Standards'
    authors: 'B. Driessen, R. Hund, C. Willems, C. Paar, T. Holz'
    venue: 33rd IEEE Symposium on Security and Privacy (S&P)
    year: 2012
    url: 'https://www.ieee-security.org/TC/SP2012/papers/4681a128.pdf'
    type: paper
  - key: iridiumpager2014
    title: Iridium Pager Hacking
    authors: 'Sec, schneider'
    venue: 31st Chaos Communication Congress (31C3)
    year: 2014
    url: 'https://media.ccc.de/v/31c3_-_6236_-_en_-_saal_1_-_201412281645_-_iridium_pager_hacking_-_sec_-_schneider'
    type: talk
  - key: gr-iridium
    title: 'gr-iridium: Iridium burst detector and demodulator'
    authors: muccc (Munich CCC)
    venue: GitHub
    year: 2026
    url: 'https://github.com/muccc/gr-iridium'
    type: tool
  - key: iridium-toolkit
    title: 'iridium-toolkit: tools to parse Iridium frames'
    authors: muccc (Munich CCC)
    venue: GitHub
    year: 2026
    url: 'https://github.com/muccc/iridium-toolkit'
    type: tool
  - key: jaero
    title: 'JAERO: demodulate and decode Inmarsat Aero and STD-C signals'
    authors: Jonti (jontio)
    venue: GitHub
    year: 2024
    url: 'https://github.com/jontio/JAERO'
    type: tool
  - key: satdump
    title: 'SatDump: a generic satellite data processing suite (STD-C pipeline)'
    authors: SatDump project
    venue: GitHub
    year: 2026
    url: 'https://github.com/SatDump/SatDump'
    type: tool
  - key: acarsdec
    title: 'acarsdec: ACARS SDR decoder (terrestrial VHF)'
    authors: T. Leconte (TLeconte)
    venue: GitHub
    year: 2025
    url: 'https://github.com/TLeconte/acarsdec'
    type: tool
tools:
  - rtl-sdr-v4
  - hackrf-one
  - gqrx
  - sdr-plus-plus
  - gr-iridium
  - iridium-toolkit
  - jaero
  - satdump
  - acarsdec
bsam: []
resources:
  - RFSAM-RES-01
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

Civilian satcom occupies a narrow slice of L-band, roughly 1.5 to 1.6 GHz, but the slice holds two very different families whose capture chains fork completely, so the first task is to find out which is present, not to decode anything. Iridium is a low-earth-orbit constellation using short DQPSK bursts on a TDMA/FDMA grid across 1616 to 1626.5 MHz: fast-moving spot beams make it look like brief flashes scattered across the band rather than a steady carrier, so it needs a wideband capture and a burst detector [gr-iridium]. Inmarsat is geostationary and uses continuous BPSK/QPSK carriers at modest symbol rates, roughly 1518 to 1559 MHz (Classic Aero and STD-C typically in the 1530s to 1540s MHz), so it appears as persistent narrow lines you can tune and leave on a fixed antenna [jaero]. GNSS (GPS L1 at 1575.42 MHz) sits immediately above in 1559 to 1610 MHz and is a separate wayfinder, so part of the inventory is confirming a candidate signal is a satcom carrier and not a GNSS signal.

The service matters as much as the system, because it sets the decoder and the exposure. Iridium carries voice, paging (ring-alert) and short-burst-data (SBD). Inmarsat carries Classic Aero (aviation ACARS over satellite, used beyond VHF ACARS range), STD-C (maritime EGC SafetyNET and FleetNET fleet messaging, and SSAS) and other AERO services [jaero]. acarsdec is catalogued alongside as the reference decoder for the ACARS message format, but it decodes the terrestrial VHF ACARS link around 131 MHz, not the L-band satellite downlink, so it is useful only for correlating VHF and satellite ACARS, not for the satcom carrier itself [acarsdec].

The reason this inventory is worth doing, and the reason it stays receive-only, is confidentiality. Much civilian satcom is unencrypted or weakly protected, so the research value is situational awareness of what these links leak, not bulk interception. Public work frames the exposure as representative: Pavur et al. demonstrated that broad classes of satellite links can be intercepted in clear with modest equipment [pavur2020]; the Iridium pager demonstrations showed parts of the Iridium link carried without encryption [iridiumpager2014][iridium-toolkit]; and the GMR satphone cipher analysis showed that satphone voice cryptography, where present, is weak (GMR-1 is a weakened A5/2 variant open to a ciphertext-only attack, GMR-2 is open to a known-plaintext key-recovery attack) [driessen2012]. The point of this control is to record which of these exposures is even in range before any decode step is attempted.

> [!FLAG] Exact Inmarsat carrier frequencies (the 1530s to 1540s MHz Classic Aero and STD-C lines) vary by satellite, region and spot beam: the band limits are from the SATCOM wayfinder, but the specific carrier an operator will tune should be confirmed on the live waterfall at the site, not taken as a fixed number.

> [!FLAG] pavur2020 analyses maritime VSAT (Ku-band) rather than L-band specifically; it is cited here only as the representative public finding that civilian satellite links are frequently carried in clear, not as an L-band measurement. The L-band specific clear-text evidence here is the Iridium pager work [iridiumpager2014] and the Inmarsat Aero/STD-C decoders that recover plaintext [jaero].

## Procedure

> Receive-only throughout. This control observes downlinks only: it never transmits toward a satellite, and uplink, jamming and spoofing are out of scope. Work on your own equipment and antennas, receive only what you are legally permitted to, and do not decode, divulge or retain other parties' content: some message types (distress / SafetyNET, SSAS) are especially sensitive and intercepting or divulging traffic can be unlawful in your jurisdiction regardless of how readable it is. Steps 1 and 2 are pure OSINT and passive survey; the identification in steps 3 to 5 stops at classifying the signal, not reading other parties' messages.

1. OSINT first: establish what should be overhead before touching the air. For Inmarsat (geostationary), determine from the operator's published coverage which satellite serves the site and its nominal azimuth and elevation, so the active L-band patch can be pointed once and left. For Iridium (LEO), confirm it is a whole-sky constellation, so an upward-facing active patch with a clear sky view is what catches bursts. Record the legal posture for the site: what you are permitted to receive, decode and retain.

   Expected: a short written inventory target, which satellite(s) and azimuth/elevation for Inmarsat, whole-sky for Iridium, and the legal constraints, before any capture.

2. Survey the L-band downlink with a wideband SDR and an active L-band patch, bias-tee enabled to power the antenna LNA (RFSAM-RES-01). Open a live waterfall and look across the two regions:

   ```bash
   # RTL-SDR Blog V4 (2.4 MHz slice): enable the bias-tee to power the active patch, then survey
   rtl_biast -b 1
   gqrx            # tune 1626 MHz for Iridium bursts, then 1537 MHz for Inmarsat carriers
   ```

   Expected: in 1616 to 1626.5 MHz, Iridium shows as brief bursts flickering across the band as spot beams sweep past; in the 1530s to 1540s MHz, Inmarsat STD-C and Classic Aero show as steady narrow carriers that sit still. An empty, flat waterfall usually means the antenna is not powered (bias-tee off) or has no sky view. Confirm any candidate is below the GNSS band (do not mistake 1575.42 MHz GPS L1 for a satcom carrier). SDR++ is an equivalent alternative GUI.

3. Classify the Iridium side, if bursts are present. Capture wideband I/Q and run the burst detector, then parse frames only far enough to confirm the service (ring-alert / paging vs voice vs SBD), not to read content:

   ```bash
   # gr-iridium detects and demodulates bursts from wideband L-band I/Q into raw frames
   iridium-extractor -D 4 hackrf.conf > output.bits
   # iridium-toolkit classifies frame types (e.g. ring-alert) to identify the service present
   iridium-parser.py -p output.bits | head
   ```

   Expected: a stream of raw frames from gr-iridium and, from iridium-toolkit, a breakdown of frame types that identifies which Iridium service is active at the site. This confirms presence and service; it is not an encryption break and shows only what is in the clear [iridium-toolkit].

4. Classify the Inmarsat side, if steady carriers are present. Point the antenna at the Inmarsat satellite and tune the specific carrier, then let a carrier demodulator identify the service (Classic Aero ACARS vs STD-C EGC):

   ```bash
   # JAERO: tune the Inmarsat carrier (SDR or soundcard feed) and identify Aero vs STD-C
   jaero
   # SatDump alternative for the STD-C (maritime EGC) pipeline, GUI or CLI
   satdump inmarsat_stdc baseband inmarsat_capture.wav stdc_out
   ```

   Expected: JAERO locks the carrier and reports whether it is Classic Aero (satellite-borne ACARS) or STD-C (EGC SafetyNET / FleetNET); SatDump's STD-C pipeline is an alternative for the maritime side. Record the service identified, not the message content of other parties.

5. Record the inventory. For every signal observed, note: system (Iridium / Inmarsat), service (voice / paging / SBD, or Classic Aero / STD-C / AERO), the frequency and whether a carrier is present or bursty, the antenna and geometry used, and whether the service appears encrypted or in clear. Cross-reference the ACARS message format with the terrestrial VHF side only for correlation, never as the satellite decoder [acarsdec]. This inventory is the IG deliverable that scopes the downstream confidentiality controls on /RFSAM/wayfinder/satcom.

   Expected: a per-signal table (system, service, frequency, carrier type, antenna/geometry, clear vs encrypted) plus the recorded legal posture, which is the input to any later decode or confidentiality assessment.

## Field case

An illustrative passive survey; every bracketed value is a placeholder for the operator's own authorised, receive-only run and must not be presented as a measured result. Setup: an RTL-SDR Blog V4 with its bias-tee enabled powering an active L-band patch antenna with [FILL: clear overhead sky view or a geostationary-pointed mount], no transmit path, receiving only what the operator is legally permitted to receive at the site.

OSINT: the operator determined that the Inmarsat satellite serving [FILL: site / region] sits at azimuth [FILL: deg] and elevation [FILL: deg], and recorded the local legal posture on receiving and decoding before any capture.

Survey: `gqrx` on the active patch showed [FILL: Iridium bursts flickering across 1616 to 1626.5 MHz, yes/no] and [FILL: a steady Inmarsat carrier near 153x.x MHz, yes/no]. The candidate at [FILL: MHz] was confirmed below the GNSS band and not GPS L1.

Classify: for Iridium, `iridium-parser.py -p output.bits | head` reported frame types indicating [FILL: ring-alert / paging / SBD / voice] activity; for Inmarsat, `jaero` locked the carrier and identified it as [FILL: Classic Aero / STD-C]. Inventory recorded: [FILL: per-signal table], with [FILL: which services appeared in clear]. No other parties' message content was decoded, divulged or retained. The commands and band limits above are the reproducible method; every bracketed field is left for the operator's real survey.

## Remediation

The exposure here is confidentiality of content carried over civilian L-band links, so remediation is about not assuming the satellite link is private and adding protection above it, rather than hardening a receiver.

- **Developer (of systems that send over satcom):** do not rely on the satellite link for confidentiality. Classic Aero / ACARS, STD-C EGC and parts of the Iridium link are frequently carried in clear [pavur2020][iridiumpager2014], and satphone voice ciphers where present are weak [driessen2012]. Apply end-to-end application-layer encryption to any sensitive payload (position-linked safety messaging, personal data, operational content) before it reaches the air interface, and treat the link as a broadcast medium.

- **Integrator (deploying equipment that uses these links):** inventory which service and system each asset actually uses and whether its traffic is encrypted, using an assessment like this one. Where safety-critical or personal data is sent in clear (SafetyNET, SSAS, fleet messaging, aircraft ACARS), raise it as a confidentiality finding and prefer a service or configuration that encrypts the payload; do not assume a niche L-band link is obscure enough to be private.

- **Operator / asset owner:** understand what your satcom links leak to a passive listener and whether that is acceptable for the service's users, and set a policy for sensitive message types. For assessors, keep the work receive-only and lawful: own equipment and antennas, receive only what you are permitted to, and do not decode, divulge or retain other parties' content, which can be unlawful regardless of how readable it is.
