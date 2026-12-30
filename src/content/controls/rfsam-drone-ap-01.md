---
id: RFSAM-DRONE-AP-01
title: Operator-location and identity exposure (receive only)
protocol: DRONE
layer: AP
criticality: high
applicability:
  - Broadcast Remote ID
  - ASTM F3411
  - ASD-STAN prEN 4709-002
  - DJI DroneID
deferred: false
objective: >-
  Determine what identity, position and operator data a passive observer can
  recover at the application layer from a drone's Broadcast Remote ID and, for DJI
  aircraft, its DroneID beacon: in particular whether the operator or takeoff
  location is disclosed in clear to anyone within radio range, established with
  receive-only tooling and no transmission.
intro: >-
  Broadcast Remote ID is a mandatory, unauthenticated, unencrypted beacon that
  announces a drone's identity, its live position, and the operator or takeoff
  location so anyone nearby can identify the aircraft. The same design that lets a
  counter-UAS app read the beacon lets any passive listener read the pilot's
  location. This Application-layer control measures that exposure the way an
  observer would: receive only, no transmit, reading off exactly which fields the
  beacon hands to anyone in range.
prerequisites:
  hardware:
    - 'A Remote ID receiver for the broadcast transports: a phone with Bluetooth and Wi-Fi (for the Open Drone ID Android app), a standalone ESP32 dev board (for the ESP32 RID receiver), or an nRF52840 dongle flashed with Sniffle plus a monitor-mode Wi-Fi adapter (ALFA AWUS036ACH) for host-side decode. For the DJI DroneID path only, a 2.4 GHz SDR (HackRF One, USRP B210 or bladeRF) to capture the burst.'
    - 'Your own or an explicitly authorised test drone that broadcasts Remote ID (and, for the DJI path, a DJI aircraft that emits DroneID).'
  software:
    - 'Open Drone ID receiver (Android), the ESP32 RID receiver firmware (PlatformIO), the DroneID host receiver (alphafox02) and/or Wireshark with its Open Drone ID dissector, opendroneid-core-c as the reference decoder, and for the DJI path the dji_droneid Octave/MATLAB demodulator.'
    - 'No transmitter is used: every step is passive reception.'
  signal:
    freq: 'Remote ID beacons on 2.4 GHz (Bluetooth LE Legacy / Long Range advertisements and Wi-Fi Beacon / NaN) and 5 GHz Wi-Fi. DJI DroneID burst at 2.4 GHz, roughly 10 MHz wide (about 15 MHz with guard carriers), repeating about every 600 ms.'
    bandwidth: 'Standard BLE advertising and 802.11 management frames for RID; about 10 to 15 MHz for the DJI DroneID burst (captured at about 30.72 MSPS).'
    modulation: 'Ordinary BLE advertising PDUs and 802.11 management frames for Broadcast RID (no special radio needed); OFDM burst for DJI DroneID.'
  skill: intermediate
attacks:
  - name: Operator-location disclosure via Broadcast Remote ID
    refs:
      - faa_remoteid
      - astm_f3411
      - schiller2023droneid
    impact: >-
      Any passive listener within radio range reads the operator or takeoff
      location in clear alongside the drone's live position, revealing where the
      pilot is standing without any transmission, key or interaction.
    preconditions: >-
      A Remote ID equipped drone broadcasting over BLE or Wi-Fi, and an ordinary
      BLE/Wi-Fi receiver in range. No authentication, pairing or decryption is
      involved; the beacon is cleartext by design.
    summary: >-
      The mandatory Remote ID message set carries the control-station or takeoff
      position (the ASTM System message), so the pilot's location is broadcast to
      anyone nearby, the core privacy exposure this control measures.
  - name: DJI DroneID operator-location leak
    refs:
      - schiller2023droneid
      - dji_droneid_tool
      - dronesecurity_rub
    impact: >-
      Demodulating the proprietary DJI DroneID beacon recovers the drone position
      and the operator's GPS coordinates; the transmitted data is unencrypted and
      accessible to anyone, compromising the operator's privacy.
    preconditions: >-
      A DJI aircraft emitting DroneID and a 2.4 GHz SDR capture of the roughly
      600 ms periodic burst, run through the open dji_droneid demodulator. Receive
      only.
    summary: >-
      DJI's own proprietary beacon, documented by Ruhr-University Bochum (NDSS
      2023), transmits the position of both the drone and its operator in clear.
  - name: Passive identification and track correlation
    refs:
      - astm_f3411
      - schiller2023droneid
    impact: >-
      The persistent drone identifier plus the live position stream let an
      observer identify a specific airframe and build its track and, over time, a
      pattern of life, all from the beacon alone.
    preconditions: >-
      Reception of the Basic ID and Location messages over the flight; stronger
      when the identifier is a static serial number rather than a rotating session
      id.
    summary: >-
      Identity and continuous position together turn the beacon into a tracking
      feed for anyone in range, not just the authorised consumer.
references:
  - key: schiller2023droneid
    title: "Drone Security and the Mysterious Case of DJI's DroneID"
    authors: 'N. Schiller, M. Chlosta, M. Schloegel, N. Bars, T. Eisenhofer, T. Scharnowski, F. Domke, L. Schoenherr, T. Holz'
    venue: 'Network and Distributed System Security Symposium (NDSS) 2023, Internet Society'
    year: 2023
    url: 'https://www.ndss-symposium.org/ndss-paper/drone-security-and-the-mysterious-case-of-djis-droneid/'
    type: paper
  - key: faa_remoteid
    title: Remote Identification of Unmanned Aircraft (final rule)
    authors: Federal Aviation Administration, U.S. Department of Transportation
    venue: 'Federal Register 86 FR 4390, 14 CFR Part 89 (Docket FAA-2019-1100)'
    year: 2021
    url: 'https://www.federalregister.gov/documents/2021/01/15/2020-28948/remote-identification-of-unmanned-aircraft'
    type: standard
  - key: astm_f3411
    title: 'ASTM F3411-22a Standard Specification for Remote ID and Tracking'
    authors: ASTM International
    venue: ASTM International, West Conshohocken, PA
    year: 2022
    url: 'https://www.astm.org/f3411-22a.html'
    type: standard
  - key: opendroneid_core
    title: Open Drone ID Core C Library (reference RID encoder/decoder)
    authors: OpenDroneID project
    venue: GitHub
    year: 2026
    url: 'https://github.com/opendroneid/opendroneid-core-c'
    type: tool
  - key: droneid_project
    title: 'DroneID: OpenDroneID sniffer/spoofer for Bluetooth and Wi-Fi (receive path)'
    authors: alphafox02
    venue: GitHub
    year: 2026
    url: 'https://github.com/alphafox02/DroneID'
    type: tool
  - key: dji_droneid_tool
    title: 'dji_droneid: DJI DroneID RF analysis and demodulation'
    authors: proto17
    venue: GitHub
    year: 2024
    url: 'https://github.com/proto17/dji_droneid'
    type: tool
  - key: dronesecurity_rub
    title: 'DroneSecurity (Ruhr-University Bochum) research artifact (NDSS 2023)'
    authors: RUB-SysSec
    venue: GitHub
    year: 2023
    url: 'https://github.com/RUB-SysSec/DroneSecurity'
    type: tool
tools:
  - opendroneid-receiver-android
  - esp32-rid-receiver
  - droneid-sniffer
  - sniffle
  - wireshark
  - opendroneid-core-c
  - dji-droneid
  - dronesecurity-rub
bsam: []
resources:
  - RFSAM-RES-01
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

Broadcast Remote ID is a mandatory beacon that rides on radios the aircraft already has: Bluetooth LE Legacy and Bluetooth 5 Long Range advertisements, and Wi-Fi Beacon or Wi-Fi Neighbor Awareness Networking frames [astm_f3411]. The US rule (14 CFR Part 89) requires a standard Remote ID aircraft to broadcast, from takeoff to shutdown, a unique identifier, the aircraft latitude, longitude, geometric altitude and velocity, the control station latitude, longitude and geometric altitude, a time mark and an emergency status indication [faa_remoteid]. The message set itself is specified by ASTM F3411 (and the equivalent European ASD-STAN prEN 4709-002), which packs the data into Basic ID, Location/Vector, System, Operator ID and related messages; the System message is the one that carries the operator or control-station position, falling back to the takeoff location where a live operator position is not available [astm_f3411].

> [!FLAG] ASTM F3411 message type codes and the exact System-message field layout: the designation (F3411-22a), title and the fact that the System message carries the operator/takeoff location are confirmed, but astm.org is paywalled and bot-blocked, so the specific message type-code numbering and byte-level field offsets were not read from the primary standard. Confirm against a purchased copy of F3411-22a or against the opendroneid-core-c headers before relying on exact codes.

The security property that makes this an Application-layer finding is deliberate: Broadcast Remote ID is unauthenticated and unencrypted by design [astm_f3411][faa_remoteid]. There is no signature to verify and no key to recover, so the beacon is readable by any receiver in range. That has two consequences at the application layer. First, a consumer (a counter-UAS or detection system, a law-enforcement or airport app, or a member of the public) cannot treat a received beacon as trustworthy input, because it can be forged or cloned; the active forgery case is assessed under the Attack-layer control (/RFSAM/controls/rfsam-drone-at-01). Second, and the subject of this control, the same openness exposes the operator: because the operator or takeoff location is broadcast in clear, the beacon reveals where the pilot is standing to anyone with an ordinary BLE or Wi-Fi receiver, with no transmission required. This exposure is inherent to the standard, not a misconfiguration.

The DJI DroneID beacon is a proprietary parallel to ASTM that predates and overlaps it. Ruhr-University Bochum analysed it and showed that the transmitted DroneID data is not encrypted but accessible to anyone, compromising the drone operator's privacy, and that it transmits the position of both the drone and its operator [schiller2023droneid]. The open dji_droneid demodulator reproduces that recovery from a 2.4 GHz SDR capture of the roughly 600 ms periodic burst [dji_droneid_tool], and the DroneSecurity research release documents the beacon format and the operator-location line of work [dronesecurity_rub].

On the receive side the toolchain is ordinary: because Remote ID over Wi-Fi is standard 802.11 management frames and over BLE is standard advertising PDUs, no special radio is needed to hear it. opendroneid-core-c is the reference implementation of the ASTM/ASD-STAN message pack and is what the phone and ESP32 receivers build on [opendroneid_core]; the alphafox02 DroneID host toolkit and Wireshark's Open Drone ID dissector decode the same fields [droneid_project]. The realistic and often most important finding at this layer is simply that the beacon reveals the operator's position to anyone within radio range, demonstrated passively.

> [!FLAG] Wireshark Open Drone ID dissector display-filter name: the dissector exists and decodes F3411 over Wi-Fi, but the exact display-filter token (used below as `opendroneid`) was not confirmed against a running Wireshark build in this environment; verify with `tshark -G fields | grep -i droneid` on your install.

## Procedure

> Receive only. Nothing in this procedure transmits. Survey your own or an explicitly authorised test aircraft. Reception of Broadcast Remote ID is generally lawful, but logging, correlating or divulging other people's operator locations may be regulated as personal data depending on jurisdiction; keep to drones you are authorised to assess.

1. Establish a passive baseline with a phone. Install the Open Drone ID receiver app and open it near the test aircraft while it broadcasts. No hardware beyond the phone is needed because the app listens over the phone's own Bluetooth and Wi-Fi.

   Expected: the drone appears on the map with its identifier and live position, and, where the beacon carries it, a separate marker or field for the operator/takeoff location. Record which fields populate. This is the fastest confirmation of what a nearby aircraft is broadcasting.

2. Read the operator field on a standalone receiver. Flash the ESP32 RID receiver firmware and watch its output; it listens on both BLE and Wi-Fi and shows the drone and operator latitude/longitude with no host PC.
   ```bash
   pio run -t upload
   pio device monitor -b 115200
   ```
   Expected: the serial console (and the board's LCD) prints the received drone position and the operator latitude/longitude as the aircraft broadcasts. The operator coordinates appearing here, with no transmit and no decryption, is the exposure made concrete.

3. Decode the ASTM message pack on a host and isolate the operator field. For the Wi-Fi transport, put a monitor-mode adapter into Wireshark/tshark and filter the Open Drone ID frames:
   ```bash
   sudo airmon-ng start wlan0
   tshark -i wlan0mon -Y opendroneid -V
   ```
   Expected: the decoded message pack, including the System message whose Operator Location Latitude and Operator Location Longitude fields hold the pilot position. For the BLE transport, capture the advertisements with an nRF52840 dongle flashed with Sniffle and feed them to the DroneID host receiver, which reassembles the Legacy and Long Range advertisements and prints the ASTM fields including drone and operator position; the same project ships a sample pcap you can replay to dry-run the chain before using live radios. opendroneid-core-c is the authority for reading the fields correctly if a decoder disagrees.

4. (DJI aircraft only) Recover the operator field from the proprietary DroneID beacon. This path is receive only: capture the 2.4 GHz burst with an SDR, never transmit (RFSAM-RES-01). Confirm the roughly 600 ms periodic, about 10 MHz wide burst is present, then record it at about 30.72 MSPS and demodulate it offline with dji_droneid:
   ```bash
   hackrf_transfer -r droneid_burst.iq -f 2400000000 -s 20000000 -l 32 -g 32
   ```
   Expected: an I/Q file containing one or more DroneID bursts. Run it through the dji_droneid Octave/MATLAB demodulator per that project's instructions to recover the frame, including the operator-location fields documented by the Ruhr-University Bochum work [schiller2023droneid][dji_droneid_tool].
   > [!FLAG] Exact dji_droneid invocation and sample rate: the project expects a 2.4 GHz capture at about 30.72 MSPS and is an explicit work in progress; the specific Octave entry-point script and the resampling from a HackRF rate were not run here. Follow the repository's current README for the exact command and center frequency of your aircraft's channel.

5. Record the exposure finding. Enumerate exactly which fields were recoverable passively: drone unique id (and whether it was a static serial or a rotating session id), drone position and altitude, operator/takeoff position, time mark, and for DJI the DroneID operator coordinates. Note the approximate range at which the beacon was first received and whether any field was absent, zeroed or randomised. The finding is the list of personal and operational data a passive observer obtains with no transmission and no authorisation from the aircraft.

## Field case

An illustrative passive, receive-only observation of an authorised test aircraft; the bracketed values are placeholders for the operator's own run and must not be presented as measured results.

Setup: a [FILL: drone make/model, e.g. DJI or an ASTM-compliant airframe] flown by the assessor on [FILL: own or authorised test site], observed with the Open Drone ID Android app and a standalone ESP32 RID receiver. No transmitter used; reception only.

Broadcast RID: the app showed the aircraft within [FILL: seconds] of takeoff over [FILL: transport, BLE and/or Wi-Fi] at an observed range of about [FILL: metres]. Fields populated: unique id = [FILL: serial or session id, note which], drone position = [FILL: lat/lon/alt or "present"], operator/takeoff location = [FILL: present and readable / absent]. The ESP32 receiver independently printed the operator latitude/longitude as [FILL: present / absent], confirming the same field from a second receiver with no host PC.

DJI DroneID (DJI aircraft only): a 2.4 GHz SDR capture of the roughly 600 ms burst was demodulated with dji_droneid; the recovered frame contained [FILL: drone position present yes/no] and [FILL: operator coordinates present yes/no]. If present, the operator coordinates recovered from a receive-only capture reproduce the Ruhr-University Bochum operator-location result on the assessor's own aircraft [schiller2023droneid].

Finding: a passive observer within radio range obtained [FILL: enumerate the fields] with no transmission and no cooperation from the aircraft, including the operator or takeoff location. Every bracketed field is left for the operator's real authorised run; no coordinates are fabricated here.

## Remediation

The operator-location exposure is a property of the Remote ID standard, not a bug, so remediation is about using the standard's privacy options, not trusting a beacon, and handling received location data lawfully rather than adding confidentiality to the radio [astm_f3411][faa_remoteid].

- **Developer (drone firmware and RID-consuming apps):** where the regulator permits it, broadcast a rotating session id rather than the static serial number for the Basic ID, so a passive observer cannot trivially correlate flights to a specific airframe over time [faa_remoteid]. Do not broadcast more precision or more optional fields than required. In any application that consumes Remote ID, treat the beacon as unverified, unauthenticated input: it can be forged or cloned (see /RFSAM/controls/rfsam-drone-at-01), so never let a single RID beacon drive a safety- or security-relevant decision, and surface a confidence rather than a binary "valid".

- **Integrator (counter-UAS, detection and airport/law-enforcement systems):** corroborate RID contacts against an independent sensor before acting, because the link has no authentication and a spoofer can create, clone or suppress contacts. Equally, recognise that the operator coordinates you receive are personal data: store, retain and share them under the applicable privacy law, and do not re-broadcast or publish third-party operator locations.

- **Operator / pilot:** understand that a Remote ID equipped drone broadcasts your control-station or takeoff location in clear to anyone with a phone or an ESP32 within radio range, and that a DJI aircraft additionally emits DroneID carrying your position [schiller2023droneid]. Plan takeoff and control-station positions with that exposure in mind, use a session id instead of the serial number where your regulator allows it, and where regulation offers Network Remote ID (reported over the Internet to authorised parties) rather than broadcast, understand that broadcast trades operator privacy for open local identification by design.
