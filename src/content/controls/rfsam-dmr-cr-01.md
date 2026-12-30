---
id: RFSAM-DMR-CR-01
title: Classify the voice privacy mode
protocol: DMR
layer: CR
criticality: medium
applicability:
  - DMR
  - MOTOTRBO
  - Hytera DMR
  - Tier II
  - Tier III
deferred: false
objective: >-
  Determine which DMR voice/data confidentiality mode a deployment uses (none,
  Basic Privacy static scramble, Enhanced Privacy ARC4, or a vendor AES option)
  by reading the in-the-clear Privacy Indicator and encryption identifiers the
  air interface announces, confirm that the radio identity, talkgroup and
  signalling stay in the clear whichever mode is in use, and on a system you are
  authorised to test confirm whether the payload is readable once the key is
  supplied (Basic Privacy by key enumeration, Enhanced Privacy with a key read
  from the codeplug).
intro: >-
  DMR makes voice/data privacy optional and weak: Basic Privacy is a static
  scramble with a tiny key space and Enhanced Privacy is an ARC4 (RC4) keystream
  keyed from the codeplug, while the radio IDs, talkgroups and signalling are
  never protected. This Cryptography-layer control classifies which mode a
  deployment runs and what it actually hides. Receiving and classifying are
  passive; supplying a key, reading a codeplug or decoding a payload is done only
  on your own or explicitly authorised systems, and monitoring or divulging
  others' traffic can be illegal depending on jurisdiction.
prerequisites:
  hardware:
    - 'An RTL-SDR (RTL-SDR V4) is enough to receive and classify: DMR sits in VHF 136 to 174 MHz and UHF 400 to 470 MHz (and the PMR446 Tier I segment), all within an RTL-SDR range. A HackRF One or USRP B210 gives more bandwidth for following a trunked site. To read an Enhanced/Basic Privacy key from a radio you own or are authorised to test, a supported DMR radio and its USB programming cable.'
  software:
    - 'gqrx or SDRangel to confirm the 12.5 kHz 4FSK carrier; DSD-FME to decode the clear signalling, read the Privacy Indicator / encryption identifiers and (with a supplied key) descramble Basic Privacy or decode Enhanced Privacy; SDRTrunk to follow a trunked (Tier III / Capacity Plus) system; dmrconfig to read the Basic/Enhanced Privacy key values from a supported radio codeplug.'
  signal:
    freq: 'VHF 136 to 174 MHz or UHF 400 to 470 MHz land mobile radio, plus Tier I at 446 MHz (PMR446). The exact centre comes from the Identify/Spectrum steps.'
    bandwidth: '12.5 kHz per carrier'
    modulation: '4FSK (four-level FSK) at 4800 symbols/s, two-slot TDMA (two ~27.5 ms timeslots per carrier). Voice uses the AMBE+2 half-rate vocoder.'
  skill: intermediate
attacks:
  - name: Cleartext identity and signalling (privacy covers only the payload)
    refs:
      - etsi_ts_102_361_1
      - dmrhub_crypto
    impact: >-
      Source and destination radio IDs, talkgroup IDs, the color code and the
      CSBK / embedded Link Control signalling are readable without any key, so a
      passive listener builds a who-talks-to-whom and traffic-pattern map even on
      an otherwise "private" system.
    preconditions: >-
      RF reception of the DMR carrier and an open decoder (DSD-FME or SDRTrunk).
      No key, pairing or authentication is involved.
    summary: >-
      DMR Basic and Enhanced Privacy protect only the voice/data payload, never
      the identity and signalling, which are always in the clear.
  - name: Basic Privacy static-scramble recovery
    refs:
      - dmrhub_crypto
      - dsdfme
    impact: >-
      The voice/data payload descrambles once the small key setting is known,
      read from a codeplug, or enumerated; Basic Privacy is a fixed per-key
      scramble sequence selected by a short key number, not a cipher.
    preconditions: >-
      The payload uses Basic Privacy and you are authorised to decode it; the key
      number (commonly a value in the 1 to 255 range) is known, read with
      dmrconfig, or tried exhaustively.
    summary: >-
      Basic Privacy is a static scrambler with a tiny key space that DSD-FME
      applies directly once the key number is supplied.
  - name: Enhanced Privacy key extraction and known-key ARC4 decode
    refs:
      - gophertrunk_ep
      - dmrhub_crypto
      - dmrconfig
      - dsdfme
      - rfc7465
    impact: >-
      The ARC4 (RC4) keystream payload is decoded once the key is supplied.
      Enhanced Privacy keys are short in common deployments (reported around 40
      bits) and are stored in the radio codeplug, so codeplug access recovers the
      key and DSD-FME then decodes the traffic; RC4 itself is a long-deprecated
      cipher.
    preconditions: >-
      The payload uses Enhanced Privacy and you are authorised to decode it, plus
      USB access to a supported radio codeplug (or the key otherwise known). There
      is no published push-button offline recovery of a well-chosen key.
    summary: >-
      Enhanced Privacy relies on the secrecy of a short, codeplug-stored RC4 key
      rather than on strong cryptography: recover or know the key and the payload
      reads; a vendor AES option, by contrast, is genuine encryption.
references:
  - key: etsi_ts_102_361_1
    title: 'Electromagnetic compatibility and Radio spectrum Matters (ERM); Digital Mobile Radio (DMR) Systems; Part 1: DMR Air Interface (AI) protocol (TS 102 361-1 V2.5.1)'
    authors: ETSI
    venue: ETSI Technical Specification (public copy via the DMR Association)
    year: 2017
    url: 'https://www.dmrassociation.org/public-downloads/standards/ts_10236101v020501p.pdf'
    type: standard
  - key: dmrhub_crypto
    title: 'Encryption in DMR: Basic Privacy, Enhanced and AES'
    venue: DMRhub
    url: 'https://dmrhub.ru/tech/en/dmr-shifrovanie'
    type: blog
  - key: gophertrunk_ep
    title: 'DMR End to End, Part 12: Enhanced Privacy, RC4 and the IV That Names the Next Superframe'
    venue: GopherTrunk
    url: 'https://gophertrunk.org/blog/deep-dives/dmr-end-to-end-12-enhanced-privacy-rc4/'
    type: blog
  - key: rfc7465
    title: Prohibiting RC4 Cipher Suites
    authors: A. Popov
    venue: IETF RFC 7465
    year: 2015
    url: 'https://www.rfc-editor.org/rfc/rfc7465'
    type: standard
  - key: dsdfme
    title: 'DSD-FME: Digital Speech Decoder, Florida Man Edition'
    authors: lwvmobile
    venue: GitHub
    url: 'https://github.com/lwvmobile/dsd-fme'
    type: tool
  - key: dmrconfig
    title: 'dmrconfig: configuration utility for DMR radios'
    authors: OpenRTX project
    venue: GitHub
    url: 'https://github.com/OpenRTX/dmrconfig'
    type: tool
tools:
  - gqrx
  - sdrangel
  - dsd-fme
  - sdrtrunk
  - dmrconfig
bsam: []
resources:
  - RFSAM-RES-01
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

DMR is a two-slot TDMA land mobile radio standard (ETSI TS 102 361-1): a 12.5 kHz 4FSK carrier at 4800 symbols/s carries two alternating timeslots, and voice is the AMBE+2 vocoder [etsi_ts_102_361_1]. Encryption is not mandatory and radios are not authenticated, so the first and most important cryptographic fact is structural: the source and destination radio IDs, the talkgroup, the color code and the CSBK / embedded Link Control signalling are sent in the clear regardless of any voice privacy, and the sibling Information-gathering and Link-layer controls (see /RFSAM/wayfinder/dmr) read them with no key at all [etsi_ts_102_361_1]. Whatever a deployment thinks it is hiding, the who-talks-to-whom map is not hidden.

Optional payload confidentiality comes in three strengths, and classifying which one is in use is the point of this control.

- **Basic Privacy** is a static scramble, not a cipher: a fixed per-key sequence selected by a small key number (community and vendor documentation describes this as commonly a value in the 1 to 255 range), applied to the voice/data payload only. The key space is tiny, the key is often stored in plain text in the codeplug, and DSD-FME descrambles the payload once the key number is supplied [dmrhub_crypto][dsdfme].
- **Enhanced Privacy** is an ARC4 (RC4) keystream. The operator key is concatenated with a 32-bit Message Indicator (MI) that is sent in the clear in the Privacy Indicator (PI) header at key-up and advanced once per superframe by a 32-bit LFSR, and the RC4 keystream is used after discarding its first 256 bytes [gophertrunk_ep]. Secondary sources report the common key length as around 40 bits [dmrhub_crypto]. RC4 is a cipher that the wider security community deprecated long ago [rfc7465], but the practical DMR weakness is not a push-button break of a strong key: it is the short key space, the weak key handling, and the fact that the key sits in a readable codeplug. The reference open decoder, DSD-FME, decodes Enhanced Privacy only when you supply the key; it performs known-key decryption, not key recovery [gophertrunk_ep][dsdfme].
- **AES** (128/256-bit), offered by some vendors as a licensed feature, is genuine encryption and is out of scope to break here; a wrong or absent key yields silence, not plaintext [dmrhub_crypto].

> [!FLAG] the "1 to 255" Basic Privacy key range and the "around 40 bits" Enhanced Privacy key length: both come from vendor/community documentation (dmrhub_crypto), not from the ETSI clause directly, and real key length and format vary between manufacturers. Treat the exact numbers as representative, not authoritative, and confirm against the specific radio codeplug.

> [!FLAG] key-recovery claims: at least one commercial vendor advertises a brute-force service against DMR Enhanced Privacy, but this is a commercial-in-confidence claim, not peer-reviewed analysis, and no open, reproducible offline key-recovery tool for a well-chosen Enhanced Privacy key was found. This control therefore demonstrates classification plus known-key decode, and treats offline key recovery as unverified.

How you classify the mode is itself cleartext. The PI header and the Link Control encryption identifiers announce, in the clear, that a payload is encrypted and which algorithm family is in use, which is exactly what DSD-FME reads and reports (and can override with a forced key assertion) [gophertrunk_ep][dsdfme]. So the mode is observable passively; only the payload needs a key.

## Procedure

> Authorised-testing framing. Steps 1 to 3 (receive, confirm the carrier, read the clear signalling and the privacy/algorithm identifiers) are passive reception and classification. Steps 4 and 5 (read a codeplug key, apply a key to decode the payload) touch radios and traffic you must own or be explicitly authorised to test; descrambling or decoding others' traffic, and monitoring or divulging it, can be illegal depending on jurisdiction. Work on your own system, test radios and captures.

1. Confirm the carrier and the centre frequency. From the Identify and Spectrum steps for this protocol (see /RFSAM/wayfinder/dmr), point a spectrum viewer at the target and confirm a 12.5 kHz 4FSK DMR carrier with the two-slot TDMA pulsing, then note the exact centre. Optionally record raw I/Q for the record (RFSAM-RES-01).
   ```bash
   gqrx
   ```
   Expected: a flat-topped four-level FSK carrier about 12.5 kHz wide that flickers in the ~60 ms two-slot rhythm on an active Tier II/III system. SDRangel can do the same and drop a DMR demodulator on the carrier in one app.

2. Decode the clear signalling with DSD-FME and read the identity map that needs no key. Feed DSD-FME from the SDR (pulse/TCP audio or an I/Q path per its examples); it autodetects DMR, or force DMR Stereo:
   ```bash
   dsd-fme -fs
   ```
   Expected: per-call lines showing the color code, timeslot, call type (group vs private), and the source and destination radio IDs, plus the embedded Link Control, all in the clear. This is the who-talks-to-whom map, present whether or not privacy is on. Add `-xr` if the DMR signal is inverted.

3. Classify the privacy mode from the clear encryption identifiers. On an encrypted call, DSD-FME reports the Privacy Indicator (PI) header / Link Control encryption identifiers that announce the algorithm family; read them to decide whether the payload is unprotected, Basic Privacy, Enhanced Privacy (ARC4), or a vendor AES option. Where the identifiers are present, the mode is readable without any key.
   Expected: either clear voice (no privacy), or an encrypted-payload indication tagged with the algorithm (a Basic Privacy scramble indication, an Enhanced Privacy / RC4 identifier, or an AES identifier). Record the mode as the primary finding. If the identifier is absent or ambiguous, DSD-FME can force a scrambler key assertion (menu key `4`) or an RC4 key assertion (menu key `6`) to test a hypothesis once you have a candidate key.
   > [!FLAG] exact on-screen labels and the mapping from the DMR Algorithm ID (for example the Enhanced Privacy DMRA value) to DSD-FME's displayed identifier vary by version; confirm against the running build's output and the DSD-FME examples rather than treating any single label as fixed.

4. For a trunked (Tier III / Capacity Plus) target, follow the system instead of camping on one channel. SDRTrunk tracks the control channel and its channel grants, logging each call with talkgroup and radio IDs; the same clear identifiers let you see the privacy mode per talkgroup across the site. Configure the system's control channel and frequencies from the Identify step in SDRTrunk's GUI, then start the decoder and watch the call log. This classifies which talkgroups are encrypted and which run in the clear.

5. On a radio you own or are authorised to test, read the key from the codeplug and confirm the payload is readable. dmrconfig reads a supported radio's codeplug to a text config that exposes the Basic/Enhanced Privacy key settings:
   ```bash
   dmrconfig -r
   ```
   Expected: the codeplug saved to `device.img` and a text `device.conf`; inspect the privacy/encryption section for the key number (Basic Privacy) or key value (Enhanced Privacy). Then supply that key to DSD-FME (Basic Privacy scramble key, or the RC4 key for Enhanced Privacy) and re-decode the same call: the payload becomes intelligible AMBE+2 voice, demonstrating that the scheme rested entirely on the secrecy of a weakly handled, codeplug-stored key. A vendor AES payload stays silent because the key is not recoverable this way, which is itself the finding that the deployment uses real encryption.
   > [!FLAG] the exact DSD-FME key-entry syntax (command-line flag vs in-app menu vs a loaded key file) depends on the build; use the DSD-FME examples/menu for the running version to load the Basic Privacy key number and the RC4 key value. dmrconfig supports a specific list of radio models (TYT MD-380/MD-UV380, Anytone AT-D868UV/878UV, Baofeng DMR, Radioddity GD-77 and similar); a model outside that list needs the vendor CPS instead.

6. Record the classification finding: the privacy mode per talkgroup (none / Basic Privacy / Enhanced Privacy / AES), the fact that identity and signalling were readable with no key in every case, and, for any Basic or Enhanced Privacy talkgroup on an authorised system, whether the payload decoded once the codeplug key was supplied. The headline is usually not the content but the exposure: weak-or-absent payload privacy plus always-clear identity.

## Field case

An illustrative conventional (Tier II) classification on an authorised system; every bracketed value is left for the operator's own run and must not be presented as a measured result. Setup: an RTL-SDR V4 on a UHF LMR channel at [FILL: centre frequency, e.g. 4xx.xxxx MHz], target system owned/authorised per [FILL: authorisation reference]; nothing transmitted.

Carrier and signalling: `gqrx` showed the 12.5 kHz 4FSK carrier pulsing in the two-slot rhythm. `dsd-fme -fs` decoded color code [FILL: 0 to 15], and per-call source/destination radio IDs and talkgroups on timeslots 1 and 2, for example source [FILL: radio ID] to talkgroup [FILL: TG], all in the clear with no key supplied.

Privacy classification: on talkgroup [FILL: TG] DSD-FME reported [FILL: the privacy indicator / algorithm identifier it displayed, e.g. clear, Basic Privacy, Enhanced Privacy/RC4, or AES]. Primary finding: [FILL: the voice privacy mode in use], while the identity and signalling were readable throughout without any key.

Known-key decode (authorised radio only): `dmrconfig -r` saved the codeplug to `device.img` / `device.conf`; the privacy section listed [FILL: key number for Basic Privacy, or key value for Enhanced Privacy]. Supplying that key to DSD-FME and re-decoding the same call produced [FILL: intelligible voice / still silent]. If intelligible, the payload privacy rested only on a codeplug-stored key; if silent on an AES talkgroup, the deployment uses genuine encryption. No key was recovered by any offline attack; the key came from a codeplug the tester was authorised to read.

## Remediation

DMR gives you no strong confidentiality for free, and never any confidentiality for identity, so remediation is about choosing the right mode and not over-trusting the weak ones [dmrhub_crypto][rfc7465].

- **Developer (radio / firmware / decoder):** do not present Basic Privacy or Enhanced Privacy as "encryption" in the UI; they are a scramble and a short-key RC4 keystream whose secrecy depends on a codeplug value [dmrhub_crypto][gophertrunk_ep]. Where genuine confidentiality is needed, implement and default to AES with adequate key length, and never emit or log key material in plaintext config exports.

- **Integrator (system designer):** pick the mode to the threat. If payload confidentiality matters, specify AES-capable radios and a real key-management process (per-system keys, rotation, controlled distribution), not Basic/Enhanced Privacy. Assume the identity, talkgroup structure and traffic patterns are public whatever mode you choose, because they are always in the clear [etsi_ts_102_361_1]; design talkgroup and ID plans knowing a passive listener can map them.

- **Operator / asset owner:** treat the codeplug as key material. Control physical and USB access to radios, since a readable codeplug hands over the Basic/Enhanced Privacy key (dmrconfig and vendor CPS both read it) [dmrconfig]; wipe or re-key lost or decommissioned radios. Do not rely on Basic or Enhanced Privacy to keep sensitive voice confidential; where it is only obscurity you need, understand that it is obscurity, and keep genuinely sensitive traffic on AES or off the air. Remember that monitoring or divulging others' traffic can be illegal; this control is for systems you own or are authorised to assess.
