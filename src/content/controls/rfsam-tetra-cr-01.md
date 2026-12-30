---
id: RFSAM-TETRA-CR-01
title: Assess the air-interface cipher and key handling
protocol: TETRA
layer: CR
criticality: high
applicability:
  - TETRA
  - TMO
  - Air Interface Encryption (AIE)
deferred: false
objective: >-
  Determine, from the cleartext downlink control channel of an authorised target
  deployment (receive-only), which security class it runs (class 1 clear, class 2
  static cipher key SCK, class 3 dynamic DCK/CCK AIE), which TEA cipher of the
  TEA1/TEA2/TEA3/TEA4 family the air interface uses, and which key-management mode
  is in force, then judge whether confidentiality rests on a sound cipher or on a
  weak or absent one (clear, SCK, or the backdoored TEA1). The control identifies
  and classifies the cryptography; it does NOT break it and transmits nothing.
intro: >-
  TETRA Air Interface Encryption (AIE) is only as strong as the cipher and key
  mode a given network actually runs, and that choice (clear, SCK, TEA1 or a
  restricted TEA2/3/4) is broadcast in the clear on the control channel. This
  Cryptography-layer control reads those indicators to establish what protects the
  traffic before any content question is asked, because the 2023 TETRA:BURST
  disclosure showed the family carries a TEA1 key-reduction backdoor and several
  AIE/authentication flaws. It is RECEIVE-ONLY and legally sensitive: TETRA
  commonly carries licensed public-safety traffic, so every step here is passive
  reception and decoding is limited to clear traffic or systems you own or are
  explicitly authorised to test. Decoding or divulging third-party traffic can be
  an offence.
prerequisites:
  hardware:
    - 'A receive-only SDR covering the target band: an RTL-SDR V4 reaches the 380 to 430 MHz emergency/commercial TETRA bands directly; a HackRF One adds the 800 MHz band and wider instantaneous bandwidth to see several carriers at once. No transmit capability is needed or used.'
  software:
    - 'A TETRA downlink decoder: tetra-kit (self-contained C++ decoder writing frames, SDS and status as JSON plus voice as PCM), or the osmo-tetra tetra-rx lower-MAC decoder feeding GSMTAP to Wireshark (which has a TETRA dissector); telive (needs the sq5bpf osmo-tetra fork) for a live multi-timeslot monitor. gqrx or any panadapter for the survey.'
  signal:
    freq: 'Downlink (base to radio) carrier. Emergency services commonly sit in 380 to 400 MHz; commercial/public-access TETRA also uses 410 to 430 MHz and the 800 MHz bands. 25 kHz channel spacing; the control channel (MCCH) is slot 1 of the main carrier.'
    bandwidth: '25 kHz per carrier'
    modulation: 'pi/4-DQPSK at 18 ksymbol/s (36 kbit/s gross), 4-slot TDMA (classic voice/SDS carrier). The newer TEDS mode adds wider QAM carriers.'
  skill: advanced
attacks:
  - name: TEA1 key-reduction backdoor
    cve:
      - CVE-2022-24402
    refs:
      - cve202224402
      - tetraburst2023
      - meijer2023usenix
    impact: >-
      TEA1's keystream generator compresses the 80-bit air-interface key to only 32
      bits of effective entropy, so an attacker who has captured TEA1 traffic can
      recover the key by offline exhaustive search and then decrypt it. This is a
      key-recovery weakness: where a deployment runs TEA1 its AIE confidentiality
      is effectively defeatable.
    preconditions: >-
      The target network runs TEA1 (the export-grade variant). Captured ciphertext
      and the compute for a 32-bit offline search. No live transmission is needed
      to exploit the reduced key space.
    summary: >-
      TEA1 was designed with an 80-to-32-bit key reduction, documented by TETRA:BURST
      as CVE-2022-24402; identifying TEA1 in use is the finding this control reports.
  - name: AIE keystream recovery (decryption oracle)
    cve:
      - CVE-2022-24401
    refs:
      - cve202224401
      - tetraburst2023
      - meijer2023usenix
    impact: >-
      The AIE keystream generator is seeded from network time / frame counters that
      are broadcast without authentication, so an active adversary can force
      keystream re-use and recover keystream for chosen frames, yielding a
      decryption oracle on ANY TEA variant without recovering the key.
    preconditions: >-
      An active position able to manipulate the unauthenticated frame counters a
      mobile station accepts. Exploitation is active and out of scope for this
      receive-only control; the relevance here is that no TEA variant is immune.
    summary: >-
      CVE-2022-24401 shows keystream re-use against all TEA variants, so even a
      TEA2/3/4 network is not unconditionally safe against an active attacker.
  - name: DCK-to-zero authentication flaw
    cve:
      - CVE-2022-24400
    refs:
      - cve202224400
      - tetraburst2023
      - meijer2023usenix
    impact: >-
      A man-in-the-middle who can predict the mobile-station challenge RAND2 can
      drive the derived cipher key (DCK) to zero during the authentication
      exchange, collapsing the dynamic key so AIE provides no confidentiality.
    preconditions: >-
      An active MITM on the authentication exchange and predictability of RAND2.
      Active and out of scope for this receive-only control; it bears on whether
      class 3 (DCK) key establishment can be trusted.
    summary: >-
      CVE-2022-24400 targets TAA1 key establishment, so a class 3 deployment's
      dynamic-key assumption is itself part of what this control flags for review.
  - name: Identity deanonymisation (TA61)
    cve:
      - CVE-2022-24403
    refs:
      - cve202224403
      - tetraburst2023
      - meijer2023usenix
    impact: >-
      The TA61 identity-obfuscation function derives its 64-bit value from only the
      SCK or CCK key and is weak enough that an attacker can recover it from a few
      known identity pairs, enabling deanonymisation and tracking of radios (SSIs)
      even without breaking the voice cipher.
    preconditions: >-
      Captured signalling with a few known identity pairs. This is a confidentiality
      weakness of the key-derived identity protection, observable from captured
      control traffic.
    summary: >-
      CVE-2022-24403 shows identity protection is tied to the same key material, so
      the control notes whether identity obfuscation is relied on for privacy.
  - name: AIE message malleability (no ciphertext integrity)
    cve:
      - CVE-2022-24404
    refs:
      - cve202224404
      - tetraburst2023
      - meijer2023usenix
    impact: >-
      AIE applies a stream cipher with no cryptographic integrity check on the
      ciphertext, so an active adversary can manipulate the plaintext bit by bit,
      meaning encryption alone does not guarantee that received content is authentic.
    preconditions: >-
      An active on-air position. Active and out of scope for this receive-only
      control; it bears on whether AIE can be trusted for integrity, not only
      confidentiality.
    summary: >-
      CVE-2022-24404 shows AIE provides confidentiality without integrity, so a
      deployment must not assume encrypted means tamper-proof.
references:
  - key: tetraburst2023
    title: 'TETRA:BURST: five vulnerabilities in the TETRA radio standard'
    authors: 'C. Meijer, W. Bokslag, J. Wetzels (Midnight Blue)'
    venue: Midnight Blue research disclosure
    year: 2023
    url: 'https://www.midnightblue.nl/research/tetraburst'
    type: blog
  - key: meijer2023usenix
    title: 'All cops are broadcasting: TETRA under scrutiny'
    authors: 'C. Meijer, W. Bokslag, J. Wetzels'
    venue: 32nd USENIX Security Symposium
    year: 2023
    url: 'https://www.usenix.org/conference/usenixsecurity23/presentation/meijer'
    type: paper
  - key: cve202224400
    title: 'CVE-2022-24400: TETRA authentication flaw allows setting the derived cipher key (DCK) to zero'
    venue: NVD
    year: 2023
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2022-24400'
    type: cve
  - key: cve202224401
    title: 'CVE-2022-24401: TETRA AIE keystream recovery via unauthenticated frame counters (decryption oracle)'
    venue: NVD
    year: 2023
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2022-24401'
    type: cve
  - key: cve202224402
    title: 'CVE-2022-24402: TETRA TEA1 key register initialisation compresses the 80-bit key to 32 bits'
    venue: NVD
    year: 2023
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2022-24402'
    type: cve
  - key: cve202224403
    title: 'CVE-2022-24403: TETRA TA61 identity encryption weakness enables deanonymisation'
    venue: NVD
    year: 2023
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2022-24403'
    type: cve
  - key: cve202224404
    title: 'CVE-2022-24404: TETRA AIE lacks ciphertext integrity, enabling message malleability'
    venue: NVD
    year: 2023
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2022-24404'
    type: cve
tools:
  - rtl-sdr-v4
  - hackrf-one
  - tetra-kit
  - osmo-tetra
  - telive
  - wireshark
bsam: []
resources:
  - RFSAM-RES-01
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

TETRA protects its air interface with Air Interface Encryption (AIE), a stream-cipher layer built on the TEA1/TEA2/TEA3/TEA4 cipher family together with the TAA1 authentication and key-management suite [meijer2023usenix]. A deployment runs in one of three security classes: class 1 is clear with no AIE, class 2 uses a static cipher key (SCK), and class 3 uses dynamic keys (the derived cipher key DCK and the common cipher key CCK) for full AIE [meijer2023usenix]. Which class, which TEA variant and which key mode a cell uses is not a content secret: the downlink control channel (the MCCH, slot 1 of the main carrier) broadcasts the network identity and the cell's security parameters in the clear, which is exactly why the cryptographic posture can be assessed by reception alone [meijer2023usenix]. This control reads those indicators; the adjacent Attack-layer work exercises the weaknesses actively, and the Identify-layer work settles system type and band first.

The reason the choice matters is that the TEA family was kept secret until the 2023 TETRA:BURST disclosure by Midnight Blue, which reverse-engineered the ciphers and published a representative set of weaknesses [tetraburst2023][meijer2023usenix]. The headline is the TEA1 backdoor: TEA1's keystream generator initialises by compressing the 80-bit air-interface key to only 32 bits of effective entropy, so captured TEA1 traffic is open to an offline exhaustive key search (CVE-2022-24402) [cve202224402][tetraburst2023]. TEA1 is the export-grade variant; TEA2 (restricted, typically EU public safety) and TEA3/TEA4 are not broken by that key reduction, so identifying which variant is in use is the whole point of the assessment [tetraburst2023].

Beyond TEA1, TETRA:BURST documented flaws that touch the architecture rather than one cipher. The AIE keystream generator is seeded from frame counters broadcast without authentication, so an active adversary can force keystream re-use and build a decryption oracle on any TEA variant (CVE-2022-24401) [cve202224401]. A man-in-the-middle who can predict the mobile-station challenge RAND2 can force the derived cipher key DCK to zero during authentication, defeating class 3 key establishment (CVE-2022-24400) [cve202224400]. The identity-obfuscation function TA61 derives a 64-bit value from only the SCK or CCK key and is recoverable from a few known identity pairs, enabling deanonymisation and tracking of radio identities (SSIs) without breaking the voice cipher (CVE-2022-24403) [cve202224403]. And AIE provides confidentiality without any ciphertext integrity check, so an active adversary can manipulate the plaintext bit by bit: encrypted does not mean tamper-proof (CVE-2022-24404) [cve202224404]. Treat this CVE set as the representative weakness corpus and check current advisories and firmware fixes [tetraburst2023].

Two honest limits frame the finding. First, end-to-end encryption (E2EE), where a deployment enables it, is a separate optional layer above AIE and is unaffected by these AIE/TAA1 results, so voice can stay unintelligible even after AIE is accounted for; confirm whether E2EE is in use before concluding anything about payload exposure [meijer2023usenix]. Second, none of the open tooling in this kit breaks TEA: the decoders read clear and signalling content and, on a class 3 network, leave the encrypted payload opaque without the key. The active exploitation that CVE-2022-24400, -24401 and -24404 describe is specialist, authorised-only work reproduced against the published research, not a push-button tool [meijer2023usenix][tetraburst2023]. This control therefore verifies the cipher-and-key posture; it does not decrypt anything it is not already entitled to.

> [!FLAG] physical-layer facts (pi/4-DQPSK at 18 ksymbol/s, 25 kHz channel, 4-slot TDMA, MCCH on slot 1 of the main carrier) and the exact cleartext broadcast fields that carry the security class and cipher identifier are taken from the in-project TETRA Wayfinder (sourced to ETSI EN 300 392) and were not independently re-verified against the primary ETSI deliverable in this pass. The specific MAC broadcast field names and the Wireshark TETRA display-filter expressions below should be confirmed against the dissector/tool version actually used.

## Procedure

> Receive-only, authorised testing. Every step below is passive reception. Nothing is transmitted. TETRA commonly carries licensed public-safety traffic, and decoding or divulging third-party traffic can be an offence; decode only clear traffic, or traffic on systems you own or are explicitly authorised to test, and scope the work in writing first.

1. Confirm the system and find the downlink control carrier (Survey/Identify prerequisite). On a waterfall, confirm the TETRA fingerprint (a continuous 25 kHz downlink carrier with the 4-slot TDMA burst structure, pi/4-DQPSK, not a TETRAPOL/DMR/P25/NXDN lookalike) and note the downlink main-carrier frequency:
   ```bash
   gqrx
   ```
   Expected: one or more constant-envelope downlink carriers in the candidate band (for example 380 to 400 MHz for emergency services). Record the main-carrier centre frequency; its slot 1 is the MCCH you will decode.

2. Capture raw I/Q centred on the downlink carrier (RFSAM-RES-01), or feed the SDR live into the decoder in the next step:
   ```bash
   rtl_sdr -f 392000000 -s 2400000 -g 40 tetra_downlink.iq
   ```
   Expected: an I/Q file growing at the sample rate with no dropped-sample warnings. Replace `392000000` with the main-carrier frequency from step 1. Watch the overflow counter: a capture with overflows is silently incomplete.

3. Decode the downlink lower MAC and control channel. Either run tetra-kit (self-contained: it demodulates the pi/4-DQPSK downlink and writes decoded frames, SDS and status as JSON plus voice as PCM), or run the osmo-tetra `tetra-rx` decoder and open its GSMTAP output in Wireshark (default GSMTAP UDP port 4729), whose TETRA dissector parses the control channel:
   ```bash
   wireshark -k -i lo -f "udp port 4729"
   ```
   Expected: a live stream of decoded TETRA MAC frames once `tetra-rx` is fed the demodulated downlink. Apply the display filter `tetra` to isolate the dissected protocol.
   > [!FLAG] exact invocation: tetra-kit and osmo-tetra are each driven by a GNU Radio front-end (tetra-kit's own flowgraph, or the osmo-tetra receiver scripts) that must be tuned to the main carrier and fed the sample rate the decoder expects; the telive live monitor additionally needs the sq5bpf osmo-tetra fork, not the plain Osmocom build. The pipeline commands were taken from each tool's documentation and were NOT executed in this environment; confirm them against your build.

4. Read the security class and cipher from the cleartext broadcast. In the decoded control-channel signalling (the cell's system-information broadcast), read the broadcast MCC/MNC and location area, and the security-class and AIE indicators. In Wireshark, drill into the TETRA MAC broadcast / SYSINFO fields; in tetra-kit, read the JSON frames for the cell parameters:
   ```
   tetra  &&  frame contains "SYSINFO"
   ```
   Expected: the cell reports its security class (1 clear, 2 SCK, 3 DCK/CCK AIE) and, where encryption is signalled, the TEA cipher identifier. Record MCC/MNC, location area, class, cipher variant and key mode.
   > [!FLAG] the precise field names and the TEA-variant identifier encoding vary by dissector/decoder version and are not reproduced verbatim here; verify against the version in use and against ETSI EN 300 392.

5. Corroborate against observable content. On a class 1 (clear) cell the SDS short-data and group voice decode in the open, which both confirms the class and exposes any sensitive operational data sent in the clear. On a class 3 cell the signalling and identities (SSIs, talkgroups) remain readable while the voice/SDS payload stays opaque without the key, confirming AIE is active. Where voice stays unintelligible even on a clear or decryptable cell, suspect an E2EE overlay above AIE and note it; do not conclude the payload is exposed.

6. Record the cryptographic finding and map it to the weakness corpus. The finding is the tuple (security class, TEA cipher variant, key mode, E2EE present or not) plus the judgement: a class 1 (clear) or class 2 (SCK) cell offers weak or no air-interface confidentiality; a class 3 cell running TEA1 is exposed to the key-reduction backdoor (CVE-2022-24402) and should be treated as cryptographically broken for confidentiality; a TEA2/3/4 cell resists the key reduction but remains subject to the architecture-level flaws (CVE-2022-24400, -24401, -24404) against an active adversary and to identity leakage (CVE-2022-24403). Cite the representative CVEs and recommend checking current advisories and firmware.

## Field case

An illustrative, receive-only assessment of an authorised target cell; the bracketed values are placeholders for the operator's own run and must not be presented as captured results. Scope: a documented authorisation to passively assess [FILL: network operator / system name] on the operator's own infrastructure; nothing transmitted.

Survey and carrier: on gqrx the downlink main carrier was located at [FILL: downlink frequency, e.g. 392.xxx MHz] showing the continuous 25 kHz pi/4-DQPSK 4-slot structure, confirming TETRA rather than a lookalike.

Capture and decode: `rtl_sdr -f [FILL: carrier Hz] -s 2400000 -g 40 tetra_downlink.iq` recorded the downlink; the decoder (`[FILL: tetra-kit or osmo-tetra tetra-rx + Wireshark]`) parsed the control channel and reported network identity MCC/MNC [FILL: MCC/MNC] in location area [FILL: LA].

Cryptographic finding: the broadcast reported security class [FILL: 1 / 2 / 3] with AIE cipher [FILL: none / TEA1 / TEA2 / TEA3 / TEA4] and key mode [FILL: none / SCK / DCK+CCK]. Observable content: [FILL: on class 1, SDS/voice decoded in clear; on class 3, signalling/SSIs readable, payload opaque]. End-to-end encryption: [FILL: observed / not observed; basis]. Judgement: [FILL: e.g. class 3 / TEA1 observed, so AIE confidentiality is defeatable via CVE-2022-24402 and should be treated as broken; recommend migration off TEA1 and confirmation of E2EE]. The MCC/MNC, class and cipher fields are left bracketed for the operator's real capture; no third-party content was decoded.

## Remediation

TETRA's cryptographic posture is set by the class and cipher a deployment chooses, so remediation is largely about not relying on a weak or backdoored configuration and not over-trusting AIE for properties it does not provide [meijer2023usenix][tetraburst2023].

- **Developer (radio/infrastructure vendor):** do not ship or default to TEA1; its 80-to-32-bit key reduction makes its confidentiality defeatable by offline search (CVE-2022-24402) [cve202224402]. Follow the TETRA:BURST remediation guidance and any standards updates, authenticate the frame-counter/time inputs that seed the keystream so they cannot be manipulated for keystream re-use (CVE-2022-24401), fix the authentication exchange so a predictable RAND2 cannot force DCK to zero (CVE-2022-24400), and add integrity protection so AIE ciphertext cannot be malleably altered (CVE-2022-24404) [cve202224401][cve202224400][cve202224404]. Ship firmware fixes where the standard and vendor have provided them.

- **Integrator (network operator):** run the strongest available class and cipher (class 3 dynamic keys with a non-export cipher, not clear, not SCK, not TEA1), and layer end-to-end encryption on top for any traffic whose confidentiality must survive a compromise of AIE, since E2EE is unaffected by the AIE/TAA1 flaws [meijer2023usenix]. Treat identity protection as weak: do not rely on TA61 obfuscation alone to keep SSIs and movements private (CVE-2022-24403) [cve202224403]. Confirm firmware is patched against the TETRA:BURST set and recheck advisories.

- **Operator / asset owner:** know your own configuration, run this assessment to confirm which class and cipher your estate actually uses (vendors and integrators sometimes default to weaker modes than assumed), and do not assume AIE provides integrity or anonymity. Where sensitive operational data would otherwise ride on SDS or group voice trusting the air interface, require end-to-end encryption and avoid putting anything in the clear or under TEA1 that must stay confidential.

- **Tester (this control):** keep the assessment receive-only. TETRA commonly carries licensed public-safety traffic; reception may be lawful but decoding or divulging third-party content frequently is not, so decode only clear traffic or systems you own or are explicitly authorised to test, document the authorisation first, and leave the active exploitation of the CVEs to separately authorised, RF-contained work.
