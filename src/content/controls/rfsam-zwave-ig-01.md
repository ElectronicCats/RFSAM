---
id: RFSAM-ZWAVE-IG-01
title: Fingerprint region and security generation before any RF
protocol: ZWAVE
layer: IG
criticality: low
applicability:
  - Z-Wave
  - Z-Wave Plus
  - Z-Wave Long Range
deferred: false
objective: >-
  Determine from passive OSINT alone (product label, FCC ID, the Z-Wave
  certification catalogue, chipset/generation) and before any capture which
  regional channel a Z-Wave device uses and whether it is a legacy S0 device or
  a modern S2 device, so the downstream descent tunes the right frequency and is
  scoped to the applicable key-recovery and downgrade exposure instead of
  discovering it the hard way on the air.
intro: >-
  Z-Wave's two load-bearing facts are decided before a radio is switched on: the
  region fixes the channel (a US unit at 908.42 MHz, an EU unit at 868.42 MHz),
  and the security generation decides whether the classic breaks even apply (a
  legacy S0 device leaks its network key during inclusion, while a modern S2
  device uses Curve25519 ECDH and resists it). Both can be read from the label,
  the FCC grant, the Z-Wave certification catalogue and the chipset generation,
  no capture required.
prerequisites:
  hardware:
    - >-
      None for the desk-research part (this is OSINT and inventory). For the
      optional on-air confirmation only, a receive SDR covering sub-GHz ISM:
      RTL-SDR Blog V4 (one Z-Wave channel is well within range) or a HackRF One.
  software:
    - >-
      A web browser for the FCC equipment authorization search and the Z-Wave
      Alliance product catalogue. For the optional on-air confirmation only,
      gqrx for a waterfall and waving-z or rtl-zwave (G.9959 FSK demodulators)
      to read the clear-text Home ID / Node ID header.
  signal:
    freq: >-
      Sub-GHz ISM, region-locked: 908.42 MHz (US) / 868.42 MHz (EU) / 921.42 MHz
      (ANZ) / 919.82 MHz (HK) / 922 to 926 MHz (JP), one region per device.
      Z-Wave Long Range adds US 912/920 MHz (DSSS-OQPSK, not classic FSK).
    bandwidth: 'Narrow FSK channel (tens of kHz occupied); nothing is captured at this layer unless you run the optional confirmation'
    modulation: 'Classic Z-Wave: (G)FSK per ITU-T G.9959 at 9.6 / 40 / 100 kbps (R1/R2/R3). Z-Wave Long Range: 100 kbps DSSS-OQPSK.'
  skill: beginner
attacks:
  - name: 'Legacy S0 inclusion network-key recovery (scoping)'
    refs:
      - fouladi2013
      - silabs-ins13474
      - tierney2018zshave
    impact: >-
      If OSINT identifies a device that only supports legacy S0, an attacker who
      captures a device inclusion recovers the network key (S0 transports it
      under a fixed, well-known temporary key), which the Z-Wave crypto control
      then exploits. Establishing S0-only at this layer is what tells you that
      path is open before you capture anything.
    preconditions: >-
      The device's generation / chipset (for example a 500-series Sigma Designs
      module) and certification record indicate S0 security without S2 support,
      so the inclusion key-transport weakness applies.
    summary: >-
      A legacy S0 device leaks its network key during inclusion; identifying
      S0-only from the chipset generation and certification record scopes that
      exposure (deepened in RFSAM-ZWAVE-CR-01) before any RF work.
  - name: 'S2 to S0 downgrade exposure (Z-Shave, scoping)'
    refs:
      - tierney2018zshave
    impact: >-
      An S2-capable device that still advertises S0 for backward compatibility
      can be driven to include under S0 (Z-Shave), re-opening the inclusion
      key-transport weakness even on an otherwise modern network. Reading from
      OSINT that a device is S2 but S0-backward-compatible scopes this downgrade
      exposure.
    preconditions: >-
      The device supports S2 but also offers legacy S0, and a controller that
      will accept an S0 inclusion is in the deployment.
    summary: >-
      S2 resists the classic break, but a device that still offers S0 can be
      downgraded; the certification / generation record shows whether S0 is
      still on the menu.
references:
  - key: itu_g9959
    title: 'ITU-T G.9959: Short range narrow-band digital radiocommunication transceivers: PHY, MAC, SAR and LLC layer specifications'
    authors: ITU-T Study Group 15
    venue: International Telecommunication Union (ITU-T Recommendation)
    year: 2015
    url: 'https://www.itu.int/rec/T-REC-G.9959'
    type: standard
  - key: silabs_regions
    title: 'Z-Wave Global Regions: regional RF frequencies and regulatory references'
    authors: Silicon Labs
    venue: Silicon Labs (vendor documentation)
    year: 2026
    url: 'https://www.silabs.com/wireless/z-wave/global-regions'
    type: standard
  - key: silabs-ins13474
    title: 'Z-Wave Security Whitepaper (INS13474-3)'
    authors: Silicon Labs
    venue: Silicon Labs
    year: 2018
    url: 'https://www.silabs.com/documents/public/white-papers/INS13474-Z-Wave-Security-Whitepaper.pdf'
    type: standard
  - key: fouladi2013
    title: Security Evaluation of the Z-Wave Wireless Protocol
    authors: B. Fouladi, S. Ghanoun
    venue: Black Hat USA / SensePost
    year: 2013
    url: 'https://web.archive.org/web/20251209224352/https://sensepost.com/cms/resources/conferences/2013/bh_zwave/Security%20Evaluation%20of%20Z-Wave_WP.pdf'
    type: paper
  - key: tierney2018zshave
    title: 'Z-Shave. Exploiting Z-Wave downgrade attacks'
    authors: A. Tierney
    venue: Pen Test Partners
    year: 2018
    url: 'https://www.pentestpartners.com/security-blog/z-shave-exploiting-z-wave-downgrade-attacks/'
    type: blog
  - key: boucif2020crushing
    title: 'Crushing the Wave: new Z-Wave vulnerabilities exposed'
    authors: 'N. Boucif, F. Golchert, A. Siemer, P. Felke, F. Gosewehr'
    venue: arXiv:2001.08497
    year: 2020
    url: 'https://arxiv.org/abs/2001.08497'
    type: paper
  - key: zwavealliance-catalog
    title: 'Z-Wave Alliance Product Catalog (certified products: brand, model, product ID, region, certification number)'
    authors: Z-Wave Alliance
    venue: Z-Wave Alliance
    year: 2026
    url: 'https://products.z-wavealliance.org/'
    type: spec
  - key: fcc-eas
    title: 'FCC Equipment Authorization: Search for Equipment Authorization (FCC ID lookup)'
    authors: Federal Communications Commission (Office of Engineering and Technology)
    venue: FCC
    year: 2026
    url: 'https://www.fcc.gov/oet/ea/fccid'
    type: spec
tools:
  - gqrx
  - rtl-sdr-v4
  - waving-z
  - rtl-zwave
bsam: []
resources: []
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

Z-Wave's descent forks twice before any radio is switched on, and both forks are decidable from public information. The first fork is the region. Z-Wave is region-locked: Silicon Labs assigns each country or region its approved sub-GHz channel, roughly 908.42 MHz in the US, 868.42 MHz in Europe, 921.42 MHz in Australia and New Zealand, 919.82 MHz in Hong Kong, and a 922 to 926 MHz cluster in Japan, each tied to that region's regulatory limit [silabs_regions]. A device ships for one region and transmits only on that region's channel [itu_g9959], so a radio parked on the wrong one hears nothing. The region is printed on the label and recorded in the device's regulatory grant, so this control settles it from paperwork, not from a waterfall.

The second, and more consequential, fork is the security generation, and it decides whether the classic Z-Wave breaks even apply to this device:

- **Legacy S0** uses AES-128, but during device inclusion (pairing) the network key is sent encrypted under a fixed, well-known temporary key (all zeroes). Anyone who captures the inclusion recovers the network key, the original 2013 SensePost result that attacked an AES-protected door lock after building a dedicated Z-Wave capture radio [fouladi2013]. This is the weakness the Z-Wave crypto control (RFSAM-ZWAVE-CR-01) exploits.
- **Modern S2** (Z-Wave Gen5 / 700-series and later) replaces that with a Curve25519 ECDH key exchange at inclusion: the shared secret is never transmitted, so the S0 capture-the-join break does not apply [silabs-ins13474].
- **Downgrade (Z-Shave).** An S2-capable device that still offers legacy S0 for backward compatibility can be driven to include under S0, re-opening the key-transport weakness on an otherwise modern network [tierney2018zshave]. So "the device supports S2" is necessary but not sufficient; whether it still advertises S0 matters too.

Because the exploitability of the entire lower descent hinges on S0 versus S2, establishing the generation first turns a later capture into either a known break or a known dead end. The hint comes from the chipset generation: 500-series Sigma Designs modules (ZW0301 / ZW0501) predate mandatory S2, while Silicon Labs 700 and 800-series parts (EFR32ZG) are the S2 generation. The Z-Wave Plus certification level and the 2017 Alliance mandate that certified devices support S2 are the cleaner signal, and the certified-product record states the supported security classes directly.

> [!FLAG] chipset-to-security mapping is a heuristic, not a guarantee: "500-series means S0-only, 700/800-series means S2" is a useful first cut, but a specific module's actual supported security classes must be confirmed from its certification record or a controller interrogation (RFSAM-ZWAVE-AP-01), since firmware and product configuration vary. Treat the generation as a lead, not a finding.

Two public catalogues carry the raw material. The **Z-Wave Alliance product catalogue** lists certified products searchable by brand, model, product ID, region and certification number, so a label or model number resolves to the certified region and feature set [zwavealliance-catalog]. The **FCC equipment authorization search** resolves an FCC ID (on the US label) to the grant, external and internal photos, and test reports, from which the operating frequency and often the radio module and chipset can be read [fcc-eas].

> [!FLAG] FCC EA and Silicon Labs pages were not machine-fetchable for this draft (both returned HTTP 403 to an automated request, bot protection rather than a dead link). The URLs are the well-known official endpoints; confirm them in a browser during the assessment. The Z-Wave Alliance catalogue fetched normally.

Newer research continues past the 2013 and 2018 results: the 2020 "Crushing the Wave" work reports further Z-Wave vulnerabilities across the stack, so treat the S0 and Z-Shave findings as a representative, not exhaustive, picture and cross-reference current advisories for the specific generation in scope [boucif2020crushing]. This is a scoping control (criticality `low`): it exploits nothing and captures nothing by default. It identifies the region, the chipset generation and the security class so the SP, LL, CR, AT and AP controls know which frequency to tune and which break, if any, is on the table. A deployment of S0-only legacy devices is itself the hardening gap this layer surfaces.

## Procedure

> Authorised testing only. Steps 1 to 4 are passive paperwork (reading labels and public databases) and transmit nothing. The optional step 5 on-air confirmation is interception: run it only on equipment you own or are explicitly authorised to assess, receive-only, and within your region's spectrum rules. Do not transmit at this layer.

1. **Read the device from the outside.** Record the brand, model number, product category (door lock, sensor, switch, thermostat, controller/hub), the FCC ID and any CE marking, and the stated region or market. The FCC ID and CE marking set which radio the device can legally tune, and therefore its region and channel [silabs_regions].

2. **Resolve the model in the Z-Wave certification catalogue.** Search the Z-Wave Alliance product catalogue by brand, model or product ID and record the certified region, the Z-Wave vs Z-Wave Plus vs Long Range classification, and the listed security classes [zwavealliance-catalog]:
   ```text
   # https://products.z-wavealliance.org/  (browser)
   # search: <brand> <model>  ->  product page
   # record: Region | Z-Wave Plus? | Frequency | Supported Command Classes | Security (S0 / S2 classes)
   ```
   Expected: a certified-product page stating the region (hence channel) and the security generation. A listing that advertises S2 Access/Authenticated/Unauthenticated classes is an S2 device; a listing with only S0 (or no S2) is legacy. Note whether S0 is still offered alongside S2 (the Z-Shave downgrade precondition) [tierney2018zshave].

3. **Resolve the FCC ID to frequency and chipset.** Look the FCC ID up in the FCC equipment authorization search and read the grant and the internal photos / test report [fcc-eas]:
   ```text
   # https://www.fcc.gov/oet/ea/fccid  (browser; split the FCC ID into Grantee Code + Product Code)
   # record: granted frequency (confirms region/channel) and, from internal photos,
   #         the radio module / SoC marking (Sigma Designs ZW0x0x vs Silicon Labs EFR32ZG)
   ```
   Expected: the operating frequency (cross-check against the region from step 2) and a chipset marking that places the device in a generation. Map the generation to a likely security class as a lead only: 500-series (ZW0301/ZW0501) predates mandatory S2; 700/800-series (EFR32ZG) is the S2 generation. Confirm the actual classes from step 2 or a later controller interrogation, not from the chip alone.

4. **Write the scoping profile.** Combine steps 1 to 3 into the inventory that scopes the rest of the descent: region and channel, data rate family (classic 9.6/40/100 kbps FSK vs Long Range DSSS-OQPSK), generation, and security class (S0-only / S2 / S2-with-S0-fallback). State explicitly which exposure this opens: S0-only means the inclusion key-recovery path (RFSAM-ZWAVE-CR-01) is in scope [fouladi2013]; S2-with-S0-fallback means the Z-Shave downgrade is in scope [tierney2018zshave]; S2-only with no S0 closes the classic break.

5. **(Optional, authorised) Confirm the region on the air without committing to a full capture.** If you are authorised to assess the live device, sanity-check the OSINT region guess with a quick receive-only look rather than trusting the paperwork alone. Tune gqrx to the regional centre and watch for the device's short FSK bursts while you trigger it (open the door, trip the sensor):
   ```bash
   gqrx    # device = RTL-SDR; centre = 908.420 MHz (US) or 868.420 MHz (EU); sample rate 2.4 MS/s
   ```
   To confirm it is genuinely Z-Wave and read the clear-text header, pipe I/Q into a G.9959 demodulator:
   ```bash
   rtl_sdr -f 908420000 -s 2048000 -g 25 - | ./wave-in -
   ```
   Expected: decoded frames carrying a 32-bit Home ID and an 8-bit Node ID in the clear, the network fingerprint that confirms the region you derived on paper. This is the handoff to RFSAM-ZWAVE-SP-01 (prove capture) and RFSAM-ZWAVE-LL-01 (capture/decode); do not go further here.

## Field case

Illustrative walkthrough on an authorised assessment of a US-market Z-Wave door lock (substitute the values you record; the `[FILL: ...]` cells must come from your own OSINT and are not measured findings until you fill them).

The lock's label carries an FCC ID and a "Z-Wave Plus" logo. Searching the Z-Wave Alliance catalogue by brand and model (step 2) resolves the certified product page, which states the region (US, hence 908.42 MHz) and the supported security classes [zwavealliance-catalog]. Reading the FCC grant and internal photos (step 3) confirms the granted frequency and shows the radio SoC marking, placing the device in a generation [fcc-eas]. The security class on the certification page, not the chip marking, is what decides the exposure: an S2 listing means the classic inclusion key-recovery break does not apply, while a legacy S0-only lock means it does [fouladi2013][silabs-ins13474].

Scoping profile recorded before any capture:

```text
# from label + Z-Wave Alliance catalogue + FCC EA (OSINT only, no RF)
brand / model            [FILL: brand + model]
FCC ID                   [FILL: FCC ID from label]
certified region         [FILL: e.g. US  -> channel 908.42 MHz]
classification           [FILL: Z-Wave / Z-Wave Plus / Z-Wave Long Range]
data rate family         [FILL: classic 9.6/40/100 kbps FSK  |  LR DSSS-OQPSK]
chipset / generation     [FILL: e.g. 500-series ZW0501 | 700/800-series EFR32ZG]  (lead, confirm classes separately)
security classes listed  [FILL: S0 only | S2 Unauth/Auth/Access | S2 + S0 fallback]
exposure this opens       [FILL: S0-only -> CR inclusion key recovery | S2+S0 -> Z-Shave downgrade | S2-only -> classic break closed]
```

The reproducible lesson: the two decisions that gate the whole Z-Wave descent, which channel and whether the classic key-recovery break applies, are both readable from public records before a radio is switched on. An S0-only result tells you the inclusion-capture path (RFSAM-ZWAVE-CR-01) is worth setting up; an S2-only result tells you it is not, saving a capture that would never pay off. The optional on-air step only confirms the region guess by reading the clear-text Home ID / Node ID; it does not change the scoping conclusion.

## Remediation

- **Developer (device / firmware).** Ship S2 and do not leave S0 enabled where it is not required: a device that still advertises S0 for backward compatibility remains downgradable (Z-Shave) even when it supports S2 [tierney2018zshave]. Do not treat the network-fingerprint fields (Home ID, Node ID, sent in clear by design) or the proprietary stack as confidentiality; the generation and region are public in the certification record and the FCC grant [zwavealliance-catalog][fcc-eas]. Prefer current 700/800-series S2 parts over legacy 500-series S0 designs [silabs-ins13474].

- **Integrator (product / system).** Inventory the generation and security class of every Z-Wave device before deployment, which is exactly this control, and reject or isolate S0-only devices on high-value functions (locks, sensors). Verify empirically that the controller enforces S2 and does not silently accept an S0 inclusion when an S2 device is paired (the Z-Shave premise) [tierney2018zshave]. Confirm each device's regional model matches its market grant [silabs_regions].

- **Operator (deployment).** Assume anyone can learn your deployment's region, chipset generation and security class from the product label, the Z-Wave Alliance catalogue and the FCC database, so "it is wireless and proprietary" is not protection [zwavealliance-catalog][fcc-eas]. For locks and sensors, choose S2 devices, perform inclusions deliberately and, where possible, out of band (an attacker must capture the join to break S0), and re-run this inventory as a monitoring step: a legacy S0-only device added to the network is a hardening gap to close, not merely an attacker's opportunity [fouladi2013][boucif2020crushing].
