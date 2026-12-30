---
id: RFSAM-P25-CR-01
title: Audit the encryption posture (clear vs DES vs AES)
protocol: P25
layer: CR
criticality: high
applicability:
  - P25
  - APCO Project 25
  - TIA-102
deferred: false
objective: >-
  Determine the real encryption posture of a P25 system by reading the cleartext
  algorithm ID (ALGID) carried per transmission: whether each sensitive talkgroup
  is actually encrypted, whether any of them ever transmits in the clear
  (ALGID 0x80, accidental or misconfigured), and whether the deprecated weak
  DES-OFB option (ALGID 0x81) is still in use where AES-256 (ALGID 0x84) should
  be. This is a passive, receive-only configuration audit of the signalled cipher,
  NOT a key-recovery or decryption exercise.
intro: >-
  P25 encryption is optional, applied per talkgroup, and signalled in the clear:
  every transmission advertises its algorithm ID whether or not the audio is
  protected. The real cryptographic exposure on P25 is configuration and metadata,
  not cryptanalysis, so this Cryptography-layer control audits what the system
  tells you it is doing. It is receive-only: no key is broken, no energy is
  transmitted, and local interception law still applies.
prerequisites:
  hardware:
    - >-
      A receive-only SDR that covers the target band: an RTL-SDR V4 reaches all
      three P25 bands (VHF 136 to 174 MHz, UHF 380 to 520 MHz, 700/800 MHz) and
      a 12.5 kHz P25 channel sits well inside its bandwidth. A HackRF One or a
      second SDR helps follow a trunked control channel plus voice channels at
      once. No transmit capability is required or used.
  software:
    - >-
      A P25 decoder that surfaces the cleartext encryption flags: DSD-FME for a
      single conventional channel (fed by rtl_fm), and OP25 (boatbod fork) or
      SDRTrunk to follow a trunked control channel and log the ALGID/KID per call.
      Trunk Recorder archives whole-system calls with their encryption metadata.
  signal:
    freq: >-
      VHF 136 to 174 MHz, UHF 380 to 520 MHz, or 700/800 MHz; 12.5 kHz channels.
      Trunked systems require the control-channel frequency first.
    bandwidth: 12.5 kHz per channel
    modulation: >-
      Phase 1 C4FM / CQPSK at 9600 symbols/s (IMBE voice); Phase 2 H-DQPSK TDMA
      (AMBE+2 voice). The ALGID is carried in the cleartext Header Data Unit and
      the LDU2 Encryption Sync on Phase 1.
  skill: intermediate
attacks:
  - name: Accidental clear (unencrypted) transmission on a protected talkgroup
    refs:
      - clark2011
    impact: >-
      Voice that policy requires to be protected is broadcast unencrypted
      (ALGID 0x80) and is interceptable by any P25 receiver in range, with no key
      needed and nothing to break.
    preconditions: >-
      A talkgroup or radio that permits selectable clear mode, or a unit manually
      keyed in the clear, where the system does not enforce encrypt-only on that
      talkgroup.
    summary: >-
      A radio keyed in the clear on a talkgroup that should be encrypted exposes
      the audio outright, a recurring documented operational failure.
  - name: Continued use of weak legacy DES-OFB
    refs:
      - clark2011
      - p25algid
      - p25encbp
    impact: >-
      Protected traffic relies on single 56-bit DES-OFB (ALGID 0x81), a
      deprecated cipher, instead of AES-256 (ALGID 0x84), narrowing the margin
      against a resourced adversary.
    preconditions: >-
      Talkgroups provisioned with DES-OFB keys rather than AES-256, often legacy
      interoperability holdovers.
    summary: >-
      DES-OFB remains a selectable P25 option and is still fielded in places
      though deprecated in favour of AES-256.
  - name: Always-cleartext control metadata (traffic analysis)
    refs:
      - clark2011
    impact: >-
      Even on a fully AES-256 system the control-channel metadata (talkgroup,
      source/unit IDs, system identity) stays in the clear, enabling traffic
      analysis and unit tracking without decrypting any audio.
    preconditions: >-
      Passive reception of the control channel. P25 defines no encryption of the
      control-channel signalling.
    summary: >-
      Encryption protects only the voice payload, not the metadata, so
      who-talks-to-whom leaks regardless of cipher.
references:
  - key: clark2011
    title: "Why (Special Agent) Johnny (Still) Can't Encrypt: A Security Analysis of the APCO Project 25 Two-Way Radio System"
    authors: S. Clark, T. Goodspeed, P. Metzger, Z. Wasserman, K. Xu, M. Blaze
    venue: 20th USENIX Security Symposium
    year: 2011
    url: https://www.usenix.org/legacy/events/sec11/tech/full_papers/Clark.pdf
    type: paper
  - key: p25algid
    title: P25 Algorithm ID (ALGID) reference
    venue: gophertrunk
    url: https://gophertrunk.org/reference/p25-algorithm-id/
    type: blog
  - key: p25encbp
    title: Best Practices for Encryption in P25 Public Safety Land Mobile Radio Systems
    authors: Project 25 Technology Interest Group (PTIG)
    venue: project25.org
    year: 2016
    url: https://project25.org/images/stories/ptig/20160830_Best_Practices_for_Encryption_Final_Draft508_0.pdf
    type: standard
  - key: dsdfme
    title: DSD-FME (Digital Speech Decoder, FME fork)
    authors: lwvmobile
    venue: GitHub
    url: https://github.com/lwvmobile/dsd-fme
    type: tool
  - key: op25repo
    title: OP25 (boatbod fork)
    authors: boatbod
    venue: GitHub
    url: https://github.com/boatbod/op25
    type: tool
tools:
  - rtl-sdr-v4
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

P25 encryption is optional in TIA-102, applied per talkgroup, and (crucially) it is announced in the clear. Every protected transmission carries an algorithm ID (ALGID), a key ID (KID) and a message indicator (the cipher's initialisation/sync value) in the cleartext signalling: on Phase 1 these ride in the Header Data Unit (HDU) at the start of a call and are repeated in the Encryption Sync of each LDU2 voice superframe, so a receiver always knows which cipher a call claims to use even when it cannot decrypt the audio [p25algid]. The decode tools surface exactly these fields, which is what makes a cryptographic audit possible without any key: you read what the system says it is doing per talkgroup [dsdfme][op25repo].

The ALGID values follow the TIA-102.AACE-A registry. The three that matter for an audit are ALGID 0x80 (CLEAR, unencrypted voice), 0x81 (DES-OFB, single 56-bit DES in output-feedback mode, the deprecated legacy option) and 0x84 (AES-256, the current recommended choice); other values exist (for example 0x85 AES-128, 0x9F Motorola DES-XL, 0xAA ADP/RC4) [p25algid].

> [!FLAG] ALGID numeric mapping (0x80 clear, 0x81 DES-OFB, 0x84 AES-256): confirmed against the gophertrunk ALGID reference [p25algid], which attributes the registry to TIA-102.AACE-A. The TIA-102 standard itself is paywalled and was not read directly in this environment; treat the exact registry assignments as representative and confirm against your decoder's own output and the current TIA document.

The honest finding at this layer is that the real P25 cryptographic exposure is configuration and metadata, not cryptanalysis. There is no open, turnkey P25 voice cracker: AES-256 (0x84) has no practical attack, and while DES-OFB (0x81) uses a cipher widely considered obsolete, recovering P25 voice from captured DES-OFB audio is not a packaged push-button operation. What actually leaks, as the landmark academic analysis of P25 documented, is threefold [clark2011]. First, accidental clear transmissions: a radio keyed in the clear on a talkgroup that should be encrypted broadcasts the audio outright, which Clark et al. found to be a frequent, repeatable operational failure in fielded systems [clark2011]. Second, the always-cleartext control metadata: talkgroups, source/unit IDs and system identity are sent unencrypted even on a fully encrypted system, which supports traffic analysis and unit tracking without breaking anything [clark2011]. Third, misconfiguration: sensitive talkgroups that are simply never provisioned with encryption, or that still run weak DES-OFB rather than AES-256 [clark2011][p25encbp].

Clark et al. also showed an active dimension that pressures encryption indirectly: P25 framing permits highly selective, low-energy jamming of only the parts of a frame needed to deny a transmission, which can push operators into falling back to clear (unencrypted) voice to keep communicating [clark2011]. That active result belongs to the Attack layer (RFSAM-P25-AT-01) and requires authorised transmission on your own contained equipment; this Cryptography-layer control stays passive and audits the resulting posture, that is, whether clear, DES or AES is actually in use per talkgroup.

This control is therefore an audit of whether encryption is enabled where policy says it must be, and whether DES is still in use, not a key-recovery exercise. It is receive-only. P25 bands are licensed public-safety and government spectrum; in many jurisdictions receiving is permitted but decoding, recording or divulging others' traffic can be unlawful, so run this only against a system you operate or are explicitly authorised to assess, and confirm local law first.

## Procedure

> Receive-only, authorised testing. Confirm you operate the target P25 system or hold explicit written authorisation to assess it, and that decoding and recording are lawful in your jurisdiction, before you decode anything. No step here transmits. Treat any captured audio or metadata as sensitive and handle it under your authorisation's scope.

1. Confirm the system profile from the Identify step (RFSAM-P25-IG-01): band and frequencies, conventional vs trunked, Phase 1 vs Phase 2, and the control-channel frequency for a trunked system. The decoder must be told the phase and (for trunking) the control channel; it will not infer them.

2. For a conventional channel, decode one channel and read the encryption flags with DSD-FME, fed by rtl_fm from the RTL-SDR (RFSAM-RES-01 to also archive the raw I/Q):
   ```bash
   rtl_fm -f 154.100M -s 48000 -g 36 -E dc - | dsd-fme -i - -fp -N 2> p25-audit.log
   ```
   Expected: for each call, DSD-FME prints the NAC, talkgroup and source/unit ID in the clear, plus the encryption indicator. An unencrypted call shows a clear/ALGID 0x80 state; an encrypted call prints the algorithm and key IDs, for example an `ALG ID` / `KEY ID` line reporting 0x84 (AES-256) or 0x81 (DES-OFB) with an encrypted (undecodable) audio payload.
   > [!FLAG] exact DSD-FME invocation and output strings: the rtl_fm-into-dsd-fme pipeline and the ALG ID / KEY ID reporting are representative of the tool's documented behaviour [dsdfme]; the precise flags and the exact label text vary by DSD-FME version and were not run against live hardware here. Confirm against `dsd-fme -h` and the project wiki for your build.

3. For a trunked system, follow the control channel with OP25 (boatbod fork) so every voice-channel grant and its cipher are logged per talkgroup:
   ```bash
   ./rx.py --args rtl --gains lna:40 -S 2400000 -q 0 -T trunk.tsv -V -2 -U 2> op25-audit.log
   ```
   Expected: OP25 locks the control channel, prints cleartext metadata (talkgroup, unit IDs, NAC, WACN/System ID) and, for each assigned voice call, the encryption state. Encrypted calls are flagged with their ALGID and KID and left as encrypted audio; clear calls decode to audio. SDRTrunk is an equivalent GUI alternative and Trunk Recorder can archive the same per-call metadata to call files.
   > [!FLAG] exact OP25 command line: `rx.py` arguments depend on the boatbod OP25 version and the per-system `trunk.tsv` configuration (control-channel frequency, NAC, system type) [op25repo]; the line above is representative and was not executed against a live system here. Build the `trunk.tsv` from the Identify-step facts and confirm flags against the boatbod wiki.

4. Build the per-talkgroup encryption inventory. From the decoder log, tabulate for every talkgroup seen: the ALGID(s) observed (0x80 clear, 0x81 DES-OFB, 0x84 AES-256, or other), the KID(s), and the count of clear vs encrypted calls over the capture window. A talkgroup that appears only as 0x84 is correctly on AES-256; one that appears as 0x81 is on deprecated DES; one that appears as 0x80 is in the clear.

5. Detect accidental clear. Watch each talkgroup that policy says must be encrypted for any call that decodes as clear (ALGID 0x80) over an extended capture. Even a single clear call on an otherwise-encrypted talkgroup is a finding: that transmission's audio was exposed to every receiver in range. Record the talkgroup, time and (cleartext) source unit ID.

6. Record the metadata-exposure baseline. Independently of the cipher, note that the control-channel metadata (talkgroups, source/unit IDs, system identity) decoded in clear throughout, confirming that traffic analysis and unit tracking are possible even where the audio is fully AES-256 [clark2011]. This is a finding in its own right, not a gap in your capture.

7. Report the posture, not a cracked key. The deliverable is the inventory from step 4 plus the exceptions from steps 5 and 6: which sensitive talkgroups are AES-256, which are still DES-OFB, which ever ran clear, and that the metadata is cleartext regardless. No audio is decrypted and no key is recovered.

## Field case

An illustrative receive-only audit of an authorised conventional P25 Phase 1 system; every bracketed value is left for the operator's own authorised run and must not be presented as measured data. Setup: an RTL-SDR V4 on a VHF antenna, DSD-FME fed by rtl_fm, decoding a single conventional dispatch channel the operator is authorised to assess. Nothing transmitted; written authorisation on file; decoding and recording confirmed lawful for this system.

Profile (from RFSAM-P25-IG-01): conventional Phase 1, NAC [FILL: e.g. 0x293], channel [FILL: e.g. 154.100 MHz], C4FM at 9600 baud.

Decode and read the flags: `rtl_fm -f 154.100M -s 48000 -g 36 -E dc - | dsd-fme -i - -fp -N` ran for [FILL: capture duration, e.g. 2 hours]. DSD-FME printed the clear NAC, talkgroup and source-unit metadata for every call and, for each, the encryption state.

Inventory: talkgroup [FILL: e.g. TG 101 "Dispatch"] appeared [FILL: count] times, all [FILL: ALGID observed, e.g. 0x84 AES-256]; talkgroup [FILL: e.g. TG 140 "Tactical"] appeared [FILL: count] times as [FILL: e.g. 0x81 DES-OFB]; talkgroup [FILL: e.g. TG 155 "Admin"] appeared [FILL: count] times as [FILL: e.g. 0x80 clear]. Accidental-clear check: [FILL: did any normally-encrypted talkgroup show a clear (0x80) call, which talkgroup, at what time, from which cleartext source unit ID, yes/no]. Metadata baseline: talkgroup and unit IDs decoded in the clear throughout, so traffic analysis was possible regardless of audio encryption.

Finding: [FILL: summarise which sensitive talkgroups are AES-256, which are still on deprecated DES-OFB, which ran clear, and whether any accidental clear transmission was observed]. The 154.100 MHz / NAC 0x293 / TG numbers above are placeholder values for a reproducible invocation, not a captured observation; every bracketed field is for the operator's real authorised run.

## Remediation

The P25 cryptographic exposure is configuration and operating practice, not a breakable cipher, so remediation is about enforcing encryption where it belongs and retiring weak options, not about hardening the radio math [clark2011][p25encbp].

- **Developer (radio and infrastructure vendor):** support AES-256 (ALGID 0x84) everywhere and treat DES-OFB (0x81) as deprecated. Make the clear/encrypted selection per talkgroup auditable and, for talkgroups provisioned as protected, offer an enforce-encrypt (strapped) mode that refuses to key in the clear rather than silently allowing selectable clear. Surface the cipher in use to the user unambiguously so a secure call is distinguishable from a clear one at a glance, a user-interface ambiguity Clark et al. tied directly to accidental clear transmissions [clark2011].

- **Integrator (system owner / fleet administrator):** provision AES-256 on every talkgroup carrying sensitive traffic, and remove DES-OFB keys wherever interoperability no longer requires them [p25encbp]. Set protected talkgroups to encrypt-only (not operator-selectable clear). Run key management and rekeying (for example OTAR) so keys can be rotated, and periodically repeat this audit to confirm no sensitive talkgroup has drifted to clear or DES. Remember that the control-channel metadata is cleartext regardless of cipher, so plan on the assumption that talkgroup activity and unit movements are observable [clark2011].

- **Operator / user:** confirm the radio is in secure mode before transmitting on a protected talkgroup, and treat the secure/clear indicator as load-bearing. Report and investigate any accidental clear transmission. Assume that even on a fully encrypted system an adversary can see who is talking, on which talkgroup, when, from the always-cleartext metadata, and factor that into operational security.
