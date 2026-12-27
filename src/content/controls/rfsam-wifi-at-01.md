---
id: RFSAM-WIFI-AT-01
title: Rogue AP, deauthentication and client-isolation bypass
protocol: WIFI
layer: AT
criticality: high
applicability:
  - Wi-Fi (802.11)
deferred: false
objective: >-
  Assess resilience to evil-twin / rogue-AP, PMF-aware deauthentication and
  client-isolation-bypass attacks: whether a client can be coerced onto an
  attacker-controlled AP, whether an associated client can be forced off the
  network even when 802.11w is enabled, and whether per-client separation can
  be defeated to reach or intercept another client's traffic (authorised
  testing only).
intro: >-
  Wi-Fi management plane attacks sit above capture and cracking: once you can
  see the network, you test whether you can disrupt it (deauthentication),
  impersonate it (evil twin / rogue AP), or reach across it (client-isolation
  bypass). Protected Management Frames (802.11w / PMF) blunt classic deauth, so
  this control checks the target's PMF posture first and then the techniques
  that still work against a PMF-enabled network.
prerequisites:
  hardware:
    - 'An injection-capable monitor-mode adapter (for example the Alfa AWUS036ACH / RTL8812AU) for 2.4 and 5 GHz; a 6 GHz-capable radio for Wi-Fi 6E/7 targets'
    - 'Optional: a turnkey rogue-AP platform (Wi-Fi Pineapple) or an ESP32 handheld (ESP32 Marauder) for 2.4 GHz field work'
  software:
    - 'aircrack-ng suite (airodump-ng, aireplay-ng), mdk4, bettercap'
    - 'wifiphisher or eaphammer / hostapd-mana for rogue-AP and enterprise evil-twin tests'
    - 'kismet for the survey, Wireshark for frame inspection'
  signal:
    freq: '2.400 to 2.4835 GHz (2.4 GHz), 5.15 to 5.85 GHz (5 GHz UNII), 5.925 to 7.125 GHz (6 GHz)'
    bandwidth: '20 / 40 / 80 / 160 MHz channels (320 MHz in Wi-Fi 7)'
    modulation: 'OFDM (legacy DSSS on 802.11b), OFDMA in Wi-Fi 6/6E'
  skill: advanced
attacks:
  - name: Evil twin / rogue AP
    refs:
      - wifiphisher
      - eaphammer
    impact: Coerces a client to associate to an attacker-controlled AP, enabling credential capture (captive portal, PSK, or 802.1X/EAP identity) and a man-in-the-middle position above the link.
    preconditions: Ability to present a cloned or more attractive SSID and, usually, to move the client over with a deauthentication; the enterprise (802.1X/EAP) variant needs a target that uses WPA-Enterprise.
    summary: >-
      Clones the target SSID (or lures clients via their probe history) so they
      associate to the attacker, who then harvests credentials or inspects and
      alters their traffic.
  - name: Deauthentication (PMF-aware)
    refs:
      - aircrackng
      - cisco80211w
      - chatzoglou2023block
    impact: Drops a client from the network to force a fresh four-way handshake or as a denial of service; against an 802.11w network the classic forged deauth is rejected, but control-frame and pre-association techniques can still disrupt the link.
    preconditions: For classic deauth, a target without 802.11w (PMF). For the PMF-aware variants, radio range and a client whose stack mishandles unprotected control frames.
    summary: >-
      Sends forged deauthentication / disassociation frames (blocked by PMF) or,
      where PMF is enabled, abuses unprotected control frames such as Block Ack
      to paralyse the connection.
  - name: Transmit-queue manipulation (Framing Frames)
    cve:
      - CVE-2022-47522
    refs:
      - schepers2023framing
      - cve-2022-47522
    impact: Forces disconnection of a specific client and can leak or intercept frames destined for another client, defeating per-client separation, because the AP does not purge its transmit queue before changing a client's security context.
    preconditions: Physical proximity and the ability to spoof the victim's MAC address; effective even against WPA2/WPA3 with PMF because the technique abuses the unprotected power-save bit and unprotected authentication / re-association frames, not protected deauth.
    summary: >-
      Exploits the unprotected power-save bit and the lack of queue purging on
      security-context change to disconnect a client or redirect its queued
      frames, bypassing Wi-Fi encryption in hotspot-like networks.
  - name: Client-isolation bypass via the group key (Hole196)
    refs:
      - airtight2010hole196
    impact: An authenticated member of the network uses the shared group temporal key (GTK) to spoof the AP and inject broadcast frames (for example gratuitous ARP) to other clients, reaching peers that AP client isolation is meant to separate.
    preconditions: The attacker is already an authorised client of the WPA2 network (knows the PSK or holds valid 802.1X credentials); client isolation enforced only at the AP.
    summary: >-
      Abuses the fact that the GTK cannot detect source-address spoofing, so an
      insider can impersonate the AP toward other clients and bypass client /
      AP isolation.
  - name: KRACK (key reinstallation)
    cve:
      - CVE-2017-13077
    refs:
      - vanhoef2017krack
      - cve-2017-13077
    impact: On an unpatched client, reinstalling the pairwise key during the four-way handshake resets nonces and replay counters, letting an attacker replay, decrypt, or forge frames.
    preconditions: A client unpatched against KRACK and a man-in-the-middle position on the channel (for example a channel-based multi-channel MITM); independent of passphrase strength.
    summary: >-
      Forces nonce reuse by replaying handshake message 3, breaking the
      confidentiality and integrity guarantees of WPA2 on unpatched clients.
  - name: FragAttacks aggregation injection
    cve:
      - CVE-2020-24588
    refs:
      - vanhoef2021frag
      - cve-2020-24588
    impact: Injects arbitrary network packets toward a victim because the A-MSDU flag in the plaintext QoS header is not authenticated.
    preconditions: A device that accepts non-SSP A-MSDU frames (mandatory in 802.11n); a position to transmit crafted frames to the victim.
    summary: >-
      Abuses an unauthenticated aggregation flag (a design flaw present since
      the original 802.11) to smuggle attacker-chosen packets into an otherwise
      protected connection.
references:
  - key: wifiphisher
    title: 'wifiphisher: the rogue access point framework'
    venue: GitHub (wifiphisher)
    url: 'https://github.com/wifiphisher/wifiphisher'
    type: tool
  - key: eaphammer
    title: 'EAPHammer: targeted evil-twin attacks against WPA2-Enterprise networks'
    authors: G. Chatzisofroniou (s0lst1c3)
    venue: GitHub (s0lst1c3)
    url: 'https://github.com/s0lst1c3/eaphammer'
    type: tool
  - key: aircrackng
    title: 'aircrack-ng: Wi-Fi security auditing tools suite (aireplay-ng, airodump-ng)'
    venue: GitHub (aircrack-ng)
    url: 'https://github.com/aircrack-ng/aircrack-ng'
    type: tool
  - key: cisco80211w
    title: 'Protected Management Frames (802.11w) configuration'
    authors: Cisco Systems
    venue: Cisco Embedded Wireless Controller Configuration Guide 17.9
    year: 2022
    url: 'https://www.cisco.com/c/en/us/td/docs/wireless/controller/ewc/17-9/config-guide/ewc_cg_17_9/802_11w.pdf'
    type: spec
  - key: chatzoglou2023block
    title: 'Bl0ck: Paralyzing 802.11 connections through Block Ack frames'
    authors: 'E. Chatzoglou, V. Kampourakis, G. Kambourakis'
    venue: 'arXiv:2302.05899 (cs.CR)'
    year: 2023
    url: 'https://arxiv.org/abs/2302.05899'
    type: paper
  - key: schepers2023framing
    title: 'Framing Frames: Bypassing Wi-Fi Encryption by Manipulating Transmit Queues'
    authors: 'D. Schepers, A. Ranganathan, M. Vanhoef'
    venue: USENIX Security 2023
    year: 2023
    url: 'https://papers.mathyvanhoef.com/usenix2023-wifi.pdf'
    type: paper
  - key: cve-2022-47522
    title: 'CVE-2022-47522: 802.11 queue not purged on security-context change (frame interception)'
    venue: NVD
    year: 2023
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2022-47522'
    type: cve
  - key: airtight2010hole196
    title: 'Understanding the WPA2 Hole196 Attack: vulnerabilities and WLAN countermeasures'
    authors: AirTight Networks
    venue: Technical brief
    year: 2010
    url: 'https://repository.root-me.org/R%C3%A9seau/EN%20-%20Understanding%20WPA-WPA2%20Hole196%20Attack.pdf'
    type: paper
  - key: vanhoef2017krack
    title: 'Key Reinstallation Attacks: Forcing Nonce Reuse in WPA2'
    authors: 'M. Vanhoef, F. Piessens'
    venue: ACM CCS 2017
    year: 2017
    url: 'https://papers.mathyvanhoef.com/ccs2017.pdf'
    type: paper
  - key: cve-2017-13077
    title: 'CVE-2017-13077: WPA/WPA2 pairwise key reinstallation during the four-way handshake (KRACK)'
    venue: NVD
    year: 2017
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2017-13077'
    type: cve
  - key: vanhoef2021frag
    title: 'Fragment and Forge: Breaking Wi-Fi Through Frame Aggregation and Fragmentation'
    authors: M. Vanhoef
    venue: USENIX Security 2021
    year: 2021
    url: 'https://papers.mathyvanhoef.com/usenix2021.pdf'
    type: paper
  - key: cve-2020-24588
    title: 'CVE-2020-24588: unauthenticated A-MSDU flag allows packet injection (FragAttacks)'
    venue: NVD
    year: 2021
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2020-24588'
    type: cve
  - key: dragonblood
    title: 'Dragonblood: Analysing WPA3 (SAE handshake side channels and downgrade)'
    authors: 'M. Vanhoef, E. Ronen'
    venue: IEEE S&P 2020
    year: 2020
    url: 'https://papers.mathyvanhoef.com/dragonblood.pdf'
    type: paper
tools:
  - aircrack-ng
  - mdk4
  - bettercap
  - wifi-pineapple
  - wifiphisher
  - eaphammer
  - hostapd-mana
  - kismet
  - esp32-marauder
  - alfa-awus036ach
bsam: []
resources:
  - RFSAM-RES-11
  - RFSAM-RES-12
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-22
---

## Mechanism

Wi-Fi management and control frames are, by default, unauthenticated: a receiver cannot tell a forged deauthentication frame from a real one, which is what makes classic deauth attacks trivial. Protected Management Frames (PMF, IEEE 802.11w) close that gap by authenticating robust management frames (deauthentication, disassociation and certain action frames), and PMF is mandatory on WPA3 and on 6 GHz (cisco80211w). The first job of this control is therefore to read the target's PMF posture from the RSN information element (the MFPC "capable" and MFPR "required" bits) before choosing a technique.

Three families of attack live at this layer. **Evil twin / rogue AP** impersonates the network: the attacker clones the SSID (or lures clients using the networks their probe requests reveal) so clients associate to the attacker, who then harvests credentials or sits in the middle of the client's traffic. Open-source frameworks automate both the PSK variant (wifiphisher, which pairs a rogue AP with a phishing captive portal) and the WPA-Enterprise variant (eaphammer, which stands up a hostile RADIUS/AP to capture EAP identities) (wifiphisher; eaphammer).

**Deauthentication** disrupts the link. The classic forged-deauth primitive (aireplay-ng, mdk4) is rejected by an 802.11w network (aircrackng), so against a PMF-enabled target it is only a negative check. Two things still work. Unprotected control frames are not covered by PMF: the Bl0ck technique paralyses a connection using forged Block Ack frames (chatzoglou2023block). And the transmit-queue attacks of the Framing Frames work force a disconnection by abusing the unprotected power-save bit, which PMF does not protect (schepers2023framing).

> [!FLAG] Block Ack bypass of PMF: this draft read the Bl0ck abstract (arXiv:2302.05899), which positions the attack on control frames (outside PMF's scope) rather than management frames, but did not confirm from the paper body that it was demonstrated against a PMF-required AP. Confirm against the full paper before promoting.

**Framing Frames** (CVE-2022-47522) is the sharpest result here: because the 802.11 standard does not require an AP to purge its transmit queue before changing a client's security context, an attacker can spoof a victim's MAC, send Power Save frames to make the AP buffer traffic, then send authentication or re-association frames to reset the victim's context and have the AP release queued frames in plaintext, under the group key, or under an attacker-chosen key (schepers2023framing; cve-2022-47522). This both disconnects the victim and lets the attacker intercept frames destined for another client, which is effectively a per-client separation / client-isolation bypass at the AP.

**Client isolation** (also called AP isolation) is a separate feature that blocks direct client-to-client traffic. It is defeatable. The long-standing Hole196 result shows that the group temporal key (GTK), unlike a pairwise key, cannot detect source-address spoofing, so an authorised insider can impersonate the AP toward other clients and inject broadcast frames (such as gratuitous ARP) to reach isolated peers (airtight2010hole196). Isolation enforced only at layer 2 on one AP can also be sidestepped through the gateway or across APs.

Two protocol-level results frame why "the network uses WPA2/WPA3" is not a sufficient answer. **KRACK** reinstalls the pairwise key during the four-way handshake on unpatched clients, resetting nonces and allowing replay, decryption or forgery regardless of passphrase strength (vanhoef2017krack; cve-2017-13077). **FragAttacks** abuses the unauthenticated A-MSDU flag to inject arbitrary packets, a design flaw present since the original 802.11 (vanhoef2021frag; cve-2020-24588). Treat the tool and CVE lists here as representative; check current advisories for the target's chipset and stack.

## Procedure

All active, transmit and credential-capture steps below are for authorised testing only: use your own equipment and test devices (test SSID, test clients), run transmit tests inside RF shielding or on an isolated test network wherever practical, and hold explicit written permission for the target network and its clients. See RFSAM-RES-11 (Wi-Fi monitor-mode capture and survey) and RFSAM-RES-12 (handshake / PMKID capture and cracking) for the capture prerequisites.

1. Put the adapter into monitor mode and survey the target:
   ```bash
   sudo airmon-ng start wlan0
   sudo airodump-ng wlan0mon
   ```
   Note the target BSSID, channel, and the encryption / cipher column. This establishes the network and its associated clients (passive, no transmit).

2. Read the PMF posture before any active test. Capture beacons on the target channel and inspect the RSN information element in Wireshark:
   ```bash
   sudo airodump-ng -c 6 --bssid AA:BB:CC:DD:EE:FF -w rsncap wlan0mon
   ```
   Open `rsncap-01.cap` in Wireshark and read the RSN Capabilities field of the beacon:
   ```
   wlan.rsn.capabilities.mfpc == 1   # AP is PMF-capable
   wlan.rsn.capabilities.mfpr == 1   # AP requires PMF
   ```
   MFPR set means forged deauth will be rejected: go to step 4. MFPC clear means classic deauth is in scope (step 3).

3. Classic deauthentication (only where PMF is not required). Targeted deauth of one client, then a broadcast variant, observing whether the client drops and re-handshakes:
   ```bash
   sudo aireplay-ng --deauth 10 -a AA:BB:CC:DD:EE:FF -c 11:22:33:44:55:66 wlan0mon
   sudo mdk4 wlan0mon d -B AA:BB:CC:DD:EE:FF
   ```
   A client that stays associated under MFPR is the expected, passing result.

4. PMF-aware disconnection. Where PMF is required, the classic deauth above should fail; record that as a pass for the deauth check, then test the control-frame and transmit-queue vectors. The Block Ack (Bl0ck) and Framing Frames security-context techniques are research-grade: reproduce them from the authors' published method and observe whether the target client is forced off despite PMF (chatzoglou2023block; schepers2023framing).

   > [!FLAG] No maintained, verified public PoC was confirmed for the Framing Frames queue attack during this research pass; reproduction currently depends on the method in schepers2023framing and the target AP's stack behaviour. Treat this step as a method to be instantiated per engagement, not a one-command tool.

5. Evil twin / rogue AP (authorised testing only, on your own test SSID and test clients). PSK / captive-portal variant:
   ```bash
   sudo wifiphisher -aI wlan0 -eI wlan1
   ```
   WPA-Enterprise (802.1X/EAP) variant, to test whether clients validate the RADIUS server certificate:
   ```bash
   ./eaphammer --cert-wizard
   ./eaphammer -i wlan0 --auth wpa-eap --essid CorpWiFi --creds
   ```
   A client that refuses to associate, or that declines to submit credentials because it validates the server certificate, is the passing result.

6. Client-isolation bypass. As an authorised test client on the network, verify whether client isolation is enforced. Attempt to reach another test client directly, then via a spoofed-AP broadcast (Hole196 class) and via the gateway, documenting which paths the AP blocks (airtight2010hole196).

7. Post-association man-in-the-middle. Once a test client is on the rogue AP (or a reachable peer is found in step 6), confirm the impact with scripted ARP/DNS interception and traffic capture:
   ```bash
   sudo bettercap -iface wlan0
   # within bettercap: net.probe on; set arp.spoof.targets <client-ip>; arp.spoof on; net.sniff on
   ```
   Record what application-layer traffic becomes visible or alterable.

## Field case

Illustrative worked example against an authorised test network (own SSID, own test client, isolated bench). Do not treat the values below as measured results.

Surveying the test AP showed BSSID `[FILL: test BSSID]` on channel `[FILL: channel]`, security `[FILL: WPA2-PSK / WPA3-SAE]`. Reading the beacon RSN capabilities in Wireshark gave `wlan.rsn.capabilities.mfpr == [FILL: 0 or 1]`.

With PMF not required, a targeted `aireplay-ng --deauth 10` dropped the test client and a fresh four-way handshake was captured for RFSAM-RES-12. With PMF required on a second test AP, the same deauth was ignored (client stayed associated), confirming 802.11w, and the test moved to the queue / control-frame vectors.

The evil-twin test with eaphammer against a deliberately misconfigured test client (certificate validation disabled) captured the EAP identity `[FILL: test identity]`; a correctly configured client that validated the server certificate refused and is the behaviour to aim for. Client-isolation testing recorded that direct peer traffic was `[FILL: blocked / reachable]` and gateway-routed peer traffic was `[FILL: blocked / reachable]`.

> [!FLAG] Field case is an illustrative template with placeholder values only; promotion to verified requires a real field case from captured data on an authorised engagement.

## Remediation

**Developer / vendor.** Patch clients and APs against KRACK and FragAttacks and ship the 802.11 queue-handling fix for CVE-2022-47522 (purge or re-key the transmit queue when a client's security context changes) (cve-2022-47522; vanhoef2017krack; vanhoef2021frag). Validate the RADIUS server certificate on WPA-Enterprise clients so an evil twin cannot harvest EAP credentials (eaphammer). Do not treat WPA3 as a complete answer: SAE has had side-channel and downgrade issues (Dragonblood), so keep implementations current (dragonblood).

**Integrator.** Require PMF (802.11w MFPR), not merely enable it, wherever clients support it, and require it everywhere on WPA3 and 6 GHz; this removes the classic forged-deauth primitive (cisco80211w). Prefer WPA3-SAE or at least WPA2 with PMF over PSK-only, open, or WEP networks, and disable WPS. Enforce client isolation at layer 3 (on the gateway and across APs), not only as an AP layer-2 toggle, since the GTK-spoofing class and routed paths bypass AP-only isolation (airtight2010hole196). Deploy a wireless IDS to flag rogue APs, beacon/deauth floods and spoofed-SSID activity.

**Operator.** Monitor for evil-twin and deauth activity (a persistent unexplained deauth or a duplicate SSID is a signal), and treat the wireless link as untrusted: carry sensitive traffic over a VPN or TLS so that an attacker who reaches the link, intercepts cross-client frames, or stands up a rogue AP still cannot read or alter application data. Restrict and monitor who can join, since the client-isolation bypass of the Hole196 class requires an authorised insider (airtight2010hole196).
