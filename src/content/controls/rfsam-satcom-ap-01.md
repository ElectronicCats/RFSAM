---
id: RFSAM-SATCOM-AP-01
title: Sensitivity of intercepted content (privacy/safety)
protocol: SATCOM
layer: AP
criticality: medium
applicability:
  - SATCOM
  - Inmarsat Classic Aero
  - Inmarsat STD-C
  - Iridium
deferred: false
objective: >-
  Determine, on civil satcom downlink traffic you are legally permitted to
  receive, whether the application messages these links carry (Inmarsat Classic
  Aero / satellite ACARS content, Inmarsat STD-C EGC safety and fleet messaging,
  and Iridium paging / short-burst-data) are transported in cleartext and expose
  identity, position, operational or safety-relevant content to a passive
  receiver, and whether the relying application adds any end-to-end
  confidentiality of its own. Receive-only analysis.
intro: >-
  Civil L-band satcom carries aircraft, vessel and messaging application data,
  and much of it is unencrypted, so the finding at the application layer is not a
  break but a disclosure: what a passive listener can simply read. This control
  decodes the downlink you are permitted to receive and assesses how sensitive
  the recovered plaintext is. It is LEGALLY SENSITIVE and receive-only. In many
  jurisdictions receiving may be lawful while decoding, retaining or divulging
  other parties' content is not, so it is performed only on your own or
  authorised test traffic, with permission, and with nothing transmitted.
prerequisites:
  hardware:
    - 'A receive-only SDR that reaches L-band: RTL-SDR Blog V4 (tunes to about 1.766 GHz, covering the whole civil satcom range) for Inmarsat carriers, or a HackRF One / USRP for wideband Iridium burst capture. An active (powered) L-band patch antenna with a clear sky view (geostationary-pointed for Inmarsat, upward-facing for Iridium) and the bias-tee enabled to power its LNA. Nothing transmits.'
  software:
    - 'JAERO (Inmarsat Classic Aero and STD-C), SatDump (Inmarsat STD-C pipeline), gr-iridium plus iridium-toolkit (Iridium bursts to paging / SBD), and optionally acarsdec to correlate the terrestrial VHF ACARS link. A waterfall viewer (gqrx or SDR++) to find and centre the carrier.'
  signal:
    freq: 'Inmarsat Classic Aero and STD-C user downlinks roughly 1518 to 1559 MHz (carriers commonly in the 1530s to 1545 MHz, satellite and region dependent); Iridium 1616 to 1626.5 MHz. The neighbouring GNSS band (1559 to 1610 MHz, GPS L1 at 1575.42 MHz) is a separate wayfinder, not this one.'
    bandwidth: 'Inmarsat STD-C and Classic Aero are narrow per-carrier signals (a few kHz to tens of kHz) you tune and sit on; Iridium energy is spread as brief bursts across the 10.5 MHz band, so full-band capture needs a wideband SDR.'
    modulation: 'Inmarsat Classic Aero and STD-C are continuous BPSK/QPSK carriers at modest symbol rates; Iridium is short DQPSK bursts on a TDMA/FDMA grid.'
  skill: intermediate
attacks:
  - name: Cleartext satellite ACARS / Classic Aero content disclosure
    refs:
      - smith2018acars
      - smith2017econcrypto
      - jaero
    impact: >-
      A passive listener recovers aircraft datalink content carried over
      satellite beyond VHF range: ICAO / registration and flight identifiers,
      CPDLC and ADS-C position reports, and free-text operational and, in cases,
      personal messages, undermining location privacy for the aircraft and
      everyone communicating with it.
    preconditions: >-
      Reception of an Inmarsat Classic Aero carrier the listener is permitted to
      receive, and a decoder (JAERO). Most ACARS, including over satellite, is
      sent with no application-layer encryption; where operators use cipher
      options they are frequently weak or inconsistently applied.
    summary: >-
      Satellite ACARS is readable with an open decoder; the documented privacy
      analyses treat this cleartext as a location-privacy and operational-secrecy
      exposure rather than a cryptographic break.
  - name: STD-C EGC / fleet and safety message disclosure
    refs:
      - pavur2020vsat
      - jaero
    impact: >-
      STD-C EGC traffic (SafetyNET navigational and weather warnings, FleetNET
      fleet messaging, and SSAS / distress-adjacent alerting) is recovered in
      clear, revealing vessel identity, position-linked safety messaging and, in
      sensitive cases, security-alert traffic to a passive receiver.
    preconditions: >-
      Reception of an Inmarsat STD-C carrier the listener is permitted to
      receive, and a decoder (JAERO or SatDump). The maritime safety messaging is
      broadcast without confidentiality by design.
    summary: >-
      The maritime safety and fleet channel is open to anyone with an L-band
      receiver; the maritime-satcom interception literature frames the plaintext
      as a confidentiality and safety exposure.
  - name: Iridium paging / short-burst-data content disclosure
    refs:
      - ccc2014iridium
      - iridiumtoolkit
    impact: >-
      Parts of the Iridium link, notably the paging (ring-alert) channel and some
      short-burst-data traffic, carry message content and device telemetry that a
      passive receiver can reassemble, exposing whatever the sending application
      assumed was private.
    preconditions: >-
      Wideband Iridium capture the listener is permitted to receive, a burst
      front end (gr-iridium) and a frame parser (iridium-toolkit). The exposed
      traffic is what is genuinely in the clear; this is not an encryption break.
    summary: >-
      The public Iridium pager demonstrations are representative: where the link
      is unencrypted, open tools reassemble the plaintext, so the finding is the
      sensitivity of what is readable.
references:
  - key: smith2018acars
    title: Undermining Privacy in the Aircraft Communications Addressing and Reporting System (ACARS)
    authors: 'M. Smith, D. Moser, M. Strohmeier, V. Lenders, I. Martinovic'
    venue: 'Proceedings on Privacy Enhancing Technologies (PoPETs) 2018(3)'
    year: 2018
    url: 'https://petsymposium.org/popets/2018/popets-2018-0023.php'
    type: paper
  - key: smith2017econcrypto
    title: 'Economy Class Crypto: Exploring Weak Cipher Usage in Avionic Communications via ACARS'
    authors: 'M. Smith, D. Moser, M. Strohmeier, V. Lenders, I. Martinovic'
    venue: 'Financial Cryptography and Data Security (FC 2017), LNCS 10322, Springer'
    year: 2017
    url: 'https://link.springer.com/chapter/10.1007/978-3-319-70972-7_15'
    type: paper
  - key: pavur2020vsat
    title: 'A Tale of Sea and Sky: On the Security of Maritime VSAT Communications'
    authors: 'J. Pavur, D. Moser, M. Strohmeier, V. Lenders, I. Martinovic'
    venue: IEEE Symposium on Security and Privacy (S&P) 2020
    year: 2020
    url: 'https://ora.ox.ac.uk/objects/uuid:92566006-9d2d-4696-b678-7125c802e36c'
    type: paper
  - key: driessen2012gmr
    title: "Don't Trust Satellite Phones: A Security Analysis of Two Satphone Standards"
    authors: 'B. Driessen, R. Hund, C. Willems, C. Paar, T. Holz'
    venue: IEEE Symposium on Security and Privacy (S&P) 2012
    year: 2012
    url: 'https://www.ieee-security.org/TC/SP2012/papers/4681a128.pdf'
    type: paper
  - key: ccc2014iridium
    title: Iridium Pager Hacking
    authors: 'Sec (S. Zehl), Schneider'
    venue: 31st Chaos Communication Congress (31C3)
    year: 2014
    url: 'https://media.ccc.de/v/31c3_-_6236_-_en_-_saal_1_-_201412281645_-_iridium_pager_hacking_-_sec_-_schneider'
    type: talk
  - key: iridiumtoolkit
    title: 'iridium-toolkit: tools to parse Iridium frames'
    authors: muccc (Munich CCC)
    venue: GitHub
    year: 2026
    url: 'https://github.com/muccc/iridium-toolkit'
    type: tool
  - key: jaero
    title: 'JAERO: Inmarsat Classic Aero and STD-C decoder'
    authors: Jonti (jontio)
    venue: GitHub
    year: 2024
    url: 'https://github.com/jontio/JAERO'
    type: tool
tools:
  - rtl-sdr-v4
  - hackrf-one
  - gqrx
  - jaero
  - satdump
  - gr-iridium
  - iridium-toolkit
  - acarsdec
bsam: []
resources:
  - RFSAM-RES-01
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

Civil L-band satcom is a set of application-bearing downlinks, and at the application layer the asset is the decoded message, not the radio. Two families dominate what an open receiver can decode. Inmarsat (geostationary) carries Classic Aero, the satellite datalink aircraft use for ACARS beyond VHF range, and STD-C, the maritime Enhanced Group Call (EGC) service (SafetyNET navigational and weather warnings, FleetNET fleet messaging, and Ship Security Alert System traffic). Iridium (low earth orbit) carries voice, paging (ring-alert) and short-burst-data. The link layer that recovers these messages is covered by RFSAM-SATCOM-LL-01 (/RFSAM/controls/rfsam-satcom-ll-01); this control assesses the sensitivity of the recovered content and the sending system's assumption that nobody is listening.

The reason the application layer is where the exposure becomes concrete is that much of this traffic is carried without confidentiality. The ACARS datalink, including over satellite, is predominantly unencrypted, and the privacy analysis of more than two million ACARS messages concluded that current usage weakens location privacy for every aviation stakeholder group examined, recovering aircraft identity, position and free-text operational and in cases personal content [smith2018acars]. Where operators do apply a cipher, a study of avionic ACARS cipher usage found the protection weak and inconsistently applied rather than a sound end-to-end layer [smith2017econcrypto]. On the maritime side, the demonstration that low-cost consumer satellite equipment intercepts plaintext from operational maritime satcom frames the exposure as a confidentiality and privacy problem of the content itself, not of the radio link [pavur2020vsat]. STD-C EGC is broadcast safety messaging with no confidentiality by design, so JAERO and SatDump recover it directly [jaero]. For Iridium, the public pager demonstrations showed that the paging channel and parts of short-burst-data are carried in the clear and reassemble into readable messages with open tools [ccc2014iridium][iridiumtoolkit].

The wider research corpus is a north for what to check, not a claim that this is novel: satphone voice on the GMR-1 / GMR-2 standards used stream ciphers that academic work recovered, establishing that civil satcom confidentiality has long been weak or absent [driessen2012gmr]. The practical application-layer question for any system that relies on these links is therefore not key recovery but disclosure: is identity, position, operational or safety-critical content readable off the air, does the operator assume the satellite path is private when it is not, and would an application-layer (end-to-end) confidentiality layer be appropriate.

> [!FLAG] STD-C EGC specificity: [pavur2020vsat] is a maritime satcom interception study of VSAT (Ku-band broadband), which establishes the general plaintext-exposure thesis for operational maritime satcom but is not an STD-C (Inmarsat-C, L-band) measurement; the STD-C cleartext claim here rests on the service being unencrypted EGC broadcast and on the open decoders recovering it [jaero]. A reviewer should confirm an STD-C-specific primary source or soften the attribution.

> [!FLAG] satellite-vs-VHF ACARS cipher scope: [smith2018acars] and [smith2017econcrypto] analyse ACARS across links including satellite; a reviewer should confirm the cleartext/weak-cipher findings are reported specifically for the satellite (Classic Aero) link and not only the terrestrial VHF and HF links before promotion.

## Procedure

> Receive-only throughout, and legally sensitive. Nothing here transmits. In many jurisdictions receiving a signal may be lawful while decoding, retaining or divulging another party's content is not; some message types (SafetyNET distress, SSAS) are especially sensitive. Run this only on your own or authorised test traffic, with explicit permission, on your own equipment and antenna, and do not retain or divulge third-party content. Confirm you are on the satcom carriers and not the neighbouring GNSS band before decoding.

1. Confirm the service and centre a carrier (RFSAM-SATCOM-SP-01, /RFSAM/controls/rfsam-satcom-sp-01). On a waterfall, Inmarsat STD-C and Classic Aero appear as steady narrow carriers in the 1530s to 1545 MHz region; Iridium appears as brief bursts flickering across 1616 to 1626.5 MHz.
   ```bash
   gqrx
   # tune the SDR to the Inmarsat carrier (region/satellite dependent, commonly 1537 to 1545 MHz),
   # enable the bias-tee to power the active L-band patch, confirm a steady narrow carrier
   ```
   Expected: a persistent narrow line you can centre (Inmarsat), or scattered bursts (Iridium). A flat floor usually means an antenna/bias-tee/pointing problem, not an empty sky.

2. Decode Inmarsat Classic Aero (satellite ACARS) with JAERO and read the application content. Feed JAERO the tuned carrier (from an SDR via a virtual audio device, or from SDR++/gqrx audio out), select the Aero mode and the carrier's symbol rate:
   ```text
   JAERO: Input = soundcard/UDP from the SDR, Mode = Aero (e.g. 600/1200 bps C-channel),
          centre on the tuned carrier; decoded ACARS messages appear in the log pane
   ```
   Expected: ACARS frames with aircraft registration / ICAO address, flight identifier, message label, and the payload (ADS-C or CPDLC position reports, or free-text operational messages) [jaero][smith2018acars]. Record which fields are readable and whether any are enciphered.
   > [!FLAG] JAERO is primarily a GUI tool and the exact mode/symbol-rate selection and the carrier frequency are satellite and region dependent; the invocation above is schematic. Confirm the current JAERO controls and the active carrier for your satellite before relying on the steps.

3. Decode Inmarsat STD-C EGC with JAERO or SatDump and inspect the safety/fleet messaging. With SatDump from recorded or live baseband:
   ```bash
   satdump inmarsat_stdc_dc baseband capture.cf32 ./out --samplerate 2.048e6 --baseband_format cf32
   ```
   Expected: decoded EGC messages (SafetyNET navigational/weather warnings, FleetNET fleet messages, and any SSAS/distress-adjacent traffic) with addressing and, where present, vessel identity and position-linked content [jaero]. Note the sensitivity class of each message type seen.
   > [!FLAG] SatDump pipeline name and parameters: the STD-C pipeline identifier (shown here as `inmarsat_stdc_dc`) and the sample-rate / baseband-format flags vary by SatDump version; confirm against `satdump --help` and the installed pipelines list before running, and treat the command as representative.

4. Decode Iridium paging / SBD. Capture wideband L-band I/Q (RFSAM-RES-01), run the gr-iridium burst extractor, then reassemble with iridium-toolkit:
   ```bash
   iridium-extractor -D 4 hackrf.conf > output.bits
   iridium-parser.py output.bits > output.parsed
   reassembler.py -i output.parsed -m page
   ```
   Expected: reassembled ring-alert/paging output and, where the traffic is unencrypted, pager/SBD message content [ccc2014iridium][iridiumtoolkit]. Record what message content, if any, is readable versus enciphered.
   > [!FLAG] exact iridium-toolkit invocation: the `iridium-extractor` config, the parser output and the `reassembler.py -m` mode names (e.g. the paging mode flag) should be confirmed against the current muccc/iridium-toolkit README; the commands above are the documented shape, not a verified run in this environment.

5. (Optional) Correlate with the terrestrial VHF ACARS link using acarsdec, to show the same aircraft's datalink exposed on two paths:
   ```bash
   acarsdec -o 1 -r 0 131.550 131.725 131.825
   ```
   Expected: VHF ACARS messages (around 131 MHz) for the same aircraft seen on the satellite link, useful to demonstrate the breadth of the cleartext exposure. acarsdec decodes the VHF link only, not the L-band satellite carrier.

6. Record the application-layer finding: for each service decoded, what categories of content were readable (identity, position, operational free text, safety/distress, personal data), whether any application-layer encryption was present, and the sensitivity to the relying operator. The finding is the pair (content X was recoverable in clear) and (the sending system assumed that path was private).

## Field case

An illustrative receive-only walkthrough; the bracketed `[FILL: ...]` values are placeholders for the operator's own authorised capture and must not be presented as measured observations. Setup: an active L-band patch pointed at [FILL: Inmarsat satellite / sky sector], RTL-SDR Blog V4 with bias-tee on, into JAERO/SatDump; a separate HackRF One with an upward-facing patch for Iridium bursts into gr-iridium. Receive-only, explicit authorisation on file, nothing transmitted, no third-party content retained.

- Inmarsat Classic Aero. JAERO on the tuned carrier logged [FILL: count] ACARS messages over [FILL: minutes]; readable fields observed were [FILL: e.g. registration, flight id, ADS-C position, free-text], enciphered fields [FILL: none / which]. The point made tangible: an aircraft's datalink content was readable from a geostationary downlink with a patch antenna and open software, consistent with the documented ACARS location-privacy exposure [smith2018acars].
- Inmarsat STD-C EGC. SatDump recovered [FILL: count] EGC messages, of which [FILL: count] were SafetyNET and [FILL: count] FleetNET, exposing [FILL: vessel identity / position-linked safety content / SSAS]. Sensitivity class: [FILL].
- Iridium paging. gr-iridium plus iridium-toolkit reassembled [FILL: count] paging frames; readable content [FILL: yes/no and what], consistent with the public pager demonstrations that parts of the link are unencrypted [ccc2014iridium].

The sensitivity assessment, not a raw message dump, is the deliverable: which content categories are exposed and to whom they matter. Every bracketed field is left for the operator's real, authorised run; no captured values are asserted here.

## Remediation

Confidentiality at the application layer cannot be retrofitted onto the radio, so remediation is about not sending sensitive content in clear over a broadcast satellite path and about treating a received feed as untrusted [smith2018acars][pavur2020vsat].

- Developer (application / datalink software). Do not assume the satellite link provides confidentiality. Apply end-to-end application-layer encryption and integrity to any identity, position, operational or personal content before it enters the satcom path, and prefer vetted ciphers over the weak or optional schemes found in avionic ACARS usage [smith2017econcrypto]. Classify message types so safety/distress and personal content are never emitted in clear.
- Integrator (fleet / airline / vessel operator). Inventory what your satcom-borne messaging actually exposes: treat Classic Aero ACARS, STD-C fleet messaging and Iridium SBD as readable by any receiver in the satellite's footprint, and route sensitive content through an encrypted application layer or a different channel. Where a safety service (SafetyNET, SSAS) is broadcast in clear by design, minimise the sensitive detail carried and do not rely on it for confidentiality [pavur2020vsat].
- Operator / asset owner. Assume the downlink is public: anything sent over civil L-band satcom without application encryption should be assumed readable by a passive listener, as the research corpus from satphone-cipher breaks to maritime VSAT interception has shown [driessen2012gmr][pavur2020vsat]. Set policy so operational and personal data are not committed to an unencrypted satcom path, and periodically assess what your own traffic leaks.
- Assessor (this control). Keep it receive-only and lawful: receive only what you are permitted to, decode only your own or authorised test traffic, and do not retain or divulge third-party content, which can be unlawful regardless of how readable it is. The finding is the sensitivity of the exposure, not the captured messages themselves.
