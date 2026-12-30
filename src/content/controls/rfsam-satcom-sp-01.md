---
id: RFSAM-SATCOM-SP-01
title: Survey and classify civilian L-band satellite downlinks
protocol: SATCOM
layer: SP
criticality: low
applicability:
  - Iridium
  - Inmarsat Classic Aero
  - Inmarsat STD-C
  - Civilian L-band MSS
deferred: false
objective: >-
  Determine, receive-only, whether civilian L-band satellite downlink energy is
  present and correctly classified at the test site: distinguish Iridium bursts
  (1616 to 1626.5 MHz) from Inmarsat continuous carriers (roughly 1525 to 1559
  MHz) and from the adjacent GNSS band (1559 to 1610 MHz, GPS L1 at 1575.42 MHz),
  so a later decode or confidentiality assessment rests on a confirmed, correctly
  identified signal rather than an assumed one.
intro: >-
  Civilian L-band satcom splits into two systems that look nothing alike on a
  waterfall: Iridium (low-earth-orbit, bursty) and Inmarsat (geostationary,
  steady carriers), and the whole capture chain forks on which one you are
  looking at. This Signal-presence control confirms the band is alive, tells the
  two systems apart, and separates them from the neighbouring GNSS band, the
  RF-environment baseline the decode and confidentiality controls inherit. It is
  observational and strictly receive-only. L-band satellite traffic is legally
  sensitive: receive only what you are permitted to, and do not decode, divulge
  or retain other parties' content.
prerequisites:
  hardware:
    - 'A receive-only SDR that reaches L-band: RTL-SDR Blog V4 (tunes to about 1.766 GHz, covering the whole civilian satcom range) is the canonical cheap receiver; a HackRF One gives wider instantaneous bandwidth, useful for watching the full 1616 to 1626.5 MHz Iridium band and recording wideband I/Q. An active (powered) L-band patch antenna with an LNA and a clear sky view (Iridium needs an upward view for passing LEO satellites; Inmarsat needs a fixed aim at the geostationary satellite azimuth and elevation), plus a bias-tee to power the LNA. These downlinks are weak, so an unpowered whip typically shows nothing.'
  software:
    - 'A spectrum/waterfall viewer (gqrx or SDR++) to confirm energy and tell bursts from carriers by eye; optionally the system-specific front ends used only to confirm structure at this stage (gr-iridium plus iridium-toolkit for Iridium bursts; JAERO or SatDump for an Inmarsat carrier). No decoding of other parties'' content is performed here.'
  signal:
    freq: 'Civilian L-band satellite downlink. Iridium: 1616 to 1626.5 MHz (same band both directions). Inmarsat user downlinks: roughly 1525 to 1559 MHz (STD-C and Classic Aero carriers sit in the 1530s to 1540s MHz). Adjacent, and a separate wayfinder: the GNSS band 1559 to 1610 MHz, GPS L1 at 1575.42 MHz.'
    bandwidth: 'Iridium energy is spread across about 10.5 MHz as short bursts, so full-band capture wants more than the ~2.4 MHz an RTL-SDR gives at once (a HackRF/USRP window catches all beams). Inmarsat carriers are narrow continuous lines a few kHz wide you can sit on.'
    modulation: 'Iridium: short DQPSK bursts on a TDMA/FDMA grid (brief flashes scattered across the band as spot beams sweep past). Inmarsat Classic Aero and STD-C: continuous low-rate narrowband carriers (Classic Aero is MSK-like at 600/1200 bps, demodulated like differentially encoded BPSK).'
  skill: intermediate
attacks:
  - name: Passive downlink eavesdropping (confidentiality exposure)
    refs:
      - driessen2012
      - iridiumtoolkit
      - jaero
      - pavur2020sok
    impact: >-
      A passive listener inside the satellite footprint can enumerate the
      downlinks present and, where the traffic is unencrypted, read civilian
      content: Inmarsat Classic Aero (aircraft ACARS beyond VHF range), STD-C EGC
      and fleet/safety messaging, and Iridium paging and short-burst-data. Much
      civilian satcom is carried in clear, and where encryption does exist (some
      satphone voice) the stream ciphers have been broken academically, so the
      exposure is a confidentiality and privacy problem rather than a key-recovery
      one.
    preconditions: >-
      An active L-band antenna with the correct sky geometry and a wideband SDR
      within the footprint. No key, pairing or interaction with the satellite is
      needed: the downlink is a one-way broadcast, so detecting its presence (this
      control) is the precondition for eavesdropping and establishes its
      feasibility.
    summary: >-
      Confirming the downlink is present and classifiable is the first step of a
      passive confidentiality assessment: these civilian links are frequently
      unencrypted, so the finding lives in what the plaintext would reveal.
references:
  - key: driessen2012
    title: 'Don''t Trust Satellite Phones: A Security Analysis of Two Satphone Standards'
    authors: 'B. Driessen, R. Hund, C. Willems, C. Paar, T. Holz'
    venue: IEEE Symposium on Security and Privacy (S&P) 2012
    year: 2012
    url: 'https://doi.org/10.1109/SP.2012.18'
    type: paper
  - key: pavur2020sok
    title: 'SoK: Building a Launchpad for Impactful Satellite Cyber-Security Research'
    authors: 'J. Pavur, I. Martinovic'
    venue: arXiv preprint (cs.CR)
    year: 2020
    url: 'https://arxiv.org/abs/2010.10872'
    type: paper
  - key: lbandplan
    title: 'L band (frequency plan): Iridium 1616 to 1626.5 MHz, Inmarsat 1525 to 1646.5 MHz, GPS L1 1575.42 MHz'
    venue: Wikipedia
    url: 'https://en.wikipedia.org/wiki/L_band'
    type: blog
  - key: griridium
    title: 'gr-iridium: Iridium burst detector and demodulator (GNU Radio OOT module)'
    authors: muccc (Munich CCC)
    venue: GitHub
    url: 'https://github.com/muccc/gr-iridium'
    type: tool
  - key: iridiumtoolkit
    title: 'iridium-toolkit: tools to parse and analyse Iridium frames'
    authors: muccc (Munich CCC)
    venue: GitHub
    url: 'https://github.com/muccc/iridium-toolkit'
    type: tool
  - key: jaero
    title: 'JAERO: a SatCom ACARS (Inmarsat Classic Aero) and STD-C demodulator and decoder'
    authors: Jonti (jontio)
    venue: GitHub
    url: 'https://github.com/jontio/JAERO'
    type: tool
  - key: satdump
    title: 'SatDump: a generic satellite data processing suite (includes an Inmarsat STD-C decoder)'
    authors: SatDump project
    venue: GitHub
    url: 'https://github.com/SatDump/SatDump'
    type: tool
tools:
  - rtl-sdr-v4
  - hackrf-one
  - gqrx
  - sdr-plus-plus
bsam: []
resources:
  - RFSAM-RES-01
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

Civilian L-band satellite service (MSS) occupies roughly 1.5 to 1.6 GHz, and the two families you can realistically receive look completely different, which is why identifying the system comes before anything else. Iridium is a low-earth-orbit constellation using the 1616 to 1626.5 MHz band in both directions, with fast-moving spot beams and a bursty DQPSK TDMA/FDMA air interface, so its energy appears as brief flashes scattered across about 10.5 MHz of spectrum as beams sweep past, not as a steady carrier [lbandplan][griridium]. Inmarsat is geostationary, with user downlinks sitting lower, around 1525 to 1559 MHz, carrying continuous low-rate narrowband carriers you can tune once and leave: Classic Aero (the satellite datalink aircraft use for ACARS beyond VHF range) and STD-C (maritime EGC safety, SafetyNET, FleetNET) [jaero][lbandplan]. Immediately above these sits the GNSS band (1559 to 1610 MHz, GPS L1 at 1575.42 MHz), a separate wayfinder that must not be mistaken for a satcom carrier [lbandplan].

The practical consequence is that the capture chain forks on this one decision. Iridium is not tuned to a single carrier: you capture a wide slice of 1616 to 1626.5 MHz and let a burst detector find and demodulate each flash, which is what gr-iridium does before iridium-toolkit reassembles frames [griridium][iridiumtoolkit]. Inmarsat is the opposite: you identify one persistent carrier in the 1530s to 1540s MHz and run a soundcard-style demodulator on it, which is JAERO's or SatDump's job [jaero][satdump]. A survey that misclassifies the system (or wanders into the GNSS band) sends the whole later effort down the wrong tool path, so the Signal-presence step is to confirm which system is present, where, and that it is genuinely a satcom carrier.

Both downlinks are weak at the ground: an unpowered antenna typically shows nothing, so an active (powered) L-band patch with an LNA and the correct sky geometry is required, with the SDR bias-tee enabled to power it [jaero]. Iridium needs a clear upward view because its satellites cross overhead; Inmarsat needs a fixed aim at the geostationary satellite's azimuth and elevation.

The security relevance of merely detecting these downlinks is confidentiality. Much civilian satcom is carried unencrypted, so a passive listener who can identify a downlink can, at the next layers, often read its content: this is the exposure that satellite radio-link security research treats as a core problem [pavur2020sok]. Where cryptography does exist it has not always held: the GMR-1 and GMR-2 satphone stream ciphers were reverse-engineered and broken by Driessen and colleagues, GMR-1 as a proprietary variant of the GSM A5/2 cipher susceptible to a ciphertext-only attack [driessen2012]. The open tooling makes the exposure concrete without any cryptographic break: iridium-toolkit is representative of the public demonstrations that parts of the Iridium link (pager and some short-burst-data traffic) are in clear [iridiumtoolkit], and JAERO decodes Inmarsat Classic Aero and STD-C that are themselves unencrypted [jaero]. This control does not decode anything; it establishes that a downlink carrying such content is present, which is the precondition an eavesdropping assessment rests on.

> [!FLAG] the "much civilian satcom is unencrypted" framing: grounded here on driessen2012 (satphone ciphers broken), the satellite-security SoK [pavur2020sok], and the fact that iridium-toolkit and JAERO produce readable output with no key. The protocol wayfinder additionally cites a 2024 Ruhr-University Bochum study on unencrypted satellite links; a specific 2024 paper could not be independently located and verified during drafting, so it is deliberately omitted from references pending a review-pass check.

> [!FLAG] band edges and modulation: Iridium 1616 to 1626.5 MHz and Inmarsat 1525 to 1559 MHz are taken from the L-band frequency plan [lbandplan] and the Wayfinder facts; a primary ITU-R or national allocation table (and a primary spec for the exact STD-C modulation and symbol rate) should replace the encyclopedia citation at review. JAERO documents Classic Aero as 600/1200 bps MSK-like, demodulated like differentially encoded BPSK [jaero]; the precise STD-C constellation was not separately verified.

This is a receive-only, legally sensitive activity. Receiving may be lawful in your jurisdiction while decoding, divulging or retaining other parties' content is not, and some message types (distress and SafetyNET, SSAS) are especially sensitive. Work only on signals you are legally permitted to receive, on your own or authorised equipment, and do not record or divulge third-party content.

## Procedure

> Receive-only. No transmit step exists in this control. Before capturing, confirm you are legally permitted to receive the downlink in question and that you will not decode, record or divulge other parties' content. Use your own or authorised equipment and antennas.

1. Decide the target system first, because it sets the antenna and the capture width. Iridium (LEO, bursty, 1616 to 1626.5 MHz) needs an upward-facing active patch with a clear sky view and a wide capture; Inmarsat (geostationary, steady carriers, roughly 1525 to 1559 MHz) needs an active patch aimed at the satellite's azimuth and elevation and only a narrow window. Enable the SDR bias-tee so the antenna LNA is powered, or the weak downlink will not appear.

2. Survey the Inmarsat downlink for steady carriers. Tune a waterfall across the user-downlink range and look for persistent narrow lines in the 1530s to 1540s MHz:
   ```bash
   gqrx
   # In the GUI: set the device to your RTL-SDR v4, Input controls > enable "Bias tee",
   # tune to 1537.000 MHz, span a few MHz, and watch the waterfall.
   ```
   Expected: one or more thin, continuous vertical lines that persist over time (Inmarsat STD-C/Classic Aero carriers). A steady line that stays put as the display scrolls is a geostationary carrier, not noise. Note each carrier's exact centre frequency.

3. Survey the Iridium band for bursts. Retune to the Iridium downlink and widen the view; with an RTL-SDR you see only a ~2.4 MHz slice at a time, so step across the band (or use a HackRF for the full 10.5 MHz at once):
   ```bash
   # SDR++ or gqrx, bias tee on, antenna with clear overhead sky view:
   # centre 1621.25 MHz, maximum span your SDR allows.
   ```
   Expected: short-lived bursts flickering on and off at changing frequencies across 1616 to 1626.5 MHz as spot beams pass overhead, visibly different from Inmarsat's steady lines. Burst activity that comes and goes within seconds, scattered across the band, is the Iridium signature.

4. Rule out the GNSS band. Confirm the carriers you found are below 1559 MHz (Inmarsat) or in 1616 to 1626.5 MHz (Iridium), and that you are not looking at a GNSS signal in 1559 to 1610 MHz (GPS L1 is 1575.42 MHz). If a "carrier" sits near 1575.42 MHz it is almost certainly GNSS, covered by the GNSS wayfinder (/RFSAM/wayfinder/gnss), not satcom.

5. Optionally confirm the structure (still receive-only) by handing a short capture to the matching front end, to verify the signal really is what the waterfall suggested rather than to decode third-party content. For Iridium, feed wideband I/Q through gr-iridium's `iridium-extractor` and glance at whether frames are detected:
   ```bash
   iridium-extractor -D 4 --multi-frame examples/hackrf.conf | head
   ```
   Expected: lines of detected raw Iridium frames (RAW ... with timestamps and centre frequencies), confirming genuine Iridium bursts. For Inmarsat, point JAERO or SatDump at one identified carrier and confirm it locks and reports a valid STD-C/Aero signal. Treat any decoded content as sensitive and do not retain third-party messages.

6. Record the presence finding: for each system, whether a downlink was detected, its centre frequency and the classification evidence (bursts vs steady carrier), the antenna and geometry used, and the noise floor / signal strength. A thin or absent picture should be recorded as a site/geometry/antenna condition (weak L-band signal, poor sky view, LNA not powered), not as an all-clear that no satcom is present.

## Field case

An illustrative passive survey; the values below are placeholders for the operator's own authorised run and must not be presented as measured results. Setup: an RTL-SDR Blog V4 with its bias-tee enabled feeding an active L-band patch antenna, [FILL: Iridium = clear upward sky view / Inmarsat = aimed at azimuth AAA deg, elevation EE deg], gqrx and SDR++ for the waterfall. Receive-only; nothing transmitted. The operator confirmed [FILL: the legal basis for receiving these downlinks at this location].

Inmarsat survey: tuned around 1537 MHz, the waterfall showed [FILL: number] steady narrow carriers at [FILL: centre frequencies, e.g. 1537.70 MHz], persisting without drift across [FILL: duration] of observation, consistent with geostationary Inmarsat carriers rather than noise.

Iridium survey: tuned around 1621 MHz, [FILL: describe burst activity observed, e.g. frequent short bursts flashing across 1618 to 1626 MHz over a NN second overhead pass / none seen in this window]. With the RTL-SDR's ~2.4 MHz window the band was swept in [FILL: number] steps; [FILL: a HackRF was/was not used for full-band view].

GNSS cross-check: confirmed the identified carriers sat [FILL: below 1559 MHz / in 1616 to 1626.5 MHz] and that nothing near 1575.42 MHz was being mistaken for a satcom carrier.

Optional structure confirmation: [FILL: iridium-extractor reported detected RAW frames, yes/no / JAERO locked on the 1537.70 MHz carrier and reported a valid STD-C signal, yes/no]. No third-party message content was recorded. The 1537 MHz and 1621 MHz tuning points are representative starting frequencies for the two systems, used here as a reproducible survey recipe, not as a captured observation; every bracketed field is left for the operator's real run.

## Remediation

Signal presence is a property of the air interface, so there is nothing for a receiver-side tester to "fix"; the remediation is for the parties who rely on these downlinks and assume nobody is listening.

- **Developer (of systems that send over civilian satcom):** do not treat the satellite link as a confidential channel. Because the downlink is a detectable, often unencrypted broadcast, apply end-to-end application-layer encryption to anything sensitive before it is handed to the Aero/STD-C/Iridium bearer, rather than relying on the link being obscure or hard to receive [pavur2020sok][driessen2012]. Where a protected bearer is used, prefer current cryptography: the legacy satphone stream ciphers (GMR-1/GMR-2) are broken [driessen2012].

- **Integrator (maritime, aviation, fleet and IoT platforms):** inventory what your assets actually transmit over L-band satcom and classify it for confidentiality. Position reports, vessel/aircraft identity, operational free-text and safety messaging are readable off the air by a passive listener once the downlink is identified, so treat the bearer as public and add protection at a layer you control.

- **Operator / asset owner:** assume any civilian L-band downlink you depend on can be received and characterised by a third party within the footprint, and that unencrypted content on it is readable. Where that content is sensitive, require an encrypted service or an end-to-end layer, and understand which of your messages (for example SSAS or distress-adjacent traffic) are especially exposed.

- **Tester (this control):** keep it strictly receive-only and within the law. Receiving may be permitted while decoding, divulging or retaining other parties' content is not; do not record third-party messages, work on your own or authorised traffic, and confirm the legal basis for reception at your location before you begin.
