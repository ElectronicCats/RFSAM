---
id: RFSAM-SATCOM-CR-01
title: Cryptographic posture of the civil L-band services
protocol: SATCOM
layer: CR
criticality: medium
applicability:
  - Thuraya satphone (GMR-1)
  - Inmarsat satphone (GMR-2)
  - Inmarsat STD-C
  - Inmarsat Classic Aero
  - Iridium
deferred: false
objective: >-
  Determine, receive-only, the cryptographic posture of each civil L-band
  satcom service an asset relies on: whether the service carries any cipher at
  all, and where a cipher does exist (satphone voice on the GMR-1 and GMR-2
  stream ciphers) whether it is a published, academically broken design. The
  result is a posture inventory that separates the services relying on no
  confidentiality from the services relying on confidentiality that is known to
  be weak. No key recovery and no decryption of third-party traffic.
intro: >-
  At the cryptographic layer the civil L-band satcom story is short and
  uncomfortable: most of the services carry no cipher at all, and the one place
  a cipher does exist (satphone voice) uses stream ciphers that academic work
  reverse engineered and broke over a decade ago. This control does not break
  anything. It records the posture: which services an asset depends on, whether
  each carries encryption, and, where it does, whether that encryption is a
  known-broken design that should be treated as effectively absent against a
  capable adversary. It is RECEIVE-ONLY and legally sensitive. No key is
  recovered and no third-party traffic is decrypted; the deliverable is the
  posture assessment, not recovered keystream, keys or content.
prerequisites:
  hardware:
    - 'A receive-only SDR that reaches L-band: an RTL-SDR Blog V4 (tunes to about 1.766 GHz, covering the whole civil satcom range) for a single Inmarsat carrier, or a HackRF One / USRP for wideband Iridium burst capture. An active (powered) L-band patch antenna with a clear sky view (geostationary-pointed for Inmarsat, upward-facing for Iridium), bias-tee enabled. Nothing transmits.'
  software:
    - 'The clear-decode chain, used here only to establish presence or absence of a cipher: JAERO and SatDump (Inmarsat Classic Aero and STD-C), gr-iridium plus iridium-toolkit (Iridium bursts), and a waterfall viewer (gqrx or SDR++) to identify carriers. No decryption tool is used or needed; none is offered for the civil GMR voice ciphers, and recovering keys is out of scope.'
  signal:
    freq: 'Inmarsat user downlinks roughly 1518 to 1559 MHz (Classic Aero and STD-C carriers in the 1530s to 1545 MHz); Iridium 1616 to 1626.5 MHz; satphone voice (Thuraya GMR-1, Inmarsat GMR-2) in the same civil L-band family. The neighbouring GNSS band (1559 to 1610 MHz, GPS L1 at 1575.42 MHz) is a separate methodology.'
    bandwidth: 'Inmarsat STD-C and Classic Aero are narrow per-carrier signals; Iridium energy is spread as brief bursts across the 10.5 MHz band, so full-band capture needs a wideband SDR.'
    modulation: 'Inmarsat Classic Aero and STD-C are continuous BPSK/QPSK carriers; Iridium is short DQPSK bursts on a TDMA/FDMA grid; GMR satphone voice uses the GMR-1 and GMR-2 stream ciphers over the GEO-Mobile Radio air interface.'
  skill: advanced
attacks:
  - name: GMR-1 voice cipher is a broken A5/2 variant
    refs:
      - driessen2012satphone
    impact: >-
      Satphone voice protected by the GMR-1 cipher (the GEO-Mobile Radio
      standard used by Thuraya) is not meaningfully confidential: the cipher is
      a proprietary variant of the GSM A5/2 algorithm, so the known
      ciphertext-only A5/2 cryptanalysis carries over and recovers the keystream
      without known plaintext. A service that treats GMR-1 encryption as
      protection is relying on confidentiality that is broken by design.
    preconditions: >-
      The finding is cryptanalytic and was established from reverse-engineered
      Thuraya firmware; this control does not reproduce the attack. Assessing the
      posture needs only identification of the service as GMR-1 voice, not any
      recovered key or decrypted call.
    summary: >-
      Academic reverse engineering showed GMR-1's voice cipher is a proprietary
      A5/2 variant (four LFSRs clocked by a single register) with an average
      ciphertext-only break near 2^32 steps, representative of how weak civil
      satphone voice confidentiality is.
  - name: GMR-2 voice cipher broken, now in real time
    refs:
      - driessen2012satphone
      - hu2017gmr2
    impact: >-
      Satphone voice protected by the GMR-2 cipher (the GEO-Mobile Radio
      standard used by Inmarsat satphones) is likewise not confidential against
      a capable adversary. The original analysis recovered the 64-bit session
      key with a known-plaintext attack; a later inversion attack reduced key
      recovery to roughly 0.02 seconds from a single frame of keystream, so the
      cipher offers no practical protection.
    preconditions: >-
      Both results are published cryptanalysis, not steps run here. Posture
      assessment needs only identification of the service as GMR-2 voice; no key
      recovery or call decryption is performed or in scope.
    summary: >-
      GMR-2 is an entirely new proprietary design that was broken shortly after
      being reverse engineered and later reduced to real-time key recovery,
      representative of civil satphone voice confidentiality that is effectively
      absent.
  - name: No cipher on the open civil services (posture of absence)
    refs:
      - jedermann2026iridium
      - driessen2012satphone
    impact: >-
      The services most commonly received (Inmarsat STD-C EGC safety and fleet
      messaging, Inmarsat Classic Aero satellite ACARS, and the Iridium
      signalling, paging and short-burst-data channels) carry no link-layer or
      application cipher at all, so the cryptographic posture for them is simply
      "none": there is no key to assess because confidentiality was never
      applied.
    preconditions: >-
      Confirmed receive-only by observing that the open decoders yield readable
      framing and messages with no key step, on traffic the assessor is
      permitted to receive. This is presence/absence testing, not a break.
    summary: >-
      The systematic Iridium radio-link measurement reports nearly all of its
      signalling and radio protocols in use lack encryption, and the broader
      satphone-security corpus establishes that civil satcom confidentiality has
      long been weak or absent, so the posture for these services is a documented
      absence of cryptography.
references:
  - key: driessen2012satphone
    title: 'Don''t Trust Satellite Phones: A Security Analysis of Two Satphone Standards'
    authors: 'B. Driessen, R. Hund, C. Willems, C. Paar, T. Holz'
    venue: IEEE Symposium on Security and Privacy (S&P) 2012
    year: 2012
    url: 'https://www.ieee-security.org/TC/SP2012/papers/4681a128.pdf'
    type: paper
  - key: hu2017gmr2
    title: A Real-time Inversion Attack on the GMR-2 Cipher Used in the Satellite Phones
    authors: 'J. Hu, R. Li, C. Tang'
    venue: 'IACR Cryptology ePrint Archive, Report 2017/655'
    year: 2017
    url: 'https://eprint.iacr.org/2017/655'
    type: paper
  - key: jedermann2026iridium
    title: Systematic Security Analysis of the Iridium Satellite Radio Link
    authors: 'E. Jedermann, P. Kulpinski, M. Strohmeier, V. Lenders, J. Schmitt'
    venue: arXiv preprint (cs.CR)
    year: 2026
    url: 'https://arxiv.org/abs/2603.12062'
    type: paper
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
  - key: griridium
    title: 'gr-iridium: GNU Radio Iridium burst detector and demodulator'
    authors: muccc (Munich CCC)
    venue: GitHub
    year: 2026
    url: 'https://github.com/muccc/gr-iridium'
    type: tool
  - key: iridiumtoolkit
    title: 'iridium-toolkit: decode and analyse Iridium frames'
    authors: muccc (Munich CCC)
    venue: GitHub
    year: 2026
    url: 'https://github.com/muccc/iridium-toolkit'
    type: tool
tools:
  - rtl-sdr-v4
  - hackrf-one
  - gqrx
  - jaero
  - satdump
  - gr-iridium
  - iridium-toolkit
bsam: []
resources:
  - RFSAM-RES-01
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

The cryptographic layer of civil L-band satcom resolves into two categories, and the assessment is to place each service an asset relies on into the right one. The first category, and by far the larger, is "no cipher". The services most commonly received, Inmarsat STD-C enhanced-group-call (SafetyNET and FleetNET), Inmarsat Classic Aero (satellite ACARS), and the Iridium signalling, paging and short-burst-data channels, apply no link-layer or application confidentiality, which is why the open decoders reassemble them into readable messages with no key step at all. The link-layer framing that recovers them is covered by RFSAM-SATCOM-LL-01 (/RFSAM/controls/rfsam-satcom-ll-01) and the sensitivity of the recovered content by RFSAM-SATCOM-AP-01 (/RFSAM/controls/rfsam-satcom-ap-01); what this control adds is the cryptographic verdict, which for these services is simply that there is no cipher to assess. The systematic measurement study of the Iridium radio link reports from a month-long dataset that nearly all of the signalling and radio communication protocols currently in use lack encryption [jedermann2026iridium].

The second category is the one place civil L-band actually carries a cipher: satphone voice. The GEO-Mobile Radio (GMR) standards define two incompatible air interfaces, and each enciphers voice with a proprietary stream cipher that was never published. GMR-1 is used by Thuraya and GMR-2 by Inmarsat satphones. Neither cipher was designed in the open, and both were recovered by reverse engineering handset firmware and then broken. GMR-1's cipher turned out to be a proprietary variant of the GSM A5/2 algorithm (four LFSRs whose clocking is driven by a single register), so the long-known ciphertext-only A5/2 cryptanalysis carries straight over, with an average complexity near 2^32 steps and no need for known plaintext [driessen2012satphone]. GMR-2 is an entirely new design, broken in the same work by a known-plaintext attack that recovers the 64-bit session key [driessen2012satphone]; a later inversion attack reduced that to roughly 0.02 seconds of computation from a single frame of keystream, which for assessment purposes means the cipher offers no meaningful protection at all [hu2017gmr2].

The practical point of a cryptographic posture assessment is therefore not key recovery. There is no turnkey open tool for decrypting live civil satcom voice, recovering keys is a research-grade and jurisdiction-sensitive activity, and this control explicitly does none of it. The point is classification: for each service the asset depends on, is there a cipher, and if so is it one of the published-broken GMR designs that should be treated as effectively unencrypted against a capable adversary. A posture of "GMR-1 voice encryption" or "GMR-2 voice encryption" is a finding, not reassurance, because the confidentiality those labels imply was broken over a decade ago. The wider corpus from the satphone cipher breaks onward is a north for what to check against current advisories, not a claim of novelty and not a licence to intercept or decrypt anyone's traffic.

> [!FLAG] Mapping of standard to operator (GMR-1 to Thuraya, GMR-2 to Inmarsat satphones) and the A5/2-variant characterisation of GMR-1 are taken from the Driessen et al. analysis and corroborating summaries [driessen2012satphone]; a reviewer should confirm the current handset and service mapping, which can change with newer satphone generations, before relying on a specific device's cipher posture.

> [!FLAG] The real-time GMR-2 inversion attack is cited from IACR Cryptology ePrint Archive Report 2017/655 [hu2017gmr2]; the ePrint page returned HTTP 403 to automated fetch in this environment, but the report id, authors and the "about 0.02 seconds from a single frame" result are corroborated by multiple independent secondary sources. A reviewer with browser access should open 2017/655 directly to confirm the primary before promotion.

> [!FLAG] The "no cipher" verdict for Inmarsat STD-C and Classic Aero rests on those services being unencrypted by design and on the open decoders recovering them with no key step [jaero][satdump]; a peer-reviewed confidentiality study specific to L-band STD-C/Aero was not located, so the absence-of-cipher posture for the Inmarsat side should be confirmed by a reviewer rather than treated as independently measured here.

## Procedure

> Receive-only throughout, and legally sensitive. Nothing here transmits, no key is recovered, and no third-party traffic is decrypted. In many jurisdictions receiving a signal may be lawful while decoding, retaining or divulging another party's content is not, and satphone voice in particular must not be decrypted. Work only on your own or authorised test equipment and traffic, with explicit permission. The output is a posture inventory, not captured content.

1. Build the service list first. From Identify and Survey (RFSAM-SATCOM-IG-01, /RFSAM/controls/rfsam-satcom-ig-01; RFSAM-SATCOM-SP-01, /RFSAM/controls/rfsam-satcom-sp-01), list the civil L-band services the assessed asset actually depends on, and for each record its cryptographic standard: Inmarsat STD-C, Inmarsat Classic Aero and the Iridium signalling/paging/SBD channels carry no cipher; satphone voice carries a cipher, GMR-1 for Thuraya handsets and GMR-2 for Inmarsat handsets. Confirm you are on the satcom carriers and not the neighbouring GNSS band before proceeding.

2. For the open services, confirm the "no cipher" posture empirically and receive-only, on traffic you are permitted to receive. Run the clear-decode chain and show it yields readable output with no key step. For Inmarsat:
   ```bash
   # Inmarsat STD-C via SatDump (clear decode confirms there is no cipher to assess)
   satdump inmarsat_stdc_dc baseband capture.cf32 ./out --samplerate 2.048e6 --baseband_format cf32
   ```
   Expected: STD-C EGC messages (SafetyNET, FleetNET) appear decoded with no decryption stage reported. JAERO decoding Classic Aero behaves the same way for satellite ACARS. A decoder that emits plaintext directly is the evidence that there is no link or application cipher on that service [jaero][satdump].
   > [!FLAG] The SatDump pipeline name (`inmarsat_stdc_dc`) and the sample-rate / baseband-format flags vary by SatDump version; confirm against `satdump --help` and the installed pipelines list, and treat the command as representative.

3. For Iridium, confirm the signalling and paging channels carry no cipher. Capture wideband L-band I/Q (RFSAM-RES-01), demodulate the bursts and parse the frames:
   ```bash
   iridium-extractor -D 4 examples/hackrf.conf > output.bits
   python3 iridium-parser.py -p output.bits > output.parsed
   ```
   Expected: parsed frames tagged by type (for example `IRA` ring-alert, `IBC` broadcast) with no decryption step, consistent with the measurement finding that nearly all Iridium signalling lacks encryption [jedermann2026iridium][griridium][iridiumtoolkit]. Record the services as posture "none".

4. For satphone voice, classify the cipher posture by standard identification, WITHOUT decryption. Determine from the service and handset whether the asset uses GMR-1 (Thuraya) or GMR-2 (Inmarsat) voice, and record the matching cryptographic verdict from the literature: GMR-1 voice is a broken A5/2 variant [driessen2012satphone], GMR-2 voice is a broken proprietary design now subject to real-time key recovery [driessen2012satphone][hu2017gmr2]. This step is documentation and mapping; it involves no air action, no key recovery and no call decryption. There is no open decryptor in this methodology and none is used.

5. Record the empirical distinction between "no cipher" and "cipher present but broken" without breaking anything. On a GMR voice carrier the clear decoders used in steps 2 and 3 do not yield readable content, whereas on STD-C/Aero/Iridium they do: the presence of a cipher is observable as the absence of cleartext through the open chain, which is sufficient to confirm a service is enciphered without any attempt to decrypt it.

6. Produce the posture inventory. For each service the asset relies on, record: cipher present (yes/no), the cryptographic standard, whether that standard is published-broken (with the citation), and the effective protection it provides. The finding is the inventory: which services have no confidentiality, and which have confidentiality that is known to be broken and should be treated as absent.

## Field case

An illustrative receive-only assessment; every bracketed value is a placeholder for the operator's own authorised run and must not be presented as a measured result. Setup: an active L-band patch pointed at [FILL: Inmarsat satellite / upward for Iridium], RTL-SDR Blog V4 with bias-tee on into JAERO/SatDump, and a HackRF One with an upward patch for Iridium into gr-iridium. Receive-only, explicit authorisation on file, nothing transmitted, no key recovered, no third-party voice decrypted.

Posture inventory produced for the assessed asset:

- Inmarsat STD-C EGC: cipher present = no. SatDump decoded [FILL: count] EGC messages in clear over [FILL: duration] with no decryption stage. Posture: no confidentiality (by design).
- Inmarsat Classic Aero (satellite ACARS): cipher present = no. JAERO decoded [FILL: count] ACARS messages in clear. Posture: no confidentiality.
- Iridium signalling / paging: cipher present = no. gr-iridium plus iridium-toolkit parsed [FILL: count] frames ([FILL: number] `IRA`, [FILL: number] `IBC`) with no key step, consistent with the measured absence of encryption on the Iridium radio link [jedermann2026iridium]. Posture: no confidentiality on the observed channels.
- Satphone voice ([FILL: GMR-1 Thuraya / GMR-2 Inmarsat], if the asset uses one): cipher present = yes, but a published-broken design. Classified by standard only; no call was decrypted and no key was recovered. Posture: effectively unencrypted against a capable adversary [driessen2012satphone][hu2017gmr2]. The GMR voice carrier, if observed, did not yield readable content through the clear decoders, confirming a cipher is present without any attempt to break it.

The deliverable is this posture table and its implications for the relying system, not recovered keystream, keys or content. Every bracketed field is left for the operator's real, authorised run; no captured or decrypted values are asserted here.

## Remediation

The cryptographic posture of civil L-band satcom cannot be fixed on the radio, and the GMR voice ciphers cannot be made sound by configuration, so remediation is about not relying on confidentiality that is absent or broken.

- **Developer (systems and handsets using these links):** do not treat the GMR-1 or GMR-2 voice cipher as protection; both were reverse engineered and broken, and GMR-2 key recovery is now effectively real time [driessen2012satphone][hu2017gmr2]. For any confidentiality requirement, apply a vetted end-to-end layer (modern authenticated encryption on the payload or an overlay secure-voice/messaging scheme) above the satcom bearer, so that the bearer's own cipher, or its absence, is not what protects the content. Minimise what is sent over the open services (STD-C, Aero, Iridium SBD) that carry no cipher at all.

- **Integrator (operators deploying satphones or satcom messaging):** inventory which services carry a cipher and whether it is adequate, exactly as this control does, and do not procure or deploy satphone voice on the assumption that its built-in encryption is confidential. Where confidential voice or messaging is genuinely required, layer a modern cryptographic overlay and keep sensitive traffic off the services that are unencrypted by design.

- **Operator / asset owner:** assume civil L-band confidentiality is either absent (STD-C, Classic Aero, Iridium signalling and much SBD) or broken (GMR-1 and GMR-2 satphone voice). Treat "encrypted satphone call" as unencrypted for threat-modelling purposes and route anything sensitive through an application-layer scheme you control.

- **Assessor (this control):** keep it receive-only and lawful: receive only what you are permitted to, never decrypt third-party voice or traffic, and never attempt key recovery. The representative corpus (driessen2012satphone and hu2017gmr2 for the GMR voice ciphers, jedermann2026iridium for the Iridium radio link) is a north for what to check against current advisories, not a licence to intercept or decrypt. The posture inventory is the finding, not any recovered key or content.
