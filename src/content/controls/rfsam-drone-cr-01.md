---
id: RFSAM-DRONE-CR-01
title: Verify Remote ID authentication and control-link key material (passive)
protocol: DRONE
layer: CR
criticality: medium
applicability:
  - Remote ID
  - Broadcast Remote ID
  - ASTM F3411
  - ASD-STAN prEN 4709-002
  - DRIP
  - DJI DroneID
  - ExpressLRS
deferred: false
objective: >-
  Determine, receive-only, whether a drone's RF links carry any genuine
  cryptographic authentication or confidentiality and whether it holds up:
  whether a Broadcast Remote ID beacon includes an ASTM F3411 Authentication
  Message bearing a verifiable DRIP (RFC 9575) signature or carries none (the
  common case), whether the DJI DroneID beacon is encrypted or cleartext, and
  whether an ExpressLRS control link derives and protects its key material
  soundly or leaks UID and hopping-sequence material over the air. Nothing is
  transmitted.
intro: >-
  At the cryptographic layer the drone question is mostly one of absence:
  Broadcast Remote ID is sent in clear with no mandatory signature, DJI DroneID
  is a cleartext beacon, and the one open control-link key scheme (the ExpressLRS
  binding phrase) was shown to leak the material needed to hijack the link. This
  control verifies, receive-only, what cryptography is actually present on each
  link and whether it can be trusted, rather than assuming any of it protects the
  aircraft. It is RECEIVE-ONLY: nothing here transmits, and any control-link
  takeover demonstration belongs in the authorised, RF-contained Attack control
  (/RFSAM/controls/rfsam-drone-at-01).
prerequisites:
  hardware:
    - 'Remote ID authentication inspection: an nRF52840-based dongle flashed with Sniffle (Bluetooth Legacy and Long Range advertisements) and a monitor-mode Wi-Fi adapter (ALFA AWUS036ACH) for Wi-Fi Beacon and NaN; optionally a standalone ESP32 RID receiver or an Android phone as a no-extra-hardware confirmer. Receive-only.'
    - 'DJI DroneID cleartext check and ExpressLRS control-link observation: a 2.4 GHz capable SDR (HackRF One used receive-only, USRP B210 or bladeRF, all below the 6 GHz ceiling these bands sit under) with a matching antenna, for an authorised I/Q capture of your own aircraft and passive observation of your own ExpressLRS link.'
  software:
    - 'opendroneid-core-c as the reference decoder of the ASTM F3411 message pack, including the Authentication Message container; the alphafox02 DroneID receiver (receive path) to print the decoded fields; Wireshark with the Open Drone ID dissector to read the Authentication Message type field; the Open Drone ID Android app or the PeterJBurke/RID ESP32 firmware for a no-PC confirmation. For the DJI cleartext check: dji_droneid (Octave / MATLAB) and the RUB-SysSec DroneSecurity artifact as the frame reference. For the ExpressLRS observation: SDR++ or gqrx for a receive-only waterfall.'
  signal:
    freq: '2.4 GHz for BLE advertising and Wi-Fi Beacon / NaN Remote ID and for the DJI DroneID burst (Remote ID over Wi-Fi may also use 5 GHz); ExpressLRS control links on 2.4 GHz or 868 / 915 MHz.'
    bandwidth: 'Remote ID rides standard BLE advertising PDUs and 802.11 management frames; the DJI DroneID burst is about 10 MHz wide (roughly 15 MHz with guard carriers), captured near 30.72 MSPS; ExpressLRS is a narrow LoRa / FHSS command link.'
    modulation: 'Remote ID is ordinary 802.11 management frames and standard BLE advertising PDUs; DJI DroneID is a proprietary OFDM burst repeating about every 600 ms; ExpressLRS is a LoRa / FHSS command-and-control waveform.'
  skill: advanced
attacks:
  - name: Absent or unverifiable Remote ID authentication
    refs:
      - astmF3411
      - rfc9575
      - odidCore
    impact: >-
      The Broadcast Remote ID beacon carries no mandatory signature, so a
      receiver has no cryptographic way to tell a genuine aircraft from a
      well-formed forgery. The ASTM F3411 Authentication Message exists only as a
      container; unless it is filled with a DRIP signature and that signature is
      verified against the DRIP trust chain, every decoded identity and position
      is an unauthenticated claim.
    preconditions: >-
      A beacon decodable at the link layer (RFSAM-DRONE-LL-01). The base ASTM
      F3411 standard defines no signature algorithm, and the DRIP retrofit (RFC
      9575) is optional and rarely present in the field.
    summary: >-
      In practice no Authentication Message is present and no signature can be
      verified, so Remote ID provides identity without authenticity; the active
      forgery that this absence permits is assessed in RFSAM-DRONE-AT-01.
  - name: ExpressLRS binding-phrase key derivation and UID leak
    refs:
      - nccExpresslrs
    impact: >-
      The ExpressLRS binding phrase is hashed with MD5 and the first six bytes
      kept as a shared UID, and the over-the-air sync packets carry the final
      bytes of that UID, which the NCC Group advisory reports exposes about 75
      percent of the material needed to derive the FHSS hopping sequence and bind
      a rogue transmitter, so an observer of the link can hijack control of the
      aircraft.
    preconditions: >-
      An ExpressLRS control link in range and the ability to observe its sync
      packets. The binding phrase is documented by the project as a
      collision-avoidance measure, not a confidentiality control.
    summary: >-
      The control-link key material is derivable from what is sent over the air,
      so the binding phrase does not protect the link; passive observation here
      confirms whether UID and hopping data are transmitted, and the active
      takeover belongs in an authorised, RF-contained Attack exercise.
  - name: DJI DroneID absence of confidentiality
    refs:
      - schiller2023droneid
      - djiDroneidRepo
    impact: >-
      The DJI DroneID beacon is a cleartext broadcast with no key, so once the
      burst is demodulated the frame fields, including the drone and operator
      position, come out with no decryption step; the weakness is the absence of
      any cipher, not a weak one.
    preconditions: >-
      A DJI aircraft radiating DroneID and a 2.4 GHz SDR capture of your own
      aircraft. No key recovery is possible because there is no key.
    summary: >-
      Confirming that the DJI DroneID frame decodes with no decryption establishes
      the cryptographic finding of absence; the operator-location extraction it
      enables is assessed in RFSAM-DRONE-AT-01.
references:
  - key: astmF3411
    title: 'ASTM F3411-22a: Standard Specification for Remote ID and Tracking'
    authors: ASTM International
    venue: ASTM International
    year: 2022
    url: 'https://www.astm.org/f3411-22a.html'
    type: standard
  - key: rfc9575
    title: 'RFC 9575: DRIP Entity Tag (DET) Authentication Formats and Protocols for Broadcast Remote ID'
    authors: 'A. Wiethuechter, S. Card, R. Moskowitz'
    venue: IETF
    year: 2024
    url: 'https://www.rfc-editor.org/rfc/rfc9575.html'
    type: spec
  - key: schiller2023droneid
    title: "Drone Security and the Mysterious Case of DJI's DroneID"
    authors: 'N. Schiller, M. Chlosta, M. Schloegel, N. Bars, T. Eisenhofer, T. Scharnowski, F. Domke, L. Schoenherr, T. Holz'
    venue: 'NDSS Symposium 2023'
    year: 2023
    url: 'https://www.ndss-symposium.org/ndss-paper/drone-security-and-the-mysterious-case-of-djis-droneid/'
    type: paper
  - key: djiDroneidRepo
    title: DJI DroneID RF Analysis (dji_droneid)
    authors: proto17
    venue: GitHub
    year: 2024
    url: 'https://github.com/proto17/dji_droneid'
    type: tool
  - key: droneSecurityRub
    title: 'DroneSecurity: research artifact for the DJI DroneID analysis (NDSS 2023)'
    authors: RUB-SysSec (Chair for System Security, Ruhr-University Bochum)
    venue: GitHub
    year: 2023
    url: 'https://github.com/RUB-SysSec/DroneSecurity'
    type: tool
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
  - key: nccExpresslrs
    title: 'Technical Advisory: ExpressLRS vulnerabilities allow for hijack of control link'
    authors: NCC Group
    venue: NCC Group Research
    year: 2022
    url: 'https://www.nccgroup.com/research/technical-advisory-expresslrs-vulnerabilities-allow-for-hijack-of-control-link/'
    type: blog
tools:
  - sniffle
  - droneid-sniffer
  - opendroneid-core-c
  - opendroneid-receiver-android
  - esp32-rid-receiver
  - wireshark
  - dji-droneid
  - dronesecurity-rub
  - sdr-plus-plus
  - gqrx
  - hackrf-one
bsam: []
resources:
  - RFSAM-RES-01
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

At the cryptographic layer the honest headline for drone RF is absence, and establishing that absence precisely is the point of this control. It is a receive-only companion to the link-layer decode (/RFSAM/controls/rfsam-drone-ll-01) and the active forgery and extraction work (/RFSAM/controls/rfsam-drone-at-01): where those read the framing and exercise the consequences, this one asks, link by link, whether any genuine signature or cipher is present and whether it can be trusted.

Broadcast Remote ID has a slot for authentication but, in the base standard, nothing to fill it. ASTM F3411 defines an Authentication Message (message Type 0x2) as a container, but the standard specifies no signature algorithm, so a conformant beacon carries identity and position as an unverified claim [astmF3411][odidCore]. The IETF DRIP work supplies the missing cryptography: RFC 9575 places a signature inside that same ASTM Authentication Message (Authentication Type 0x5, the Specific Authentication Method), where the aircraft signs its validity timestamps, the evidence and its DRIP Entity Tag (DET) with the DET private key, producing a 64 octet signature spread across the Authentication Message pages [rfc9575]. The DET is a Hierarchical Host Identity Tag, a self-asserting identifier whose suite id selects the signature algorithm, and a verifier establishes the public key offline by following a chain of DRIP endorsements from a registry root down to the aircraft [rfc9575]. The practical consequence is that verifying a Remote ID beacon is not a matter of reading one field: it requires an Authentication Message to be present, to carry a DRIP SAM signature, and for the verifier to hold the DRIP trust chain. DRIP is optional and rarely deployed, so in the field the usual, and testable, result is that no Authentication Message is present at all and there is nothing to verify [rfc9575].

> [!FLAG] ASTM F3411 Authentication Message type (0x2) and the claim that the base standard defines no signature algorithm: the astm.org page resolves but the specification is paywalled and was not read directly in this environment; the Authentication Message is taken from the opendroneid-core-c reference implementation and the DRIP framing from RFC 9575, which exists precisely because the base standard has no authentication.

DJI DroneID is the other beacon, and its cryptographic property is the same absence stated more bluntly: it is a cleartext broadcast with no key. Its weakness is not weak encryption but that there is none, so once the 2.4 GHz burst is demodulated the frame fields, including the operator position, come out with no decryption step [schiller2023droneid][djiDroneidRepo][droneSecurityRub]. Confirming that the frame decodes without any key is the cryptographic finding; the operator-location extraction that this enables is the Attack-layer result.

The one place where a real key scheme exists on the open side is the control link, specifically ExpressLRS. ExpressLRS passes the user's binding phrase through the MD5 hash and keeps the first six bytes as a shared UID that ties a receiver to a transmitter and seeds the frequency-hopping sequence. The NCC Group advisory (2022) reported that the over-the-air sync packets carry the final bytes of that UID, exposing enough of the material (the advisory puts it at roughly 75 percent) that the rest can be brute-forced or collected from observed packets, after which an observer can derive the hopping sequence and bind a rogue transmitter to take over the link; the project itself documents the binding phrase as a collision-avoidance measure rather than a security control [nccExpresslrs]. So the cryptographic question for an ExpressLRS link is whether it transmits the UID and the hopping-generation data over the air, which is observable receive-only. DJI OcuSync, by contrast, is proprietary and largely encrypted and is not an open target: record it as encrypted and opaque rather than assessed.

> [!FLAG] ExpressLRS binding-phrase and UID-leak detail (MD5 of the binding phrase, first six bytes kept as the UID, sync packets leaking the final bytes, roughly 75 percent of the takeover material exposed): from the NCC Group 2022 technical advisory. The advisory page returned HTTP 403 to an automated fetch in this environment; the figures were taken from NCC Group's own advisory text as reported and are corroborated by independent press coverage. Confirm the current state against the ExpressLRS project release notes, because the sync-packet design may have changed since 2022.

These findings are representative, not exhaustive: which cryptographic question applies depends on the platform and control link identified at the Information-gathering step (/RFSAM/wayfinder/drone), and you should check current advisories and the DRIP deployment status for the specific model.

## Procedure

> Receive-only throughout. Nothing in this control transmits. The one SDR step that captures a DJI DroneID burst is an authorised capture of your own aircraft and still transmits nothing, and the ExpressLRS observation is passive reception of your own link. Receiving is generally lawful, but decoding or divulging someone else's control traffic or logging others' operator locations may be regulated depending on jurisdiction, so survey only your own or test aircraft. Never radiate near a real or flying aircraft; any control-link takeover demonstration is a separate authorised, RF-contained Attack exercise (/RFSAM/controls/rfsam-drone-at-01).

1. Fix which cryptographic question applies (from Information gathering). Determine the beacon type (ASTM F3411 / EU prEN 4709 standards Remote ID, or the proprietary DJI DroneID) and the control link (DJI OcuSync, ExpressLRS, or analog FPV). Standards Remote ID raises the Authentication Message / DRIP question; DJI DroneID raises the cleartext-beacon question; an ExpressLRS link raises the binding-phrase key question; OcuSync is recorded as proprietary and encrypted, not assessable with open tooling.

2. Capture the Remote ID beacon passively and look for an Authentication Message. Reuse the link-layer receive path (RFSAM-DRONE-LL-01): a Sniffle dongle and / or a monitor-mode Wi-Fi adapter feeding the DroneID receiver, then decode. In Wireshark, open the capture and filter to the Open Drone ID messages, then look specifically for the Authentication message type:
   ```text
   opendroneid
   ```
   Expected: the decoded message pack lists Basic ID, Location and often System and Operator ID messages. The cryptographic observation is whether a message of type Authentication (ASTM Type 0x2) appears at all. In the field it usually does not, which is the finding: there is no signature carried, so the beacon is unauthenticated [odidCore][wiresharkDissector][astmF3411].

3. If an Authentication Message is present, inspect its Authentication Type. A DRIP signature uses Authentication Type 0x5 (Specific Authentication Method) and carries a 64 octet signature over the aircraft's DET across the Authentication Message pages [rfc9575]. Record the Authentication Type and whether a signature payload is present.
   Expected: the Authentication Type and, for a DRIP beacon, a SAM signature payload. Note that confirming presence is not verifying it (see step 4).
   > [!FLAG] opendroneid-core-c and the Wireshark dissector decode the Authentication Message container and its type field, but neither verifies a DRIP signature against the DRIP trust chain; that was not exercised in this environment. Treat "Authentication Message present" as necessary but not sufficient for authenticity.

4. Record what verification would require, and whether it is achievable. A valid DRIP verification needs the DET public key established through the chain of DRIP endorsements from a registry root to the aircraft [rfc9575]. If you do not hold that trust chain, a present signature still cannot be verified, and the honest finding is "signature present, not verifiable here." Absent a DRIP deployment, the finding is "no authentication present."

5. DJI DroneID cleartext check (authorised, own aircraft only). For a DJI aircraft, capture the roughly 600 ms-periodic 2.4 GHz burst as raw I/Q (RFSAM-RES-01) and demodulate it offline with dji_droneid; the RUB-SysSec DroneSecurity release is the frame reference. The capture is the only RF step and it is receive-only:
   ```bash
   hackrf_transfer -r dji_capture.iq8s -f 2414500000 -s 30720000 -l 40 -g 40
   ```
   Expected: the dji_droneid scripts recover the frame fields with no decryption step, confirming the beacon carries no cipher and no key. That the fields decode in clear is the cryptographic finding of absence [djiDroneidRepo][droneSecurityRub][schiller2023droneid].
   > [!FLAG] the centre frequency and sample rate above are an example consistent with the dji_droneid project's roughly 2.4 GHz, roughly 30.72 MSPS guidance; set them from your aircraft's actual channel and confirm against the project documentation.

6. ExpressLRS control-link key observation (passive, own link only). If the control link is ExpressLRS, observe your own transmitter-and-receiver pair with a receive-only SDR waterfall on the link band (2.4 GHz or 868 / 915 MHz) to confirm the link is present and to characterise its sync and hopping behaviour:
   ```bash
   # SDR++ or gqrx (receive-only): tune to the ExpressLRS band, enable the
   # waterfall, and observe the periodic sync packets and the FHSS hopping.
   gqrx
   ```
   Expected: the periodic sync packets and frequency hopping of your own link. The assessment is whether the link, per the NCC Group advisory, transmits UID and hopping-generation material over the air (the condition that makes the binding-phrase key derivable); confirm the firmware version and whether it predates or postdates the advisory's recommended change of not sending the UID over the control link [nccExpresslrs].
   > [!FLAG] this step confirms the over-the-air exposure condition passively; recovering the UID and demonstrating a takeover requires transmit and is out of scope here, belonging to the authorised, RF-contained Attack control. The 75 percent and sync-packet specifics are from the NCC Group 2022 advisory, which did not load directly in this environment.

7. Record the finding per link: for standards Remote ID, whether an Authentication Message is present and, if so, its type and whether it is verifiable; for DJI DroneID, that the frame decodes with no key (cleartext confirmed); for the control link, whether ExpressLRS transmits derivable UID / hopping material over the air, or that OcuSync is encrypted and opaque. The pattern (no signature on standards RID, cleartext DJI DroneID, derivable control-link key where ExpressLRS is used over the air) is the cryptographic result.

## Field case

An illustrative receive-only assessment of the operator's own or test aircraft; the values below are placeholders for an authorised run and must not be presented as measured results. Setup: [FILL: Bluetooth dongle flashed with Sniffle and / or Wi-Fi monitor adapter] for the Remote ID path and [FILL: SDR model, receive-only] for the DJI burst and the ExpressLRS observation, surveying [FILL: own or test drone make and model] with [FILL: control link, e.g. ExpressLRS 2.4 GHz]. Nothing transmitted.

Remote ID authentication: with the link-layer receive path running and the capture opened in Wireshark under the `opendroneid` filter, the decoded message pack contained [FILL: which message types]. An Authentication Message (ASTM Type 0x2) was [FILL: present / absent]. If present, its Authentication Type was [FILL: type, e.g. 0x5 SAM / other] and a signature payload was [FILL: present / absent]; verification against a DRIP trust chain was [FILL: not attempted / not possible without the DET endorsement chain]. The practical finding was [FILL: no authentication carried, so identity and position are unverified claims].

DJI DroneID: for the DJI aircraft, an authorised I/Q capture of the burst (`hackrf_transfer -r dji_capture.iq8s -f [FILL: observed burst centre] -s 30720000 -l 40 -g 40`) was run through dji_droneid, which recovered [FILL: which fields] with no decryption step, confirming the beacon carries no key.

ExpressLRS: a receive-only waterfall of the operator's own link showed [FILL: sync packets and FHSS hopping present / absent] on [FILL: band and firmware version]. Whether the firmware predates the NCC Group advisory's recommended change (not sending the UID over the control link) was [FILL: checked against release notes, yes / no]. Every bracketed field is left for the operator's real run; nothing above is a captured observation. The result, if it holds, is the cryptographic picture of the aircraft: a Remote ID beacon no one can authenticate, a DJI beacon with no cipher, and a control link whose key material may be derivable from the air, all established without transmitting.

## Remediation

The drone cryptographic findings are mostly statements of absence, so remediation is about adding the authentication and key protection that the links lack, and about not trusting a link as if it already had them [rfc9575][nccExpresslrs].

- **Developer (Remote ID transmitter / drone firmware):** you cannot add confidentiality to a standardised broadcast beacon without leaving the standard, but where the applicable rule and ecosystem allow it, carry an ASTM F3411 Authentication Message filled with a DRIP signature (RFC 9575) so receivers can verify a beacon's origin instead of trusting any well-formed frame; publish the DRIP endorsement chain so offline verification is possible [rfc9575][astmF3411]. Do not treat the cleartext beacon as an authenticated channel.

- **Developer (control link, e.g. ExpressLRS maintainer or vendor):** follow the NCC Group recommendations: do not send the UID over the control link, and do not transmit the data used to generate the FHSS sequence over the air, so the per-link key material cannot be reconstructed by an observer; derive session key material that is not exposed in sync packets, and treat the binding phrase as collision avoidance only, never as a confidentiality or authentication control [nccExpresslrs].

- **Integrator (counter-UAS, drone-detection or airspace app):** treat an unsigned Remote ID beacon as unauthenticated input, and where a DRIP Authentication Message is present, verify the signature against the DRIP trust chain rather than trusting the mere presence of an Authentication Message [rfc9575]. Never let a single unverifiable beacon drive a safety- or security-relevant decision; the forgery that an absent signature permits is assessed in RFSAM-DRONE-AT-01 (/RFSAM/controls/rfsam-drone-at-01).

- **Operator / pilot:** use a strong, unique ExpressLRS binding phrase and keep the firmware current, understanding that a strong phrase raises the brute-force cost but does not by itself fix an over-the-air UID leak on older firmware [nccExpresslrs]. Understand that standards Remote ID is unauthenticated and that DJI DroneID is cleartext, so both your identity and, where the System message is present, your position are exposed and unverifiable to any receiver in range [schiller2023droneid].

- **Tester (this control):** keep the work receive-only. Confirming the presence or absence of an Authentication Message, that a DJI beacon decodes with no key, and that an ExpressLRS link exposes UID material over the air can all be done passively on your own or test aircraft. Any actual control-link takeover, or forging a beacon, is a separate authorised, RF-contained Attack exercise; the DJI DroneID capture is an authorised capture of your own aircraft only.
