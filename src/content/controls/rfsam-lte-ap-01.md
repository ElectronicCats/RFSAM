---
id: RFSAM-LTE-AP-01
title: NAS/EPC control-plane trust and temporary-identity privacy
protocol: LTE
layer: AP
criticality: medium
applicability:
  - LTE
deferred: false
objective: >-
  Verify, with your own EPC core and an authorised test UE, that the LTE
  control-plane trust at the NAS/EPC layer holds: that the temporary subscriber
  identity (GUTI/S-TMSI) is reallocated often enough and unpredictably enough to
  prevent location tracking, and that the UE's handling of the NAS identity,
  re-authentication and tracking-area procedures does not re-expose a stable
  identifier or accept a procedure it should reject (authorised, RF-contained
  testing only).
intro: >-
  Above the air link, the LTE "application layer" is the NAS/EPC control plane:
  the attach, authentication, identity and tracking-area procedures that carry
  the device-to-core trust. This control stands up your own core behind a test
  cell and asks two questions the radio-layer controls do not: does the
  temporary identity that is supposed to hide the subscriber actually rotate
  often enough to stop tracking, and does the UE's NAS state machine handle the
  core's procedures safely.
prerequisites:
  hardware:
    - 'A test UE with a known or programmable test SIM whose credentials you provision in your own core'
    - 'For the controlled-core steps, a TX-capable SDR (USRP B210 preferred, GPSDO-disciplined) driving the test eNodeB, inside RF containment (a Faraday enclosure or a conducted, cabled and attenuated path)'
    - 'For the receive-only paging/temporary-identity observation, a disciplined-clock SDR (USRP B210) is enough; RTL-SDR reaches only the low LTE bands'
  software:
    - 'Open5GS for the EPC/HSS you control; srsRAN 4G (srsENB) as the test cell the UE attaches to; MobileInsight on the test UE for victim-side NAS/RRC and paging observation'
  signal:
    freq: 'Licensed cellular, common bands ~700 MHz to 2.6 GHz (full E-UTRA ~450 MHz to 3.8 GHz); FDD and TDD'
    bandwidth: '1.4 / 3 / 5 / 10 / 15 / 20 MHz channel widths; a carrier is identified by its EARFCN'
    modulation: 'Downlink OFDMA, uplink SC-FDMA (DFT-spread OFDM); QPSK/16/64/256-QAM; 10 ms frame'
  skill: advanced
attacks:
  - name: Location tracking via infrequent or predictable GUTI reallocation
    refs:
      - hong2018guti
      - shaik2016
    impact: >-
      Track a subscriber over time using the temporary identity (GUTI/S-TMSI)
      that is meant to prevent exactly that, without ever recovering the
      permanent IMSI, because operators often reallocate the GUTI rarely or in a
      predictable pattern.
    preconditions: >-
      The ability to trigger paging for the target (for example repeated silent
      actions that cause the network to page the device) and to observe the
      paged temporary identity on the paging channel, plus a GUTI that is stable
      across those observations or changes predictably.
    summary: >-
      Measurement of real networks showed GUTI reallocation is frequently
      infrequent or predictable, so the temporary identifier fails its privacy
      purpose and enables persistent location tracking distinct from IMSI
      catching.
  - name: NAS procedure and state-machine mishandling (attach, identity, TAU, paging)
    refs:
      - hussain2018lteinspector
    impact: >-
      A UE that accepts or acts on NAS procedures it should reject, or that
      re-exposes a stable identifier when the core requests it, enables privacy
      loss and disruption-of-service outcomes at the control plane rather than
      the radio layer.
    preconditions: >-
      A core you operate behind a test cell the UE has attached to, from which
      you drive the attach/detach/identity/tracking-area procedures and inspect
      how the UE responds. Carrying these out transmits and is authorised
      testing only.
    summary: >-
      Model checking of the LTE attach, detach and paging procedures surfaced
      procedural and privacy weaknesses in how the UE and core trust
      control-plane messages, the end-to-end NAS behaviour this control
      exercises from a controlled core.
references:
  - key: hong2018guti
    title: 'GUTI Reallocation Demystified: Cellular Location Tracking with Changing Temporary Identifier'
    authors: 'B. Hong, S. Bae, Y. Kim'
    venue: NDSS 2018
    year: 2018
    url: 'https://www.ndss-symposium.org/wp-content/uploads/2018/02/ndss2018_02A-4_Hong_paper.pdf'
    type: paper
  - key: hussain2018lteinspector
    title: 'LTEInspector: A Systematic Approach for Adversarial Testing of 4G LTE'
    authors: 'S. R. Hussain, O. Chowdhury, S. Mehnaz, E. Bertino'
    venue: NDSS 2018
    year: 2018
    url: 'https://www.ndss-symposium.org/wp-content/uploads/2018/02/ndss2018_02A-3_Hussain_paper.pdf'
    type: paper
  - key: shaik2016
    title: 'Practical Attacks Against Privacy and Availability in 4G/LTE Mobile Communication Systems'
    authors: 'A. Shaik, R. Borgaonkar, N. Asokan, V. Niemi, J.-P. Seifert'
    venue: NDSS 2016
    year: 2016
    url: 'https://www.ndss-symposium.org/wp-content/uploads/2017/09/practical-attacks-against-privacy-availability-4g-lte-mobile-communication-systems.pdf'
    type: paper
  - key: ts33401
    title: '3GPP TS 33.401: 3GPP System Architecture Evolution (SAE); Security architecture (V19.2.0, Release 19)'
    authors: 3GPP SA WG3
    venue: 3GPP / ETSI
    year: 2026
    url: 'https://www.etsi.org/deliver/etsi_ts/133400_133499/133401/19.02.00_60/ts_133401v190200p.pdf'
    type: spec
  - key: open5gs-repo
    title: 'Open5GS: C-language open-source 5G Core and EPC (LTE/NR core network)'
    authors: Open5GS
    venue: GitHub
    year: 2026
    url: 'https://github.com/open5gs/open5gs'
    type: tool
  - key: srsran-4g-repo
    title: 'srsRAN 4G: open-source SDR 4G software suite (srsENB / srsEPC / srsUE)'
    authors: Software Radio Systems
    venue: GitHub
    year: 2026
    url: 'https://github.com/srsran/srsRAN_4G'
    type: tool
tools:
  - open5gs
  - srsran-4g
  - mobileinsight-core
  - usrp-b210
bsam: []
resources:
  - RFSAM-RES-08
  - RFSAM-RES-10
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

LTE does not stop at the air interface. Once the radio link is up, the device and the core exchange NAS (Non-Access Stratum) signalling: attach, authentication, identity, tracking-area update, detach and paging. This is the LTE "application layer" in the RFSAM descent, the device-to-core control plane that sits above the eNodeB, and it carries two properties this control checks that the radio-layer controls do not. The companion control RFSAM-LTE-AT-01 owns the radio-access attack: becoming a higher-power fake cell to lure, harvest the permanent IMSI and force a downgrade. This control instead stands up a core you operate behind a test cell the UE legitimately attaches to, and inspects the control-plane trust end to end: the privacy of the temporary identity, and how the UE's NAS state machine handles the procedures the core drives.

**Temporary-identity privacy (GUTI/S-TMSI).** To avoid broadcasting the permanent IMSI, LTE assigns the UE a temporary identity, the GUTI (and its shortened paging form, the S-TMSI), and the network is expected to reallocate it so that no single value can be used to follow the subscriber over time. The privacy property only holds if the reallocation is both frequent and unpredictable. Hong et al. measured real operators and found GUTI reallocation to be, in practice, infrequent or predictable, so the temporary identity persists long enough (or changes in a guessable way) to let an observer who can trigger and watch paging track a subscriber's location without ever recovering the IMSI [hong2018guti]. This is distinct from the IMSI catching in RFSAM-LTE-AT-01: it attacks the identifier that was supposed to be the mitigation, and it can be mounted largely from observation plus the ability to cause the network to page the target [hong2018guti]. Shaik et al. likewise noted that the paging procedure, including Smart Paging that directs paging toward the last-seen cell, can be abused for presence and location tracking [shaik2016].

**NAS control-plane trust.** The attach, detach, identity and tracking-area procedures define when a UE must authenticate, when it may reveal an identifier, and which messages it may act on. LTEInspector applied model checking to the LTE attach, detach and paging procedures and uncovered procedural weaknesses across security, privacy and disruption-of-service classes, rooted in how the UE and the core trust control-plane messages and sequence their state machines [hussain2018lteinspector]. From a core you operate, you can drive these procedures against your own test UE and inspect the answers: whether the UE re-exposes a stable identifier when the core sends an Identity Request after a GUTI reallocation, how it treats a re-authentication or a tracking-area update, and whether its EMM/ESM state handling matches what the specification requires. The specification side of the identity handling (temporary identities and their protection) lives in the 3GPP security architecture [ts33401].

This control is a harness, not a novel attack: it reuses the Open5GS core [open5gs-repo] and the srsRAN test cell [srsran-4g-repo] from the LTE Wayfinder Attack and App-layer steps, and it frames the GUTI and NAS findings as a representative, not exhaustive, corpus. Check current advisories and the target baseband and operator configuration, because reallocation policy and NAS handling vary by network and firmware.

> [!FLAG] GUTI reallocation measurements: Hong et al. characterised reallocation behaviour on the operators and devices they tested (NDSS 2018). Whether a specific current network reallocates the GUTI frequently and unpredictably, and whether a specific current baseband still answers an Identity Request that re-exposes a stable identifier, must be established empirically per operator and per device, not assumed from the 2018 measurement.

> [!FLAG] Procedural-attack scope overlap: RFSAM-LTE-AT-01 already exercises the rogue-cell NAS attacks (IMSI harvest, reject-cause downgrade, the LTEInspector authentication relay) from the radio side. This control deliberately stays on the application-control-plane side (temporary-identity privacy and UE NAS handling from a controlled core); it does not re-derive the rogue-cell radio attack, and a reviewer should confirm the two controls stay cleanly separated.

## Procedure

> Authorised testing only. The receive-only observation below listens to broadcast/paging on licensed spectrum (allowed in many jurisdictions for reception, check local rules). Every step that transmits (standing up the test cell and driving NAS procedures) impersonates network equipment in licensed cellular spectrum: run it ONLY on your own equipment, with your own test SIMs, inside RF containment (a Faraday enclosure or a conducted, cabled and attenuated setup), under an authorised test licence or explicit written permission. Never radiate on a live operator's band, and never observe, page or test a device or subscriber you are not authorised to test.

1. **Identify the cell and read paging (receive-only).** Establish the band/EARFCN, PLMN and bandwidth and reach the point where you can read the paging channel, following the identify-and-capture flow (RFSAM-RES-08) and the passive control-channel decode (RFSAM-RES-10). On your own authorised test cell, confirm you can see paging records and the temporary identity (S-TMSI) they carry before doing anything active.

2. **Observe temporary-identity behaviour on your own test UE.** On the test UE, run MobileInsight to decode the device's own NAS and paging messages, and record each GUTI/S-TMSI value the device is assigned and the time of each reallocation:
   ```bash
   # on the test UE, capture its own control plane
   python3 -m mobile_insight.analyzer  # run an NAS/paging analyzer against the device diag feed
   ```
   Expected: a time-ordered list of the GUTI/S-TMSI values the UE held. Read how often the value changed and whether successive values look random or related. A GUTI that stays constant across many attach/idle cycles, or that changes in a predictable pattern, is the finding [hong2018guti].

3. **Stand up your own core and test cell (first transmit step: containment required).** With RF containment in place, bring up Open5GS as the EPC/HSS with your test subscriber provisioned [open5gs-repo], and start srsENB on the TX-capable SDR as the cell the UE attaches to [srsran-4g-repo]:
   ```bash
   sudo systemctl start open5gs-mmed open5gs-hssd open5gs-sgwcd \
        open5gs-sgwud open5gs-smfd open5gs-upfd
   sudo srsenb /etc/srsran/enb.conf
   ```
   Expected: srsENB connects to the Open5GS MME over S1 and begins broadcasting; the test UE attaches and authenticates end to end on equipment you control. Confirm the test IMSI is provisioned in the HSS before transmitting.

   > [!FLAG] The exact srsENB configuration (enb.conf PCI, PLMN, EARFCN, tx_gain, bandwidth) and the Open5GS subscriber provisioning are deployment- and version-specific and are not asserted here; set them from your srsRAN and Open5GS releases and your containment budget. The invocations above are the shape, not a validated config.

4. **Drive the NAS identity and re-authentication procedures from the core.** From the Open5GS core you operate, trigger a GUTI reallocation and an Identity Request against the attached test UE, and watch the UE side in MobileInsight. Record whether, after the temporary identity is reallocated, the UE ever answers an Identity Request with a stable identifier, and how it treats a re-authentication and a tracking-area update. Expected (finding): the UE should use the temporary identity and should not re-expose a stable identifier outside the procedures the specification allows; any deviation is the finding [hussain2018lteinspector, ts33401].

5. **Test tracking by paging (authorised, your own UE).** With the core you operate, page the attached test UE repeatedly and correlate the S-TMSI seen on the paging channel (step 1) with the identity the UE holds (step 2). Expected (finding): if the same temporary identity is paged across a long observation window, or changes predictably, a passive observer could track the device, which is the GUTI-reallocation privacy finding on your own test subscriber [hong2018guti].

6. **Record the inventory.** For the test UE and operator-equivalent core config, record: the GUTI/S-TMSI reallocation interval and whether successive values look random; whether any NAS procedure re-exposed a stable identifier; and any procedure the UE acted on that it should have rejected. These three are the control's verdict.

## Field case

> Illustrative worked example. No captured identifiers are asserted below; the bracketed placeholders are kept verbatim for a contributor running the harness against their own test UE in containment. Never record or publish a real subscriber's identifier.

Against a test UE with a programmable test SIM, a contained rig (srsENB on a USRP B210 + Open5GS inside a Faraday enclosure) running a test PLMN `[FILL: MCC-MNC]` on EARFCN `[FILL: test EARFCN]`:

- MobileInsight on the UE logged the temporary identity across `[FILL: number]` idle/attach cycles: the S-TMSI was `[FILL: observed reallocation behaviour, e.g. unchanged for the whole window / changed each attach / changed predictably]`, giving a reallocation interval of `[FILL: interval]`.
- From the Open5GS core, an Identity Request issued after a GUTI reallocation produced `[FILL: UE response, e.g. temporary identity only / re-exposed a stable identifier]`; the matching MobileInsight NAS pair was `[FILL: Identity request / Identity response excerpt]`.
- Paging the UE `[FILL: number]` times over `[FILL: duration]` showed the paged S-TMSI `[FILL: constant / varying]`, so a passive observer `[FILL: could / could not]` have correlated the records to track the device.
- Inventory: reallocation `[FILL: ...]`, stable-identifier re-exposure `[FILL: none / observed]`, procedures acted on that should have been rejected `[FILL: none / list]`.

The illustrative values show the shape of the finding: whether the temporary identity does its privacy job, and whether the UE's NAS handling re-exposes the subscriber. Replace every `[FILL: ...]` with your own captured values; keep all testing to IMSIs and devices you own and are authorised to test.

## Remediation

- **Developer (UE / modem baseband):** Treat the temporary identity as the only identifier the UE should offer at the application control plane, and do not re-expose a stable identifier (IMSI, or a stable GUTI) in response to a NAS Identity Request outside the procedures the specification permits [ts33401]. Harden the NAS state machine so the UE only acts on procedures in the states where they are valid, following the procedural weaknesses LTEInspector surfaced [hussain2018lteinspector].
- **Integrator (network / operator):** Reallocate the GUTI frequently and unpredictably so the temporary identity cannot be used to follow a subscriber; infrequent or predictable reallocation defeats the privacy mechanism entirely [hong2018guti]. Page with the temporary identity (S-TMSI/GUTI), never the IMSI, and avoid paging patterns (including Smart Paging) that let an observer confirm a target's presence in a cell [shaik2016]. Where the threat model warrants it, plan migration to 5G, whose concealed SUPI and improved identifier handling close part of this exposure at initial registration (it does not by itself end all control-plane tracking risk).
- **Operator / programme (defence in depth):** Treat the cellular control plane as attacker-observable: a subscriber who must resist tracking cannot rely on the temporary identity alone when an operator reallocates it poorly. Validate reallocation and NAS handling periodically with an authorised, RF-contained harness like this one so temporary-identity privacy is demonstrated rather than assumed, and pair it with the rogue-cell detection in RFSAM-LTE-AT-01 to cover the radio-side identity attacks as well.
