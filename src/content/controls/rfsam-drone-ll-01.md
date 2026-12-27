---
id: RFSAM-DRONE-LL-01
title: Decode Remote ID message framing (passive)
protocol: DRONE
layer: LL
criticality: medium
applicability:
  - Remote ID
  - Broadcast RID
  - ASTM F3411
  - ASD-STAN prEN 4709-002
  - Open Drone ID
  - DJI DroneID
deferred: false
objective: >-
  Verify whether a drone's Broadcast Remote ID is present and passively
  decodable, confirming the ASTM F3411 / ASD-STAN prEN 4709-002 message framing
  over its Bluetooth (4 Legacy and 5 Long Range plus Extended Advertising) and
  Wi-Fi (Beacon and NaN) carriers, whether the beacon discloses the operator or
  takeoff location in clear, and, for a DJI aircraft, whether the proprietary DJI
  DroneID frame structure is present. Receive-only: no frame is ever transmitted.
intro: >-
  Broadcast Remote ID is a mandatory, cleartext beacon that announces a drone's
  identity, its live position, and the operator or takeoff location, carried on
  ordinary Bluetooth LE and Wi-Fi frames. This link-layer control decodes that
  framing passively and reads the fields, so the finding is usually a privacy
  exposure (the operator's location in clear) and the absence of any
  authentication, not broken cryptography. It is RECEIVE-ONLY. Receiving is
  generally lawful, but logging or divulging other people's operator locations
  may be regulated, so survey only your own or test aircraft.
prerequisites:
  hardware:
    - 'Bluetooth path: an nRF52840-based dongle (e.g. a Sonoff dongle) flashed with Sniffle to capture Bluetooth 4 Legacy and Bluetooth 5 Long Range plus Extended Advertising PDUs. Wi-Fi path: a monitor-mode capable adapter (e.g. ALFA AWUS036ACH) for Wi-Fi Beacon and Wi-Fi NaN frames. Optionally a standalone ESP32 dev board with a small display, or an Android phone, as a no-extra-hardware confirmer. For the DJI DroneID frame structure: a 2.4 GHz capable SDR (HackRF One, USRP B210 or bladeRF) for an authorised I/Q capture of your own aircraft. Receive-only throughout; no transmitter is connected.'
  software:
    - 'Sniffle (firmware plus host); the alphafox02 DroneID receiver (bluetooth_receiver.sh, wifi_receiver.py, zmq_decoder.py); Wireshark with the Open Drone ID dissector; opendroneid-core-c as the reference encoder / decoder; the Open Drone ID Android receiver app; the PeterJBurke/RID ESP32 firmware. For DJI DroneID: dji_droneid (Octave / MATLAB) and the RUB-SysSec DroneSecurity artifact as the frame-structure reference.'
  signal:
    freq: '2.4 GHz for Bluetooth LE advertising (channels 37, 38, 39) and Wi-Fi 2.4 GHz; Wi-Fi Beacon and NaN may also use 5 GHz. The DJI DroneID burst sits at 2.4 GHz.'
    bandwidth: 'Remote ID needs no special radio: standard BLE advertising PDUs and 802.11 management frames. The DJI DroneID burst is about 10 MHz wide (about 15 MHz with guard carriers) and is captured at about 30.72 MSPS.'
    modulation: 'Remote ID over Wi-Fi is ordinary 802.11 management frames and over BLE is standard advertising PDUs. DJI DroneID is a proprietary OFDM burst that repeats about every 600 ms.'
  skill: intermediate
attacks:
  - name: Operator-location disclosure (passive privacy leak)
    refs:
      - schiller2023droneid
      - odidCore
      - astmF3411
    impact: >-
      The operator or takeoff location and the live drone position are revealed
      in clear to any passive listener within radio range, because the beacon
      carries the System message (operator location) with no encryption. For DJI
      aircraft the proprietary DroneID beacon likewise exposes the pilot's GPS
      position.
    preconditions: >-
      The aircraft broadcasts Remote ID (the ASTM System message, or the DJI
      DroneID operator field) and the observer is within Bluetooth or Wi-Fi
      range. No key, pairing or handshake exists to prevent reception.
    summary: >-
      Broadcast Remote ID discloses the pilot's position to anyone listening, the
      core privacy finding of this control, observed passively.
  - name: Unauthenticated beacon framing (spoofable identity)
    refs:
      - schiller2023droneid
      - alphafoxDroneid
      - rfc9575
    impact: >-
      The message pack is unsigned and unencrypted, so a transmitter can forge,
      clone or replay any aircraft identity and position, and a receiver cannot
      distinguish a genuine beacon from a well-formed forgery.
    preconditions: >-
      The ability to transmit a well-formed advertisement or management frame.
      The base ASTM F3411 standard defines no signature; the DRIP authentication
      retrofit (RFC 9575) is optional and rarely deployed.
    summary: >-
      The framing carries no authentication, so decoded identity and position are
      unverified input; the active forgery is assessed in RFSAM-DRONE-AT-01.
references:
  - key: astmF3411
    title: 'ASTM F3411-22a: Standard Specification for Remote ID and Tracking'
    authors: ASTM International
    venue: ASTM International
    year: 2022
    url: 'https://www.astm.org/f3411-22a.html'
    type: standard
  - key: asdstan4709
    title: 'ASD-STAN prEN 4709-002: Direct Remote Identification'
    authors: ASD-STAN
    venue: ASD-STAN
    year: 2021
    url: 'https://standards.iteh.ai/catalog/standards/cen/e7d7fd95-18b9-48e1-b793-9123d3691281/pren-4709-002'
    type: standard
  - key: faaRemoteId
    title: Remote Identification of Drones
    authors: Federal Aviation Administration
    venue: FAA
    year: 2023
    url: 'https://www.faa.gov/uas/getting_started/remote_id/'
    type: standard
  - key: schiller2023droneid
    title: Drone Security and the Mysterious Case of DJI's DroneID
    authors: 'N. Schiller, M. Chlosta, M. Schloegel, N. Bars, T. Eisenhofer, T. Scharnowski, F. Domke, L. Schoenherr, T. Holz'
    venue: 'NDSS Symposium 2023'
    year: 2023
    url: 'https://www.ndss-symposium.org/ndss-paper/drone-security-and-the-mysterious-case-of-djis-droneid/'
    type: paper
  - key: rfc9575
    title: 'RFC 9575: DRIP Entity Tag (DET) Authentication Formats and Protocols for Broadcast Remote ID'
    authors: 'A. Wiethuechter, S. Card, R. Moskowitz'
    venue: IETF
    year: 2024
    url: 'https://www.rfc-editor.org/rfc/rfc9575.html'
    type: spec
  - key: odidCore
    title: Open Drone ID Core C Library
    authors: OpenDroneID project
    venue: GitHub
    year: 2026
    url: 'https://github.com/opendroneid/opendroneid-core-c'
    type: tool
  - key: wiresharkDissector
    title: Open Drone ID dissector for Wireshark
    authors: OpenDroneID project
    venue: GitHub
    year: 2026
    url: 'https://github.com/opendroneid/wireshark-dissector'
    type: tool
  - key: alphafoxDroneid
    title: 'DroneID: OpenDroneID sniffer / spoofer for Bluetooth and Wi-Fi'
    authors: alphafox02
    venue: GitHub
    year: 2026
    url: 'https://github.com/alphafox02/DroneID'
    type: tool
  - key: esp32Rid
    title: 'RID: Remote ID receiver on ESP32'
    authors: P. J. Burke
    venue: GitHub
    year: 2024
    url: 'https://github.com/PeterJBurke/RID'
    type: tool
  - key: receiverAndroid
    title: Open Drone ID receiver (Android)
    authors: OpenDroneID project
    venue: GitHub
    year: 2026
    url: 'https://github.com/opendroneid/receiver-android'
    type: tool
  - key: djiDroneidRepo
    title: DJI DroneID RF Analysis (dji_droneid)
    authors: proto17
    venue: GitHub
    year: 2024
    url: 'https://github.com/proto17/dji_droneid'
    type: tool
  - key: droneSecurityRub
    title: DroneSecurity (NDSS 2023 research artifact)
    authors: RUB-SysSec
    venue: GitHub
    year: 2023
    url: 'https://github.com/RUB-SysSec/DroneSecurity'
    type: tool
  - key: sniffleRepo
    title: 'Sniffle: a sniffer for Bluetooth 5 and 4.x LE'
    authors: 'NCC Group (S. Wang)'
    venue: GitHub
    year: 2025
    url: 'https://github.com/nccgroup/Sniffle'
    type: tool
tools:
  - sniffle
  - droneid-sniffer
  - esp32-rid-receiver
  - opendroneid-core-c
  - opendroneid-receiver-android
  - wireshark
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

Broadcast Remote ID is a mandatory beacon that lets anyone nearby identify a drone. Two standards share one message pack: the US ASTM F3411 (the FAA Remote ID message set) and the European ASD-STAN prEN 4709-002 Direct Remote ID, which carry the same messages over Bluetooth 4 Legacy Advertising, Bluetooth 5 Long Range plus Extended Advertising, Wi-Fi Beacon, and Wi-Fi NaN (Neighbor Awareness Networking) frames [odidCore][astmF3411][asdstan4709][faaRemoteId]. The message set includes Basic ID (the UA serial number or a CAA-provisioned registration ID), Location/Vector (the live position, altitude, speed and track), System (the operator or takeoff location, plus an operational area), Operator ID, Self ID, and an optional Authentication message, grouped for transport into a Message Pack [odidCore]. Because the carriers are ordinary advertising PDUs and 802.11 management frames, no special radio is needed to hear them: the framing work is reassembly and field decode, not demodulation [odidCore].

> [!FLAG] message-set and Message Pack structure: taken from the opendroneid-core-c project description and its field modules (Basic ID, Location, System, Operator ID, Self ID, Authentication); the authoritative ASTM F3411 text is paywalled and was not read directly in this environment.

The defining property is the absence of confidentiality and authentication. The beacon is a cleartext broadcast with no signature, so it both exposes the operator location to any passive listener and can be forged or replayed [schiller2023droneid]. The IETF DRIP work defines an optional authentication retrofit (signed DRIP Entity Tags, so an observer can verify that a message came from the registered owner) precisely because the base standard has no such mechanism; it is not required by the current rules and is rarely present in the field [rfc9575]. The forgery consequence is exercised actively, under authorisation and RF containment, in the companion Attack-layer control (RFSAM-DRONE-AT-01); this control stays on the passive side and reads what the framing reveals.

DJI DroneID is DJI's own proprietary beacon, which predates and overlaps ASTM. Unlike standards Remote ID it is not an ordinary Wi-Fi or BLE frame but a 2.4 GHz OFDM burst, about 10 MHz wide (about 15 MHz with guard carriers), repeating about every 600 ms, so a standard receiver does not frame it and it must be demodulated from an SDR capture. Researchers at Ruhr-University Bochum (NDSS 2023) showed the DJI DroneID beacon is unencrypted and that its frame exposes the pilot's GPS position [schiller2023droneid][djiDroneidRepo][droneSecurityRub]. Newer DJI models may also emit standards Remote ID over Wi-Fi and BLE, which this control decodes the same way as any other ASTM beacon.

> [!FLAG] DJI DroneID burst parameters (about 10 MHz, about 15 MHz with guards, about 600 ms period, about 30.72 MSPS capture rate): drawn from the dji_droneid project documentation and RFSAM's own DRONE Wayfinder facts, not independently measured here.

Two tools anchor the decode. Wireshark's Open Drone ID dissector decodes the F3411 message pack from both Wi-Fi and Bluetooth captures and is the quickest way to confirm the framing field by field [wiresharkDissector]. opendroneid-core-c is the reference implementation of the message pack encode and decode and is the authority for reading the fields correctly; the ESP32, Android and host-side receivers build on it [odidCore].

## Procedure

> Receive-only, passive throughout. Receiving Remote ID is generally lawful, but logging or divulging other people's operator locations may be regulated depending on jurisdiction, so survey only your own or test aircraft and keep captures to your own assessment. The single RF step that touches an SDR (step 7, DJI DroneID) is an authorised capture of your own aircraft and still transmits nothing.

1. Confirm a beacon is present with no extra hardware. Install the Open Drone ID Android receiver app; it reads Broadcast Remote ID over the phone's own Bluetooth and Wi-Fi and maps the drone and operator position.
   Expected: any nearby Remote ID aircraft appears with its identity and live position, and the operator or takeoff location shows in clear. This confirms a beacon exists and which position fields are exposed before you commit capture hardware [receiverAndroid].

2. Capture the Bluetooth advertisements. Flash an nRF52840-based dongle with Sniffle, then start the DroneID Bluetooth receiver, which reads the Sniffle dongle over serial and republishes advertisements on a local ZMQ bus:
   ```bash
   ./bluetooth_receiver.sh -b 2000000 -s /dev/ttyUSB0 --zmqsetting 127.0.0.1:4222 -v
   ```
   Expected: the receiver prints the received Bluetooth advertisements (Legacy and Long Range) and publishes them on ZMQ port 4222 for the decoder [alphafoxDroneid][sniffleRepo].

3. Capture the Wi-Fi frames. Bring up a monitor-mode adapter and start the Wi-Fi receiver:
   ```bash
   ./wifi_receiver.py --interface wlan0 -z --zmqsetting 127.0.0.1:4223
   ```
   To dry-run the whole chain with no radio, replay one of the project's bundled sample captures instead:
   ```bash
   ./wifi_receiver.py --pcap examples/odid_wifi_sample.pcap -z --zmqsetting 127.0.0.1:4223
   ```
   Expected: Wi-Fi Beacon and NaN Remote ID frames are published on ZMQ port 4223 [alphafoxDroneid].

4. Decode the message pack and read the fields. Run the decoder, tying the Bluetooth and Wi-Fi feeds together:
   ```bash
   ./zmq_decoder.py -z --zmqsetting 127.0.0.1:4224 --zmqclients 127.0.0.1:4222,127.0.0.1:4223 -v
   ```
   Expected: decoded ASTM F3411 messages printed in clear, Basic ID (the UA serial or CAA registration ID), Location/Vector (live latitude, longitude, altitude, speed), System (the operator or takeoff location), and Operator ID. The operator location appearing in clear in the System message is the privacy finding [alphafoxDroneid][odidCore].

5. Cross-check the framing in Wireshark. Capture the Wi-Fi or Bluetooth traffic to a pcap and open it with the Open Drone ID dissector; apply the display filter:
   ```text
   opendroneid
   ```
   Expected: each Remote ID message is dissected into its typed fields, an independent confirmation of the framing and of the cleartext operator location seen in step 4 [wiresharkDissector].

6. Optional standalone field confirmation. An ESP32 running the PeterJBurke/RID firmware listens on both Bluetooth and Wi-Fi and displays the drone and operator latitude and longitude on a small LCD with no host PC, a quick way to confirm a beacon in the field.
   Expected: the drone and operator positions on the display, matching what the host-side decoder reported [esp32Rid].

7. DJI DroneID frame structure (authorised, own aircraft only). For a DJI aircraft whose beacon is the proprietary DroneID rather than standards Remote ID, capture the 2.4 GHz burst as raw I/Q (RFSAM-RES-01) and demodulate it offline with dji_droneid (Octave / MATLAB), recovering the frame fields including, historically, the operator location; the RUB-SysSec DroneSecurity release is the reference for the frame structure. The capture is the only RF step and it is receive-only:
   ```bash
   hackrf_transfer -r dji_capture.iq8s -f 2414500000 -s 30720000 -l 40 -g 40
   ```
   Expected: an I/Q file containing the roughly 600 ms-periodic, roughly 10 MHz-wide burst, which dji_droneid then demodulates into the DJI DroneID frame. Capture of your own aircraft only; decoding or divulging a third party's beacon may be unlawful [djiDroneidRepo][droneSecurityRub][schiller2023droneid].
   > [!FLAG] the exact centre frequency and sample rate above are an example consistent with the dji_droneid project's roughly 2.4 GHz, roughly 30.72 MSPS guidance; set them from your aircraft's actual channel and confirm against the project documentation.

8. Record the finding: which transports carried Remote ID (Bluetooth 4 Legacy, Bluetooth 5 Long Range, Wi-Fi Beacon, Wi-Fi NaN, or the DJI DroneID burst), which messages were present, and in particular whether the operator or takeoff location was decodable in clear and at roughly what range. The pair (Remote ID framing decodes passively) and (operator location is exposed) is the result.

## Field case

An illustrative passive survey of the operator's own or test aircraft; the values below are placeholders for an authorised run and must not be presented as measured results. Setup: [FILL: Bluetooth dongle model flashed with Sniffle on which serial port] and [FILL: Wi-Fi monitor-mode adapter], both receive-only, surveying [FILL: own or test drone make and model] at [FILL: approximate distance]. Nothing transmitted.

Presence check: the Open Drone ID Android app showed [FILL: number] Remote ID aircraft, one of them the test drone, with [FILL: yes/no] an operator-location pin on the map.

Decode: with `./bluetooth_receiver.sh -b 2000000 -s /dev/ttyUSB0 --zmqsetting 127.0.0.1:4222 -v`, `./wifi_receiver.py --interface wlan0 -z --zmqsetting 127.0.0.1:4223` and `./zmq_decoder.py -z --zmqsetting 127.0.0.1:4224 --zmqclients 127.0.0.1:4222,127.0.0.1:4223 -v` running, the decoder printed Basic ID [FILL: serial or registration ID], a Location message at [FILL: drone lat/lon/alt], and a System message at [FILL: operator lat/lon]. The transports observed were [FILL: e.g. BT5 Long Range and Wi-Fi NaN]. To demonstrate the decode path reproducibly without a radio, the bundled `examples/odid_wifi_sample.pcap` was replayed through `wifi_receiver.py`; that sample is the project's own test data, used here as a reproducible invocation, not a captured observation.

Framing cross-check: the same traffic opened in Wireshark with the `opendroneid` filter dissected into [FILL: which message types], confirming the operator-location field is carried in the clear. For the DJI aircraft, the proprietary DroneID burst was [FILL: present/absent] and, where captured under authorisation, dji_droneid recovered [FILL: which frame fields]. Every bracketed field is left for the operator's real run; the operator-location exposure, if observed, is the whole finding made tangible: the pilot's position read off the air with a receiver that transmitted nothing.

## Remediation

Broadcast Remote ID is a cleartext beacon by design, so remediation is about not over-trusting it and not exposing more than the rule requires, rather than encrypting the link [schiller2023droneid].

- **Developer (Remote ID transmitter or drone firmware):** you cannot add confidentiality to a standardised broadcast beacon without leaving the standard, but where the applicable rule and ecosystem allow it, support the DRIP authentication retrofit (signed DRIP Entity Tags, RFC 9575) so receivers can at least verify a beacon's origin instead of trusting any well-formed frame [rfc9575]. Broadcast no more identity or precision than the rule mandates, and prefer a Session ID over the raw serial where the rule permits it [astmF3411].

- **Integrator (counter-UAS, drone-detection or airspace app consuming Remote ID):** treat every decoded beacon as unauthenticated, unverified input. Corroborate a contact against an independent sensor before acting on it, because a spoofer can create, clone or suppress beacons, and never let a single cleartext broadcast drive a safety- or security-relevant decision; the active forgery case is assessed in RFSAM-DRONE-AT-01 [schiller2023droneid].

- **Operator / pilot:** understand that Broadcast Remote ID reveals your position to anyone within radio range, and that this operator-location exposure is inherent to the standard, not a misconfiguration [faaRemoteId]. Where the applicable rule allows a fixed takeoff location in place of live operator tracking, use it, and choose launch and control positions with the knowledge that the beacon discloses them [astmF3411].

- **Tester:** keep this control receive-only. Receiving is generally lawful, but logging or sharing other people's operator locations may be regulated, so survey only your own or test aircraft. Any DJI DroneID demodulation is an authorised capture of your own aircraft; do not capture, decode or divulge a third party's beacon.
