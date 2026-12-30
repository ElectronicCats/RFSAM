---
id: RFSAM-LORA-AP-01
title: Mesh application and key model (Meshtastic/MeshCore)
protocol: LORA
layer: AP
criticality: high
applicability:
  - Meshtastic
  - MeshCore
  - LoRa mesh
deferred: false
objective: >-
  Determine whether a LoRa mesh application (Meshtastic or MeshCore) actually
  protects message confidentiality and integrity: whether channels rely on a
  default or shared pre-shared key, whether the public-key direct-message path
  can be downgraded or spoofed, and whether the device is exposed to the stack's
  published advisory history for key generation and key storage.
intro: >-
  Above the LoRaWAN MAC the richer LoRa surface in most real deployments is a
  mesh application, Meshtastic or MeshCore, each with its own channel and
  public-key crypto. Confidentiality hangs off a channel pre-shared key (the
  public default key is published) and, for direct messages, a per-node
  key pair; this control checks the key model and the device's exposure to the
  stack's advisory history rather than re-deriving the LoRaWAN crypto assessed at
  RFSAM-LORA-CR-01.
prerequisites:
  hardware:
    - 'A single-board LoRa capture path on the regional band (CatSniffer SX1262 for catnip), or a wideband SDR for the LoRa Wideband Decoder (bladeRF 2.0 micro / USRP B210)'
    - 'A Meshtastic or MeshCore node you are authorised to enumerate (to read its channel and key configuration over USB/BLE)'
  software:
    - 'catnip (CatSniffer Meshtastic suite: config / live / decode / dashboard), and/or the LoRa Wideband Decoder for whole-sub-band intercept; the Meshtastic Python CLI for node enumeration; Wireshark for frame inspection'
  signal:
    freq: '863 to 870 MHz (EU868) / 902 to 928 MHz (US915); Meshtastic US default channel centre 906.875 MHz'
    bandwidth: '125 / 250 / 500 kHz (Meshtastic LongFast default: SF11, 250 kHz)'
    modulation: 'CSS (Chirp Spread Spectrum), SF7 to SF12'
  skill: advanced
attacks:
  - name: Readable traffic on a default or shared channel key
    refs:
      - meshtastic-encryption
    impact: >-
      Anyone holding the channel pre-shared key can decrypt and forge every
      message on that channel; on the default public channel the key is published,
      so the traffic is effectively in the clear.
    preconditions: >-
      The channel uses the published Meshtastic default key (base64 AQ==) or a
      pre-shared key distributed openly / shared across a large group.
    summary: >-
      Meshtastic channels are symmetric: AES-128 or AES-256 in CTR mode keyed by a
      channel PSK, and the primary default channel uses the published key AQ==, so
      confidentiality on default/shared channels is only as good as key secrecy.
  - name: Direct-message downgrade and legacy-encryption spoofing
    cve:
      - CVE-2025-53627
      - CVE-2025-21608
    refs:
      - cve-2025-53627
      - cve-2025-21608
    impact: >-
      An attacker who knows a channel PSK can craft a direct message that the
      client presents as a public-key-encrypted DM, impersonating any node;
      forged packets injected over MQTT without PKI can likewise surface as direct
      messages.
    preconditions: >-
      For CVE-2025-53627, victim firmware >= 2.5 and < 2.7.15 and knowledge of the
      symmetric channel key (trivial on default/public channels); for
      CVE-2025-21608, a node bridged to MQTT.
    summary: >-
      PKI direct messages silently fall back to legacy AES-256-CTR channel
      encryption when the pki_encrypted flag is absent, and clients did not
      distinguish the two, so a channel-key holder can spoof DMs that appear
      end-to-end encrypted.
  - name: Repeated or low-entropy public/private keypairs
    cve:
      - CVE-2025-52464
    refs:
      - cve-2025-52464
    impact: >-
      Duplicated or low-entropy X25519 keypairs let an attacker who has compiled
      the list of compromised keys decrypt captured direct messages, and (if a
      compromised key is a remote administrator, or by deriving the shared key)
      impersonate an administrator to a remote node.
    preconditions: >-
      A device whose keypair was produced by an affected vendor flashing procedure
      or generated on a platform where the randomness pool was not properly
      initialised, on firmware before 2.6.11.
    summary: >-
      Vendor flashing procedures produced duplicated keypairs and the crypto
      library's RNG pool was not always initialised, yielding low-entropy keys;
      the fix delays key generation and warns on (then wipes) known compromised
      keys.
  - name: NodeDB public-key overwrite via crafted NodeInfo
    cve:
      - CVE-2025-55293
    refs:
      - cve-2025-55293
    impact: >-
      An attacker who can inject NodeInfo packets can replace a known node's
      stored public key with their own, so direct messages intended for that node
      are encrypted to the attacker's key: interception and impersonation.
    preconditions: >-
      Ability to transmit NodeInfo packets reaching the target node, on firmware
      that did not reject a public-key overwrite.
    summary: >-
      Sending NodeInfo with an empty publicKey first clears the stored key, then a
      second NodeInfo installs an attacker-controlled key in the NodeDB, defeating
      the public-key trust the DM path depends on.
  - name: MQTT authentication/authorization bypass
    cve:
      - CVE-2024-47078
    refs:
      - cve-2024-47078
    impact: >-
      Weaknesses in the MQTT implementation allow authentication and authorization
      bypass, resulting in unauthorized control of MQTT-connected nodes.
    preconditions: >-
      Nodes bridged to a shared or private MQTT server, on unpatched firmware.
    summary: >-
      Many deployments bridge the mesh to MQTT for internet transport; multiple
      MQTT implementation weaknesses allowed bypassing authentication and
      authorization and taking unauthorized control of connected nodes.
references:
  - key: meshtastic-encryption
    title: 'Meshtastic: Encryption, MQTT, and Security'
    authors: Meshtastic project
    venue: Meshtastic documentation
    year: 2026
    url: 'https://meshtastic.org/docs/overview/encryption/'
    type: spec
  - key: cve-2025-52464
    title: 'CVE-2025-52464: Meshtastic repeated public/private keypairs (GHSA-gq7v-jr8c-mfr7)'
    venue: GitHub Security Advisory (Meshtastic firmware)
    year: 2025
    url: 'https://github.com/meshtastic/firmware/security/advisories/GHSA-gq7v-jr8c-mfr7'
    type: cve
  - key: cve-2025-55293
    title: 'CVE-2025-55293: Crafted NodeInfo packets overwrite any publicKey in the NodeDB (GHSA-95pq-gj5v-4fg2)'
    venue: GitHub Security Advisory (Meshtastic firmware)
    year: 2025
    url: 'https://github.com/meshtastic/firmware/security/advisories/GHSA-95pq-gj5v-4fg2'
    type: cve
  - key: cve-2025-53627
    title: 'CVE-2025-53627: Forged DMs with no PKC show up as encrypted (GHSA-377p-prwp-4hwf)'
    venue: GitHub Security Advisory (Meshtastic firmware)
    year: 2025
    url: 'https://github.com/meshtastic/firmware/security/advisories/GHSA-377p-prwp-4hwf'
    type: cve
  - key: cve-2025-21608
    title: 'CVE-2025-21608: Forged packets (without PKI) over MQTT can show up in direct messages (GHSA-c967-qc39-3hf5)'
    venue: GitHub Security Advisory (Meshtastic firmware)
    year: 2025
    url: 'https://github.com/meshtastic/firmware/security/advisories/GHSA-c967-qc39-3hf5'
    type: cve
  - key: cve-2024-47078
    title: 'CVE-2024-47078: Authentication/Authorization Bypass via MQTT (GHSA-vqcq-wjwx-7252)'
    venue: GitHub Security Advisory (Meshtastic firmware)
    year: 2024
    url: 'https://github.com/meshtastic/firmware/security/advisories/GHSA-vqcq-wjwx-7252'
    type: cve
  - key: meshtastic-firmware
    title: 'Meshtastic firmware (security advisories tab tracks the live advisory history)'
    authors: Meshtastic project
    venue: GitHub
    year: 2026
    url: 'https://github.com/meshtastic/firmware'
    type: tool
  - key: meshcore-repo
    title: 'MeshCore: lightweight hybrid-routing mesh protocol for LoRa packet radios (Ed25519 identities, AES-128 payload crypto)'
    authors: MeshCore project
    venue: GitHub
    year: 2026
    url: 'https://github.com/meshcore-dev/MeshCore'
    type: tool
  - key: meshcore-packet
    title: 'MeshCore packet format (payload types, v1 payload version: 1-byte hashes, 2-byte MAC)'
    authors: MeshCore project
    venue: GitHub
    year: 2026
    url: 'https://github.com/meshcore-dev/MeshCore/blob/main/docs/packet_format.md'
    type: spec
tools:
  - meshtastic
  - meshcore
  - catnip
  - lora-wideband-decoder
  - wireshark
bsam: []
resources:
  - RFSAM-RES-07
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-22
---

## Mechanism

Above the LoRaWAN MAC there is little universal protocol, but the LoRa application layer most real deployments in scope actually run is a mesh messaging stack, Meshtastic or MeshCore, and each carries its own confidentiality and key model. This control assesses that model and the device's exposure to the stack's published advisory history. Treat the Meshtastic advisory corpus below as representative of a live, moving history: check the firmware's security advisories tab for the current list before asserting a given device is or is not affected [meshtastic-firmware].

**Meshtastic: channel PSK plus public-key direct messages.** Every Meshtastic channel has its own pre-shared key; messages are encrypted with AES in CTR mode, a 16-byte key giving AES-128 and a 32-byte key giving AES-256. The primary default channel uses the published key `AQ==`, so anyone with that key (that is, anyone) can read and forge default-channel traffic [meshtastic-encryption]. The packet header (sender, destination, channel number) is not encrypted and is readable without any key; only the payload needs the PSK [meshtastic-encryption]. From firmware 2.5 Meshtastic added public-key direct messages: each node has an X25519 key pair, the sender combines its private key with the recipient's public key to derive a shared key, and that key encrypts the message with AES-256-CCM (authenticated) [meshtastic-encryption][cve-2025-53627]. From 2.8.1 a channel may enable AEAD (AES-CCM with a 12-byte tag) so altered or forged channel packets are rejected [meshtastic-encryption].

That public-key path has a documented advisory history worth checking at this layer. The direct-message PKI silently falls back to legacy AES-256-CTR channel encryption when the `pki_encrypted` flag is absent, an intentional backwards-compatibility choice, but clients did not distinguish a true PKC message from a legacy one, so a holder of the (often default/public) channel key could craft a direct message that the recipient's client displayed as public-key encrypted, a downgrade and impersonation path fixed at the firmware level in 2.7.15 (CVE-2025-53627); the MQTT variant let forged packets without PKI surface as direct messages (CVE-2025-21608) [cve-2025-53627][cve-2025-21608]. Separately, affected vendor flashing procedures produced duplicated keypairs and the crypto library's randomness pool was not always initialised, yielding low-entropy keys, so an attacker holding the list of compromised keys could decrypt captured DMs and impersonate a remote administrator; 2.6.11 warns and 2.6.12 wipes known compromised keys (CVE-2025-52464) [cve-2025-52464]. A crafted NodeInfo (empty public key first, then a new one) could overwrite a known node's stored public key in the NodeDB, substituting an attacker key under the DM trust model (CVE-2025-55293) [cve-2025-55293]. And because many deployments bridge the mesh to MQTT, MQTT implementation weaknesses allowed authentication and authorization bypass and unauthorized node control (CVE-2024-47078) [cve-2024-47078].

**MeshCore: Ed25519 identities, AES-128 payloads, short MAC.** MeshCore is a lighter hybrid-routing stack. A node's identity is an Ed25519 public key (signatures are verified against it, and the routing path hash is a prefix of that public key); for direct messages it performs an ECDH exchange with the Ed25519 key transposed to Curve25519 to derive a shared secret [meshcore-repo]. Payloads are encrypted with AES-128 keyed by that shared secret (final block zero-padded), and the stack's encrypt-then-MAC inserts a MAC in the leading bytes of the ciphertext; in the version 1 payload format that MAC is only 2 bytes, and group text and group datagram payload types are marked unverified [meshcore-repo][meshcore-packet]. When enumerating what a target mesh runs, account for MeshCore as a second, structurally different application layer rather than assuming Meshtastic.

> [!FLAG] MeshCore's 2-byte MAC on the version 1 payload format (meshcore-packet) and the AES-128 payload cipher (meshcore-repo source) are read from the project's own packet-format spec and source; whether the truncated MAC is practically forgeable, and the strength of the group-channel key model, have not been demonstrated here and need a dedicated MeshCore crypto review.

> [!FLAG] The affected-version boundaries cited (for example DM downgrade fixed in 2.7.15, keypair issue before 2.6.11) come from the Meshtastic GitHub Security Advisories; the exact patch status of a specific deployment must be checked per device against the current advisories tab (meshtastic-firmware), not assumed from this list.

> [!FLAG] The CVE entries were verified against the Meshtastic GitHub Security Advisories (GitHub is the CNA for these CVEs) because the NVD detail pages render their content with JavaScript and could not be read directly; a reviewer should cross-check each CVE's NVD page and CVSS vector.

## Procedure

> Authorised testing only. Enumerate, capture, decrypt and (for any transmit or
> injection step) exercise only meshes and nodes you own or have explicit written
> permission to test, on your own equipment or a test mesh, ideally RF-shielded.
> Decrypting another operator's traffic, or injecting NodeInfo / MQTT / direct
> messages into a mesh you do not control, is out of scope and may be unlawful.

1. **Identify the application stack and firmware version.** From the IG step and a node you are authorised to enumerate, establish whether the mesh is Meshtastic or MeshCore and record the firmware version (the version determines advisory exposure). For a Meshtastic node over USB/BLE:
   ```bash
   meshtastic --info
   ```
   Expected: the node metadata (firmware version, region, modem preset), the channel list with each channel's URL, and the node's public key. Record the firmware version for step 4.

2. **Assess the channel key model.** Read each channel's configuration and check whether it uses the published default key or a widely shared PSK. The channel URL printed by `--info` encodes the PSK; export the config to inspect the raw key:
   ```bash
   meshtastic --export-config > node-config.yaml
   # then pull the channel PSKs out of the export with catnip
   catnip meshtastic config node-config.yaml
   ```
   Expected: one PSK per channel. A key of `AQ==` (or a single-byte/default value) is the published default: traffic on that channel is readable by anyone [meshtastic-encryption]. A PSK shared openly across a large group is the same finding in practice. Record which channels, if any, carry a non-default per-deployment key.

3. **Confirm confidentiality against a capture.** Capture default-channel traffic and confirm whether it decrypts with the known/default key, demonstrating the exposure, or stays opaque. With a CatSniffer on the US default channel:
   ```bash
   # live decode on the US default channel (LongFast preset)
   catnip meshtastic live -f 906.875 -ps LongFast
   # or decode a single captured hex packet with the open/default key
   catnip meshtastic decode -i <HEX_PACKET> -k nokey
   ```
   For whole-sub-band intercept when the exact channel/SF is unknown, stream wideband IQ into the LoRa Wideband Decoder and read the decoded Meshtastic/MeshCore packets and node identities in its local web UI. Expected: default-channel payloads decode to plaintext protobuf (confidentiality depends only on key secrecy); payloads on a channel with a secret per-deployment PSK stay encrypted. The unencrypted header (sender, destination, channel) is readable either way [meshtastic-encryption].

4. **Check the device against the advisory history.** Compare the recorded firmware version against the stack's published advisories, focusing on the key-handling and message-confidentiality class: DM downgrade/legacy spoofing (CVE-2025-53627, fixed 2.7.15; CVE-2025-21608 over MQTT), duplicated/low-entropy keypairs (CVE-2025-52464, 2.6.11/2.6.12), NodeDB public-key overwrite (CVE-2025-55293), and MQTT auth/authz bypass (CVE-2024-47078) [cve-2025-53627][cve-2025-21608][cve-2025-52464][cve-2025-55293][cve-2024-47078]. Treat this list as representative and read the live advisories tab for anything newer [meshtastic-firmware].

5. **Assess the direct-message PKI handling.** For a Meshtastic node on firmware before 2.7.15, verify whether the client distinguishes a public-key-encrypted DM from a legacy channel-key DM; a client that shows no difference is exposed to the downgrade/spoofing path [cve-2025-53627]. Check for a keypair generated under the affected conditions (a key present in the published compromised-key list, or generated before 2.6.11 on an affected platform); 2.6.11+ warns when a compromised key is detected [cve-2025-52464].

6. **Record the result per node:** stack and version; channel key status (default/shared vs secret per-deployment); whether default-channel traffic decrypted in step 3; DM PKI handling (distinguishes PKC vs legacy, or not); keypair provenance (possibly compromised vs freshly generated); and MQTT bridging exposure. Each positive is a confidentiality or integrity gap in the mesh application layer.

## Field case

Illustrative walkthrough; substitute the values you capture on your own authorised test mesh. Do not treat the placeholders below as measured findings.

To reproduce against a mesh you control, stand up two Meshtastic nodes on the default public channel and one on a channel with a secret per-deployment PSK, then enumerate and capture:

```text
# per-node mesh application findings from an authorised test enumeration + capture
node / role        stack       fw version   channel key        default-ch decrypt   DM PKI distinguishes   MQTT bridged
[FILL: node id]    Meshtastic  [FILL: ver]  default (AQ==)     [FILL: yes/no]       [FILL: yes/no]         [FILL: y/n]
[FILL: node id]    Meshtastic  [FILL: ver]  secret per-deploy  [FILL: opaque]       [FILL: yes/no]         [FILL: y/n]
[FILL: node id]    MeshCore    [FILL: ver]  [FILL: ...]        n/a (Ed25519 DM)     n/a                    [FILL: y/n]
```

The expected shape: on the default public channel, catnip decodes the payloads to plaintext with the published key (confidentiality holds only where a secret PSK is set), and the unencrypted header (`[FILL: sender]` to `[FILL: dest]` on channel `[FILL: n]`) is readable regardless [meshtastic-encryption]. A node left on a firmware before 2.7.15 whose client does not flag legacy-vs-PKC is recorded as exposed to the DM downgrade path [cve-2025-53627]; a node whose public key appears in the published compromised-key set is recorded as exposed to keypair reuse [cve-2025-52464]. The `[FILL: ...]` cells are placeholders for values from your own authorised capture, not results.

## Remediation

**Developer (stack / firmware).** Keep devices on current firmware so the key-handling fixes apply: enforce public-key direct messages at the firmware level rather than silently falling back to channel encryption (the 2.7.15 fix for CVE-2025-53627), warn on and wipe known compromised keys (the 2.6.11/2.6.12 fixes for CVE-2025-52464), and reject public-key overwrites in the NodeDB (the fix for CVE-2025-55293) [cve-2025-53627][cve-2025-52464][cve-2025-55293]. Generate key material from a properly initialised randomness pool and delay key generation until there is adequate entropy, so flashing procedures cannot clone keypairs [cve-2025-52464].

**Integrator (deployment / client).** Surface the encryption state to the user: a client must distinguish a public-key-encrypted direct message from a legacy channel-key one, or the downgrade path is invisible [cve-2025-53627]. Do not operate sensitive traffic on the default public channel or on any widely shared PSK; set a secret, per-deployment channel key, and enable AEAD channels (AES-CCM) on Meshtastic 2.8.1+ so forged channel packets are rejected [meshtastic-encryption]. If the mesh is bridged to MQTT, keep firmware patched against the MQTT auth/authz bypass and restrict the MQTT server, since the bridge is an injection path into direct messages [cve-2024-47078][cve-2025-21608].

**Operator (fleet).** Treat the channel PSK and each node's key pair as secrets to manage: rotate a channel key that has been widely shared, regenerate any key pair that may have been cloned or generated under the low-entropy conditions (a full device wipe, for example `meshtastic --factory-reset-device`, followed by regenerating a high-entropy X25519 key), and audit nodes for compromised keys [cve-2025-52464]. Periodically re-run this enumeration against your own mesh as a monitoring control: a node on the default channel, an out-of-date firmware, or a client that cannot tell PKC from legacy is a provisioning gap to fix, not merely an attacker's opportunity.
