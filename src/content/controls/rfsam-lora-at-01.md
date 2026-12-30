---
id: RFSAM-LORA-AT-01
title: Join/availability attacks and mesh impersonation
protocol: LORA
layer: AT
criticality: high
applicability:
  - LoRaWAN
  - Meshtastic
  - MeshCore
deferred: false
objective: >-
  Determine whether a LoRaWAN deployment or LoRa mesh can be denied service or
  impersonated: whether the OTAA join procedure can be replayed or saturated to
  deny access, whether an ABP device accepts replayed uplinks after a frame
  counter reset, and whether a Meshtastic/MeshCore node identity can be spoofed
  or its stored key overwritten.
intro: >-
  LoRaWAN carries its join handshake in clear (protected only by a MIC) and its
  ABP session keys never rotate, so the availability and identity weaknesses sit
  in nonce and frame counter handling rather than in AES itself. On the LoRa
  application meshes (Meshtastic, MeshCore) a node is identified by an id derived
  from its MAC address rather than by its key, which has produced a series of
  practical identity spoofing and key overwrite findings. This control verifies
  those join DoS, ABP replay and mesh impersonation cases under authorised test.
prerequisites:
  hardware:
    - 'A transmit-capable LoRa radio: a CatSniffer (CC1352 + SX1262, single-channel Sub-GHz/LoRa transmit) or a TX-capable SDR (USRP B210, bladeRF 2.0 micro) for LoRaWAN frame replay/forging'
    - 'A Meshtastic/MeshCore test node (ESP32 / nRF52 / RP2040 LoRa board) as the device under test, plus a second node as the victim'
    - 'Optional: a RAK WisGate Connect gateway and a ChirpStack network server instance to model the target server side'
  software:
    - 'lorattack or LAF for LoRaWAN frame replay/crafting; the Meshtastic CLI for mesh node inspection; catnip for Meshtastic capture/decode; ChirpStack as the target network server; Wireshark for dissection'
  signal:
    freq: 'Regional sub-GHz ISM: EU868 (863 to 870 MHz), US915 (902 to 928 MHz), AS923, EU433 (433.05 to 434.79 MHz)'
    bandwidth: '125 / 250 / 500 kHz (LoRaWAN regional plans)'
    modulation: 'CSS (Chirp Spread Spectrum), SF7 to SF12'
  skill: advanced
attacks:
  - name: LoRaWAN join-procedure DoS (DevNonce replay / saturation)
    refs:
      - demoraes2021
      - wesemeyer2020
    impact: Denial of network access, where a replayed or saturating join can desynchronise session keys or cause the network server to reject or deactivate the legitimate device.
    preconditions: >-
      OTAA activation and a captured JoinRequest (sent in clear). The effect
      depends on the server DevNonce policy: a 1.0.x server that stores only a
      window of recent DevNonce values can be made to accept a replay, while a
      server that deactivates on a repeated DevNonce can be driven to lock out
      the real device.
    summary: >-
      The JoinRequest is unencrypted and authenticated only by a MIC, so it can
      be captured and replayed; depending on how the network server tracks
      DevNonce values this yields key desynchronisation, replayed joins, or
      denial of service against the legitimate end device.
  - name: ABP replay after frame counter reset
    refs:
      - demoraes2021
    impact: Replayed uplinks accepted as fresh, causing desynchronisation, denial of service, or keystream reuse that weakens frame confidentiality.
    preconditions: An ABP device whose static session keys never rotate and whose frame counter can reset (device reboot/power cycle, or counter overflow), plus captured uplinks to replay.
    summary: >-
      ABP devices keep static session keys and a frame counter; when that
      counter resets (reset, or activation by personalization overflow) old
      captured uplinks fall back inside the server window and can be accepted
      again, enabling replay and keystream reuse.
  - name: Meshtastic NodeDB public key overwrite (node hijacking)
    cve:
      - CVE-2025-55293
    refs:
      - cve-2025-55293
    impact: An attacker clears a known node's stored public key and substitutes their own, enabling impersonation of that node and decryption of direct messages sent to it.
    preconditions: A Meshtastic mesh running firmware prior to 2.6.3; the attacker can transmit crafted NodeInfo packets onto the mesh.
    summary: >-
      Sending a NodeInfo with an empty publicKey first clears the stored key for
      a known node, then a second NodeInfo stores the attacker's key in the
      NodeDB, so later direct messages are encrypted to the attacker.
  - name: Meshtastic NodeInfo identity spoofing (HAM-mode downgrade)
    cve:
      - CVE-2025-55292
    refs:
      - cve-2025-55292
    impact: Forged NodeInfo advertising HAM mode makes other nodes drop public-key cryptography and fall back to the shared channel key, and lets the attacker change the victim's advertised details.
    preconditions: A Meshtastic mesh running firmware prior to 2.7.6; nodes are identified by a NodeID derived from the MAC address rather than by their public key.
    summary: >-
      Because identity is tied to a MAC-derived NodeID rather than the public
      key, an attacker can forge a NodeInfo on behalf of a victim advertising
      HAM mode (which is unencrypted), downgrading the mesh to the shared channel
      key and overwriting the victim's NodeDB entry.
  - name: Meshtastic duplicated / low-entropy keypairs
    cve:
      - CVE-2025-52464
    refs:
      - cve-2025-52464
    impact: Direct messages to an affected node can be decrypted by anyone holding the cloned key list, and a compromised key used for remote administration allows admin impersonation.
    preconditions: A node flashed by an affected vendor procedure, or a platform with an uninitialised randomness pool, on firmware from 2.5.0 to before 2.6.11.
    summary: >-
      Several vendor flashing procedures shipped duplicated public/private
      keypairs, and weak randomness on some platforms produced low-entropy keys,
      so the long-term identity key that protects direct messages and remote
      administration is not unique to the device.
references:
  - key: demoraes2021
    title: A Systematic Review of Security in the LoRaWAN Network Protocol
    authors: P. de Moraes, A. F. da Conceição
    venue: arXiv:2105.00384 [cs.CR]
    year: 2021
    url: 'https://arxiv.org/abs/2105.00384'
    type: paper
  - key: wesemeyer2020
    title: 'Extensive Security Verification of the LoRaWAN Key-Establishment: Insecurities and Patches'
    authors: S. Wesemeyer, I. Boureanu, Z. Smith, H. Treharne
    venue: 'IEEE European Symposium on Security and Privacy (EuroS&P) 2020, DOI 10.1109/EuroSP48549.2020.00034'
    year: 2020
    url: 'https://conferences.computer.org/eurosp/pdfs/EuroSP2020-2psedXWK6U4prXdo7t91Gm/508700a425/508700a425.pdf'
    type: paper
  - key: cve-2025-55293
    title: 'CVE-2025-55293: Meshtastic NodeInfo packets overwrite any publicKey saved in the NodeDB'
    venue: NVD
    year: 2025
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2025-55293'
    type: cve
  - key: cve-2025-55292
    title: 'CVE-2025-55292: Meshtastic node identity (HAM-mode) spoofing via forged NodeInfo'
    venue: NVD
    year: 2025
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2025-55292'
    type: cve
  - key: cve-2025-52464
    title: 'CVE-2025-52464: Meshtastic repeated public/private keypairs and low-entropy key generation'
    venue: NVD
    year: 2025
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2025-52464'
    type: cve
tools:
  - lorattack
  - laf
  - catsniffer
  - chirpstack
  - catnip
  - meshtastic
  - meshcore
  - wireshark
bsam: []
resources:
  - RFSAM-RES-07
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-22
---
## Mechanism

LoRaWAN splits its security into a join and a data phase, and the availability and identity weaknesses live in how nonces and frame counters are handled rather than in AES-128 itself. In over-the-air activation (OTAA) the JoinRequest travels in clear, carrying the JoinEUI/AppEUI, DevEUI and a DevNonce, and is protected only by a MIC; the key is never transmitted. Because the request is unencrypted and authenticated only by that MIC, an eavesdropper can capture it and feed it back into the authentication procedure as a replay (demoraes2021). Whether that replay helps the attacker depends entirely on the network server's DevNonce policy: on LoRaWAN 1.0.x a server that keeps only a window of recent DevNonce values can be made to accept a stale join once that value has aged out, while a server that deactivates a device on a repeated DevNonce can be driven in the opposite direction, into locking out the legitimate device (a denial of service). The formal Tamarin analysis of the LoRaWAN key-establishment confirms the join procedure is the sensitive surface and that the short-domain 1.0 nonces are a specific weakness, with LoRaWAN 1.1 introducing a Join Server and revised nonce handling to close part of this (wesemeyer2020).

Activation by personalization (ABP) removes the join entirely: the session keys and DevAddr are static and never rotate, and the only replay defence is the frame counter. When that counter resets, on a device reboot or power cycle, or through counter overflow, old captured uplinks fall back inside the server's acceptance window and can be accepted again as fresh frames, which enables both replay and keystream reuse against frame confidentiality (demoraes2021). This is why the specification direction is to keep ABP frame counters in non-volatile storage and to prefer OTAA with strict monotonic validation.

Above LoRaWAN, the dominant LoRa application meshes carry their own identity model, and that is where the sharpest impersonation findings are. In Meshtastic a node is identified by a NodeID derived from its MAC address rather than by its public key, which downgrades the binding between an identity and its key (cve-2025-55292). Three representative, patched findings illustrate the class, and current advisories should be checked for your firmware version:

- Node hijacking by NodeDB key overwrite: prior to 2.6.3, sending a NodeInfo with an empty publicKey first clears a known node's stored key, and a following NodeInfo then stores the attacker's key in the NodeDB, so later direct messages are encrypted to the attacker (cve-2025-55293).
- Identity spoofing and HAM-mode downgrade: prior to 2.7.6, an attacker can forge a NodeInfo on behalf of a victim advertising HAM mode (which provides no encryption), causing other nodes to drop public-key cryptography and fall back to the shared channel key, and to accept changed node details (cve-2025-55292).
- Duplicated or low-entropy identity keys: in 2.5.0 to before 2.6.11, several vendor flashing procedures shipped duplicated public/private keypairs, and an uninitialised randomness pool on some platforms produced low-entropy keys, so the long-term key protecting direct messages and remote administration is not unique to the device (cve-2025-52464).

MeshCore is a second, fast-growing LoRa mesh with its own routing and crypto model, and any identity assessment should enumerate which of the two (or both) a target mesh runs.

> [!FLAG] MeshCore identity spoofing: unlike Meshtastic, no published CVE for a MeshCore node-impersonation or key-overwrite flaw was found during this research. Treat MeshCore identity claims as unverified and test its own advertisement/routing handling directly rather than assuming the Meshtastic findings transfer.

## Procedure

All transmit, replay and decrypt steps below are run only against your own equipment and test devices, on an isolated mesh or a ChirpStack test server you control, ideally inside RF shielding, and only with explicit written permission for the target.

1. Capture a reference set of frames first. Capture the OTAA join and the following uplink/downlink data frames (and, for mesh work, the LoRa application packets) and export them to a LoRaTap PCAP, following RFSAM-RES-07. Confirm in Wireshark that you have at least one JoinRequest and several data uplinks:
   ```bash
   # inspect the captured LoRaWAN frames
   tshark -r capture.pcap -Y lorawan
   ```
   Expected: JoinRequest frames (MType 000) with DevEUI/JoinEUI/DevNonce in clear, and ConfirmedDataUp/UnconfirmedDataUp frames carrying DevAddr and FCnt.

2. Enumerate the target before any active step. From the capture and the device profile, record the LoRaWAN version (1.0.x vs 1.1), the activation mode (OTAA vs ABP), and, for a mesh, which application it runs (Meshtastic vs MeshCore) and its firmware version. For a Meshtastic node you control, read the identity and firmware version:
   ```bash
   meshtastic --info
   meshtastic --nodes
   ```
   Expected: the node's firmware version (compare against the fixed versions 2.6.3, 2.7.6 and 2.6.11), its NodeID, and the NodeDB of known peers with their public keys.

3. Join DoS (authorised). Against a ChirpStack network server you stood up for the test, replay a captured JoinRequest and observe the server's DevNonce handling, then repeat with incrementing DevNonce values to probe saturation and lockout behaviour. Use lorattack or LAF to re-send the captured join frame on the correct channel/SF, and watch the ChirpStack device event log for whether the join is accepted, rejected, or whether the legitimate device is deactivated. Record which policy the server implements (accept-on-aged-nonce versus deactivate-on-repeat).

   > [!FLAG] Exact lorattack/LAF command lines: both tools are under active/stale development (lorattack transmit features are noted as needing more testing; LAF is an ALPHA, last commit 2022). Take the precise replay invocation and flags from each tool's current README at run time rather than from a fixed command here.

4. ABP replay after counter reset (authorised). On your own ABP test device, capture several uplinks, then force a frame counter reset (reboot/power cycle the test device, or use a ChirpStack setting that tolerates resets), and replay a captured uplink. Observe whether the network server accepts the replayed frame as fresh:
   ```bash
   # ChirpStack: the "disable frame-counter validation" / skip-fcnt option
   # models a server that tolerates ABP resets and therefore accepts replays
   ```
   Expected: on a server with strict monotonic FCnt validation the replay is dropped; on one that tolerates resets (or after a genuine reset) the stale uplink is accepted, demonstrating the replay/desync window.

5. Mesh identity spoofing (authorised, own mesh only). On an isolated two-node Meshtastic mesh you own, with a node on firmware in the vulnerable range, test the identity findings: (a) for the NodeDB overwrite (CVE-2025-55293), transmit a crafted NodeInfo with an empty publicKey for a known node, then a second NodeInfo with an attacker key, and check the victim's NodeDB with `meshtastic --nodes` for the substituted key; (b) for the HAM-mode downgrade (CVE-2025-55292), forge a NodeInfo advertising HAM mode for a victim and confirm peers fall back to the shared channel key. Use catnip to capture and decode the mesh traffic and confirm what the other nodes stored.

   > [!FLAG] Crafting the forged NodeInfo packets requires custom firmware or a packet-crafting harness; no maintained push-button tool for these specific Meshtastic exploits was verified during this research. Reproduce only on firmware you control and treat the step as a manual protocol test.

6. Duplicated-key check (CVE-2025-52464). For a node suspected of a cloned vendor key, upgrade to 2.6.11+ (which warns on a known-compromised key) or wipe and regenerate the identity key. The advisory's documented regeneration path uses a complete device wipe and, if a truly high-entropy key is needed, an OpenSSL-generated X25519 key:
   ```bash
   meshtastic --factory-reset-device
   openssl genpkey -algorithm x25519 -outform DER | tail -c32 | base64
   ```
   Expected: a fresh, unique keypair; on 2.6.11+ the device warns if the prior key was on the known-compromised list.

## Field case

Illustrative; replace the placeholders with your own captured values. On an authorised engagement against a private LoRaWAN deployment, a capture of the OTAA join (RFSAM-RES-07) showed a JoinRequest for DevEUI [FILL: DevEUI] with DevNonce [FILL: DevNonce] in clear. Replaying that JoinRequest against the client's test ChirpStack instance produced [FILL: observed server behaviour: accepted / rejected / device deactivated], which identified the server's DevNonce policy as [FILL: policy]. A separate ABP sensor ([FILL: device model]) was power-cycled on the bench; after the reset its frame counter returned to [FILL: FCnt value] and a replayed uplink captured earlier was [FILL: accepted / dropped] by the test server, confirming the replay window.

On the mesh side, a two-node Meshtastic bench running firmware [FILL: version] was used to reproduce the NodeDB overwrite: after transmitting the empty-key then attacker-key NodeInfo pair, `meshtastic --nodes` on the victim showed the stored public key for node [FILL: NodeID] had changed to [FILL: attacker key fingerprint]. The same bench is the harmless demonstration; the identical technique against an unpatched production mesh would let the attacker read direct messages addressed to the impersonated node. Do not run it outside a mesh you own and are authorised to test.

## Remediation

Developer / device vendor: never reset an ABP frame counter in the field and keep it in non-volatile storage; prefer OTAA so session keys rotate per join. On LoRaWAN 1.1 use the Join Server and the revised nonce handling that the formal analysis recommends over the short-domain 1.0 nonces (wesemeyer2020). For LoRa mesh firmware, bind node identity to the public key rather than a MAC-derived id, keep the NodeDB append-only for established keys so an existing key cannot be cleared or overwritten (the fix for CVE-2025-55293), and reject NodeDB updates on a public-key mismatch (the direction taken for CVE-2025-55292).

Integrator: provision a unique, per-device random AppKey and a unique, high-entropy mesh identity key; never ship a default, shared or vendor-cloned key. Verify firmware is past the fixed versions (Meshtastic 2.6.3 for the key overwrite, 2.7.6 for the HAM-mode spoof, 2.6.11/2.6.12 for the duplicated keys) and regenerate any key that may have been cloned by an affected flashing procedure (cve-2025-52464).

Operator: on the network server, enforce strict monotonic frame counter validation and do not enable skip-fcnt / reset tolerance; apply a DevNonce policy that rejects replays without deactivating a legitimate device on a benign repeat, and monitor for join floods and DevNonce saturation. On a mesh, watch for NodeInfo that flips a peer to HAM mode or changes an established public key, and treat such events as impersonation attempts (cve-2025-55292, cve-2025-55293). Keep checking current advisories: the findings cited here are representative, not exhaustive.
