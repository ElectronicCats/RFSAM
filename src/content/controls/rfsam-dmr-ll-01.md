---
id: RFSAM-DMR-LL-01
title: Passive decode of DMR link-layer framing and identities
protocol: DMR
layer: LL
criticality: low
applicability:
  - DMR
  - MOTOTRBO
  - Hytera
deferred: false
objective: >-
  Determine whether a DMR carrier can be decoded passively to the point that the
  link-layer framing (TDMA slot structure and color code) and the cleartext
  identities (source and destination radio IDs, call type and talkgroup) are
  readable, even when voice privacy is enabled.
intro: >-
  A DMR carrier can be demodulated and framed with a cheap SDR, and the link
  layer then hands over the color code, the two TDMA timeslots, and the source
  radio ID, destination (talkgroup or radio ID) and call type for every
  transmission. These identity and signalling fields are sent in the clear by
  the ETSI air interface regardless of whether voice privacy is on, so a passive
  listener can build a who-talks-to-whom map without any key. This control owns
  the link-layer decode; the optional voice privacy and transmit-side findings
  belong to the Break-crypto and Attack steps of the DMR Wayfinder.
prerequisites:
  hardware:
    - 'Any VHF/UHF-capable SDR: an RTL-SDR V4 is enough because DMR sits well inside its range; a HackRF One or USRP B210 also works'
    - 'A VHF/UHF antenna for the target band (136 to 174 MHz or 400 to 470 MHz)'
  software:
    - 'DSD-FME (single-channel conventional decode)'
    - 'SDRTrunk (multi-channel and Tier III trunk following)'
    - 'gqrx or SDRangel to confirm the carrier first'
  signal:
    freq: '136 to 174 MHz (VHF) or 400 to 470 MHz (UHF) land mobile radio; Tier I license-free use at 446 MHz'
    bandwidth: '12.5 kHz per channel'
    modulation: '4FSK (four-level FSK) at 4800 symbols/s, two-slot TDMA (two ~27.5 ms timeslots per 60 ms frame)'
  skill: intermediate
attacks:
  - name: Passive traffic-flow and identity mapping
    refs:
      - etsi361-1
      - etsi361-2
    impact: >-
      Builds a who-talks-to-whom and activity map from the air alone: which
      radio IDs transmit, to which talkgroups or radio IDs, when, and on which
      color code and slot. Amateur radio IDs resolve to named operators through
      public registries; fleet IDs can be resolved from a captured codeplug.
    preconditions: >-
      Receive-only access to the carrier and the ETSI-mandated clear addressing;
      no key, no pairing and no cooperation from the system are required.
    summary: >-
      The DMR air interface carries the source and destination addresses, call
      type, talkgroup and color code as cleartext link-layer fields, so passive
      decoding yields the full identity and traffic-flow picture even on a system
      that enables voice privacy.
  - name: Signalling exposure under voice privacy
    refs:
      - etsi361-2
    impact: >-
      Defeats the assumption that enabling privacy hides the conversation:
      Basic Privacy (a static scramble) and Enhanced Privacy (an ARC4 keystream)
      protect only the voice or data payload, so the identities, call setup and
      talkgroup structure stay fully readable while the audio is scrambled.
    preconditions: >-
      A target running Basic or Enhanced Privacy on the payload while leaving the
      ETSI link-layer signalling in the clear, which is the normal case because
      the standard does not protect that signalling.
    summary: >-
      Voice privacy on DMR encrypts the payload only; the link-layer identity and
      signalling remain cleartext, so the metadata finding of this control holds
      regardless of the privacy mode in use.
references:
  - key: etsi361-1
    title: 'ETSI TS 102 361-1: Digital Mobile Radio (DMR) Systems; Part 1: DMR Air Interface (AI) protocol (v2.7.1)'
    venue: ETSI
    year: 2026
    url: 'https://www.etsi.org/deliver/etsi_ts/102300_102399/10236101/02.07.01_60/'
    type: standard
  - key: etsi361-2
    title: 'ETSI TS 102 361-2: Digital Mobile Radio (DMR) Systems; Part 2: DMR Voice and Generic Services and Facilities (v2.5.1)'
    venue: ETSI
    year: 2023
    url: 'https://www.etsi.org/deliver/etsi_ts/102300_102399/10236102/02.05.01_60/'
    type: standard
  - key: dsdfme
    title: 'DSD-FME: Digital Speech Decoder, FME fork'
    authors: lwvmobile
    venue: GitHub
    year: 2026
    url: 'https://github.com/lwvmobile/dsd-fme'
    type: tool
  - key: sdrtrunk
    title: 'SDRTrunk: decoding, monitoring and recording trunked mobile radio from SDRs'
    authors: D. Sheirer
    venue: GitHub
    year: 2026
    url: 'https://github.com/DSheirer/sdrtrunk'
    type: tool
tools:
  - gqrx
  - sdrangel
  - dsd-fme
  - sdrtrunk
bsam: []
resources:
  - RFSAM-RES-01
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

DMR is a two-slot TDMA land mobile radio standard defined by ETSI TS 102 361 (parts 1 to 4). The air interface puts 4FSK (four-level FSK) at 4800 symbols/s into a 12.5 kHz channel, and splits the single carrier into two alternating timeslots of about 27.5 ms, so one channel carries two independent calls [etsi361-1]. A decoder that recovers the symbols and frames the bursts does not need any key to read the link-layer control fields: the standard carries the color code (a 4-bit network/site identifier, 0 to 15), the timeslot, the call type (group or private), and the source and destination addresses (a talkgroup or a radio ID) in the clear, in the burst sync and embedded signalling and in the Link Control and CSBK (Control Signalling Block) messages [etsi361-1][etsi361-2]. The voice payload itself is the proprietary AMBE+2 half-rate vocoder [etsi361-2].

The link layer therefore leaks identity by design. There is no authentication of radios in the base air interface: a radio ID is asserted, not proven, and every burst a radio sends announces who it is, who it is calling and on which talkgroup. A passive observer with a cheap SDR can log this and reconstruct a who-talks-to-whom and activity map. Amateur radio IDs resolve to named operators through public registries, and fleet IDs can be resolved from a captured codeplug (the codeplug and transmit-side findings belong to the Attack step, see the [DMR Wayfinder](/RFSAM/wayfinder/dmr)).

Enabling voice privacy does not change this. The optional confidentiality schemes, Basic Privacy (a static scramble selected by a small key number) and Enhanced Privacy (an ARC4 keystream), protect only the voice or data payload; they do not protect the identity and signalling, which remain cleartext [etsi361-2]. So even on a system that operators believe is private, the metadata finding of this control stands: the who, the when and the talkgroup structure are observable. Reading or descrambling the payload itself is the Break-crypto step and is out of scope here.

> [!FLAG] Public DMR ID registries (for example RadioID.net) are widely used to resolve amateur radio IDs to callsigns and operators; the registry front page could not be fetched past a browser-check interstitial during research, so treat the "resolves to a named operator" step as a well-known practice rather than a checked URL and confirm the current registry before relying on it.

## Procedure

Receive-only throughout. Monitor only systems you own or are explicitly authorised to monitor: receiving is passive, but decoding or divulging other people's communications is restricted or illegal in many jurisdictions. Nothing in this control transmits.

1. Confirm the carrier and read off the exact centre frequency. Point gqrx (or SDRangel) at the suspected DMR channel and look for a 12.5 kHz 4FSK carrier that, on a Tier II or III system, pulses in the two-slot TDMA rhythm (an idle-then-active flicker at roughly a 60 ms period):
   ```bash
   gqrx
   ```
   Expected: a flat-topped four-level FSK carrier about 12.5 kHz wide on the waterfall, with the characteristic slot pulsing. Note the exact centre frequency before handing off to a decoder.

2. Decode a single conventional channel with DSD-FME, fed from the SDR, and read the cleartext link-layer fields. Capture raw I/Q first if you want a repeatable file (RFSAM-RES-01), or stream live:
   ```bash
   rtl_fm -M fm -f 433.4M -s 48000 -g 30 - | dsd-fme -fr -i - -o pulse
   ```
   Expected: DSD-FME locks to DMR, then for each transmission prints the color code, the active timeslot, the call type (Group or Private), and the source and destination IDs, for example a line reporting `Color Code=1`, `Slot 1`, `Group Call`, `Source=2342001`, `Target=9`. Clear voice decodes to audio on the `pulse` output; a payload under Basic or Enhanced Privacy shows as scrambled while the identity fields above stay readable.

   > [!FLAG] DSD-FME flag syntax and the exact printed field labels vary by version (`-fr` selects the DMR/MOTOTRBO decoder, and DSD-FME can also read an SDR directly instead of through an rtl_fm pipe). Confirm the invocation and the output format against the current DSD-FME wiki for your build [dsdfme].

3. For a trunked system (Tier III, Motorola Capacity Plus or Connect Plus) or to watch a whole site, use SDRTrunk instead of a single-channel decoder. Configure the system's control-channel frequency and let SDRTrunk follow the channel grants; it decodes the conventional and assigned voice channels and logs each call:
   ```bash
   # launch the GUI, then add the DMR system and its control-channel frequency
   ./bin/sdr-trunk
   ```
   Expected: SDRTrunk's event log lists each call with its talkgroup and source/destination radio IDs and timestamps, and records clear audio; encrypted payloads are logged with their identities but not decoded [sdrtrunk].

4. Turn the logged bursts into a finding. From the DSD-FME output or the SDRTrunk event log, tabulate the distinct source radio IDs, the talkgroups and destination IDs they called, the color code and slot, and the activity timeline. This is the who-talks-to-whom and activity map the clear link layer exposes.

5. Record the result: which identity and signalling fields were readable without any key (expected: all of color code, slot, call type, source and destination IDs, talkgroup), and whether the voice payload was clear or privacy-protected (noting that the identity map held either way).

## Field case

An illustrative receive-only exercise; every bracketed field is for the operator's own authorised run and must not be presented as a measured result. Setup: an RTL-SDR V4 with a VHF/UHF antenna, monitoring [FILL: your own amateur DMR hotspot or repeater, or a system you are explicitly authorised to monitor] on [FILL: centre frequency, e.g. 433.4000 MHz]. Receive-only; nothing transmitted. Written authorisation on file where the system is not your own.

Confirm and decode: gqrx showed [FILL: yes/no] a 12.5 kHz 4FSK carrier with two-slot pulsing at the noted frequency. Running `rtl_fm -M fm -f 433.4M -s 48000 -g 30 - | dsd-fme -fr -i - -o pulse` produced [FILL: paste one representative decoded header line, verbatim, showing Color Code, Slot, call type, Source and Target]. The source radio ID [FILL: ID] called [FILL: talkgroup or target ID]; color code [FILL: 0 to 15]; slot [FILL: 1 or 2].

Identity map: [FILL: how many distinct source IDs and talkgroups were observed over the capture window, and the window length]. Privacy check: the voice payload was [FILL: clear / scrambled under Basic or Enhanced Privacy], and the identity fields above were [FILL: still readable / not readable] in that case. The finding is the pair (the link-layer identity and signalling decoded without any key) and (whether voice content was additionally protected).

## Remediation

The identity and signalling exposure is inherent to the ETSI DMR air interface and cannot be removed without changing the standard, so remediation is about not over-trusting "privacy" and about treating DMR metadata as observable rather than about securing the radio link [etsi361-1][etsi361-2].

- **Developer (radio and infrastructure vendor):** do not present Basic or Enhanced Privacy as confidentiality for anything but the payload; document clearly that radio IDs, talkgroups, color code and call signalling are always transmitted in the clear and that there is no radio authentication. Where genuine confidentiality is required, offer and default to a real cipher (AES) for the payload, and avoid reusing static Basic Privacy key numbers.

- **Integrator (system designer):** treat the talkgroup and radio-ID plan as public information. Do not rely on a DMR system to conceal who is talking to whom, organisational structure, or activity patterns; if that metadata is sensitive, carry the sensitive traffic on a bearer that protects headers as well as payload. Segregate sensitive operations from talkgroups whose identities and timing can be mapped from the air.

- **Operator / asset owner:** assume every transmission reveals the source and destination identities, the talkgroup and the timing, even with voice privacy enabled, and that amateur IDs can be resolved to named operators through public registries. Plan operations on that assumption, and periodically self-assess by running this passive decode against your own system to see exactly what a listener can reconstruct.
