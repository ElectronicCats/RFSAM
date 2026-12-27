---
id: RFSAM-TETRA-LL-01
title: Passively decode the downlink link layer
protocol: TETRA
layer: LL
criticality: medium
applicability:
  - TETRA
  - TMO downlink
deferred: false
objective: >-
  Determine whether the TETRA downlink lower MAC and control channel (MCCH) can
  be passively decoded on the system under test, and establish which link-layer
  data is readable in the clear (network identity MCC/MNC, location area,
  security class, radio identities/SSIs, talkgroups, SDS metadata) versus
  protected by Air Interface Encryption, together with the link's integrity and
  authentication properties.
intro: >-
  Much of TETRA's link layer is readable without breaking its ciphers: the
  downlink control channel broadcasts the network identity, cell parameters and
  security class in the clear, and even on an encrypted (class 3) network the
  signalling that sets up calls leaks identities, talkgroups and SDS metadata.
  This link-layer control verifies passive decode of that signalling and
  assesses the documented integrity and authentication weaknesses of the air
  interface (the TETRA:BURST corpus), without decrypting any traffic you are not
  authorised and able to decrypt. It is receive-and-decode only and legally
  sensitive: TETRA commonly carries licensed public-safety and trunked traffic,
  so scope strictly to systems you own or are explicitly authorised to test.
prerequisites:
  hardware:
    - 'A receive SDR covering the target band: RTL-SDR V4 for the 380 to 430 MHz emergency/commercial bands, or a HackRF One for the ~806 to 870 MHz band or to see several carriers at once. A receive antenna for the band. No transmit hardware is used by this control.'
  software:
    - 'tetra-kit (GNU Radio pi/4-DQPSK receiver plus its decoder and recorder), or the osmo-tetra-sq5bpf patched build feeding telive; GNU Radio; Wireshark with its TETRA dissector for GSMTAP.'
  signal:
    freq: '380 to 400 MHz (emergency services), also 410 to 430 MHz and ~806 to 870 MHz (commercial). 25 kHz channels; downlink and uplink separated by a fixed duplex spacing (often 10 MHz).'
    bandwidth: '25 kHz per channel'
    modulation: 'pi/4-DQPSK at 18 ksymbol/s (36 kbit/s gross), 4-slot TDMA; slot 1 of the main carrier is the control channel (MCCH)'
  skill: advanced
attacks:
  - name: Adversary-induced keystream re-use (unauthenticated frame counters)
    cve:
      - CVE-2022-24401
    refs:
      - meijer2023tetra
      - cve-2022-24401
    impact: >-
      Recovery of keystream for arbitrary frames on any TEA variant, giving a
      decryption (and injection) oracle for those frames without the key.
    preconditions: >-
      An active adversary able to send crafted messages to a mobile station and
      observe its responses; works because the IV is seeded from TDMA frame
      counters that the infrastructure broadcasts unauthenticated.
    summary: >-
      The link layer authenticates neither the TDMA frame counters that seed the
      AIE IV, so manipulating a station's view of them provokes keystream
      re-use, the clearest link-layer integrity weakness this control motivates.
  - name: AIE message malleability (missing integrity check)
    cve:
      - CVE-2022-24404
    refs:
      - meijer2023tetra
      - cve-2022-24404
    impact: >-
      Bit-by-bit manipulation of cleartext under the encryption, so an active
      adversary can alter message content despite AIE being in use.
    preconditions: >-
      Active access to the encrypted air-interface traffic; follows directly
      from the use of a stream cipher with no cryptographic integrity check.
    summary: >-
      AIE provides confidentiality but no message integrity, so encrypted
      link-layer frames are malleable, a property assessed at this layer.
  - name: DCK-to-zero authentication downgrade
    cve:
      - CVE-2022-24400
    refs:
      - meijer2023tetra
      - cve-2022-24400
    impact: >-
      Forces the derived cipher key DCK to zero, collapsing the confidentiality
      of a class 3 (dynamic-key) link from a man-in-the-middle position.
    preconditions: >-
      A MITM adversary that can predict the mobile station challenge RAND2
      during the authentication exchange.
    summary: >-
      A flaw in the authentication procedure lets a MITM set the session key to
      zero, the link-layer authentication weakness that undermines AIE key setup.
  - name: Identity deanonymisation (TA61)
    cve:
      - CVE-2022-24403
    refs:
      - meijer2023tetra
      - cve-2022-24403
    impact: >-
      Efficient encryption/decryption of arbitrary radio identities, enabling
      tracking and deanonymisation of radios (SSIs) on the network.
    preconditions: >-
      Knowledge of three known encrypted/unencrypted identity pairs; the TA61
      identity-encryption value is derived solely from the SCK (class 2) or CCK
      (class 3).
    summary: >-
      The identity-encryption scheme protecting SSIs is reversible from a few
      known pairs, so link-layer addressing leaks the identities it is meant to
      hide.
references:
  - key: meijer2023tetra
    title: 'All cops are broadcasting: TETRA under scrutiny'
    authors: 'C. Meijer, W. Bokslag, J. Wetzels (Midnight Blue)'
    venue: 32nd USENIX Security Symposium (USENIX Security 23)
    year: 2023
    url: 'https://www.usenix.org/conference/usenixsecurity23/presentation/meijer'
    type: paper
  - key: cve-2022-24400
    title: 'CVE-2022-24400: TETRA authentication flaw allowing DCK set to zero'
    venue: NVD
    year: 2023
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2022-24400'
    type: cve
  - key: cve-2022-24401
    title: 'CVE-2022-24401: adversary-induced keystream re-use on TETRA AIE'
    venue: NVD
    year: 2023
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2022-24401'
    type: cve
  - key: cve-2022-24403
    title: 'CVE-2022-24403: TETRA TA61 identity deanonymisation'
    venue: NVD
    year: 2023
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2022-24403'
    type: cve
  - key: cve-2022-24404
    title: 'CVE-2022-24404: lack of cryptographic integrity check on TETRA AIE traffic'
    venue: NVD
    year: 2023
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2022-24404'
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
  - key: osmotetra
    title: 'osmo-tetra: Osmocom TETRA MAC/PHY experimentation code'
    authors: Osmocom
    venue: GitHub
    year: 2023
    url: 'https://github.com/osmocom/osmo-tetra'
    type: tool
  - key: telive
    title: 'telive: TETRA live monitor (with osmo-tetra-sq5bpf)'
    authors: 'J. Lipkowski (sq5bpf)'
    venue: GitHub
    year: 2023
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

TETRA's air interface is pi/4-DQPSK at 18 ksymbol/s in a 25 kHz channel, carrying four TDMA timeslots; slot 1 of the main carrier is the control channel (MCCH), and the downlink is a continuous base-to-radio transmission [etsi300392]. The lower MAC maps logical channels onto those slots, and the MCCH broadcasts the cell's identity and parameters, the Mobile Country Code (MCC), Mobile Network Code (MNC), location area and the advertised security class, in the clear, because a radio must read them before it can register [etsi300392]. That is the first reason this control pays off: the network identity, cell structure and security class are observable on a passive receiver with no key at all.

The second reason is that confidentiality on TETRA is an air-interface property, not an end-to-end one. Air Interface Encryption (AIE) uses the TEA1 to TEA4 stream ciphers under the TAA1 authentication and key-management suite, and protects the payload over the radio hop; it does not hide the signalling that sets up a call [meijer2023tetra]. So even on a class 3 (dynamic-key, full AIE) network, the link layer exposes which radio identities (SSIs) are active, which talkgroups they join, call timing and location-area movement, and the metadata of SDS short-data messages. On a class 1 (clear) network, or on traffic you can already decrypt on your own authorised system, the SDS content and group voice become readable as well. Which class, cipher and mode (TMO trunked vs DMO direct) are running decides what is observable, which is why that homework belongs to the Identify step before this one.

The link layer's integrity and authentication properties are where the documented weaknesses live, disclosed as TETRA:BURST by Midnight Blue in 2023 and catalogued as CVE-2022-24400 through CVE-2022-24404 [meijer2023tetra]. Four of them are link-layer properties this control is meant to surface. The IV that seeds AIE is derived from TDMA frame counters that the infrastructure broadcasts without authentication, so an active adversary who manipulates a station's view of those counters can provoke keystream re-use and recover keystream for arbitrary frames on any TEA variant (CVE-2022-24401) [meijer2023tetra][cve-2022-24401]. Because AIE is a stream cipher with no cryptographic integrity check, encrypted frames are malleable bit by bit (CVE-2022-24404) [meijer2023tetra][cve-2022-24404]. The authentication exchange can be downgraded: a MITM that predicts the mobile-station challenge RAND2 can force the derived cipher key DCK to zero (CVE-2022-24400) [meijer2023tetra][cve-2022-24400]. And the scheme that is supposed to anonymise radio identities (TA61) is reversible from a few known pairs, so SSIs can be deanonymised and tracked (CVE-2022-24403) [meijer2023tetra][cve-2022-24403]. The separate TEA1 key-reduction backdoor (CVE-2022-24402) and the practical key-recovery work that follows from it belong to the cryptography and attack layers, not here; this control stops at reading the clear signalling and establishing these link-layer properties.

Be candid about scope. These tools decode; they do not decrypt. None of them breaks TEA, TEA2 (restricted, typical on EU public-safety networks) and TEA3/TEA4 are not broken by the TETRA:BURST results at all, and where an optional end-to-end encryption (E2EE) overlay is deployed the voice stays unintelligible even after AIE is removed [meijer2023tetra]. Treat the CVE list as a representative corpus and check current advisories and firmware fixes. Receiving a signal is one matter; decoding or divulging other people's traffic can be an offence depending on jurisdiction, so this control is receive-and-decode only against systems you own or are explicitly authorised to test.

## Procedure

> Receive-and-decode only. TETRA commonly carries licensed public-safety and trunked traffic. Run this only against a network you own or are explicitly authorised to test, on your own receiving equipment; decoding or divulging third-party traffic can be illegal. No step here transmits.

1. Confirm the target and find the downlink control carrier first (this is the Identify/Survey homework this control depends on). On a waterfall, a TETRA base station shows a continuous 25 kHz downlink carrier with the 4-slot TDMA burst structure; sweep the candidate bands to locate the main carrier (the MCCH):
   ```bash
   gqrx
   ```
   Expected: one or more constant-envelope 25 kHz carriers in the band (commonly 380 to 400 MHz for emergency services). Note the downlink main-carrier centre frequency; that is the tune target for the decoder. Confirm it is TETRA (pi/4-DQPSK, 25 kHz, 4-slot TDMA) and not a lookalike (TETRAPOL, DMR, P25, NXDN are incompatible).

2. Demodulate and decode with tetra-kit (the lowest-friction path). Build it, then run the three stages, which communicate over UDP sockets rather than shell pipes [tetrakit]:
   ```bash
   ./build.sh
   cd phy && gnuradio-companion pi4dqpsk_rx.grc
   ```
   In the flowgraph, tune to the downlink main-carrier frequency from step 1 (and set the baseband offset if the carrier is not at DC). The phy stage transmits demodulated symbols on UDP 42000. Then start the decoder and recorder:
   ```bash
   cd decoder && ./decoder -r 42000 -t 42100
   cd recorder && ./recorder -r 42100 -o log.txt
   ```
   Expected: `log.txt` fills with decoded lower-MAC frames, SDS and status messages as JSON, and voice as PCM for clear traffic. The decoder receives phy output on UDP 42000 and emits JSON on UDP 42100; `-o out.bits` on the decoder records the raw bitstream for offline replay with `-i`.
   > [!FLAG] exact tetra-kit invocation: build steps (`./build.sh`, `gnuradio-companion pi4dqpsk_rx.grc`) and the UDP 42000/42100 data flow and `log.txt` output are from the project README; the exact `-r`/`-t`/`-o` flag spellings and the flowgraph's sample rate (the README notes it works with RTL-SDR dongles at 2 Mbps but does not state the flowgraph default) should be confirmed against the version you build.

3. As an alternative, decode with osmo-tetra and read the protocol in Wireshark. The osmo-tetra receiver scripts demodulate the downlink and `tetra-rx` decodes the lower MAC, emitting GSMTAP that Wireshark's TETRA dissector parses [osmotetra]:
   ```bash
   wireshark -k -i lo -Y gsmtap
   ```
   Expected: GSMTAP-framed TETRA MAC messages in Wireshark, letting you read the MCCH broadcast (MCC/MNC, location area, security class) and the signalling exchanges frame by frame. For a live multi-timeslot view of active calls, SSIs and SDS, feed the sq5bpf patched build (osmo-tetra-sq5bpf) into telive [telive].
   > [!FLAG] exact osmo-tetra pipeline: the osmo-tetra project wiki was not reachable for this draft, so the receiver-script name and the `tetra-rx` command line and GSMTAP port are described from the Wayfinder and the repository's known design rather than quoted from current docs; confirm the exact invocation and loopback port against the build you use.

4. Classify what you can read. From the decoded output, record: the network identity (MCC/MNC) and location area, the advertised security class (1 clear, 2 SCK, 3 DCK/CCK AIE), the active SSIs and talkgroups, SDS message metadata (and content where clear), and whether an E2EE overlay leaves voice unintelligible after AIE. The link-layer finding is the pair: which signalling is readable in the clear on this network, and which payload stays protected by AIE [meijer2023tetra].

5. Assess the link-layer integrity and authentication properties against the observed configuration. Note that the TDMA frame counters that seed the AIE IV are broadcast unauthenticated (the keystream-reuse precondition, CVE-2022-24401), that AIE carries no message-integrity check (malleability, CVE-2022-24404), and whether the network runs a TEA variant and class exposed to the DCK-to-zero (CVE-2022-24400) and identity-deanonymisation (CVE-2022-24403) results. Do not attempt the active exploitation of these properties under this control; the active and key-recovery steps are the attack- and cryptography-layer assessments and are authorised-only, RF-contained territory.

## Field case

An illustrative passive-decode run against an authorised test network; every bracketed value is left for the operator's real capture and must not be presented as a measured result. Setup: an [FILL: RTL-SDR V4 or HackRF One] on a band antenna, receiving only, against [FILL: the authorised network/cell under test], with written authorisation on file. Nothing transmitted.

Survey: `gqrx` showed a continuous 25 kHz downlink carrier with the 4-slot burst structure at [FILL: downlink main-carrier frequency, e.g. 39x.xxx MHz]; confirmed pi/4-DQPSK TETRA, not a lookalike.

Decode: after `./build.sh`, the GNU Radio flowgraph `pi4dqpsk_rx.grc` was tuned to that carrier and `./decoder` plus `./recorder -o log.txt` were started. `log.txt` recorded [FILL: did lower-MAC frames and SDS JSON appear, yes/no]. From the MCCH the decoded network identity was MCC [FILL: ...] / MNC [FILL: ...], location area [FILL: ...], advertised security class [FILL: 1, 2 or 3]. Active radio identities and talkgroups observed in the signalling: [FILL: SSIs / talkgroups, or "none readable"]. SDS: [FILL: metadata only / content readable, note whether the network is clear or AIE].

Integrity/authentication finding: [FILL: on this class N network, which signalling was clear and which payload stayed encrypted; note whether an E2EE overlay left voice unintelligible after AIE, and which of the CVE-2022-24400/24401/24403/24404 preconditions hold given the observed cipher and class]. The whole point made tangible: on an encrypted cell, identities, talkgroups and SDS metadata were still readable from the clear signalling, while the voice/SDS payload stayed opaque without the key.

## Remediation

The readable-signalling and integrity/authentication weaknesses are air-interface properties of the standard, so link-layer remediation is about not relying on AIE for what it does not provide and driving affected systems to fixed configurations [meijer2023tetra].

- **Developer (radio / infrastructure vendor):** apply the TETRA:BURST fixes and the updated algorithm set (ETSI published TEA5 to TEA7 in response); do not depend on TEA1 for confidentiality, and ensure AIE is paired with a message-integrity mechanism so encrypted frames are not malleable (the missing check is CVE-2022-24404) [meijer2023tetra][cve-2022-24404]. Harden the authentication exchange so a predictable RAND2 cannot force DCK to zero (CVE-2022-24400) [cve-2022-24400].

- **Integrator (network operator/designer):** run class 3 (dynamic-key AIE) rather than class 1 or 2, deploy an end-to-end encryption overlay for sensitive voice so confidentiality does not rest on the air interface alone, and prefer a cipher not affected by the TETRA:BURST results (TEA2/TEA3/TEA4 are not broken by them; TEA1 is) [meijer2023tetra]. Treat the clear MCCH broadcast and the signalling metadata as inherently observable and design operational security around that fact.

- **Operator / asset owner:** assume that identities, talkgroups, call timing and SDS metadata are visible to any passive receiver even on an encrypted network (deanonymisation is CVE-2022-24403), and do not send sensitive operational detail over SDS or clear voice on the assumption that the air interface hides it [cve-2022-24403]. Track vendor advisories and firmware updates for the TETRA:BURST corpus, and confirm which cipher, security class and E2EE configuration your fleet actually runs rather than assuming the strongest.
