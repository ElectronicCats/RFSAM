---
id: RFSAM-TETRA-AP-01
title: Assess application-data and metadata exposure over the trunking service
protocol: TETRA
layer: AP
criticality: medium
applicability:
  - TETRA
  - TMO
  - SDS
  - Status messages
deferred: false
objective: >-
  Determine what the TETRA trunking service exposes at the application layer on
  the system under test: whether sensitive operational data is carried in SDS
  short-data and status messages or in group voice on the assumption that the
  air interface protects it, and whether radio identities (SSIs), talkgroup
  membership, call timing and location-area movement leak to a passive observer
  through unencrypted signalling even when the voice payload is encrypted.
intro: >-
  TETRA's application surface is the trunking service itself: group and
  individual calls, SDS short-data and status messages, and the fleet/talkgroup
  structure that routes them. This control verifies, against the decoded output
  from the capture/link-layer steps, what an observer learns at the application
  layer: the content of any clear or decryptable SDS and voice, and the identity
  and traffic-analysis metadata that leaks from the signalling regardless of the
  cipher. It is receive-and-decode only and legally sensitive, since TETRA
  commonly carries licensed public-safety and trunked traffic, so scope strictly
  to systems you own or are explicitly authorised to test.
prerequisites:
  hardware:
    - 'A receive SDR covering the target band: RTL-SDR V4 for the 380 to 430 MHz emergency/commercial bands, or a HackRF One for the ~806 to 870 MHz band or to see several carriers at once. A receive antenna for the band. No transmit hardware is used by this control.'
  software:
    - 'tetra-kit (writes decoded SDS and status messages as JSON and voice as PCM), or the osmo-tetra-sq5bpf patched build feeding telive for a live view of active calls, SSIs and SDS; Wireshark with its TETRA dissector for GSMTAP.'
  signal:
    freq: '380 to 400 MHz (emergency services), also 410 to 430 MHz and ~806 to 870 MHz (commercial). 25 kHz channels.'
    bandwidth: '25 kHz per channel'
    modulation: 'pi/4-DQPSK at 18 ksymbol/s, 4-slot TDMA; slot 1 of the main carrier is the control channel (MCCH)'
  skill: advanced
attacks:
  - name: Identity and movement deanonymisation (TA61)
    cve:
      - CVE-2022-24403
    refs:
      - meijer2023tetra
      - cve-2022-24403
    impact: >-
      Efficient recovery of the plaintext radio identities (SSIs) that the
      identity-encryption scheme is meant to hide, enabling tracking of which
      radios are active and where, an application-level privacy failure that
      does not require breaking the voice cipher.
    preconditions: >-
      Knowledge of a few known encrypted/unencrypted identity pairs; the TA61
      identity-encryption value is derived solely from the SCK (class 2) or CCK
      (class 3) key, so it is reversible without recovering the air-interface
      traffic key.
    summary: >-
      The scheme that pseudonymises radio identities is reversible, so the
      application-layer addressing deanonymises the users it is meant to protect.
  - name: Application metadata and content exposure
    refs:
      - meijer2023tetra
      - etsi300392
    impact: >-
      A passive observer learns which SSIs are active, which talkgroups they
      join, call timing and location-area movement from the clear signalling,
      and reads the content of any SDS, status message or group voice sent on a
      clear (class 1) or already-decryptable cell, exposing operational data
      that the air interface was assumed to protect.
    preconditions: >-
      Passive decode of the downlink (the capture and link-layer steps). Content
      exposure requires clear traffic or traffic decryptable on an authorised
      system; metadata exposure requires only the unencrypted signalling and
      holds even on an AIE-encrypted (class 3) network.
    summary: >-
      Confidentiality on TETRA is an air-interface property, not an end-to-end
      one, so application content and metadata can leak above a working cipher.
references:
  - key: meijer2023tetra
    title: 'All cops are broadcasting: TETRA under scrutiny'
    authors: 'C. Meijer, W. Bokslag, J. Wetzels (Midnight Blue)'
    venue: 32nd USENIX Security Symposium (USENIX Security 23)
    year: 2023
    url: 'https://www.usenix.org/conference/usenixsecurity23/presentation/meijer'
    type: paper
  - key: cve-2022-24403
    title: 'CVE-2022-24403: TETRA TA61 identity deanonymisation'
    venue: NVD
    year: 2023
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2022-24403'
    type: cve
  - key: etsi300392
    title: 'ETSI EN 300 392-2 Terrestrial Trunked Radio (TETRA); Voice plus Data (V plus D); Part 2: Air Interface (AI)'
    authors: ETSI
    venue: ETSI
    year: 2016
    url: 'https://www.etsi.org/deliver/etsi_en/300300_300399/30039202/'
    type: standard
  - key: tetrakit
    title: 'tetra-kit: TETRA downlink decoder/recorder kit'
    authors: larryth
    venue: GitLab
    year: 2020
    url: 'https://gitlab.com/larryth/tetra-kit'
    type: tool
  - key: telive
    title: 'telive: TETRA live monitor (with osmo-tetra-sq5bpf)'
    authors: 'J. Lipkowski (sq5bpf)'
    venue: GitHub
    year: 2023
    url: 'https://github.com/sq5bpf/telive'
    type: tool
  - key: osmotetra
    title: 'osmo-tetra: Osmocom TETRA MAC/PHY experimentation code'
    authors: Osmocom
    venue: GitHub
    year: 2023
    url: 'https://github.com/osmocom/osmo-tetra'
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

TETRA's application layer is the trunking service a user actually touches: group calls, individual calls, SDS short-data messages (an SMS-like service), status messages (short coded values from a predefined set) and the fleet/talkgroup structure that routes all of them to the right radios [etsi300392]. The security question at this layer is not how the cipher works but what the service exposes: once the lower layers are decoded, what does an observer learn, and what could an attacker influence, about the operational traffic itself.

The finding this control surfaces follows from one architectural fact: confidentiality on TETRA is an air-interface property, not an end-to-end one. Air Interface Encryption (AIE) protects the payload over the radio hop between base station and radio; it does not hide the signalling that sets up a call, and it is only present at all on a class 2 or class 3 network [meijer2023tetra]. Two consequences land at the application layer. First, even on a class 3 (dynamic-key, full AIE) network the signalling leaks application metadata: which radio identities (SSIs) are active, which talkgroups they join, call timing and location-area movement. That is the raw material of traffic analysis, who is talking to whom, when and where, and it is readable without breaking the voice cipher. Second, on a class 1 (clear) network, or on traffic you can already decrypt on your own authorised system, the SDS content, status messages and group voice are readable in full, so any sensitive operational data sent on the assumption that the air interface protects it is exposed directly.

The identity metadata is worse than a simple address leak because the scheme meant to pseudonymise it is reversible. TETRA obscures radio identities with the TA61 function, but TA61 derives its value solely from the SCK (class 2) or CCK (class 3) key and is recoverable from a few known identity pairs, so SSIs can be deanonymised and tracked, part of the TETRA:BURST corpus disclosed by Midnight Blue in 2023 and catalogued as CVE-2022-24403 [meijer2023tetra][cve-2022-24403]. At the application layer this means talkgroup membership and the movements of named radios can be reconstructed even where the deployment believed identities were protected. This control reads that exposure as a finding; the active and key-recovery work that the rest of the TETRA:BURST corpus describes belongs to the attack- and cryptography-layer assessments (see /RFSAM/controls/rfsam-tetra-cr-01), and the link-layer decode and its integrity properties belong to /RFSAM/controls/rfsam-tetra-ll-01.

Two honest limits scope the result. Where an optional end-to-end encryption (E2EE) overlay is deployed, voice content stays protected even after AIE is removed, so confirm whether E2EE is actually in use before concluding the voice payload is exposed [meijer2023tetra]. And the open tooling here decodes clear and signalling content only; it does not break TEA, so on an encrypted cell the SDS and voice payload stays opaque without the key, and TEA2 (restricted, typical on EU public-safety networks) and TEA3/TEA4 are not broken by the TETRA:BURST results at all. Treat the one CVE used here as a representative application-layer weakness and check current advisories and firmware fixes. Receiving a signal is one matter; decoding or divulging other people's traffic can be an offence depending on jurisdiction, so this control is receive-and-decode only against systems you own or are explicitly authorised to test.

## Procedure

> Receive-and-decode only. TETRA commonly carries licensed public-safety and trunked traffic. Run this only against a network you own or are explicitly authorised to test, on your own receiving equipment; decoding or divulging third-party content can be illegal, and the identities, talkgroups and SDS this step reads are personal operational data. No step here transmits.

1. Start from the decoded downlink. This control consumes the output of the capture and link-layer steps, so first have a working decode of the downlink main carrier (the MCCH on slot 1), per /RFSAM/controls/rfsam-tetra-ll-01 and raw I/Q captured with RFSAM-RES-01. Confirm the network identity (MCC/MNC), location area and advertised security class are decoding before you assess the application content:
   ```bash
   gqrx
   ```
   Expected: a continuous 25 kHz pi/4-DQPSK downlink carrier located and confirmed as TETRA (not a TETRAPOL/DMR/P25/NXDN lookalike), with the main-carrier frequency noted as the decoder tune target.

2. Decode SDS, status messages and call activity with tetra-kit, which writes the application-layer content and signalling as JSON and voice as PCM [tetrakit]:
   ```bash
   ./decoder -r 42000 -t 42100
   ./recorder -r 42100 -o log.txt
   ```
   Expected: `log.txt` fills with decoded lower-MAC frames plus SDS and status messages as JSON, and voice as PCM for clear traffic. Search the JSON for SDS and status records and for the SSIs and talkgroup identifiers attached to call setup.
   > [!FLAG] exact tetra-kit invocation: the three-stage pipeline (GNU Radio pi/4-DQPSK front-end on UDP 42000, decoder to UDP 42100, recorder to `log.txt`) and the JSON SDS/status output are from the project README; the exact `-r`/`-t`/`-o` flag spellings and the JSON field names for SDS, status and SSI should be confirmed against the version you build.

3. For a live view of who is active, use telive, which consumes the SDS and voice stream from the sq5bpf patched osmo-tetra (osmo-tetra-sq5bpf) and presents a multi-timeslot display of active calls, radio identities (SSIs) and SDS messages with voice playback [telive][osmotetra]:
   ```bash
   telive
   ```
   Expected: a live panel of the cell's timeslots showing active group/individual calls, the SSIs and talkgroups involved, and SDS messages as they pass, which is the application-layer traffic-analysis picture in real time. telive plays and decodes only clear traffic or AIE traffic you can already decrypt on your own system.
   > [!FLAG] exact telive/osmo-tetra pipeline: telive requires the sq5bpf osmo-tetra fork (osmo-tetra-sq5bpf) feeding it over a UDP pipe, not the plain Osmocom build, and a GNU Radio receiver tuned to the main carrier; the exact wiring and any config-file ports were taken from the Wayfinder and project docs and were not executed here, so confirm against your build.

4. Alternatively read the protocol in Wireshark via osmo-tetra's GSMTAP output, whose TETRA dissector parses the SDS and call-control messages so you can inspect the application PDUs field by field [osmotetra]:
   ```bash
   wireshark -k -i lo -f "udp port 4729"
   ```
   Expected: GSMTAP-framed TETRA messages; apply the display filter `tetra` and drill into the SDS and call-control PDUs to read addressed SSIs, talkgroups and any clear short-data content.
   > [!FLAG] the GSMTAP loopback port (4729 is the Osmocom default) and the dissector's exact SDS/status field names vary by build and Wireshark version; confirm against the versions in use.

5. Classify the application-layer exposure. Record, from the decoded output: which SSIs and talkgroups are observable and whether TA61-obscured identities can be resolved (the deanonymisation finding, CVE-2022-24403); the call-activity metadata (who called which talkgroup, when, and any location-area movement); whether SDS and status messages are readable in content or only as metadata; and whether group voice decoded in clear, stayed opaque under AIE, or remained unintelligible under a suspected E2EE overlay. The application-layer finding is the judgement: is sensitive operational data riding on SDS/status/voice trusting the air interface, and does identity and traffic-analysis metadata leak regardless of the cipher [meijer2023tetra].

## Field case

An illustrative, receive-only assessment of an authorised target cell; every bracketed value is a placeholder for the operator's own run and must not be presented as a captured result. Scope: documented authorisation to passively assess [FILL: network operator / system name] on the operator's own infrastructure; nothing transmitted, and no third-party content decoded.

Decode baseline: the downlink main carrier at [FILL: downlink frequency, e.g. 39x.xxx MHz] was decoding per the link-layer control, reporting network identity MCC/MNC [FILL: MCC/MNC] in location area [FILL: LA] at advertised security class [FILL: 1 / 2 / 3].

Application content: from tetra-kit `log.txt` (and telive for the live view), SDS and status messages were [FILL: readable in content / present as metadata only / absent], and group voice [FILL: decoded in clear / stayed opaque under AIE / was unintelligible, suspected E2EE]. Any sensitive operational data observed in clear SDS/voice: [FILL: describe category only, e.g. dispatch text, unit status codes, or "none readable"].

Metadata and identity: observable active radio identities and talkgroups [FILL: SSIs / talkgroups, or "none resolved"]; call-activity pattern [FILL: which talkgroups were busy, call timing, any location-area movement]; TA61-obscured identities [FILL: resolvable / not attempted / not resolvable given class and known pairs] (CVE-2022-24403). End-to-end encryption: [FILL: observed / not observed; basis]. Judgement: [FILL: e.g. on this class 3 cell voice stayed protected but SSIs, talkgroup membership and call timing leaked from the clear signalling, so operational traffic analysis is feasible without breaking the cipher; or on this class 1 cell SDS content and group voice were exposed directly]. All identity, talkgroup and content fields are left bracketed for the operator's real capture.

## Remediation

Application-layer exposure on TETRA comes from treating the air interface as an end-to-end confidentiality and anonymity guarantee, which it is not, so remediation is about matching what rides on the trunking service to what the configuration actually protects [meijer2023tetra].

- **Developer (radio / application vendor):** do not design SDS- or status-based features that assume AIE hides their content end to end; where an SDS service carries sensitive operational data, provide an application-layer or end-to-end confidentiality option independent of AIE. Do not rely on TA61 identity obfuscation as a privacy control, since it is reversible (CVE-2022-24403) [cve-2022-24403]. Follow the TETRA:BURST remediation guidance and any ETSI updates.

- **Integrator (network operator/designer):** run the strongest available class and cipher (class 3 dynamic keys with a non-export cipher) so that metadata is at least the only readily observable leak, and layer end-to-end encryption on top for any voice or SDS whose confidentiality must survive a compromise of AIE, since E2EE is unaffected by the AIE/TAA1 flaws [meijer2023tetra]. Treat talkgroup structure, SSIs and call timing as observable metadata when designing fleets, and avoid encoding sensitive meaning into status-message code points that travel as signalling.

- **Operator / asset owner:** know what your users actually send. Run this assessment to confirm whether sensitive dispatch text, unit status or location is being sent over SDS, status messages or group voice on the assumption that the network protects it, and whether identities and movements are reconstructable from the signalling. Where they are, require end-to-end encryption for that traffic and move sensitive content off clear or TEA1-protected paths. Do not assume AIE provides anonymity or protects application metadata.

- **Tester (this control):** keep the assessment receive-only and scope it in writing first. The SDS, identities and talkgroups this control reads are personal operational data, so reception may be lawful while decoding or divulging third-party content frequently is not; decode only clear traffic or systems you own or are explicitly authorised to test, and leave active exploitation to the separately authorised attack-layer work.
