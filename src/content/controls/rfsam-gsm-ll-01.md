---
id: RFSAM-GSM-LL-01
title: Control-channel and paging/identity exposure
protocol: GSM
layer: LL
criticality: low
applicability:
  - GSM
  - 2G
deferred: false
objective: >-
  Determine, from passive decode of a GSM downlink, what identity and signalling
  data the cell exposes on its control and paging channels (BCCH System
  Information, CCCH paging and access grants, SDCCH location updating), and in
  particular whether the cell pages or identity-requests the permanent IMSI
  rather than a temporary TMSI, which makes subscribers passively trackable.
intro: >-
  GSM control and paging channels are broadcast unprotected: the BCCH advertises
  the cell configuration, the paging channel (PCH on the CCCH) notifies handsets
  of incoming calls and SMS, and the access grant channel (AGCH) assigns them to
  a dedicated channel. Any receiver in range can decode this without a
  credential, and the content leaks who is present and, when the cell pages by
  IMSI or forces an Identity Request, the permanent subscriber identity itself.
  This control enumerates that exposure from a passive capture. It pairs with the
  carrier survey (/RFSAM/controls/rfsam-gsm-sp-01) that finds the ARFCN and the
  cipher/identity verdict (/RFSAM/controls/rfsam-gsm-cr-01). The BSAM registry is
  Bluetooth-only, so RFSAM owns this control end to end.
prerequisites:
  hardware:
    - 'A receive SDR covering the target band: RTL-SDR Blog V4 reaches GSM-850/900 and DCS-1800; PCS-1900 is at the top of its tuning range, so prefer HackRF One, bladeRF 2.0 micro, or USRP B210 there'
    - 'Reception only, this control transmits nothing'
  software:
    - 'kalibrate-rtl (kal) to find a live ARFCN and the clock offset (use the matching HackRF/UHD kalibrate fork for those radios)'
    - 'gr-gsm (grgsm_livemon_headless) to demodulate and decode the downlink control channels and stream GSMTAP'
    - 'Wireshark to read the GSMTAP stream (System Information, paging, access grants, location updating)'
    - 'Oros42 IMSI-catcher to passively harvest the paged IMSI/TMSI identities from the same GSMTAP feed'
  signal:
    freq: 'GSM-850 / E-GSM-900 / DCS-1800 / PCS-1900 MHz (band depends on region); downlink/uplink paired FDD, 45 MHz (900) / 95 MHz (1800) apart'
    bandwidth: '200 kHz per ARFCN carrier; each carrier TDMA-divided into 8 timeslots'
    modulation: 'GMSK (0.3 BT Gaussian-filtered MSK) at 270.833 kbit/s'
  skill: intermediate
attacks:
  - name: GSM paging-channel location and identity leak
    refs:
      - kune2012
      - ts44018
    impact: >-
      A passive observer reading the paging channel can tell whether a target
      handset is present in a cell's area, map a phone number to its current TMSI
      by triggering pages (silent SMS or dropped calls) and correlating, and
      follow the target onto its assigned dedicated channel via the Immediate
      Assignment on the AGCH, narrowing presence to roughly 1 km around a single
      tower.
    preconditions: >-
      A decodeable GSM downlink in range (a live BCCH carrier the receiver can
      tune) and the paging/access-grant channels broadcast in the clear, which
      they always are; the TMSI-to-number mapping additionally needs the ability
      to trigger pages toward the target.
    summary: >-
      Foo Kune et al. show that simply listening to the broadcast GSM control and
      paging channels with commodity hardware and open-source software leaks
      subscriber presence and, by circumventing the temporary identifier, location
      to a small area; this control measures that exposure passively.
  - name: Cleartext IMSI exposure (one-way authentication)
    refs:
      - dabrowski2014
      - ts23003
    impact: >-
      A cell that pages by IMSI, or issues an Identity Request for the IMSI during
      attach or location update when no valid TMSI is held, lets a passive observer
      harvest the permanent subscriber identity off the air and track the
      subscriber across sessions; the same one-way-authentication weakness is the
      signature an active IMSI catcher relies on.
    preconditions: >-
      The cell exposes the IMSI on the control channels (no valid TMSI held, or
      during location updating), and GSM authenticates the network to the phone
      one-way only, so the handset answers an Identity Request without the network
      ever proving itself.
    summary: >-
      Dabrowski et al. describe how GSM's cleartext IMSI exposure and one-way
      authentication make passive identity collection and fake-base-station IMSI
      catchers practical; this control reads the passive half from the paging and
      identity signalling.
references:
  - key: ts44018
    title: '3GPP TS 44.018, Mobile radio interface layer 3 specification; GSM/EDGE Radio Resource Control (RRC) protocol (System Information, Paging Request, Immediate Assignment)'
    venue: 3GPP
    url: 'https://portal.3gpp.org/desktopmodules/Specifications/SpecificationDetails.aspx?specificationId=2686'
    type: standard
  - key: ts45002
    title: '3GPP TS 45.002, GSM/EDGE Multiplexing and multiple access on the radio path (BCCH/CCCH/PCH/AGCH/RACH/SDCCH logical channels, 51-multiframe, paging groups, 8-slot TDMA)'
    venue: 3GPP
    url: 'https://portal.3gpp.org/desktopmodules/Specifications/SpecificationDetails.aspx?specificationId=2706'
    type: standard
  - key: ts23003
    title: '3GPP TS 23.003, Numbering, addressing and identification (IMSI and TMSI structure and allocation)'
    venue: 3GPP
    url: 'https://portal.3gpp.org/desktopmodules/Specifications/SpecificationDetails.aspx?specificationId=729'
    type: standard
  - key: kune2012
    title: Location Leaks on the GSM Air Interface
    authors: 'D. Foo Kune, J. Koelndorfer, N. Hopper, Y. Kim'
    venue: NDSS 2012
    year: 2012
    url: 'https://www.ndss-symposium.org/wp-content/uploads/2017/09/03_1.pdf'
    type: paper
  - key: dabrowski2014
    title: 'IMSI-Catch Me If You Can: IMSI-Catcher-Catchers'
    authors: 'A. Dabrowski, N. Pianta, T. Klepp, M. Mulazzani, E. Weippl'
    venue: ACSAC 2014
    year: 2014
    url: 'https://ics.uci.edu/~dabrowsa/dabrowski-acsac14-IMSICatcherCatcher.pdf'
    type: paper
  - key: nohl2009
    title: 'GSM: SRSLY? (lack of network authentication; A5/1 context)'
    authors: 'K. Nohl, C. Paget'
    venue: 26th Chaos Communication Congress (26C3), Berlin
    year: 2009
    url: 'https://fahrplan.events.ccc.de/congress/2009/Fahrplan/attachments/1519_26C3.Karsten.Nohl.GSM.pdf'
    type: talk
  - key: grgsm
    title: 'gr-gsm, GNU Radio blocks and tools for receiving GSM transmissions (grgsm_livemon → GSMTAP)'
    authors: P. Krysik (ptrkrysik)
    venue: GitHub
    url: 'https://github.com/ptrkrysik/gr-gsm'
    type: tool
  - key: kalibrate
    title: 'kalibrate-rtl, GSM frequency scanner / clock-offset calculator (RTL-SDR fork of Joshua Lackey''s kalibrate)'
    authors: steve-m (fork)
    venue: GitHub
    url: 'https://github.com/steve-m/kalibrate-rtl'
    type: tool
  - key: imsicatcher
    title: 'IMSI-catcher, passive IMSI/TMSI extractor reading gr-gsm''s GSMTAP stream'
    authors: Oros42
    venue: GitHub
    url: 'https://github.com/Oros42/IMSI-catcher'
    type: tool
tools:
  - kalibrate-rtl
  - gr-gsm
  - wireshark
  - imsi-catcher
  - rtl-sdr-v4
  - hackrf-one
  - bladerf-2-micro
  - usrp-b210
bsam: []
resources:
  - RFSAM-RES-01
  - RFSAM-RES-23
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-22
---

## Mechanism

A GSM carrier (200 kHz, indexed by ARFCN) is divided by TDMA into 8 timeslots, and timeslot 0 of the BCCH carrier is further split in time into a set of logical control channels defined in 3GPP TS 45.002 [ts45002]. The ones this control reads are all downlink and all broadcast unprotected: the Broadcast Control Channel (BCCH) carries the cell's System Information; the Common Control Channel (CCCH) carries the Paging Channel (PCH), which notifies idle handsets of an incoming call or SMS, and the Access Grant Channel (AGCH), which answers a handset's random-access attempt with an Immediate Assignment onto a dedicated channel; and the Standalone Dedicated Control Channel (SDCCH) carries the signalling (location updating, authentication, SMS) once a handset is assigned [ts45002][ts44018]. The message formats, the System Information types, the Paging Request types and the Immediate Assignment are specified in the GSM/EDGE Radio Resource Control protocol, TS 44.018 [ts44018].

None of these control channels is confidentiality-protected before ciphering starts, and the broadcast ones never are, so any receiver in range decodes them without a credential. Two exposures follow. First, the paging channel leaks presence and, with care, location. Foo Kune et al. show that by listening to the broadcast GSM channels with commodity hardware and open-source software, an observer can tell whether a target device is present within roughly 100 square km covered by several towers, or within about 1 square km of a single tower, and can defeat the temporary identifier that is supposed to protect the subscriber: by repeatedly triggering a page toward a known phone number (for example a silent SMS or a quickly cancelled call) and correlating which TMSI is paged each time, the phone number is mapped to its current TMSI, after which that TMSI can be followed [kune2012]. The Immediate Assignment that the AGCH sends in response to the target's access attempt names the dedicated channel the target moves to, which is what lets the observer follow it off the shared paging channel [kune2012][ts44018].

Second, the identity itself can be exposed. The permanent subscriber identity (IMSI) is meant to be hidden behind a network-assigned temporary identity (TMSI), appearing on the air only during attach or location update when no valid TMSI is held [ts23003]. But a cell may page by IMSI, or compel disclosure with an Identity Request, and because GSM authenticates one-way (the handset authenticates to the network, the network never proves itself), the handset answers [dabrowski2014][nohl2009]. A passive observer that sees the cell paging by IMSI, or sees an IMSI in an Identity Response, therefore has a privacy finding (the subscriber is trackable) and the on-air signature that an active IMSI catcher abuses by impersonating the cell and demanding the IMSI [dabrowski2014]. This control reads only the passive exposure from the control and paging channels; confirming the A5 cipher in force and any key recovery are the work of the cipher control (/RFSAM/controls/rfsam-gsm-cr-01), and the active rogue-cell technique is authorised-testing-only and belongs to the GSM AT-layer control.

## Procedure

> Authorised testing only. Every step below is receive-only: you decode what the
> network already broadcasts and transmit nothing. Passively monitoring control
> channels still requires legal authorisation in most jurisdictions, treat this as
> a lab or explicitly authorised-engagement technique on equipment you own or are
> permitted to test.

1. **Find a live cell and lock its ARFCN.** Sweep the regional band with kalibrate to list carriers with a live BTS, their power, and the radio's clock error, then read the precise ppm offset on the strongest one (the full carrier survey is RFSAM-RES-23 and the paired control /RFSAM/controls/rfsam-gsm-sp-01):
   ```bash
   kal -s GSM900 -g 40
   kal -c 12 -g 40
   ```
   Expected: a table of channels such as `chan: 12 (937.4MHz ...) power: 124847.16`, then an `average absolute error: <N> ppm` line for the chosen channel. Note the ARFCN's downlink frequency and the ppm [kalibrate].

2. **Demodulate and decode the downlink control channels.** Tune the found ARFCN with gr-gsm, applying the ppm correction, so it demodulates the GMSK bursts, decodes BCCH/CCCH/SDCCH, and forwards each frame as GSMTAP over UDP to localhost port 4729:
   ```bash
   grgsm_livemon_headless -f 937.4M -g 40 --ppm <N>
   ```
   It prints a running count of decoded frames; leave it running [grgsm].

3. **Read the control-channel traffic in Wireshark.** Capture the GSMTAP stream on loopback and filter to the GSM signalling:
   ```bash
   sudo wireshark -k -i lo -f 'udp port 4729' -Y 'gsmtap'
   ```
   You should see frames scrolling; the Info column names each message. This proves the decode chain works before you enumerate the exposure [grgsm].

4. **Enumerate the System Information the cell broadcasts.** In Wireshark, isolate the BCCH broadcast with the display filter:
   ```text
   gsm_a.rr
   ```
   Look for the System Information Type 1 to 4 messages and record what the cell advertises: the Location Area Identity (MCC/MNC/LAC), the Cell Identity, the neighbour-cell ARFCN list, and the control-channel description (paging configuration). This is the unauthenticated cell fingerprint, the same broadcast an IMSI catcher must reproduce to look legitimate [ts44018][dabrowski2014].

5. **Inspect the paging channel for the identity type.** Still in Wireshark, open the **Paging Request** messages (Paging Request Type 1, 2 and 3) and read the Mobile Identity information element in each: record whether the cell pages by **TMSI** (the intended behaviour) or by **IMSI** (the exposure). Watch also for an **Identity Request** on the SDCCH followed by an **Identity Response** carrying an IMSI or IMEI during location updating [ts44018][ts23003].

   > [!FLAG] exact Wireshark message-type numeric codes: this procedure filters with the broad `gsm_a.rr` display filter and reads the message names from the dissector rather than asserting the per-message numeric `gsm_a.dtap.msg_rr_type` values for Paging Request Type 1/2/3 and Immediate Assignment, which were not individually verified here. Confirm the exact codes against the live dissector before relying on a narrow numeric filter.

6. **Cross-check identity exposure passively with the IMSI-catcher tool.** Point the Oros42 IMSI-catcher at the same GSMTAP feed; it consumes gr-gsm's output (it does not touch the radio) and prints the identities the cell pages, with no transmission:
   ```bash
   python3 simple_IMSI-catcher.py --sniff
   ```
   Expected: lines pairing a TMSI (and, where the cell exposes it, an IMSI with its decoded country/operator) for handsets the cell pages, concrete evidence of on-air identity exposure [imsicatcher][dabrowski2014].

7. **Record the exposure inventory.** For the surveyed cell capture: the cell fingerprint (MCC/MNC/LAC/Cell-ID, neighbour list) from step 4; whether paging uses TMSI or IMSI, and whether any Identity Request/Response exposed an IMSI/IMEI, from steps 5 and 6; and whether the Immediate Assignment onto a dedicated channel is observable on the AGCH. A cell that pages by IMSI, or that reallocates TMSIs rarely, is the finding [kune2012][dabrowski2014].

## Field case

> Authorised testing only, receive-only control-channel decode on your own
> equipment with explicit permission.

This illustrates the write-up; substitute your own measured values and do not treat any number here as captured data. On an authorised engagement, after RFSAM-RES-23 identifies a strong downlink carrier, the capture is aimed at that ARFCN and gr-gsm streams GSMTAP into Wireshark, where the control-channel content is read off and recorded.

- Band / ARFCN / downlink: [FILL: band, ARFCN, downlink centre frequency, measured ppm]
- Cell fingerprint from System Information: MCC [FILL], MNC [FILL], LAC [FILL], Cell-ID [FILL], neighbour ARFCN list [FILL]
- Paging identity type observed: [FILL: TMSI only / IMSI seen in paging / Identity Request to IMSI observed]
- Identities harvested passively (Oros42 IMSI-catcher): [FILL: counts of distinct TMSI, and any IMSI with decoded MCC/MNC], captured with no transmission
- Immediate Assignment observed on AGCH: [FILL: yes/no, assigned channel type]
- Verdict: [FILL: e.g. "cell pages by TMSI, no IMSI exposure observed during the window" or "cell exposed IMSI during location updating, subscriber trackable"]

The public GSM sample captures that ship with gr-gsm and the SRLabs Airprobe How-To (used as the field case in /RFSAM/controls/rfsam-gsm-cr-01) decode the same control-channel structure end to end, and can stand in as a reproducible dry run before a live authorised capture [grgsm].

> [!FLAG] no live field data: this control is a draft with an illustrative field
> case only. The specific MCC/MNC/LAC, paging behaviour and harvested identities
> are placeholders to be replaced by real measurements from an authorised capture
> before this control can move to reviewed or verified.

## Remediation

This exposure is largely inherent to GSM's air-interface design (unauthenticated, unencrypted broadcast control channels), so the remediation is operational and architectural rather than a single fix [ts45002][dabrowski2014].

- **Network operator.** You cannot hide the BCCH or the paging channel, but you can limit what they leak: page by TMSI rather than IMSI, reallocate TMSIs frequently so a captured TMSI ages out quickly, and minimise IMSI exposure during location updating, which both improves subscriber privacy and reduces the correlation window the paging-channel location attack depends on [kune2012][dabrowski2014]. Monitor for anomalous carriers and unexpected System Information that signal a fake cell cloning your broadcast fingerprint [dabrowski2014]. Where possible, retire 2G or gate silent downgrade from 4G/5G, since the legacy GSM control channel is what makes this passive decode reachable [nohl2009].

- **Device integrator.** Select basebands that resist silent downgrade to GSM and that surface 2G or rogue-cell indicators to the user; a device that does not fall back to an unauthenticated GSM carrier removes itself from the population this survey targets [dabrowski2014]. Do not rely on the GSM TMSI as a privacy boundary for anything sensitive; treat the link as trackable by default.

- **Auditor / operator of the test.** Keep every step receive-only and transmit nothing on licensed cellular spectrum; passive monitoring of control channels still requires legal authorisation in most jurisdictions, so run this only in a lab or under explicit written permission on equipment you own, with test SIMs and RF shielding for any follow-on. Treat the cell fingerprint and identity-exposure inventory as scoping and privacy findings, and conduct any active follow-on (rogue cell, decrypt) only under the authorised-testing framing of the GSM CR and AT controls [kune2012][dabrowski2014].
