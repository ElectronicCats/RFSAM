---
id: RFSAM-P25-SP-01
title: Survey P25 channels and find the control channel
protocol: P25
layer: SP
criticality: low
applicability:
  - P25
  - APCO Project 25
  - TIA-102
  - P25 Phase 1 (FDMA/C4FM)
  - P25 Phase 2 (TDMA)
deferred: false
objective: >-
  Determine, before committing a decoder, whether P25 energy is present at the
  test site and characterise it from the RF environment alone: which 12.5 kHz
  channels are active, whether the system is conventional (fixed frequencies) or
  trunked (a continuous control channel), and whether the waveform is Phase 1
  (C4FM/FDMA, 9600 baud) or Phase 2 (TDMA), so that a later decode step is
  pointed at the right frequency, phase and (for trunking) control channel rather
  than a blind scan. Receive-only.
intro: >-
  P25 public-safety traffic is narrowband (12.5 kHz) and, on a trunked system,
  follows a continuous control channel that assigns talkgroups to a pool of voice
  channels, so you must find and characterise the control channel before any
  decode makes sense. This Signal Presence control confirms the band is alive,
  locates the active channels and identifies the control channel and waveform
  from a waterfall and occupancy sweep. It is observational and receive-only:
  monitoring public-safety radio, and especially decoding or divulging others'
  traffic, is restricted or unlawful in many jurisdictions, so confirm
  authorisation and local law first.
prerequisites:
  hardware:
    - 'A receive-only SDR that reaches the P25 bands: an RTL-SDR Blog V4 tunes past 1.7 GHz and covers VHF (136 to 174 MHz), UHF (380 to 520 MHz) and the 700/800 MHz public-safety bands, which is enough to survey and find the control channel. A HackRF One gives wider instantaneous bandwidth for scanning a larger slice of the 700/800 MHz band or a multi-channel trunked site at once. An appropriate band antenna for the target band.'
  software:
    - 'A spectrum/waterfall viewer (gqrx, or SDRangel which adds a built-in digital-voice demodulator for sanity-checking modulation) to confirm energy and recognise the steady control-channel carrier; rtl_power (from the rtl-sdr package) for a quantitative occupancy sweep across the band; optionally OP25 (boatbod fork) to lock a candidate control channel and read its cleartext identity (NAC, WACN, System ID) as confirmation that the carrier is genuinely P25.'
  signal:
    freq: 'VHF 136 to 174 MHz, UHF 380 to 520 MHz, or 700/800 MHz public-safety land mobile radio; narrowband 12.5 kHz channel spacing. Deployed conventional (fixed frequencies) or trunked (a continuous control channel plus a pool of voice channels).'
    bandwidth: '12.5 kHz per channel. Phase 1 is one FDMA channel per 12.5 kHz; Phase 2 packs two TDMA voice timeslots into the same 12.5 kHz.'
    modulation: 'Phase 1: C4FM (continuous-phase 4-level FM, i.e. 4FSK) or the linear-equivalent CQPSK at 9600 symbols/s. Phase 2: H-DQPSK on the downlink and H-CPM on the subscriber uplink, TDMA. Voice vocoder IMBE (Phase 1) and AMBE+2 (Phase 2).'
  skill: intermediate
attacks:
  - name: Control-channel metadata traffic analysis and unit tracking
    refs:
      - clark2011
    impact: >-
      The P25 control channel carries talkgroup grants, source/unit IDs and
      system identity (NAC, WACN, System ID) in the clear on every system,
      including a fully AES-256 encrypted one, so an observer can map who is
      communicating, on which talkgroup, when, and track units over time, without
      ever decrypting any audio.
    preconditions: >-
      Receive access to the control channel, which this survey locates. No key,
      pairing or handshake protects the metadata; it is cleartext by design.
    summary: >-
      The always-cleartext control-channel metadata is the intelligence this
      survey exposes; locating and characterising the control channel is its
      precondition.
  - name: Clear (unencrypted) voice exposure
    refs:
      - clark2011
    impact: >-
      Encryption in P25 is optional and applied per-talkgroup, and is frequently
      misconfigured; sensitive talkgroups left unencrypted, or radios that key in
      the clear on a talkgroup that should be encrypted (a recurring operational
      failure), expose the audio outright to any passive receiver.
    preconditions: >-
      A talkgroup running clear, by configuration or accident, within receive
      range. Detected at this layer only as the presence of plainly voice-like
      channels; the decode itself is a link-layer step.
    summary: >-
      Where encryption is missing or misapplied, the voice is in the clear and
      the survey is the first step that shows it is there to be read.
  - name: Selective jamming of the control channel (denial / forced clear fallback)
    refs:
      - clark2011
    impact: >-
      P25 framing permits highly selective, low-energy jamming that denies
      transmissions and can pressure operators into falling back to clear voice,
      a result documented in the academic P25 security work.
    preconditions: >-
      A transmitter on the control-channel frequency, which this survey
      identifies. The active transmit technique is an Attack-layer concern and is
      NOT performed here; the survey only establishes the dependency (the control
      channel) that such an attack would target.
    summary: >-
      The continuous control channel this survey finds is also the single point
      whose denial degrades the whole trunked system; the active attack is out of
      scope for this receive-only control.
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
  - key: ptig
    title: 'Project 25 Technology Interest Group (PTIG): the TIA-102 P25 standards suite'
    authors: Project 25 Technology Interest Group
    venue: project25.org
    year: 2026
    url: 'https://www.project25.org/'
    type: standard
  - key: op25repo
    title: 'OP25 (boatbod fork): GNU Radio P25 Phase 1/2 receiver and trunking decoder'
    authors: boatbod (fork of Osmocom OP25)
    venue: GitHub
    year: 2026
    url: 'https://github.com/boatbod/op25'
    type: tool
  - key: sdrtrunkrepo
    title: 'SDRTrunk: trunked mobile radio decoder/monitor (P25 Phase 1/2, SmartNet)'
    authors: Dennis Sheirer (DSheirer)
    venue: GitHub
    year: 2026
    url: 'https://github.com/DSheirer/sdrtrunk'
    type: tool
  - key: dsdfmerepo
    title: 'DSD-FME: Digital Speech Decoder (FME fork), P25 Phase 1/2 single-channel decoder'
    authors: lwvmobile
    venue: GitHub
    year: 2026
    url: 'https://github.com/lwvmobile/dsd-fme'
    type: tool
tools:
  - rtl-sdr-v4
  - hackrf-one
  - gqrx
  - sdrangel
  - op25
bsam: []
resources:
  - RFSAM-RES-01
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

P25 (APCO Project 25) is a suite of digital land-mobile-radio protocols for public-safety and government users, standardised as TIA-102 and administered through the TIA TR-8 committee [ptig]. It occupies narrowband 12.5 kHz channels in three bands (VHF 136 to 174 MHz, UHF 380 to 520 MHz, and the 700/800 MHz public-safety bands) and is deployed in two topologies that decide how you capture: conventional, where traffic sits on fixed frequencies, and trunked, where a continuous control channel assigns talkgroups to a pool of voice channels dynamically [ptig]. On a trunked system a conversation is only followable if you first find and track the control channel, so locating that channel is the central job of a P25 survey.

The waveform forks the same way. Phase 1 is FDMA: one logical channel per 12.5 kHz, modulated as C4FM (continuous-phase 4-level FM, equivalently 4FSK) over the air, or its linear CQPSK equivalent, at 9600 symbols per second [ptig]. Phase 2 is TDMA: two voice timeslots inside a 12.5 kHz channel, H-DQPSK on the downlink and H-CPM on the subscriber uplink, and a receiver must follow the control channel to know the slot structure [ptig]. A survey does not need to demodulate any of this to be useful, but it does need to recognise the signatures: a trunking control channel is a continuous, unbroken digital carrier (a steady 9600-baud buzz on Phase 1) that never drops, whereas voice channels key up and release.

The security posture is the reason the presence question matters. Encryption in P25 is OPTIONAL in TIA-102, applied per-talkgroup, and uses either the deprecated and cryptographically weak DES-OFB or the current AES-256; it is frequently misconfigured [clark2011]. Two things leak regardless of any key: the control-channel metadata (talkgroup, source/unit IDs, NAC, WACN, System ID) is sent in the clear on every system, encrypted or not, which supports traffic analysis and unit tracking; and accidental clear transmissions, where a radio keys unencrypted on a talkgroup that should be protected, expose audio outright, a recurring operational failure documented in the academic P25 security work [clark2011]. That same work (Clark et al., USENIX Security 2011) also showed that P25 framing permits highly selective, low-energy jamming that can deny transmissions and pressure operators into clear fallback [clark2011]. A passive survey is the first step that surfaces all three: it finds the control channel whose cleartext metadata is readable, flags plainly voice-like (unencrypted) channels, and establishes the control-channel dependency that a denial attack would target. Reading the metadata itself is a link-layer step (OP25, SDRTrunk, DSD-FME) that this control hands off to [op25repo][sdrtrunkrepo][dsdfmerepo]; none of those tools breaks encryption, and nor does anything here.

> [!FLAG] Detailed waveform parameters (C4FM as continuous-phase 4FSK at exactly 9600 symbols/s, Phase 2 H-DQPSK/H-CPM, IMBE/AMBE+2 vocoders): taken from the protocol Wayfinder and the PTIG standards description; the authoritative TIA-102 Common Air Interface documents (which specify these exactly) are paywalled and were not read directly for this draft.

This control is receive-only throughout. In many jurisdictions receiving public-safety radio is permitted but decoding, recording or divulging others' traffic can be unlawful; survey your own or test systems, or systems you have explicit authorisation to monitor, and confirm local law before capture.

## Procedure

> Receive-only, passive survey. No transmission. Confirm authorisation and local monitoring law before you begin; in some jurisdictions even decoding others' P25 metadata is restricted. Nothing in this procedure keys a transmitter.

1. Fix the band and candidate frequencies from the Identify step. For a licensed system the assigned frequencies are usually discoverable from the national regulator's licence database (for example the FCC ULS in the United States) and community frequency references; pick the band (VHF, UHF or 700/800 MHz) and the frequency span to sweep. Characterising conventional vs trunked and Phase 1 vs Phase 2 is the goal of the steps below.

2. Sweep the band for channel occupancy with a quantitative power scan (RFSAM-RES-01). `rtl_power` steps an RTL-SDR across the span and bins the energy; a 12.5 kHz bin width matches the P25 channel grid. Example for an 800 MHz slice (substitute your target span):
   ```bash
   rtl_power -f 851M:862M:12.5k -i 10 -g 40 -e 2m p25_sweep.csv
   ```
   Expected: a CSV of time-stamped power per 12.5 kHz bin. Occupied P25 channels stand out as bins consistently above the noise floor; render it (for example with a heatmap script such as the one shipped with rtl-sdr-tools) to see which 12.5 kHz slots are busy. This gives you the candidate channel list without touching a decoder.

3. Open a live waterfall on the busiest candidates to tell the control channel from voice. Launch gqrx on the RTL-SDR (or SDRangel for a multi-channel view), tune to a candidate, and watch the behaviour over time:
   ```bash
   gqrx
   ```
   Expected: in the waterfall, a trunking control channel is a continuous, unbroken carrier that never drops, and in an NFM demod it is a steady, uninterrupted digital buzz; voice channels, by contrast, key up and release as calls come and go. Note the frequency of the continuous carrier as the candidate control channel. A conventional system shows no such permanent carrier, just intermittent traffic on fixed frequencies.

4. Confirm the waveform looks like P25 and not another 12.5 kHz digital mode. In SDRangel, an NFM or digital-voice demod of a C4FM channel shows the characteristic 4-level signal; the tone is distinctly different from analogue FM. This visual/aural check is enough for the presence finding. To positively confirm the carrier is P25 (and not DMR, which shares the band and the tools), lock it with a decoder that reads the cleartext control identity. OP25's receiver can be pointed at the candidate control channel to print the NAC, WACN and System ID:
   ```bash
   ./rx.py --args rtl -N 'LNA:40' -S 2400000 -f 851012500 -q 0 -T trunk.tsv -V -2 -l http:0.0.0.0:8080 2> stderr.log
   ```
   Expected: OP25 locks the control channel and logs the system identity (NAC, WACN, System ID) and talkgroup activity in the clear; seeing a valid NAC/WACN confirms P25 and whether it is following a Phase 1 or Phase 2 control channel [op25repo].
   > [!FLAG] The exact OP25 `rx.py` invocation (sample rate, gain, trunking `.tsv` layout, and the -2 Phase 2 flag) varies by OP25 version and system; use the boatbod OP25 wiki for the current flags rather than this line verbatim. DSD-FME fed by `rtl_fm` is an equivalent single-channel confirmation for a conventional channel, with its own version-dependent syntax [op25repo][dsdfmerepo].

5. Record the characterisation and hand it to the decode step. Capture: band and occupied 12.5 kHz channels; conventional vs trunked; for a trunked system the control-channel frequency; Phase 1 (C4FM) vs Phase 2 (TDMA); and, if a decoder locked, the system identity (NAC, WACN, System ID) and which talkgroups appear. These are the parameters a link-layer decode control (OP25, SDRTrunk, trunk-recorder) needs so it is pointed at the right channel and phase rather than scanning blind. Optionally save a short I/Q capture of the control channel (RFSAM-RES-01) as evidence of presence.

## Field case

An illustrative passive survey of an authorised test / own system; every captured value below is a placeholder for the operator's real run and must not be presented as a measured result. Receive-only, no transmission; authorisation and local law confirmed beforehand.

Band and sweep: an 800 MHz public-safety allocation was swept with `rtl_power -f [FILL: span, e.g. 851M:862M]:12.5k -i 10 -g 40 -e 2m p25_sweep.csv` on an RTL-SDR Blog V4 with a [FILL: antenna]. The heatmap showed [FILL: number] consistently occupied 12.5 kHz channels against the noise floor.

Control channel: in gqrx, the carrier at [FILL: control-channel frequency, e.g. 851.0125 MHz] was continuous and never dropped across the observation window, while the channels at [FILL: voice-channel frequencies] keyed up and released; it was recorded as the candidate control channel. The remaining busy channels behaved as voice.

Confirmation: pointing OP25 at the candidate with `./rx.py --args rtl -N 'LNA:40' -S 2400000 -f [FILL: control freq in Hz] -q 0 -T trunk.tsv -V -2 -l http:0.0.0.0:8080` [FILL: did it lock; record the NAC, WACN and System ID it printed, and whether it reported a Phase 1 or Phase 2 control channel]. Characterisation handed to the decode step: [FILL: conventional or trunked; Phase 1 or Phase 2; control-channel frequency; system identity]. The 851.0125 MHz figure and the sweep span are representative placeholders for a reproducible invocation, not a captured observation; every bracketed field is left for the operator's real run.

## Remediation

A passive survey produces findings about the surveyed system's configuration and exposure, not a vulnerability to patch in the receiver. Remediation is therefore guidance to the people who build, deploy and operate the P25 system the survey characterised.

- **Developer (radio and infrastructure vendor):** make strong encryption (AES-256) the configurable default for sensitive talkgroups and provide clear indication, on the radio and at the console, when a talkgroup is transmitting in the clear so accidental clear transmissions are caught. Retire the weak legacy DES-OFB option, or at least surface its use prominently; it is deprecated and cryptographically weak [clark2011]. The cleartext control-channel metadata is mandated by the TIA-102 air interface and cannot be removed without changing the standard, so document that exposure honestly rather than implying the control channel is private [ptig][clark2011].

- **Integrator (system owner configuring the system):** audit that encryption is actually enabled on every sensitive talkgroup, not merely available, and that no tactical talkgroup is running clear by misconfiguration. Replace DES-OFB with AES-256 everywhere it is still in use. Treat the control channel as fully observable by anyone with a cheap SDR: its talkgroup, unit-ID and system-identity metadata are readable even on a fully encrypted system, which supports traffic analysis and unit tracking, so minimise what unit-ID and talkgroup structure reveals operationally [clark2011].

- **Operator / asset owner:** assume the band is being surveyed. Train against accidental clear transmissions on encrypted talkgroups, and monitor for them, since a single clear key-up exposes the audio outright [clark2011]. Understand that the continuous control channel is the single point whose jamming degrades the whole trunked system, so have a degraded-mode and conventional-fallback plan and the means to detect a selective-jamming or forced-clear-fallback condition [clark2011].
