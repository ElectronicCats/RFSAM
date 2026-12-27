---
id: RFSAM-DMR-AP-01
title: Read DMR application data, text messages and GPS location reports
protocol: DMR
layer: AP
criticality: medium
applicability:
  - DMR
  - MOTOTRBO
  - Hytera DMR
  - Tier II
  - Tier III
deferred: false
objective: >-
  Determine whether a DMR deployment exposes its application-layer data services
  (short-data text messaging and vendor GPS/location reports such as MOTOTRBO
  LRRP) to a passive receiver, so that message content is readable and radio
  positions can be plotted and tracked whenever voice/data privacy is absent or
  weak, while the cleartext identity framing that labels each message and report
  stays readable regardless of any privacy setting.
intro: >-
  Above the DMR link layer sit the services the system actually carries: voice,
  short-data text messaging, and vendor location reporting (on MOTOTRBO, the
  LRRP location service). These application payloads are protected only to the
  extent the optional voice/data privacy protects them, so with privacy off a
  passive decoder reads text messages and plots the GPS positions radios report
  about themselves. This Application-layer control reads that content and turns
  self-reported locations into a movement map; the link-layer identity decode
  and the privacy classification live in the sibling DMR controls. Receive-only
  throughout, on systems you own or are explicitly authorised to monitor;
  decoding or divulging other people's communications can be illegal depending
  on jurisdiction.
prerequisites:
  hardware:
    - 'Any VHF/UHF-capable SDR: an RTL-SDR V4 is enough because DMR sits well inside its range; a HackRF One or USRP B210 also works'
    - 'A VHF/UHF antenna for the target band (136 to 174 MHz or 400 to 470 MHz)'
  software:
    - 'DSD-FME (single-channel conventional decode of voice, short data and embedded GPS/LRRP)'
    - 'SDRTrunk (multi-channel and Tier III trunk following, call and data logging)'
  signal:
    freq: 'VHF 136 to 174 MHz or UHF 400 to 470 MHz (target DMR carrier)'
    bandwidth: '12.5 kHz'
    modulation: '4FSK, two-slot TDMA (ETSI TS 102 361)'
  skill: intermediate
attacks:
  - name: Cleartext short-data and text-message content exposure
    refs:
      - etsi361-3
      - etsi361-2
      - dsdfme
    impact: >-
      Short-data messages (text/SMS, status and raw data) carried over the DMR
      data bearer are decoded to their content by a passive listener whenever
      voice/data privacy is not applied to the data payload, revealing whatever
      the operation sends as text.
    preconditions: >-
      RF reception of the DMR carrier, an open decoder (DSD-FME or SDRTrunk), and
      a deployment that sends short data with no privacy or with weak
      (defeatable) privacy on the data payload. No key or authentication is
      involved when privacy is off.
    summary: >-
      DMR short-data text messaging is an application payload over the data
      bearer; with privacy off it decodes to readable content.
  - name: GPS/location revert, passive position tracking from self-reported coordinates
    refs:
      - lrrp_moto
      - dsdfme
      - etsi361-3
    impact: >-
      Radios that report position (for example MOTOTRBO GPS radios using LRRP)
      broadcast latitude, longitude and often altitude, speed and direction over
      the air; a passive listener collects these reports and plots the movement
      of each radio, and of the person or vehicle carrying it, without
      transmitting anything.
    preconditions: >-
      The deployment uses a location-reporting service and sends the location
      data with no privacy or with weak privacy on the data payload, and the
      reports are received with an SDR and an open decoder that extracts the
      coordinates.
    summary: >-
      Self-reported GPS positions (LRRP and similar) decode to a track; location
      is leaked by the radios themselves when the data payload is not protected.
  - name: Identity-to-location correlation (who is where)
    refs:
      - etsi361-1
      - radioid
    impact: >-
      Because every data burst still carries the cleartext source radio ID and
      talkgroup, each decoded message or position binds to a specific radio, and
      amateur IDs resolve to named operators via public registries while fleet
      IDs resolve via a codeplug, turning content and coordinates into a named
      who-is-where map.
    preconditions: >-
      Decoded application data (from the findings above) plus the cleartext
      identity fields that label it; identity resolution via a public registry
      (amateur) or codeplug access (fleet).
    summary: >-
      The always-cleartext identity framing labels every exposed message and
      position, so the content and the track attach to a named radio.
references:
  - key: etsi361-1
    title: 'ETSI TS 102 361-1: Digital Mobile Radio (DMR) Systems; Part 1: DMR Air Interface (AI) protocol'
    authors: ETSI
    venue: ETSI
    year: 2026
    url: 'https://www.etsi.org/deliver/etsi_ts/102300_102399/10236101/02.07.01_60/'
    type: standard
  - key: etsi361-2
    title: 'ETSI TS 102 361-2: Digital Mobile Radio (DMR) Systems; Part 2: DMR Voice and Generic Services and Facilities'
    authors: ETSI
    venue: ETSI
    year: 2023
    url: 'https://www.etsi.org/deliver/etsi_ts/102300_102399/10236102/02.05.01_60/'
    type: standard
  - key: etsi361-3
    title: 'ETSI TS 102 361-3 V1.1.7: Digital Mobile Radio (DMR) Systems; Part 3: DMR data protocol'
    authors: ETSI
    venue: ETSI
    year: 2007
    url: 'https://www.etsi.org/deliver/etsi_ts/102300_102399/10236103/01.01.07_60/ts_10236103v010107p.pdf'
    type: standard
  - key: lrrp_moto
    title: 'MOTOTRBO Application Development Kit: Application Services and Topologies Overview (LRRP location service)'
    authors: Motorola Solutions
    venue: Motorola Solutions developer program
    year: 2021
    url: 'https://www.motorolasolutions.com/content/dam/msi/docs/partners/developer-program/adk_overview.pdf'
    type: spec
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
  - key: radioid
    title: About RadioID.net (centralized registry of digital radio identities for amateur users and repeaters)
    authors: RadioID.net
    venue: RadioID.net
    year: 2026
    url: 'https://radioid.net/about'
    type: blog
tools:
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

Above the DMR link layer, a system carries voice (the AMBE+2 vocoder) and a set of data services. The ETSI data protocol defines the short-data bearer, which carries text messaging, status/precoded messages and raw data between radios [etsi361-3], alongside the voice and generic services of Part 2 [etsi361-2]. Vendors add location reporting on top of the same data bearer: on Motorola MOTOTRBO this is LRRP (the Location Request and Response Protocol), an XML-based application (transcribed to a tokenized MBXML form for the air) that reports latitude, longitude and often altitude, speed and direction, sent on an immediate request, on a pre-defined interval, distance or GPIO trigger, or on an emergency call, and carried as UDP/IP data over the air interface [lrrp_moto].

These are application payloads riding in DMR data bursts, so the confidentiality that applies to them is exactly the voice/data privacy classified at the Break-crypto step (see /RFSAM/controls/rfsam-dmr-cr-01). When no privacy is applied to the data payload, the short-data content and the reported coordinates are in the clear and an open decoder reads them directly; when Basic or Enhanced Privacy is applied to the payload it is scrambled or weakly encrypted like voice, and only a genuine AES option protects it [etsi361-3]. Either way, the identity framing that labels every message and every position report, the cleartext source and destination radio IDs and the talkgroup, is never protected by the ETSI air interface [etsi361-1], so even an undecoded payload still reveals which radio reported and to whom.

The distinct application-layer finding is therefore twofold. First, message content: text and status messages decode to what the operation actually sent. Second, and usually sharper, location: radios that report position broadcast where they are, so a passive listener plots the movement of each radio, and of the person or vehicle carrying it, from the radio's own reports, then binds each track to a named radio because amateur IDs resolve through public registries (for example RadioID.net) and fleet IDs through a codeplug [radioid]. The link-layer identity decode is owned by /RFSAM/controls/rfsam-dmr-ll-01 and the privacy classification by /RFSAM/controls/rfsam-dmr-cr-01; this control reads what those identities are saying and doing.

> [!FLAG] LRRP transport and format (XML/MBXML, UDP/IP, the reported location elements) are taken from Motorola's own ADK overview [lrrp_moto]; that document describes the service but does not itself state that the over-the-air payload is unencrypted. The "readable with no key" claim here rests on the payload being ordinary DMR data whose confidentiality is only the optional DMR privacy, and on open decoders extracting LRRP positions in practice (below). Confirm against the specific deployment's privacy mode (rfsam-dmr-cr-01) before reporting content or coordinates as exposed.

## Procedure

Receive-only throughout. Monitor only systems you own or are explicitly authorised to monitor: receiving is passive, but decoding or divulging other people's communications is restricted or illegal in many jurisdictions. Nothing in this control transmits.

1. Scope from the earlier steps. Take the exact centre frequency and tier from /RFSAM/controls/rfsam-dmr-sp-01 and /RFSAM/controls/rfsam-dmr-ig-01, and the privacy mode from /RFSAM/controls/rfsam-dmr-cr-01. If the data payload is under genuine AES, the application content is not readable and this control records that; if privacy is off or is Basic/Enhanced Privacy, continue (supplying a known key only on a system you administer).

2. Decode a single conventional channel with DSD-FME and watch the data side, not only voice. Stream live from the SDR (or decode a captured I/Q file, RFSAM-RES-01):
   ```bash
   rtl_fm -M fm -f 433.4M -s 48000 -g 30 - | dsd-fme -fr -i - -o pulse
   ```
   Expected: as well as the per-call color code, slot, call type and source/target IDs, DSD-FME reports DMR data activity. Short-data text decodes to readable message content, and embedded GPS / LRRP location reports are parsed into latitude and longitude (DSD-FME collects decoded positions, for example into a location log such as `~/lrrp.txt`, for mapping).

   > [!FLAG] The exact DSD-FME flags that enable short-data and LRRP/GPS output, the printed labels, and the location log file name vary by version (the embedded-GPS and data-header decoding has changed across builds). Confirm the invocation, the data decoding options and the output format against the current DSD-FME documentation for your build [dsdfme]; do not treat the file name above as fixed.

3. For a trunked system (Tier III, Motorola Capacity Plus or Connect Plus) or to watch a whole site, use SDRTrunk instead, configure the control-channel frequency, and let it follow the channel grants and log calls and data events with their talkgroup and radio IDs [sdrtrunk]:
   ```bash
   # launch the GUI, then add the DMR system and its control-channel frequency
   ./bin/sdr-trunk
   ```
   Expected: an event log of calls and data with timestamps and the source/destination identities; readable content and positions where the payload is not protected.

4. Turn location reports into a track. Collect the decoded position reports as (source radio ID, latitude, longitude, timestamp) tuples over the capture window and plot them (DSD-FME's location log can be loaded into a mapping tool). The result is a movement map per radio ID.

   > [!FLAG] Whether any given radio reports position at all depends on the deployment enabling GPS/location in the codeplug and on the reporting interval; absence of LRRP traffic is not evidence the feature is off, only that none was observed in the window.

5. Record the finding: which application content was readable without any key (short-data text, status), which radio IDs reported GPS positions and the resulting tracks, and bind each to its identity (amateur via RadioID.net, fleet via the codeplug) [radioid]. Note explicitly the dependence on the privacy mode: content and coordinates are exposed only to the extent the data payload is unprotected, but the identity labelling each item is exposed regardless.

## Field case

An illustrative receive-only exercise; every bracketed field is for the operator's own authorised run and must not be presented as a measured result. Setup: an RTL-SDR V4 with a VHF/UHF antenna, monitoring [FILL: your own amateur DMR hotspot or repeater, or a system you are explicitly authorised to monitor] on [FILL: centre frequency, e.g. 433.4000 MHz], with the privacy mode from rfsam-dmr-cr-01 recorded as [FILL: none / Basic / Enhanced / AES]. Receive-only; nothing transmitted. Written authorisation on file where the system is not your own.

Content: running `rtl_fm -M fm -f 433.4M -s 48000 -g 30 - | dsd-fme -fr -i - -o pulse` produced [FILL: paste one representative decoded short-data/text line, verbatim, or state "no short data observed in the window"]. The message was [FILL: readable content / scrambled under privacy / none observed], carried from source radio ID [FILL: ID] to [FILL: talkgroup or target ID].

Location: GPS/LRRP reports were [FILL: observed / not observed]; if observed, radio ID [FILL: ID] reported [FILL: how many] positions over [FILL: window length], for example [FILL: one representative latitude, longitude, timestamp], which plotted to [FILL: a static point / a track of N points]. Identity binding: ID [FILL: ID] resolved to [FILL: callsign / operator via RadioID.net, or fleet label via codeplug]. The finding is the pair (what application content and location the system exposed without a key, given its privacy mode) and (the named radio each exposed item attaches to).

## Remediation

The application-layer exposure follows from two facts that are properties of the deployment, not bugs: the data payload is confidential only if DMR privacy is applied to it, and the identity framing is never confidential [etsi361-1][etsi361-3]. Remediation is about deciding what is sensitive and carrying it accordingly.

- **Developer (radio and infrastructure vendor):** ensure short-data and location services can be carried under the same genuine payload encryption (AES) as voice, and document plainly that Basic and Enhanced Privacy are weak and that identities, talkgroups and signalling that label every message and position report are always sent in the clear [lrrp_moto][etsi361-1]. Do not present a location service as private by default.

- **Integrator (system designer):** treat text messaging and GPS reporting as broadcast-by-default. If message content or personnel/vehicle location is sensitive, enable genuine (AES) payload protection where available, or carry that traffic on a bearer that protects content and does not leak a per-radio identity with every report. Set location-reporting intervals no finer than the operation needs, and remember that even encrypted reports still reveal which radio is reporting and how often.

- **Operator / asset owner:** assume that whatever a DMR radio sends as text or position is observable to anyone in range unless genuine encryption is in use, and that a passive listener can build a per-radio movement map from the radios' own GPS reports. Disable position reporting on radios that do not need it, control physical access to radios and programming cables so codeplugs (and any privacy keys) are not read off a lost or borrowed handset, and treat the radio-ID and talkgroup plan as public [radioid].
