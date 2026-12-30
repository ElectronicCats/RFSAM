---
id: RFSAM-WIFI-AP-01
title: Captive portal and upper-layer exposure
protocol: WIFI
layer: AP
criticality: high
applicability:
  - Wi-Fi
deferred: false
objective: >-
  Determine what a Wi-Fi client trusts above the link once it associates: the
  captive portal it submits to, the onboarding or provisioning exchange it
  accepts, and the upper-layer flows an on-path attacker can read or alter after
  luring it onto a rogue access point.
intro: >-
  The link may be sound and the client still exposed. Above association sit
  three trust surfaces: the captive portal (a page served by an unauthenticated
  network), the onboarding exchange (Wi-Fi Easy Connect / DPP), and the
  app-layer traffic reachable once a client is coerced onto a clone of its
  network. This control deepens the Wi-Fi Wayfinder AP step (wifiphisher,
  eaphammer, hostapd-mana, bettercap): clone the SSID, move the client over, and
  test what it will hand you after it joins.
prerequisites:
  hardware:
    - 'A monitor-mode and injection capable adapter (ALFA AWUS036ACH / RTL8812AU) to run the rogue AP and move clients over, or an ESP32 handheld (Marauder) for a 2.4 GHz field portal'
  software:
    - 'wifiphisher (rogue AP + captive portal), eaphammer and hostapd-mana (Enterprise EAP capture), bettercap (post-association MITM); wpa_supplicant / hostapd for any DPP onboarding check'
  signal:
    freq: '2.4 GHz (2.400 to 2.4835 GHz), 5 GHz (UNII bands), 6 GHz (5.925 to 7.125 GHz, Wi-Fi 6E/7)'
    bandwidth: '20 / 40 / 80 / 160 MHz channels (320 MHz in Wi-Fi 7)'
    modulation: 'OFDM / OFDMA (DSSS on legacy 802.11b)'
  skill: advanced
attacks:
  - name: Evil-twin captive portal credential harvest
    refs:
      - wifiphisher
      - kimura2024mitp
    impact: Capture of the Wi-Fi passphrase and any web or portal credentials the user submits to the cloned network.
    preconditions: The client can be coerced onto a rogue SSID (deauth plus evil twin at the AT layer), and it trusts a portal page served by an unauthenticated network.
    summary: >-
      A rogue AP clones the target SSID and presents a believable captive-portal
      page (firmware upgrade, OAuth login, plugin update) to harvest the
      passphrase or web credentials after the client associates.
  - name: Enterprise EAP server impersonation and GTC downgrade
    refs:
      - eaphammer
      - hostapdMana
      - solstice2019eap
    impact: Capture of RADIUS / directory credentials, in plaintext where EAP-GTC is accepted, or as an MSCHAPv2 challenge and response for offline cracking.
    preconditions: The network is WPA-Enterprise (802.1X/EAP) and the supplicant does not validate the RADIUS server certificate, so it authenticates to a hostile AP and RADIUS.
    summary: >-
      A hostile AP plus RADIUS lures an Enterprise client and offers a weak inner
      method (EAP-GTC) inside the TLS tunnel so the password is sent in
      cleartext, or captures the MSCHAPv2 exchange to crack offline.
  - name: Man-in-the-Portal TLS stripping
    refs:
      - kimura2024mitp
    impact: An on-path position that disables SSL/TLS for the victim, allowing eavesdropping and tampering of upper-layer traffic.
    preconditions: The client is behind a captive portal and follows the portal's post-authentication redirect.
    summary: >-
      Abuses the captive portal's post-login redirect to reach an on-path
      position and silently disable SSL/TLS, demonstrated against five
      commercial wireless devices.
  - name: DPP GAS pre-association denial of service
    cve:
      - CVE-2026-149800
    refs:
      - cve-2026-149800
      - wifiEasyConnect
    impact: An unauthenticated attacker in Wi-Fi range crashes the AP or P2P group owner with a single frame, cutting station connectivity (availability).
    preconditions: The target runs wpa_supplicant 2.9 before 2.12.1 built with CONFIG_DPP2 in AP or P2P group-owner mode.
    summary: >-
      A single pre-association Public Action frame carrying a DPP (Wi-Fi Easy
      Connect) GAS Initial Request hits a NULL pointer dereference in
      hostapd_dpp_gas_req_handler() and terminates the AP, showing the
      onboarding path is reachable before association.
  - name: Post-association MITM
    refs:
      - bettercap
    impact: Read and alter the client's app-layer flows (ARP/DNS spoofing, HTTP(S) proxy) once it shares the attacker's layer 2.
    preconditions: The client has associated to the attacker's network or otherwise shares a layer-2 segment with the attacker.
    summary: >-
      Once the client is on the network, spoof ARP and DNS and proxy its traffic
      to inspect and tamper with the flows it trusts above the link.
references:
  - key: rfc8908
    title: 'RFC 8908: Captive Portal API'
    authors: T. Pauly, D. Thakore
    venue: IETF
    year: 2020
    url: 'https://datatracker.ietf.org/doc/html/rfc8908'
    type: spec
  - key: rfc8910
    title: 'RFC 8910: Captive-Portal Identification in DHCP and Router Advertisements (RAs)'
    authors: W. Kumari, E. Kline
    venue: IETF
    year: 2020
    url: 'https://www.rfc-editor.org/rfc/rfc8910.html'
    type: spec
  - key: wifiEasyConnect
    title: Wi-Fi Easy Connect (Device Provisioning Protocol, DPP)
    authors: Wi-Fi Alliance
    venue: Wi-Fi Alliance
    url: 'https://www.wi-fi.org/discover-wi-fi/wi-fi-easy-connect'
    type: standard
  - key: cve-2026-149800
    title: 'CVE-2026-149800: wpa_supplicant DPP GAS NULL pointer dereference (CONFIG_DPP2)'
    venue: NVD
    year: 2026
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2026-149800'
    type: cve
  - key: kimura2024mitp
    title: 'Man-in-the-Portal: Breaking SSL/TLS Silently Abusing Captive Portal'
    authors: 'K. Kimura, H. Kuzuno, Y. Shiraishi, M. Morii'
    venue: Journal of Information Processing, Vol. 32
    year: 2024
    url: 'https://www.jstage.jst.go.jp/article/ipsjjip/32/0/32_1066/_article'
    type: paper
  - key: solstice2019eap
    title: Dangerous Templates, Pt. 1 (EAP downgrade and GTC downgrade attacks)
    authors: G. Chatelain (s0lst1c3)
    venue: s0lst1c3.github.io
    year: 2019
    url: 'https://github.com/s0lst1c3/s0lst1c3.github.io/blob/master/_posts/2019-09-10-eap-downgrade-attacks.md'
    type: blog
  - key: wifiphisher
    title: 'wifiphisher: The Rogue Access Point Framework'
    authors: wifiphisher
    venue: GitHub
    url: 'https://github.com/wifiphisher/wifiphisher'
    type: tool
  - key: eaphammer
    title: 'eaphammer: Targeted evil twin attacks against WPA2-Enterprise networks'
    authors: G. Chatelain (s0lst1c3)
    venue: GitHub
    url: 'https://github.com/s0lst1c3/eaphammer'
    type: tool
  - key: hostapdMana
    title: "hostapd-mana: SensePost's modified hostapd for Wi-Fi attacks"
    authors: SensePost
    venue: GitHub
    url: 'https://github.com/sensepost/hostapd-mana'
    type: tool
  - key: bettercap
    title: 'bettercap: Swiss Army knife for network reconnaissance and MITM'
    authors: bettercap
    venue: GitHub
    url: 'https://github.com/bettercap/bettercap'
    type: tool
tools:
  - wifiphisher
  - eaphammer
  - hostapd-mana
  - bettercap
  - esp32-marauder
bsam: []
resources:
  - RFSAM-RES-11
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-22
---
## Mechanism

The AP layer is not the air, it is everything a client trusts once it is on a network. A sound link (WPA2 or WPA3, PMF enabled) says nothing about whether the client will submit its password to a cloned portal, authenticate to a hostile RADIUS, or follow a portal redirect into an on-path attacker. Three trust surfaces sit above association.

**The captive portal.** A captive portal is, by construction, a page served to a client by a network it has not yet authenticated. RFC 8908 standardises the modern Captive Portal API (a JSON `application/captive+json` document with `captive`, `user-portal-url` and `venue-info-url` fields, served over TLS), and RFC 8910 defines how a client learns the API endpoint URI (DHCPv4 option 114, DHCPv6 option 103, IPv6 Router Advertisement option 37) (rfc8908, rfc8910). Many deployments still predate this and rely on intercepting plain HTTP and redirecting, which trains users to accept a login page from an unauthenticated network. The Man-in-the-Portal work abuses the portal's post-authentication redirect to reach an on-path position and disable SSL/TLS, tested against five commercial wireless devices (kimura2024mitp). Evil-twin frameworks weaponise the same trust: clone the SSID, move the client over with a deauth at the AT layer (RFSAM-RES-11), then present a believable portal (firmware upgrade, OAuth login, plugin update) to harvest the Wi-Fi passphrase or web credentials (wifiphisher).

**Onboarding and provisioning (DPP).** Wi-Fi Easy Connect provisions devices, including those with no rich interface, by scanning a QR code, tapping an NFC tag, or downloading device information from the cloud, using public-key cryptography (wifiEasyConnect). The provisioning exchange is itself a trust surface and it is reachable early: CVE-2026-149800 is a NULL pointer dereference in `hostapd_dpp_gas_req_handler()` in wpa_supplicant 2.9 before 2.12.1 built with CONFIG_DPP2, letting an unauthenticated attacker in range send a single pre-association Public Action frame carrying a DPP GAS Initial Request to crash the AP or P2P group owner (CVSS 4.0 base 7.1, CVSS 3.1 base 6.5; availability only) (cve-2026-149800). It is a denial of service, not a takeover, but it shows the onboarding and GAS path answers before any association.

**Enterprise EAP.** On WPA-Enterprise (802.1X/EAP) the client submits credentials to a RADIUS server reached through the AP, and its trust anchor is the RADIUS server certificate. Where the supplicant does not validate that certificate, a rogue AP plus RADIUS (hostapd-mana, the engine under eaphammer) lures the client and captures the EAP exchange. An inner-method downgrade offers EAP-GTC inside the TLS tunnel, which, unlike MSCHAPv2, carries the password in cleartext because it has no peer challenge; where MSCHAPv2 is kept, the captured challenge and response are cracked offline (solstice2019eap, eaphammer).

**Post-association reach.** Once the client is on the attacker's network, or otherwise shares a layer-2 segment, ARP and DNS spoofing plus an HTTP(S) proxy let the attacker inspect and tamper with the app-layer flows the client trusts above the link (bettercap).

> [!FLAG] Enterprise server-certificate validation as the precondition: this is the well-established reason the Enterprise evil twin works, but the cited write-up (solstice2019eap) focuses on disabling weak inner methods (EAP-GTC, EAP-PAP) and recommending EAP-TLS, and does not itself spell out the client-side certificate-validation precondition. A reviewer should pin that precondition to a primary source (for example wpa_supplicant `ca_cert` / `domain_match` documentation).

> [!FLAG] Man-in-the-Portal mechanism: summarised from the paper's abstract and landing page (kimura2024mitp), not the full text. The exact redirect-to-TLS-strip steps and the five tested devices should be confirmed against the full PDF before promotion.

> [!FLAG] CVE-2026-149800 was confirmed from the authoritative CVE Record (VulnCheck CNA, cveawg.mitre.org) because the NVD page is rendered client-side and did not return its text to an automated fetch; a reviewer should eyeball the NVD page itself and the git.w1.fi fix commit.

## Procedure

Authorised testing only throughout: use your own SSIDs, test accounts and devices, with explicit written permission, and prefer an RF-shielded space for every transmit step so you do not capture or disrupt third parties.

1. Enumerate the trust surface passively first. From the survey and capture at the LL layer (RFSAM-RES-11), read the target's security mode (Open, WPA2/WPA3-PSK, WPA-Enterprise, OWE), whether a captive portal is present, and whether the network advertises Wi-Fi Easy Connect / DPP onboarding. This decides which of the steps below apply.

2. Captive-portal evil twin (PSK or Open networks). Stand up a rogue AP that clones the SSID and serves a phishing portal, then observe what the client submits:
   ```bash
   wifiphisher --essid "FREE WI-FI" -p oauth-login -kB
   ```
   A firmware-upgrade pretext that also grabs the handshake for passphrase confirmation:
   ```bash
   wifiphisher -aI wlan0 -jI wlan4 -p firmware-upgrade --handshake-capture handshake.pcap
   ```
   Expected: when a lured client associates and loads the portal, wifiphisher logs the submitted credentials to its console. Record whether the client's OS captive-portal mini-browser warned about the page or accepted it silently.

3. Enterprise EAP capture (WPA-Enterprise only). Generate a server certificate, then run a hostile AP and RADIUS and read the captured credentials:
   ```bash
   ./eaphammer --cert-wizard
   ./eaphammer -i wlan0 --channel 4 --auth wpa-eap --essid CorpWifi --creds
   ```
   Expected: a supplicant that does not validate the server certificate authenticates to the hostile AP; eaphammer prints the captured EAP identity and the MSCHAPv2 challenge and response (crack offline with hashcat mode 5500/22000) or, where the client accepts the offered EAP-GTC inner method, the cleartext password. A client that validates the certificate or refuses the inner method will not complete: note that as a pass.

4. DPP onboarding check (networks advertising Wi-Fi Easy Connect). Do not fire the crash primitive against anything but your own equipment. Confirm the version and build of the supplicant handling DPP:
   ```bash
   wpa_supplicant -v
   ```
   Expected: a build at or above 2.12.1 (or without CONFIG_DPP2) is not exposed to CVE-2026-149800; a 2.9 to 2.12.0 CONFIG_DPP2 AP or P2P group owner is, and should be patched. Treat the pre-association GAS request path as reachable by an unauthenticated attacker in range.

5. Post-association MITM (after a client is on your rogue AP, or on a segment you are authorised to test). Spoof ARP and sniff to see what travels in the clear and what is protected:
   ```bash
   sudo bettercap -iface wlan0 -eval "set arp.spoof.targets 192.0.2.10; arp.spoof on; net.sniff on; net.probe on"
   ```
   Expected: HTTP, DNS and any unpinned TLS flows appear in the sniffer; pinned or HSTS-protected flows should resist. Record which upper-layer services the client exposes once it trusts the network.

## Field case

Against an authorised test of a guest network with a captive portal:

- Survey (RFSAM-RES-11) showed SSID `[FILL: test SSID]` on channel `[FILL: channel]`, security `[FILL: Open / WPA2-PSK / WPA-Enterprise]`, captive portal `[FILL: present? vendor?]`, DPP advertised `[FILL: yes/no]`.
- A cloned AP with the `oauth-login` scenario was stood up (`wifiphisher --essid "[FILL: test SSID]" -p oauth-login -kB`). A test device was moved over and loaded the portal; the submitted value logged was `[FILL: captured credential or "device refused / warned"]`.
- For the Enterprise case, `./eaphammer -i wlan0 --channel 4 --auth wpa-eap --essid "[FILL: test SSID]" --creds` produced `[FILL: captured EAP identity + MSCHAPv2 hash, or "client validated certificate: no capture"]`.
- DPP: `wpa_supplicant -v` on the AP reported `[FILL: version]`, so CVE-2026-149800 exposure was `[FILL: exposed / not exposed]`.

Do not fill these with invented values; capture them against your own authorised test network or leave the placeholders.

## Remediation

Layered, because each surface has a different owner.

- **Developer / client-stack.** On WPA-Enterprise clients, validate the RADIUS server certificate: set a trusted CA and a server name or domain match (for example wpa_supplicant `ca_cert` and `domain_match`) so a supplicant will not authenticate to a hostile RADIUS, and disable weak inner methods (EAP-GTC, EAP-PAP), preferring EAP-TLS (solstice2019eap). Keep wpa_supplicant and hostapd current: 2.12.1 or later closes CVE-2026-149800, and sites that cannot drop CONFIG_DPP2 should patch rather than rely on a workaround (cve-2026-149800). Support the standard Captive Portal API (RFC 8908 over TLS, signalled per RFC 8910) rather than transparent HTTP interception, so the client can tell a legitimate portal from an injected one (rfc8908, rfc8910).

- **Integrator / network.** Prefer WPA3-SAE or, for open networks, OWE, so there is no PSK to phish and no cleartext to man-in-the-middle; enable Protected Management Frames (802.11w) to blunt the deauth that moves a client to an evil twin. Where a captive portal is unavoidable, serve it only over TLS with a certificate for a real, resolvable name, and never over plain HTTP.

- **Operator / user.** Treat any portal page from an unauthenticated network as untrusted: never submit the Wi-Fi passphrase or directory credentials to a captive portal, and do not install "updates" or "plugins" it offers (wifiphisher). On managed fleets, provision Enterprise Wi-Fi by policy (pinned CA, server-name match, no user-editable EAP settings) so the device, not the user, decides whether a RADIUS server is trusted. Assume the network is on-path: rely on TLS with HSTS and certificate pinning at the application layer, since an evil twin or post-association MITM can read everything else (kimura2024mitp, bettercap).
