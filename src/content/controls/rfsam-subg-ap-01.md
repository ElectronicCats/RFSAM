---
id: RFSAM-SUBG-AP-01
title: Read application data and assess tracking and spoof exposure
protocol: SUBG
layer: AP
criticality: medium
applicability:
  - TPMS / telemetry
  - weather / soil / temperature sensors
  - alarm door/window contacts
  - 433 MHz smart-home sensors
  - wM-Bus style meters
deferred: false
objective: >-
  Determine whether a sub-GHz device's decoded application fields (its
  persistent identifier and its sensor/state values) are confidential and
  authenticated, and therefore whether passive reception lets an observer
  re-identify and track the device or infer occupancy, and whether the
  receiving application acts on those unauthenticated fields without validation
  so that a forged reading would be trusted.
intro: >-
  Above the radio burst, the "application" of a sub-GHz device is simply the
  meaning of the bytes it sends: a tyre reporting pressure, a station reporting
  humidity, a contact saying open or closed. rtl_433 decodes hundreds of these
  classes into named JSON fields, so reading the application layer is reading
  exactly what the receiver trusts. This control establishes two findings from
  that decoded view: a persistent in-the-clear identifier is a tracking handle,
  and an unauthenticated reading is one the receiving application will act on
  even when it is forged.
prerequisites:
  hardware:
    - 'A receive SDR: RTL-SDR V4 (sub-1 GHz is well within its tuning range) or HackRF One (reaches 868/915 with margin)'
  software:
    - 'rtl_433 (decodes known device classes to named JSON application fields)'
  signal:
    freq: '315 MHz (NA/Asia remotes & TPMS) · 433.92 MHz (global workhorse) · 868 MHz (EU SRD, wM-Bus) · 915 MHz (US ISM, 902 to 928)'
    bandwidth: 'Narrowband ISM channel; the OOK/ASK or (G)FSK burst is a few kHz to tens of kHz wide'
    modulation: 'OOK/ASK or (G)FSK; the application payload is a small ID plus a few state/sensor bytes and a checksum, sent in the clear'
  skill: beginner
attacks:
  - name: Persistent-identifier tracking
    refs:
      - tpms-usenix
      - rtl433dataformat
    impact: >-
      A stable, in-the-clear device identifier lets any passive observer
      re-identify the device on every transmission and so track the vehicle,
      asset or person it is attached to, with no interaction and from outside
      the premises.
    preconditions: The application payload carries a fixed identifier transmitted in the clear with no rotation or pseudonymisation; the device transmits often enough to be re-observed.
    summary: >-
      Tyre pressure sensors were shown to broadcast static 32-bit identifiers in
      the clear, eavesdropping possible at roughly 40 m, which lets a roadside
      observer track a vehicle through that identifier.
  - name: Unauthenticated reading acted on without validation
    refs:
      - tpms-usenix
      - rtl433
    impact: >-
      Because the decoded fields carry no authentication and the receiving
      application does no sanity checking, a forged reading is trusted and acted
      on: a spoofed low-pressure value raises the dashboard warning and prompts
      the driver to stop, a spoofed sensor value misleads a gateway or display.
    preconditions: Messages carry no MAC/signature and the receiver performs no input validation (bounds, plausibility, rate). The active transmission itself is assessed under RFSAM-SUBG-AT-01.
    summary: >-
      TPMS protocols were shown to employ no authentication and vehicles no
      basic input validation, so forged sensor messages triggered tyre-pressure
      warnings in a moving vehicle from a roadside software radio.
  - name: Occupancy and behaviour inference from plaintext state
    refs:
      - rtl433
      - rtl433dataformat
    impact: >-
      Decoded open/closed contact states, periodic sensor check-ins and
      meter/weather readings reveal whether a premises is occupied and expose
      daily routines, since the application state is readable by anyone in range.
    preconditions: The device broadcasts its state and identifier in the clear and is a class rtl_433 (or a hand-written decoder) can parse.
    summary: >-
      The same plaintext JSON that names a contact sensor's open/closed state
      also exposes presence and routine to a passive listener; the privacy
      consequence is representative and premises-specific.
references:
  - key: tpms-usenix
    title: 'Security and Privacy Vulnerabilities of In-Car Wireless Networks: A Tire Pressure Monitoring System Case Study'
    authors: 'I. Rouf, R. Miller, H. Mustafa, T. Taylor, S. Oh, W. Xu, M. Gruteser, W. Trappe, I. Seskar'
    venue: USENIX Security Symposium 2010
    year: 2010
    url: 'https://www.usenix.org/legacy/events/sec10/tech/full_papers/Rouf.pdf'
    type: paper
  - key: rtl433
    title: 'rtl_433: decode radio transmissions from devices on the ISM bands'
    authors: 'B. Larsson (merbanan) and contributors'
    venue: GitHub
    year: 2026
    url: 'https://github.com/merbanan/rtl_433'
    type: tool
  - key: rtl433dataformat
    title: 'rtl_433 JSON data fields (model / id / channel; id may be a persistent programmed value or a volatile one)'
    venue: triq.org (rtl_433 project documentation)
    year: 2026
    url: 'https://triq.org/rtl_433/DATA_FORMAT.html'
    type: spec
tools:
  - rtl-433
  - rtl-sdr-v4
  - hackrf-one
bsam: []
resources:
  - RFSAM-RES-15
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

A sub-GHz device has no separate protocol stack to attack above the radio burst: its "application" is just the meaning of the small payload it sends, a device identifier plus a few state or sensor bytes and a checksum. For the hundreds of recognised classes, rtl_433 demodulates and decodes that burst to named JSON fields in one pass, so the application view is simply its output: the device id, the temperature, pressure or humidity, the battery flag, the open/closed or button state [rtl433]. Reading the application layer is reading exactly the values the receiver acts on, and (at RFSAM-SUBG-AT-01) exactly the values an attacker would forge.

Two findings follow from that decoded view, and both are distinct from the frame-recovery question of RFSAM-SUBG-LL-01 (whose frame is it) and from the active replay/forge of RFSAM-SUBG-AT-01 (transmitting to operate a device). The first is a **privacy** finding: the identifier in the application payload is usually fixed and in the clear, which makes it a tracking handle. The tyre pressure monitoring study by Rouf et al. reverse engineered commercial TPMS and found static 32-bit identifiers broadcast in the clear, with eavesdropping possible at roughly 40 m from a passing vehicle (about 10 m with a cheap antenna, up to 40 m with a basic low-noise amplifier), so a roadside observer can re-identify and track a vehicle through that identifier [tpms-usenix]. The rtl_433 data-format documentation makes the general case explicit: the `id` field is "Device identification. Used to differentiate between devices of same model," and depending on the device it may be a non-volatile value programmed into the device, a volatile value that changes at power on, or a user-set value [rtl433dataformat]. A non-volatile id transmitted in the clear is a persistent, linkable identifier.

The second is a **safety/trust** finding: the decoded reading carries no authentication, and the receiving application often performs no input validation, so it acts on whatever value it decodes. Rouf et al. showed that current TPMS protocols employ no authentication and that vehicle implementations do not perform basic input validation, and validated the consequence by triggering tyre-pressure warning messages in a moving vehicle from a roadside software-radio platform once the sensor id and type were captured [tpms-usenix]. The authors note that a spoofed low tyre-pressure reading, though it looks innocuous, raises the dashboard warning and is likely to make the driver pull over to inspect the tyre. The same shape of trust applies to a smart-home gateway or an alarm panel that acts on a decoded contact-sensor state or a meter reading with no plausibility check.

A third consequence is the everyday privacy leak of plaintext state: because rtl_433 parses contact sensors, periodic weather/soil check-ins and meter readings into named fields, anyone in range can read whether a door is open, whether a premises is reporting activity, and the pattern of readings over time [rtl433][rtl433dataformat]. The specific inference (occupancy, routine, consumption profile) is representative and depends on the deployment.

> [!FLAG] occupancy/behaviour inference: the claim that decoded contact-sensor and meter state reveals presence and routine is a direct reading of plaintext application state, but the degree of inference is premises-specific and has not been measured here; treat it as a representative privacy consequence, not a quantified finding.

This control is a receive-only assessment of the application data. The active forging of a decoded field is transmission and is assessed, on owned or explicitly authorised equipment only, under RFSAM-SUBG-AT-01.

## Procedure

> Receive-only throughout: this control reads and decodes the application payload, it does not transmit. Monitor only equipment you own or are explicitly authorised to assess. The active spoofing of a decoded reading belongs to RFSAM-SUBG-AT-01 and must be done solely on owned/authorised equipment in a controlled or RF-shielded environment.

1. **Decode the application fields.** Point rtl_433 at the device's band (carried over from RFSAM-SUBG-SP-01 / RFSAM-RES-15) and read the named JSON it produces per burst:
   ```bash
   rtl_433 -f 433.92M -F json
   ```
   Expected: one JSON line per transmission with the application semantics, for example a TPMS sensor:
   ```json
   {"time":"2026-12-25 12:00:00","model":"Toyota","type":"TPMS","id":"[FILL: observed sensor id]","pressure_kPa":[FILL],"temperature_C":[FILL],"battery_ok":1}
   ```
   or a contact sensor: `{"model":"...","id":[FILL],"state":"open"}`. These named fields are the application view, what the receiver acts on [rtl433][rtl433dataformat].

2. **Test identifier persistence (the tracking finding).** Capture the same device repeatedly, across a power cycle or battery change where you can, and compare the `id` field:
   ```bash
   rtl_433 -f 433.92M -F json | grep --line-buffered '"id"'
   ```
   Record whether `id` is stable across all captures (a persistent tracking identifier, as the TPMS study found for its 32-bit ids [tpms-usenix]) or changes at power on (volatile, less linkable) [rtl433dataformat]. A stable in-the-clear id is the privacy finding.

3. **Assess confidentiality and authentication.** Inspect the decoded fields and the raw frame (from RFSAM-SUBG-LL-01) for any field that functions as a message authenticator or freshness value: a per-message MAC/signature, or a counter that advances each transmission. If the payload is a plaintext id plus readings plus a checksum only (a checksum is integrity against noise, not authentication), the reading is unauthenticated. Record the result.

4. **Assess application trust (the safety finding).** Determine what the receiving application does with the decoded value: does a dashboard, gateway, display or alarm panel act on it directly, and does it bound-check or plausibility-check the reading? Note any value a forged reading could set to a consequential state (a low-pressure flag, an open/closed contact, an out-of-range sensor value). The feasibility of actually injecting that forged reading is assessed under RFSAM-SUBG-AT-01 on authorised equipment only; this step records the exposure.

5. **Record the application-layer finding.** State, per device: whether the identifier is persistent and in the clear (tracking exposure), whether the reading is authenticated (spoof-trust exposure), and what the receiving application would do with a forged value (the safety/privacy consequence).

## Field case

The clearest documented application-layer case is the Rouf et al. tyre pressure monitoring study [tpms-usenix]. Reverse engineering commercial TPMS, they found the sensors transmit on the 315 MHz or 433 MHz bands using ASK or FSK, and that each sensor's application payload carries a static 32-bit identifier sent in the clear. Two application-layer consequences followed directly from that payload. Eavesdropping was possible at roughly 40 m from a passing vehicle (about 10 m with a cheap antenna, up to 40 m with a low-noise amplifier), so the static identifier is a practical tracking handle from the roadside. And because the protocol carries no authentication and the vehicle performed no input validation, the authors transmitted forged sensor messages, once they had captured the sensor id and type, and triggered tyre-pressure warning messages in a moving vehicle from a software-radio platform at the roadside. They note that although a spoofed low-pressure reading seems innocuous, it raises the dashboard warning and is likely to make the driver pull over.

On an authorised bench the receive-only half of this reproduces with rtl_433 and an RTL-SDR. Pointing `rtl_433 -f 433.92M -F json` at an owned vehicle (with the sensors woken) prints a TPMS line whose `id` is `[FILL: observed id]` and whose `pressure_kPa` / `temperature_C` are `[FILL]`; repeating the capture shows the same `id` on every burst, confirming it as a persistent, in-the-clear tracking identifier, and confirming that the reading the car's ECU trusts is carried with no authenticator over it. The active spoof that would set a forged pressure, and so raise the warning, is exercised only under RFSAM-SUBG-AT-01 on owned equipment in a shielded enclosure.

The same application-layer reading applies to a 433 MHz weather station (a stable `id` plus plaintext `temperature_C` / `humidity`) or a door/window contact sensor (a stable `id` plus `state`: open/closed): the decoded JSON is both the privacy exposure (a persistent identifier and a readable state) and the list of fields a gateway or panel would trust without authentication.

## Remediation

**Developer (device / firmware).** Do not put a persistent, in-the-clear identifier in the application payload: rotate or pseudonymise the id so it cannot be used as a long-term tracking handle, as the TPMS tracking finding shows a static id enables [tpms-usenix]. Authenticate the reading itself with a per-message MAC or signature keyed to a per-device secret and protected against replay (a checksum is noise integrity, not authentication), so a decoded field cannot be forged and trusted. Where confidentiality of the state matters (contact sensors, meters), encrypt the payload rather than sending state in the clear.

**Integrator (product / system).** Prefer devices whose application layer uses rotating identifiers and authenticated, replay-protected readings over fixed-id plaintext sensors for anything privacy- or safety-relevant. In the receiving application, perform input validation on every decoded field: bound-check readings to physically plausible ranges, rate-limit state changes, and cross-check safety-critical readings (for example against a second sensor) so a single forged value does not drive an action, the TPMS case exists precisely because the vehicle did no basic input validation [tpms-usenix]. Verify empirically by running the `rtl_433 -F json` read above against your own unit and confirming the id is not a persistent clear identifier and the reading is not trivially forgeable.

**Operator (deployment).** Treat every sub-GHz broadcast as public and linkable: assume a passive listener in range can read your devices' identifiers and state and can correlate them over time (vehicle tracking by TPMS id, occupancy inference from contact sensors and meters) [tpms-usenix][rtl433dataformat]. For privacy- or safety-sensitive functions, choose devices with rotating identifiers and authenticated readings, and do not rely on a decoded reading alone to drive a consequential action. Conduct all application-data assessment receive-only on owned or explicitly authorised equipment, and keep any spoof testing within RFSAM-SUBG-AT-01's authorised, RF-contained framing.
