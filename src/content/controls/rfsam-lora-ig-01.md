---
id: RFSAM-LORA-IG-01
title: 'Identify the stack: LoRaWAN vs Meshtastic/MeshCore'
protocol: LORA
layer: IG
criticality: low
applicability:
  - LoRa
  - LoRaWAN
  - Meshtastic
  - MeshCore
deferred: false
objective: >-
  Assess which LoRa application stack and version is in use (LoRaWAN 1.0.x vs
  1.1, Meshtastic, or MeshCore) and its known-advisory exposure, so the downstream
  threat model and the applicable published vulnerabilities are scoped before any
  capture or active work.
intro: >-
  LoRa is a radio, not a stack. The same CSS chirps can carry LoRaWAN (a network
  MAC with AES-128 and OTAA/ABP) or a device mesh such as Meshtastic or MeshCore,
  each with its own framing, crypto and advisory history. Identifying the stack
  and its version first decides which weaknesses and which published advisories
  even apply.
prerequisites:
  hardware:
    - >-
      No capture hardware is required for the desk-research part. For the
      optional on-air confirmation, an RX SDR covering the regional sub-GHz band
      (RTL-SDR Blog V4 for one channel, or a wideband SDR for the whole sub-band),
      or a Meshtastic/MeshCore-capable LoRa node you own to query a mesh directly.
  software:
    - >-
      A decoder that classifies LoRa traffic and surfaces node identity: catnip
      (CatSniffer, decodes Meshtastic and tries default PSKs) or the LoRa
      Wideband Decoder (Meshtastic/LoRaWAN/MeshCore, surfaces node identities);
      gqrx for a waterfall; Wireshark for LoRaWAN MType classification; the
      Meshtastic client (meshtastic CLI) to query a node you own.
  signal:
    freq: >-
      Regional sub-GHz ISM: EU868 (863 to 870 MHz), US915 (902 to 928 MHz),
      AS923, EU433 (433.05 to 434.79 MHz), AU915 / CN470 / IN865 / KR920
    bandwidth: '125 / 250 / 500 kHz (LoRaWAN and Meshtastic modem presets)'
    modulation: 'CSS (Chirp Spread Spectrum), SF7 to SF12'
  skill: intermediate
attacks:
  - name: 'Meshtastic repeated public/private keypairs'
    cve:
      - CVE-2025-52464
    refs:
      - cve2025_52464
      - meshtasticadvisories
    impact: >-
      Direct Messages from a device with a cloned or low-entropy key pair can be
      captured and decrypted by anyone holding the compromised keys, and a node
      can be impersonated or remotely administered if its key was authorised for
      remote admin.
    preconditions: >-
      A Meshtastic node on firmware from 2.5.0 to before 2.6.11, whose key pair
      was duplicated by a vendor flashing process or generated with low entropy;
      exposure depends on how the device was flashed, not on the version alone.
    summary: >-
      Several vendor flashing procedures produced duplicate keypairs and the
      randomness pool was not always initialised, so affected Meshtastic nodes
      share guessable private keys; identifying the running version scopes which
      nodes are in range of this advisory.
  - name: 'Meshtastic NodeInfo publicKey overwrite'
    cve:
      - CVE-2025-55293
    refs:
      - cve2025_55293
    impact: >-
      An attacker overwrites the stored public key of a known node in the NodeDB,
      undermining the PKI used for encrypted Direct Messages and enabling
      impersonation or a man-in-the-middle on PKC traffic.
    preconditions: >-
      A Meshtastic node on firmware before 2.6.3 that accepts a NodeInfo packet
      with an empty public key followed by a replacement key.
    summary: >-
      Sending an empty publicKey clears the stored key, then a second NodeInfo
      installs an attacker key; the exposure is bounded by the running Meshtastic
      version, so version identification is the scoping step.
  - name: 'Meshtastic malformed-packet buffer overflow'
    cve:
      - CVE-2025-24797
    refs:
      - cve2025_24797
    impact: >-
      A crafted mesh packet with invalid protobuf data causes an
      attacker-controlled buffer overflow and can hijack execution flow,
      potentially remote code execution, with no authentication or user
      interaction.
    preconditions: >-
      A Meshtastic node on firmware before 2.6.2 that rebroadcasts packets on the
      default channel.
    summary: >-
      Invalid protobuf handling in mesh-packet parsing is an unauthenticated
      memory-safety bug reachable over the air on the default channel; the fixed
      version (2.6.2) is the line this identification control checks against.
  - name: 'LoRaWAN 1.0.x DevNonce join-replay exposure'
    refs:
      - tarlogic2020lorawan
      - loraalliance2020l2
      - hessel2022survey
    impact: >-
      A LoRaWAN 1.0.0 to 1.0.3 network uses a random DevNonce the server must
      remember and reject; a repeat allows a captured JoinRequest to be replayed,
      forcing rejoin, desynchronisation or denial of service.
    preconditions: >-
      The deployment runs LoRaWAN 1.0.0 to 1.0.3 (random DevNonce) rather than
      1.0.4 or 1.1 (monotonic DevNonce, Join Server, split keys).
    summary: >-
      For the LoRaWAN branch the exposure is version-driven: establishing 1.0.x
      vs 1.0.4/1.1 at this layer decides whether the join-replay window (deepened
      in RFSAM-LORA-CR-01) is even open.
references:
  - key: meshtasticfirmware
    title: 'Meshtastic firmware (official, GPL-3.0)'
    authors: Meshtastic project
    venue: GitHub
    year: 2026
    url: 'https://github.com/meshtastic/firmware'
    type: tool
  - key: meshtasticsyncword
    title: 'Meshtastic LoRa sync word 0x2b (RadioLibInterface.h)'
    authors: Meshtastic project
    venue: GitHub
    url: 'https://github.com/meshtastic/firmware/blob/develop/src/mesh/RadioLibInterface.h'
    type: tool
  - key: meshtasticencryption
    title: Meshtastic Encryption overview (default channel key and AES-CTR)
    authors: Meshtastic project
    venue: meshtastic.org documentation
    url: 'https://meshtastic.org/docs/overview/encryption/'
    type: spec
  - key: meshtasticradio
    title: Meshtastic Radio Settings (regions, modem presets, frequency slots)
    authors: Meshtastic project
    venue: meshtastic.org documentation
    url: 'https://meshtastic.org/docs/overview/radio-settings/'
    type: spec
  - key: meshtasticadvisories
    title: Meshtastic firmware security advisories
    authors: Meshtastic project
    venue: GitHub Security Advisories
    url: 'https://github.com/meshtastic/firmware/security/advisories'
    type: tool
  - key: cve2025_52464
    title: 'CVE-2025-52464: Meshtastic repeated public/private keypairs'
    venue: NVD
    year: 2025
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2025-52464'
    type: cve
  - key: cve2025_55293
    title: 'CVE-2025-55293: Meshtastic NodeInfo publicKey overwrite in NodeDB'
    venue: NVD
    year: 2025
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2025-55293'
    type: cve
  - key: cve2025_24797
    title: 'CVE-2025-24797: Meshtastic malformed-packet buffer overflow'
    venue: NVD
    year: 2025
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2025-24797'
    type: cve
  - key: meshcorerepo
    title: 'MeshCore, lightweight hybrid-routing mesh for LoRa packet radios (MIT)'
    authors: MeshCore project
    venue: GitHub
    year: 2026
    url: 'https://github.com/meshcore-dev/MeshCore'
    type: tool
  - key: tarlogic2020lorawan
    title: 'LoRaWAN 1.0, vulnerabilities and backward compatibility in version 1.1'
    authors: G. J. Carracedo Carballal
    venue: Tarlogic Security
    year: 2020
    url: 'https://www.tarlogic.com/blog/lorawan-vulnerabilities-versions/'
    type: blog
  - key: loraalliance2020l2
    title: 'LoRaWAN L2 1.0.4 Specification (TS001-1.0.4)'
    authors: LoRa Alliance
    venue: LoRa Alliance
    year: 2020
    url: 'https://lora-alliance.org/wp-content/uploads/2021/11/LoRaWAN-Link-Layer-Specification-v1.0.4.pdf'
    type: standard
  - key: hessel2022survey
    title: 'LoRaWAN Security: An Evolvable Survey on Vulnerabilities, Attacks and their Systematic Mitigation'
    authors: 'F. Hessel, L. Almon, M. Hollick'
    venue: 'ACM Transactions on Sensor Networks, Vol. 18, Issue 4'
    year: 2022
    url: 'https://doi.org/10.1145/3561973'
    type: paper
tools:
  - meshtastic
  - meshcore
  - catnip
  - lora-wideband-decoder
  - gqrx
  - rtl-sdr-v4
  - wireshark
bsam: []
resources:
  - RFSAM-RES-07
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-22
---

## Mechanism

LoRa is two layers that are easy to conflate: the LoRa radio (the CSS chirp, assessed at RFSAM-LORA-SP-01 and RFSAM-LORA-PHY-01) and whatever network or application stack rides on top of it. The same chirps can carry at least three very different stacks, and which one is in use decides the entire downstream threat model, so this Info-Gathering control settles it before any capture or active work.

- **LoRaWAN** is a network MAC: `PHYPayload = MHDR | MACPayload | MIC`, with AES-128 payload encryption (AppSKey), an AES-128-CMAC MIC (NwkSKey), and OTAA or ABP activation [loraalliance2020l2]. Its weaknesses and its advisory exposure are version-dependent, so the version matters as much as the stack: LoRaWAN 1.0.0 to 1.0.3 use a random DevNonce the server must remember and reject, while 1.0.4 and 1.1 make DevNonce a monotonic counter and 1.1 adds a Join Server and split keys [loraalliance2020l2][tarlogic2020lorawan]. Identifying 1.0.x versus 1.0.4/1.1 therefore decides whether the join-replay window (deepened in RFSAM-LORA-CR-01) is open [hessel2022survey].
- **Meshtastic** is the dominant open LoRa device mesh: it uses the raw LoRa PHY (not LoRaWAN) with its own framing and crypto, long-range encrypted text and telemetry [meshtasticfirmware]. It channel-encrypts with AES-CTR under a per-channel pre-shared key, and the default primary channel uses a published key (`AQ==`), so default-channel traffic is readable by anyone [meshtasticencryption]. Later Meshtastic adds a per-node PKI for Direct Messages. Crucially, Meshtastic carries a live advisory history that is tied to firmware version (see below), which is exactly what this control maps.
- **MeshCore** is a lighter, fast-growing alternative mesh: a hybrid-routing C++ library for LoRa packet radios with its own routing and roles (for example a Companion node that does not repeat), and its own crypto model that is still being revised toward a V2 protocol spec [meshcorerepo].

**How to tell them apart on the air.** The cleanest radio-level discriminator is the LoRa sync word: Meshtastic hard-codes `const uint8_t syncWord = 0x2b` (it used `0x12` before release 1.2) [meshtasticsyncword]. A LoRaWAN or other-stack network uses a different sync word, so a decoder that reports the sync word separates Meshtastic from the rest immediately.

> [!FLAG] LoRaWAN and MeshCore sync-word values: the exact sync word LoRaWAN (commonly cited as 0x34 for public networks) and MeshCore use was not confirmed from a primary source for this draft. Treat "sync word 0x2b means Meshtastic" as the verified discriminator and confirm the others against the capture before asserting them.

Beyond the sync word, the frame structure separates them: LoRaWAN shows the MHDR/MType structure and a 4-byte MIC in Wireshark, whereas Meshtastic and MeshCore carry their own mesh headers and node identifiers. Meshtastic in particular picks its frequency from the region plus the modem preset (default LONG_FAST) plus a hash of the primary channel name: in the US with LongFast, slot 0 lands at 906.875 MHz, and EU_868 defaults to 869.525 MHz, so a transmission sitting on a known Meshtastic default slot is itself a hint [meshtasticradio].

**Why version, not just stack.** Meshtastic's advisory feed is active and the exposure is bounded by the running firmware version: repeated/low-entropy keypairs affect 2.5.0 to before 2.6.11 (CVE-2025-52464), letting an attacker who holds the cloned keys decrypt Direct Messages or impersonate/remotely administer a node [cve2025_52464][meshtasticadvisories]; a NodeInfo publicKey-overwrite in the NodeDB is fixed in 2.6.3 (CVE-2025-55293), undermining the DM PKI [cve2025_55293]; and an unauthenticated malformed-packet buffer overflow reachable over the air on the default channel is fixed in 2.6.2 (CVE-2025-24797) [cve2025_24797]. These are a representative, fast-moving set: the point of this control is to pin the stack and version and then check them against the current advisory feed, not to treat this list as closed [meshtasticadvisories].

This is a scoping control (criticality `low`): it does not exploit anything, it identifies the stack, the version and the resulting advisory exposure so the LL/CR/AT/AP controls know what they are looking at. Running an out-of-date, advisory-exposed stack is the hardening gap it surfaces.

## Procedure

> Authorised testing only. The desk-research steps are passive paperwork, but any
> on-air confirmation (even decoding Meshtastic's default channel with the
> published key) is interception, and joining a mesh with your own node is active
> participation: do both only with explicit written permission for the deployment
> under test, on your own or in-scope equipment, and in line with local spectrum
> law. Do not transmit at this layer beyond operating a node you are authorised to
> run.

1. **Start from the device and the label, no RF yet.** From the FCC ID, the product label, teardown photos and the datasheet, record the radio chipset (Semtech SX127x / SX126x, or an SX130x gateway) and the module vendor, which fix the supported bands, bandwidths and spreading factors. Note the stated product category: a LoRaWAN sensor/gateway, or a Meshtastic/MeshCore handheld/node. This narrows the candidate stack before any capture.

2. **Confirm the region and watch the band.** Set the regional sub-band (from RFSAM-LORA-SP-01) and look at the waterfall for CSS chirps:
   ```bash
   gqrx    # tune the regional centre (e.g. 906.875 MHz US LongFast, or 868.3 MHz EU868) and watch for chirps
   ```
   A transmission parked on a known Meshtastic default slot (US LongFast slot 0 = 906.875 MHz; EU_868 = 869.525 MHz) is an early hint of Meshtastic [meshtasticradio].

3. **Classify the stack from a light passive decode** (RFSAM-RES-07). Point a stack-aware decoder at the sub-band: catnip (CatSniffer SX1262) decodes Meshtastic and tries the default PSKs automatically, and the LoRa Wideband Decoder decodes Meshtastic, LoRaWAN and MeshCore across the whole sub-band and surfaces node identities:
   ```bash
   # whole-sub-band, multi-stack intercept (authorised use only)
   git clone https://github.com/persistentcache/Lora-Wideband-Decoder
   # run per its README against a bladeRF/USRP feed; decoded packets, node IDs,
   # the detected stack and a live waterfall appear in the local web UI
   ```
   Expected: the decoder labels each packet's stack. A reported sync word of `0x2b` confirms Meshtastic [meshtasticsyncword]; LoRaWAN MType/MIC framing confirms LoRaWAN; MeshCore surfaces as its own mesh framing.

4. **If LoRaWAN: classify MType and establish the version.** Decode to LoRaTap PCAP and read the frame mix in Wireshark (RFSAM-LORA-LL-01):
   ```bash
   tshark -r capture.pcap -Y "lorawan.mtype == 0" -T fields -e lorawan.dev_eui -e lorawan.dev_nonce
   ```
   Establish OTAA vs ABP and 1.0.x vs 1.0.4/1.1 from the device profile on the network server (if you have access), the device certification/datasheet, and the DevNonce behaviour (random and repeating points to 1.0.x; strictly monotonic points to 1.0.4/1.1) [loraalliance2020l2][tarlogic2020lorawan]. Record the version: it sets the join-replay exposure (RFSAM-LORA-CR-01) [hessel2022survey].

5. **If Meshtastic: read node identity and the firmware version.** On the default channel the published key decrypts traffic, so the decoder (step 3) surfaces each node's `long_name`, `short_name`, hardware model and role from its NodeInfo/User broadcasts [meshtasticencryption]. If you are authorised to operate a node on the mesh, query the firmware version directly with the Meshtastic client:
   ```bash
   meshtastic --info      # reports DeviceMetadata incl. firmware_version, and the local channel set
   meshtastic --nodes     # the NodeDB: node names, hardware models, roles
   ```
   Expected: a firmware version string (for example `2.5.x` / `2.6.x`) and the node inventory. Record the version per node.

6. **If MeshCore: identify by framing and roles.** MeshCore surfaces with its own mesh framing and fixed node roles rather than LoRaWAN MType or the Meshtastic sync word; record that the stack is MeshCore and note its crypto model is still evolving toward V2, so advisory mapping is less settled than Meshtastic's [meshcorerepo].

7. **Map stack + version to advisories.** For Meshtastic, check each node's version against the current advisory feed and NVD, recording which apply:
   ```bash
   # the authoritative, moving list of Meshtastic firmware advisories
   gh api repos/meshtastic/firmware/security-advisories \
     --jq '.[] | {cve:.cve_id, severity, summary, published:.published_at}'
   ```
   For the version you found, record the open advisories (for example: before 2.6.11 adds CVE-2025-52464; before 2.6.3 adds CVE-2025-55293; before 2.6.2 adds CVE-2025-24797) [cve2025_52464][cve2025_55293][cve2025_24797][meshtasticadvisories]. For LoRaWAN, record the version-driven exposure (1.0.x: join-replay window open) [tarlogic2020lorawan]. Treat the advisory list as a snapshot to re-pull, not a fixed set.

## Field case

Illustrative walkthrough on an authorised US915 assessment (substitute the values you capture; do not treat the `[FILL: ...]` cells as measured findings).

A waterfall (step 2) showed chirps parked at 906.875 MHz, the US LongFast slot-0 frequency, an early Meshtastic hint [meshtasticradio]. A wideband decode (step 3) labelled the packets and reported sync word `0x2b`, confirming Meshtastic rather than LoRaWAN [meshtasticsyncword]. Because the deployment used the default primary channel, the published key decrypted the NodeInfo broadcasts and the node inventory read out directly [meshtasticencryption]:

```text
# from an authorised Meshtastic decode / owned-node query
stack detected        Meshtastic (sync word 0x2b)
default channel key   AQ==  (published -> no confidentiality on primary channel)
node long_name        [FILL: name]
node short_name       [FILL: 4-char]
hardware model        [FILL: e.g. device model from NodeInfo]
role                  [FILL: CLIENT / ROUTER / ...]
firmware_version      [FILL: e.g. 2.5.x]
```

Advisory mapping (step 7), for the firmware actually found:

```text
# check the running version against the current advisory feed
firmware_version found   [FILL: version]
< 2.6.2   -> CVE-2025-24797 (unauthenticated buffer overflow on default channel)   [FILL: applies? y/n]
< 2.6.3   -> CVE-2025-55293 (NodeInfo publicKey overwrite)                          [FILL: applies? y/n]
2.5.0 to < 2.6.11 -> CVE-2025-52464 (repeated/low-entropy keypairs)                 [FILL: applies? y/n]
```

The expected shape: identifying the stack (Meshtastic) and the version turns an open advisory feed into a concrete, scoped exposure for this deployment, which is the whole job of this layer. A LoRaWAN deployment would instead resolve to a version (1.0.x vs 1.0.4/1.1) and the corresponding join-replay exposure. The `[FILL: ...]` cells are placeholders for your own authorised capture.

## Remediation

**Developer (device / stack).** Keep the stack current and track its advisory channel: Meshtastic publishes firmware advisories as GitHub Security Advisories and the exposure is version-bounded, so ship and maintain devices on a patched release and re-check the feed [meshtasticadvisories]. For the repeated-keypair issue, update to 2.6.11 or later and perform a full device wipe to clear a vendor-cloned key (2.6.12 and later wipe known-compromised keys automatically); a version upgrade alone does not remove an already-duplicated key [cve2025_52464]. For LoRaWAN devices, prefer 1.1 (Join Server, split keys, monotonic DevNonce) and do not leave 1.0.x elements in a network claimed to be 1.1 [tarlogic2020lorawan][loraalliance2020l2].

**Integrator (network / deployment).** Do not rely on the Meshtastic default channel for confidentiality: its key (`AQ==`) is published, so set a custom per-channel pre-shared key and, where supported, enable the AEAD (AES-CCM) option so altered packets are detected [meshtasticencryption]. For LoRaWAN, enforce server-side DevNonce tracking and frame-counter validation so a version's residual join-replay window is closed at the server even if devices lag [hessel2022survey][tarlogic2020lorawan]. Treat MeshCore's crypto as still-evolving and pin to a reviewed release rather than assuming a stable model [meshcorerepo].

**Operator (fleet).** Inventory which stack and which version each node runs, this control is the inventory step, and re-run it as monitoring: a node that drifts onto an advisory-exposed version is a hardening gap to close, not merely an attacker's opportunity. Do not treat radio-level obscurity as protection: the sync word, the modem preset and the default-slot frequency are all discoverable, and the default channel key is public, so confidentiality must come from a non-default key and a current, patched stack, not from being hard to find [meshtasticradio][meshtasticencryption].
