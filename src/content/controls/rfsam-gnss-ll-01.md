---
id: RFSAM-GNSS-LL-01
title: Decode the GNSS civil navigation message and confirm it carries no message authentication
protocol: GNSS
layer: LL
criticality: low
applicability:
  - GPS L1 C/A (LNAV)
  - Galileo E1 OS (I/NAV)
  - Multi-constellation GNSS receivers
deferred: false
objective: >-
  Decode the live civil GNSS navigation message framing (GPS L1 C/A LNAV
  subframes and words, Galileo E1-B I/NAV pages) from a real signal or a
  captured recording and confirm the integrity mechanism each frame actually
  carries: per-word parity on GPS LNAV and a 24-bit CRC on Galileo I/NAV, both
  error-detection codes computed by a public algorithm, with no message-origin
  authentication in the legacy signals, while Galileo I/NAV additionally carries
  OSNMA authentication data in a dedicated field. The testable result is the
  decoded frame structure and the presence or absence of each integrity field.
intro: >-
  The civil GNSS navigation message is the link layer: the bits a receiver
  decodes to learn each satellite's clock, ephemeris and time of week. Its
  framing is fully published, and the only in-frame integrity it carries is an
  error-detection code (parity on GPS LNAV, a CRC on Galileo I/NAV), not an
  authentication code. This control decodes that framing and records what it
  does and does not protect, the structural fact that the spoofing of
  RFSAM-GNSS-AT-01 relies on and that OSNMA (RFSAM-GNSS-CR-01) retrofits.
prerequisites:
  hardware:
    - 'An SDR that reaches L1 (1575.42 MHz) for the software-decode path: RTL-SDR V4 (single-band L1 C/A, ~2.4 MHz BW), HackRF One (~20 MHz), bladeRF 2.0 micro (~61 MHz) or USRP B210 (~56 MHz)'
    - 'A standard GNSS receiver module (a u-blox NEO class USB/serial module) for the hardware-decode path, which can output the raw broadcast navigation subframes it tracks'
    - 'An active GNSS antenna with a bias-tee to power it (on the RTL-SDR V4, enable the on-board bias-tee)'
  software:
    - 'gnss-sdr (software GNSS receiver; its telemetry-decoder blocks demodulate and dump the decoded GPS LNAV subframes and Galileo I/NAV pages)'
    - 'gpsd (gpsmon/cgps, and ubxtool to enable the raw-subframe UBX message on a u-blox module)'
    - 'u-center to enable and watch the raw UBX navigation-subframe message on a u-blox receiver'
  signal:
    freq: 'GPS L1 C/A 1575.42 MHz (LNAV); Galileo E1-B 1575.42 MHz (I/NAV, overlaps L1). Neighbours: GLONASS L1 ~1602 MHz, BeiDou B1 1561.098 MHz'
    bandwidth: '~2 MHz null-to-null for the L1/E1 main lobe (1.023 Mcps C/A spreading)'
    modulation: 'BPSK on the carrier, 1023-chip C/A code at 1.023 Mcps repeating every 1 ms; navigation message at 50 bps on GPS L1 C/A; Galileo E1-B I/NAV at 250 symbols per second with FEC and interleaving'
  skill: advanced
attacks:
  - name: Byte-valid counterfeit navigation message
    refs:
      - is-gps-200
      - galileo-os-sis-icd
    impact: >-
      Because the frame structure and its error-detection coding are public, an
      attacker can construct a navigation message that passes every in-frame
      check (correct parity on GPS LNAV, a correct CRC on Galileo I/NAV) while
      carrying attacker-chosen clock, ephemeris and time-of-week values, so the
      frame is indistinguishable, at the link layer, from a genuine one.
    preconditions: >-
      The target tracks an unauthenticated civil signal (GPS L1 C/A, GLONASS,
      BeiDou B1, or Galileo E1 OS with OSNMA not enforced). Transmitting the
      counterfeit frame to a receiver is a separate, transmit-side step covered
      by RFSAM-GNSS-AT-01 and is RF-contained testing only.
    summary: >-
      The link-layer root of GNSS spoofing: the navigation message framing
      authenticates nothing, so a correctly coded frame with false contents is
      accepted on its structure alone.
references:
  - key: is-gps-200
    title: 'NAVSTAR GPS Space Segment / Navigation User Segment Interfaces, IS-GPS-200 Revision N (incorporating IRN-IS-200M-001)'
    authors: Space Systems Command (SSC), U.S. Space Force
    venue: GPS Directorate (distributed via the U.S. Coast Guard Navigation Center)
    year: 2022
    url: 'https://navcen.uscg.gov/sites/default/files/pdf/gps/IS-GPS-200N.pdf'
    type: standard
  - key: galileo-os-sis-icd
    title: European GNSS (Galileo) Open Service Signal-in-Space Interface Control Document (OS SIS ICD), Issue 2.2
    authors: European Union (European Commission) / European Union Agency for the Space Programme (EUSPA)
    venue: European GNSS Service Centre
    year: 2025
    url: 'https://www.gsc-europa.eu/sites/default/files/sites/all/files/Galileo_OS_SIS_ICD_v2.2.pdf'
    type: standard
  - key: osnma-sis-icd
    title: Galileo Open Service Navigation Message Authentication (OSNMA) Signal-in-Space Interface Control Document (SIS ICD), Issue 1.1
    authors: European Union Agency for the Space Programme (EUSPA) / European GNSS Service Centre
    venue: European GNSS Service Centre
    year: 2023
    url: 'https://www.gsc-europa.eu/sites/default/files/sites/all/files/Galileo_OSNMA_SIS_ICD_v1.1.pdf'
    type: standard
  - key: gnsssdr-telemetry
    title: 'GNSS-SDR Telemetry Decoder block documentation'
    authors: Carles Fernandez-Prades et al. (GNSS-SDR / CTTC)
    venue: gnss-sdr.org
    year: 2024
    url: 'https://gnss-sdr.org/docs/sp-blocks/telemetry-decoder/'
    type: blog
tools:
  - gnss-sdr
  - gpsd
  - u-center
  - ublox-neo-gps
bsam: []
resources:
  - RFSAM-RES-01
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

A GNSS receiver cannot do anything with a tracked satellite until it decodes that satellite's navigation message: the clock correction, the ephemeris (orbit) parameters, and the time of week that let it turn a code phase into a range and, with four or more satellites, a position and time. That navigation message is the link layer of GNSS, and its framing is published in full, which is exactly why this control can decode it and inspect what it protects.

**GPS L1 C/A (LNAV).** The legacy GPS civil message is a 1500-bit frame transmitted at 50 bps (30 seconds per frame), divided into five subframes of 300 bits each; each subframe is ten words of 30 bits, most significant bit first [is-gps-200]. Every subframe begins with a Telemetry word (TLM) and a Handover word (HOW), and the HOW carries the 17 most significant bits of the time-of-week count so the receiver knows where in GPS time the next subframe starts [is-gps-200]. Subframes 1 to 3 carry the transmitting satellite's clock and ephemeris; subframes 4 and 5 are paginated and carry almanac, ionospheric and UTC data. The only in-frame integrity is parity: each 30-bit word contains 24 bits of data and 6 parity bits, computed by the published algorithm in Section 20.3.5 (the SV/CS and User parity algorithms), a Hamming-type error-detecting code that also uses two non-information-bearing bits carried from the previous word [is-gps-200]. Parity here detects transmission bit errors; it is computed from the data by a public formula, so it is not and was never intended to be an authentication code: anyone who writes a valid data payload can compute its valid parity.

**Galileo E1-B (I/NAV).** The Galileo Open Service message on E1-B is more modern but structurally comparable for this purpose. It is sent as pages (an even page part followed by an odd page part), assembled into nominal subframes and frames, with convolutional forward error correction (FEC) and interleaving on the symbol stream, plus an optional Reed-Solomon outer code that protects the clock and ephemeris data [galileo-os-sis-icd]. Each nominal page is protected by a 24-bit CRC, computed over the Page Type and Navigation Data fields, whose purpose the ICD states plainly: to detect potential bit errors [galileo-os-sis-icd]. Like GPS parity, this CRC is an error-detection code with a public polynomial, not an origin authenticator. The structural difference that matters for security is that Galileo I/NAV reserves a dedicated field in the E1-B page for Open Service Navigation Message Authentication (OSNMA), which carries the authentication tags and key-disclosure data defined in the separate OSNMA ICD [galileo-os-sis-icd][osnma-sis-icd]. OSNMA is therefore an authentication layer carried inside the I/NAV framing, not a property of the framing itself; whether a receiver validates and enforces it is assessed at the cryptographic layer (RFSAM-GNSS-CR-01).

> [!FLAG] OSNMA field placement in the I/NAV page: the OS SIS ICD Issue 2.2 confirms the I/NAV page layout, the 24-bit CRC over Page Type and Navigation Data, and that the I/NAV message carries OSNMA with a reference to the OSNMA ICD. The exact bit offset, width and name of the OSNMA field within the E1-B nominal page (the previously reserved field) should be confirmed against the OSNMA SIS ICD before promotion; it is summarised here rather than quoted field by field.

The finding this control records is structural, not a receiver defect: the civil navigation message framing carries only error-detection coding, so a frame with false contents but correct parity or CRC is well-formed at the link layer. That is the precondition the spoofing techniques at RFSAM-GNSS-AT-01 depend on, and the gap that signal authentication (RFSAM-GNSS-CR-01) exists to close for the signals that carry it. No key is recovered and no code is broken here; the control simply decodes the message and documents what the framing does and does not guarantee.

## Procedure

All steps are passive and receive-only: decoding a live or recorded navigation message involves no transmission and no transmit authorisation. If you connect an antenna outdoors, normal site-access rules apply. Transmitting any synthesised navigation frame to a receiver is a separate, transmit-side activity governed by RFSAM-GNSS-AT-01, and is authorised, RF-contained testing only (your own equipment, a receiver you own or have written permission to test, inside a shielded enclosure or over a cabled, attenuated path); never transmit GNSS over the air.

1. **Decode the message with the software receiver (SDR path).** Feed live L1/E1 or a captured I/Q recording (RFSAM-RES-01) into gnss-sdr and enable the telemetry-decoder dump so the decoded subframes/pages are written out rather than only consumed internally [gnsssdr-telemetry]:
   ```bash
   gnss-sdr --config_file=gps_l1_lnav.conf
   # in the .conf, for the GPS L1 C/A channels:
   #   TelemetryDecoder_1C.implementation=GPS_L1_CA_Telemetry_Decoder
   #   TelemetryDecoder_1C.dump=true
   #   TelemetryDecoder_1C.dump_filename=./lnav_dump
   ```
   Expected: per-channel telemetry-decoder output once a satellite's bits are in lock, with the decoded LNAV subframes (TLM, HOW, clock and ephemeris words) available in the dump. For Galileo use `Galileo_E1B_Telemetry_Decoder` on the E1-B channels, which decodes the I/NAV pages with their CRC, FEC and interleaving handled by the block [gnsssdr-telemetry].

   > [!FLAG] gnss-sdr telemetry-decoder parameter names: the telemetry-decoder block, its per-signal implementations (GPS_L1_CA_Telemetry_Decoder, Galileo_E1B_Telemetry_Decoder) and a dump option are documented, but the exact `dump`/`dump_filename` keys and channel suffixes should be confirmed against the installed gnss-sdr version's configuration reference before relying on the dump path.

2. **Read the subframe fields and locate the integrity bits.** In the decoded LNAV output, confirm the frame structure directly: five subframes of 300 bits, ten 30-bit words per subframe, the TLM and HOW opening each subframe, and the 17-bit time-of-week in the HOW [is-gps-200]. Identify the 6 parity bits at the end of each 30-bit word. Record that these are the only integrity bits in the frame and that they are produced by the published parity algorithm.
   Expected: a decoded subframe whose fields match IS-GPS-200 Section 20.3, with the time of week advancing by 6 seconds per subframe. The point to capture is that nothing in the decoded frame is a signature or a keyed tag.

3. **Read the raw broadcast subframes from a hardware receiver (receiver path).** A u-blox NEO-class module can output the raw navigation subframes it decodes, as the UBX-RXM-SFRBX message, which is the clearest way to see the exact broadcast words without running your own correlator. Enable it and watch it:
   ```bash
   # enable the raw subframe message on the module, then read the stream
   ubxtool -e RAWX /dev/ttyACM0     # enables RXM raw/subframe output on many u-blox modules
   gpspipe -R /dev/ttyACM0 | grep -i sfrbx
   ```
   In u-center, enable UBX-RXM-SFRBX under the messages view and watch the raw data words arrive per satellite. Expected: UBX-RXM-SFRBX records each carrying the broadcast navigation words for one satellite and GNSS; comparing a GPS record against the LNAV layout from step 2 shows the same TLM/HOW/parity structure the software receiver produced.

   > [!FLAG] u-blox raw-subframe enabling: UBX-RXM-SFRBX is the u-blox message that carries the raw broadcast navigation subframe words, but the exact ubxtool invocation to enable it (and whether it is gated behind RXM-RAWX on a given module and firmware) should be confirmed against the u-blox interface description for the specific NEO module under test; the message name is load-bearing, the enabling command is indicative.

4. **Confirm the Galileo I/NAV integrity field is a CRC, not a signature.** In the decoded E1-B I/NAV output, locate the 24-bit CRC that covers the Page Type and Navigation Data fields [galileo-os-sis-icd]. Note that it validates the page against bit errors only, and that the OSNMA authentication data, when present, is a separate field whose verification is a cryptographic-layer step, not part of decoding the page.
   Expected: well-formed I/NAV pages whose CRC checks pass, with OSNMA data present on E1-B if the broadcast carries it; the decode itself does not and cannot tell a genuine page from a forged one on the CRC alone.

5. **Record the structural result.** Document, per constellation decoded, the frame layout you confirmed, the error-detection field present (parity for GPS LNAV, 24-bit CRC for Galileo I/NAV), and the absence of any in-frame authentication in the legacy civil signals versus the presence of an OSNMA field in Galileo I/NAV. This structural statement is the deliverable of the control and the input to RFSAM-GNSS-AT-01 (the transmit-side exploit) and RFSAM-GNSS-CR-01 (the authentication enforcement test).

## Field case

A representative, reproducible bench example; substitute the values you capture. No first-party decode was recorded for this control, and every `[FILL: ...]` marker is an unmeasured placeholder for the operator to complete from an actual run, not an asserted finding.

Software decode (SDR path): gnss-sdr is run over a captured GPS L1 I/Q recording (RFSAM-RES-01) with the GPS L1 C/A telemetry decoder dumping subframes. The run reaches telemetry lock on [FILL: number of GPS PRNs] satellites and dumps LNAV subframes for each. Inspecting one subframe confirms the IS-GPS-200 layout: TLM word, HOW with a time-of-week of [FILL: TOW value] advancing 6 seconds per subframe, and 6 parity bits closing each 30-bit word [is-gps-200]. No field in the subframe is a keyed tag or signature.

Receiver decode (hardware path): a u-blox NEO-class module on `/dev/ttyACM0` is configured to emit UBX-RXM-SFRBX. Captured records show the raw broadcast words per satellite; a GPS record decodes to the same TLM/HOW/parity structure as the software path, and a Galileo record shows the I/NAV page protected by its 24-bit CRC [galileo-os-sis-icd]. The operator records [FILL: which constellations were observed] and [FILL: whether an OSNMA field was present on the Galileo E1-B pages].

Structural result: for the civil signals decoded, the only in-frame integrity is error detection (parity on GPS LNAV, a CRC on Galileo I/NAV), and the legacy signals carry no authentication field, while Galileo I/NAV carries an OSNMA field whose enforcement is tested separately [osnma-sis-icd]. The bracketed figures are method scaffolding for a real decode on your own equipment or recordings; they are not measured values.

## Remediation

At the link layer the framing itself cannot be fixed by a receiver, so remediation is about not trusting the frame on its structure alone and about using the authentication the framing can carry:

- **Developer (receiver / firmware).** Treat a parity-valid LNAV subframe or a CRC-valid I/NAV page as error-free, not as authentic: the error-detection code says the bits survived the channel, not that they came from a genuine satellite [is-gps-200][galileo-os-sis-icd]. Where the hardware tracks Galileo E1-B, decode and validate the OSNMA field carried in the I/NAV page and enforce it on the fix rather than only logging it (the enforcement test is RFSAM-GNSS-CR-01) [osnma-sis-icd]. Surface the decoded navigation-message consistency (ephemeris sanity, time-of-week monotonicity) so a frame with implausible contents is rejected even when its parity or CRC is correct.
- **Integrator (system).** Do not let a single constellation's unauthenticated navigation message be the sole source of truth: combine GPS LNAV with an authenticated signal (Galileo OSNMA) where available, with a second constellation or band, and with non-RF references (inertial, a holdover clock), so a byte-valid but false frame fails a cross-check [galileo-os-sis-icd]. Prefer multi-constellation, multi-band receivers for safety- or timing-critical use.
- **Operator.** Record, for each deployed receiver, which signals it decodes and whether any of them is authenticated, so the proportion of the fix that rests on unauthenticated framing is known rather than assumed. Keep the interference baseline from RFSAM-GNSS-SP-01 and the spoof-resilience and authentication tests from RFSAM-GNSS-AT-01 and RFSAM-GNSS-CR-01 in place: decoding the message confirms what it does not protect, and those controls cover detecting and resisting the exploitation of that gap.
