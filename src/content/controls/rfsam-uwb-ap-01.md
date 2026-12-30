---
id: RFSAM-UWB-AP-01
title: Assess trust in the ranging result
protocol: UWB
layer: AP
criticality: high
applicability:
  - UWB
  - IEEE 802.15.4z HRP
  - CCC Digital Key
  - Apple Nearby Interaction
  - FiRa RTLS
deferred: false
objective: >-
  Determine whether the application that consumes a UWB ranging result correctly
  enforces the secure-ranging assumptions: that it requires an STS-authenticated
  (not legacy or non-secure) measurement, bounds the acceptable distance tightly,
  rejects implausible jumps, fails safe when ranging is lost or denied, and does
  not silently fall back to a relay-vulnerable RSSI proximity channel, so that a
  manipulated or denied ranging result cannot satisfy the proximity security gate
  (car unlock/start, device unlock, payment, access) from outside its intended
  range.
intro: >-
  UWB ranging is not the asset: the asset is the decision that trusts it. A car's
  CCC Digital Key unlocks and starts only when the phone or fob is ranged within a
  few tens of centimetres, and UWB secure ranging was adopted precisely to resist
  the relay attacks that defeat Bluetooth/RSSI keyless entry. This Application-layer
  control assesses the consumer's logic: given that distance can be reduced at the
  physical layer (RFSAM-UWB-AT-01) or denied by jamming, does the application still
  require a secure measurement, bound it, and fail safe, or does the gate trip
  anyway? All testing is authorised and RF-contained only.
prerequisites:
  hardware:
    - 'The target consumer in a test configuration: your own vehicle / key, test devices, or an explicit authorised test target that exposes the ranging-gated action (unlock/start, unlock, payment, access).'
    - 'A programmable DW3000-class UWB peer to produce a reduced or denied ranging input: Qorvo DWM3000EVB driven by a host MCU, or a Makerfabs ESP32-UWB-DW3000.'
    - 'A SEEMOO uwb-sniffer (DWM3000EVB + host) to confirm the live ranging round and its STS mode.'
    - 'An RF-shielded test enclosure to bound the over-the-air experiment.'
  software:
    - 'foldedtoad/dwm3000 (Qorvo dwt_uwb_driver port) to set the 802.15.4z PHY and run/log two-way ranging.'
    - 'SEEMOO uwb-sniffer firmware + Wireshark (sensniff pipe) to capture frames and read the STS/ranging-round structure.'
  signal:
    freq: '6489.6 MHz (ch 5) or 7987.2 MHz (ch 9); HRP impulse radio, ~3.1 to 10.6 GHz band'
    bandwidth: '>500 MHz per channel'
    modulation: 'Impulse radio (sub-nanosecond pulses), 850 kbps / 6.81 Mbps; distance from pulse time-of-flight, STS-authenticated'
  skill: advanced
attacks:
  - name: Proximity gate satisfied by a reduced measurement
    refs:
      - leu2022ghostpeak
      - cccdigitalkey
    impact: >-
      If the consumer trips its gate on a single shortened secure-ranging result,
      a physical-layer distance reduction (Ghost Peak reduced 12 m to a reported
      0 m) authorises the gated action (unlock, start, payment) from outside the
      intended range.
    preconditions: >-
      A reduced secure-ranging measurement reaching the consumer, and an
      application that accepts one short round without requiring multiple
      consistent measurements, plausibility checks, or an independent factor.
    summary: >-
      The physical reduction attack only matters if the application trusts the
      shortened distance; this tests whether the gate is the only thing in the way.
  - name: Fail-open on ranging denial
    refs:
      - yang2024uwbad
      - cccdigitalkey
    impact: >-
      If the consumer fails open when the ranging round is blocked or lost, a
      low-visibility jammer (UWBAD blocks ranging on COTS Apple/NXP/Qorvo chips)
      forces the system into its insecure default (e.g. a lock that defaults open
      or proceeds on a weaker signal).
    preconditions: >-
      The ability to block or disrupt the ranging round, and a consumer whose
      loss-of-ranging behaviour is permissive rather than safe.
    summary: >-
      Denial becomes a security event when the application's fail state is unsafe;
      this tests the loss-of-ranging behaviour directly.
  - name: Relay-vulnerable fallback to RSSI proximity
    refs:
      - francillon2011relay
      - cccdigitalkey
    impact: >-
      If the application silently falls back to a Bluetooth/RSSI proximity signal
      when UWB is unavailable, it reopens the passive keyless entry relay attack
      that UWB secure ranging was adopted to defeat, an attacker relays the radio
      link so the car believes a distant key is nearby.
    preconditions: >-
      A fallback path from UWB ranging to an amplitude-based proximity signal, and
      the absence of a secure-ranging requirement before the gated action.
    summary: >-
      The whole point of adopting UWB is lost if the application degrades to the
      relay-vulnerable channel it was meant to replace.
  - name: Acceptance of a non-secure (legacy) measurement
    refs:
      - ieee802154z
      - cccdigitalkey
    impact: >-
      If the consumer accepts a legacy 802.15.4-2011 / non-STS ranging result as
      equivalent to a secure one, the STS timestamp authentication is bypassed and
      a forged or replayed ranging pulse becomes sufficient.
    preconditions: >-
      A consumer that does not verify the measurement was STS-authenticated, or a
      device path that can present a non-secure measurement to it.
    summary: >-
      Secure ranging only protects the application if the application insists on it.
references:
  - key: cccdigitalkey
    title: 'CCC Digital Key: The Future of Vehicle Access (whitepaper)'
    authors: Car Connectivity Consortium
    venue: Car Connectivity Consortium
    year: 2022
    url: 'https://carconnectivity.org/wp-content/uploads/2022/11/CCC_Digital_Key_Whitepaper_Approved.pdf'
    type: spec
  - key: francillon2011relay
    title: Relay Attacks on Passive Keyless Entry and Start Systems in Modern Cars
    authors: 'A. Francillon, B. Danev, S. Capkun'
    venue: NDSS 2011 (Network and Distributed System Security Symposium)
    year: 2011
    url: 'https://www.ndss-symposium.org/ndss2011/relay-attacks-on-passive-keyless-entry-and-start-systems-in-modern-cars/'
    type: paper
  - key: applenearbyinteraction
    title: Nearby Interaction (framework documentation)
    authors: Apple
    venue: Apple Developer Documentation
    year: 2024
    url: 'https://developer.apple.com/documentation/nearbyinteraction'
    type: spec
  - key: leu2022ghostpeak
    title: 'Ghost Peak: Practical Distance Reduction Attacks Against HRP UWB Ranging'
    authors: 'P. Leu, G. Camurati, A. Heinrich, M. Roeschlin, C. Anliker, M. Hollick, S. Capkun, J. Classen'
    venue: USENIX Security 2022
    year: 2022
    url: 'https://www.usenix.org/conference/usenixsecurity22/presentation/leu'
    type: paper
  - key: yang2024uwbad
    title: 'UWBAD: Towards Effective and Imperceptible Jamming Attacks Against UWB Ranging Systems with COTS Chips'
    authors: 'Y. Yang, Z. Wu, Y. Zhang, T. Chen, J. Li, J. Yang, W. Liu, X. Zhang, R. Shi, J. Li, Y. Jiang, Z. Su'
    venue: ACM CCS 2024
    year: 2024
    url: 'https://arxiv.org/abs/2407.00682'
    type: paper
  - key: ieee802154z
    title: 'IEEE Std 802.15.4z-2020: Enhanced Ultra Wideband (UWB) Physical Layers and Associated Ranging Techniques'
    venue: IEEE Standards Association
    year: 2020
    url: 'https://standards.ieee.org/ieee/802.15.4z/10230/'
    type: standard
tools:
  - dwm3000-dwt-driver
  - dwm3000evb
  - makerfabs-esp32-uwb-dw3000
  - seemoo-uwb-sniffer
  - wireshark
bsam: []
resources:
  - RFSAM-RES-24
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

UWB does not carry an application the way a data link does: its "application" is the ranging or positioning decision and whatever acts on it. A UWB measurement feeds a **proximity security gate**. In the Car Connectivity Consortium (CCC) Digital Key, Release 3.0 adds hands-free, location-aware keyless access "using Ultra-Wideband (UWB) in combination with Bluetooth Low Energy connectivity", and the vehicle unlocks and starts only when the phone or key is ranged within a few tens of centimetres [`cccdigitalkey`]. Apple Nearby Interaction exposes precise distance and direction between devices (and to compatible accessories) to applications over the U1/U2 UWB radio [`applenearbyinteraction`]. A FiRa real-time location system makes access or safety decisions on position. In every case the security property the application relies on is **secure ranging**: 802.15.4z binds the measured arrival time to the AES-keyed STS so an attacker without the key cannot forge or replay a legitimate ranging pulse [`ieee802154z`, `cccdigitalkey`].

The reason UWB was adopted for these gates is specific and historical. Passive keyless entry and start (PKES) systems that judge proximity from the **amplitude** of a Bluetooth or LF signal are defeated by a **relay attack**: an attacker simply relays the radio link between the distant key and the car, so the car believes a far-away key is adjacent and unlocks, demonstrated end to end on ten modern cars [`francillon2011relay`]. UWB's time-of-flight ranging was brought in to close that gap, and the CCC states that its UWB module "maintains the same system security level as the NFC interface through secure ranging, protecting against relay attacks", with short-lived (12-hour) ranging keys derived from the Digital Key authentication handshake [`cccdigitalkey`].

The Application-layer finding is therefore about **trust, not radio**. Two physical facts land here as application risk. First, the ranging result can be **shortened** at the physical layer without any key: Ghost Peak reduced a 12 m true distance to a reported 0 m against Apple U1 interoperating with NXP/Qorvo chips (assessed as an attack in RFSAM-UWB-AT-01) [`leu2022ghostpeak`]. If the consuming application trips its gate on a single short secure-ranging round, the reduced distance authorises the gated action from outside the intended range. Second, the ranging round can be **denied**: UWBAD selectively and imperceptibly blocks ranging on COTS Apple/NXP/Qorvo chips [`yang2024uwbad`], so if the consumer fails open on lost ranging, a jammer forces the insecure state. The sharpest application-layer failure is a **silent fallback** to an amplitude-based proximity signal when UWB is unavailable: that reopens exactly the relay attack UWB was adopted to defeat [`francillon2011relay`, `cccdigitalkey`]. So the assessment question is whether the consumer requires an STS-authenticated secure measurement (not a legacy or non-secure one), bounds the acceptable distance tightly, rejects implausible jumps, and fails safe, or whether the proximity check is the only thing between the attacker and the asset.

> [!FLAG] Apple Nearby Interaction: the `developer.apple.com/documentation/nearbyinteraction` page title was confirmed, but its body did not render in this environment; the distance/direction-to-apps description is Apple's documented framework purpose and should be re-read against the live page on review.

> [!FLAG] per-product behaviour: whether any specific production consumer (a given vehicle OEM's Digital Key, a specific phone-unlock or payment flow, a specific RTLS) requires a secure measurement, bounds distance, or falls back to RSSI is PRODUCT-SPECIFIC and must be tested per target; the mechanism above is the general trust model, not a claim about any one product's current firmware.

This control is AUTHORISED and RF-contained only: assess your own vehicle/devices or an explicit authorised test target, operate inside an RF-shielded enclosure, and keep any UWB transmitter on the regulator-permitted channels and power. Testing a proximity gate on a system you do not own is out of scope.

## Procedure

> Authorised testing only: use your own devices/vehicle or an explicit test target, operate inside an RF-shielded enclosure, keep the UWB transmitter on permitted channels and power. The sensitive steps (3 and 4) produce a manipulated or denied ranging input to a gate you are authorised to test; never exercise them against a third-party system.

1. **Map the ranging consumer and its gate.** Record exactly what action a ranging result authorises (unlock, start, device unlock, payment, access), the distance threshold the policy uses, and the documented fallback behaviour. Identify the scheme and silicon first (RFSAM-UWB-IG, the Wayfinder IG step): Apple Nearby Interaction, CCC Digital Key, or FiRa, on a DW3000 / NXP Trimension / Apple U1-U2 part, since only 802.15.4z parts carry the STS the gate should require.
   ```text
   Example consumer profile (record before testing):
     scheme      : CCC Digital Key (BLE bootstrap, UWB secure ranging)
     gate action : passive unlock + start
     threshold   : vehicle unlocks when key ranged within ~tens of cm
     fallback    : [FILL: what the system does when UWB ranging is unavailable]
     secure req  : [FILL: does it require an STS-authenticated measurement?]
   ```

2. **Confirm the application actually uses a SECURE measurement.** Capture the live ranging round and read its STS mode, so you can tell a secure 802.15.4z round from a legacy or non-secure one (RFSAM-RES-24). Drive the SEEMOO sniffer into Wireshark with the PHY parameters from step 1.
   ```bash
   # SEEMOO uwb-sniffer: DWM3000EVB firmware streaming to Wireshark via sensniff
   git clone https://github.com/seemoo-lab/uwb-sniffer
   # flash the EVB firmware per the repo, then pipe to Wireshark:
   python3 sensniff.py -d /dev/ttyACM0 | wireshark -k -i -
   ```
   Expected: 802.15.4z ranging frames (poll / response / final) showing an STS-protected round at the DW3000's 15.65 ps timestamp resolution. A round with no STS, or a legacy 802.15.4-2011 exchange, means the gate is not relying on secure ranging, which is itself the finding. This captures frames you can already decode; it does **not** break the STS.

3. **Test the gate against a reduced measurement.** Using the distance-reduction primitive from RFSAM-UWB-AT-01 (a programmable DW3000 peer injecting pulse energy ahead of the genuine first path), produce a shortened secure-ranging result reaching the consumer, and record whether the **gate trips**. The application-layer finding is the decision, not the radio behaviour.
   ```bash
   # foldedtoad/dwm3000 controllable peer (baseline + manipulation rig, see UWB-AT-01)
   git clone https://github.com/foldedtoad/dwm3000
   west build -b nrf52840dk_nrf52840 dwm3000/examples/ex_05a_ds_twr_init
   west flash
   ```
   ```text
   Record per input condition:
     true distance (tape)     : 12.00 m
     reported distance        : [FILL: measured, m]
     did the gate trip?       : [FILL: unlocked | refused | no change]
   ```
   A consumer that refuses despite a sub-truth reported distance (e.g. because it demands multiple consistent rounds or an independent factor) is resilient; a gate that trips on one short round is not [`leu2022ghostpeak`].

4. **Test fail-safe on denial.** Block or disrupt the ranging round (a UWBAD-style jamming primitive) and observe the consumer's loss-of-ranging behaviour [`yang2024uwbad`]. The question is whether it **fails safe** (refuses the action), **fails open** (defaults to the gated action), or **falls back** to a weaker proximity signal.
   ```text
   Record:
     ranging blocked -> consumer did : [FILL: refused | unlocked/open | fell back to BLE RSSI]
   ```

5. **If it falls back, test the fallback path.** When the application degrades to a Bluetooth/RSSI proximity signal, confirm whether that fallback is relay-vulnerable: a relay of the amplitude-based link makes a distant key appear near, the attack UWB was meant to replace [`francillon2011relay`]. The BLE/NFC bootstrap and any RSSI fallback are assessed in the BLE and RFID/NFC Wayfinders (/RFSAM/wayfinder/ble, /RFSAM/wayfinder/rfid); a fallback that re-admits relay voids the UWB gate.

6. **Record the trust mapping.** For each input condition, (secure OK), (reduced), (denied), (legacy/non-secure presented), (fallback), record what the application decided. The finding is the set of input conditions under which the proximity gate can be satisfied without a genuine, in-range, STS-authenticated measurement.

## Field case

Representative worked example (no measured author field data; values to be filled by the tester and marked `[FILL: ...]`, do not treat the placeholders as findings):

A CCC Digital Key bench rig was set up under authorisation in an RF-shielded room: an owner's test vehicle module acting as the ranging responder, a paired test phone/key as the initiator, HRP channel 5, STS mode 1, with the BLE bootstrap parameters recovered at the IG step (see RFSAM-UWB-IG and the BLE Wayfinder, /RFSAM/wayfinder/ble). Step 2 captured the live round with the SEEMOO sniffer and confirmed an STS-protected 802.15.4z exchange (`poll / response / final`), so the gate was in fact relying on secure ranging rather than a legacy round: `[FILL: STS mode/length observed]`.

A third programmable DW3000 peer was then introduced under the RFSAM-UWB-AT-01 method to drive the reported distance below truth (Step 3). At a tape-measured `12.00 m`, across `N = [FILL: number of rounds]` the consumer saw a reported distance as low as `[FILL: measured min, m]`; the gate's decision was recorded as `[FILL: unlocked | refused | no change]`. Ranging was then blocked (Step 4) and the consumer's loss-of-ranging behaviour recorded as `[FILL: refused | failed open | fell back to BLE RSSI]`; where a fallback occurred, whether that fallback admitted a relay was recorded as `[FILL: relay admitted | refused]` (Step 5).

> Note: no author-measured UWB application-gate field data exists yet for this control; every `[FILL: ...]` above is an unmeasured placeholder, not a result. The 12 m to 0 m reduction figure referenced is Ghost Peak's published result against specific chips [`leu2022ghostpeak`], not a local reproduction, and whether any given production vehicle's unlock logic trips on it must be measured per target.

## Remediation

The link is hard to break by design; the application is where the trust can be misplaced, so remediation is about **what the consumer insists on** before it acts.

- **Developer (silicon / receiver firmware).** Expose, and make the consumer able to require, an **STS-authenticated secure** measurement with its confidence, not a bare distance number. Use an 802.15.4z part and a receiver design that resists early-detection injection (see RFSAM-UWB-AT-01), and treat DW1000-generation legacy parts (no STS) as non-secure for any gate [`ieee802154z`].

- **Integrator (the consuming application).** Require a secure STS-authenticated measurement before any gated action; never accept a legacy or non-secure ranging result as equivalent [`ieee802154z`, `cccdigitalkey`]. Bound the acceptable distance tightly, reject physically implausible jumps between rounds, and require **multiple consistent** secure measurements rather than one round, which directly counters a probabilistic, low-per-attempt distance reduction [`leu2022ghostpeak`]. Bind the ranging result to its BLE/NFC bootstrap session so it cannot be accepted out of context, and keep ranging keys short-lived as the CCC does (12-hour lifetime) [`cccdigitalkey`]. Critically, do **not** silently fall back to an amplitude-based (BLE/LF RSSI) proximity signal, that reopens the PKES relay attack UWB was adopted to defeat; if a fallback must exist, require a second independent factor on that path [`francillon2011relay`].

- **Operator (deployment).** Configure the system to **fail safe** when ranging is lost, blocked, or implausible: a jamming or distance-manipulation attempt must not default to unlocked/approved [`yang2024uwbad`]. Disable or gate any insecure proximity fallback, and keep firmware current against vendor advisories (NXP / Qorvo / Apple / OEM), the attack corpus here is representative of the class and dates quickly, so re-check current advisories rather than treating any single result as the last word.
