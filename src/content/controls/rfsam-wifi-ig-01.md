---
id: RFSAM-WIFI-IG-01
title: Identify the AP/client, chipset and vulnerability corpus
protocol: WIFI
layer: IG
criticality: info
applicability:
  - Wi-Fi
deferred: false
objective: >-
  Assess the device, chipset, standard (Wi-Fi 6/6E/7) and known-CVE exposure
  before RF work: establish which radio and firmware the access point or client
  runs, which 802.11 generation and bands it speaks, how it secures itself, and
  which representative Wi-Fi vulnerability classes apply, all from passive
  observation plus the device label.
intro: >-
  Before any capture or active test, fingerprint the target from the beacons it
  already broadcasts and the FCC ID on its label: chipset and firmware, Wi-Fi
  generation and bands, security mode and cipher, and whether legacy weak points
  (WEP, WPS) are switched on. That profile is what maps the device to the
  representative corpus of Wi-Fi vulnerabilities (KRACK, FragAttacks,
  Dragonblood, Kr00k, WPS PIN recovery) so later layers target the right checks.
prerequisites:
  hardware:
    - 'A monitor-mode-capable adapter for passive beacon capture (ALFA AWUS036ACH / RTL8812AU for 2.4/5 GHz; a Wi-Fi 6E-capable radio for 6 GHz) or a pocket ESP32 scanner (Minino, ESP32 Marauder) for a quick 2.4 GHz survey'
  software:
    - 'airodump-ng (aircrack-ng), Kismet and Wireshark/tshark for beacon and information-element decoding'
  signal:
    freq: '2.4 GHz (2.400 to 2.4835 GHz), 5 GHz (UNII, ~5.15 to 5.85 GHz), 6 GHz (5.925 to 7.125 GHz, Wi-Fi 6E/7)'
    bandwidth: '20/40/80/160 MHz (320 MHz in Wi-Fi 7)'
    modulation: 'DSSS/CCK (legacy 802.11b), OFDM (a/g/n/ac), OFDMA (ax = Wi-Fi 6/6E), with 4096-QAM in be (Wi-Fi 7)'
  skill: intermediate
attacks:
  - name: KRACK (key reinstallation)
    cve:
      - CVE-2017-13077
    refs:
      - vanhoef2017krack
      - cve-2017-13077
    impact: Replay, decryption and in some configurations forging of frames on a WPA/WPA2 link by reinstalling an already-in-use key.
    preconditions: A WPA/WPA2 client or AP whose 802.11 supplicant/authenticator is unpatched against the 4-way, group-key or Fast BSS Transition handshake reinstallation.
    summary: >-
      Forces reinstallation of the Pairwise Transient Key during the 4-way
      handshake, resetting nonces and replay counters. Affects the WPA2 protocol
      itself, so the exposure is read from the security mode plus the client and
      AP patch level, not from any single vendor.
  - name: FragAttacks (aggregation and fragmentation design flaws)
    cve:
      - CVE-2020-24588
      - CVE-2020-26145
    refs:
      - vanhoef2021frag
      - cve-2020-24588
      - cve-2020-26145
    impact: Injection of arbitrary plaintext frames and, with implementation bugs, exfiltration of data, independent of the configured encryption.
    preconditions: A device that accepts non-SSP A-MSDU frames or processes plaintext broadcast fragments as full frames; several flaws are design-level and affect WEP through WPA3.
    summary: >-
      A family of 802.11 design and implementation flaws in frame aggregation
      and fragmentation. Because the design flaws span every protection
      generation, the standard and patch level matter more than the cipher.
  - name: Dragonblood (WPA3-SAE side channels)
    cve:
      - CVE-2019-9494
    refs:
      - vanhoef2020dragonblood
      - cve-2019-9494
    impact: Recovery of the WPA3-SAE / EAP-pwd password via timing and cache side channels and downgrade/denial-of-service paths against the Dragonfly handshake.
    preconditions: A WPA3-SAE (or transition-mode) network whose hostapd/wpa_supplicant SAE implementation predates the hardened versions, or a device that allows WPA2 downgrade.
    summary: >-
      Side-channel and downgrade weaknesses in the Dragonfly handshake used by
      WPA3-SAE. Relevant once the beacon advertises SAE, especially in WPA2/WPA3
      transition mode.
  - name: Kr00k (zero-key disassociation encryption)
    cve:
      - CVE-2019-15126
    refs:
      - cve-2019-15126
    impact: Decryption of a limited set of buffered frames that a vulnerable WLAN chip encrypts with an all-zero temporal key after a disassociation.
    preconditions: A client or AP using an affected Broadcom or Cypress FullMAC Wi-Fi chip; triggered by forcing a disassociation.
    summary: >-
      A chip-level flaw that encrypts leftover buffered data with an all-zero
      key after disassociation. This is the clearest case where the chipset
      identification in this control, not the configured security mode, decides
      exposure.
  - name: WPS PIN recovery
    refs:
      - viehboeck2011wps
    impact: Recovery of the WPA/WPA2 passphrase by attacking the 8-digit WPS registrar PIN, bypassing passphrase strength entirely.
    preconditions: An AP with WPS enabled and the external-registrar PIN method unpatched (online brute force, or the offline Pixie-Dust variant on weak nonce generation).
    summary: >-
      The WPS PIN is validated in two halves, cutting the effective space to
      about 11,000 attempts. Whether WPS is advertised in the beacon is the
      single most useful legacy flag this control records.
references:
  - key: ieee80211-2020
    title: 'IEEE Std 802.11-2020, Part 11: Wireless LAN Medium Access Control (MAC) and Physical Layer (PHY) Specifications'
    venue: IEEE
    year: 2020
    url: 'https://standards.ieee.org/ieee/802.11/7028/'
    type: standard
  - key: wifialliance-wifi7
    title: Wi-Fi CERTIFIED 7 (generations, bands and 320 MHz channels)
    authors: Wi-Fi Alliance
    venue: Wi-Fi Alliance
    year: 2024
    url: 'https://www.wi-fi.org/discover-wi-fi/wi-fi-certified-7'
    type: spec
  - key: vanhoef2017krack
    title: 'Key Reinstallation Attacks: Forcing Nonce Reuse in WPA2'
    authors: M. Vanhoef, F. Piessens
    venue: ACM CCS 2017
    year: 2017
    url: 'https://www.krackattacks.com/'
    type: paper
  - key: cve-2017-13077
    title: 'CVE-2017-13077: reinstallation of the pairwise key in the WPA/WPA2 4-way handshake'
    venue: NVD
    year: 2017
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2017-13077'
    type: cve
  - key: vanhoef2021frag
    title: 'Fragment and Forge: Breaking Wi-Fi Through Frame Aggregation and Fragmentation'
    authors: M. Vanhoef
    venue: USENIX Security 2021
    year: 2021
    url: 'https://www.fragattacks.com/'
    type: paper
  - key: cve-2020-24588
    title: 'CVE-2020-24588: 802.11 A-MSDU flag not authenticated (aggregation attack)'
    venue: NVD
    year: 2021
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2020-24588'
    type: cve
  - key: cve-2020-26145
    title: 'CVE-2020-26145: plaintext broadcast fragments accepted as full frames'
    venue: NVD
    year: 2021
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2020-26145'
    type: cve
  - key: vanhoef2020dragonblood
    title: 'Dragonblood: Analyzing the Dragonfly Handshake of WPA3 and EAP-pwd'
    authors: M. Vanhoef, E. Ronen
    venue: IEEE Symposium on Security and Privacy (SP) 2020
    year: 2020
    url: 'https://wpa3.mathyvanhoef.com/'
    type: paper
  - key: cve-2019-9494
    title: 'CVE-2019-9494: SAE side-channel (timing/cache) in hostapd and wpa_supplicant'
    venue: NVD
    year: 2019
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2019-9494'
    type: cve
  - key: cve-2019-15126
    title: 'CVE-2019-15126 (Kr00k): improper layer-2 encryption with an all-zero key on Broadcom/Cypress Wi-Fi'
    venue: NVD
    year: 2020
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2019-15126'
    type: cve
  - key: viehboeck2011wps
    title: Brute forcing Wi-Fi Protected Setup
    authors: S. Viehboeck
    year: 2011
    url: 'https://sviehb.wordpress.com/wp-content/uploads/2011/12/viehboeck_wps.pdf'
    type: paper
tools:
  - kismet
  - aircrack-ng
  - wireshark
  - minino
  - esp32-marauder
bsam: []
resources:
  - RFSAM-RES-11
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-22
---

## Mechanism

Wi-Fi gives away most of its own profile for free. An access point beacons about ten times a second, and each beacon is a management frame whose tagged information elements carry the SSID, the supported rates, the HT/VHT/HE/EHT capability elements (which reveal the 802.11 generation: 802.11n, ac, ax = Wi-Fi 6/6E, be = Wi-Fi 7), the RSN or WPA information element (the security mode and pairwise/group cipher), and, when present, the WPS information element with its configuration state (ieee80211-2020). None of this requires associating or decrypting, so the entire fingerprint is readable passively by parking a monitor-mode adapter on the right channel. The generation labels and the band plan (2.4, 5 and the 6 GHz band introduced with Wi-Fi 6E, with 320 MHz channels in Wi-Fi 7) follow the Wi-Fi Alliance generational scheme (wifialliance-wifi7).

Two identifiers anchor the device to a physical part. The BSSID is a MAC address whose first 24 bits are an Organizationally Unique Identifier administered under IEEE 802, so they resolve to the vendor of the radio interface (ieee80211-2020). The FCC ID printed on the device label resolves, through the FCC equipment-authorization record, to the internal photos and test reports that name the actual Wi-Fi chipset and module. Chipset and firmware matter because a meaningful part of the Wi-Fi risk surface is implementation-specific rather than protocol-specific.

The point of fingerprinting is to map the device onto a representative corpus of Wi-Fi weaknesses, then let the later layers confirm which still apply (treat this list as a starting set and check current vendor advisories, not as exhaustive). KRACK reinstalls an already-used key during the WPA2 handshakes, so it tracks the security mode and the client/AP patch level rather than any one vendor (vanhoef2017krack, cve-2017-13077). FragAttacks is a family of aggregation and fragmentation flaws, several of them design-level, that reach from WEP through WPA3, so the standard and patch level weigh more than the cipher (vanhoef2021frag, cve-2020-24588, cve-2020-26145). Dragonblood is a set of side-channel and downgrade weaknesses in the Dragonfly handshake, relevant once a beacon advertises WPA3-SAE, and more so in WPA2/WPA3 transition mode (vanhoef2020dragonblood, cve-2019-9494). Kr00k is the clearest chipset case: affected Broadcom and Cypress parts encrypt buffered frames with an all-zero key after a disassociation, so exposure follows the silicon, not the configured security (cve-2019-15126). WPS PIN recovery sidesteps passphrase strength entirely by attacking the 8-digit registrar PIN, which the protocol validates in two halves; whether WPS is advertised is therefore one of the most useful flags to record here (viehboeck2011wps).

> [!FLAG] FCC ID to chipset lookup: the FCC OET Equipment Authorization Search (https://apps.fcc.gov/oetcf/eas/reports/GenericSearch.cfm) and the FCC ID page (https://www.fcc.gov/oet/ea/fccid) both refused automated fetches during research (HTTP 403), so the exact lookup workflow and current URL should be reconfirmed in a browser; third-party mirrors exist but were not verified.

> [!FLAG] Kr00k affected-part list: CVE-2019-15126 names Broadcom Wi-Fi client devices; the broader "Broadcom and Cypress FullMAC" attribution and device count come from ESET's disclosure, whose original write-up (welivesecurity.com) now redirects and was not re-read, so confirm the exact affected-chip list against the vendor advisory before relying on it.

> [!FLAG] WPS reference metadata: the Viehboeck 2011 PDF URL resolves and is the WPS brute-force document, but its title/author could not be extracted from the binary stream programmatically; the "about 11,000 attempts" figure is the well-known consequence of the split-PIN check and should be re-read from the PDF body during review.

## Procedure

All steps here are passive observation of frames the network already transmits; no association, injection or decryption is performed. Even so, run only against equipment you own or are explicitly authorised to test, and note that any step which would force a device to reveal a hidden SSID by provoking a reassociation is an active step and is out of scope for this control.

1. Read the device label and record the FCC ID, then look it up in the FCC equipment-authorization record to identify the Wi-Fi chipset and module (see the flag above on the lookup URL). Record the model and visible firmware/build string if the management UI exposes one.

2. Put the adapter into monitor mode and start a passive, channel-hopping survey across the bands the target may use (RFSAM-RES-11). airodump-ng gives a live table of every AP and client in range:
   ```bash
   sudo airmon-ng start wlan0
   sudo airodump-ng --band abg wlan0mon
   ```
   Read the columns: `BSSID` (the AP MAC, OUI resolves the vendor), `CH` (channel), `ENC` / `CIPHER` / `AUTH` (security mode and cipher, e.g. `WPA2 CCMP PSK`, `WPA3 SAE`, `OPN`, `WEP`), `ESSID` (blank or `<length>` for a hidden SSID), and the `STATION` rows for associated clients and their probe requests. For a no-laptop 2.4 GHz survey the Minino or ESP32 Marauder list the same AP/client/security summary standalone.

3. Capture a few beacons from the target BSSID to a file for element-level decode:
   ```bash
   sudo airodump-ng --bssid AA:BB:CC:DD:EE:FF -c 36 -w target --output-format pcapng wlan0mon
   ```
   Kismet can do the same survey-plus-logged-capture in one artefact.

4. Open the capture in Wireshark (or tshark) and read one beacon's tagged parameters to pin the generation and security precisely:
   ```bash
   tshark -r target-01.pcapng -Y "wlan.fc.type_subtype==0x08" -V -c 1
   ```
   In the tagged parameters, the presence of an `HT Capabilities` tag implies 802.11n, `VHT Capabilities` implies 802.11ac, an `HE Capabilities` tag implies 802.11ax (Wi-Fi 6/6E), and an `EHT Capabilities` tag implies 802.11be (Wi-Fi 7). The `RSN Information` element lists the AKM suites (PSK, SAE, 802.1X, OWE) and the pairwise/group ciphers (TKIP vs CCMP/GCMP); its absence with no WPA IE means an open network, and a WEP-only beacon is flagged by the Privacy capability bit without an RSN/WPA IE.

5. Check for the WPS information element in the same beacon (Wireshark shows it as a Microsoft/WPS vendor-specific tag with a `Wi-Fi Protected Setup State` field):
   ```bash
   tshark -r target-01.pcapng -Y "wps.wifi_protected_setup_state" -T fields -e wlan.bssid -e wps.wifi_protected_setup_state
   ```
   A configured-and-enabled WPS state is the single most useful legacy weak-point flag to record.

6. Resolve the BSSID OUI to a vendor. Wireshark annotates the address inline from its bundled manufacturer database; airodump-ng does the same when its OUI file is present. This plus the FCC-ID chipset gives the radio vendor and the host vendor, which can differ.

7. Cross-reference the collected profile (chipset, 802.11 generation, security mode and cipher, WPS state, patch/firmware string) against the representative corpus in this control and against current vendor advisories, and carry the resulting candidate list into the SP/LL/CR layers for confirmation.

## Field case

Illustrative profile of a consumer access point assessed on an authorised engagement (values shown as placeholders where real captured data would go):

- Label: FCC ID `[FILL: FCC ID from the device label]`, which the FCC record resolved to chipset `[FILL: chipset / module from the internal photos or test report]`.
- Survey (airodump-ng): BSSID `[FILL: AA:BB:CC:DD:EE:FF]` on channel `[FILL: channel]`, OUI resolved to `[FILL: radio vendor]`, ESSID `[FILL: SSID or hidden]`.
- Beacon decode (Wireshark): `HE Capabilities` tag present and no `EHT Capabilities` tag, so the AP is Wi-Fi 6 (802.11ax) and not Wi-Fi 7. RSN Information advertised AKM `[FILL: e.g. PSK (WPA2) / SAE (WPA3)]` with pairwise cipher `[FILL: CCMP]`.
- WPS: `Wi-Fi Protected Setup State = [FILL: configured/enabled or not advertised]`.
- Associated clients: `[FILL: count]` stations, probe requests revealing prior networks `[FILL: observed SSIDs]`.
- Corpus mapping: WPA2-PSK plus an unconfirmed patch level flags KRACK and the FragAttacks design flaws as candidates; the Wi-Fi 6 generation and the `[FILL: chipset]` silicon set the Kr00k and vendor-advisory checks; WPS `[FILL: state]` sets (or clears) the WPS PIN candidate. None of these is confirmed at IG; each is handed down for testing at the appropriate layer.

## Remediation

- **Developer / vendor:** ship and keep current the supplicant and authenticator fixes for the handshake-reinstallation (KRACK) and SAE side-channel (Dragonblood) classes, and the chip-firmware fix for the Kr00k zero-key flaw (vanhoef2017krack, vanhoef2020dragonblood, cve-2019-15126). Minimise what the beacon volunteers: do not advertise WPS unless it is in use, and prefer WPA3-SAE or at least WPA2-CCMP with Protected Management Frames over TKIP and WEP (ieee80211-2020).
- **Integrator:** select modules whose Wi-Fi chipset still receives firmware updates, record the FCC ID and chipset in the bill of materials so the Kr00k-style chipset dependency is auditable, and disable WPS and any WPA2/WPA3 transition mode that is not required, since transition mode widens the Dragonblood and downgrade surface (vanhoef2020dragonblood).
- **Operator:** turn off WPS on deployed APs (viehboeck2011wps), retire WEP and TKIP, patch client and AP firmware so the KRACK and FragAttacks fixes are present (vanhoef2021frag), and prefer WPA3-SAE where every client supports it. Treat a hidden SSID as obfuscation, not a control; it does not remove the device from a passive survey.
