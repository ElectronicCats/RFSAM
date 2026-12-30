---
id: RFSAM-DRONE-SP-01
title: Detect and characterise drone RF presence (passive)
protocol: DRONE
layer: SP
criticality: low
applicability:
  - DRONE
  - Remote ID
  - ASTM F3411
  - ASD-STAN prEN 4709-002
  - DJI DroneID
deferred: false
objective: >-
  Determine, receive-only, whether a drone is present on the air and characterise
  what it radiates: the 2.4 and 5.8 GHz control and video-downlink links, and
  whether the aircraft broadcasts Remote ID (ASTM F3411, EU prEN 4709, or the
  proprietary DJI DroneID) over Bluetooth LE or Wi-Fi, identifying the transport
  and confirming the beacon carries identity and the operator / takeoff location
  in clear, with nothing transmitted.
intro: >-
  "Drone RF" is two problems on one airframe: a proprietary control and video
  link, and a broadcast Remote ID beacon that rides on ordinary Wi-Fi and BLE.
  This Signal-presence control surveys both passively, a wideband SDR waterfall
  for the control and video bursts, and the Remote ID receivers for the beacon,
  and reads out what is present before any capture or analysis. It is entirely
  receive-only: nothing here transmits, and you never radiate near a real or
  flying aircraft.
prerequisites:
  hardware:
    - 'A 2.4 and 5.8 GHz capable SDR for the control / video survey: HackRF One (used receive-only here), USRP B210 or bladeRF 2.0 (all below the 6 GHz ceiling these bands sit under), with a matching 2.4 / 5.8 GHz antenna.'
    - 'For Remote ID presence: an nRF52840 dongle flashed with Sniffle (BLE Legacy and Long Range advertisements) and a monitor-mode Wi-Fi adapter (ALFA AWUS036ACH) for Wi-Fi Beacon / NaN; or a standalone ESP32 dev board running the RID receiver firmware; or simply an Android phone running the Open Drone ID receiver app.'
  software:
    - 'SDR++ or gqrx for the wideband waterfall survey (receive-only recording).'
    - 'The DroneID receiver (alphafox02) receive path and opendroneid-core-c for the RID message pack, Wireshark with the Open Drone ID dissector for Remote ID over Wi-Fi, and the ESP32 RID firmware or the Open Drone ID Android app for a no-PC confirmation.'
  signal:
    freq: '2.400 to 2.4835 GHz and 5.725 to 5.875 GHz ISM (control, video and Remote ID carriers); Remote ID over Wi-Fi can also appear on 5 GHz Wi-Fi channels.'
    bandwidth: 'Control / video links occupy tens of MHz (DJI OcuSync / O3 OFDM, analog FPV FM video); the DJI DroneID burst is about 10 MHz wide (roughly 15 MHz with guard carriers) and repeats about every 600 ms; Remote ID over Wi-Fi and BLE rides standard channels.'
    modulation: 'Proprietary OFDM (DJI OcuSync / O3), LoRa / FHSS (ExpressLRS), and FM (analog FPV) on the control / video side; Remote ID is carried as ordinary 802.11 management frames (Wi-Fi Beacon / NaN) and standard BLE advertising PDUs.'
  skill: intermediate
attacks:
  - name: Broadcast Remote ID operator-location disclosure (passive)
    refs:
      - schiller2023droneid
      - opendroneidcorec
    impact: >-
      Anyone within radio range reads the drone's live GPS position and, when the
      System message is present, the operator / takeoff location straight off the
      air, with no transmission, key or pairing; the beacon exposes the pilot's
      physical location by design.
    preconditions: >-
      An aircraft broadcasting Remote ID over BLE or Wi-Fi within receive range.
      The ASTM F3411 and ASD-STAN prEN 4709 message pack is sent in clear with no
      mandatory signature, so a passive listener reads every field.
    summary: >-
      The core privacy finding this control surfaces: Broadcast Remote ID is an
      unauthenticated cleartext beacon, so detecting it is the same act as reading
      the operator's location.
  - name: DJI DroneID presence and operator-location leak
    refs:
      - schiller2023droneid
      - dronesecurityrub
      - proto17djidroneid
    impact: >-
      A DJI aircraft's proprietary DroneID beacon, once confirmed present as the
      roughly 10 MHz burst every about 600 ms, carries the drone and the operator
      position; demodulating it (a downstream PHY / Attack step) recovers the
      pilot's coordinates, the Ruhr-University Bochum result.
    preconditions: >-
      A DJI aircraft radiating DroneID in range and a 2.4 GHz SDR to confirm the
      periodic burst. Presence and characterisation are passive; this control
      stops at confirming the burst, not demodulating it.
    summary: >-
      DJI's proprietary beacon is a cleartext location broadcast; presence
      detection confirms the burst that the operator-location extraction then
      reads.
references:
  - key: schiller2023droneid
    title: "Drone Security and the Mysterious Case of DJI's DroneID"
    authors: 'N. Schiller, M. Chlosta, M. Schloegel, N. Bars, T. Eisenhofer, T. Scharnowski, F. Domke, L. Schoenherr, T. Holz'
    venue: 'NDSS Symposium 2023'
    year: 2023
    url: 'https://www.ndss-symposium.org/ndss-paper/drone-security-and-the-mysterious-case-of-djis-droneid/'
    type: paper
  - key: opendroneidcorec
    title: 'Open Drone ID Core C Library (ASTM F3411 / ASD-STAN prEN 4709-002 message pack)'
    authors: OpenDroneID project
    venue: GitHub
    year: 2024
    url: 'https://github.com/opendroneid/opendroneid-core-c'
    type: tool
  - key: proto17djidroneid
    title: 'dji_droneid: DJI DroneID RF analysis and demodulation'
    authors: proto17
    venue: GitHub
    year: 2024
    url: 'https://github.com/proto17/dji_droneid'
    type: tool
  - key: dronesecurityrub
    title: 'DroneSecurity: research artifact for the DJI DroneID analysis (NDSS 2023)'
    authors: RUB-SysSec (Ruhr-University Bochum)
    venue: GitHub
    year: 2023
    url: 'https://github.com/RUB-SysSec/DroneSecurity'
    type: tool
  - key: alphafox02droneid
    title: 'DroneID: OpenDroneID sniffer and spoofer for Bluetooth and Wi-Fi'
    authors: alphafox02
    venue: GitHub
    year: 2024
    url: 'https://github.com/alphafox02/DroneID'
    type: tool
  - key: astmf3411
    title: 'ASTM F3411-22a: Standard Specification for Remote ID and Tracking'
    venue: ASTM International
    year: 2022
    url: 'https://www.astm.org/f3411-22a.html'
    type: standard
tools:
  - sdr-plus-plus
  - gqrx
  - hackrf-one
  - sniffle
  - esp32-rid-receiver
  - opendroneid-receiver-android
  - droneid-sniffer
  - opendroneid-core-c
  - wireshark
bsam: []
resources:
  - RFSAM-RES-01
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

Two independent radios share a drone's airframe, and this control detects both without transmitting. The first is the command-and-control plus video downlink: how the aircraft is flown and seen through. DJI OcuSync / O3 is an OFDM burst waveform on 2.4 and 5.8 GHz, ExpressLRS is a LoRa / FHSS command link on 2.4 GHz (and 868 / 915 MHz), and legacy analog FPV is FM video on 5.8 GHz. All of these sit below the 6 GHz ceiling of a HackRF, USRP B210 or bladeRF, so a wideband SDR waterfall shows their energy even though it cannot demodulate the proprietary waveforms. Presence here means seeing the periodic OcuSync bursts, the continuous analog video carrier, or the DJI DroneID packet, not decoding them.

The second radio is Remote ID, a mandatory broadcast beacon that announces the aircraft's identity, its live GPS position, and the operator / takeoff location so that anyone nearby can identify it. Remote ID does not need an SDR: it rides on ordinary Wi-Fi management frames (Wi-Fi Beacon and Wi-Fi NaN) and standard BLE advertising PDUs, so it is "seen" with a Wi-Fi monitor adapter, a BLE sniffer, or an ESP32, framed for you by the transport rather than pulled off a spectrum display. The message pack is defined by ASTM F3411 (the US FAA Remote ID message set) and the European ASD-STAN prEN 4709-002 Direct Remote ID, which share a set of messages (Basic ID, Location, System, Operator ID and others) carried over Bluetooth Legacy and Long Range advertisements and over Wi-Fi [opendroneidcorec][astmf3411]. The System message is the one that carries the operator / takeoff location [opendroneidcorec].

The security property that matters at this layer is an absence: Broadcast Remote ID is unauthenticated and unencrypted by design. The beacon is a cleartext broadcast with no mandatory signature, so detecting it is the same act as reading the identity and, where the System message is present, the operator's live location; the privacy exposure is inherent to the standard, not a misconfiguration [schiller2023droneid][opendroneidcorec]. DJI's own proprietary DroneID beacon predates and overlaps ASTM and is likewise a cleartext broadcast whose weakness is that it leaks the operator's coordinates; the Ruhr-University Bochum group characterised the DJI DroneID burst (roughly 10 MHz wide, repeating about every 600 ms at 2.4 GHz) and showed it carries the pilot's position [schiller2023droneid][dronesecurityrub][proto17djidroneid]. Confirming that burst is present is the Signal-presence step; demodulating it to extract the coordinates is a downstream PHY / Attack task (dji_droneid against an authorised capture of your own aircraft).

These findings are representative, not exhaustive: the control-link band and waveform depend on the platform (read the aircraft's make, model and FCC ID at the Information-gathering step, and the Wayfinder kit map at /RFSAM/wayfinder/drone), and you should check current advisories for the specific model.

> [!FLAG] ASTM F3411-22a text: the astm.org page resolves but the specification is paywalled and its body was not read in this environment; the message-pack structure (Basic ID / Location / System / Operator ID, carried over BLE and Wi-Fi, System = operator location) is taken from the opendroneid-core-c reference implementation, which states it follows the 2021 updates to ASTM F3411 and ASD-STAN prEN 4709-002 published in May 2022.

> [!FLAG] control-link waveform and band details (OcuSync OFDM, ExpressLRS LoRa / FHSS, analog FPV FM, and the DroneID 10 MHz / 600 ms burst figures): consistent with the DRONE Wayfinder facts and the RUB / dji_droneid work, but the exact occupied bandwidths vary by model and firmware and were not re-measured here.

## Procedure

> Receive-only throughout. Nothing in this control transmits. Survey your own or test aircraft; receiving is generally permitted, but decoding or divulging someone else's control traffic or logging others' operator locations may be regulated depending on jurisdiction. Never radiate near a real or flying aircraft.

1. Establish what platform you expect from the Information-gathering step (make, model, FCC ID): a DJI aircraft (OcuSync control plus the DJI DroneID beacon), an ExpressLRS-based build, or an analog FPV quad. This tells you which band to point the SDR at; a sniffer cannot blind-scan a proprietary control link.

2. Survey the control / video band with a wideband SDR waterfall (receive-only). Point a 2.4 or 5.8 GHz capable SDR at the band and watch for the periodic OcuSync bursts, the roughly 10 MHz DJI DroneID packet every about 600 ms, and any continuous analog 5.8 GHz video carrier:
   ```bash
   # SDR++ (GUI): set source to HackRF, centre 2.437 GHz, sample rate 20 MSPS,
   # enable the waterfall, and watch for the ~600 ms-periodic ~10 MHz DroneID burst.
   # gqrx equivalent from the command line, tuned to the 2.4 GHz control band:
   gqrx
   ```
   Expected: on the waterfall, DJI DroneID shows as a regularly repeating wideband packet at 2.4 GHz; OcuSync shows as bursty OFDM energy on 2.4 and/or 5.8 GHz; analog FPV shows as a steady FM video carrier on 5.8 GHz. This confirms a control / video link is present and roughly where, which is enough for the Signal-presence finding. Optionally record I/Q for the PHY step (RFSAM-RES-01).

3. Confirm Remote ID presence over Bluetooth LE. A Sniffle-flashed nRF52840 dongle captures the Legacy and Long Range advertisements that carry the RID message pack; feed them to the DroneID receiver's Bluetooth path [alphafox02droneid]:
   ```bash
   # Sniffle scanner feeding the alphafox02 DroneID Bluetooth receiver over serial:
   python3 bluetooth_receiver.py --serial /dev/ttyACM0
   ```
   Expected: the receiver prints decoded ASTM F3411 fields (Basic ID / UAS ID, Location, and, when the System message is present, the operator / takeoff position) for each drone advertising over BLE. Seeing any decoded frame confirms the BLE transport is in use.

4. Confirm Remote ID presence over Wi-Fi. Put a monitor-mode adapter on the channel and either feed the DroneID receiver's Wi-Fi path or read the frames directly in Wireshark, whose Open Drone ID dissector decodes F3411 over Wi-Fi Beacon and NaN:
   ```bash
   sudo airmon-ng start wlan1
   # Option A: feed the DroneID Wi-Fi receiver
   python3 wifi_receiver.py --interface wlan1mon
   # Option B: read directly in Wireshark and filter on the dissector
   #   display filter: opendroneid
   ```
   Expected: beacon or NaN frames carrying the Open Drone ID information element, decoded to the same RID fields. The presence and the transport (Beacon vs NaN) are the finding.

5. Cross-check with a standalone receiver for a fast, no-PC confirmation. An ESP32 running the RID firmware, or the Open Drone ID Android app on a phone, listens on both BLE and Wi-Fi and shows the drone and operator latitude / longitude directly. Use this to corroborate what steps 3 and 4 decoded and to sanity-check the operator-location field in the field, with nothing transmitted.

6. Record the presence finding: which radios are present (control / video band and waveform type; Remote ID yes / no and over which transport), which standard the beacon follows (ASTM F3411, EU prEN 4709, or DJI DroneID), and whether the beacon carries the operator / takeoff location in clear. The operator-location field being readable passively is the core privacy result; its full extraction from DJI DroneID is the downstream Attack-layer step.

## Field case

An illustrative passive survey; the bracketed fields are for the operator's own authorised run against their own or a test aircraft and must not be presented as captured results.

Platform (from Information gathering): [FILL: make / model and FCC ID, e.g. a DJI aircraft on OcuSync with DJI DroneID]. Antenna and SDR: [FILL: SDR and antenna, e.g. HackRF One receive-only with a 2.4 / 5.8 GHz antenna], no transmit path connected.

Control / video survey: SDR++ tuned to [FILL: centre frequency, e.g. 2.437 GHz] at [FILL: sample rate, e.g. 20 MSPS] showed [FILL: what was seen, e.g. a roughly 10 MHz packet repeating about every 600 ms (DJI DroneID), and bursty OcuSync OFDM energy]. This confirmed a control / video link present on [FILL: band].

Remote ID: the Sniffle BLE path decoded [FILL: yes / no, and the UAS ID string if present] and the Wi-Fi monitor path in Wireshark (display filter `opendroneid`) showed [FILL: yes / no, Beacon or NaN]. The standard in use was [FILL: ASTM F3411 / EU prEN 4709 / DJI DroneID]. The System message [FILL: was / was not] present, so the operator / takeoff location [FILL: was / was not] readable in clear at [FILL: coordinates or "withheld"]. The ESP32 / Android receiver corroborated the drone and operator position shown.

Finding: [FILL: a drone was detected passively on <band/transport>, broadcasting Remote ID over <transport> under <standard>, with the operator location <readable / not present> in clear]. Nothing was transmitted at any point.

## Remediation

Broadcast Remote ID is unauthenticated and unencrypted by design, so the "presence equals disclosure" property cannot be closed at the RF layer; remediation is about understanding the exposure and not over-trusting the beacon [schiller2023droneid][opendroneidcorec].

- **Developer (drone / firmware):** send only the Remote ID fields the applicable rule requires, and no more; the System (operator-location) message is optional in some regions, so do not broadcast a more precise operator or takeoff position than mandated. Where a region offers it, prefer broadcasting the control-station location over a precise home / pilot point. Do not treat the cleartext beacon as any kind of authenticated channel.

- **Integrator (counter-UAS / detection systems):** treat every received Remote ID beacon as unverified input. Because the beacon is unauthenticated and trivially forgeable, a detection or alerting system that trusts Remote ID alone can be fed phantom contacts or blinded with noise; corroborate with an independent sensor (an SDR detection of the actual control / video link, or a second receiver) before acting, and never let a single beacon drive a security decision.

- **Operator / pilot:** understand that flying a Remote ID-equipped aircraft broadcasts your live position and, depending on region and aircraft, your takeoff / control-station location in clear to anyone with a phone or a cheap receiver within radio range. Choose a launch point accordingly, and know that this exposure is inherent to the standard, not a setting you can turn off while remaining compliant.

- **Assessor (this control):** keep the survey strictly receive-only. Do not transmit on these bands, and never radiate anything near a real or flying aircraft. Confining the work to passive reception of your own or a test aircraft is both the safe and the lawful way to characterise drone RF presence; the transmit-side forgery and the DJI DroneID operator-location extraction are separate, authorised and RF-contained Attack-layer exercises.
