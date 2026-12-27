---
id: RFSAM-DMR-SP-01
title: Detect and characterise a DMR carrier
protocol: DMR
layer: SP
criticality: info
applicability:
  - DMR
  - ETSI TS 102 361
  - Tier II
  - Tier III
  - MOTOTRBO
deferred: false
objective: >-
  Determine whether a VHF/UHF land-mobile carrier can be confirmed as DMR from a
  passive spectrum survey, recognising the 12.5 kHz four-level FSK shape and, on a
  Tier II/III system, the two-slot TDMA pulsing, and recording the exact centre
  frequency (and, where a quick demod is used, the color code and slot activity)
  so a later capture/decode control acts on a known layer-1 target.
intro: >-
  DMR is easy to see in the spectrum: a 12.5 kHz four-level FSK carrier that, on a
  two-slot TDMA system, pulses in its characteristic alternating-timeslot rhythm.
  This control confirms a carrier is DMR and pins its centre frequency before any
  decoder is committed. It is observational and receive-only; the identity,
  decode and privacy questions belong to the later DMR controls.
prerequisites:
  hardware:
    - 'A receive SDR that reaches the VHF/UHF land-mobile bands: RTL-SDR Blog V4 is the canonical cheap receiver (the DMR bands sit well within its tuning range); a HackRF One works equally. A VHF or UHF antenna cut for the target band.'
  software:
    - 'A spectrum/waterfall viewer (gqrx) to confirm the carrier shape and the TDMA pulsing; optionally SDRangel, which pairs the waterfall with a built-in DMR/DSD demod so a single channel can be confirmed and the color code read without leaving the app.'
  signal:
    freq: '136 to 174 MHz (VHF) or 400 to 470 MHz (UHF) land mobile radio, plus the Tier I license-free segment at 446 MHz (PMR446 in Europe); all within an RTL-SDR range.'
    bandwidth: '12.5 kHz channel'
    modulation: 'Four-level FSK (4FSK) at 4800 symbols/s (9600 bit/s gross); two-slot TDMA splits the carrier into two alternating timeslots of roughly 27.5 ms each'
  skill: beginner
attacks: []
references:
  - key: etsi361part1
    title: 'ETSI TS 102 361-1: Digital Mobile Radio (DMR) Systems; Part 1: DMR Air Interface (AI) protocol (V2.7.1)'
    authors: ETSI
    venue: European Telecommunications Standards Institute
    year: 2024
    url: 'https://www.etsi.org/deliver/etsi_ts/102300_102399/10236101/02.07.01_60/ts_10236101v020701p.pdf'
    type: standard
  - key: sigidwiki_dmr
    title: Digital Mobile Radio (DMR)
    venue: Signal Identification Wiki (sigidwiki)
    year: 2026
    url: 'https://www.sigidwiki.com/wiki/Digital_Mobile_Radio_(DMR)'
    type: blog
  - key: gqrx
    title: 'Gqrx: software defined radio receiver (GNU Radio + Qt)'
    authors: A. Csete (csete) et al.
    venue: GitHub
    year: 2026
    url: 'https://github.com/gqrx-sdr/gqrx'
    type: tool
  - key: sdrangel
    title: 'SDRangel: SDR Rx/Tx software (DSD/DMR demod plugin)'
    authors: 'E. Griffiths (f4exb) et al.'
    venue: GitHub
    year: 2026
    url: 'https://github.com/f4exb/sdrangel'
    type: tool
tools:
  - rtl-sdr-v4
  - hackrf-one
  - gqrx
  - sdrangel
bsam: []
resources:
  - RFSAM-RES-01
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

DMR (Digital Mobile Radio, ETSI TS 102 361) is a land-mobile two-way radio standard used by commercial and professional fleets and by amateur radio, running in the VHF (136 to 174 MHz) and UHF (400 to 470 MHz) bands, with a Tier I license-free segment at 446 MHz [etsi361part1]. The whole range sits well inside an RTL-SDR tuning range, so a cheap receiver can sweep the band and see the carrier.

The air interface has a distinctive, easily recognised layer-1 signature. The signal is four-level FSK (4FSK) in a 12.5 kHz channel, and it carries a two-slot TDMA structure: one carrier is time-divided into two alternating timeslots, so a single 12.5 kHz channel carries two simultaneous calls [sigidwiki_dmr][etsi361part1]. On a waterfall this shows as a flat-topped carrier of roughly 12.5 kHz occupancy, and on a Tier II or Tier III system the TDMA burst activity flickers in the alternating-timeslot rhythm rather than sitting as one continuous transmission. The Signal Identification Wiki records exactly these recognisable facts for DMR: 4FSK modulation, a 12.5 kHz channel, and two-slot TDMA in that channel [sigidwiki_dmr]. That visual plus timing signature is what distinguishes DMR from analogue FM and from other digital land-mobile modes at the spectrum layer, before any demodulation.

> [!FLAG] the exact air-interface figures used here: 4800 symbols/s (9600 bit/s gross), the roughly 27.5 ms timeslot duration, the 4800 symbols/s four-level FSK, and the color-code range (0 to 15) are drawn from the RFSAM DMR Wayfinder facts and are defined in ETSI TS 102 361-1; the standard directory and PDF were confirmed to resolve [etsi361part1], but the specific clauses were not re-read from the document in this pass. The sigidwiki page confirms the 4FSK, 12.5 kHz and two-slot TDMA facts directly [sigidwiki_dmr]; it does not state the symbol rate or color code.

Two choices decide how a later control treats the carrier, and the spectrum survey begins to answer both. The tier and topology (Tier I fixed license-free channels, Tier II conventional, or Tier III trunked where a control channel assigns traffic channels) decide whether a decoder is pointed at one fixed channel or must follow a trunked system, and the vendor variant (generic ETSI DMR, Motorola MOTOTRBO Capacity Plus / Connect Plus, Hytera XPT) changes the slot and channel plan [etsi361part1]. At this layer you confirm the carrier is DMR and note its exact centre frequency; the tier and variant are refined at the capture step and from the cleartext signalling (see /RFSAM/controls, the DMR Identify and Capture controls).

A quick single-channel demod can go one step further without committing a full decode. SDRangel pairs its waterfall with a built-in DMR/DSD demodulator, so dropping a DMR demod on the located carrier reads the color code (the DMR network/site identifier) and shows slot activity straight from the cleartext signalling, confirming beyond doubt that the carrier is DMR and which system it belongs to [sdrangel]. That the color code and signalling are readable with no key at all is a property this survey only touches; it is developed as a finding in the DMR capture and application controls.

This control is observational and receive-only. Receiving is passive, but note that decoding or divulging the content of others traffic can be restricted or illegal depending on jurisdiction: survey only systems you own or are explicitly authorised to monitor [sigidwiki_dmr].

## Procedure

> Receive-only throughout. Spotting and characterising a DMR carrier on a waterfall is passive. Do not transmit at any step here; going active on DMR (originating, replaying or spoofing traffic) is the Attack-layer control and is lawful only on your own system under a licence or inside an RF-shielded enclosure. Monitor only systems you own or are authorised to assess.

1. Sweep the candidate band and find the carrier. Open gqrx on the receive SDR and tune to the suspected VHF or UHF land-mobile channel (or sweep the band if the exact channel is unknown) [gqrx]:
   ```bash
   gqrx
   # set device to the RTL-SDR (or HackRF), tune the candidate channel
   # (e.g. 446.09375 MHz for a PMR446 DMR channel), sample rate ~2 MS/s,
   # FFT span a few hundred kHz so a 12.5 kHz carrier is clearly resolved
   ```
   Expected: a flat-topped carrier roughly 12.5 kHz wide appears on the waterfall when the system is active. On a Tier II/III system the activity pulses in the two-slot TDMA rhythm (bursts alternating between the two timeslots) rather than sitting as one continuous FM-style transmission. An analogue FM voice carrier, by contrast, shows the varying shape of speech with no TDMA burst structure.

2. Confirm the modulation is four-level FSK and read the centre precisely. Zoom the FFT/waterfall onto the carrier and note its shape and exact centre frequency. DMR four-level FSK presents as a narrow, flat-topped digital carrier (not the two stacked tones of 2FSK and not analogue FM) occupying about 12.5 kHz [sigidwiki_dmr]. Record the exact centre; the decoder at the next step needs it.

3. (Optional) Confirm with a single-channel demod and read the color code. Rather than hand off immediately, drop SDRangel DMR/DSD demodulator on the located carrier to confirm it decodes as DMR and to read the color code and slot activity from the cleartext signalling [sdrangel]:
   ```
   # SDRangel: add an RTL-SDR/HackRF input device, set the centre to the carrier
   # from step 2, then add a "DSD Demodulator" channel and select DMR.
   ```
   Expected: the demodulator locks to the carrier and reports it as DMR with a color code (0 to 15) and activity on one or both timeslots. A successful lock and a reported color code are positive confirmation that the carrier is DMR and which system/site it is. No key is needed to read the color code and signalling.

4. Record the layer-1 profile and, if wanted, a raw capture. Write down the exact centre frequency, the 12.5 kHz occupancy, that the modulation is 4FSK, whether two-slot TDMA pulsing was seen (Tier II/III) or the channel looked continuous, and the color code if read at step 3. Optionally capture a short raw I/Q recording of the carrier for offline analysis and as evidence (RFSAM-RES-01). This profile is the line the DMR capture, privacy and application controls inherit: they are pointed at this centre frequency and, for a trunked system, at the control channel identified from here and the Identify step.

## Field case

Illustrative single-channel survey; the bracketed `[FILL: ...]` values are placeholders for the operator own authorised capture and must not be presented as measured results. It shows how the two views (waterfall shape plus an optional quick demod) confirm a carrier is DMR, not a recorded incident.

Receive chain: a UHF antenna into an RTL-SDR Blog V4, gqrx for the waterfall, SDRangel for the optional confirm-and-read.

- Locate and shape. gqrx tuned to [FILL: candidate centre frequency, e.g. a licensed UHF fleet channel or a 446 MHz PMR channel] showed [FILL: a flat-topped ~12.5 kHz carrier appearing during activity / nothing, retune or wait for traffic]. When active, the carrier [FILL: pulsed in the two-slot TDMA rhythm, indicating Tier II/III / looked continuous] and presented the narrow flat-topped four-level FSK shape rather than analogue FM [sigidwiki_dmr].
- Confirm and read. An SDRangel DSD demodulator dropped on the carrier [FILL: locked and reported DMR, color code CC = [FILL: 0 to 15], with activity on timeslot [FILL: 1 / 2 / both] / did not lock, revisit the centre frequency] [sdrangel]. Recorded centre: [FILL: exact MHz]. A short raw I/Q capture was saved for offline work (RFSAM-RES-01).

The finding this produces is simply the confirmed layer-1 target: a DMR carrier at a known centre frequency (and, if demodulated, a known color code), handed to the DMR capture/decode control. Everything the carrier carries (voice, short data, and the cleartext source/destination radio IDs and talkgroups) is read at those later layers, not here.

## Remediation

Being visible and identifiable as DMR in the spectrum is a baseline fact of the air interface, not a fixable defect: a 12.5 kHz 4FSK TDMA carrier is detectable by anyone with a cheap receiver, and the color code and signalling are sent in the clear by design [etsi361part1][sigidwiki_dmr]. The meaningful mitigations live one layer up, in what the carrier carries and how much the deployment relies on it being unseen; they are laid out in full in the DMR capture, privacy and application controls. Layered by who owns the design:

- Developer (radio / system vendor). Do not treat the air interface as confidential: the carrier is trivially detected and the color code, radio IDs, talkgroups and control signalling are transmitted in the clear regardless of any voice privacy setting [etsi361part1]. Where confidentiality matters, provide genuine encryption (a vetted AES option) rather than the weak Basic Privacy (static scramble) or Enhanced Privacy (ARC4) schemes, and document that even strong payload encryption leaves the identity and signalling observable.

- Integrator (fleet / system owner). Assume the presence, channel plan and color code of your DMR system are discoverable from outside the premises with an RTL-SDR, and that who-talks-to-whom is observable even on a system with voice privacy enabled. Choose and configure genuine encryption for any traffic that must be confidential, and verify empirically: run the sweep above against your own system and confirm what a passive listener can see and read.

- Operator (researcher / assessor). Record this layer-1 profile as a baseline so a new carrier, a changed channel plan, or a change in activity is detectable as a change against a known picture. Keep the survey receive-only: confirming and characterising a DMR carrier is passive, but decoding or divulging the content of others traffic can be restricted or illegal depending on jurisdiction, and transmitting on land-mobile spectrum is lawful only under a licence or in an RF-shielded enclosure with explicit permission [sigidwiki_dmr].
