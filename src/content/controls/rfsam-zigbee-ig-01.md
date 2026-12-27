---
id: RFSAM-ZIGBEE-IG-01
title: Identify the stack and vulnerability corpus (Zigbee 3.0/4.0, Direct)
protocol: ZIGBEE
layer: IG
criticality: high
applicability:
  - Zigbee
  - Zigbee 3.0
  - Zigbee PRO 2023 (R23)
  - IEEE 802.15.4
deferred: false
objective: >-
  Establish which Zigbee stack and profile the target runs (classic Zigbee 3.0
  on 2.4 GHz, the newer Zigbee PRO 2023 / R23 sub-GHz operation, and whether
  Zigbee Direct over Bluetooth Low Energy is enabled), identify the radio SoC
  and the join/security model, then cross-reference that identification against
  the published known-attack and CVE corpus, before any capture or active test.
intro: >-
  Before any RF work, know what you are dealing with: which radio SoC and stack
  the device runs, whether it is a Coordinator (Trust Center), Router or End
  Device, which profile it speaks (Zigbee 3.0, Light Link / touchlink, the newer
  Zigbee PRO 2023 sub-GHz operation, or Zigbee Direct over BLE), and how it
  secures joining. Much of this is readable from the FCC ID and a teardown, and
  the rest falls out the moment you watch a join. The point of the control is to
  turn that identification into a finding: an identified stack, profile and
  join model maps directly to a representative, CVE-tracked corpus of known
  attacks. The BSAM registry covers only Bluetooth, so there is no BSAM
  information-gathering control to defer to, RFSAM owns this cross-reference,
  even for Zigbee Direct whose transport happens to be BLE.
prerequisites:
  hardware:
    - 'The target device plus, for identification, a teardown view of the module/SoC markings and the FCC ID; no capture is required for the inventory itself'
    - 'To confirm role/profile on a join: an 802.15.4 capture radio (ESP32-C6 802.15.4 sniffer, TI CC2531, nRF52840, or a KillerBee radio); for a touchlink probe a transmit-capable KillerBee radio (ApiMote / RZUSBstick); for a Zigbee Direct check, any BLE scanner'
  software:
    - 'KillerBee (zbstumbler reports the stack profile on an active scan); Z3sec to probe Zigbee Light Link / touchlink support; whsniff or the ESP32-C6 sniffer feeding Wireshark to read role, EUI-64 and the ZCL Basic cluster from a join; an FCC ID / teardown database for the SoC'
  signal:
    freq: '2.4 GHz (2.405 to 2.480 GHz, 16 channels 11 to 26), plus, for Zigbee PRO 2023 (R23), sub-GHz 868 MHz (Europe) and 902 to 928 MHz (North America); Zigbee Direct onboarding rides Bluetooth Low Energy at 2.4 GHz'
    bandwidth: '~2 MHz per 802.15.4 channel at 2.4 GHz; lower rates in the sub-GHz bands'
    modulation: 'IEEE 802.15.4 O-QPSK with DSSS at 250 kbps (2.4 GHz); BPSK / O-QPSK at lower rates sub-GHz'
  skill: intermediate
attacks:
  - name: Touchlink commissioning hijack (ZLL carried into Zigbee 3.0)
    refs:
      - morgner2017touchlink
      - ronen2017nuclear
    impact: >-
      An attacker can scan, reset, steal (anti-theft bypass) or take over
      touchlink-enabled devices and, in the Hue case, push attacker firmware over
      the air, giving device takeover and a foothold for a self-propagating worm.
    preconditions: >-
      The device supports Zigbee Light Link / touchlink commissioning (carried
      forward into Zigbee 3.0); the attacker is within touchlink range, which
      Morgner et al. measured out to about 190 m for an active attacker despite
      the intended proximity check.
    summary: >-
      The touchlink procedure relies on a preconfigured link key that leaked in
      March 2015 and on a weak proximity check; Morgner et al. show a single
      touchlink-capable device can compromise a Zigbee 3.0 network, and Ronen et
      al. built the Hue worm on the same class of weakness plus a firmware
      side-channel. Representative of the touchlink corpus; check current
      advisories for the device in scope.
  - name: Network-key disclosure via default Trust Center link key
    refs:
      - zillner2015zigbee
      - killerbee
    impact: >-
      Anyone who captured a device joining can recover the network key and
      decrypt the whole PAN, then replay or forge application commands.
    preconditions: >-
      Centralized network whose Trust Center transports the network key under the
      well-known default link key 'ZigBeeAlliance09' (or in the clear on older
      devices), and a capture of a join; a per-device install code defeats it.
    summary: >-
      The Zigbee specification requires support for an insecure initial key
      transport (Zillner, Black Hat 2015); where the default Trust Center link
      key is used, KillerBee's zbdsniff recovers the network key from a captured
      join. Identifying the join/security model at IG decides whether this
      exposure applies.
  - name: Zigbee stack implementation remote code execution (Hue bridge)
    cve:
      - CVE-2020-6007
    refs:
      - cve-2020-6007
      - checkpoint2020hue
    impact: >-
      Remote code execution on the Hue bridge from a malicious bulb, used by
      Check Point to pivot from the Zigbee mesh onto the IP network.
    preconditions: >-
      A Philips Hue Bridge model 2.X at or below firmware 1935144020, and a bulb
      the attacker has taken over (via the touchlink/firmware path) to send the
      malformed frame.
    summary: >-
      A heap-based buffer overflow when the bridge handles a long ZCL string
      during commissioning (CVE-2020-6007, CVSS 3.1 7.9), fixed in firmware
      1935144040. Illustrates that the vendor stack behind an identified SoC is
      itself a CVE-tracked attack surface the inventory should surface.
  - name: 802.15.4 coordinator-realignment denial of service (EmberZNet)
    cve:
      - CVE-2024-3043
    refs:
      - cve-2024-3043
    impact: >-
      An unauthenticated 802.15.4 coordinator-realignment packet forces Zigbee
      nodes to change their PAN ID, denying service to the network.
    preconditions: >-
      Target runs an affected Silicon Labs Ember ZNet SDK (before 8.0.0) on an
      EFR32-class SoC, and the attacker can transmit the frame on the PAN's
      channel.
    summary: >-
      A CVE-tracked DoS in a specific, identifiable stack (Silicon Labs
      EmberZNet). Representative of why pinning the SoC and stack version at IG
      matters: an unpatched build can be matched to a known crash on inventory
      alone. Check the vendor advisory for the exact build in scope.
  - name: Zigbee Direct over Bluetooth Low Energy (expanded onboarding surface)
    refs:
      - csa-zigbee-direct
      - csa2023pro2023
    impact: >-
      Where Zigbee Direct is enabled, a nearby BLE device can reach the
      commissioning/control path without an 802.15.4 radio, widening the
      onboarding attack surface and pulling the BLE link-layer threat model into
      scope.
    preconditions: >-
      A device implementing Zigbee Direct (mandatory minimum support on R23
      coordinators) with the feature left enabled; BLE 4.0+ range to the device.
    summary: >-
      Zigbee Direct (part of Zigbee PRO 2023 / R23) lets BLE phones and tablets
      onboard and control Zigbee devices, protected by the R23 Dynamic Link Key
      (asymmetric crypto) and disableable via a control cluster. Identifying
      whether Zigbee Direct is present and enabled is an IG finding in itself.
references:
  - key: morgner2017touchlink
    title: 'Insecure to the Touch: Attacking ZigBee 3.0 via Touchlink Commissioning'
    authors: 'P. Morgner, S. Mattejat, Z. Benenson, C. Mueller, F. Armknecht'
    venue: ACM WiSec 2017
    year: 2017
    url: 'https://www.wim.uni-mannheim.de/media/Lehrstuehle/wim/ths/STAFF/mueller.christian/wisec2017_touchlink.pdf'
    type: paper
  - key: ronen2017nuclear
    title: 'IoT Goes Nuclear: Creating a ZigBee Chain Reaction'
    authors: "E. Ronen, C. O'Flynn, A. Shamir, A. Weingarten"
    venue: IEEE Symposium on Security and Privacy 2017
    year: 2017
    url: 'https://ieeexplore.ieee.org/document/7958578'
    type: paper
  - key: cve-2020-6007
    title: 'CVE-2020-6007: Philips Hue Bridge 2.X ZCL-string heap overflow (remote code execution)'
    venue: NVD
    year: 2020
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2020-6007'
    type: cve
  - key: checkpoint2020hue
    title: 'The Dark Side of Smart Lighting: how business and home networks can be hacked from a lightbulb'
    authors: Check Point Research
    venue: Check Point Blog
    year: 2020
    url: 'https://blog.checkpoint.com/security/the-dark-side-of-smart-lighting-check-point-research-shows-how-business-and-home-networks-can-be-hacked-from-a-lightbulb/'
    type: blog
  - key: zillner2015zigbee
    title: 'ZigBee Exploited: The Good, the Bad and the Ugly'
    authors: 'T. Zillner, S. Strobl (Cognosec)'
    venue: Black Hat USA 2015
    year: 2015
    url: 'https://blackhat.com/docs/us-15/materials/us-15-Zillner-ZigBee-Exploited-The-Good-The-Bad-And-The-Ugly.pdf'
    type: talk
  - key: cve-2024-3043
    title: 'CVE-2024-3043: Silicon Labs EmberZNet 802.15.4 coordinator-realignment PAN-ID denial of service'
    venue: NVD
    year: 2024
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2024-3043'
    type: cve
  - key: csa2023pro2023
    title: 'Zigbee PRO 2023 Improves Overall Security While Simplifying Experience (adds Dynamic Link Key, Device Interview, Trust Center Swap-Out, and sub-GHz operation)'
    authors: Connectivity Standards Alliance
    venue: CSA press release (PR Newswire)
    year: 2023
    url: 'https://www.prnewswire.com/news-releases/zigbee-pro-2023-improves-overall-security-while-simplifying-experience-301795113.html'
    type: blog
  - key: csa-zigbee-direct
    title: 'Zigbee Direct FAQ (BLE-based onboarding and control; R23 coordinator minimum support; Dynamic Link Key security model)'
    authors: Connectivity Standards Alliance
    venue: CSA-IoT
    year: 2023
    url: 'https://csa-iot.org/all-solutions/zigbee/zigbee-direct-faq/'
    type: blog
  - key: killerbee
    title: 'KillerBee: IEEE 802.15.4 / ZigBee Security Research Toolkit (zbstumbler stack-profile discovery, zbdsniff key extraction)'
    authors: River Loop Security (riverloopsec)
    venue: GitHub
    year: 2023
    url: 'https://github.com/riverloopsec/killerbee'
    type: tool
  - key: ieee802154-2020
    title: 'IEEE Std 802.15.4-2020: Low-Rate Wireless Networks (PHY/MAC, PAN ID and EUI-64 addressing, active/beacon scanning)'
    authors: IEEE 802.15 Working Group
    venue: IEEE Standards Association
    year: 2020
    url: 'https://standards.ieee.org/ieee/802.15.4/7029/'
    type: standard
tools:
  - killerbee
  - z3sec
  - cc2531
  - esp32c6-154-sniffer
bsam: []
resources:
  - RFSAM-RES-16
  - RFSAM-RES-17
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-22
---

## Mechanism

Zigbee is a stack, not a single thing, and the version and profile decide the attack surface, so identification comes first. The common layering is IEEE 802.15.4 MAC/PHY, then the Zigbee NWK (mesh routing), APS (application support) and ZCL/ZDO on top, with three device roles: Coordinator (also the Trust Center that hands out keys), Router and End Device [ieee802154-2020]. Security is AES-128-CCM* at the NWK and APS layers under a network key shared by the whole PAN, with a Trust Center link key gating how a device joins. The classic weakness is how that network key reaches a joining device: the specification requires support for an insecure initial key transport, and where the well-known default Trust Center link key 'ZigBeeAlliance09' is used, anyone who captured the join can recover the network key [zillner2015zigbee]. KillerBee's zbdsniff is the representative tool for that recovery [killerbee]. Identifying the join/security model (centralized with a default link key, centralized with per-device install codes, or distributed) therefore decides whether that whole exposure applies before any key is touched.

Profile matters just as much. Devices that carry Zigbee Light Link / touchlink commissioning (a procedure carried forward into Zigbee 3.0) inherit a touchlink preconfigured link key that leaked in March 2015 and a weak proximity check; Morgner et al. show that a single touchlink-capable device is enough to compromise a Zigbee 3.0 network, with takeover measured out to roughly 190 m for an active attacker despite the proximity intent [morgner2017touchlink]. Ronen et al. built the Philips Hue worm on the same class of weakness, extracting the global AES-CCM key Philips used to authenticate firmware (via a side channel) so that a single compromised bulb could spread a chain reaction over the air [ronen2017nuclear]. The vendor stack behind an identified SoC is itself a CVE-tracked surface: Check Point's CVE-2020-6007 is a heap-based buffer overflow in the Hue Bridge when it handles a long ZCL string during commissioning, giving remote code execution (CVSS 3.1 7.9) and a pivot from the mesh onto the IP network [cve-2020-6007] [checkpoint2020hue]. Pinning the radio SoC and stack version pays off directly: CVE-2024-3043, for example, is an unauthenticated 802.15.4 coordinator-realignment packet that forces nodes off their PAN ID (a denial of service) in Silicon Labs EmberZNet builds before 8.0.0 [cve-2024-3043], so an identified EFR32-class device on an unpatched stack can be matched to a known crash on inventory alone. Most of this SoC and stack identity is readable from the FCC ID and a teardown (Silicon Labs EFR32 / EM35x, TI CC253x / CC2538 / CC1352, NXP JN51xx, Espressif ESP32-C6), and the role, EUI-64, clusters and join model fall out the moment you watch a device join.

Two newer surfaces are worth identifying explicitly. Zigbee PRO 2023 (revision R23, released by the Connectivity Standards Alliance on 12 April 2023) adds sub-GHz operation (868 MHz in Europe, 900 MHz in North America) alongside stronger onboarding: a Dynamic Link Key based on public/private key pairing, a Device Interview step, and Trust Center Swap-Out [csa2023pro2023]. R23 also brings Zigbee Direct, which lets a Bluetooth Low Energy device (a phone, tablet or speaker) onboard and control a Zigbee device over BLE rather than 802.15.4; from R23 onward, coordinators must implement a minimum set of Zigbee Direct features, the feature uses the R23 Dynamic Link Key (asymmetric crypto), and it can be securely disabled via a control cluster [csa-zigbee-direct]. Identifying whether a target implements these, and whether Zigbee Direct is left enabled, is an IG finding in itself because Zigbee Direct pulls the BLE link-layer threat model into a Zigbee assessment.

> [!FLAG] "Zigbee 4.0" is used in the task title but is not an official Connectivity Standards Alliance version name. The sub-GHz operation and Zigbee Direct features described here belong to Zigbee PRO 2023 (specification revision R23) [csa2023pro2023] [csa-zigbee-direct]. Treat "Zigbee 4.0" as informal shorthand for R23 and confirm the exact revision claimed on the device under test.

> [!FLAG] Zigbee Direct threat model: the description here is drawn from the CSA FAQ and press release [csa-zigbee-direct] [csa2023pro2023], not from demonstrated published attack research, which is still emerging. Because the transport is BLE, assess the Zigbee Direct interface with the BLE controls as well; the specific GATT service/characteristics and any version-specific weaknesses should be confirmed against the Zigbee Direct specification for the build in scope.

## Procedure

Steps 1 and 4 are passive (teardown, listening). Steps 2, 3 and 5 transmit or probe and are authorised-testing-only: your own equipment or test devices, ideally in an RF-shielded setup, with explicit written permission. Do not probe networks you are not authorised to assess.

1. **Identify the SoC and stack from the FCC ID and teardown (passive, no RF).** Read the module/SoC markings and look up the FCC ID (for example on an FCC ID database) to pin the radio SoC and vendor stack: Silicon Labs EFR32 / EM35x (EmberZNet), TI CC253x / CC2538 / CC1352 (Z-Stack), NXP JN51xx, or Espressif ESP32-C6 (esp-zigbee-sdk). Record the vendor and, where visible, the stack/firmware version. This is the key you will cross-reference against vendor advisories and NVD in step 6.

2. **Active scan for the profile, channel and PAN (transmits).** Walk the 2.4 GHz channels and read the stack profile each PAN reports:
   ```bash
   zbstumbler
   ```
   Expected: one line per PAN, e.g. `New Network: PANID 0x1A62 Source 0x0000 Channel 15 Stack Profile: ZigBee PRO`. The Stack Profile field distinguishes ZigBee PRO from a Light Link / Home Automation profile; record the channel and 16-bit PAN ID. (zbstumbler transmits beacon requests; for a non-interfering survey, substitute the passive 802.15.4 survey in RFSAM-RES-16.)

3. **Probe for Zigbee Light Link / touchlink support (transmits).** Touchlink support is a decisive profile finding. Use Z3sec to scan for touchlink-responsive devices on a channel:
   ```bash
   z3sec_touchlink --channel 11 scan
   ```
   Expected: a list of devices that answer the touchlink Scan Request (with their responses), which confirms the device speaks ZLL / touchlink and therefore falls in the touchlink corpus [morgner2017touchlink]. A device that answers is identified as touchlink-capable; do not proceed to reset/takeover subcommands during identification.

   > [!FLAG] Z3sec is unmaintained since 2017; confirm it builds and verify the exact subcommand and flag names with `z3sec_touchlink --help` before field use (the `--channel` and `scan` syntax above should be checked against the installed version).

4. **Watch a join to confirm role, identity and join model (passive capture).** Capture a device joining with an 802.15.4 sniffer into Wireshark (RFSAM-RES-16); power-cycle or re-pair the target to force a fresh join. In the capture, read:
   - the device **role** (Coordinator / Router / End Device) and its **EUI-64** and short address from the NWK/MAC headers;
   - the **ManufacturerName** (ZCL Basic cluster attribute 0x0004) and **ModelIdentifier** (0x0005), which identify the product once the upper layers are readable;
   - whether the network key is transported in an **APS Transport-Key** command, and whether it decrypts under the default Trust Center link key, which tells you the join/security model. In Wireshark, filter for the APS Transport-Key command:
   ```text
   zbee_aps.cmd.id == 0x05
   ```
   Expected: presence of a Transport-Key frame that Wireshark (or zbdsniff) can decrypt under 'ZigBeeAlliance09' indicates the default-link-key join model and the network-key-disclosure exposure (the recovery itself is RFSAM-RES-17); absence (install-code or Dynamic Link Key joining) indicates a hardened model.

5. **Check for sub-GHz operation and a Zigbee Direct (BLE) interface.** If the teardown or FCC ID shows sub-GHz capability, note the band (868 MHz Europe, 900 MHz North America) for the R23 sub-GHz profile [csa2023pro2023]. Separately, scan for a Bluetooth Low Energy interface the device exposes for Zigbee Direct onboarding (any BLE scanner, e.g. a generic LE scan):
   ```bash
   bluetoothctl scan on
   ```
   Expected: if the device advertises a BLE onboarding/Zigbee Direct interface, it appears as an LE peripheral; record that Zigbee Direct is present and whether it is left enabled [csa-zigbee-direct]. Assess that interface with the BLE controls as well.

6. **Cross-reference and record exposure.** Map the identified SoC, stack version, profile and join model to the corpus: touchlink support to the touchlink class [morgner2017touchlink] [ronen2017nuclear]; a default-link-key join to the network-key-disclosure class [zillner2015zigbee] [killerbee]; the vendor stack to its advisories and NVD (for example the Hue bridge RCE [cve-2020-6007] [checkpoint2020hue] or the EmberZNet DoS [cve-2024-3043]); and any Zigbee Direct interface to the BLE threat model [csa-zigbee-direct]. Flag any unpatched stack version matched to a known finding as exploitable on inventory alone. Treat these corpora as representative, not exhaustive: confirm against current vendor advisories for the exact SoC and build in scope.

## Field case

Illustrative walkthrough; substitute the values you capture, and do not treat the bracketed placeholders as findings until measured. Working a mains-powered smart bulb in an authorised lab, the inventory runs before any capture. The teardown and FCC ID (step 1) identify the radio SoC and vendor stack; an active scan (step 2) reports the stack profile, channel and PAN ID; and a touchlink probe (step 3) tells you whether the bulb answers a touchlink Scan Request. If the bulb is touchlink-responsive, then on identification alone it falls within the touchlink corpus [morgner2017touchlink] and, for the Hue family specifically, the worm-and-firmware class [ronen2017nuclear], so the engagement is reframed around those known findings rather than starting from blind probing. Watching a join (step 4) then confirms the role, EUI-64 and clusters, and whether the network key is transported under the default Trust Center link key.

Recorded per engagement from the actual unit under test:

- Radio SoC / vendor stack (from FCC ID + teardown): [FILL: e.g. Silicon Labs EFR32 / EmberZNet, or TI CC2538 / Z-Stack]
- Stack version / firmware (if readable): [FILL: version string]
- Stack profile (from zbstumbler): [FILL: ZigBee PRO / Light Link / Home Automation]
- Channel and PAN ID: [FILL: channel, 0xPANID]
- Touchlink-responsive (step 3): [FILL: yes / no]
- Join / security model (step 4): [FILL: default link key / install code / Dynamic Link Key]
- Sub-GHz and Zigbee Direct (step 5): [FILL: present/enabled or not]
- Verdict: [FILL: which corpus entries apply and whether the identified build is within a published exposure window]

The bracketed values must come from the unit under test; do not cite a specific SoC, version, PAN ID or verdict until measured.

## Remediation

**Developer (stack / SoC vendors).** Do not rely on the well-known default Trust Center link key; support and prefer per-device install codes and the R23 Dynamic Link Key (asymmetric onboarding) [csa2023pro2023]. Retire touchlink commissioning in new products, exactly as Morgner et al. recommend, since the touchlink preconfigured key is leaked and the proximity check is weak [morgner2017touchlink]. Bounds-check length-prefixed ZCL fields: the Hue bridge RCE was a missing check on a ZCL string during commissioning [cve-2020-6007]. Validate unauthenticated MAC/NWK control frames to close the coordinator-realignment DoS class [cve-2024-3043]. Where Zigbee Direct is implemented, keep it disableable via its control cluster and follow the R23 security model [csa-zigbee-direct].

**Integrator.** Choose the SoC and stack with its advisory history in view and ship a current, patched build; track the identified SoC against its vendor bulletins and NVD. Commission with install codes or Dynamic Link Key rather than the default link key, disable touchlink where it is not required, and disable Zigbee Direct where BLE-based onboarding is not wanted [csa-zigbee-direct]. Where the sub-GHz (R23) bands are in use, inventory them as part of the attack surface, not only 2.4 GHz [csa2023pro2023].

**Operator (defenders / assessors).** Inventory first: record the radio SoC, stack and version, the role, the profile (including touchlink and Zigbee Direct), and the join/security model, then match each against the corpora here and current advisories. Flag an unpatched stack matched to a known finding, a touchlink-capable device, or a default-link-key join, as high-risk on inventory alone. Any step beyond passive inventory (active scanning, touchlink probing, forcing a rejoin) is authorised-testing-only: your own equipment or test devices, RF shielding, explicit permission. There is no BSAM Zigbee control to defer to; this cross-reference, including the BLE-transported Zigbee Direct surface, is RFSAM's domain.
