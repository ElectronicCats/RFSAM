---
id: RFSAM-SATCOM-LL-01
title: Decode the civil L-band downlink framing
protocol: SATCOM
layer: LL
criticality: medium
applicability:
  - Iridium
  - Inmarsat Classic Aero
  - Inmarsat STD-C
deferred: false
objective: >-
  Determine, receive-only, whether the link-layer framing of the civil L-band
  satellite downlinks you are permitted to observe (Iridium bursts via
  gr-iridium / iridium-toolkit, Inmarsat Classic Aero and STD-C via JAERO /
  SatDump) can be reassembled into readable channel types and messages without
  any link-layer decryption, confirming that these civil services carry their
  traffic in clear.
intro: >-
  Civil L-band satcom largely carries its link layer without encryption. This
  Link-layer control verifies that passively: it turns demodulated symbols into
  typed frames and messages (Iridium ring-alert, paging and short-burst-data,
  Inmarsat Classic Aero ACARS, STD-C EGC safety and fleet messaging) and shows
  how much is simply readable off the air. It is RECEIVE-ONLY and legally
  sensitive: these are other parties' communications, so observe only what you
  are permitted to, and do not divulge or retain third-party content, which can
  be unlawful regardless of how readable it is.
prerequisites:
  hardware:
    - 'An active (powered) L-band patch antenna with a clear sky view (upward-facing for the Iridium low-earth-orbit passes, pointed at the satellite azimuth/elevation for the geostationary Inmarsat carriers), fed through a bias-tee.'
    - 'A wideband SDR for Iridium (HackRF One or a USRP, to see the whole 1616 to 1626.5 MHz band at once); an RTL-SDR V4 is enough for a single Inmarsat carrier. Receive-only; no transmit path is used or needed.'
  software:
    - 'Iridium: gr-iridium (iridium-extractor, needs GNU Radio 3.10) feeding iridium-toolkit (iridium-parser.py, reassembler.py).'
    - 'Inmarsat: JAERO (Classic Aero ACARS and STD-C) or SatDump (STD-C pipeline). acarsdec is the VHF ACARS format reference, not a satellite decoder.'
  signal:
    freq: 'Iridium 1616 to 1626.5 MHz (gr-iridium observes roughly 1618 to 1626.5 MHz); Inmarsat user downlinks roughly 1518 to 1559 MHz (Classic Aero and STD-C carriers in the 1530s to 1540s MHz)'
    bandwidth: 'Iridium about 8.5 MHz for full-band burst capture; Inmarsat narrowband per carrier'
    modulation: 'Iridium short DQPSK bursts on a TDMA/FDMA grid; Inmarsat Classic Aero MSK-like at 600/1200 bps and OQPSK at 8400/10500 bps, STD-C BPSK'
  skill: advanced
attacks:
  - name: Passive Iridium frame reassembly (ring-alert, paging, SBD)
    refs:
      - jedermann2026iridium
      - iridiumtoolkit
      - griridium
    impact: >-
      A receive-only listener reassembles the Iridium link layer into typed
      frames (ring-alert / IRA, broadcast / IBC) and, where traffic is in clear,
      paging and short-burst-data content, exposing device identifiers, timing
      and message payloads without any decryption step.
    preconditions: >-
      Wideband L-band capture of Iridium bursts (live or recorded I/Q) and the
      gr-iridium / iridium-toolkit chain; no key, pairing or handshake is needed
      because the signalling and much of the traffic is carried unencrypted.
    summary: >-
      gr-iridium demodulates the bursts and iridium-toolkit parses and
      reassembles them, the representative public demonstration that parts of
      the Iridium link are in clear.
  - name: Passive Inmarsat Classic Aero ACARS decode
    refs:
      - jaero
    impact: >-
      Aircraft ACARS exchanged over satellite beyond VHF range (flight IDs, free
      text, operational and position-bearing messages) is recovered from a tuned
      carrier with no decryption, letting a passive listener read airline
      datalink traffic.
    preconditions: >-
      A tuned Inmarsat Classic Aero carrier feed from a geostationary-pointed
      active L-band antenna, demodulated at the 600/1200 bps or 8400/10500 bps
      Aero rates; the link carries no link-layer encryption.
    summary: >-
      JAERO demodulates and decodes the satellite-borne ACARS link into readable
      messages, the de-facto open tool for the Inmarsat Aero side.
  - name: Passive Inmarsat STD-C EGC / SafetyNET / FleetNET decode
    refs:
      - jaero
      - satdump
      - pavur2020seasky
    impact: >-
      Maritime enhanced-group-call traffic (SafetyNET navigational and weather
      warnings, FleetNET fleet messaging and distress-adjacent content) is
      recovered in clear, revealing vessel-linked safety and fleet messaging.
    preconditions: >-
      A tuned Inmarsat STD-C carrier and JAERO or SatDump; the service is carried
      without link-layer encryption, so decoding is a parsing step, not a break.
    summary: >-
      STD-C EGC/SafetyNET/FleetNET is reassembled from the downlink by JAERO or
      SatDump, consistent with the broader finding that civil maritime satellite
      links expose sensitive traffic in clear.
references:
  - key: jedermann2026iridium
    title: Systematic Security Analysis of the Iridium Satellite Radio Link
    authors: 'E. Jedermann, P. Kulpinski, M. Strohmeier, V. Lenders, J. Schmitt'
    venue: arXiv preprint (cs.CR)
    year: 2026
    url: 'https://arxiv.org/abs/2603.12062'
    type: paper
  - key: pavur2020seasky
    title: 'A Tale of Sea and Sky: On the Security of Maritime VSAT Communications'
    authors: 'J. Pavur, D. Moser, M. Strohmeier, V. Lenders, I. Martinovic'
    venue: IEEE Symposium on Security and Privacy (S&P) 2020
    year: 2020
    url: 'https://www.ieee-security.org/TC/SP2020/program-papers.html'
    type: paper
  - key: driessen2012satphone
    title: 'Don''t Trust Satellite Phones: A Security Analysis of Two Satphone Standards'
    authors: 'B. Driessen, R. Hund, C. Willems, C. Paar, T. Holz'
    venue: IEEE Symposium on Security and Privacy (S&P) 2012
    year: 2012
    url: 'https://www.ieee-security.org/TC/SP2012/papers/4681a128.pdf'
    type: paper
  - key: griridium
    title: 'gr-iridium: GNU Radio Iridium burst detector and demodulator'
    authors: muccc (Sec, schneider)
    venue: GitHub
    year: 2026
    url: 'https://github.com/muccc/gr-iridium'
    type: tool
  - key: iridiumtoolkit
    title: 'iridium-toolkit: decode and analyse Iridium frames'
    authors: muccc (Sec, schneider)
    venue: GitHub
    year: 2026
    url: 'https://github.com/muccc/iridium-toolkit'
    type: tool
  - key: jaero
    title: 'JAERO: a SatCom ACARS (Aero) and STD-C demodulator and decoder'
    authors: Jonti (jontio)
    venue: GitHub
    year: 2024
    url: 'https://github.com/jontio/JAERO'
    type: tool
  - key: satdump
    title: 'SatDump: satellite data processing suite (Inmarsat STD-C pipeline)'
    authors: SatDump project
    venue: GitHub
    year: 2026
    url: 'https://github.com/SatDump/SatDump'
    type: tool
tools:
  - gr-iridium
  - iridium-toolkit
  - jaero
  - satdump
bsam: []
resources:
  - RFSAM-RES-01
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

The two civil L-band families this control covers need opposite link-layer treatments, and neither needs a key. Iridium is a low-earth-orbit constellation whose air interface is short DQPSK bursts on a TDMA/FDMA grid spread across roughly 1616 to 1626.5 MHz: you do not tune one carrier, you capture the whole band and let a burst detector find and demodulate each flash. gr-iridium is the reference open front end that does exactly this, scanning wideband L-band I/Q, detecting the bursts and emitting a stream of raw frames for iridium-toolkit [griridium]. iridium-toolkit then parses those raw bits into an ASCII, line-based representation per frame and reassembles higher-level information: its parser classifies frames into types such as Ring Alert (IRA) and Broadcast (IBC), filters by decode confidence, and its reassembler recovers higher-level protocols including paging and short-burst-data content where that content is carried in clear [iridiumtoolkit]. The systematic measurement study of the Iridium radio link reports, from a month-long dataset of up- and downlink traffic, that nearly all of the signalling and radio communication protocols currently in use lack encryption, which is why this reassembly is a parsing exercise rather than a cryptanalytic one [jedermann2026iridium].

Inmarsat is geostationary, so its user downlinks are steady narrow carriers (roughly 1518 to 1559 MHz, with the Classic Aero and STD-C carriers in the 1530s to 1540s MHz) that you tune and decode with a soundcard-style demodulator. JAERO is the de-facto open tool: it demodulates and decodes the SatCom ACARS messages aircraft exchange over satellite when they are beyond VHF range, treating the 600 and 1200 bps Aero signals as MSK-like (coherently demodulated differentially encoded signals) and adding an OQPSK demodulator for the faster 8400 and 10500 bps Aero signals, including the 8400 bps C-channel voice carriers [jaero]. The same chain decodes STD-C, the maritime service carrying enhanced-group-call (EGC) SafetyNET navigational and weather warnings and FleetNET fleet messaging; SatDump provides an actively maintained STD-C pipeline as a complement or alternative on the maritime side [satdump]. These are receive-side parsing steps: the link layer exposes no interactive surface to a receiver, so the finding lives entirely in how much readable framing and message content the downlink yields.

The security point is confidentiality, not takeover. Public research repeatedly shows civil satellite links carrying sensitive traffic without link-layer protection: the Iridium radio-link measurement study finds nearly everything in clear [jedermann2026iridium], and the maritime VSAT study showed that civil maritime satellite communications broadcast sensitive content interceptable with inexpensive off-the-shelf equipment [pavur2020seasky]. Where cryptography does exist it is mostly in satphone voice (the GMR-1 and GMR-2 stream ciphers), and even there academic reverse engineering recovered and broke both ciphers, with GMR-1 shown to be a variant of the weak GSM A5/2 algorithm [driessen2012satphone]; that is a research-grade, jurisdiction-sensitive activity and is out of scope for this receive-only framing control, which targets the services that are simply in clear.

> [!FLAG] Inmarsat Classic Aero and STD-C carried in clear: the strongest primary evidence located is that the open decoders (JAERO, SatDump) reassemble these downlinks into readable messages with no decryption step [jaero][satdump], plus the broader maritime finding in pavur2020seasky, which studied Ku-band VSAT rather than L-band STD-C specifically. A peer-reviewed confidentiality study specific to L-band STD-C/Aero framing was not located; the in-clear claim rests on the decoders' behaviour and the general corpus and should be confirmed by a reviewer.

> [!FLAG] Aero channel nomenclature and symbol rates (600/1200 bps MSK-like, 8400/10500 bps OQPSK, C-channel voice): taken from the JAERO README [jaero], not independently measured in this environment. The toolchain's "2024 Ruhr-University Bochum study on unencrypted satellite links" could not be uniquely identified as a distinct publication; the verified corpus used here is jedermann2026iridium (Iridium), pavur2020seasky (maritime VSAT) and driessen2012satphone (satphone ciphers).

## Procedure

> Receive-only throughout. Decode only traffic you are legally permitted to receive, on your own or authorised test equipment, and do not divulge or retain third-party content. Receiving may be lawful while decoding or divulging others' messages is not; some message types (SafetyNET distress, SSAS) are especially sensitive. There is no transmit step in this control.

1. Decide the system first, because the whole chain forks by it. On a waterfall (gqrx or SDR++), confirm Iridium as brief bursts flickering across 1616 to 1626.5 MHz, or Inmarsat as a steady narrow carrier in the 1530s to 1540s MHz, and confirm you are not on the neighbouring GNSS band (1559 to 1610 MHz, GPS L1 at 1575.42 MHz), which is a separate methodology.

2. Iridium, capture: record wideband L-band I/Q across the Iridium band with the active patch and a wideband SDR, logging overflow/dropped-sample counters so you know the capture is complete (RFSAM-RES-01). Then run the gr-iridium extractor, live or over the recording, to demodulate the bursts into raw frames:
   ```bash
   iridium-extractor -D 4 examples/hackrf.conf > output.bits
   ```
   Expected: `output.bits`, one demodulated burst per line with a confidence value; the rate of lines reflects how many bursts are being caught, which depends on antenna sky view and satellite passes.

3. Iridium, parse the link layer into typed frames:
   ```bash
   python3 iridium-parser.py -p output.bits > output.parsed
   ```
   Expected: an ASCII, line-based representation, one parsed frame per line, each tagged with its frame type (for example `IRA` Ring Alert, `IBC` Broadcast). Add `--good` to keep only lines with confidence >= 90 while you learn the picture. This is the link-layer framing made visible.

4. Iridium, reassemble higher-level information. List the modes, then reassemble, for example the SBD/application and ACARS-over-Iridium streams:
   ```bash
   python3 reassembler.py -m help
   python3 reassembler.py -m idapp output.parsed
   python3 reassembler.py -m acars output.parsed -a nopings
   ```
   Expected: higher-level records (ring-alert beam/timing, paging and short-burst-data content) wherever the traffic is in clear. The presence of readable content without any key step is the finding.

5. Inmarsat, decode a tuned carrier. Point the active patch at the satellite, tune the carrier, and run JAERO: select the SDR or soundcard source, set the carrier frequency and the matching Aero bitrate (600/1200 bps, or 8400/10500 bps for the faster channels), and watch the decoded log. For the maritime side, decode STD-C with JAERO's STD-C mode or SatDump's STD-C pipeline.
   Expected: a running log of decoded Classic Aero ACARS messages (flight IDs, free text, operational messages) or STD-C EGC SafetyNET/FleetNET messages, produced with no decryption step. Confirm the decoder reports no crypto layer, only demodulation and framing.

6. Record the finding as the pair: which system and service you observed, and how much readable framing and message content the downlink yielded with no key involved. The link-layer result is "the framing reassembles and the content is in clear", scoped to what you were permitted to receive.

## Field case

An illustrative receive-only observation; every bracketed value is a placeholder for the operator's own authorised run and must not be presented as a measured result.

Setup: an active L-band patch antenna with [FILL: upward sky view for Iridium / azimuth and elevation toward the Inmarsat satellite], bias-tee enabled, feeding a [FILL: HackRF One for Iridium full-band / RTL-SDR V4 for a single Inmarsat carrier]. Receive-only; no transmit path connected. Observing only traffic permitted at this location per [FILL: legal basis / authorisation].

Iridium: a [FILL: duration] wideband capture across 1616 to 1626.5 MHz was run through `iridium-extractor -D 4 examples/hackrf.conf > output.bits`, then `python3 iridium-parser.py -p output.bits > output.parsed` produced [FILL: number] parsed frames, of which [FILL: number] were `IRA` ring-alert and [FILL: number] `IBC` broadcast at confidence >= 90. `python3 reassembler.py -m idapp output.parsed` yielded [FILL: what reassembled, e.g. count of SBD/application records, or "signalling only, no user content in this capture"]. No key or decryption step was used at any point.

Inmarsat: JAERO tuned to [FILL: carrier frequency] at [FILL: bitrate] decoded [FILL: number] Classic Aero ACARS messages / STD-C EGC messages over [FILL: duration], shown in the decoder log with no crypto layer reported. [FILL: note whether any content was operator-owned test traffic vs third-party traffic that was observed only and not retained].

The finding, if borne out, is that the civil L-band link layer reassembles into readable framing and messages with no decryption: the confidentiality of that content rests entirely on the assumption that nobody is listening.

## Remediation

Because the exposure is the absence of link-layer confidentiality on a broadcast downlink the receiver cannot be stopped from hearing, remediation is about not relying on the link being private rather than about securing the radio.

- **Developer (systems that send over these links):** do not assume the satellite link provides confidentiality. Apply end-to-end application-layer encryption to any sensitive payload before it is handed to the Classic Aero, STD-C or Iridium SBD bearer, so that a passive decoder recovers framing but not content. Minimise what is sent in clear (identifiers, positions, free text) to what the service genuinely requires.

- **Integrator (operators deploying these services):** treat the downlink as public. Classify what each service actually carries (aircraft ACARS, maritime safety and fleet messaging, device telemetry) and decide, per message type, whether cleartext over satellite is acceptable; where it is not, select a service tier or an overlay that encrypts the payload. Keep especially sensitive traffic (SSAS, security alerts) off any bearer that reassembles in clear.

- **Operator / asset owner:** understand that anyone with a modest SDR and an active L-band antenna can reassemble the framing and read in-clear content of the civil services they use, and factor that into what is transmitted. For assessment, keep the exercise receive-only and permitted: observe only traffic you are entitled to, do not divulge or retain third-party content, and use the representative research corpus (jedermann2026iridium for Iridium, pavur2020seasky for maritime, driessen2012satphone for satphone ciphers) as a north for what to check against current advisories, not as a licence to intercept.
