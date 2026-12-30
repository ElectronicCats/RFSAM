---
id: RFSAM-THREAD-AP-01
title: Matter fabric and commissioning exposure
protocol: THREAD
layer: AP
criticality: high
applicability:
  - Thread
  - Matter-over-Thread
  - Matter-over-Wi-Fi
deferred: false
objective: >-
  Determine what a commissioned controller can learn and do at the Matter
  application layer: enumerate every fabric (administrator) on a node, detect a
  hidden or unexpected admin, test whether an existing admin can add a second
  admin through an open commissioning window, and confirm whether the device's
  commissioning trust (device attestation against the Distributed Compliance
  Ledger) and its Access Control List actually constrain a freshly added
  controller.
intro: >-
  Matter's operational crypto (certificate-authenticated CASE) is strong, so the
  application-layer finding is not decryption but trust: a node is multi-admin by
  design, it can sit on several fabrics at once, any admin can open a fresh
  commissioning window to add another, and the device attests to the controller
  but the controller is not required to prove trustworthiness back. This control
  enumerates the fabrics and Access Control List a commissioned controller sees,
  checks for a hidden or covert admin, and tests the commissioning-trust gate
  (device attestation and the Distributed Compliance Ledger), without breaking
  any cipher.
prerequisites:
  hardware:
    - 'A host running the connectedhomeip controller stack (chip-tool / chip-repl / python-matter-server)'
    - 'A host Bluetooth LE adapter only for the initial BLE commissioning; operational application-layer interaction rides Thread (via a Border Router) or Wi-Fi'
    - 'For Matter-over-Thread, a Thread Border Router so the controller host can reach the node over IPv6'
  software:
    - 'chip-tool and chip-repl from the connectedhomeip SDK; optionally python-matter-server as a standing controller'
    - 'A Distributed Compliance Ledger client or the public DCL web UI (matter-dcl) to resolve Vendor ID / Product ID and attestation roots'
  signal:
    freq: '2.405 to 2.480 GHz (IEEE 802.15.4 channels 11 to 26) for Matter-over-Thread, or 2.4/5 GHz for Matter-over-Wi-Fi; application-layer traffic is IPv6/UDP above the link, not an RF capture'
    bandwidth: 'n/a (operational Matter interaction is over IP, not a raw radio capture)'
    modulation: 'O-QPSK (DSSS) 802.15.4 under Thread, or OFDM under Wi-Fi; the application layer is transport-agnostic'
  skill: advanced
attacks:
  - name: Fabric enumeration via the Operational Credentials cluster
    refs:
      - matter-core-spec
      - hidden-control-ndss
    impact: >-
      A commissioned controller reads the Fabrics attribute and lists every
      fabric (administrator) on the node, each with its Vendor ID, Label, Fabric
      Index and operational Node ID, revealing which ecosystems administer the
      device and exposing any fabric the owner did not intend.
    preconditions: >-
      A controller already commissioned onto one fabric (the commissioning gate
      at the Attack layer), reading over a CASE-secured operational session; no
      cipher is broken.
    summary: >-
      The Operational Credentials cluster's Fabrics / CommissionedFabrics
      attributes enumerate every administering fabric on a Matter node, the
      application-layer basis for spotting a hidden or unexpected admin.
  - name: Hidden fabric / covert Matter controller (UMCCI)
    refs:
      - hidden-control-ndss
    impact: >-
      An administrator's presence can be concealed from a user-facing controller
      app, giving a covert, persistent admin that an unauthorized party uses to
      control the device, and that can downgrade or remove the legitimate
      owner's privileges.
    preconditions: >-
      The device is paired to more than one fabric and at least one controller
      conceals (or masquerades as) a fabric so the owner's app does not surface
      it; demonstrated on real devices from multiple vendors.
    summary: >-
      User-facing Matter control-capability-and-interface (UMCCI) design flaws
      let a fabric stay hidden from the owner's app, a covert control channel at
      the application layer rather than a crypto break.
  - name: Unauthorized multi-admin via Open Commissioning Window
    refs:
      - matter-core-spec
      - breaking-matter-bh
    impact: >-
      An existing admin opens a fresh commissioning window (new passcode and
      verifier) and a second controller completes PASE to join a new fabric,
      becoming a full admin; the device attests to the controller but does not
      require the controller to prove trustworthiness back.
    preconditions: >-
      One existing admin (or a leaked administrator credential) able to invoke
      Open Commissioning Window, and an attacker positioned to complete the
      freshly opened window before it times out.
    summary: >-
      Matter is multi-admin by design: Open Commissioning Window on the
      Administrator Commissioning cluster can add another full admin, so the abuse
      question is whether that window can be opened or hijacked.
  - name: Intra-fabric device footprinting
    cve:
      - CVE-2024-3454
    refs:
      - cve-2024-3454
      - breaking-matter-bh
    impact: >-
      A party on the same fabric discloses information about other devices on
      that fabric (footprinting), which the protocol is meant to prevent; an
      operational-layer information leak above the link.
    preconditions: >-
      Adjacent-network reach to a Matter node implemented on the affected
      connectedhomeip SDK (Matter 1.2).
    summary: >-
      An implementation issue in Matter 1.2 as used in connectedhomeip lets a
      third party learn about co-fabric devices (NVD rates it low, 3.5); included
      as a representative advisory, check current CSA advisories.
  - name: Access Control List write denial of service
    cve:
      - CVE-2024-56317
    refs:
      - cve-2024-56317
    impact: >-
      A WriteAcl that fails input validation during decoding leaves the node with
      no Access Control List entries restored, a denial of service of the
      device's access control, after the existing entries were already deleted.
    preconditions: >-
      The ability to invoke a WriteAcl with malformed input against a
      connectedhomeip node through 1.4.0.0 (normally an administer-privileged
      operation).
    summary: >-
      In connectedhomeip through 1.4.0.0 the WriteAcl function deletes all ACL
      entries first and does not restore them if decoding fails (NVD rates it
      high, 7.5), a representative application-layer robustness finding.
references:
  - key: matter-core-spec
    title: 'Matter Core Specification, Version 1.0'
    authors: Connectivity Standards Alliance
    venue: CSA (document 22-27349-001)
    year: 2022
    url: 'https://csa-iot.org/wp-content/uploads/2022/11/22-27349-001_Matter-1.0-Core-Specification.pdf'
    type: spec
  - key: hidden-control-ndss
    title: 'Hidden and Lost Control: on Security Design Risks in IoT User-Facing Matter Controller'
    authors: 'H. Wang, Y. Fang, Y. Liu, Z. Jin, E. Delph, X. Du, Q. Liu, L. Xing'
    venue: NDSS Symposium 2025
    year: 2025
    url: 'https://dx.doi.org/10.14722/ndss.2025.240266'
    type: paper
  - key: breaking-matter-bh
    title: 'Breaking Matter: vulnerabilities in the Matter protocol'
    authors: 'B. Genge, I. Padurean (Bitdefender)'
    venue: Black Hat Europe 2024
    year: 2024
    url: 'https://i.blackhat.com/EU-24/Presentations/EU-24-Genge-BreakingMatterVulnerabiltiesInTheMatterProtocol-wp.pdf'
    type: talk
  - key: matter-security-analysis
    title: "What's the Matter? An In-Depth Security Analysis of the Matter Protocol"
    authors: 'S. Duttagupta, A. Kolozyan, G. Nicolas, D. Singelee, B. Preneel'
    venue: IACR Cryptology ePrint Archive 2025/1268
    year: 2025
    url: 'https://eprint.iacr.org/2025/1268'
    type: paper
  - key: dcl-whitepaper
    title: Distributed Compliance Ledger and the IoT (white paper)
    authors: Connectivity Standards Alliance
    venue: CSA
    year: 2022
    url: 'https://csa-iot.org/wp-content/uploads/2022/09/DCL_Whitepaper.pdf'
    type: standard
  - key: cve-2024-3454
    title: 'CVE-2024-3454: Matter (connectedhomeip) intra-fabric device footprinting'
    venue: NVD
    year: 2024
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2024-3454'
    type: cve
  - key: cve-2024-56317
    title: 'CVE-2024-56317: Matter (connectedhomeip) WriteAcl denial of service'
    venue: NVD
    year: 2024
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2024-56317'
    type: cve
  - key: cve-2024-3297
    title: 'CVE-2024-3297: Matter CASE Sigma1 replay denial of service (before Matter 1.1)'
    venue: NVD
    year: 2024
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2024-3297'
    type: cve
tools:
  - chip-tool
  - chip-repl
  - python-matter-server
  - matter-dcl
  - connectedhomeip
bsam: []
resources:
  - RFSAM-RES-17
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-22
---

## Mechanism

Above CASE, a Matter node exposes a data model of endpoints, clusters, attributes, commands and events, and every operational interaction a controller makes is gated by that node's Access Control List (ACL), held in the Access Control cluster; a controller that completes commissioning is granted Administer privilege over the node [matter-core-spec]. The strong part is the cipher and the certificates: operational sessions run CASE (certificate-authenticated, a Node Operational Certificate under a fabric Root CA), so the application-layer finding is not decryption but trust, what a commissioned controller is allowed to see and do, and whether the commissioning gate that admitted it was sound [matter-core-spec][matter-security-analysis].

A Matter node is **multi-admin by design**: it can belong to several fabrics at once, each fabric being a set of nodes sharing a trusted root and a 64-bit Fabric ID, with its own Root CA and, per node, its own distinct Node Operational Certificate [breaking-matter-bh][matter-core-spec]. The **Operational Credentials cluster** records this: its Fabrics attribute is a list of fabric descriptors (Root public key, Vendor ID, Fabric ID, operational Node ID, a user Label and a Fabric Index), and CommissionedFabrics / SupportedFabrics bound how many admins the node carries [matter-core-spec]. Reading that attribute from a commissioned controller therefore enumerates every administrator on the device and the ecosystem (by Vendor ID and Label) behind each, which is the application-layer basis for asking whether any admin is one the owner never intended.

That question is not hypothetical. A systematic study of user-facing Matter controllers (NDSS 2025) names a class of design flaws, UMCCI flaws, in which an administrator's presence is concealed from the owner's controller app: a fabric can be hidden from the user-facing interface, a controller can masquerade as another vendor's fabric to stay out of view, and an unauthorized party can thereby hold a covert, persistent control channel and even downgrade or remove the legitimate owner's privileges; the authors confirmed these on 11 real devices across 8 vendors [hidden-control-ndss]. The underlying enabler is the multi-admin model plus a trust asymmetry: during commissioning the device proves its identity to the controller (device attestation), but the controller is not required to prove trustworthiness to the device, so anyone who clears commissioning becomes a full admin [hidden-control-ndss][matter-core-spec]. Any existing admin can also invoke **Open Commissioning Window** on the Administrator Commissioning cluster to mint a fresh passcode and verifier and add a second admin to a new fabric, so the abuse questions are whether that window can be opened or hijacked and whether a freshly issued passcode can be intercepted [matter-core-spec][breaking-matter-bh].

The commissioning gate that all of this rests on is **device attestation** backed by the **Distributed Compliance Ledger (DCL)**. At commissioning the device presents a Device Attestation Certificate (DAC) that chains to a Product Attestation Authority (PAA), and the commissioner verifies that chain against the set of trusted PAA roots published on the CSA DCL, which also resolves the Vendor ID / Product ID to a known vendor, product and certification record [dcl-whitepaper]. A device that fails attestation, or that presents a Test-Vendor Vendor ID (0xFFF1 to 0xFFF4) on a shipping product, is a trust red flag, and a lenient commissioner that accepts it weakens the whole gate [dcl-whitepaper]. Two implementation advisories bound confidence in the operational layer and should be treated as representative (check current CSA advisories): **CVE-2024-3454**, an intra-fabric device **footprinting** disclosure in connectedhomeip (Matter 1.2) where a same-fabric party learns what the protocol means to hide (NVD low, 3.5) [cve-2024-3454]; and **CVE-2024-56317**, where the SDK's WriteAcl deletes all ACL entries first and does not restore them if decoding fails, a **denial of service** of the device's access control through connectedhomeip 1.4.0.0 (NVD high, 7.5) [cve-2024-56317]. For completeness, the operational handshake itself carried **CVE-2024-3297**, a CASE Sigma1 replay that renders a pre-1.1 device unresponsive until power-cycled (NVD medium, 6.5), a session DoS rather than a trust break [cve-2024-3297]. The honest headline: the cipher holds, so the application-layer exposure is which admins a node carries, whether one is hidden, and whether the commissioning trust gate and the ACL actually constrain them.

## Procedure

> Authorised testing only. Every step below assumes your own equipment, your own test devices, and explicit written permission. Commissioning a node, opening a commissioning window, writing an ACL or removing a fabric are active, state-changing operations against the device: run them only on devices you own or are explicitly authorised to assess, and prefer RF shielding for the BLE/Thread commissioning phase. Reaching the application layer presumes you already hold a commissioned controller on the node (the Attack-layer commissioning gate, and the upstream credential path in RFSAM-RES-17); do not drive these against a device you do not administer.

1. **Discover the node and confirm the transport.** Enumerate commissionable and operational Matter nodes to confirm what is reachable and whether an onboarding window is open.
   ```bash
   # Discover commissionable (waiting) Matter nodes over BLE / DNS-SD:
   ./chip-tool discover commissionables
   ```
   Expected: a list of discoverable nodes with discriminator and VID/PID. A node advertising `_matterc._udp` is still commissionable (an open window); `_matter._tcp` means it is already on a fabric. For Matter-over-Thread a co-located `_meshcop._udp` Border Router confirms the transport.

2. **Resolve the device's declared identity and attestation posture against the DCL.** Take the Vendor ID / Product ID from the onboarding payload or from Basic Information, and resolve it on the Distributed Compliance Ledger (the public DCL web UI, or a DCL client) for vendor, product, certification record and the PAA roots a commissioner should trust [dcl-whitepaper].
   ```bash
   # Read the device's self-declared identity over an operational session:
   ./chip-tool basicinformation read vendor-id <node-id> 0
   ./chip-tool basicinformation read product-id <node-id> 0
   ```
   Expected: a VID/PID that the DCL resolves to a certified product. A Test-Vendor VID (0xFFF1 to 0xFFF4) on a shipping product, or a VID/PID absent from the DCL, is a commissioning-trust finding, not a certified device [dcl-whitepaper].

3. **Enumerate every fabric (administrator) on the node.** From a commissioned controller, read the Operational Credentials cluster on endpoint 0.
   ```bash
   ./chip-tool operationalcredentials read fabrics <node-id> 0
   ./chip-tool operationalcredentials read commissioned-fabrics <node-id> 0
   ./chip-tool operationalcredentials read current-fabric-index <node-id> 0
   ```
   Expected: one fabric descriptor per administrator, each with a Vendor ID, user Label, Fabric ID, operational Node ID and Fabric Index [matter-core-spec]. Tabulate them and ask the owner to account for each: a fabric whose Vendor ID / Label the owner cannot explain is a candidate hidden or unexpected admin [hidden-control-ndss].

   > [!FLAG] the exact chip-tool attribute spellings for the Operational Credentials cluster (`fabrics`, `commissioned-fabrics`, `current-fabric-index`, `supported-fabrics`): the general read pattern `chip-tool <cluster> read <attribute> <node-id> <endpoint-id>` is confirmed from the SDK guide, but the per-attribute kebab-case names should be confirmed against your chip-tool version (`./chip-tool operationalcredentials read` lists them).

4. **Read the Access Control List and check it constrains a freshly added admin.** The ACL is what is meant to bound what any commissioned controller can do.
   ```bash
   # Read mirrors the documented write pattern (accesscontrol write acl <acl_data> <node-id> <endpoint-id>):
   ./chip-tool accesscontrol read acl <node-id> 0
   ```
   Expected: ACL entries mapping subjects (fabric / node / group) to privileges (View, Operate, Manage, Administer). The finding is whether a newly commissioned controller is scoped down or granted blanket Administer, and whether the device's ACL handling is robust (CVE-2024-56317 shows a WriteAcl that can wipe the list without restoring it) [matter-core-spec][cve-2024-56317].

5. **Test the multi-admin path (authorised devices only).** Confirm whether an existing admin can add a second admin, the Open Commissioning Window abuse question.
   ```bash
   # option 1 = Enhanced Commissioning Method; args: <node-id> <option> <window-timeout-s> <iteration> <discriminator>
   ./chip-tool pairing open-commissioning-window <node-id> 1 300 1000 <discriminator>
   ```
   Expected: the node opens a time-boxed window with a fresh passcode/verifier; a second controller can then complete PASE and commission onto a new fabric, demonstrating that clearing commissioning alone yields a full admin [matter-core-spec][breaking-matter-bh]. On your own bench, commission a second controller into that window and re-run step 3 to see the new fabric appear. Record whether the window can be opened unexpectedly, how long it stays open, and whether the owner's app surfaces the new admin or hides it [hidden-control-ndss].

6. **Walk the application surface and the footprinting leak.** With a scripted controller, enumerate clusters/attributes and probe for same-fabric information disclosure.
   ```python
   # chip-repl (connectedhomeip Python controller): read the whole OperationalCredentials cluster
   await devCtrl.ReadAttribute(<node-id>, [(0, Clusters.OperationalCredentials)])
   ```
   Expected: a systematic read of the node's exposed clusters and ACL. Note the SDK/Matter version against the representative advisories: intra-fabric footprinting (CVE-2024-3454, Matter 1.2) and the operational-session CASE Sigma1 replay DoS (CVE-2024-3297, before 1.1) characterise the leak and robustness posture even though neither recovers a credential [cve-2024-3454][cve-2024-3297].

   > [!FLAG] the chip-repl / python-matter-server API call shapes (`devCtrl.ReadAttribute`, the `Clusters.OperationalCredentials` symbol): confirm the exact method and import against the connectedhomeip Python controller version in use; the SDK's Python API has changed across releases.

## Field case

This walkthrough is grounded in published Matter security research, so the fabric values below are reference data from that work, not a measured engagement against a third-party device. Any value still marked `[FILL: ...]` is a capture-specific placeholder and must not be treated as an observed finding.

The NDSS 2025 study of user-facing Matter controllers reports a concrete, verifiable instance of the hidden-fabric concern this control checks for [hidden-control-ndss]. On a Matter device paired to Apple Home and separately to CHIP Tool, reading the node's fabric list surfaced three fabrics, identified by Vendor ID: `4937` (Apple Home), `65521` (0xFFF1, the CHIP Tool controller) and an additional `4996` (Apple Keychain). The study reports that the Apple Keychain fabric (`4996`) is hidden from users by the Apple Home app, and that when they changed the CHIP Tool controller's Vendor ID to `4996` to masquerade as Apple Keychain, the CHIP Tool controller likewise became hidden in the user-facing list, a covert, persistent admin invisible to the owner [hidden-control-ndss]. That is exactly what step 3 of this control is designed to surface: a fabric present in the Operational Credentials cluster that the owner's app does not show.

On your own authorised bench (your own devices, shielded for the BLE/Thread commissioning phase), reproduce the shape rather than fabricate values:

- Node, transport and open-window state from `./chip-tool discover commissionables`: `[FILL: discriminator, VID/PID, _matterc vs _matter]`
- DCL resolution of the decoded VID/PID (vendor, product, certification record, PAA): `[FILL: DCL lookup result]`
- Fabric list from `./chip-tool operationalcredentials read fabrics <node-id> 0`: `[FILL: one descriptor per admin, Vendor ID / Label / Fabric Index]`
- ACL from `./chip-tool accesscontrol read acl <node-id> 0`: `[FILL: subjects and privileges]`
- Whether `./chip-tool pairing open-commissioning-window <node-id> 1 300 1000 <discriminator>` succeeds, and whether a second commissioned admin then appears in the fabric list and in the owner's app: `[FILL: observed]`

The audit question that sets criticality is whether every fabric in the list is one the owner can account for, whether a newly added admin is scoped by the ACL rather than granted blanket Administer, and whether the commissioning-trust gate (DCL-backed attestation) was actually enforced when each admin joined. Operational traffic stays CASE-encrypted throughout, so the finding is strictly the fabric, admin and commissioning-trust exposure, not message content.

## Remediation

**Developer (device / stack).** Enforce device attestation strictly at commissioning and keep the DCL-trusted PAA set current, including revocations; never ship a Test-Vendor VID (0xFFF1 to 0xFFF4) on a production device [dcl-whitepaper]. Scope a newly commissioned controller with a least-privilege ACL rather than blanket Administer, and make ACL writes robust so a malformed WriteAcl cannot leave the node with no entries (CVE-2024-56317) [matter-core-spec][cve-2024-56317]. Keep the Matter stack current, past the versions named in CVE-2024-3454 (intra-fabric footprinting, Matter 1.2) and CVE-2024-3297 (CASE Sigma1 replay, at least 1.1) [cve-2024-3454][cve-2024-3297]. Surface every fabric and administrator honestly in device-facing interfaces so a controller cannot conceal itself [hidden-control-ndss].

**Integrator (controller / ecosystem app).** Make every administering fabric visible to the owner, with its Vendor ID and Label, and never hide a fabric from the user-facing list; the NDSS study shows concealment is the enabler for covert, persistent admins and for silent privilege downgrade or removal [hidden-control-ndss]. Treat Open Commissioning Window as a privileged, auditable action: require explicit owner intent, keep the window as short as the workflow allows, and notify the owner when a new admin joins [matter-core-spec].

**Operator (deployment).** Periodically enumerate the fabrics on each node (step 3) and reconcile them against the admins you expect; investigate any fabric whose Vendor ID or Label you cannot explain, and remove it if unauthorised. Keep commissioning windows closed except during an intended onboarding and watch for unexpected re-opening (multi-admin). Assume that anyone who completes commissioning becomes a full admin, so protect the onboarding payload and the commissioning window as the real trust boundary, and profile the deployed Matter/SDK version against current CSA advisories rather than treating any fixed CVE list as exhaustive [hidden-control-ndss][matter-core-spec].
