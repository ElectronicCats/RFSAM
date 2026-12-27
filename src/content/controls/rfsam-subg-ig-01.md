---
id: RFSAM-SUBG-IG-01
title: Inventory the device and classify fixed vs rolling code before any RF
protocol: SUBG
layer: IG
criticality: low
applicability:
  - Sub-GHz ISM
  - fixed-code OOK remotes
  - rolling-code RKE
  - TPMS and ISM sensors
deferred: false
objective: >-
  Determine, from the device label, its FCC ID and a teardown alone (no RF
  capture), a sub-GHz device's layer-1 profile (ISM band, modulation and rough
  baud family) and, decisively, whether it is fixed-code or rolling/hopping and
  which encoder or cipher family it uses, so the downstream capture, replay and
  crypto threat model is scoped before any transmission.
intro: >-
  Sub-GHz is a grab-bag of cheap one-way gadgets, so the first job is paperwork,
  not radio: pin the band, the modulation, the baud and, the question that
  decides everything downstream, whether the device sends the same code every
  time (fixed, replayable) or a fresh value each press (rolling, e.g. KeeLoq).
  Most of that answer is printed on the label, filed in the FCC record and
  stamped on the radio chip, so it is recoverable with no RF at all.
prerequisites:
  hardware:
    - >-
      None for the RF part: this is a passive OSINT and teardown step. A
      screwdriver and a loupe or phone macro lens to read chip markings, and the
      device itself (or clear teardown photos of it).
  software:
    - >-
      A web browser for the FCC equipment-authorization search (and public
      mirrors such as fccid.io), and rtl_433 run offline to browse its catalogue
      of supported device protocols and map a chip or device class to a decoder.
  signal:
    freq: '315 MHz (NA/Asia remotes, TPMS) / 433.92 MHz (global workhorse) / 868 MHz (EU SRD, wM-Bus) / 915 MHz (US ISM, 902 to 928)'
    bandwidth: 'Narrow ISM channels; a few hundred kHz per device burst (established here from records, not measured)'
    modulation: 'OOK/ASK (carrier blinks the bits) or (G)FSK (carrier shifts between two tones); no spread spectrum'
  skill: beginner
attacks: []
references:
  - key: fccid
    title: 'FCC ID Search: operating frequency, modulation and test exhibits by FCC ID'
    venue: Federal Communications Commission (OET)
    year: 2026
    url: 'https://www.fcc.gov/oet/ea/fccid'
    type: standard
  - key: fccidio
    title: 'FCC ID mirror: searchable grants, frequencies and internal/external photos'
    venue: fccid.io
    year: 2026
    url: 'https://fccid.io/'
    type: tool
  - key: ossmann2015rapid
    title: 'Rapid Radio Reversing (ToorCon San Diego 17, 2015)'
    authors: Michael Ossmann
    venue: ToorCon / Great Scott Gadgets
    year: 2015
    url: 'https://greatscottgadgets.com/2015/12-29-rapid-radio-reversing-toorcon-2015/'
    type: talk
  - key: rtl433
    title: 'rtl_433: decode radio transmissions from devices on the ISM bands (supported-protocol catalogue)'
    authors: 'Benjamin Larsson (merbanan) and contributors'
    venue: GitHub
    year: 2026
    url: 'https://github.com/merbanan/rtl_433'
    type: tool
  - key: ev1527
    title: 'EV1527 OTP encoder: datasheet, pinout and frame (preamble + 20-bit address + 4-bit data)'
    venue: components101
    year: 2021
    url: 'https://components101.com/ics/ev1527-encoder-ic-pinout-datasheet-equivalent-circuit-specs'
    type: standard
  - key: eisenbarth2008keeloq
    title: 'On the Power of Power Analysis in the Real World: A Complete Break of the KeeLoq Code Hopping Scheme'
    authors: 'T. Eisenbarth, T. Kasper, A. Moradi, C. Paar, M. Salmasizadeh, M. T. Manzuri Shalmani'
    venue: CRYPTO 2008 (LNCS 5157)
    year: 2008
    url: 'https://informatik.rub.de/wp-content/uploads/2022/01/crypto2008_keeloq.pdf'
    type: paper
  - key: rtl433tests_hcs200
    title: 'rtl_433 test signals: Microchip HCS200 KeeLoq remote captures (tests/Microchip/HCS200/01)'
    authors: merbanan and contributors
    venue: merbanan/rtl_433_tests
    year: 2020
    url: 'https://github.com/merbanan/rtl_433_tests/tree/master/tests/Microchip/HCS200/01'
    type: tool
tools:
  - rtl-433
bsam: []
resources: []
reviewStatus: draft
confidence: high
lastResearched: 2026-12-25
---

## Mechanism

A sub-GHz assessment that starts by keying up a radio has skipped the cheapest and most decisive step. Before any capture, four facts settle the whole downstream plan: the carrier frequency (which ISM slice), the modulation (OOK/ASK or (G)FSK), the rough baud and encoding (PWM / Manchester / PPM at a few hundred to a few thousand baud), and, the fact that decides everything, whether the device is **fixed-code** (the same payload every press, trivially replayed) or **rolling/hopping** (a fresh value each press, e.g. KeeLoq) [[ossmann2015rapid]]. The spectrum sweep that confirms these on the air is a separate, receive-only control (/RFSAM/controls/rfsam-subg-sp-01); this control recovers them without transmitting or receiving anything, from the device and from public records.

**The label and the FCC ID are the first source.** A device sold in the United States carries an FCC ID, and the FCC Office of Engineering and Technology equipment-authorization database publishes, for that ID, the granted operating frequency range, the emission designator (which encodes the modulation and bandwidth) and the full test report and internal/external photos filed by the applicant [[fccid]]. The grant alone usually resolves the band and modulation, one of the ISM slices (315 / 433.92 / 868 / 915 MHz) and an ASK or FSK emission, with no radio touched. Public mirrors such as fccid.io index the same filings and are often faster to search and to pull the internal photos from [[fccidio]].

**The radio chip is the second source.** A teardown, or the internal photos in the FCC filing, reveals the parts that fix the protocol family [[ossmann2015rapid]]:

- A **CC1101-class transceiver** is a general sub-GHz radio: the modulation and framing are set in the host firmware, so the chip alone does not tell you fixed vs rolling, but it does tell you the device can do (G)FSK as well as OOK.
- A **fixed-code OOK encoder** (EV1527, PT2262/PT2272, HT12E and relatives) emits the same code word every time: an EV1527 frame is a preamble followed by a 20-bit address and a 4-bit data field, with the address burned once at the factory, so the payload is static and a single captured burst replays forever [[ev1527]].
- A **rolling-code chip** (Microchip HCS200/HCS300/HCS301, the KeeLoq family) transforms an incrementing counter into a fresh hopping value each press, so a naive replay of an old code is rejected. That is replay resistance, not a channel you decrypt from a capture: the hopping value is a block-cipher output, and forging the *next* valid code needs the manufacturer key programmed into the device, which a passive capture never reveals [[eisenbarth2008keeloq]].

Identifying which of these three the device uses is the single most valuable output of this layer, because it selects the entire downstream path. A fixed-code encoder means a plain capture-and-replay works (deepened at /RFSAM/controls/rfsam-subg-ll-01 and the attack control /RFSAM/controls/rfsam-subg-at-01). A rolling-code chip means a naive replay fails and the live techniques are jam-and-bank (RollJam), ordered-sequence resynchronisation (RollBack) or cipher key recovery, all scoped and assessed at /RFSAM/controls/rfsam-subg-cr-01. KeeLoq is cryptographically broken in the literature (slide / meet-in-the-middle and differential-power-analysis attacks recover the device and manufacturer keys), but those attacks need known-plaintext codes plus offline compute, or side-channel access to a receiver, far beyond the OSINT this control performs [[eisenbarth2008keeloq]].

**The device class is the third source, and it often hands you the field layout for free.** rtl_433 ships a large catalogue of device decoders (320+ protocols, a representative count that grows as decoders are added), covering TPMS sensors, weather/soil stations, doorbells, contact sensors and many remotes [[rtl433]]. Browsing that catalogue offline (no radio) maps a chip or a device class straight to a named decoder and therefore to the field layout the receiver trusts: its supported-protocol list names, for example, a generic EV1527 fixed-code remote decoder and a Microchip HCS200/HCS300 KeeLoq hopping-encoder decoder, confirming the two families above by name [[rtl433]] [[rtl433tests_hcs200]].

This is a scoping and inventory control, criticality `low`: it exploits nothing and transmits nothing. Its finding is a posture, that a cheap sub-GHz device's complete layer-1 and code-type profile is public knowledge recoverable before the first capture, which is exactly why "it is wireless and proprietary" is never confidentiality, and that the fixed-vs-rolling answer tells an operator which of the SUBG replay/crypto controls applies to each deployed device.

## Procedure

> Fully passive. No transmission and no reception at this layer: every step is desk research or a physical teardown of a device you own or are authorised to assess. The on-air confirmation of the profile recovered here belongs to the receive-only spectrum control (/RFSAM/controls/rfsam-subg-sp-01). Do not open or power a device you are not authorised to handle.

1. **Read the label and resolve the FCC ID (no RF).** Record the make/model and the FCC ID printed on the device, then look the ID up in the FCC equipment-authorization database (or a mirror) to read the granted frequency and emission:
   - Official FCC OET search [[fccid]]:
     ```
     https://www.fcc.gov/oet/ea/fccid
     ```
   - A public mirror that also exposes the internal/external photos [[fccidio]]:
     ```
     https://fccid.io/
     ```
   Expected: a grant showing one of the ISM slices (315 / 433.92 / 868 / 915 MHz) and an emission designator whose modulation symbol is ASK/OOK or FSK. This fixes the band and modulation before any radio work.

2. **Tear down (or read the FCC internal photos) and identify the chips.** Find the radio and the encoder on the board and read their part markings under a loupe or against the filed internal photos [[ossmann2015rapid]]. Expected, one of:
   - a general transceiver (e.g. a CC1101) whose behaviour is set in firmware;
   - a fixed-code OOK encoder (EV1527, PT2262/PT2272, HT12E and relatives) [[ev1527]];
   - a rolling-code chip (Microchip HCS200/HCS300/HCS301 KeeLoq) [[eisenbarth2008keeloq]].

3. **Classify fixed vs rolling from the chip (the decisive fact).** Map the encoder to its code type:
   - Fixed-code encoder -> the same code word every press (EV1527: preamble + 20-bit address + 4-bit data, address factory-set), so one captured burst replays forever [[ev1527]]. Downstream path: plain capture-and-replay (/RFSAM/controls/rfsam-subg-ll-01, /RFSAM/controls/rfsam-subg-at-01).
   - Rolling-code chip -> a fresh hopping value each press; a naive replay is rejected, and forging the next code needs the manufacturer key a passive capture never yields [[eisenbarth2008keeloq]]. Downstream path: RollJam / RollBack / key-recovery, assessed at /RFSAM/controls/rfsam-subg-cr-01.
   - General transceiver with no dedicated encoder -> code type is firmware-defined and must be confirmed empirically at the capture layer (diff two presses).

4. **Map the chip or device class to an rtl_433 decoder, offline.** Browse the catalogue of supported device protocols with no radio attached to pull the field layout for a known class or chip [[rtl433]]:
   ```bash
   rtl_433 -R help | grep -iE 'ev1527|keeloq|hcs|tpms'
   ```
   Expected (representative, from the catalogue): the fixed-code and KeeLoq families appear by name, confirming the step-3 classification:
   ```text
   [30]   Generic Remote SC226x EV1527
   [131]  Microchip HCS200/HCS300 KeeLoq Hopping Encoder based remotes
   [218]  Microchip HCS200/HCS300 KeeLoq Hopping Encoder based remotes (FSK)
   ```
   A named decoder means the field layout (device ID, button, counter, sensor values, checksum) is already documented, so identifying the class hands you what the receiver acts on for free; the HCS200/HCS300 entries also confirm the rolling-code family the teardown suggested [[rtl433]] [[rtl433tests_hcs200]].

5. **Record the IG profile and the scoped downstream plan.** Write the inventory row: band/frequency, modulation, rough baud family, code type (fixed vs rolling), encoder/cipher family, device class, and the resulting downstream control to run. This profile is the hand-off to the receive-only spectrum sweep (/RFSAM/controls/rfsam-subg-sp-01), which confirms it on the air, and it tells the operator which replay/crypto control (/RFSAM/controls/rfsam-subg-at-01, /RFSAM/controls/rfsam-subg-cr-01) applies to the device.

## Field case

An illustrative inventory of an authorised garage/gate remote assessment. Substitute the values you read off the actual device and its FCC filing; the bracketed cells are placeholders, not measured findings. No radio is used at this layer.

Step 1, label and FCC record: the remote's label carried FCC ID `[FILL: grantee code + product code]`. The FCC OET grant resolved to `[FILL: e.g. 433.92 MHz]` with emission designator `[FILL: e.g. an ASK/OOK designator]`, and the filed internal photos (via the mirror) showed the board clearly enough to read the chips [[fccid]] [[fccidio]].

Step 2 to 3, chips and code type: the teardown showed `[FILL: radio chip marking]` and an encoder marked `[FILL: encoder marking]`. For a worked illustration, an `HCS301` marking classifies the device as **KeeLoq rolling-code**: a naive replay will be rejected, so the downstream plan is the jam-and-bank / resync / key-recovery assessment at /RFSAM/controls/rfsam-subg-cr-01, not a plain replay, and KeeLoq's known cryptanalysis needs resources (known-plaintext plus offline compute, or side-channel access to a receiver) far beyond this OSINT step [[eisenbarth2008keeloq]]. Had the encoder instead been an `EV1527`/`PT2262`, the device would be **fixed-code**: a single captured burst replays forever and the plan would be the capture-and-replay path (/RFSAM/controls/rfsam-subg-ll-01, /RFSAM/controls/rfsam-subg-at-01) [[ev1527]].

Step 4, decoder mapping (reproducible, not operator data): browsing the rtl_433 catalogue offline names both families, confirming the classification from the tool itself:

```text
$ rtl_433 -R help | grep -iE 'ev1527|keeloq|hcs'
    [30]   Generic Remote SC226x EV1527
    [131]  Microchip HCS200/HCS300 KeeLoq Hopping Encoder based remotes
    [218]  Microchip HCS200/HCS300 KeeLoq Hopping Encoder based remotes (FSK)
```

That the KeeLoq HCS200/HCS300 encoder family has a named rtl_433 decoder, and a documented public capture corpus, means the frame structure (fixed serial id plus a changing 32-bit hopping field) is already known, which is what the capture and crypto controls build on [[rtl433]] [[rtl433tests_hcs200]].

Step 5, inventory row (the deliverable of this layer):

```text
make / model        [FILL]
FCC ID              [FILL]
band / frequency    [FILL: e.g. 433.92 MHz]
modulation          [FILL: OOK/ASK or (G)FSK, from the emission designator]
baud family         [FILL: PWM / Manchester / PPM, rough]
encoder / cipher    [FILL: e.g. HCS301 KeeLoq, or EV1527 fixed-code]
code type           [FILL: rolling | fixed]
device class        [FILL: gate remote | TPMS | weather sensor | contact ...]
downstream control  [FILL: rfsam-subg-cr-01 (rolling) | rfsam-subg-at-01 (fixed replay)]
```

The expected shape of the finding: before a single sample is captured, the band, modulation, code type and cipher family are known from public records and a teardown, and the device is routed to the correct downstream SUBG control. The `[FILL: ...]` cells are for the operator's own authorised inventory.

## Remediation

The feasibility of this profiling is a baseline posture, not a fixable defect: FCC filings are public by law, chip markings are readable on any bench, and the decoder catalogues are open. The mitigations are about not depending on that profile being secret, and are layered by who owns the design:

- **Developer (device/firmware):** Do not treat the band, modulation or chip identity as a secret, assume an assessor knows them from the label and the FCC record before touching a radio [[fccid]]. For any control action that matters (locks, gates, alarms), do not ship a fixed-code encoder whose single static code word replays forever [[ev1527]], and do not build a new design on KeeLoq code-hopping, which is cryptographically broken in the literature [[eisenbarth2008keeloq]]. Use an authenticated, freshness-protected (ideally bidirectional challenge-response) scheme with per-device keys so that neither the profile nor a captured burst helps an attacker.
- **Integrator (product/system):** Make the fixed-vs-rolling question part of module selection, and verify it empirically rather than trusting a datasheet claim: confirm from the chip and from the on-air behaviour (/RFSAM/controls/rfsam-subg-sp-01) that security-relevant frames are not fixed-code and not trivially replayable. Cross-check the FCC grant and internal photos against the bill of materials so the radio behaves as documented [[fccid]] [[fccidio]].
- **Operator (deployment):** Inventory which code type each deployed sub-GHz device uses, this control is that inventory step, and treat every fixed-code remote on a high-value function as replay-exposed and every legacy KeeLoq/HITAG2 fob as replay- and clone-exposed [[eisenbarth2008keeloq]]. Prefer devices that document a modern authenticated, anti-replay link over fixed-code or legacy rolling-code encoders, and re-run the inventory when fleet firmware or hardware changes. Frame any specific chip or decoder list as representative and check current advisories; these encoder families and their attacks date quickly.
