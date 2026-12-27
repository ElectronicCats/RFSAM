---
id: RFSAM-DMR-IG-01
title: Inventory the DMR system, color codes, talkgroups and radio IDs
protocol: DMR
layer: IG
criticality: low
applicability:
  - DMR
  - ETSI TS 102 361
  - DMR Tier I
  - DMR Tier II (conventional)
  - DMR Tier III (trunked)
  - Motorola MOTOTRBO (Capacity Plus / Connect Plus)
  - Hytera XPT
deferred: false
objective: >-
  Inventory the DMR deployment before any active or decode step: its band and
  carrier frequency, its tier and topology (Tier I license-free, Tier II
  conventional, or Tier III / proprietary trunked), its vendor variant, the
  color code, the talkgroup and radio-ID plan, and the voice-privacy mode in
  use, built from passive reception of the cleartext signalling plus OSINT, with
  no transmission and no reliance on any key.
intro: >-
  Before capturing or decoding a DMR system you establish what it is, because
  the air interface is fixed by ETSI TS 102 361 but the deployment varies. DMR
  sends the source and destination radio IDs, the talkgroup, the color code and
  all the control signalling in the clear regardless of whether voice privacy is
  enabled, so a passive listener can inventory who talks to whom, on which
  talkgroups, with no key at all. This information-gathering control turns that
  cleartext signalling, the regulatory licence record and the public ID
  registries into an inventory: band, tier, variant, color code, talkgroups,
  radio IDs and privacy mode. Reception is passive, but decoding or divulging
  other people's communications is restricted or illegal in many jurisdictions,
  so run this only against a system you own or are explicitly authorised to
  monitor.
prerequisites:
  hardware:
    - 'An RTL-SDR V4 (or any RTL-SDR) is enough to sweep VHF/UHF and receive a DMR carrier, since DMR sits well within its range; a HackRF One or USRP B210 widens coverage for following a trunked site. For a codeplug read on a radio you own, a supported DMR handheld (TYT MD-380/MD-390/MD-UV380, Anytone, Baofeng DMR) and its USB programming cable. Receive only; no transmitter is used in this control.'
  software:
    - 'Gqrx or SDRangel to find and confirm the 12.5 kHz 4FSK carrier; DSD-FME to decode a conventional channel and print the color code, slot, call type and source/destination radio IDs; SDRTrunk to follow and log a trunked (Tier III / Capacity Plus) system; dmrconfig to read the codeplug of a radio you own. OSINT: the FCC ULS (or the local regulator) licence search and the RadioID.net registry.'
  signal:
    freq: 'VHF 136 to 174 MHz and UHF 400 to 470 MHz land mobile radio, plus Tier I license-free use at 446 MHz (PMR446 in Europe). All within an RTL-SDR range.'
    bandwidth: '12.5 kHz per channel; two-slot TDMA puts two alternating ~27.5 ms timeslots on the one carrier'
    modulation: '4FSK (four-level FSK) at 4800 symbols/s (9600 bit/s gross); AMBE+2 half-rate voice vocoder'
  skill: intermediate
attacks:
  - name: Cleartext identity and signalling exposure (traffic analysis)
    refs:
      - etsi36101
      - dsdfme
      - sdrtrunk
    impact: >-
      A passive listener reconstructs a who-talks-to-whom and movement map of
      the whole system (source and destination radio IDs, talkgroup structure,
      call types and timing) without any key, even on a system running voice
      privacy, because the identity and signalling are never encrypted.
    preconditions: >-
      Any DMR system within receive range. The source/destination radio IDs,
      talkgroup IDs, color code and the CSBK / embedded Link Control signalling
      are transmitted in the clear by the standard; no pairing, key or handshake
      protects them.
    summary: >-
      DMR separates identity and signalling from the voice payload and leaves
      the former in the clear always, so the inventory of IDs, talkgroups and
      traffic patterns needs only a receiver and a decoder, which is exactly
      what this control builds.
  - name: Identity resolution to named users (OSINT deanonymisation)
    refs:
      - radioid
      - dmrconfig
    impact: >-
      Captured radio IDs resolve to real identities: amateur DMR IDs map to
      callsign, name and location through the public RadioID.net registry, and
      fleet radio IDs and talkgroup labels map to users and roles through the
      codeplug of any radio from the fleet that the tester owns or is authorised
      to read.
    preconditions: >-
      Radio IDs captured from the cleartext signalling, plus access to the
      public registry (amateur systems) or to a fleet codeplug via dmrconfig on
      an owned/authorised radio (commercial systems).
    summary: >-
      The cleartext radio IDs are not just numbers: public registries and the
      radio's own codeplug turn them into named operators and labelled
      talkgroups, which is the application-layer finding this inventory enables.
  - name: Weak optional voice privacy (Basic Privacy scramble, Enhanced Privacy RC4)
    refs:
      - dmrhub
      - gophertrunk
    impact: >-
      Where the system relies on Basic Privacy or Enhanced Privacy rather than
      AES, the voice/data payload offers little real protection: Basic Privacy
      is a static scramble selected by a small key number, and Enhanced Privacy
      is an obsolete ARC4 (RC4) keystream with a short key. Identifying the mode
      in use tells the assessment whether the content is effectively readable,
      weakly protected, or genuinely encrypted.
    preconditions: >-
      The target uses Basic Privacy or Enhanced Privacy (common on commercial
      and amateur DMR) rather than a vendor AES option. The privacy mode is read
      from the signalling and from the codeplug; there is no general offline key
      cracker, so defeating it still needs the key (recovered from a codeplug or
      known for a system you administer), which is an Attack and Break-crypto
      step, not this one.
    summary: >-
      DMR's optional confidentiality is weak and protects only the payload,
      never the identity: recording which mode is in use is part of the
      inventory and scopes what later layers can read.
references:
  - key: etsi36101
    title: 'ETSI TS 102 361-1 V2.5.1: Digital Mobile Radio (DMR) Systems; Part 1: DMR Air Interface (AI) protocol'
    authors: ETSI
    venue: European Telecommunications Standards Institute
    year: 2017
    url: https://www.etsi.org/deliver/etsi_ts/102300_102399/10236101/02.05.01_60/ts_10236101v020501p.pdf
    type: standard
  - key: dsdfme
    title: 'DSD-FME: Digital Speech Decoder, Florida Man Edition (DMR 4FSK decode, color code, slot, call type and radio IDs)'
    authors: lwvmobile
    venue: GitHub
    year: 2026
    url: https://github.com/lwvmobile/dsd-fme
    type: tool
  - key: sdrtrunk
    title: 'SDRTrunk: decoding, monitoring, recording and streaming trunked mobile radio protocols (conventional and trunked DMR)'
    authors: Dennis Sheirer
    venue: GitHub
    year: 2026
    url: https://github.com/DSheirer/sdrtrunk
    type: tool
  - key: dmrconfig
    title: 'dmrconfig: configuration (codeplug) utility for DMR radios'
    authors: OpenRTX project
    venue: GitHub
    year: 2025
    url: https://github.com/OpenRTX/dmrconfig
    type: tool
  - key: radioid
    title: About RadioID.net (centralized registry of digital radio identities for amateur users and repeaters)
    authors: RadioID.net
    venue: RadioID.net
    year: 2026
    url: https://radioid.net/about
    type: blog
  - key: dmrhub
    title: 'Encryption in DMR: Basic Privacy, Enhanced and AES'
    authors: DMRhub Knowledge Base
    venue: DMRhub
    year: 2026
    url: https://dmrhub.ru/tech/en/dmr-shifrovanie
    type: blog
  - key: gophertrunk
    title: 'DMR End to End, Part 12: Enhanced Privacy, RC4 and the IV That Names the Next Superframe'
    authors: Matt Cheramie
    venue: GopherTrunk
    year: 2026
    url: https://gophertrunk.org/blog/deep-dives/dmr-end-to-end-12-enhanced-privacy-rc4/
    type: blog
  - key: fcculs
    title: FCC Universal Licensing System (ULS) licence search
    authors: US Federal Communications Commission
    venue: FCC
    year: 2026
    url: https://wireless2.fcc.gov/UlsApp/UlsSearch/searchLicense.jsp
    type: blog
tools:
  - gqrx
  - sdrangel
  - dsd-fme
  - sdrtrunk
  - dmrconfig
bsam: []
resources: []
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

DMR (Digital Mobile Radio) is standardised in ETSI TS 102 361 (parts 1 to 4); Part 1 defines the air interface [etsi36101]. It is land mobile radio on VHF (136 to 174 MHz) and UHF (400 to 470 MHz), with a Tier I license-free segment at 446 MHz, so a target is usually a licensed fleet (commercial, utility, public-service-adjacent) or an amateur system, and all of it sits within an RTL-SDR's range [etsi36101]. The air interface is a 12.5 kHz 4FSK carrier at 4800 symbols/s, split by two-slot TDMA into two alternating timeslots so one channel carries two calls; voice uses the proprietary AMBE+2 half-rate vocoder [etsi36101].

The deployment varies along three axes that this control inventories. The first is the tier: Tier I (fixed license-free channels), Tier II (conventional licensed two-slot operation, a fixed channel you camp on), and Tier III (trunked, where a control channel assigns traffic channels so a decoder must follow the control channel) [etsi36101]. The second is the vendor variant: generic ETSI DMR, Motorola MOTOTRBO (Capacity Plus, Connect Plus) or Hytera XPT layer proprietary trunking on the same air interface, which changes the slot/channel plan and which decoder mode applies. The third is the privacy mode.

The security-relevant fact that makes this inventory feasible is that DMR sends identity and signalling in the clear. The source and destination radio IDs, the talkgroup IDs, the color code (a 4-bit network/site identifier, 0 to 15) and the control signalling (CSBK Control Signalling Blocks, embedded Link Control, and the Tier III control channel) are transmitted unprotected regardless of whether voice privacy is enabled [etsi36101]. Who is talking to whom is therefore observable even on a system the operator considers private, and an open decoder reports it straight from the clear signalling: DSD-FME prints the color code, timeslot, group/private call type and the source and destination radio IDs for a conventional channel [dsdfme], and SDRTrunk logs the same for conventional and trunked systems, following the Tier III control channel and its channel grants [sdrtrunk].

Those cleartext radio IDs resolve to real identities. Amateur DMR IDs are 7-digit values issued and published through the RadioID.net registry, which exposes a searchable global database mapping an ID to a callsign and operator [radioid]; fleet radio IDs and talkgroup labels are held in the radio's codeplug, which dmrconfig reads over USB as editable text on a radio the tester owns or is authorised to touch [dmrconfig]. The inventory of raw IDs becomes a who-is-who map.

The optional confidentiality is weak and protects only the voice/data payload, never the identity or signalling. Basic Privacy is a static scramble selected by a small key number (often 1 to 255), not real cryptography, and is defeated by trying the key space [dmrhub]. Enhanced Privacy is an ARC4 (RC4) keystream keyed by key concatenated with a 32-bit Message Indicator, with the first 256 keystream bytes discarded; the key is short (on the order of 40 bits) and ARC4 is cryptographically obsolete, so it is adequate for casual privacy but not serious protection [dmrhub][gophertrunk]. Some vendors offer AES-128/256, which is genuine encryption [dmrhub].

> [!FLAG] no general offline key cracker for Enhanced Privacy: the honest position is that there is no push-button offline break of a well-chosen Enhanced Privacy or AES key. DSD-FME and the GopherTrunk tooling perform known-key decryption only and do no key recovery [gophertrunk]; recovering a key means reading it from a codeplug (dmrconfig) or knowing it for a system you administer. Confirm the current state of DMR privacy research before relying on this in a report.

> [!FLAG] Enhanced Privacy key length: the ~40-bit figure comes from a vendor/community knowledge base [dmrhub]; the primary ETSI/DMRA Enhanced Privacy specification was not read directly, so treat the exact key length as representative, to be confirmed against the DMRA specification.

## Procedure

Reception is passive. No step transmits. Decoding or divulging others' DMR traffic is restricted or illegal in many jurisdictions: run this only against a system you own or are explicitly authorised to monitor, and read a codeplug only from a radio you own or are authorised to touch.

1. OSINT first, before touching the radio. For a licensed fleet, look up the licence holder, the assigned frequencies and the emission designator in the regulator's database (in the US, the FCC Universal Licensing System licence search) [fcculs]:

   Search the FCC ULS by licensee name, frequency or callsign at the licence search page, and note the frequencies, the emission designator (a 7K60FXE or 7K60FXW class designator indicates 12.5 kHz 4FSK DMR) and the licensed area. For an amateur system, note the published repeater frequency, color code and talkgroup plan from the network (e.g. the repeater list) and keep the RadioID.net registry ready to resolve IDs [radioid].

2. Confirm the band and carrier with a receive-only sweep. Launch Gqrx (or SDRangel) on an RTL-SDR and tune to the candidate frequency; a DMR carrier shows the flat-topped four-level FSK shape and, on a Tier II/III system, pulses in the two-slot TDMA rhythm (two ~27.5 ms slots alternating). SDRangel can drop a DMR/DSD demod on the carrier to read the color code and slot activity without leaving the app. Record the exact centre frequency before handing off to a decoder.

3. Decode the cleartext signalling of a conventional channel with DSD-FME. Feed it demodulated audio from `rtl_fm` (the discriminator-tap equivalent) or I/Q from the SDR:
   ```bash
   rtl_fm -f 446.10625M -s 48000 -g 40 - | dsd-fme -i - -fr -N 2> dmr-metadata.log
   ```
   Expected: DSD-FME syncs to DMR and prints, per burst, the color code, the timeslot, the call type (Group vs Private), and the source and destination radio IDs, for example `Color Code=1`, `Slot 1`, `Group`, `Source: [FILL: radio ID]`, `Target: [FILL: talkgroup]`. The metadata appears whether or not voice privacy is on.
   > [!FLAG] exact DSD-FME invocation: the input-source string and flag set vary between DSD-FME builds. Confirm the input syntax (`-i -` for piped audio vs `-i rtl:...` for a direct RTL-SDR string) and the frame-sync flag against `dsd-fme -h` on the installed version before quoting the command in a report.

4. For a trunked system (Tier III, Motorola Capacity Plus / Connect Plus), follow the control channel with SDRTrunk instead of camping on one channel [sdrtrunk]. In its channel editor, define the system's control-channel frequency and let SDRTrunk track the channel grants; it logs each call with its talkgroup and source/destination radio IDs and can record the audio. This gives the talkgroup-and-radio-ID inventory for a whole site rather than one channel.

5. Classify tier, variant and privacy mode from what you have gathered. A single fixed conventional channel with two slots is Tier II; a control channel assigning traffic channels is Tier III or a proprietary trunking variant (inferred from the licence holder, the equipment and the control signalling). Note the color code reported by the decoder: you filter on it to separate your target from co-channel DMR. Note whether the voice payload decodes to clear AMBE+2 audio (no privacy), decodes as scrambled/garbled (Basic or Enhanced Privacy in use), or the system is documented as AES. Basic Privacy is a static scramble, Enhanced Privacy is ARC4, AES is genuine encryption [dmrhub][gophertrunk].

6. On a radio you own or are authorised to read, inventory the codeplug with dmrconfig over USB to recover the full talkgroup and contact plan, channel and color-code settings, and the Basic/Enhanced Privacy key settings [dmrconfig]:
   ```bash
   dmrconfig -c > codeplug.conf
   ```
   Expected: an editable text dump of the radio's configuration listing its channels (frequency, color code, slot), its contact/talkgroup list, and any privacy key entries. This resolves fleet radio IDs and talkgroup labels and reveals which privacy mode and key number the fleet uses.
   > [!FLAG] exact dmrconfig subcommand: dmrconfig's read/convert subcommands differ by version and radio model. Confirm the correct invocation (read codeplug to image vs convert to text config) against `dmrconfig --help` and the supported-model list before use.

7. Record the inventory as the finding: band and exact frequency; tier and topology (I / II conventional / III or vendor trunked); vendor variant; color code; the talkgroup list and which talkgroups carry what; the observed radio IDs and their resolution (RadioID.net for amateur, codeplug for fleet); and the privacy mode in use. This profile scopes every later DMR control (capture at /RFSAM/controls/rfsam-dmr-ll-01, privacy decode, and any authorised active test).

## Field case

An illustrative passive inventory of a UHF DMR system the tester is authorised to monitor; every bracketed value is a placeholder for the operator's own authorised run and must not be presented as a measured result. Setup: an RTL-SDR V4 on a UHF antenna, receive only, no transmitter connected.

OSINT: the FCC ULS licence search for [FILL: licensee name] returned licence [FILL: callsign] on [FILL: frequency, e.g. 464.5000 MHz] with emission designator [FILL: e.g. 7K60FXW] over [FILL: area]; the published plan listed color code [FILL: 0 to 15] and talkgroups [FILL: talkgroup list]. For the amateur repeater cross-check, RadioID.net resolved ID [FILL: radio ID] to [FILL: callsign / operator].

Confirm and decode: Gqrx on [FILL: frequency] showed a 12.5 kHz 4FSK carrier pulsing in the two-slot rhythm. `rtl_fm -f [FILL: frequency]M -s 48000 -g [FILL: gain] - | dsd-fme -i - -fr -N 2> dmr-metadata.log` synced to DMR and reported `Color Code=[FILL]`, activity on Slot [FILL], call type [FILL: Group/Private], `Source: [FILL: radio ID]`, `Target: [FILL: talkgroup]`. The voice payload [FILL: decoded to clear audio / decoded as scrambled, indicating Basic or Enhanced Privacy / system documented as AES].

Trunking (if applicable): [FILL: was a control channel present; if so, SDRTrunk followed it and logged talkgroups [FILL] and radio IDs [FILL]].

Codeplug (owned radio only): `dmrconfig -c > codeplug.conf` on [FILL: owned radio model] dumped [FILL: number] channels and [FILL: number] contacts, showing talkgroup labels [FILL] and privacy setting [FILL: none / Basic key N / Enhanced key]. Finding: the system is Tier [FILL], variant [FILL], color code [FILL], with the talkgroup/radio-ID map above and [FILL] voice privacy; the identity and signalling were all readable passively with no key.

## Remediation

DMR's cleartext identity and signalling are fixed by the standard and cannot be hidden at the link layer [etsi36101], so remediation is about not over-trusting privacy and limiting what the exposed identity reveals.

- **Developer (radio / infrastructure vendor):** be explicit in documentation about what each privacy mode protects. Basic Privacy (static scramble) and Enhanced Privacy (ARC4) protect only the voice/data payload and are weak; neither protects identity or signalling, and only AES provides real cryptographic protection [dmrhub][gophertrunk]. Do not present Basic or Enhanced Privacy as security against a capable listener, and support AES on equipment whose users need genuine confidentiality.

- **Integrator (system designer):** choose the privacy tier to match the threat. If content confidentiality matters, deploy AES rather than Basic or Enhanced Privacy, and manage keys properly (per-system keys, rotation, and no reuse), because the schemes rely entirely on key secrecy, not on cipher strength [dmrhub][gophertrunk]. Recognise that even with AES the radio IDs, talkgroups and traffic patterns remain observable, so design talkgroup and ID schemes that do not themselves leak sensitive structure (roles, locations, operations).

- **Operator / asset owner:** treat the radio-ID and talkgroup plan as public, because a passive listener can inventory it without a key, and amateur IDs resolve to named operators via RadioID.net [radioid] while fleet IDs resolve via a codeplug [dmrconfig]. Control physical access to radios and their programming cables so codeplugs (and any privacy keys they hold) are not read off a lost or borrowed handset, and assume that who talks to whom, and when, is visible to anyone within range.
