---
id: RFSAM-ZIGBEE-AP-01
title: Assess application-layer command authorization
protocol: ZIGBEE
layer: AP
criticality: high
applicability:
  - Zigbee
deferred: false
objective: >-
  Determine whether a Zigbee device enforces any application-layer authorization
  on Zigbee Cluster Library (ZCL) commands, or whether any node that holds the
  shared PAN-wide network key can read attributes and issue arbitrary cluster
  commands (on/off, level, Door Lock, IAS Zone) that the device acts on, because
  application traffic is protected only by the network key and no end-to-end APS
  application link key is required (authorised testing only).
intro: >-
  Zigbee's security model stops at the shared network key. In the common model,
  ZCL application commands are protected only by that PAN-wide key, so a node
  that holds it (recovered at the CR layer, or held legitimately) can forge and
  inject correctly-encrypted cluster commands, and the device typically executes
  them with no further authentication of the sender. This control tests whether
  the application layer adds any authorization of its own, or whether holding the
  network key is write access to every function, including security-relevant
  clusters such as locks and alarm sensors.
prerequisites:
  hardware:
    - 'A transmit-capable IEEE 802.15.4 radio for the 2.4 GHz band: an ApiMote (KillerBee) or a CatSniffer (CC1352, via catnip). Capture-only dongles (CC2531, nRF Sniffer) can confirm decryption but cannot inject the application frames this control sends.'
    - 'A capture radio to recover the network key and verify decryption (any of the CatSniffer, nRF52840, CC2531, ApiMote or Minino per RFSAM-RES-16), unless the network key is already held.'
  software:
    - "KillerBee (zbdsniff to recover the key from a join, zbscapy / scapy-radio to craft and inject APS/ZCL frames), and Wireshark (Zigbee dissector) to confirm decryption and read the clusters and attributes a device exposes."
  signal:
    freq: '2.4 GHz ISM (2.405 to 2.480 GHz), 16 channels (11 to 26) spaced 5 MHz; sub-GHz 868 MHz (EU) / 902 to 928 MHz (Americas)'
    bandwidth: '2 MHz per channel (2.4 GHz)'
    modulation: 'IEEE 802.15.4 O-QPSK with DSSS, 250 kbps (2.4 GHz); BPSK/O-QPSK at lower rates sub-GHz'
  skill: advanced
attacks:
  - name: ZCL command injection authenticated only by the network key
    refs:
      - securelist2025
      - killerbee
    impact: >-
      An attacker who holds the network key forges an APS/ZCL command frame
      (for example an On/Off cluster toggle of a relay), encrypts and
      authenticates it under the network key with the frame counter advanced, and
      the target endpoint accepts and executes it, so controlling a device needs
      only membership of the mesh, not possession of any per-device credential.
    preconditions: >-
      The attacker holds the PAN-wide network key (recovered per
      RFSAM-ZIGBEE-CR-01 or held legitimately) and can transmit into the PAN, and
      the target endpoint does not require an end-to-end APS application link key
      for the command.
    summary: >-
      Securelist (Kaspersky, 2025) shows that where application data is protected
      only by the network key, a node holding that key can craft a spoofed,
      correctly-counted command frame (a relay toggle) that the endpoint acts on,
      and that exposing the key effectively compromises the entire network.
  - name: Control of security-relevant clusters from a recovered key
    refs:
      - zillner2015
      - securelist2025
    impact: >-
      Because Home Automation door locks, alarm sensors and HVAC use the same
      profile and the same network-key protection as a light bulb, a key
      recovered from one sniffed join yields command authority over
      safety-critical clusters (Door Lock lock/unlock, IAS Zone), not just
      cosmetic ones.
    preconditions: >-
      The target exposes a security-relevant cluster and, like the rest of the
      profile, protects it with only the network key (no end-to-end application
      link key or out-of-band confirmation such as a PIN for a remote unlock).
    summary: >-
      Zillner (Cognosec, Black Hat 2015) observed that security-relevant Home
      Automation devices share the bulb profile, so the network-key break is not
      limited to harmless devices; the finding is command authority over whatever
      clusters the device exposes.
  - name: No end-to-end application protection (APS application link key optional)
    refs:
      - silabs-security
      - csa-zigbee-r23
      - securelist2025
    impact: >-
      With no application link key in force, every router on the path shares the
      network key and can read and forge the APS payload, so there is no
      cryptographic separation between a legitimate coordinator and any other
      key-holding node at the application layer.
    preconditions: >-
      The deployment relies on the network key alone for application traffic and
      does not provision and require APS application link keys between the
      controller and each device.
    summary: >-
      APS application link keys provide end-to-end protection between two devices
      but, per the Silicon Labs documentation, are "not required for normal
      operation"; where they are absent the network-key model is explicitly not
      end-to-end and is not recommended (securelist2025).
references:
  - key: zillner2015
    title: 'ZigBee Exploited: The Good, the Bad and the Ugly'
    authors: Tobias Zillner (Cognosec)
    venue: Black Hat USA 2015 (whitepaper)
    year: 2015
    url: 'https://media.kasperskycontenthub.com/wp-content/uploads/sites/43/2015/11/20081735/us-15-Zillner-ZigBee-Exploited-The-Good-The-Bad-And-The-Ugly-wp.pdf'
    type: talk
  - key: securelist2025
    title: 'Turn me on, turn me off: Zigbee assessment in industrial environments'
    authors: Haidar Kabibo (Kaspersky)
    venue: Securelist (Kaspersky)
    year: 2025
    url: 'https://securelist.com/zigbee-protocol-security-assessment/118373/'
    type: blog
  - key: silabs-security
    title: 'Zigbee Security: Standard Security (network key, application link keys, trust center link key)'
    authors: Silicon Labs
    venue: Silicon Labs Documentation
    year: 2026
    url: 'https://docs.silabs.com/zigbee/latest/zigbee-security/03-standard-security'
    type: standard
  - key: csa-zigbee-r23
    title: 'Zigbee Specification, Revision 23 (Zigbee Document 05-3474-23)'
    authors: Connectivity Standards Alliance
    venue: Connectivity Standards Alliance
    year: 2023
    url: 'https://csa-iot.org/wp-content/uploads/2023/04/05-3474-23-csg-zigbee-specification-compressed.pdf'
    type: spec
  - key: killerbee
    title: 'KillerBee: IEEE 802.15.4 / ZigBee Security Research Toolkit (zbdsniff, zbscapy, zbreplay)'
    authors: River Loop Security
    venue: GitHub
    year: 2023
    url: 'https://github.com/riverloopsec/killerbee'
    type: tool
  - key: wireshark-zbee-nwk
    title: 'Display Filter Reference: ZigBee Network Layer (zbee_nwk) and Application Support / ZCL dissection'
    authors: The Wireshark team
    venue: Wireshark Documentation
    url: 'https://www.wireshark.org/docs/dfref/z/zbee_nwk.html'
    type: tool
tools:
  - killerbee
  - apimote
  - zbdsniff
  - wireshark
  - catnip
bsam: []
resources:
  - RFSAM-RES-16
  - RFSAM-RES-17
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---
## Mechanism

Zigbee's confidentiality and integrity rest on AES-128-CCM* applied at the network (NWK) layer with a single PAN-wide network key, which encrypts all network-layer transmissions (silabs-security, csa-zigbee-r23). Above the NWK layer sits the Application Support Sublayer (APS) and, on top of it, the Zigbee Cluster Library (ZCL): the clusters and commands that make a device do something, On/Off, Level Control, Thermostat, Door Lock, IAS Zone (csa-zigbee-r23). The security question at this layer is simple: once a frame is network-key-encrypted and routed to an endpoint, does the endpoint apply any further check on who sent it before acting on the ZCL command?

In the common deployment model the answer is no, and the reason is structural. Securelist's 2025 assessment describes the model plainly: "the network key encrypts the Application Support Sublayer (APS) data", "each router along the route can decrypt the APS payload", and "because every router on the path shares the network key, this encryption method is not considered end-to-end" (securelist2025). The network key is therefore not a transport secret between two endpoints but a shared PAN credential, and "exposing the key effectively compromises the entire network" because it "could allow an attacker to read and forge many types of network traffic" (securelist2025). Concretely, Securelist crafts a spoofed packet that must be "encrypted and authenticated with the network key" with "the frame counter and any application counter advanced so the endpoint accepts it", and the forged frame is the On/Off command the coordinator normally sends to toggle a relay (securelist2025). That is the whole attack class at this layer: hold the key, forge a correctly-counted ZCL frame, and the device acts on it.

Zigbee does define a stronger option, the APS application link key, which provides "end-to-end protection of the APS payload between the two devices" (securelist2025). But per the Silicon Labs documentation these application link keys "are separate from the trust center link key and not required for normal operation" and are used "for APS-level encryption between two devices in the network, neither of which is the trust center" (silabs-security). Where a product does not provision and require them, as is typical in Home Automation and Zigbee 3.0 lighting profiles, application commands fall back to network-key-only protection, which Securelist states outright "is not recommended" and should be supplemented with application-level end-to-end encryption (securelist2025). This control exists to test, per device, which of those two worlds the target is in.

The consequence is not limited to cosmetic devices. Zillner observed that Home Automation door locks and HVAC use the same profile, and therefore the same network-key protection, as light bulbs, so a network key recovered from a single sniffed join is command authority over whatever clusters the device exposes, including security-relevant ones (zillner2015). The recovered key assessed at the CR layer (see /RFSAM/controls/rfsam-zigbee-cr-01) is the input here; this control measures what that key is actually worth at the application layer.

> [!FLAG] per-device authorization is exactly what this control measures, not a universal given: Securelist notes that whether a node holding the network key can send a given cluster command ultimately "depends on the application's own authorization checks", which that article does not enumerate. Some profiles and vendors add application-layer safeguards (for example Smart Energy mandates application link keys, and some locks require a separate PIN or out-of-band confirmation for a remote unlock). Do not assert "any command is accepted" for a given device without demonstrating it on an authorised test unit; a device that rejects a network-key-only command is itself the (good) finding.

Treat the tool and reference lists here as representative, not exhaustive, and confirm current vendor advisories and the stack version for the specific device under test.

## Procedure

> Authorised testing only throughout. Use your own equipment and dedicated test
> devices, work inside RF shielding (a screened enclosure or a controlled lab) so
> injected commands cannot reach production devices or a neighbour's hardware, and
> have explicit written permission for every transmit step. Injecting ZCL commands
> changes the state of real devices, and a Door Lock or IAS Zone test must be run
> only against a dedicated test unit.

1. **Hold the network key.** Either use a key you are authorised to hold, or recover it from a captured join per /RFSAM/controls/rfsam-zigbee-cr-01 (RFSAM-RES-16 to capture the join, RFSAM-RES-17 to extract the key):
   ```bash
   zbdsniff join.pcap
   ```
   Expected: the 128-bit network key printed in hex when the join transport was weak. If recovery fails (a per-device install code protected the join), you do not hold the key and cannot run the injection steps; record that as the secure outcome for the CR layer and stop here.

2. **Confirm decryption and enumerate the application surface (passive).** Load the key into Wireshark (Edit, Preferences, Protocols, ZigBee, Pre-configured keys), reload the capture, and read which endpoints, clusters and attributes the target exposes before sending anything:
   ```text
   zbee_aps                 # APS-layer frames
   zbee_zcl                 # ZCL commands and attribute reports after decryption
   ```
   Expected: previously-opaque payloads dissect into readable cluster traffic (wireshark-zbee-nwk). Note the target's short/extended address, its endpoints, and the clusters present (for example 0x0006 On/Off, 0x0008 Level, 0x0101 Door Lock, 0x0500 IAS Zone). This tells you what application functions are reachable.

3. **Read attributes as a non-state-changing reachability probe (active, authorised).** Before changing any state, prove the device answers application requests from a node that holds only the network key. Using KillerBee's scapy session on a transmit-capable radio (ApiMote), build a ZCL Read Attributes request to the target endpoint, network-key-encrypted with the frame counter advanced, and send it:
   ```bash
   zbscapy        # KillerBee interactive scapy shell with the Dot15d4 / ZigBee layers
   ```
   Expected: a ZCL Read Attributes Response carrying the requested values (for example the On/Off cluster's current state). A response proves the application layer acts on a request secured only by the network key, with no application link key in force.

4. **Inject a benign state change against a test device (active, authorised, shielded).** Forge an On/Off or Identify command to a dedicated test relay or bulb and confirm it executes, reproducing the Securelist relay-toggle result (securelist2025):
   ```text
   # in zbscapy: build ZCL On/Off (cluster 0x0006) toggle to the target endpoint,
   # NWK-encrypt under the network key, advance the frame counter, transmit
   ```
   Expected: the test device toggles. If it acts on the frame, application commands require nothing beyond the shared key, the core finding of this control.

5. **Test for an end-to-end requirement.** Repeat the command with only network-key security (no APS application link key) and observe acceptance; where you can, provision an APS application link key and repeat. A device that accepts the network-key-only command has no end-to-end application protection (silabs-security, securelist2025). A device that rejects it until an application link key is used is the secure outcome, record which.

6. **Security-relevant cluster test (destructive, authorised, test units only).** Only against a dedicated test lock or alarm sensor inside shielding, with explicit permission, craft the sensitive command (Door Lock cluster 0x0101 Unlock Door, or an IAS Zone status manipulation) and see whether the device acts on it with network-key security alone, or demands a separate credential such as a PIN (zillner2015).
   Expected: if a test lock unlocks on a network-key-only ZCL command, the finding is that a recovered network key confers physical access; if it requires a PIN or an application link key, record that mitigation.

7. **Record the result per cluster:** which clusters answered a network-key-only read, which executed a network-key-only command, whether any required an application link key or out-of-band confirmation, and whether any security-relevant cluster (Door Lock, IAS Zone) was controllable. Each cluster that acts on a network-key-only command is an application-layer authorization gap.

## Field case

The public anchor for this control is Securelist's 2025 industrial assessment, which does not need a first-party capture to demonstrate the mechanism: holding the network key, the authors craft a spoofed On/Off frame, "encrypted and authenticated with the network key" with "the frame counter and any application counter advanced so the endpoint accepts it", and toggle an industrial relay the coordinator would normally control, after establishing that "exposing the key effectively compromises the entire network" (securelist2025). That is the On/Off cluster case of this field case: a key-holding node issues the command and the endpoint obeys, with no application-layer credential in between.

To exercise the method on your own authorised network, stand up a test relay (On/Off cluster) and a dedicated test lock (Door Lock cluster), recover or load the network key, and work through the table:

```text
# application-layer authorization findings; row A = Securelist public relay-toggle result
endpoint / cluster            network-key-only read   network-key-only command   APS link key required?   result
industrial relay / 0x0006     y                       y (toggle executed)        n                        no app-layer auth
[FILL: test relay / 0x0006]   [FILL: y/n]             [FILL: y/n]                [FILL: y/n]              [FILL: ...]
[FILL: test lock / 0x0101]    [FILL: y/n]             [FILL: unlock y/n]         [FILL: y/n]              [FILL: PIN required?]
```

The expected shape, where the deployment relies on the network key alone, is that every reachable cluster answers reads and executes commands from any key-holding node, so a key recovered at the CR layer is full application control. A device that refuses a network-key-only command, or a lock that demands a PIN for a remote unlock, is the mitigated outcome and must be recorded as such. Row A is the documented public Securelist result; every `[FILL: ...]` cell is a placeholder for your own authorised lab run and must not be presented as a measured finding. Do not infer the lock row from the relay row: the whole point of this control is that security-relevant clusters may or may not add their own authorization, and that must be tested per device.

## Remediation

**Developer (device / stack).** Do not rely on the shared network key to authorize application commands. Provision and require APS application link keys for end-to-end protection between the controller and each device, so a frame secured only by the network key is not sufficient to drive a cluster (silabs-security, securelist2025). For security-relevant clusters (Door Lock, IAS Zone), require an additional out-of-band credential (for example a PIN for a remote unlock) and reject commands that lack it, and validate the APS and ZCL frame counters so replayed or forged frames are refused (securelist2025). Follow Securelist's guidance to add application-level end-to-end encryption rather than depend on the network-key model, which "is not recommended" (securelist2025).

**Integrator (hub / Trust Center).** Prefer stacks and profiles that provision application link keys, and treat the network key as a confidentiality boundary for the mesh, not an authorization boundary for devices: assume any key-holding node can reach every device that lacks its own application-layer check (securelist2025). Where the product supports it, enable per-device application link keys for anything safety-relevant, and segment or physically isolate security-critical devices (locks, alarms) from a network whose key, once recovered, grants command authority over them (zillner2015).

**Operator (deployment).** Recognise that recovering the network key (see /RFSAM/controls/rfsam-zigbee-cr-01) is, in the common model, write access to every device function, not merely read access to the mesh, so keep the permit-join window closed, rotate the network key where the hub allows it, and commission inside RF shielding so a join (and thus the key) is harder to capture (securelist2025). Treat unexplained device actuations (a relay toggling, a lock cycling, a sensor reporting a false state) as possible application-layer command injection, and prefer devices and profiles that require a separate credential for security-relevant actions.
