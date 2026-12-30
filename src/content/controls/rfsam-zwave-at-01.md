---
id: RFSAM-ZWAVE-AT-01
title: S2-to-S0 downgrade and replay
protocol: ZWAVE
layer: AT
criticality: high
applicability:
  - Z-Wave
  - Z-Wave Plus
  - Z-Wave Long Range
deferred: false
objective: >-
  Determine whether a Z-Wave device can be forced to complete inclusion under
  the weak S0 security class (the Z-Shave downgrade) and whether command-class
  frames can then be replayed or forged into the network, as opposed to a
  properly configured S2 device whose Curve25519 inclusion and nonce-based
  anti-replay block both. Authorised testing only.
intro: >-
  Going active on Z-Wave means transmitting in licensed-exempt sub-GHz ISM and
  injecting into a home-automation network, so it is authorised testing only, on
  devices you own or have explicit written permission to assess. This control
  tests two linked things: whether an S2-capable device still accepts an S0
  inclusion when its unencrypted, unauthenticated Node Info frame is stripped of
  the S2 command class (Z-Shave, CVE-2018-25029), which re-opens the legacy S0
  all-zero-key network-key recovery (CVE-2013-20003), and whether captured
  command-class frames can then be replayed or forged. It is the active
  counterpart to the passive S0-vs-S2 classification in RFSAM-ZWAVE-CR-01.
prerequisites:
  hardware:
    - 'A TX-capable SDR on the device region: HackRF One (EZ-Wave / Scapy-radio stack) or a USRP B210 (gr-zwave_poore GNU Radio TX block); a receive RTL-SDR V4 for the capture side'
    - 'To observe or stage inclusions: a Silicon Labs UZB stick with Zniffer firmware (capture) and/or Z-Wave PC Controller firmware (to run a controlled test controller)'
    - 'Optional for the Node Info jamming variant: a sub-GHz transceiver running RFCat (e.g. YARD Stick One)'
  software:
    - 'EZ-Wave (ezstumbler / ezrecon) or Scapy-radio to craft and transmit command-class frames over a HackRF; gr-zwave_poore as a GNU Radio TX flowgraph on a USRP B210; Silicon Labs Zniffer to capture the inclusion and the frames to replay; RFCat for the inclusion-jamming variant'
  signal:
    freq: '908.42 MHz (US) · 868.42 MHz (EU) · regional channels (ANZ 921.42, HK 919.82, JP 922 to 926 MHz); Z-Wave Long Range US 912/920 MHz, one region per device'
    bandwidth: 'Narrowband channel per data rate (9.6 / 40 / 100 kbps, R1/R2/R3)'
    modulation: '(G)FSK, ITU-T G.9959 PHY/MAC'
  skill: advanced
attacks:
  - name: Z-Shave S2-to-S0 downgrade
    cve:
      - CVE-2018-25029
    refs:
      - tierney2018zshave
      - cve-2018-25029
    impact: >-
      Forces an S2-capable device to complete inclusion under S0, after which
      the S0 network key is recoverable and the device can be spoofed or driven
      (for a door lock, unlocked) by an attacker who was within RF range during
      pairing.
    preconditions: >-
      The device advertises S0 alongside S2 for backward compatibility, the
      attacker is within radio range during a (re-)inclusion, and the controller
      is a non-certified or legacy controller that does not refuse S0 or does not
      surface the mandated S0 warning. The attacker must first capture the Home
      ID to forge the modified frame.
    summary: >-
      The Node Info frame sent at inclusion is unencrypted and unauthenticated;
      removing COMMAND_CLASS_SECURITY_2 (0x9F) from a captured Node Info and
      recalculating length and checksum makes the controller pair the device
      under S0.
  - name: S0 network-key recovery (post-downgrade)
    cve:
      - CVE-2013-20003
    refs:
      - fouladi2013
      - cve-2013-20003
    impact: >-
      Recovery of the S0 network key from the downgraded inclusion, after which
      all S0 traffic on that network can be decrypted and valid frames forged.
    preconditions: >-
      An S0 inclusion (native, or forced via Z-Shave) is captured. The network
      key is transported encrypted under a hardcoded temporary key found to be 16
      bytes of zero, so capturing that exchange is sufficient to recover it.
    summary: >-
      Z-Shave only matters because of this legacy break: the S0 inclusion carries
      the network key under a fixed all-zero temporary key, so the downgrade
      hands the attacker a recoverable key.
  - name: Command-class replay / forging
    refs:
      - fouladi2013
      - hall2016ezwave
      - marksteiner2017overview
    impact: >-
      Injection of attacker-chosen command-class frames (switch on/off, lock
      state, sensor reports) into the target network, either replayed wholesale
      or forged once a key is held.
    preconditions: >-
      For unencrypted command classes (which exist even on secure networks), a
      capture to model the frame is enough. For S0, the recovered network key is
      needed to compute a valid MAC; naive replay of an encrypted S0 frame is
      limited by the per-exchange PRNG nonce. A properly configured S2 network
      blocks both: AES-128 CCM with Pre-Agreed Nonces and next-nonce derivation
      provides replay protection.
    summary: >-
      Low-cost SDR tools built a Z-Wave packet interception and injection
      capability; what can actually be injected depends entirely on the security
      class established in the steps above.
references:
  - key: tierney2018zshave
    title: 'Z-Shave. Exploiting Z-Wave downgrade attacks'
    authors: A. Tierney
    venue: Pen Test Partners
    year: 2018
    url: 'https://www.pentestpartners.com/security-blog/z-shave-exploiting-z-wave-downgrade-attacks/'
    type: blog
  - key: cve-2018-25029
    title: 'CVE-2018-25029: Z-Wave S2-to-S0 security downgrade (Z-Shave)'
    venue: NVD
    year: 2022
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2018-25029'
    type: cve
  - key: cve-2013-20003
    title: 'CVE-2013-20003: Z-Wave S0 all-zero shared network key'
    venue: NVD
    year: 2022
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2013-20003'
    type: cve
  - key: fouladi2013
    title: Security Evaluation of the Z-Wave Wireless Protocol
    authors: B. Fouladi, S. Ghanoun
    venue: Black Hat USA / SensePost
    year: 2013
    url: 'https://web.archive.org/web/20251209224352/https://sensepost.com/cms/resources/conferences/2013/bh_zwave/Security%20Evaluation%20of%20Z-Wave_WP.pdf'
    type: paper
  - key: marksteiner2017overview
    title: An Overview of Wireless IoT Protocol Security in the Smart Home Domain
    authors: 'S. Marksteiner, V. J. Exposito Jimenez, H. Vallant, H. Zeiner'
    venue: 'Joint 13th CTTE and 10th CMI Conference (IoT Business Models, Users, and Networks)'
    year: 2017
    url: 'https://arxiv.org/abs/1801.07090'
    type: paper
  - key: hall2016ezwave
    title: A Practical Wireless Exploitation Framework for Z-Wave Networks (EZ-Wave)
    authors: J. L. Hall
    venue: Air Force Institute of Technology (M.Sc. thesis)
    year: 2016
    url: 'https://scholar.afit.edu/etd/304/'
    type: paper
  - key: poore-grzwave
    title: 'gr-zwave_poore: a GNU Radio out-of-tree module that transmits Z-Wave signals'
    authors: B. Kerler (bkerler), J. Poore
    venue: GitHub (bkerler/gr-zwave_poore)
    year: 2022
    url: 'https://github.com/bkerler/gr-zwave_poore'
    type: tool
tools:
  - zwave-zniffer
  - zwave-pc-controller
  - ez-wave
  - scapy-radio
  - gr-zwave_poore
  - rfcat
  - hackrf-one
  - usrp-b210
  - rtl-sdr-v4
bsam: []
resources:
  - RFSAM-RES-01
  - RFSAM-RES-15
  - RFSAM-RES-18
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-22
---
## Mechanism

Z-Wave's active-attack surface is decided one step earlier, at the security class a device negotiates during inclusion (RFSAM-ZWAVE-CR-01). This control exercises the seam that lets an attacker choose a weaker class and then act on it. There are two worlds. Legacy `S0` uses AES-128 but transports the network key during inclusion encrypted under a hardcoded temporary key that Fouladi and Ghanoun found to be 16 bytes of zero, so anyone who captured that inclusion can recover the network key and then decrypt and forge S0 traffic [fouladi2013][cve-2013-20003]. Modern `S2` (Z-Wave Gen5 / 700-series and later) exchanges keys with a Curve25519 ECDH whose shared secret is never transmitted, and provides replay protection through AES-128 CCM with Pre-Agreed Nonces (PAN) and next-nonce derivation functions, so a recording yields no key offline and a captured frame cannot simply be replayed [marksteiner2017overview].

The pivot between the two worlds is the `Z-Shave downgrade` (CVE-2018-25029) [tierney2018zshave][cve-2018-25029]. During inclusion the controller and node follow identical unencrypted steps (Node Info, Assign ID, Ack) until the point where the security scheme is chosen, and that choice is driven by the contents of the Node Info frame. An S2-capable device advertises `COMMAND_CLASS_SECURITY_2` (`0x9F`) in its Node Info, but that frame "is entirely unencrypted and unauthenticated" [tierney2018zshave]. An attacker who has captured the network's Home ID can therefore take a genuine Node Info frame, remove the `0x9F` byte, recalculate the length and checksum, and inject the altered version; the controller then believes the device lacks S2 and pairs it under S0 [tierney2018zshave]. The specification requires an S2 controller to warn the user when S0 is used, but the Z-Shave work demonstrated the downgrade against a non-certified controller that showed no such warning [tierney2018zshave]. NVD records the downgrade as CVE-2018-25029 (CVSS 3.1 base 8.1, chaining to the S0 key weakness) and the all-zero-key weakness as CVE-2013-20003 [cve-2018-25029][cve-2013-20003].

Once the device is on S0 (natively, or forced via Z-Shave), the attacker captures the S0 key transport, recovers the all-zero-temporary-key-protected network key, and can forge valid frames [fouladi2013]. The same 2013 work also showed the temporary key can be abused to `reset` a node's network key to one the attacker controls [fouladi2013]. What can be transmitted is therefore layered:

- `Unencrypted command classes` (present even on secure networks) carry no crypto, so a captured frame can be replayed or a new one forged directly [hall2016ezwave].
- `S0 encrypted frames` use a 64-bit PRNG nonce in the MAC calculation (nonce request `0x40` / nonce reply `0x80`), so naive wholesale replay is limited, but with the recovered key an attacker can request a fresh nonce and compute a valid MAC to forge arbitrary commands [fouladi2013].
- `A properly configured S2 network` blocks both forging (no key) and replay (PAN / next-nonce anti-replay) [marksteiner2017overview].

> [!FLAG] S2 anti-replay (PAN / SPAN / MPAN) detail: the CCM + Pre-Agreed-Nonce replay-protection claim is sourced from a secondary academic overview [marksteiner2017overview]; the primary Silicon Labs Z-Wave Security whitepaper (INS13474) and the Z-Wave Alliance S2 command-class specification were not opened for this draft (vendor PDF returned HTTP 403), so the exact SPAN/MPAN naming and current resynchronisation behaviour are unconfirmed here.

The TX path is the SDR side of the capture tools: EZ-Wave / Scapy-radio over a HackRF, or gr-zwave_poore as a GNU Radio transmit block tested on a USRP B210 and integrated into FISSURE [hall2016ezwave][poore-grzwave]. This is a representative corpus, not an exhaustive one; check current advisories and controller firmware before asserting a specific device is exploitable.

> [!FLAG] Device-specific exploitability: whether a given target still offers S0 (downgrade-eligible) and whether its controller refuses or warns on S0 fallback must be confirmed against the actual target generation, controller certification and firmware, not inferred from the protocol's history. Later S2-only configurations and certified S2 controllers remove the exposure.

## Procedure

Authorised testing only, on devices you own or have explicit written permission to assess. Transmitting into a home-automation network can unlock doors or disable sensors, so confine every transmit step (4 onward) to your own equipment or an RF-shielded environment, with test devices, and explicit permission. Steps 1 to 3 are passive receive.

1. `Carry over the region and security class.` From RFSAM-ZWAVE-SP-01 fix the regional frequency (a radio on the wrong region hears nothing) and from RFSAM-ZWAVE-CR-01 establish whether the target negotiated S0, S2, or exposes unencrypted command classes, and whether it advertises both `0x9F` (S2) and `0x98` (S0) in its Node Info (downgrade-eligible). If it is S2-only, the downgrade and key-recovery paths do not apply and this control reduces to confirming that replay is rejected.

2. `Capture the baseline traffic and the Node Info frame.` With a Zniffer on a UZB stick (cleanest dissection of the inclusion and command classes) or an SDR decoder, record normal operation and a Node Info frame, and note the clear-text Home ID and Node IDs (RFSAM-RES-18):
   ```bash
   rtl_sdr -f 908420000 -s 2048000 -g 25 - | ./wave-in -1
   ```
   Expected: decoded G.9959 frames; the Home ID (32-bit) and Node ID (8-bit) are in the clear and scope everything below. Identify the command-class frames you will later test for replay (for example a Binary Switch `0x25` SET, or an unencrypted sensor report).

3. `Stage or observe an inclusion (passive).` The security class is only fully visible during pairing. On your own test network, run the Z-Wave PC Controller over a UZB stick as the controller and include the target while the Zniffer captures, so the key-establishment exchange hits the air. Classify: a `COMMAND_CLASS_SECURITY` (`0x98`) key transport is S0; a `COMMAND_CLASS_SECURITY_2` (`0x9F`) KEX/public-key exchange is S2.

4. `(Transmit) Attempt the Z-Shave downgrade.` On your own shielded test network, with a non-certified or legacy controller as the victim controller, capture a genuine Node Info frame, strip the `0x9F` byte, recompute the length and checksum, and inject the altered frame during an inclusion attempt so the controller pairs the device under S0 [tierney2018zshave]. The published variants are: inject the modified Node Info when the user triggers inclusion; capture the Node Info emitted when a battery device is first powered; or jam the tail of the real Node Info with RFCat after capturing the Home ID (the authors note this third variant needs further work, since current tools wait for a packet to end rather than jam mid-transmission) [tierney2018zshave].
   ```text
   Expected: the controller completes inclusion under S0 and (on a non-certified
   controller) shows no S0 warning. A certified S2 controller that refuses S0 or
   warns the user is the negative (secure) result.
   ```

5. `(Transmit) Recover the S0 key and forge, or replay.` If the device is now S0 (downgraded or native), recover the network key from the captured inclusion (the key transport is encrypted under the fixed all-zero temporary key) [fouladi2013], load it into your decoder, and forge a command-class frame; for unencrypted command classes, replay or craft the frame directly. Drive the transmit with the EZ-Wave / Scapy-radio HackRF stack or gr-zwave_poore on a USRP B210 [hall2016ezwave][poore-grzwave]:
   ```bash
   # EZ-Wave assessment stack (GNU Radio + Scapy-radio) over a HackRF
   python2 ezstumbler.py      # passive discovery of the target network
   python2 ezrecon.py         # manufacturer/model, firmware, supported command classes
   # gr-zwave_poore: build and run the transmit flowgraph on a USRP B210
   cd gr-zwave_poore/ && mkdir build && cd build && cmake .. && make && sudo make install && sudo ldconfig
   ```
   Expected: on S0 (with the key) or against unencrypted classes, the forged or replayed frame is accepted and the device acts on it (for example a Binary Switch toggles). On a correctly configured S2 network the same attempt fails: no key to forge with, and the PAN / next-nonce anti-replay rejects a replayed frame [marksteiner2017overview].

6. `Record the result as a finding.` S2-only and no replay accepted is the secure outcome. S0 offered (natively or reachable via a successful downgrade) plus accepted replay/forge is the finding: the device can be driven by an in-range attacker who was present at pairing.

> [!FLAG] Tool command verbs: the exact EZ-Wave and Scapy-radio verbs/flags for crafting and transmitting a specific command-class frame were not re-run for this draft; the EZ-Wave capability is confirmed from its thesis abstract (active reconnaissance, enumeration, device interrogation and a fuzzing framework) [hall2016ezwave] and the Wayfinder, but the precise injection invocation should be confirmed against the current repository before use.

## Field case

Illustrative walkthrough; substitute the values you capture, and do not present the bracketed placeholders as measured results. No live engagement is asserted here.

A Z-Wave smart lock believed to be a US-market, S2-capable unit (the Z-Shave work used a Yale Conexis L1 with a Z-Wave Module 2) [tierney2018zshave] is assessed on an RF-shielded test bench with a Silicon Labs UZB stick as both the Zniffer (capture) and, on a deliberately non-certified controller, the victim controller.

- `Region and class.` The lock surveys at 908.42 MHz and, from RFSAM-ZWAVE-CR-01, its Node Info [FILL: lists / does not list] both `0x9F` (S2) and `0x98` (S0). If both are present the device is downgrade-eligible.
- `Baseline capture.` A normal lock/unlock is captured; the clear-text Home ID is [FILL: e.g. 0xXXXXXXXX], the lock is Node ID [FILL], and the command-class frame to target is [FILL: e.g. Door Lock Operation 0x62].
- `Downgrade attempt.` A genuine Node Info frame is captured, the `0x9F` byte removed, length and checksum recomputed, and the altered frame injected during an inclusion attempt. Expected on a non-certified controller: inclusion completes under S0 with no warning [tierney2018zshave]. Record [FILL: completed under S0 / refused / warned].
- `Key recovery and action.` If the inclusion completed under S0, the network key is recovered from the all-zero-temporary-key transport [fouladi2013] and a forged Door Lock Operation frame is transmitted over the HackRF/EZ-Wave stack. Result: [FILL: lock actuated / rejected].
- `S2 control.` Repeated against a certified S2 controller that refuses S0, the downgrade is expected to fail and a replayed frame to be rejected by the PAN anti-replay [marksteiner2017overview]. Record [FILL].

## Remediation

- `Developer (device / silicon).` Ship S2 and do not advertise `COMMAND_CLASS_SECURITY` (`0x98`) on new products, so there is no S0 path to downgrade into; S2's Curve25519 ECDH never puts a recoverable key on the wire and its Pre-Agreed-Nonce anti-replay rejects replayed frames [marksteiner2017overview]. Eliminate the S0 all-zero temporary key as the root cause [fouladi2013][cve-2013-20003], and disable the temporary key after the initial network-key set so it cannot be reused to reset the key [fouladi2013]. Do not rely on unencrypted command classes for any security-relevant function, since those are replayable regardless of class.
- `Integrator (controller / hub).` Use a certified S2 controller and configure it to require S2 and refuse S0 fallback for security-relevant devices; a door lock belongs in the S2 Access Control class. Do not deploy non-certified or legacy controllers that silently pair under S0 or suppress the mandated S0 warning, that controller behaviour is what makes Z-Shave practical [tierney2018zshave][cve-2018-25029]. Verify the device's Device Specific Key out of band (QR or printed) at inclusion so a stripped or spoofed Node Info cannot silently weaken the join [tierney2018zshave].
- `Operator (deployment).` Perform inclusions deliberately, in a controlled setting, minimising the window an in-range attacker can sit through a pairing event to capture a Home ID or inject a modified Node Info [tierney2018zshave]. Treat any node that still negotiates S0 as needing replacement or isolation, and watch for unexpected re-inclusions, which are the trigger for both the downgrade and the key capture. Assume frames are observable and, for unencrypted command classes, replayable; rely on S2, not on transmission obscurity, for integrity and replay protection.
