---
id: RFSAM-P25-AT-01
title: Deny and degrade (RF-contained)
protocol: P25
layer: AT
criticality: high
applicability:
  - P25
  - APCO Project 25
  - TIA-102
  - Phase 1
  - Phase 2
deferred: false
objective: >-
  Assess a P25 system's resilience to active denial and to the information it
  leaks under attack (authorised, RF-contained testing only): confirm that the
  always-cleartext control-channel metadata supports traffic analysis and unit
  tracking with no transmission at all, and, for any active step, determine
  whether low-energy selective jamming of the control channel or of a protected
  talkgroup denies service and pressures operators toward clear (unencrypted)
  voice, with the entire transmit side kept inside a conducted (cabled) or
  shielded (Faraday) path on test frequencies and NEVER radiated on
  public-safety spectrum.
intro: >-
  P25 encryption is optional and per-talkgroup, but the control-channel metadata
  (talkgroups, source and unit IDs, system identity) is sent in the clear on
  every system, encrypted or not, and the standard's framing allows highly
  selective, low-energy jamming. This Attack-layer control exercises both: the
  passive traffic-analysis result needs only a receiver, while any active denial
  test is LEGALLY SENSITIVE. P25 occupies licensed public-safety spectrum;
  transmitting or jamming it over the air is illegal and endangers emergency
  communications, so every transmit step here stays inside an RF-contained
  (conducted or shielded) setup on your own equipment and test frequencies, with
  explicit authorisation, and is NEVER radiated.
prerequisites:
  hardware:
    - 'An RTL-SDR V4 (or HackRF One) as the receive chain for the passive baseline and to observe the result of any active test. For the authorised active-denial step only: a transmit-capable SDR (HackRF One), plus a conducted path (coaxial cable and a fixed attenuator) or a shielded enclosure between TX and RX so no energy reaches an antenna. An RTL-SDR cannot transmit.'
  software:
    - 'OP25 (boatbod fork) or SDRTrunk to find and follow the trunking control channel and log the cleartext metadata; optionally DSD-FME or trunk-recorder for single-channel or whole-system capture. For the active step, the HackRF tools (hackrf_transfer) as the transmit substrate; there is no packaged P25 jamming or attack tool, so the selective-jamming waveform must be engineered by the tester.'
  signal:
    freq: 'VHF 136 to 174 MHz, UHF 380 to 520 MHz, or 700/800 MHz; narrowband 12.5 kHz channels. Trunked systems carry a continuous control channel that must be tracked first.'
    bandwidth: '12.5 kHz per channel (Phase 1 FDMA; Phase 2 is TDMA with two voice timeslots inside one 12.5 kHz channel)'
    modulation: 'Phase 1: C4FM (continuous 4-level FM / 4FSK) or linear CQPSK at 9600 symbols/s. Phase 2: H-DQPSK downlink. Voice: IMBE (Phase 1), AMBE+2 (Phase 2).'
  skill: advanced
attacks:
  - name: Cleartext-metadata traffic analysis and unit tracking
    refs:
      - clark2011
    impact: >-
      Even on a fully AES-256 system, the control-channel metadata (talkgroup,
      source and unit IDs, system identity) is cleartext, so an observer learns
      who is communicating, on which talkgroup and when, enabling traffic
      analysis, unit tracking and operational-pattern inference without ever
      decrypting any audio.
    preconditions: >-
      A receiver tuned to the control channel. No key, transmission or active
      step is required; the metadata is in the clear by design.
    summary: >-
      P25 leaks enough cleartext control-channel data for traffic analysis and
      unit tracking regardless of voice encryption, the passive result this
      control measures first.
  - name: Selective control-channel / subframe jamming (denial)
    refs:
      - clark2011
    impact: >-
      P25's framing lets a low-power attacker jam only the specific subframes
      needed to prevent a transmission or control-channel update, denying service
      far more efficiently and less detectably than brute-force wideband jamming,
      which can take down a trunked site by attacking its control channel.
    preconditions: >-
      The ability to transmit a short, precisely timed signal on the target
      channel. For testing this must be confined to your own equipment inside an
      RF-contained path on test frequencies; on-air jamming of public-safety
      spectrum is illegal.
    summary: >-
      Clark et al. showed selective subframe jamming denies P25 transmissions at
      a fraction of the energy of full jamming, the active denial this control
      reproduces only in a contained lab.
  - name: Clear-fallback pressure
    refs:
      - clark2011
    impact: >-
      Selectively jamming an encrypted talkgroup degrades it enough that
      operators, under operational pressure, may fall back to a clear
      (unencrypted) talkgroup to keep communicating, exposing traffic that was
      meant to be protected.
    preconditions: >-
      The selective-jamming capability above, plus an operational context in
      which clear fallback is an available and tempting response to degraded
      encrypted service.
    summary: >-
      Denial is not only an availability attack: pressuring a protected talkgroup
      toward clear voice turns a jam into a confidentiality compromise.
references:
  - key: clark2011
    title: "Why (Special Agent) Johnny (Still) Can't Encrypt: A Security Analysis of the APCO Project 25 Two-Way Radio System"
    authors: 'S. Clark, T. Goodspeed, P. Metzger, Z. Wasserman, K. Xu, M. Blaze'
    venue: 20th USENIX Security Symposium
    year: 2011
    url: 'https://www.usenix.org/conference/usenix-security-11/why-special-agent-johnny-still-cant-encrypt-security-analysis-apco'
    type: paper
  - key: op25repo
    title: 'OP25 (boatbod fork): GNU Radio based P25 receiver and trunking decoder'
    authors: boatbod
    venue: GitHub
    year: 2026
    url: 'https://github.com/boatbod/op25'
    type: tool
  - key: sdrtrunkrepo
    title: 'SDRTrunk: trunked mobile radio decoder, monitor and recorder'
    authors: D. Sheirer
    venue: GitHub
    year: 2026
    url: 'https://github.com/DSheirer/sdrtrunk'
    type: tool
tools:
  - rtl-sdr-v4
  - hackrf-one
  - op25
  - sdrtrunk
bsam: []
resources:
  - RFSAM-RES-01
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

P25 (APCO Project 25, the TIA-102 suite) carries digital public-safety voice as a narrowband 12.5 kHz signal: Phase 1 is C4FM (or linear CQPSK) at 9600 symbols/s, Phase 2 is H-DQPSK TDMA. On a trunked system a continuous control channel assigns talkgroups to a pool of voice channels, so to follow any conversation a receiver must first find and track that control channel. Encryption is optional and applied per-talkgroup (legacy DES-OFB, or current AES-256), but the control-channel signalling that carries talkgroup grants, source and unit IDs and system identity is sent in the clear on every system, encrypted or not. That cleartext metadata, and the protocol's framing, are what the Attack layer exercises.

Clark, Goodspeed, Metzger, Wasserman, Xu and Blaze analysed P25's security at the 20th USENIX Security Symposium and reported two results that remain representative [clark2011]. First, a passive eavesdropper routinely recovers information: the metadata that stays in the clear supports traffic analysis and unit tracking even when the voice is encrypted, and implementation and user-interface weaknesses cause accidental clear transmissions on talkgroups that should be protected [clark2011]. Second, P25's framing permits highly efficient and difficult-to-detect active attacks: selective subframe jamming, in which a low-power attacker jams only the specific portions of a frame needed to prevent a transmission or a control-channel update, denies service at a small fraction of the energy a brute-force wideband jammer would need, and is correspondingly hard to detect and locate [clark2011].

Three attack families follow. **Traffic analysis** is passive and needs only the receive chain: reading the cleartext control channel reveals who is talking to whom, on which talkgroup, and when, without breaking any key [clark2011]. **Selective jamming** is active denial: attacking the control channel of a trunked site, or the subframes of a target transmission, denies service efficiently and quietly [clark2011]. **Clear-fallback pressure** chains the two: selectively degrading an encrypted talkgroup can push operators, under pressure to keep communicating, onto a clear talkgroup, turning an availability attack into a confidentiality exposure [clark2011].

> [!FLAG] the jamming-energy and detectability characterisation (low-power, selective, hard to detect): stated per Clark et al. 2011 from the search-indexed abstract and summary of that paper; the specific energy figures and the exact subframes targeted were not re-derived from the full paper text in this environment.

There is no packaged, ready-to-run P25 jamming or attack tool. The published selective-jamming result was engineered against an SDR, and reproducing it means building a timed waveform, not running a binary, which is why this control cites the research and uses a programmable radio as the honest substrate rather than shipping a weapon. This control is LEGALLY SENSITIVE and is written as a fully RF-contained exercise. P25 occupies licensed public-safety spectrum feeding live emergency communications; transmitting or jamming it over the air is illegal in essentially every jurisdiction and endangers responders. The passive traffic-analysis step (steps 1 to 2) is receive-only and is the main practical result; any active step (steps 3 to 5) assumes authorised testing on your own equipment, over a conducted (cabled, attenuated) or shielded (Faraday-enclosure) path on test frequencies, with explicit written permission, and NEVER a radiating antenna.

## Procedure

> Receiving and decoding (steps 1 to 2) are passive, but monitoring, decoding or divulging others' P25 traffic can itself be unlawful depending on jurisdiction, so confirm authorisation and local law first and prefer your own or test systems. The active steps (3 to 5) are LEGALLY SENSITIVE: before any transmit step, confirm the TX output is terminated into a cable or a shielded enclosure (never an antenna), that attenuation keeps the signal inside that path, that you are on a test frequency and not live public-safety spectrum, and that you have written authorisation. Jamming P25 on-air is illegal and dangerous.

1. Find and follow the control channel, then read the cleartext metadata (RFSAM-RES-01). Point OP25 (boatbod) at the system's control-channel frequency from the Identify step; a trunk configuration file (`trunk.tsv`) holds the control-channel frequency, NAC and system parameters [op25repo]:
   ```bash
   ./rx.py --args 'rtl' -N 'LNA:47' -S 2400000 -f 854.0e6 -q 0 -T trunk.tsv -V -2 -U 2> stderr.2
   ```
   Expected: OP25 locks the control channel and prints a live stream of cleartext signalling: talkgroup grants, source and unit IDs, NAC, WACN and System ID. Encrypted voice stays opaque (an ENC or ALGID flag appears), but the metadata is readable. SDRTrunk is the GUI alternative and logs the same per-talkgroup metadata [sdrtrunkrepo].
   > [!FLAG] the exact `rx.py` flags: representative of boatbod OP25 usage and subject to change between versions; confirm against the current OP25 wiki for your build. Not executed in this environment.

2. Record the traffic-analysis finding with no transmission. Over a monitoring window, log which talkgroups are active, which unit IDs key up and when, and whether any audio is clear on talkgroups that should be encrypted (an unexpected clear-voice frame on a protected talkgroup is an accidental-clear finding). This is the whole passive result: who is communicating, on which talkgroup, when, derived from cleartext metadata without decrypting anything [clark2011].

3. (Authorised active test only.) Build the RF-contained path. Connect the transmit-capable SDR's output to the observing RTL-SDR's input through coaxial cable and a fixed attenuator so no energy reaches an antenna, or place both inside a shielded enclosure, and choose a test frequency that is not live public-safety spectrum. An RTL-SDR is receive-only and cannot be the transmitter. With no radiating element and an offset test carrier, the denial test never leaves the bench; this step is what makes the rest lawful.

4. (Authorised active test only.) Exercise selective denial against the control channel inside the contained path. There is no packaged P25 jammer: the tester engineers a short, timed signal on the control-channel frequency (within the enclosure, on the test carrier), using the HackRF as the transmit substrate. A continuous or gated tone from a baseband I/Q file streamed into the contained path is the simplest denial to demonstrate the principle; reproducing Clark et al.'s subframe-selective jamming requires timing the burst to the frame structure, which is custom engineering, not a released tool [clark2011]:
   ```bash
   hackrf_transfer -t jam_baseband.iq -f 433920000 -s 2000000 -x 10
   ```
   Expected: the HackRF streams the crafted samples onto the offset test carrier inside the enclosure. Keep `-x` (TX gain) as low as still disturbs the receiver, to stay within the enclosure's isolation. Nothing is radiated on a P25 band.
   > [!FLAG] the selective-subframe waveform: not supplied here and not shipped by any tool; a plain tone demonstrates denial but not the energy-efficient subframe selectivity of the published result, which must be engineered against the frame timing. Treat the command above as the transmit substrate, not a P25 attack.

5. (Authorised active test only.) Observe the denial and any clear fallback on the receiver you placed in the contained path. With OP25 from step 1 running on the retuned receiver, watch whether the control channel loses lock, whether talkgroup grants stop or voice channels fail to decode, and, if a protected talkgroup was the target, whether operators of a test system fall back to a clear talkgroup. Record the resilience finding: the pair of (did the contained denial degrade or deny the service) and (did it induce clear fallback) [clark2011].

6. Document the result against the system's configuration: whether encryption is enabled on every sensitive talkgroup, whether weak DES-OFB is still in use, how much is exposed by the always-cleartext metadata alone, and how the system behaved under the contained denial test. The P25 crypto-layer and application-layer assessments (RFSAM-P25-CR-01 and RFSAM-P25-AP-01, when present) carry the configuration-audit side of these findings.

## Field case

An illustrative exercise; the passive metadata log uses placeholders for the operator's own authorised capture and the active-test values are placeholders for a contained run, none of which may be presented as measured results. Legal note first: capture was of [FILL: your own / an explicitly authorised test system], under written authorisation and consistent with local law; any active step was fully RF-contained with no antenna connected.

Passive baseline (receive-only): OP25 locked the control channel at [FILL: control-channel frequency, e.g. 854.0 MHz] with `./rx.py --args 'rtl' -N 'LNA:47' -S 2400000 -f 854.0e6 -q 0 -T trunk.tsv -V -2 -U 2> stderr.2` and logged [FILL: number] distinct talkgroups and [FILL: number] unit IDs over a [FILL: duration] window. System identity read in the clear: NAC [FILL], WACN [FILL], System ID [FILL]. Encryption posture observed: [FILL: which talkgroups showed an ENC/ALGID flag, which were clear, and whether any clear voice appeared on a talkgroup expected to be encrypted]. This metadata, recovered without decrypting any audio, is the traffic-analysis finding made concrete: who talked to whom, on which talkgroup, when.

Active denial (contained, authorised): HackRF One TX output cabled through a [FILL: attenuation, e.g. 40 to 60 dB] attenuator into an RTL-SDR V4, no antenna connected, inside [FILL: shielded enclosure or fully conducted], on offset test carrier [FILL: test frequency]. `hackrf_transfer -t jam_baseband.iq -f 433920000 -s 2000000 -x 10` streamed the crafted signal into the contained path while OP25 observed on the retuned receiver. Result: [FILL: did the control channel lose lock / did grants stop / after how long, and did a protected test talkgroup fall back to clear]. The offset test frequency and the `433920000` carrier are a contained-lab placeholder, not a P25 band; every bracketed field is left for the operator's real authorised run, and no selective-subframe waveform is provided.

## Remediation

P25 authenticity and the cleartext control channel are properties of the TIA-102 standard, so remediation is largely operational: encrypt what must be encrypted, assume the metadata is exposed, and plan for denial [clark2011].

- **Developer (radio / infrastructure vendor):** retire the weak DES-OFB option in favour of AES-256; make encrypted operation the default and accidental clear transmission on a protected talkgroup hard to do and clearly alarmed, since user-interface and implementation weaknesses that leak clear traffic are a documented P25 failure mode [clark2011]. Treat the control channel as a denial target: detect and report anomalous jamming or loss of lock rather than silently degrading.

- **Integrator (system owner deploying P25):** audit that encryption is actually enabled on every sensitive talkgroup (not merely available), and that no tactical talkgroup runs in the clear by misconfiguration. Assume the control-channel metadata (talkgroups, unit and source IDs, system identity) is readable by anyone in range and model the traffic-analysis and unit-tracking exposure accordingly, even on a fully AES-256 system [clark2011]. Plan resilience against selective control-channel jamming: redundant control channels or sites, monitoring for denial, and a defined procedure for operating when the trunked control channel is unavailable.

- **Operator / public-safety user:** never let a jammed or degraded encrypted talkgroup drive an unplanned fallback to clear voice for sensitive traffic; have an agreed, encrypted alternative and a decision rule, because clear fallback under denial pressure is exactly the confidentiality exposure selective jamming is designed to provoke [clark2011]. Report suspected jamming (sudden loss of a trunked site, difficulty keying up) as a security event, not only an RF fault.

- **Tester (this control):** keep the entire transmit side RF-contained. P25 is licensed public-safety spectrum carrying live emergency communications; jamming or transmitting on it over the air is illegal and dangerous. Run the passive traffic-analysis steps receive-only and within local law, and confine any active-denial step to your own equipment inside a conducted (cabled, attenuated) or shielded (Faraday) path on a test frequency, with explicit written authorisation and the lowest TX gain that still demonstrates the effect, verifying no energy escapes the enclosure.
