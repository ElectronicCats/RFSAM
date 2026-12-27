---
id: RFSAM-P25-AP-01
title: Expose unit location and clear content above the air interface
protocol: P25
layer: AP
criticality: high
applicability:
  - P25
  - APCO Project 25
  - TIA-102
  - P25 Phase 1 (FDMA)
  - P25 Phase 2 (TDMA)
deferred: false
objective: >-
  Verify, passively and receive-only, that the P25 application and data layer
  inherits the air interface's missing confidentiality: that where a system
  carries unit location (GPS) reports without encryption they can be plotted as
  the real-time positions and movement tracks of individual radios, and that
  clear (unencrypted) voice or data content on any talkgroup discloses the
  operational payload itself, not just the metadata, so the dispatch and
  fleet-management picture is reconstructable with no key recovered and nothing
  transmitted.
intro: >-
  Above the P25 air interface the application is the dispatch, console and
  fleet-management layer that trusts the traffic. Two exposures land there that
  the link-layer and cryptography controls do not fully cover: P25 data services
  can carry unit GPS location reports that, where unencrypted, place named
  radios on a map, and clear voice or data content on talkgroups that are not
  encrypted exposes the conversation itself. This control is passive and
  receive-only. P25 is licensed public-safety and government spectrum; in many
  jurisdictions receiving is permitted but decoding, recording or divulging
  others' traffic can be unlawful, so confirm authorisation and local law and
  restrict work to your own or test systems.
prerequisites:
  hardware:
    - >-
      A receive-only SDR that covers the target band: an RTL-SDR V4 reaches all
      three P25 bands (VHF 136 to 174 MHz, UHF 380 to 520 MHz, 700/800 MHz) and
      a 12.5 kHz P25 channel sits well inside its bandwidth. A HackRF One or a
      second SDR helps follow a trunked control channel plus voice and data
      channels at once. No transmit capability is required or used.
  software:
    - >-
      A P25 decoder that surfaces data and location messages and clear content:
      SDRTrunk follows a trunked system and plots radio positions reported over
      GPS-capable protocols (including P25) on its Map and Tracks views; OP25
      (boatbod fork) follows the control channel and logs cleartext metadata and
      clear audio; DSD-FME decodes a single channel's clear voice and metadata;
      Trunk Recorder archives whole-system clear calls. A dedicated community
      utility to decode P25 location bursts is described in the procedure.
  signal:
    freq: >-
      VHF 136 to 174 MHz, UHF 380 to 520 MHz, or 700/800 MHz; 12.5 kHz channels.
      Trunked systems require the control-channel frequency first; location and
      short-data messages ride the system's data path.
    bandwidth: 12.5 kHz per channel
    modulation: >-
      Phase 1 C4FM / CQPSK at 9600 symbols/s (IMBE voice); Phase 2 H-DQPSK TDMA
      (AMBE+2 voice). Location and short-data payloads are carried as P25 packet
      data over the same interface.
  skill: intermediate
attacks:
  - name: Unit geolocation from cleartext location (GPS) reports
    refs:
      - sdrtrunkmap
      - p25gpsdecode
      - clark2011
    impact: >-
      Where a P25 system carries unit location reports (for example Motorola
      Unit GPS or equivalent location data) without encrypting that payload,
      passive monitoring plots individual radios' physical positions and
      movement tracks on a map, exposing where public-safety personnel are and
      where they have been, in real time and with no key recovered.
    preconditions: >-
      A system whose radios report location over a path the receiver can observe
      (location reporting is enabled and the payload is not encrypted). Note that
      location often travels on the subscriber uplink, which a downlink-only
      receiver may not capture.
    summary: >-
      P25 data services can broadcast unit GPS coordinates in the clear, which a
      receiver turns into a live position map and per-radio track history.
  - name: Clear voice and data content disclosure where encryption is absent or misapplied
    refs:
      - clark2011
    impact: >-
      On talkgroups left unencrypted by misconfiguration, or keyed in the clear
      by accident, the actual conversation and any clear data content are
      interceptable, exposing operational detail, names, addresses and tactical
      information: the application payload the metadata only points to, not just
      who-talks-to-whom.
    preconditions: >-
      A sensitive talkgroup carrying clear (ALGID 0x80) voice or data content.
      The encryption posture that produces this is audited in the Cryptography
      control (/RFSAM/controls/rfsam-p25-cr-01).
    summary: >-
      Missing or misapplied encryption exposes the content itself, the payload
      above the air interface, not only the link-layer metadata.
  - name: Operational-picture reconstruction from aggregated clear traffic
    refs:
      - clark2011
    impact: >-
      Correlating the always-cleartext talkgroup and unit identity (recovered
      per the link-layer control) with any clear content and location over a
      monitoring window, and resolving IDs against public references, yields a
      fleet map, an affiliation graph and a pattern-of-life for the organisation,
      usable even when voice is fully AES-256 encrypted.
    preconditions: >-
      Sustained passive capture of the control channel and any clear content,
      plus public references (licence and talkgroup databases) to resolve IDs.
    summary: >-
      The dispatch and fleet picture an application consumes is reconstructable
      by an observer from what the air interface leaves in the clear.
references:
  - key: clark2011
    title: "Why (Special Agent) Johnny (Still) Can't Encrypt: A Security Analysis of the APCO Project 25 Two-Way Radio System"
    authors: S. Clark, T. Goodspeed, P. Metzger, Z. Wasserman, K. Xu, M. Blaze
    venue: 20th USENIX Security Symposium
    year: 2011
    url: https://www.usenix.org/legacy/events/sec11/tech/full_papers/Clark.pdf
    type: paper
  - key: sdrtrunkmap
    title: "SDRTrunk Primary Application: Map and Tracks (radio position plotting over GPS-capable protocols)"
    authors: Dennis Sheirer (DSheirer)
    venue: GitHub wiki
    year: 2026
    url: https://github.com/DSheirer/sdrtrunk/wiki/Primary-Application
    type: tool
  - key: sdrtrunkrepo
    title: "SDRTrunk: decoding, monitoring, recording and streaming trunked mobile radio from SDRs"
    authors: Dennis Sheirer (DSheirer)
    venue: GitHub
    year: 2026
    url: https://github.com/DSheirer/sdrtrunk
    type: tool
  - key: p25gpsdecode
    title: "P25-GPS-Decode: decode the Tier 1 GPS info broadcast over the air"
    authors: Jim-dc95811
    venue: GitHub
    year: 2026
    url: https://github.com/Jim-dc95811/P25-GPS-Decode
    type: tool
tools:
  - rtl-sdr-v4
  - sdrtrunk
  - op25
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

P25 (APCO Project 25, TIA-102) is the digital land mobile radio suite used by public-safety and government users. Below this layer, the link-layer control (/RFSAM/controls/rfsam-p25-ll-01) recovers the cleartext control-channel signalling (talkgroups, source and unit IDs, system identity) and the cryptography control (/RFSAM/controls/rfsam-p25-cr-01) audits whether each talkgroup's voice is clear, DES-OFB or AES-256. This application-layer control is about what sits on top: the dispatch, console and fleet-management picture that trusts P25 traffic, and the two payload exposures that reach it where confidentiality is missing.

The first exposure is unit location. P25 systems can carry unit location (GPS) reports as packet data over the air interface, and open decoders act on them: SDRTrunk plots positions reported by radios over GPS-capable protocols (P25 among them) on a built-in Map, and its Tracks view lists each reporting radio's positions by time, latitude and longitude [sdrtrunkmap]. A dedicated community utility exists purely to decode the location bursts (described as decoding the Tier 1 GPS information broadcast over the air) [p25gpsdecode]. Where this location payload is not encrypted, a passive receiver turns it into the real-time position and movement history of individual radios, which for public-safety fleets is the physical location of personnel.

> [!FLAG] P25 location mechanics: the exact mechanism and naming (Motorola Unit GPS, LRRP, Tier 1 GPS) are vendor and community terminology rather than a single open standard clause read here, and the payload is carried as P25 packet data. SDRTrunk's own documentation confirms P25 position plotting [sdrtrunkmap] and a dedicated decoder exists [p25gpsdecode], but whether any given system's location reports are observable to a downlink-only receiver depends on the system: location reporting often travels on the subscriber uplink (radio to tower), which a receiver monitoring the downlink alone may not see, and it may itself be encrypted. Treat the presence and observability of location data as per-system and confirm it against the target under authorisation.

The second exposure is clear content. P25 encryption is optional and per-talkgroup, so where a sensitive talkgroup is never encrypted, or a radio keys in the clear by accident on a talkgroup that should be protected, the actual voice and any clear data content are interceptable outright. That is the payload the link-layer metadata only points to: the conversation, the operational detail, the names and addresses. The cryptography control audits the posture that causes this; this control treats the resulting content as the application-layer finding [clark2011].

The third, binding the first two together, is that the application an operator relies on (the dispatch console, the fleet map, the call-logging database) can be reconstructed by an observer from what the air interface leaves in the clear. The landmark academic analysis of P25 derived traffic analysis and active location tracking from the unencrypted signalling and showed the link always accepts and renders clear traffic [clark2011]. Resolving the always-cleartext unit and talkgroup IDs against public licence and talkgroup references (see the Identify control, /RFSAM/controls/rfsam-p25-ig-01) turns those identifiers into named agencies, units and roles, and aggregating clear content and any location over time yields an affiliation graph and a pattern-of-life, usable even on a system whose voice is fully AES-256 encrypted [clark2011].

This is a passive, receive-only control. It recovers nothing secret and breaks no key: encrypted voice, data and location stay opaque to every tool here, and the honest value is reading the content and location that the system itself leaves unencrypted. The scope is legally sensitive because licensed public-safety and trunked spectrum is involved, so confirm authorisation and local law before capture and restrict work to your own or test systems where possible.

## Procedure

> Receive-only, authorised testing only. No transmitter is used anywhere in this control. Before you begin, confirm you operate the target P25 system or hold explicit written authorisation to assess it, and that decoding and recording are lawful in your jurisdiction. Treat captured location, audio and content as sensitive personal and operational data and handle it strictly within your authorisation's scope; do not divulge or republish others' traffic.

1. Establish the system profile and the link-layer read first. From the Identify control (/RFSAM/controls/rfsam-p25-ig-01) take the band and frequencies, conventional vs trunked, Phase 1 vs Phase 2, and the control-channel frequency; from the link-layer control (/RFSAM/controls/rfsam-p25-ll-01) obtain the live cleartext metadata (talkgroups, unit IDs, system identity). The decoder must be told the phase and (for trunking) the control channel; it will not infer them.

2. Capture clear voice and data content where it exists. For a single conventional channel, decode with DSD-FME fed by rtl_fm from the RTL-SDR (RFSAM-RES-01 to also archive the raw I/Q for repeatable offline work):
   ```bash
   rtl_fm -M fm -f 154.250M -s 24000 -g 40 - | dsd-fme -i - -fp -o /dev/null 2> p25-content.log
   ```
   Expected: DSD-FME decodes clear IMBE/AMBE+2 voice and prints the per-call metadata and encryption flags. A call shown as clear (ALGID 0x80) plays as audible content; a call flagged encrypted (DES-OFB or AES-256) stays opaque. The finding is the content of the clear calls, not their existence.
   > [!FLAG] The DSD-FME input and mode flags and the rtl_fm sample rate/gain are representative and should be confirmed against the DSD-FME wiki for your build; they were not run against a live signal here.

3. Follow a trunked system and plot reported unit locations with SDRTrunk. Launch SDRTrunk (from its release, the bundled launcher or `java -jar sdr-trunk.jar`), configure the system's control channel and talkgroup aliases, decode, then open the Map and Tracks views. SDRTrunk plots positions reported by radios over GPS-capable protocols (P25 included) and the Tracks view lists each reporting radio's positions by time, latitude and longitude [sdrtrunkmap][sdrtrunkrepo].
   Expected: for a system whose radios report location in the clear on an observable path, reporting radios appear on the Map with their coordinates, and the Tracks view accumulates a per-radio movement history. For a system that does not report location, or whose location reports are on the uplink or encrypted, the Map and Details show no coordinates.
   > [!FLAG] Exact SDRTrunk launch and Map-enable steps and whether any location appears are representative and per-system; they were not run against live hardware here. Expect the subscriber uplink and encrypted location payloads to be limitations (see the Mechanism flag). Confirm against the current SDRTrunk release notes and wiki.

4. If raw location bursts are present but not plotted by the trunking follower, a dedicated community utility decodes P25 location information broadcast over the air [p25gpsdecode]; it is a single-purpose decoder rather than part of this protocol's tool catalogue, so treat it as an optional cross-check and not a catalogued tool. OP25 or Trunk Recorder can archive the whole system's clear calls and metadata in parallel for offline correlation.

5. Resolve identities and build the application-layer picture. Correlate the cleartext unit and talkgroup IDs from step 1 against public licence and talkgroup references (the national regulator's database and community frequency references noted in the Identify control) to turn identifiers into named agencies, units and roles. Aggregate the clear content from step 2, the plotted locations from step 3 and the metadata timeline into an affiliation map and a pattern-of-life for the monitoring window.

6. Report the application-layer exposure. The deliverable is: which units reported location and the tracks recovered (step 3); which talkgroups carried clear voice or data content and what category of operational information it exposed (step 2, without republishing the content itself); and the reconstructed fleet/affiliation picture and pattern-of-life (step 5), noting that it stands even where voice is fully AES-256 encrypted. No key is recovered and nothing is transmitted.

## Field case

An illustrative passive, receive-only run on an authorised P25 system; every bracketed value is left for the operator's own authorised capture and must not be presented as measured data. Setup: an RTL-SDR V4 on a VHF/UHF antenna, receive-only, with SDRTrunk following a [FILL: conventional or trunked] P25 [FILL: Phase 1 or Phase 2] system the operator is authorised to assess. Written authorisation on file; nothing transmitted; decoding and recording confirmed lawful for this system; no traffic divulged.

Profile (from RFSAM-P25-IG-01): [FILL: band and control-channel frequency], NAC/WACN/System ID [FILL: identifiers], control channel at [FILL: frequency].

Clear content: over a [FILL: capture duration] window, DSD-FME / SDRTrunk recorded clear calls on talkgroup [FILL: talkgroup ID and resolved name] exposing [FILL: category of operational content observed, for example dispatch of a named unit to an address; do not transcribe or republish the content], while talkgroups [FILL: talkgroup IDs] stayed encrypted and opaque.

Location: the SDRTrunk Map and Tracks views [FILL: did or did not] show coordinates. If present: unit [FILL: unit ID and resolved identity] reported [FILL: number] positions, producing a track from [FILL: start lat/lon and time] to [FILL: end lat/lon and time]. If absent: [FILL: note whether the system reports no location, reports only on the uplink, or encrypts the location payload].

Finding: [FILL: summarise which units' physical locations were exposed and the tracks recovered, which talkgroups leaked clear content and of what operational sensitivity, and the fleet/affiliation picture and pattern-of-life reconstructed, noting it holds even where voice is AES-256]. The identifiers above are placeholders for a reproducible run, not captured observations; every bracketed field is for the operator's real, authorised capture.

## Remediation

The application-layer exposure follows from optional, per-talkgroup encryption applied to voice while data, location and clear content leak around it; remediation is to extend confidentiality to the whole payload and to treat location and content as sensitive, not to harden a cipher [clark2011]. Treat the tool and option lists as representative and check current vendor advisories.

- **Developer (radio and infrastructure vendor):** encrypt the data and location services, not only the voice payload, and make location reporting's confidentiality a first-class, auditable setting rather than an afterthought. Provide operator-visible detection and alerting for clear transmissions on talkgroups configured to be encrypted, since the air interface renders clear traffic unconditionally [clark2011]. Make the secure/clear state unambiguous so a user cannot mistake a clear call for a protected one [clark2011].

- **Integrator (system owner / fleet administrator):** provision AES-256 on every talkgroup carrying sensitive traffic and retire DES-OFB (audit this with /RFSAM/controls/rfsam-p25-cr-01), and extend the same discipline to data and location: if unit GPS reporting is enabled, confirm its payload is encrypted and restrict who may query positions. Recognise that unit location and clear content are higher-impact than metadata, and that resolving cleartext IDs against public databases turns them into named units. Periodically repeat this passive read to confirm no sensitive talkgroup has drifted to clear and that location data is not observable unencrypted.

- **Operator (dispatch / end user / asset owner):** assume that where encryption is missing or misapplied an adversary can hear the content and, where location reporting is on and unprotected, see where units are and have been. Confirm the radio is in secure mode before transmitting on a protected talkgroup, report and investigate accidental clear transmissions, and treat unit GPS as sensitive personnel-location data. Build operational security on the assumption that the fleet picture and pattern-of-life are observable from what the air interface leaves in the clear, even on an otherwise fully encrypted system.
