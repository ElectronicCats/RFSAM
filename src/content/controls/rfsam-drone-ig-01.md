---
id: RFSAM-DRONE-IG-01
title: Inventory UAS presence from Remote ID broadcasts
protocol: DRONE
layer: IG
criticality: low
applicability:
  - Broadcast Remote ID
  - ASTM F3411
  - ASD-STAN prEN 4709-002
  - DJI DroneID
deferred: false
objective: >-
  Verify, receive-only, whether an unmanned aircraft in range broadcasts Remote
  ID and what it discloses: the drone and operator (UAS) identifiers, the live
  drone position, and the operator / takeoff location carried in the clear over
  Bluetooth LE or Wi-Fi, so that the aircraft's presence and the operator-location
  exposure can be inventoried without transmitting anything.
intro: >-
  Broadcast Remote ID is a mandatory, unauthenticated, unencrypted beacon that a
  drone emits over ordinary Bluetooth LE and Wi-Fi radios to announce its
  identity, its live GPS position and, by design, the operator / takeoff
  location. This Information-gathering control inventories that broadcast purely
  by listening: it confirms whether an aircraft is present and reads the
  operator-location leak in the clear, with no transmit. It is receive-only and
  OSINT: never transmit near real aircraft and never operate any UAS.
prerequisites:
  hardware:
    - 'Receive-only, no SDR required for the beacon itself: an Android phone (OpenDroneID receiver app) is the fastest check; a Bluetooth 5 capable sniffer (nRF52840 or a Sonoff dongle flashed with Sniffle) plus a Wi-Fi adapter that supports monitor mode gives thorough dual-transport capture; an ESP32 with the RID receiver firmware is a standalone field option. A 2.4 GHz capable SDR (HackRF, USRP B210, bladeRF) is needed only to record a DJI DroneID burst for offline analysis.'
  software:
    - 'opendroneid-core-c (the reference message decoder), the OpenDroneID Android receiver app, the DroneID (alphafox02) host-side receiver that fuses a Sniffle BLE feed and a Wi-Fi monitor feed over ZMQ, the OpenDroneID Wireshark dissector for pcap analysis, and (for DJI DroneID only) dji_droneid to demodulate a recorded burst. All used receive-only.'
  signal:
    freq: '2.4 GHz (Bluetooth LE advertisements and Wi-Fi Beacon / Wi-Fi NaN); 5 GHz for Wi-Fi based Remote ID. DJI DroneID is a 2.4 GHz burst about 10 MHz wide (roughly 15 MHz with guard carriers) that repeats about every 600 ms.'
    bandwidth: 'BLE advertising and 802.11 management frames need no special bandwidth; a DJI DroneID capture wants about 30.72 MSPS at 2.4 GHz.'
    modulation: 'Standard BLE advertising PDUs (Bluetooth 4 Legacy and Bluetooth 5 Long Range) and ordinary 802.11 management frames (Beacon or NaN); no special waveform. DJI DroneID is a proprietary OFDM burst.'
  skill: beginner
attacks:
  - name: Operator-location disclosure (passive privacy leak)
    refs:
      - schiller2023droneid
      - opendroneidcorec
      - faa2021remoteid
    impact: >-
      Any passive listener in range learns the drone's live position and, where
      the beacon carries it, the operator / takeoff location in the clear, so the
      broadcast meant for accountability also discloses where the pilot is
      standing. The DJI DroneID beacon was shown to transmit the operator's
      position unencrypted and accessible to anyone.
    preconditions: >-
      An aircraft broadcasting Remote ID (ASTM F3411 System message, or the DJI
      DroneID operator field) within reception range of a commodity BLE or Wi-Fi
      radio. No key, pairing or SDR is required; the beacon is cleartext.
    summary: >-
      The mandatory identity beacon is also a live location leak, readable with
      the phone or sniffer this control uses.
  - name: Beacon forgery / spoofing (trust of an unauthenticated broadcast)
    refs:
      - schiller2023droneid
      - droneid
      - faa2021remoteid
    impact: >-
      Because the broadcast carries no signature or integrity, anything that can
      emit a well-formed BLE or Wi-Fi frame can announce a ghost aircraft or
      impersonate another UAS, so a Remote ID inventory must be treated as
      unauthenticated input, not as ground truth about what is flying.
    preconditions: >-
      The ability to craft ASTM F3411 frames over BLE or Wi-Fi. Out of scope for
      this receive-only control, which only records that the broadcast is
      forgeable; any such transmit is AUTHORISED, RF-contained lab work under the
      Attack-layer controls, never radiated near real aircraft.
    summary: >-
      The same lack of authentication that lets you read the beacon lets a
      transmitter forge it, so presence is claimed, not proven.
references:
  - key: faa2021remoteid
    title: 'Remote Identification of Unmanned Aircraft (final rule), 14 CFR part 89'
    authors: Federal Aviation Administration
    venue: 'Federal Register 86 FR 4390 (document 2020-28948)'
    year: 2021
    url: 'https://www.federalregister.gov/documents/2021/01/15/2020-28948/remote-identification-of-unmanned-aircraft'
    type: standard
  - key: schiller2023droneid
    title: "Drone Security and the Mysterious Case of DJI's DroneID"
    authors: 'N. Schiller, M. Chlosta, M. Schloegel, N. Bars, T. Eisenhofer, T. Scharnowski, F. Domke, L. Schonherr, T. Holz'
    venue: 'Network and Distributed System Security Symposium (NDSS) 2023'
    year: 2023
    url: 'https://www.ndss-symposium.org/ndss-paper/drone-security-and-the-mysterious-case-of-djis-droneid/'
    type: paper
  - key: opendroneidcorec
    title: 'Open Drone ID Core C Library (ASTM F3411 / ASD-STAN prEN 4709-002 message pack)'
    authors: OpenDroneID project
    venue: GitHub
    year: 2026
    url: 'https://github.com/opendroneid/opendroneid-core-c'
    type: tool
  - key: droneid
    title: 'DroneID: OpenDroneID sniffer and spoofer for Bluetooth and Wi-Fi'
    authors: alphafox02
    venue: GitHub
    year: 2026
    url: 'https://github.com/alphafox02/DroneID'
    type: tool
  - key: odidwireshark
    title: Dissector of the Open Drone ID broadcast protocol for Wireshark
    authors: OpenDroneID project
    venue: GitHub
    year: 2026
    url: 'https://github.com/opendroneid/wireshark-dissector'
    type: tool
  - key: djidroneidrf
    title: 'DJI DroneID RF Analysis (dji_droneid)'
    authors: proto17
    venue: GitHub
    year: 2024
    url: 'https://github.com/proto17/dji_droneid'
    type: tool
tools:
  - opendroneid-receiver-android
  - droneid-sniffer
  - sniffle
  - opendroneid-core-c
  - wireshark
  - esp32-rid-receiver
  - dji-droneid
  - dronesecurity-rub
bsam: []
resources: []
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

"Drone RF" is really two problems on one airframe: a proprietary control and video link, and a broadcast Remote ID beacon that rides on ordinary Wi-Fi and Bluetooth radios. This Information-gathering control is scoped to the beacon, because that is the part an assessor can inventory passively, with no SDR and no transmit.

Broadcast Remote ID is a regulatory requirement, not an optional feature. The United States rule (14 CFR part 89) requires a standard Remote ID unmanned aircraft to broadcast, by direct radio, a set of message elements that a member of the public can receive: a UAS identifier, the drone's latitude, longitude and geometric altitude, the control station (operator / takeoff) latitude, longitude and elevation, a timestamp and an emergency status [faa2021remoteid]. The message format is standardised as ASTM F3411 (the FAA message set) and, in Europe, ASD-STAN prEN 4709-002 (Direct Remote ID); both carry the same message pack (Basic ID, Location, System, and related messages) over Bluetooth 4 Legacy and Bluetooth 5 Long Range advertisements and over Wi-Fi Beacon or Wi-Fi Neighbor Awareness Networking (NaN) frames, which is exactly what opendroneid-core-c encodes and decodes [opendroneidcorec]. Remote ID over Wi-Fi is ordinary 802.11 management frames and over BLE it is standard advertising PDUs, so no special radio is needed to hear it [opendroneidcorec].

The security property that makes this worth a control is stated plainly in the design: Broadcast Remote ID is unauthenticated and unencrypted. The beacon is a cleartext broadcast with no signature, so it serves accountability and, at the same time, exposes the operator's location to any passive listener and can be forged or replayed. (The IETF DRIP working group is defining how authentication could be added to the ASTM scheme; it is not yet present in deployed Broadcast RID [opendroneidcorec].) DJI's proprietary DroneID beacon, which predates and overlaps ASTM, was analysed by Schiller et al. at NDSS 2023: they reverse-engineered the beacon and showed it transmits the position of both the drone and its operator, and that the transmitted data is not encrypted but accessible to anyone, compromising the operator's privacy [schiller2023droneid]. The same work, and the unauthenticated nature of the standard beacon, mean a Remote ID inventory is a claim of presence, not proof: anything able to emit a well-formed frame can announce a ghost aircraft [schiller2023droneid]. Treat these as representative findings and check current advisories for the specific make and model; the core property (cleartext, unauthenticated broadcast) is structural rather than a single vendor bug.

So the inventory is honest about what it is. The real surface is a passive privacy leak (the operator's location in clear) and trivial beacon forgery, not breaking crypto. This control reads the leak; it does not transmit, and it does not operate any aircraft.

> [!FLAG] the exact 14 CFR 89.305 message-element enumeration (UA position, control-station position, timestamp, emergency status): the Federal Register and eCFR pages refused automated retrieval in this environment, so the element list is cited from the rule but was cross-checked against the OpenDroneID message pack rather than re-read from the primary text. A reviewer should confirm the wording against the live rule.

## Procedure

> Receive-only and OSINT throughout. Do NOT transmit, and do NOT operate any UAS. The beacon is a public broadcast; listening to it needs no key and no SDR. For rule-compliance or clean-capture work, place the receiver in a radio-shielded room to avoid other Bluetooth / Wi-Fi interference [opendroneidcorec]. Logging or divulging a third party's operator location may be regulated depending on jurisdiction; inventory your own test aircraft, or treat captured operator coordinates as sensitive.

1. Fastest confirmation, no extra hardware: run the OpenDroneID Android receiver app, which listens over the phone's own Bluetooth and Wi-Fi and maps any drone and operator position it hears.
   Expected: if an aircraft in range is broadcasting Remote ID, the app lists it and plots the drone marker and, separately, the operator / takeoff marker. Seeing the two markers IS the operator-location leak, observed passively. If nothing appears, the aircraft may not broadcast RID, may be out of range, or Android scan throttling may be dropping it, which is why the dedicated receivers below are used for thorough capture.

2. Thorough dual-transport capture (Bluetooth plus Wi-Fi) with the DroneID host toolkit. Start the Bluetooth receiver reading advertisements from a Sniffle-flashed dongle over serial, publishing to a local ZMQ bus:
   ```bash
   ./bluetooth_receiver.sh -b 2000000 -s /dev/ttyUSB0 --zmqsetting 127.0.0.1:4222 -v
   ```
   In a second terminal, put a monitor-mode Wi-Fi adapter on the air (or dry-run the chain against the bundled sample pcap, which reaches the air not at all):
   ```bash
   ./wifi_receiver.py --pcap examples/odid_wifi_sample.pcap -z --zmqsetting 127.0.0.1:4223
   ```
   ```bash
   ./wifi_receiver.py --interface wlan0 -z --zmqsetting 127.0.0.1:4223
   ```
   In a third terminal, run the decoder, which subscribes to both feeds and prints the decoded ASTM F3411 fields:
   ```bash
   ./zmq_decoder.py -z --zmqsetting 127.0.0.1:4224 --zmqclients 127.0.0.1:4222,127.0.0.1:4223 -v
   ```
   Expected: decoded Basic ID (the UAS identifier and ID type), Location (drone latitude, longitude, altitude, speed) and System (operator / takeoff latitude and longitude) messages, keyed per aircraft. The pcap replay path is the safe way to confirm the toolchain end to end before any live listening. Use only the receive path of this toolkit; the same repository ships a transmit / spoof path that is out of scope here [droneid].

3. Standalone field option, no host PC: flash the ESP32 RID receiver firmware, which listens on both Bluetooth LE and Wi-Fi and shows the received drone and operator latitude / longitude on a small LCD.
   Expected: the display shows the live drone and operator coordinates for a nearby broadcasting aircraft, the simplest tangible confirmation of the leak in the field. Receive and display only; it is not a logging platform.

4. Protocol-level dissection of a capture. Record the BLE / Wi-Fi frames to a pcap and open them in Wireshark with the OpenDroneID dissector, which labels the Open Drone ID messages (both Wi-Fi and Bluetooth) field by field.
   ```bash
   wireshark odid_capture.pcapng
   ```
   Expected: the dissector decodes each advertisement / management frame into named Open Drone ID fields (Basic ID, Location, System), so you can read the operator-location element directly and document exactly which transport and standard the aircraft used [odidwireshark][opendroneidcorec].

5. DJI DroneID only (proprietary beacon, offline analysis). If the target is a DJI aircraft, its DroneID beacon is not an ASTM BLE / Wi-Fi advertisement but a 2.4 GHz OFDM burst (about 10 MHz wide, repeating about every 600 ms); capture it receive-only with a 2.4 GHz SDR at about 30.72 MSPS and demodulate the recording offline with dji_droneid to recover the frame fields, including the operator location [djidroneidrf]. This reproduces the Ruhr-University Bochum operator-location finding against your own aircraft [schiller2023droneid].
   Expected: the Octave / MATLAB demodulator prints the recovered DroneID fields from your capture. Capture only your own aircraft; demodulating or divulging a third party's beacon may be unlawful.

6. Record the inventory finding: for each aircraft heard, note the transport (BLE Legacy, BLE Long Range, Wi-Fi Beacon, Wi-Fi NaN, or DJI DroneID), the standard (ASTM F3411, ASD-STAN prEN 4709-002, or DJI proprietary), the UAS identifier, whether the beacon carried the operator / takeoff position, and the reception range at which it was readable. The finding is the pair (an aircraft is present and identifiable passively) and (its operator location was, or was not, exposed in the clear).

## Field case

An illustrative passive, receive-only survey; every bracketed value is a placeholder for the assessor's own authorised capture of a known test aircraft and must not be presented as a measured third-party result.

Setup: a test DJI aircraft [FILL: make and model, e.g. a DJI Mini broadcasting DJI DroneID] flown by the assessor's own team on an authorised range, with the receiver [FILL: Android receiver app / DroneID host toolkit / ESP32 RID receiver] listening. No transmit; nothing operated remotely by the assessor.

Confirm presence: the OpenDroneID Android app showed [FILL: number] aircraft; for the test unit it plotted a drone marker and a separate operator marker. Dual-transport capture with the DroneID toolkit (`./bluetooth_receiver.sh -b 2000000 -s /dev/ttyUSB0 --zmqsetting 127.0.0.1:4222 -v`, `./wifi_receiver.py --interface wlan0 -z --zmqsetting 127.0.0.1:4223`, `./zmq_decoder.py -z --zmqsetting 127.0.0.1:4224 --zmqclients 127.0.0.1:4222,127.0.0.1:4223 -v`) decoded the following for the test unit:

- UAS identifier (Basic ID): [FILL: the broadcast ID and its type]
- Drone position (Location): [FILL: lat, lon, altitude]
- Operator / takeoff position (System): [FILL: operator lat, lon] <- the privacy leak, read without transmitting
- Transport and standard: [FILL: e.g. Wi-Fi NaN, ASTM F3411] / [FILL: DJI DroneID 2.4 GHz burst via dji_droneid]
- Readable at range: [FILL: distance]

The decoded operator coordinates, if present, are the whole finding made tangible: a passive listener learned where the pilot was standing from a beacon that is cleartext by design [schiller2023droneid]. For the DJI unit, the 2.4 GHz burst was captured receive-only at [FILL: sample rate] and demodulated offline; the operator field it recovered matches the NDSS 2023 result reproduced against the team's own aircraft [schiller2023droneid]. Treat the captured operator location as sensitive and handle it per the engagement's data rules.

## Remediation

Broadcast Remote ID discloses operator location by regulatory design, so remediation is about not disclosing more than the rule requires, reducing the standoff at which the leak is useful, and never trusting the beacon as authenticated input, rather than "encrypting" a broadcast that is meant to be public [faa2021remoteid][schiller2023droneid].

- **Developer (drone / beacon firmware):** broadcast only the elements the applicable rule requires and nothing extra, and follow the authentication work as it matures (the IETF DRIP effort to add signatures to the ASTM scheme) so that a future beacon can be verified rather than merely read [opendroneidcorec]. Do not add proprietary fields that widen the disclosure beyond the standard message pack. Where the operator position element is configurable to the takeoff point rather than the live control-station position, prefer the narrower option the rule allows.

- **Integrator (UTM / detection platform):** treat a received Remote ID beacon as unauthenticated input. Corroborate presence against an independent sensor before acting on it, flag duplicate or implausible UAS identifiers and physically impossible tracks, and never let a single unsigned broadcast drive a security decision, because the same cleartext frame you can read, an attacker can forge [schiller2023droneid]. Store captured operator locations as sensitive personal data.

- **Operator / pilot:** understand that flying a compliant drone broadcasts your identity and, depending on the rule and aircraft, your own location to anyone nearby with a phone; plan launch points accordingly and treat Remote ID as public. For DJI aircraft specifically, be aware the DroneID beacon has been shown to expose the operator position in the clear [schiller2023droneid]. Operate only within the authorisations for your jurisdiction.

- **Assessor (this control):** keep it receive-only and OSINT. Do not transmit a Remote ID frame and do not operate any UAS; inventory your own test aircraft, use the pcap-replay and shielded-room paths for clean capture, and handle any captured third-party operator location as regulated personal data [opendroneidcorec].
