---
id: RFSAM-UWB-IG-01
title: Inventory the silicon, PHY, channel and ranging scheme
protocol: UWB
layer: IG
criticality: low
applicability:
  - UWB
  - IEEE 802.15.4z HRP
  - IEEE 802.15.4-2011 (legacy 4a)
  - CCC Digital Key
  - Apple Nearby Interaction
  - FiRa RTLS
deferred: false
objective: >-
  Before any RF work, establish the UWB device profile from OSINT and companion
  channel observation: the silicon family (and therefore whether 802.15.4z STS
  secure ranging is present at all), the PHY (HRP versus LRP), the channel (5 or 9),
  the application scheme (Apple Nearby Interaction, CCC Digital Key or FiRa), and
  the deployment's exposure to the known physical-layer ranging-attack corpus, so
  that every later UWB control is pointed at the right silicon, PHY and scheme.
intro: >-
  UWB has more forks than most protocols, and the first one decides everything:
  a legacy DW1000-generation part has no STS and is not a secure-ranging device at
  all, while a DW3000, NXP Trimension or Apple U1/U2 part is 802.15.4z with STS. UWB
  cannot be blind-scanned (a channel is over 500 MHz wide above 6 GHz), so the
  silicon, PHY, channel and scheme are mandatory inputs recovered by OSINT and by
  watching the companion BLE/NFC channel, not by a waterfall survey. This control is
  OSINT and receive-only work; any on-air confirmation is done only against your own
  or explicitly authorised test devices.
prerequisites:
  hardware:
    - 'No RF hardware is required for the OSINT inventory. For optional on-air confirmation against a device you own: a DW3000-family board (Qorvo DWM3000EVB driven by a host MCU, or a Makerfabs ESP32-UWB-DW3000) as a controllable reference peer, and, to identify the deployed silicon family by example, the DW1000-era Qorvo MDEK1001 kit and an NXP Trimension (Murata Type 2BP, SR150) module.'
    - 'For the companion-channel observation: a BLE sniffer (see the BLE Wayfinder) and, for CCC NFC bootstrap, an NFC reader (see the RFID/NFC Wayfinder). No UWB transmitter is used in this control.'
  software:
    - 'A web browser for the FCC ID / equipment-authorisation lookup and the vendor datasheets. For optional confirmation only: the SEEMOO uwb-sniffer firmware plus Wireshark to confirm a scheme frame format, or the foldedtoad/dwm3000 (dwt_uwb_driver) port to bring up a known ranging peer. All optional steps are observational or run against your own test devices.'
  signal:
    freq: 'HRP UWB roughly 3.1 to 10.6 GHz; in practice channel 5 (6489.6 MHz) or channel 9 (7987.2 MHz), each over 500 MHz wide'
    bandwidth: 'over 500 MHz per channel (cannot be scanned by a HackRF/bladeRF/USRP-B210 class SDR)'
    modulation: 'Impulse radio (sub-nanosecond pulses), HRP versus the rarer LRP; 850 kbps / 6.81 Mbps; distance from pulse time-of-flight, STS-authenticated on 802.15.4z parts'
  skill: intermediate
attacks:
  - name: Legacy DW1000 silicon with no STS secure ranging
    refs:
      - ieee802154z2020
    impact: >-
      A DW1000-generation (IEEE 802.15.4-2011 / 4a) part predates the STS entirely,
      so its ranging timestamp is not cryptographically authenticated and can be
      forged or replayed without the physical-layer effort the STS-protected parts
      demand. Identifying the silicon at this layer is decisive: it determines
      whether secure ranging is even in play before any later control is attempted.
    preconditions: >-
      The target uses DW1000-class silicon (for example the MDEK1001 / DWM1001
      generation) for a security-relevant proximity decision.
    summary: >-
      The silicon fork recovered here (DW1000 legacy versus DW3000/NXP/Apple
      802.15.4z) is itself the first-class IG finding, because STS secure ranging
      only exists on the newer generation.
  - name: HRP 802.15.4z physical-layer distance reduction (Ghost Peak)
    refs:
      - leu2022ghostpeak
    impact: >-
      Reduces the measured ranging distance (12 m to 0 m, about 4% per attempt) on
      HRP 802.15.4z with no cryptographic material, enough to satisfy a proximity
      gate (car unlock/start, access) from outside its intended range. The inventory
      flags exposure by identifying HRP plus a DW3000/NXP/Apple U1 target; the attack
      itself is assessed at the PHY and Attack layers.
    preconditions: >-
      HRP 802.15.4z ranging with a receiver whose time-of-arrival estimator can be
      biased by injected energy; no STS key needed.
    summary: >-
      The landmark public physical-layer distance-reduction result, mapped here as the
      representative known weakness the HRP inventory points to (see
      /RFSAM/controls/rfsam-uwb-at-01 and /RFSAM/controls/rfsam-uwb-phy-01).
  - name: Clock-manipulation distance reduction (Mix-Down)
    refs:
      - anliker2023timeforchange
    impact: >-
      Distance reduction (10 m to 0 m) on commercial 802.15.4z chips by exploiting
      transceiver clock imperfections, again without the STS key, reinforcing that
      the exposure is tied to the 802.15.4z HRP class, not a single implementation.
    preconditions: >-
      An 802.15.4z HRP ranging exchange and a programmable UWB transceiver.
    summary: >-
      A second representative entry in the physical-layer distance-reduction corpus
      the inventory flags once HRP 802.15.4z silicon is identified.
references:
  - key: ieee802154z2020
    title: 'IEEE Std 802.15.4z-2020: Enhanced Ultra Wideband (UWB) Physical Layers (PHYs) and Associated Ranging Techniques'
    venue: IEEE Standards Association
    year: 2020
    url: 'https://standards.ieee.org/ieee/802.15.4z/10230/'
    type: standard
  - key: leu2022ghostpeak
    title: 'Ghost Peak: Practical Distance Reduction Attacks Against HRP UWB Ranging'
    authors: 'P. Leu, G. Camurati, A. Heinrich, M. Roeschlin, C. Anliker, M. Hollick, S. Capkun, J. Classen'
    venue: USENIX Security 2022
    year: 2022
    url: 'https://www.usenix.org/conference/usenixsecurity22/presentation/leu'
    type: paper
  - key: anliker2023timeforchange
    title: 'Time for Change: How Clocks Break UWB Secure Ranging'
    authors: 'C. Anliker, G. Camurati, S. Capkun'
    venue: arXiv 2305.09433
    year: 2023
    url: 'https://arxiv.org/abs/2305.09433'
    type: paper
  - key: fccid
    title: 'FCC Equipment Authorization (FCC ID) search'
    venue: U.S. Federal Communications Commission, Office of Engineering and Technology
    year: 2026
    url: 'https://www.fcc.gov/oet/ea/fccid'
    type: spec
tools:
  - dwm3000evb
  - makerfabs-esp32-uwb-dw3000
  - mdek1001
  - murata-type2bp
  - seemoo-uwb-sniffer
  - dwm3000-dwt-driver
  - wireshark
bsam: []
resources: []
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

UWB is not a protocol you can point an SDR at and recognise: an impulse-radio channel is over 500 MHz wide and sits at 6489.6 MHz (channel 5) or 7987.2 MHz (channel 9), both above the 6 GHz ceiling and far wider than the capture bandwidth of the common survey radios, and the signal is sub-nanosecond pulses near the noise floor (see the UWB Wayfinder). There is no waterfall survey step for UWB the way there is for BLE or Wi-Fi. Everything a later control needs, which radio to bring up, which channel and preamble to configure, which frame format to match, has to be worked out in advance from the device itself and from the channels that set the UWB session up. That is what this control produces: the device profile that every later UWB control depends on.

The single most consequential item in that profile is the silicon generation, because it decides whether secure ranging is even present. A Qorvo/Decawave DW1000 is the old generation (IEEE 802.15.4-2011, the 4a-era part) with no STS, so its ranging timestamp is not cryptographically authenticated at all; a DW3000 (DW3110/DW3210), an NXP Trimension (SR040/SR150) or an Apple U1/U2 is a modern 802.15.4z part whose ranging timestamp is protected by the STS (Scrambled Timestamp Sequence), an AES-keyed pseudo-random pulse sequence the two peers share so that an attacker without the key cannot forge or replay a legitimate ranging pulse [ieee802154z2020]. Recovering which family a target uses is therefore a first-class finding on its own: a DW1000-class deployment making a security-relevant proximity decision has no STS integrity to begin with, while a DW3000/NXP/Apple deployment moves the question to the physical layer.

Where STS is present, the research surface is not the key but the physics: can the time-of-flight measurement be reduced at the physical layer without the key? The representative public results are Ghost Peak, a practical HRP 802.15.4z distance-reduction attack against Apple U1 interoperating with NXP/Qorvo that cut 12 m to 0 m with about a 4% per-attempt success rate using a roughly $65 off-the-shelf DWM3000EVB and no cryptographic material [leu2022ghostpeak], and the later Mix-Down clock-manipulation work that reduced 10 m to 0 m on commercial 802.15.4z chips by exploiting transceiver clock imperfections [anliker2023timeforchange]. These are the known-weakness corpus the inventory maps once it has identified HRP 802.15.4z silicon; they are assessed at the PHY (/RFSAM/controls/rfsam-uwb-phy-01) and Attack (/RFSAM/controls/rfsam-uwb-at-01) layers, not reproduced here. They date quickly, so treat the list as a representative north and re-check current NXP/Qorvo/Apple and OEM advisories rather than as a closed set.

Two more forks complete the profile. The PHY is HRP (High Rate Pulse-repetition, the one in phones, AirTags and car keys, and the Ghost-Peak-relevant one) or the rarer LRP; they are incompatible at the waveform level, so the PHY decides which radio and configuration can even hear the link. The scheme riding on top, Apple Nearby Interaction (U1/U2), the Car Connectivity Consortium (CCC) Digital Key, or FiRa (cross-vendor RTLS), decides the frame format and ranging-round structure a later capture must match. The scheme is usually inferred from the product and, crucially, from the companion channel: UWB rarely runs alone, Apple Nearby Interaction and CCC both bootstrap over Bluetooth LE (CCC also over NFC) to exchange the session keys and STS parameters. That BLE/NFC handshake is where any key material lives, so it is both the softer, more observable surface and the thing whose crypto posture is assessed in the BLE and RFID/NFC Wayfinders, not in the UWB pulses.

> [!FLAG] fccid reference: the FCC Equipment Authorization (FCC ID) search at https://www.fcc.gov/oet/ea/fccid returns HTTP 403 to automated clients and could not be fetched in this environment. The URL is the well-known FCC OET equipment-authorisation landing page and should be confirmed in a browser during review.

> [!FLAG] Silicon, PHY, channel and scheme facts (DW1000 legacy versus DW3000/NXP/Apple 802.15.4z, HRP versus LRP, channels 5/6489.6 MHz and 9/7987.2 MHz, Nearby Interaction / CCC / FiRa) are taken from the project's UWB Wayfinder and vendor documentation, not re-verified against the paywalled IEEE 802.15.4z standard text. The distance-reduction figures (12 m to 0 m, about 4%; 10 m to 0 m) are the cited papers' own evaluations against specific chip configurations.

## Procedure

> OSINT and receive-only throughout. The inventory itself transmits nothing. Any on-air confirmation step is run only against your own or explicitly authorised test devices; the companion BLE/NFC observation is receive-only; confirm authorisation and local law before any capture.

1. Identify the silicon family from OSINT, this is the decisive fork. Look it up before touching the air, from the device's FCC ID (the equipment-authorisation filing often lists the UWB module and internal photos), a teardown, or the host SDK/driver. Record which family the part belongs to:
   - FCC Equipment Authorization (FCC ID) search: https://www.fcc.gov/oet/ea/fccid (search by the FCC ID printed on the device for the grant, test report and internal photos) [fccid].

   Expected: a classification into one of DW1000-class legacy (no STS, for example the DWM1001/MDEK1001 generation), DW3000-class (DW3110/DW3210, 802.15.4z, STS), NXP Trimension (SR040/SR150), or Apple U1/U2. Only the non-DW1000 families have STS secure ranging [ieee802154z2020]. Treat the FCC/teardown material as leads to confirm, not as the finding.

2. Determine the PHY and channel. From the silicon datasheet and the scheme, establish HRP versus LRP and whether the link uses channel 5 (6489.6 MHz) or channel 9 (7987.2 MHz). These are mandatory inputs for any later capture because UWB cannot be scanned to discover them.

   Expected: a recorded PHY (almost always HRP for phones, AirTags and car keys) and channel. If you cannot determine them from documentation, they can be confirmed later from the companion-channel bootstrap (step 4) or from a controllable test peer (step 6), not from a blind scan.

3. Determine the application scheme. From the product class and documentation, classify the scheme as Apple Nearby Interaction (U1/U2), CCC Digital Key (car access), or FiRa (RTLS). The scheme decides the frame format and ranging-round structure a later capture must match.

   Expected: a scheme label and, where known, the ranging mode (two-way ranging, TDoA or PDoA/AoA).

4. Observe the companion BLE/NFC bootstrap, usually the softer, more observable surface. UWB sessions for Nearby Interaction and CCC are negotiated and keyed over a separate Bluetooth LE link (CCC also over NFC) before any pulse is sent. Watch that channel receive-only to confirm the scheme and the fact that UWB is being set up, and to locate where the session keys and STS parameters are exchanged. Use the BLE Wayfinder (/RFSAM/wayfinder/ble) and, for CCC NFC flows, the RFID/NFC Wayfinder (/RFSAM/wayfinder/rfid) for the actual tooling and crypto-posture assessment.

   Expected: evidence in the BLE/NFC exchange that a UWB ranging session is being bootstrapped (service UUIDs, OOB/ranging parameters), confirming the scheme and pointing the crypto assessment at the handshake rather than at the pulses.

5. Cross-reference the known-weakness corpus against the profile. With the silicon, PHY and scheme in hand, record the deployment's exposure to the representative physical-layer ranging attacks: legacy DW1000 with no STS at all [ieee802154z2020], HRP 802.15.4z distance reduction (Ghost Peak) [leu2022ghostpeak], and clock-manipulation distance reduction (Mix-Down) [anliker2023timeforchange]. Note these as leads for the PHY and Attack controls, and re-check current vendor advisories, the corpus is representative, not exhaustive.

   Expected: a short exposure note per finding (for example "HRP 802.15.4z DW3110: in scope for the Ghost Peak distance-reduction class; assess at /RFSAM/controls/rfsam-uwb-at-01").

6. (Optional) Confirm the identification on a device you own. Where documentation is thin and you have authorisation, bring up a controllable DW3000 reference peer (a DWM3000EVB driven by a host MCU, or a Makerfabs ESP32-UWB-DW3000) with the foldedtoad/dwm3000 driver, or run the SEEMOO uwb-sniffer firmware into Wireshark against your own test link, to confirm the channel, PHY and scheme frame format. This captures only your own or authorised exchanges and does not break the STS.
   ```bash
   # Controllable DW3000 reference peer to confirm channel/PHY on your own link:
   git clone https://github.com/foldedtoad/dwm3000
   ```
   Expected: a confirmed channel/preamble/PRF/STS-mode set matching your OSINT classification, or a corrected one. A mismatch means the documentation classification was wrong, update the profile.

7. Compile the UWB device profile. Produce one record per target: silicon family (and therefore STS present or absent); PHY (HRP/LRP); channel (5 or 9); scheme (Nearby Interaction / CCC / FiRa) and ranging mode; the companion bootstrap channel (BLE/NFC) and where it is assessed; and the mapped known-weakness exposure. This profile is the input every later UWB control depends on.

## Field case

An illustrative worked inventory; every bracketed value is a placeholder for the operator's own authorised run and must not be presented as a captured result.

Target: a [FILL: product class, e.g. passive-entry car key fob / phone digital key]. OSINT: the device's FCC ID [FILL: FCC ID] was searched in the FCC Equipment Authorization database; the grant and internal photos identified the UWB module as [FILL: silicon, e.g. Qorvo DW3110 (DW3000 family, 802.15.4z, STS)]. From the datasheet and product class the PHY was recorded as [FILL: HRP / LRP] on channel [FILL: 5 (6489.6 MHz) / 9 (7987.2 MHz)], and the scheme as [FILL: CCC Digital Key / Apple Nearby Interaction / FiRa].

Companion channel: a receive-only BLE capture (BLE Wayfinder) showed [FILL: the bootstrap exchange / service UUIDs] indicating a UWB ranging session being set up and keyed over BLE, confirming the scheme and locating the session-key handshake off the UWB link.

Corpus mapping: the profile was cross-referenced to the known-weakness corpus. Because the silicon is [FILL: DW3000-class 802.15.4z HRP], the deployment is in scope for the physical-layer distance-reduction class (Ghost Peak [leu2022ghostpeak], Mix-Down [anliker2023timeforchange]) to be assessed at /RFSAM/controls/rfsam-uwb-phy-01 and /RFSAM/controls/rfsam-uwb-at-01. Had the silicon been a DW1000-class legacy part, the finding would instead have been the absence of STS secure ranging entirely [ieee802154z2020].

Optional confirmation: against an owned test peer, a controllable DW3000 board was brought up with the foldedtoad/dwm3000 driver and logged a two-way-ranging exchange on [FILL: channel], confirming the OSINT channel/PHY classification. The FCC ID search URL, the FCC OET database and the driver repository are the reproducible method elements; all silicon, PHY, channel, scheme and bootstrap values are left for the operator's real inventory and are never fabricated.

## Remediation

The IG profile is a reconnaissance baseline. The hardening it informs sits with the silicon vendor, the product integrator and the deployer, because the inventory exposes design choices, not a single patchable bug.

- **Developer (chip / stack).** Ship security-relevant proximity features on 802.15.4z STS-capable silicon (DW3000, NXP Trimension or equivalent) and treat DW1000-generation parts as non-secure for ranging, since they predate the STS entirely [ieee802154z2020]. Expose which generation and STS mode a product uses so an integrator can tell at a glance whether secure ranging is present, and track the physical-layer distance-reduction corpus (Ghost Peak, Mix-Down) as an open class against HRP rather than a closed list [leu2022ghostpeak][anliker2023timeforchange].

- **Integrator (product).** Confirm by exactly this inventory that the deployed silicon is an STS-capable 802.15.4z part before relying on UWB proximity for a security decision, and require an STS-authenticated secure-ranging measurement downstream (assessed at /RFSAM/controls/rfsam-uwb-at-01). Protect the BLE/NFC bootstrap that keys the UWB session, since the session keys and STS parameters live in that handshake, not in the pulses; assess its crypto posture in the BLE and RFID/NFC Wayfinders.

- **Operator / asset owner.** Keep an inventory of which UWB-enabled devices make security-relevant proximity decisions and which silicon generation they use, and re-run this profile when fleets or firmware change, a device that silently falls back to a non-secure mode is a drift finding. Treat UWB-gated access as defence-in-depth paired with an independent factor, and recognise that an adversary profiling the silicon, PHY and scheme is the precursor step, not yet a compromise.
