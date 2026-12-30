---
id: RFSAM-P25-LL-01
title: Decode control-channel metadata in the clear
protocol: P25
layer: LL
criticality: medium
applicability:
  - P25
  - APCO Project 25
  - TIA-102
  - P25 Phase 1 (FDMA)
  - P25 Phase 2 (TDMA)
deferred: false
objective: >-
  Verify, passively and receive-only, that P25 link-layer control signalling
  (talkgroup grants, source/unit IDs, NAC, WACN and System ID) and the
  per-call encryption-posture flags are recoverable in the clear from the
  Common Air Interface, with no link-layer confidentiality or integrity
  protection on the metadata, even on a system whose voice is encrypted.
intro: >-
  P25 carries its control-channel signalling (who is talking, to which
  talkgroup, from which unit, on which system) in the clear even when voice is
  encrypted, and the air interface gives that metadata no confidentiality or
  integrity protection. This Link-layer control reads that metadata passively.
  It is LEGALLY SENSITIVE: licensed public-safety and trunked spectrum is
  involved, so every step here is receive-only, and decoding, recording or
  divulging others' traffic can be unlawful depending on jurisdiction. Run it
  only on your own or test systems, or with explicit authorisation.
prerequisites:
  hardware:
    - 'A receive-only SDR covering the target band: RTL-SDR V4 (covers VHF 136 to 174 MHz, UHF 380 to 520 MHz and 700/800 MHz) is enough to follow one control channel; a HackRF One gives wider instantaneous bandwidth for a multi-channel trunked site. No transmitter is used.'
  software:
    - 'A P25 decoder: OP25 (boatbod fork) or SDRTrunk to follow a trunked Phase 1/2 control channel and its assigned voice channels, DSD-FME (fed by rtl_fm) for a single conventional channel, or Trunk Recorder to archive a whole system. gqrx or SDRangel to find the control channel first.'
  signal:
    freq: 'VHF 136 to 174 MHz, UHF 380 to 520 MHz, or 700/800 MHz (764 to 870 MHz); 12.5 kHz channels'
    bandwidth: '12.5 kHz per channel; the trunking control channel is a continuous digital carrier'
    modulation: 'Phase 1: C4FM (4-level FSK) or linear CQPSK at 9600 symbols/s, IMBE voice. Phase 2: H-DQPSK TDMA with two voice timeslots, AMBE+2 voice.'
  skill: intermediate
attacks:
  - name: Cleartext control-channel metadata extraction and traffic analysis
    refs:
      - clark2011
    impact: >-
      An observer reads which talkgroups are active, which unit/source IDs
      transmit on them and the system identity (NAC, WACN, System ID, RFSS and
      site), building a fleet map and a timeline of who communicates with whom
      and when, without recovering any encryption key. On a fully AES-256
      system the voice stays opaque but this metadata is still exposed.
    preconditions: >-
      Receive access to the control channel (a continuous digital carrier on a
      trunked site) or to a conventional channel, and a P25 decoder. No key,
      pairing or handshake is required; the metadata is never encrypted.
    summary: >-
      P25 signalling leaks talkgroup, unit-ID and system-identity metadata in
      the clear regardless of voice encryption, enabling passive traffic
      analysis.
  - name: Passive unit and talkgroup tracking from source IDs
    refs:
      - clark2011
    impact: >-
      Logging the cleartext source/unit IDs and their talkgroup affiliations
      over time profiles individual radios and their activity patterns, the
      passive precursor to the active location tracking the published P25
      security analysis demonstrates.
    preconditions: >-
      Sustained receive coverage of the control channel so unit-ID to
      talkgroup grants can be accumulated over a monitoring window.
    summary: >-
      The always-cleartext source IDs let an observer fingerprint and track
      individual units and their talkgroup use passively.
  - name: Encryption-posture and accidental-clear disclosure
    refs:
      - clark2011
    impact: >-
      The decoder surfaces each call's encryption flags (algorithm ID and key
      ID) and will play and record any call sent in the clear, exposing
      talkgroups that are unencrypted by misconfiguration and radios that key
      up in the clear on a talkgroup that should be encrypted, a recurring
      operational failure the P25 air interface does nothing to prevent.
    preconditions: >-
      Receive access to the channel carrying the call; the link accepts and a
      decoder renders clear traffic with no key, and the metadata exposes the
      algorithm/key-ID flags even for encrypted calls.
    summary: >-
      Reading the cleartext ALG/KID flags and any clear audio reveals where
      encryption is missing, misconfigured or accidentally bypassed.
references:
  - key: clark2011
    title: >-
      Why (Special Agent) Johnny (Still) Can't Encrypt: A Security Analysis of
      the APCO Project 25 Two-Way Radio System
    authors: 'S. Clark, T. Goodspeed, P. Metzger, Z. Wasserman, K. Xu, M. Blaze'
    venue: 20th USENIX Security Symposium (USENIX Security 11)
    year: 2011
    url: 'https://www.usenix.org/conference/usenix-security-11/why-special-agent-johnny-still-cant-encrypt-security-analysis-apco'
    type: paper
  - key: op25repo
    title: 'OP25 (boatbod fork): GNU Radio P25 Phase 1/2 trunking decoder'
    authors: boatbod (fork of Osmocom OP25)
    venue: GitHub
    year: 2026
    url: 'https://github.com/boatbod/op25'
    type: tool
  - key: sdrtrunkrepo
    title: 'SDRTrunk: trunked mobile radio decoder, monitor and recorder'
    authors: D. Sheirer (DSheirer)
    venue: GitHub
    year: 2026
    url: 'https://github.com/DSheirer/sdrtrunk'
    type: tool
  - key: dsdfmerepo
    title: 'DSD-FME: Digital Speech Decoder (FME fork)'
    authors: lwvmobile
    venue: GitHub
    year: 2026
    url: 'https://github.com/lwvmobile/dsd-fme'
    type: tool
  - key: trunkrecorderrepo
    title: 'Trunk Recorder: records calls from P25 and SmartNet trunked systems'
    authors: 'TrunkRecorder project (L. Berndt / robotastic)'
    venue: GitHub
    year: 2026
    url: 'https://github.com/robotastic/trunk-recorder'
    type: tool
tools:
  - rtl-sdr-v4
  - hackrf-one
  - gqrx
  - op25
  - sdrtrunk
  - dsd-fme
  - trunk-recorder
bsam: []
resources:
  - RFSAM-RES-01
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

P25 is the APCO Project 25 (TIA-102) digital land mobile radio suite used by public-safety and government users. Its Common Air Interface defines framing, control messages and the voice vocoder. Phase 1 is FDMA: C4FM (a continuous-phase 4-level FSK), or the linear-equivalent CQPSK, at 9600 symbols per second in a 12.5 kHz channel, carrying IMBE voice. Phase 2 is TDMA: H-DQPSK on the downlink with two voice timeslots inside the same 12.5 kHz channel, carrying AMBE+2 voice. A system is deployed either conventional (traffic on fixed frequencies) or trunked (a continuous control channel assigns talkgroups to a pool of voice channels), so to follow a trunked conversation you must first find and track that control channel.

The security-relevant fact this control verifies is at the link layer. P25 encryption is optional and applied per talkgroup (DES-OFB, the deprecated and cryptographically weak legacy option, or AES-256, the current one), and it protects only the voice payload. The control-channel signalling that carries the talkgroup grants, the source and unit IDs, and the system identity (the Network Access Code or NAC for conventional, and the WACN, System ID, RFSS and site numbers for trunked) is sent in the clear even on an otherwise encrypted system, and the air interface provides that metadata no confidentiality and no integrity protection [clark2011]. The published security analysis of P25 documents exactly this: it names the unencrypted metadata as a distinct exposure, derives traffic analysis and active location tracking from it, and shows that the link always accepts and renders clear traffic [clark2011].

Three families of passive finding follow, all receive-only. First, **cleartext metadata extraction and traffic analysis**: decoding the control channel yields the active talkgroups, the unit/source IDs transmitting on them, and the system identity, from which an observer builds a fleet map and a timeline of who communicates with whom and when, with no key recovered and even when the voice is fully AES-256 encrypted [clark2011]. Second, **passive unit and talkgroup tracking**: the always-cleartext source IDs, accumulated over a monitoring window, fingerprint individual radios and their talkgroup affiliations, the passive precursor to the active location-tracking result in the literature [clark2011]. Third, **encryption-posture and accidental-clear disclosure**: every P25 decoder surfaces each call's encryption flags (the algorithm ID and key ID) and will play and log any call sent in the clear, so the capture reveals talkgroups left unencrypted by misconfiguration and radios that accidentally key up in the clear on a talkgroup that should be protected [clark2011].

This is a passive, receive-only control. It recovers nothing secret and breaks no key: encrypted voice (DES-OFB or AES-256) stays opaque to every tool here, and the honest value is reading the metadata the standard leaves in the clear. The scope is legally sensitive because licensed public-safety and trunked spectrum is involved; in many jurisdictions receiving is permitted but decoding, recording or divulging others' traffic can be unlawful, so confirm authorisation and local law before capture and restrict work to your own or test systems where possible.

> [!FLAG] The TIA-102 framing details (C4FM at 9600 symbols/s, the NAC/TSBK/MAC fields, the per-talkgroup DES-OFB/AES-256 design) are taken from the P25 security analysis [clark2011] and the decoder documentation cited in the tool references, not from the paywalled TIA-102 standard documents themselves, which were not opened for this draft. The specific document numbers and clause-level wording should be confirmed against TIA-102 during review.

## Procedure

> Receive-only, authorised testing only. No transmitter is used anywhere in this control. Before you begin, confirm you have authorisation to monitor the target system and that decoding or recording it is lawful in your jurisdiction; restrict work to your own or test systems where you can. Do not divulge or republish others' traffic.

1. Identify the system before decoding (see the P25 Identify-layer control, /RFSAM/controls/rfsam-p25-ig-01): the band and frequencies, conventional vs trunked, Phase 1 vs Phase 2, and the control-channel frequency for a trunked site. The decoder must be told the phase and the control-channel frequency; it will not infer them from a blind scan.

2. Find the control channel on a waterfall. A trunked control channel is a continuous, unbroken digital carrier (a steady 9600-baud buzz on Phase 1) while voice channels key up and drop:
   ```bash
   gqrx
   ```
   Expected: in the gqrx waterfall the control channel shows as a constant 12.5 kHz-wide digital carrier that never stops, unlike the intermittent voice channels. Note its centre frequency. (Optionally capture raw I/Q of the control channel for repeatable offline decoding, RFSAM-RES-01.)

3. Decode a trunked control channel with OP25 (boatbod fork) and read the cleartext metadata. OP25 follows the Phase 1 or Phase 2 control channel and decodes the TSBK/MAC signalling [op25repo]:
   ```bash
   ./rx.py --args "rtl" -N "LNA:40" -S 2400000 -f 851.0e6 -T trunk.tsv -V -2 -o 50000 -q 0 2> stderr.log
   ```
   Expected: the OP25 terminal/curses view shows the system identity (NAC, WACN, System ID, RFSS/site) and a live list of active talkgroups with the source/unit ID of each transmitting radio, plus an encryption indicator (ALG/key-ID) per call. Clear voice is played or logged; encrypted voice is marked encrypted and stays opaque. The `trunk.tsv` file names the control channel(s) and site parameters from step 1.
   > [!FLAG] The exact OP25 invocation (flags, the trunk.tsv contents, SDR gain and the `-f` control-channel frequency) depends on your SDR and target system and must be taken from the boatbod OP25 wiki [op25repo]; the command above is a representative Phase 2 trunking example, not verified against a live system in this environment.

4. Alternatively, monitor the whole system with SDRTrunk (a cross-platform Java application, launched from its release as `java -jar sdr-trunk.jar` or the bundled launcher). Configure the system's control channel and talkgroup aliases in its GUI; it decodes and records the cleartext metadata and clear audio across many channels at once and defeats no encryption [sdrtrunkrepo]. For a single conventional channel, feed DSD-FME from rtl_fm instead:
   ```bash
   rtl_fm -M fm -f 154.250M -s 24000 -g 40 - | dsd-fme -i - -fp -o /dev/null
   ```
   Expected: DSD-FME prints per-frame cleartext metadata (NAC, talkgroup, source ID, and the encryption algorithm and key-ID flags) and decodes clear IMBE/AMBE+2 voice [dsdfmerepo].
   > [!FLAG] The DSD-FME input and mode flags (`-i`, `-fp` for P25 Phase 1, the rtl_fm sample rate and gain) are representative and should be confirmed against the DSD-FME wiki [dsdfmerepo]; they were not run against a live signal here.

5. To archive a whole trunked system to per-call files with metadata for offline traffic analysis, run Trunk Recorder from a config.json describing the control channel and voice-channel pool [trunkrecorderrepo]:
   ```bash
   trunk-recorder --config=config.json
   ```
   Expected: per-call audio files and metadata (talkgroup, unit ID, start/stop times, encryption flag) are written; encrypted calls are recorded as encrypted, not decrypted.

6. Build the finding from the accumulated metadata. Over a monitoring window, record: the system identity (NAC/WACN/System ID), the observed talkgroups, the source/unit IDs seen on each and their timing, and the per-talkgroup encryption posture (which talkgroups are clear, which are DES-OFB, which are AES-256, and any accidental clear transmissions on a talkgroup that should be encrypted). The finding is that this metadata was recovered passively, with no key, from signalling the link layer leaves in the clear.

## Field case

An illustrative passive monitoring run on an authorised P25 system; the values below are placeholders for the operator's own authorised capture and must not be presented as measured results. Setup: an RTL-SDR V4 on a VHF/UHF antenna, receive-only, monitoring [FILL: conventional or trunked] P25 on [FILL: band and control-channel frequency]. Authorisation on file; nothing transmitted, no traffic divulged.

Identify: a steady digital carrier at [FILL: control-channel frequency] in the gqrx waterfall marked the trunking control channel; the system was [FILL: Phase 1 or Phase 2].

Decode: OP25 (`./rx.py --args "rtl" -N "LNA:40" -S 2400000 -f [FILL: control freq]e6 -T trunk.tsv -V -2 -o 50000 -q 0`) locked the control channel and reported system identity NAC [FILL: NAC], WACN [FILL: WACN], System ID [FILL: sysid]. Over a [FILL: duration] window it logged talkgroups [FILL: talkgroup IDs] with source/unit IDs [FILL: unit IDs], and per-call encryption flags [FILL: ALG/key-ID values observed]. Clear calls on talkgroup [FILL: talkgroup] were [FILL: audible/recorded or none]; encrypted calls were marked [FILL: DES-OFB / AES-256] and stayed opaque.

The finding, if borne out, is the whole point made tangible: who was talking, on which talkgroup, from which unit, and the system's identity were all read passively with no key, and the encryption posture (including any talkgroup left clear or any accidental clear transmission) was visible in the metadata. Every bracketed field is left for the operator's real, authorised run; none is a captured value.

## Remediation

P25 metadata exposure is structural: the TIA-102 Common Air Interface sends control-channel signalling in the clear, so this cannot be closed at the link layer without changing the standard [clark2011]. Remediation is about assuming the exposure, minimising what it reveals, and getting the optional voice encryption right. Treat the tool and option lists below as representative and check current vendor advisories and the status of the DES-OFB option.

- **Developer (radio and infrastructure vendor):** the standard offers no confidentiality for control-channel metadata, so do not imply one. Prioritise strong voice encryption (AES-256) and make it easy to enable system-wide; deprecate and discourage DES-OFB. Provide operator-visible detection and alerting for clear transmissions on talkgroups configured to be encrypted, since the air interface will accept and render clear traffic unconditionally [clark2011].

- **Integrator (system operator / builder):** enable AES-256 on every sensitive talkgroup, not just where convenient, and retire DES-OFB. Recognise that encrypting voice does not hide the metadata: talkgroup, unit-ID and system-identity signalling stays in the clear and supports traffic analysis and unit tracking regardless [clark2011]. Avoid talkgroup and unit-ID numbering or naming schemes that make the cleartext metadata more informative than it must be, and monitor your own control channel for accidental clear transmissions.

- **Operator (dispatch / end user / asset owner):** assume an adversary can see who is talking, on which talkgroup, from which unit, and when, even on a fully encrypted system, and build operational security around that. Detect and correct radios that key up in the clear on talkgroups that should be encrypted. Periodically audit the encryption posture of every sensitive talkgroup against this control's passive read, and treat any dispatch or logging system that ingests P25 metadata as consuming data that an adversary can also observe.
