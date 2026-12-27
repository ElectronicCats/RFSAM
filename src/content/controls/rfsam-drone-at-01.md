---
id: RFSAM-DRONE-AT-01
title: Spoof Remote ID and extract the operator location (contained lab)
protocol: DRONE
layer: AT
criticality: high
applicability:
  - Remote ID
  - Broadcast Remote ID
  - ASTM F3411
  - DJI DroneID
deferred: false
objective: >-
  Assess resilience to active Remote ID attacks in an authorised, fully
  RF-contained lab: whether a receiver or counter-UAS consumer accepts a forged
  or cloned ASTM F3411 Remote ID beacon as a genuine aircraft (phantom contact,
  identity clone, or detector flood), and whether a DJI DroneID burst captured
  from your own aircraft can be demodulated to recover the operator (pilot)
  location, with every transmit step kept conducted or shielded, never radiated,
  never near real airspace or aircraft, and with no UAS flown.
intro: >-
  Broadcast Remote ID carries no signature and no encryption by design, so to
  every receiver in range anything that emits a well-formed beacon is a real
  aircraft, and the beacon itself announces the operator location in clear. This
  Attack-layer control exercises both consequences actively: it forges an ASTM
  F3411 beacon and injects it into a receiver under test, and it demodulates a
  DJI DroneID burst to recover the operator location. It is LEGALLY SENSITIVE.
  Forging Remote ID over the air, or radiating any energy near a flying drone, is
  dangerous and illegal, so every transmit step stays inside an RF-contained
  (conducted or shielded) path on your own equipment with explicit authorisation,
  is NEVER radiated near real airspace or aircraft, and NO UAS is operated.
prerequisites:
  hardware:
    - 'A transmit source for forged ASTM F3411 beacons: an ESP32 dev board running the uav_electronic_ids firmware, and/or an injection-capable Wi-Fi adapter (ALFA AWUS036ACH) plus a BLE transmitter for the DroneID project transmit path. A receiver to observe the result: a standalone ESP32 RID receiver, a monitor-mode Wi-Fi adapter plus a BLE dongle, or a phone running the OpenDroneID Android app. For the DJI DroneID path, a 2.4 GHz SDR (USRP B205/B210, HackRF One or bladeRF) to capture the burst. A shielded (Faraday) enclosure or a fully conducted (cabled, attenuated) path so nothing radiates.'
  software:
    - 'The DroneID project (alphafox02) transmit path and uav_electronic_ids (ESP32 Remote ID transmitter) for forged beacons; opendroneid-core-c and the OpenDroneID Android receiver app to observe; Wireshark with the Open Drone ID dissector to read captured frames; dji_droneid (Octave / MATLAB) to demodulate a captured DJI DroneID burst; SDR++ or a comparable SDR waterfall to find the burst before capture.'
  signal:
    freq: '2.4 GHz for BLE advertisements and Wi-Fi Beacon / NaN Remote ID and for the DJI DroneID burst; ASTM F3411 Remote ID also appears on 5 GHz Wi-Fi.'
    bandwidth: 'Standard BLE advertising and 802.11 management frames for ASTM F3411 Remote ID; the DJI DroneID burst is about 10 MHz wide (roughly 15 MHz with guard carriers).'
    modulation: 'BLE GFSK advertising PDUs and 802.11 OFDM management frames for ASTM F3411 Remote ID; the DJI DroneID burst is an OFDM packet repeating about every 600 ms.'
  skill: advanced
attacks:
  - name: Remote ID forgery and spoofing (phantom aircraft, ID clone, detector flood)
    refs:
      - rfc9153
      - astmf3411
      - droneid-project
    impact: >-
      A non-existent drone appears on any Remote ID receiver or counter-UAS
      display with an attacker-chosen ID, position and operator location; a real
      aircraft's ID can be cloned, and a detector can be saturated with phantom
      contacts, because the beacon carries no signature and any transmitter can
      emit a well-formed one.
    preconditions: >-
      A transmitter able to emit a well-formed ASTM F3411 beacon over BLE or
      Wi-Fi inside the contained path. No key, pairing or handshake exists to
      stop it: under F3411 any aircraft can assert any ID.
    summary: >-
      Transmit a forged Remote ID beacon and a phantom drone appears, the
      defining consequence of an unauthenticated broadcast, reproduced in a
      contained lab.
  - name: Operator-location extraction from DJI DroneID
    refs:
      - schiller2023droneid
      - dronesecurity-rub
      - dji-droneid
    impact: >-
      Demodulating the DJI DroneID beacon recovers the frame fields including the
      operator (pilot) position, which the beacon broadcasts in clear,
      deanonymising and locating the operator from radio range alone.
    preconditions: >-
      A 2.4 GHz SDR capture of the roughly 600 ms-periodic burst from your own
      DJI aircraft. The beacon is cleartext, so no key recovery is needed; the
      work is demodulation, not decryption.
    summary: >-
      Capture and demodulate the DJI DroneID burst to recover the
      operator-location fields, reproducing the Ruhr-University Bochum result on
      your own aircraft.
references:
  - key: rfc9153
    title: 'Drone Remote Identification Protocol (DRIP) Requirements and Terminology'
    authors: 'S. Card, A. Wiethuechter, R. Moskowitz, A. Gurtov'
    venue: 'IETF RFC 9153'
    year: 2022
    url: 'https://www.rfc-editor.org/rfc/rfc9153.html'
    type: spec
  - key: rfc9434
    title: 'Drone Remote Identification Protocol (DRIP) Architecture'
    authors: 'S. Card, A. Wiethuechter, R. Moskowitz, S. Zhao, A. Gurtov'
    venue: 'IETF RFC 9434'
    year: 2023
    url: 'https://www.rfc-editor.org/rfc/rfc9434.html'
    type: spec
  - key: astmf3411
    title: 'ASTM F3411-22a: Standard Specification for Remote ID and Tracking'
    venue: ASTM International
    year: 2022
    url: 'https://store.astm.org/f3411-22a.html'
    type: standard
  - key: schiller2023droneid
    title: "Drone Security and the Mysterious Case of DJI's DroneID"
    authors: 'N. Schiller, M. Chlosta, M. Schloegel, N. Bars, T. Eisenhofer, T. Scharnowski, F. Domke, L. Schoenherr, T. Holz'
    venue: NDSS 2023
    year: 2023
    url: 'https://www.ndss-symposium.org/ndss-paper/drone-security-and-the-mysterious-case-of-djis-droneid/'
    type: paper
  - key: dronesecurity-rub
    title: 'DroneSecurity: research artifact for the DJI DroneID analysis (NDSS 2023)'
    authors: RUB-SysSec (Chair for System Security, Ruhr-University Bochum)
    venue: GitHub
    year: 2023
    url: 'https://github.com/RUB-SysSec/DroneSecurity'
    type: tool
  - key: dji-droneid
    title: 'dji_droneid: DJI DroneID RF analysis and demodulator'
    authors: proto17
    venue: GitHub
    year: 2024
    url: 'https://github.com/proto17/dji_droneid'
    type: tool
  - key: droneid-project
    title: 'DroneID: OpenDroneID sniffer and spoofer for Bluetooth and Wi-Fi'
    authors: alphafox02
    venue: GitHub
    year: 2026
    url: 'https://github.com/alphafox02/DroneID'
    type: tool
  - key: uav-electronic-ids
    title: 'uav_electronic_ids: Arduino / ESP32 Remote ID transmitter'
    authors: sxjack
    venue: GitHub
    year: 2024
    url: 'https://github.com/sxjack/uav_electronic_ids'
    type: tool
  - key: opendroneid-core-c
    title: Open Drone ID Core C Library (reference ASTM F3411 encoder / decoder)
    authors: OpenDroneID project
    venue: GitHub
    year: 2026
    url: 'https://github.com/opendroneid/opendroneid-core-c'
    type: tool
tools:
  - uav-electronic-ids
  - droneid-sniffer
  - esp32-rid-receiver
  - opendroneid-core-c
  - opendroneid-receiver-android
  - dji-droneid
  - dronesecurity-rub
  - sdr-plus-plus
  - wireshark
bsam: []
resources:
  - RFSAM-RES-01
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

Two separate things ride on one airframe. The command-and-control and video downlink is how the drone is flown; Remote ID is a mandatory broadcast beacon that announces the aircraft's identity, its live position, and the operator or takeoff location so that anyone nearby can identify the aircraft [astmf3411]. Remote ID reuses the existing radios: the ASTM F3411 message pack is carried over Bluetooth LE advertisements (Legacy and Long Range) and over Wi-Fi Beacon or Wi-Fi NaN frames, so no special radio is needed to hear it or to emit it; opendroneid-core-c is the reference encoder and decoder of that message pack and the library the ESP32 and Android receivers build on [opendroneid-core-c]. This Attack-layer control is paired with that protocol's Wayfinder (/RFSAM/wayfinder/drone), which maps the same radios and tools at each step.

The decisive property is that Broadcast Remote ID is unauthenticated and unencrypted by design. Under ASTM F3411, any aircraft can assert any identity using the required Basic ID Message, which "lacks any provisions for verification," and the beacon "transmits all information as cleartext" [rfc9153]. There is no signature, no message authentication code and no key, so the trailing fields are an identity claim, not a proof of origin. To every receiver in range, anything that emits a well-formed beacon is therefore a real aircraft, and RFC 9153's security considerations explicitly anticipate the resulting "confusion created by many spoofed unsigned messages" [rfc9153]. The companion cryptographic assessment for this protocol is largely a statement of absence: there is no key to recover and no integrity to verify, which is exactly what makes the active findings below so cheap.

Two active-layer consequences follow, both documented. **Remote ID forgery and spoofing**: because the beacon carries no signature, a transmitter can inject phantom aircraft, clone a real drone's identity, or flood a detector with false contacts. The DroneID project (alphafox02) crafts ASTM F3411 beacons over BLE and Wi-Fi from an editable JSON, and uav_electronic_ids transmits standards-conformant Remote ID beacons from an ESP32, so either can act as an attacker-controlled or known-good beacon source on a bench [droneid-project][uav-electronic-ids]. **Operator-location extraction**: DJI's own DroneID beacon is a cleartext broadcast whose weakness is that it carries the operator's position. Schiller et al. reverse-engineered DJI DroneID and showed that the location of both the drone and its operator is transmitted unencrypted and recoverable by any passive listener [schiller2023droneid]; proto17's dji_droneid is the open demodulator that recovers the frame fields from an SDR capture, and the Ruhr-University Bochum DroneSecurity release is the reference artifact for the analysis [dji-droneid][dronesecurity-rub]. These are representative of the current public work; check vendor advisories and the specific aircraft model, because firmware and beacon formats change.

> [!FLAG] DJI DroneID burst parameters (about 10 MHz wide, roughly 15 MHz with guard carriers, repeating about every 600 ms, captured near 30.72 MSPS): taken from the dji_droneid README and this protocol's Wayfinder facts, not independently measured in this environment.

This control is LEGALLY SENSITIVE and is written as a fully RF-contained lab exercise only. Remote ID beacons are read by counter-UAS, law-enforcement and airport systems that treat them as truth about real aircraft, and the beacon shares the 2.4 GHz band with live drone links. Forging Remote ID over the air, or radiating any energy near a flying drone or active airspace, is dangerous and illegal. Every transmit step below assumes authorised testing on your own equipment and test aircraft, over a conducted (cabled, attenuated) or shielded (Faraday-enclosure) path into a receiver you own, with explicit written permission, NEVER a radiating antenna, NEVER near real airspace or aircraft, and with NO UAS operated. The DJI DroneID extraction is a passive capture of your own aircraft only; decoding or divulging a third party's beacon may itself be unlawful.

## Procedure

> Authorised, RF-contained testing only. Before any transmit step, confirm the transmit side is terminated into a shielded enclosure or a cabled, attenuated path (never an antenna), that you have written authorisation, and that no drone is flying. Steps 1, 2 and 6 are passive; step 4 is the sensitive transmit step. Never radiate Remote ID near real airspace or aircraft, and do not operate a UAS as part of this test.

1. Fix the platform and transport (Information Gathering). Determine whether the test aircraft broadcasts ASTM F3411 Remote ID (and over Bluetooth LE, Wi-Fi Beacon, or Wi-Fi NaN) or the DJI DroneID proprietary beacon, and on which band. This single fork decides whether you reach the beacon with a BLE sniffer, a monitor-mode Wi-Fi adapter, an ESP32 that does both, or an SDR for the DJI burst.

2. Establish a passive receive baseline from your own test drone. Confirm your receiver decodes a genuine beacon before injecting anything, so a later phantom is unambiguous. The fastest no-hardware check is the OpenDroneID Android app; for a logged capture, put a Wi-Fi adapter into monitor mode and read the frames in Wireshark, whose Open Drone ID dissector decodes F3411 over Wi-Fi:
   ```bash
   tshark -i wlan0mon -Y opendroneid
   ```
   Expected: rows for your test drone showing the Basic ID and the System message operator / takeoff location in clear, confirming the receiver and the beacon before you forge anything.
   > [!FLAG] Wireshark display-filter token `opendroneid`: the Open Drone ID dissector is upstream in Wireshark, but confirm the exact filter name against your Wireshark version; it was not run in this environment.

3. Build the contained path. Place the transmit source and the observing receiver inside a shielded (Faraday) enclosure, or connect them over cable with a fixed attenuator so no energy reaches an antenna. This step is what makes the rest lawful: with no radiating element, the forged beacon never leaves the bench, and nothing is emitted toward real airspace.

4. Forge and inject an ASTM F3411 beacon over the contained path ONLY. Use uav_electronic_ids on an ESP32 as a standards-conformant beacon source, setting the Basic ID, position and operator fields in its source, or use the DroneID project transmit path, which crafts an ASTM beacon over BLE and Wi-Fi from an editable JSON:
   ```bash
   git clone https://github.com/alphafox02/DroneID
   # edit the beacon JSON (ID, position, operator location), then run the project's
   # transmit entrypoint inside the shielded enclosure per its README
   ```
   Expected: the transmit source emits a well-formed Remote ID beacon with your chosen identity and position, contained entirely within the enclosure or cable.
   > [!FLAG] Exact DroneID project transmit entrypoint and arguments, and the uav_electronic_ids build / flash steps (which depend on the ESP32 board): read them from each repository's README; neither was built or executed in this environment.

5. Confirm the forgery was accepted. On the observing receiver from step 2, watch for a new contact:
   ```bash
   tshark -i wlan0mon -Y opendroneid
   ```
   Expected: a phantom drone appears with the attacker-chosen ID and position, or (if you reused a real ID) a cloned contact, proving the receiver accepted an unauthenticated, attacker-chosen beacon as a genuine aircraft. To demonstrate the availability case, emit many distinct IDs in quick succession and watch the picture saturate.

6. Operator-location extraction (passive capture of your own DJI aircraft). Find the roughly 600 ms-periodic DJI DroneID burst near 2.4 GHz in a waterfall (SDR++), capture raw I/Q of the burst at about 30.72 MSPS (RFSAM-RES-01), then demodulate it offline with dji_droneid:
   ```bash
   hackrf_transfer -r droneid.iq -f 2414900000 -s 30720000 -l 40 -g 40
   ```
   Run the captured file through the dji_droneid Octave / MATLAB scripts per its README to recover the frame fields.
   Expected: the decoded frame prints the drone and operator latitude / longitude in clear, reproducing the operator-location leak on your own aircraft.
   > [!FLAG] DJI DroneID capture centre frequency (shown here as an example near 2.4145 GHz) and the exact dji_droneid Octave invocation: from the tool README and Wayfinder facts, not measured or executed here. Confirm the burst centre from your own waterfall before capturing.

7. Record the finding as two pairs. For forgery: which receiver / consumer was tested, whether the phantom, clone or flood was accepted, and whether any downstream cross-check (duplicate or implausible ID, impossible kinematics, corroboration against an independent sensor) flagged it. For the DJI path: whether the operator-location fields were recovered and which fields the beacon exposed.

## Field case

An illustrative conducted and shielded bench exercise; the values below are placeholders for the operator's own authorised run and must not be presented as measured results. Setup: your own test drone, an ESP32 running uav_electronic_ids (and the DroneID project transmit path) and the observing receiver all inside a [FILL: shielded enclosure or fully conducted, cabled and attenuated] path, no antenna connected, nothing radiated, no UAS flown. Written authorisation on file.

Baseline: `tshark -i wlan0mon -Y opendroneid` decoded the test drone's genuine Remote ID, showing Basic ID [FILL: observed UAS ID] and operator location [FILL: observed operator lat/lon] in clear before any injection.

Forge and inject: the DroneID project transmit path, with the beacon JSON set to ID [FILL: chosen UAS ID] at [FILL: chosen lat/lon], was run inside the enclosure. Result: [FILL: did a phantom / cloned contact for the chosen ID and position appear on the receiver, yes/no, and after how long]. The phantom aircraft, if accepted, is the whole finding made tangible: a receiver reported a drone that does not exist, from a beacon that never left the bench.

Detection check: [FILL: did any consumer cross-check or counter-UAS rule flag the duplicate ID, the implausible kinematics, or the flood; note the software and its configured checks].

DJI DroneID path: an SDR capture of the test DJI aircraft's burst, `hackrf_transfer -r droneid.iq -f [FILL: observed burst centre] -s 30720000 -l 40 -g 40`, was demodulated with dji_droneid. Result: [FILL: were the drone and operator lat/lon recovered, and which fields]. Every bracketed field is left for the operator's real run; nothing above is a captured observation.

## Remediation

Broadcast Remote ID has no authenticity at the link layer by design, so remediation is about not over-trusting the beacon and about the standards work that adds trust, not about securing a radio that has nothing to secure [rfc9153][rfc9434].

- **Developer (Remote ID consumer / counter-UAS software):** never treat a well-formed beacon as a trusted one. RFC 9434 is explicit that "a receiver MUST NOT trust any claims nominally received from an observed UA" [rfc9434]. Validate and corroborate: flag duplicate or cloned IDs, impossible kinematics, and contacts seen by only one sensor, and support DRIP authentication where the beacon carries it, so a signed claim can be distinguished from an unsigned one [rfc9153][rfc9434].

- **Integrator (detection / counter-UAS system):** corroborate Remote ID against an independent source before acting on it, radar, RF direction-finding, or multiple receivers, and never let a single unauthenticated beacon drive an alert or a response. A system that trusts Remote ID alone can be fed phantom contacts or blinded by a flood [rfc9153].

- **Operator / manufacturer:** understand that Broadcast Remote ID exposes the operator or takeoff location in clear, and that for DJI DroneID specifically the operator-location leak is the demonstrated finding [schiller2023droneid]. This is inherent to the broadcast, not a device misconfiguration, so the mitigation is at the standard and regulatory level (DRIP adds the ability to authenticate and bind Remote ID claims) rather than a setting to toggle [rfc9434]. Manufacturers should track the DRIP work and regulators' authentication requirements; operators should treat the broadcast as a known exposure of their position within radio range.

- **Tester (this control):** keep the entire transmit side RF-contained. Remote ID is read by systems that guard real airspace and shares the 2.4 GHz band with live drone links; radiating forged Remote ID near real airspace or aircraft is dangerous and illegal, and you must never operate a UAS as part of this test. Transmit only into a conducted (cabled, attenuated) or shielded (Faraday) path, on your own equipment and test aircraft, with explicit written authorisation, at the lowest power that decodes, and verify no energy escapes. The DJI DroneID extraction is a passive capture of your own aircraft only.
