---
id: RFSAM-TETRA-IG-01
title: Inventory a TETRA deployment (passive)
protocol: TETRA
layer: IG
criticality: low
applicability:
  - TETRA
  - TMO
  - DMO
  - ETSI TETRA Voice plus Data
deferred: false
objective: >-
  Verify that a TETRA deployment can be inventoried passively (receive only):
  confirm the signal is TETRA and not a lookalike, locate the downlink control
  carrier (MCCH), and read from its clear broadcast the network identity
  (MCC/MNC), location area, security class, call mode (TMO vs DMO) and the active
  radio identities (SSIs) and talkgroups, establishing what is observable and
  which known weaknesses apply before any deeper layer is attempted.
intro: >-
  TETRA broadcasts its network identity, location area, security class and a great
  deal of call signalling in the clear on the downlink control channel, and those
  identifiers leak even on an encrypted (class 3) network. This Information
  Gathering control builds that inventory passively: it confirms the system is
  TETRA, finds the MCCH, and records the identity, band, class, cipher context and
  active SSIs/talkgroups. It is RECEIVE ONLY. Receiving is one thing; decoding or
  divulging other parties' traffic can be an offence, so scope every step to
  systems you own or are explicitly authorised to test.
prerequisites:
  hardware:
    - >-
      A receive-only SDR covering the candidate TETRA bands: an RTL-SDR V4 reaches
      the 380 to 430 MHz emergency and commercial bands directly and is enough to
      find the continuous 25 kHz downlink carriers; a HackRF One helps when the
      network is in the 800 MHz band or you want to see several carriers at once.
      No transmit hardware is used by this control.
  software:
    - >-
      A panadapter/receiver (gqrx) for the survey, and one TETRA downlink decoder
      chain: tetra-kit (self-contained GNU Radio physical plus decoder and
      recorder, JSON output) or osmo-tetra (tetra-rx emitting GSMTAP), with
      Wireshark (TETRA dissector) to read the decoded signalling, and optionally
      telive for a live multi-timeslot view of active calls and SSIs.
  signal:
    freq: >-
      Downlink carrier in a TETRA band: 380 to 400 MHz is common for emergency
      services, with 410 to 430 MHz and the 800 MHz bands (around 806 to 870 MHz)
      used by commercial and public-access systems. Uplink is offset by a fixed
      duplex spacing (often 10 MHz).
    bandwidth: '25 kHz channel (one carrier, four TDMA timeslots)'
    modulation: >-
      pi/4-DQPSK at 18 ksymbol/s (36 kbit/s gross), root-raised-cosine filtered,
      4-slot TDMA; slot 1 of the main carrier is the control channel (MCCH)
  skill: intermediate
attacks:
  - name: Deanonymisation and tracking of radio identities
    cve:
      - CVE-2022-24403
    refs:
      - cve24403
      - tetraburst2023
      - meijer2023usenix
    impact: >-
      An observer who records the downlink signalling can correlate and track the
      radios (SSIs) and talkgroups active on a cell, and the weak identity
      obfuscation scheme lets an attacker deanonymise them, so identity and
      location metadata leak even when the voice payload is encrypted.
    preconditions: >-
      Receive-only capture of the unencrypted control-channel signalling on a cell;
      no key is required because the identities and the setup signalling are not
      protected by the Air Interface Encryption.
    summary: >-
      The identifiers this control inventories (SSIs, talkgroups, location area)
      are themselves the exposure: weak identity obfuscation enables tracking
      without breaking the cipher.
  - name: TEA1 key-reduction backdoor
    cve:
      - CVE-2022-24402
    refs:
      - cve24402
      - tetraburst2023
      - meijer2023usenix
    impact: >-
      On a network using the TEA1 cipher, the keystream generator compresses the
      80-bit key to an effective 32 bits, which is brute-forceable on consumer
      hardware in minutes, so captured TEA1 traffic can be decrypted offline.
    preconditions: >-
      The inventoried network must actually run TEA1 (export grade). The attack
      does not apply to TEA2/TEA3/TEA4. Whether TEA1 is in use is the key fact this
      inventory tries to establish.
    summary: >-
      Settling the cipher variant at the inventory stage decides whether the
      representative TETRA:BURST TEA1 break is even relevant to this deployment.
  - name: Keystream recovery via unauthenticated network time (AIE)
    cve:
      - CVE-2022-24401
    refs:
      - cve24401
      - tetraburst2023
      - meijer2023usenix
    impact: >-
      Because the AIE keystream generator is seeded from the network time that is
      broadcast unauthenticated, an active adversary can force keystream re-use and
      recover keystream, giving a decryption oracle for the affected frames against
      any TEA variant, not only TEA1.
    preconditions: >-
      Applies to non-end-to-end-encrypted AIE traffic regardless of the TEA
      variant; exploiting it is an active step outside this passive control, but
      the inventory flags the exposure.
    summary: >-
      A representative weakness that the inventory records as applicable whenever
      AIE without end-to-end encryption is observed, independent of cipher choice.
references:
  - key: etsi300392
    title: 'ETSI EN 300 392-2: Terrestrial Trunked Radio (TETRA); Voice plus Data (V+D); Part 2: Air Interface (AI)'
    authors: ETSI
    venue: ETSI European Standard
    year: 2010
    url: 'https://www.etsi.org/deliver/etsi_en/300300_300399/30039202/'
    type: standard
  - key: tetraburst2023
    title: 'TETRA:BURST: five vulnerabilities in the TETRA radio standard'
    authors: Midnight Blue
    venue: Midnight Blue research disclosure
    year: 2023
    url: 'https://www.midnightblue.nl/research/tetraburst'
    type: blog
  - key: meijer2023usenix
    title: 'All cops are broadcasting: TETRA under scrutiny'
    authors: 'C. Meijer, W. Bokslag, J. Wetzels'
    venue: USENIX Security Symposium 2023
    year: 2023
    url: 'https://www.usenix.org/conference/usenixsecurity23/presentation/meijer'
    type: paper
  - key: cve24400
    title: 'CVE-2022-24400: TETRA authentication flaw allows setting the Derived Cipher Key (DCK) to zero'
    venue: NVD
    year: 2023
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2022-24400'
    type: cve
  - key: cve24401
    title: 'CVE-2022-24401: TETRA AIE keystream generator relies on unauthenticated network time, enabling decryption oracle attacks'
    venue: NVD
    year: 2023
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2022-24401'
    type: cve
  - key: cve24402
    title: 'CVE-2022-24402: TETRA TEA1 backdoor reduces the 80-bit key to a trivially brute-forceable size'
    venue: NVD
    year: 2023
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2022-24402'
    type: cve
  - key: cve24403
    title: 'CVE-2022-24403: TETRA identity obfuscation scheme allows deanonymisation and tracking of users'
    venue: NVD
    year: 2023
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2022-24403'
    type: cve
  - key: cve24404
    title: 'CVE-2022-24404: TETRA AIE lacks ciphertext authentication, allowing malleability attacks'
    venue: NVD
    year: 2023
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2022-24404'
    type: cve
  - key: tetrakit
    title: 'tetra-kit: TETRA downlink decoder/recorder kit'
    authors: larryth
    venue: GitLab
    year: 2025
    url: 'https://gitlab.com/larryth/tetra-kit'
    type: tool
  - key: osmotetra
    title: 'osmo-tetra: Osmocom TETRA MAC/PHY implementation (tetra-rx)'
    authors: Osmocom
    venue: GitHub
    year: 2026
    url: 'https://github.com/osmocom/osmo-tetra'
    type: tool
  - key: telive
    title: 'telive: TETRA live monitor'
    authors: 'sq5bpf (Jacek Lipkowski)'
    venue: GitHub
    year: 2026
    url: 'https://github.com/sq5bpf/telive'
    type: tool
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

TETRA (Terrestrial Trunked Radio, ETSI EN 300 392-2) is a trunked digital PMR/LMR system for mission-critical voice and short data: group and individual calls, SDS (short data service) and status messages for emergency services, transport, utilities and industry [etsi300392]. The air interface is pi/4-DQPSK at 18 ksymbol/s in a 25 kHz channel, carrying four TDMA timeslots; slot 1 of the main carrier is the control channel (MCCH), and the network broadcasts its identity and parameters there in the clear [etsi300392]. There are two call modes: TMO (Trunked Mode Operation, through a base station, the downlink the open decoders target) and DMO (Direct Mode Operation, radio to radio, covered by EN 300 396). TETRAPOL, DMR, P25 and NXDN are separate, incompatible systems that share the land-mobile-radio world; the pi/4-DQPSK, 25 kHz, 4-slot TDMA burst structure is the TETRA fingerprint and is what the survey step confirms.

The point of the Information Gathering layer is to settle, before touching anything deeper, exactly what is observable, because the TETRA security story depends entirely on the configuration. Three things decide it, and all are established at this stage. First the security class: class 1 (clear, no Air Interface Encryption), class 2 (static cipher key, SCK) or class 3 (dynamic keys, DCK/CCK, full AIE), broadcast as part of the cell parameters [etsi300392]. Second the cipher variant: AIE uses the TEA1/TEA2/TEA3/TEA4 stream-cipher family with the TAA1 authentication and key-management suite. Third whether an optional end-to-end encryption (E2EE) overlay rides on top of AIE, which can leave voice unintelligible even once AIE is removed. Only clear (class 1) traffic, or traffic you can decrypt on your own authorised systems, is realistically in reach of open tooling.

Those same broadcast identifiers are themselves the Information Gathering finding, because they leak regardless of the cipher. The TEA family was secret until the 2023 TETRA:BURST disclosure by Midnight Blue, presented at USENIX Security 2023 and Black Hat USA 2023, which documented five issues as a representative weakness corpus [tetraburst2023][meijer2023usenix]. The one most relevant to inventory is deanonymisation: the scheme that obfuscates radio identities is weak, so an observer can deanonymise and track the SSIs (radio identities) and talkgroups active on a cell without breaking the voice cipher (CVE-2022-24403) [cve24403][tetraburst2023]. The TEA1 export cipher has a backdoor that reduces its 80-bit key to a size brute-forceable on consumer hardware in minutes, a full break of TEA1 only (CVE-2022-24402) [cve24402][tetraburst2023]. The AIE keystream generator is seeded from unauthenticated network time, enabling a decryption oracle against any TEA variant (CVE-2022-24401) [cve24401][tetraburst2023]. A flaw in the authentication algorithm lets an attacker set the Derived Cipher Key to zero (CVE-2022-24400), and the lack of ciphertext authentication on AIE enables malleability attacks (CVE-2022-24404) [cve24400][cve24404][tetraburst2023]. Treat this list as representative and check current advisories and firmware fixes; TEA2 (restricted, typical of EU public safety), TEA3 and TEA4 are not broken by these results, and the TEA1 search, while feasible, is not packaged as a downloadable tool [tetraburst2023][meijer2023usenix].

So the inventory decides whether anything is realistically in reach: which band and downlink carrier, which network identity, which security class and cipher, TMO or DMO, whether E2EE is present, and which SSIs and talkgroups are active. The open decoders that produce this inventory, tetra-kit [tetrakit] and the osmo-tetra plus Wireshark chain [osmotetra], decode clear and signalling content only; none of them breaks TEA [tetrakit][osmotetra].

> [!FLAG] cipher-variant readout: the security class and SCK/CCK usage are broadcast in the cell parameters, but the specific TEA variant (TEA1 vs TEA2/3/4) is usually not stated explicitly on the air and is inferred from the network role, operator and procurement (OSINT) rather than read directly from the MCCH. Confirm against the specific decoder's SYSINFO output and open sources for the network under test.

> [!FLAG] E2EE presence: an end-to-end-encryption overlay is not directly announced on the control channel in a way the open decoders surface; infer it from whether recovered voice stays unintelligible after AIE is accounted for, and from OSINT on the operator, rather than treating its absence as confirmed.

## Procedure

> Receive only. This control transmits nothing. Even so, decoding or divulging third-party traffic can be an offence depending on jurisdiction, so scope every step to a TETRA system you own or are explicitly authorised to test, and confine captured identities and content to the engagement.

1. Pre-air OSINT inventory (no RF). From public sources, establish the candidate deployment: which operator and network role (public safety, transport, utility, commercial), which band allocation is plausible (380 to 400 MHz for emergency services, 410 to 430 MHz or 800 MHz for commercial), and what the likely security posture is. A public-safety EU network, for example, typically runs TEA2, which open tooling cannot break, and that shapes what the rest of the inventory can hope to observe. Record the candidate bands as the survey targets.

2. Survey the candidate band for the downlink carrier (receive only). A TETRA base station transmits a continuous downlink in a 25 kHz channel, so it shows clearly on a waterfall. Sweep the candidate band with the RTL-SDR V4 (reach for the HackRF One for the 800 MHz band or to see several carriers at once) in gqrx:
   ```bash
   gqrx
   ```
   Tune across the band and look for the constant-envelope 25 kHz carriers with the characteristic 4-slot TDMA burst timing. Expected: one or more steady downlink carriers spaced on the 25 kHz raster; the pi/4-DQPSK, 25 kHz, 4-slot structure confirms TETRA rather than a lookalike (TETRAPOL, DMR, P25, NXDN). Note the main carrier frequency; it is the Capture target.

3. Capture and decode the downlink to reach the MCCH (RFSAM-RES-01). With tetra-kit, run the three linked parts (the GNU Radio pi/4-DQPSK physical layer feeds the decoder over UDP, the decoder forwards to the recorder, and the decoder also emits GSMTAP to Wireshark with the `-w` option):
   ```bash
   # 1) GNU Radio physical layer tuned to the downlink carrier found in step 2
   #    (TX on UDP 42000), then:
   ./decoder -r 42000 -t 42100 -w        # decode MAC/LLC/MLE/CMCE, GSMTAP on localhost:4729
   ./recorder -r 42100                    # reassemble JSON report, SSIs and speech store
   ```
   Expected: the recorder prints a JSON stream of decoded downlink PDUs; with `-w`, Wireshark on `localhost:4729` with display filter `gsmtap` shows the decoded TETRA frames. Equivalently, osmo-tetra's `tetra-rx` decodes the demodulated downlink and emits GSMTAP to UDP port 4729 for the same Wireshark view.
   > [!FLAG] exact invocation: tetra-kit builds a `decoder` and `recorder` plus a GNU Radio flowgraph, and the README documents the UDP chain (physical on 42000, receiver on 42100) and Wireshark via the decoder `-w` option on localhost:4729; the precise flag names, port arguments and flowgraph file differ between versions and must be confirmed against the build in use. The osmo-tetra `tetra-rx` path and its GNU Radio receiver scripts likewise vary by version; verify against the installed sources.

4. Read the network identity and parameters from the clear broadcast. In Wireshark (or the tetra-kit JSON), inspect the MLE/MM system-information broadcast on the MCCH and record the Mobile Country Code (MCC), Mobile Network Code (MNC), the location area, and the advertised security class:
   ```text
   Wireshark display filter: gsmtap && tetra
   ```
   Expected: decoded SYSINFO/broadcast fields carrying MCC, MNC, location area and the security class (1 clear, 2 SCK, 3 DCK/CCK AIE). Record them. Treat the TEA variant and any E2EE overlay as inferred (see the flags in Mechanism), corroborated with the step 1 OSINT.

5. Inventory the active identities and talkgroups. From the tetra-kit recorder JSON (it maintains a store of associated caller id, subscriber identities (SSIs) and usage markers and handles D-RELEASE to retire them), or from a live telive monitor of the same cell, list the SSIs and talkgroups seen active and the call timing:
   ```bash
   # telive consumes the SDS/voice stream from the sq5bpf patched osmo-tetra
   # (osmo-tetra-sq5bpf) and shows a live multi-timeslot view of SSIs and calls
   telive
   ```
   Expected: a list (or live display) of active SSIs, the talkgroups they join, and call timing. This is the identity/metadata leakage the inventory is meant to surface: it is readable from the clear signalling even on an AIE-encrypted (class 3) cell, and it is exactly what the deanonymisation weakness (CVE-2022-24403) builds on [cve24403]. telive and the decoders play or decode only clear traffic, or AIE traffic you can already decrypt on your own system; they do not break TEA [telive][tetrakit].

6. Record the inventory and map the applicable weaknesses. Produce the deliverable: band and downlink carrier, MCC/MNC, location area, security class, inferred cipher variant and E2EE status, call mode (TMO/DMO), and the active SSIs/talkgroups. Then mark which of the representative TETRA:BURST weaknesses apply given what you observed: deanonymisation/tracking (CVE-2022-24403) whenever signalling is readable; the TEA1 break (CVE-2022-24402) only if TEA1 is in use; and the keystream-recovery and malleability issues (CVE-2022-24401, CVE-2022-24404) wherever AIE without E2EE is present [tetraburst2023][meijer2023usenix]. The finding is the inventory plus this applicability map, which scopes every deeper layer.

## Field case

An illustrative passive inventory of an authorised TETRA cell; every bracketed value is a placeholder for the operator's own run and must not be presented as a measured result. Scope: a [FILL: network role, e.g. campus/industrial] TETRA system the operator owns or is authorised to assess, receive only, no transmit hardware connected.

Pre-air OSINT: operator and band research pointed to a candidate downlink around [FILL: candidate downlink frequency, MHz] in the [FILL: 380 to 400 / 410 to 430 / 800 MHz] band, with an expected security posture of [FILL: expected class and cipher, e.g. class 3 AIE, TEA2 inferred from network role].

Survey: gqrx on the RTL-SDR V4 showed [FILL: number] continuous 25 kHz carrier(s) with 4-slot TDMA burst timing at [FILL: observed carrier frequency], consistent with TETRA and not a lookalike. Main carrier selected as the capture target.

Decode and identity read: the tetra-kit chain (GNU Radio physical, `decoder -w`, `recorder`) produced GSMTAP in Wireshark (filter `gsmtap && tetra`) and a JSON report. Broadcast parameters read: MCC [FILL: MCC], MNC [FILL: MNC], location area [FILL: LA], security class [FILL: 1/2/3]. Cipher inferred as [FILL: TEA variant, from OSINT] and E2EE [FILL: present/absent/unknown]. Call mode observed: [FILL: TMO/DMO].

Identity inventory: the recorder store / telive listed SSIs [FILL: list of SSIs] across talkgroups [FILL: talkgroups], with call timing [FILL: notes]. Applicable weakness map: deanonymisation/tracking (CVE-2022-24403) [FILL: applicable yes/no, given signalling readable]; TEA1 break (CVE-2022-24402) [FILL: applicable only if TEA1]; keystream/malleability (CVE-2022-24401, CVE-2022-24404) [FILL: applicable if AIE without E2EE]. No traffic was decrypted and no content was divulged; the inventory is identity and parameter metadata read from the clear broadcast only.

## Remediation

TETRA's clear control-channel broadcast and the identity/metadata leakage it carries are inherent to the standard, so remediation is about reducing what an inventory exposes, choosing strong ciphers, and operating on the assumption that signalling is observable [etsi300392][tetraburst2023].

- **Developer (radio/infrastructure vendor):** do not rely on the secrecy of the TEA algorithms, which are public since TETRA:BURST, and offer and default to the stronger variants (TEA2/TEA3) rather than the export-grade TEA1 whose key is reducible (CVE-2022-24402); ship firmware that addresses the keystream-seeding and authentication flaws (CVE-2022-24401, CVE-2022-24400, CVE-2022-24404) and improves identity obfuscation (CVE-2022-24403) where the air interface permits, and publish the fix status [tetraburst2023][meijer2023usenix].

- **Integrator (network operator/designer):** select the security class and cipher deliberately, class 3 (full AIE) with a cipher not affected by the TEA1 break, and deploy an end-to-end encryption overlay for sensitive voice and SDS so that confidentiality does not depend on AIE alone. Treat SSIs, talkgroup structure and location area as disclosed by the clear signalling and design fleet mapping and naming so that a captured SSI reveals as little operational structure as possible.

- **Operator / asset owner:** assume an observer can inventory the cell (identity, location area, call timing, security class) from receive-only capture, and avoid sending sensitive operational detail over clear voice or SDS on the assumption that the air interface protects it. Track vendor advisories and firmware status for the TETRA:BURST issues and confirm which cipher and class your network actually runs rather than assuming AIE equals confidentiality.

- **Tester (this control):** keep the assessment receive only, and confine the recovered identities and any clear content to the authorised engagement. Receiving may be permissible where decoding or divulging third-party traffic is not, so scope to systems you own or are explicitly authorised to test and treat the inventory itself (SSIs, talkgroups, movement) as sensitive data about real radios and their users.
