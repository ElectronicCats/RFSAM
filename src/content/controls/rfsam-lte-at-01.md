---
id: RFSAM-LTE-AT-01
title: Rogue eNodeB, IMSI exposure and downgrade
protocol: LTE
layer: AT
criticality: high
applicability:
  - LTE
deferred: false
objective: >-
  Assess a device's resilience to a rogue/test eNodeB on your own equipment:
  whether a higher-power fake cell can harvest the permanent identifiers
  (IMSI/IMEI) over the unauthenticated pre-AKA NAS exchange, push the UE down
  to weaker 2G/3G radio access, and sustain a signalling denial of service,
  and whether that behaviour is detectable (authorised, RF-contained testing
  only).
intro: >-
  LTE authenticates the subscriber to the network, but several NAS and RRC
  procedures run before that mutual authentication completes and are neither
  encrypted nor integrity protected. A rogue eNodeB that out-powers the real
  cell can exploit exactly that window: lure a test UE to camp, issue an
  Identity Request to harvest the IMSI/IMEI, inject reject causes that strand
  the device on 2G/3G or deny service, and exercise the attach/paging
  signalling. This control stands up that fake cell on your own equipment, in
  shielded spectrum, and measures what a device gives up, and whether a
  detector flags it.
prerequisites:
  hardware:
    - 'A full-duplex TX-capable SDR for the rogue cell: USRP B210 (preferred, GPSDO-disciplined), bladeRF 2.0 micro, or SignalSDR Pro'
    - 'A test UE with a known or programmable test SIM whose credentials you provision in your own core'
    - 'RF containment: a Faraday enclosure or a conducted (cabled, attenuated) setup so nothing radiates on a live operator band'
    - 'For portable detection validation, a supported Qualcomm hotspot (Orbic RC400L) flashed with Rayhunter; for host-based detection, a receive SDR (USRP B210 / bladeRF)'
  software:
    - 'srsRAN 4G (srsENB) or OpenAirInterface for the rogue/test eNodeB; Open5GS for the EPC/HSS behind it; the roskeys/imsi-catcher srsRAN fork for a turnkey active IMSI catcher'
    - 'MobileInsight on the test UE for victim-side NAS/RRC observation; Crocodile Hunter or Rayhunter to validate detection'
  signal:
    freq: 'Licensed cellular, ~700 MHz to 2.6 GHz (full E-UTRA ~450 MHz to 3.8 GHz); transmit only on a test EARFCN inside RF containment'
    bandwidth: '1.4 / 3 / 5 / 10 / 15 / 20 MHz channel widths; pick the width your SDR and host can sustain for transmit'
    modulation: 'Downlink OFDMA, uplink SC-FDMA; QPSK/16/64/256-QAM; 10 ms frame'
  skill: advanced
attacks:
  - name: Fake base station IMSI/IMEI harvesting (identity exposure)
    refs:
      - shaik2016
    impact: >-
      Harvest a subscriber's permanent identifier (IMSI) and the device
      identifier (IMEI) and use them to track the user, because the capture
      happens before mutual authentication and the UE answers an Identity
      Request from any cell it has camped on.
    preconditions: >-
      A rogue eNodeB broadcasting a valid-looking PLMN at a higher signal level
      than the real cell so the UE reselects to it. The early NAS exchange is
      unauthenticated, so no subscriber key is needed.
    summary: >-
      In the absence of mutual authentication at the access layer, a fake base
      station acts as an IMSI catcher: it lures the UE and requests the
      permanent identity, harvesting the IMSI/IMEI and enabling tracking.
  - name: Persistent downgrade and signalling denial of service via NAS reject
    refs:
      - shaik2016
      - hussain2018lteinspector
    impact: >-
      Silently and persistently downgrade a device off LTE onto weaker 2G/3G
      radio access, or deny it service entirely, by making the UE act on an
      injected reject cause and tear down its EPS context for the real network.
    preconditions: >-
      A rogue eNodeB the UE has camped on that answers a TAU/Attach request with
      a Reject carrying an EMM cause such as 7 ("LTE services not allowed") or 8
      ("LTE and non-LTE services not allowed"). NAS reject messages require no
      integrity protection, so the victim UE accepts and acts on them.
    summary: >-
      Fake-cell reject-cause injection makes the device delete its EPS contexts
      and drop to 2G/3G or lose service, a persistent bidding-down / DoS that
      needs only an unauthenticated pre-AKA message.
  - name: Procedural attacks on attach, paging and authentication (LTEInspector)
    refs:
      - hussain2018lteinspector
    impact: >-
      Spoof a victim's location to the core without valid credentials
      (authentication relay), and mount paging-channel and disruption-of-service
      attacks against the attach/detach/paging procedures a rogue cell drives.
    preconditions: >-
      An active fake cell or relay positioned between the test UE and a core you
      operate; carrying these out transmits and is authorised testing only.
    summary: >-
      Model checking of the LTE attach, detach and paging procedures surfaced
      ten new attacks across security, privacy and disruption-of-service,
      including the authentication relay the rogue-cell rig exercises.
references:
  - key: shaik2016
    title: 'Practical Attacks Against Privacy and Availability in 4G/LTE Mobile Communication Systems'
    authors: 'A. Shaik, R. Borgaonkar, N. Asokan, V. Niemi, J.-P. Seifert'
    venue: NDSS 2016
    year: 2016
    url: 'https://www.ndss-symposium.org/wp-content/uploads/2017/09/practical-attacks-against-privacy-availability-4g-lte-mobile-communication-systems.pdf'
    type: paper
  - key: hussain2018lteinspector
    title: 'LTEInspector: A Systematic Approach for Adversarial Testing of 4G LTE'
    authors: 'S. R. Hussain, O. Chowdhury, S. Mehnaz, E. Bertino'
    venue: NDSS 2018
    year: 2018
    url: 'https://www.ndss-symposium.org/wp-content/uploads/2018/02/ndss2018_02A-3_Hussain_paper.pdf'
    type: paper
  - key: srsran-4g-repo
    title: 'srsRAN 4G: open-source SDR 4G software suite (srsENB / srsEPC / srsUE)'
    authors: Software Radio Systems
    venue: GitHub
    year: 2026
    url: 'https://github.com/srsran/srsRAN_4G'
    type: tool
  - key: imsi-catcher-repo
    title: 'Active IMSI catcher implemented by modifying srsRAN 4G'
    authors: roskeys
    venue: GitHub
    year: 2024
    url: 'https://github.com/roskeys/imsi-catcher'
    type: tool
  - key: open5gs-repo
    title: 'Open5GS: C-language open-source 5G Core and EPC (LTE/NR core network)'
    authors: Open5GS
    venue: GitHub
    year: 2026
    url: 'https://github.com/open5gs/open5gs'
    type: tool
  - key: openairinterface-repo
    title: 'OpenAirInterface 5G: open-source RAN and core (also runs LTE eNB/EPC)'
    authors: OpenAirInterface Software Alliance
    venue: GitHub
    year: 2026
    url: 'https://github.com/openairinterface/openairinterface5g'
    type: tool
  - key: crocodilehunter-repo
    title: 'Crocodile Hunter: detect cell-site simulators (fake 4G eNodeBs)'
    authors: EFF
    venue: GitHub
    year: 2022
    url: 'https://github.com/EFForg/crocodilehunter'
    type: tool
  - key: rayhunter-repo
    title: 'Rayhunter: detect cell-site simulators on an Orbic mobile hotspot'
    authors: EFF
    venue: GitHub
    year: 2026
    url: 'https://github.com/EFForg/rayhunter'
    type: tool
tools:
  - srsran-4g
  - imsi-catcher-srsran
  - openairinterface5g
  - open5gs
  - mobileinsight-core
  - crocodilehunter
  - rayhunter
  - usrp-b210
bsam: []
resources:
  - RFSAM-RES-08
  - RFSAM-RES-10
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-22
---

## Mechanism

LTE strengthened the air interface over its predecessors: EPS-AKA gives mutual authentication between the UE and the core, and the air-interface ciphering (SNOW 3G / AES / ZUC) is keyed from the operator secret on the USIM (a fact this control inherits from the LTE Wayfinder Security facts). The weakness this control exercises is not the cryptography but the procedures that run *before* that authentication completes, and the broadcast/signalling messages that are never integrity protected at all. A UE selects a cell purely on signal criteria and the PLMN it broadcasts, and it will answer early NAS requests and act on NAS reject causes from a cell it has camped on without any proof that the cell is genuine. Shaik et al. analysed the LTE access-network specifications and demonstrated, with commercial UEs on real networks and inexpensive hardware, that this pre-authentication window is exploitable in practice [shaik2016]. The whole attack surface here hangs off one rig: a rogue/test eNodeB broadcasting your own PCI/PLMN/SIBs on a test EARFCN at a higher level, so a test UE reselects to it (this is the LTE Wayfinder Attack-step platform).

**Identity exposure (IMSI catching).** Because there is no mutual authentication at the point of cell selection, a fake base station can lure the UE and send a NAS Identity Request; the UE replies with its permanent identifier. Shaik et al. note that fake base stations have long been used as "IMSI catchers" to harvest IMSIs and track users, and that the LTE access procedures still permit this before authentication [shaik2016]. The roskeys/imsi-catcher project is a concrete instance: it modifies srsENB into a turnkey active IMSI catcher rather than requiring the operator to assemble it from the base stack [imsi-catcher-repo].

**Downgrade and persistent denial of service.** The same unauthenticated channel lets the rogue cell inject NAS reject causes. Shaik et al. describe active DoS attacks that "silently and persistently downgrade LTE devices by preventing their access to LTE networks (limiting them to less secure 2G/3G networks or denying network access altogether)" [shaik2016]. In their TAU-reject variant the rogue eNodeB answers a Tracking Area Update with a TAU Reject carrying EMM cause 7 ("LTE services not allowed"); because no integrity protection is required, the victim UE accepts the message and deletes the EPS contexts tied to the real network, and a Service/Attach Reject with cause 8 ("LTE and non-LTE services not allowed") produces a broader denial [shaik2016]. The downgrade is significant because the 2G/3G access the device falls back to has markedly weaker air-interface security than LTE.

**Procedural and signalling attacks.** LTEInspector applied model checking to the LTE attach, detach and paging procedures and uncovered ten new attacks (plus nine prior ones), grouped as security, user-privacy and disruption-of-service classes; its headline finding is an authentication relay attack that spoofs a victim's location to the core without valid credentials, alongside paging-channel and DoS attacks [hussain2018lteinspector]. These are the procedures a rogue eNodeB plus a core you operate (Open5GS behind srsENB/OAI) lets you drive and inspect end to end. Shaik et al. also observed that UE RRC measurement reports and the paging procedure (including Smart Paging, which directs paging to the last-seen cell) can be abused for location tracking [shaik2016].

The blue-team half is built into the same step: a false-base-station detector should flag the rogue cell from control-plane and configuration anomalies. Crocodile Hunter fingerprints fake 4G eNodeBs from PCI/EARFCN/SIB anomalies [crocodilehunter-repo], and Rayhunter runs as firmware on a cheap Qualcomm hotspot and alerts on cell-site-simulator behaviour (unexpected identity requests, downgrade attempts, suspicious tower configuration) from the modem's own control-plane feed [rayhunter-repo]. Running a detector alongside the rogue cell proves the attack is detectable and validates fake-base-station defences.

> [!FLAG] Modern-UE behaviour: Shaik et al. demonstrated identity harvesting and reject-cause downgrade/DoS on commercial devices as of 2016. 3GPP and baseband vendors have since added protections (for example reject-cause handling hardening and, in 5G, the concealed SUPI), so whether a specific current test UE still answers the Identity Request in the clear or still acts on an unauthenticated reject must be established empirically per device, not assumed.

## Procedure

> Authorised testing only. Every step below transmits in licensed cellular spectrum and impersonates a carrier. Run it ONLY on your own equipment, with your own test SIMs, inside RF shielding (a Faraday enclosure or a conducted, cabled and attenuated setup), under an authorised test licence or explicit written permission. Never radiate on a live operator's band, and never touch a device or subscriber you are not authorised to test.

1. **Confirm the real cell parameters to mimic (receive-only, no transmit).** Identify the target band/EARFCN, PLMN and bandwidth you will replicate for a realistic lure (see RFSAM-RES-08 for the identify-and-capture flow and RFSAM-RES-10 for the passive control-channel decode). Record PLMN (MCC+MNC), PCI, EARFCN and bandwidth.

2. **Stand up your own core (no radio).** Bring up Open5GS as the EPC/HSS and provision the test subscriber (your test SIM's IMSI and keys) so attach and authentication can complete end to end on equipment you control [open5gs-repo]:
   ```bash
   sudo systemctl start open5gs-mmed open5gs-hssd open5gs-sgwcd \
        open5gs-sgwud open5gs-smfd open5gs-upfd
   ```
   Expected: the MME is up and waiting for an S1 connection from your eNodeB; the HSS holds your test subscriber. Confirm the test IMSI is provisioned before transmitting.

3. **Bring up the rogue/test eNodeB (first transmit step: containment required).** With RF containment in place, start srsENB on the TX-capable SDR, configured with your test PCI/PLMN on a test EARFCN at a level your test UE will prefer [srsran-4g-repo]:
   ```bash
   sudo srsenb /etc/srsran/enb.conf
   ```
   Expected: srsENB connects to the Open5GS MME over S1 and begins broadcasting; the test UE reselects and camps on your cell. (OpenAirInterface is the independent cross-check platform for the same role [openairinterface-repo].)

   > [!FLAG] The exact srsENB/OAI configuration (enb.conf PCI, PLMN, EARFCN, tx_gain, cell bandwidth) is deployment- and version-specific and is not asserted here; set it from your srsRAN/OAI release and your containment budget. The flags above are the invocation shape, not a validated config.

4. **Exercise identity exposure.** With the test UE camped, drive the NAS Identity Request and observe the response. The roskeys/imsi-catcher srsRAN fork packages this as a turnkey active IMSI catcher rather than hand-rolling it from the base stack [imsi-catcher-repo]; build and run it against your own test UE only:
   ```bash
   # build the srsRAN fork, then run its modified eNB against your test UE
   ./srsenb /etc/srsran/enb.conf
   ```
   Expected (finding): the fake cell issues an Identity Request and the test UE returns its IMSI (and, where requested, IMEI). Record whether the identifier was returned in the clear before authentication. On a hardened UE the request may be refused, which is itself the finding.

5. **Exercise downgrade / signalling DoS.** From the core you operate, refuse or break the attach/TAU so the UE acts on the reject. Shaik et al.'s technique answers a TAU with a TAU Reject carrying EMM cause 7, or a Service/Attach Reject with cause 8, over the unauthenticated channel [shaik2016]. Configure the srsENB/OAI + Open5GS rig to deny the attach (there is no single dedicated public tool: downgrade and signalling-flood behaviour are configured on the rogue cell and core, not a separate program). Expected (finding): record whether the test UE deletes its EPS context and drops to 2G/3G (where a 2G test cell is present) or loses service, and for how long the condition persists.

   > [!FLAG] Reject-cause downgrade requires the UE to have 2G/3G fallback available in the test setup to observe the full downgrade (versus plain DoS); standing up a contained 2G test cell is a separate rig not covered here, so without it this step observes the denial-of-service outcome rather than the completed 2G landing.

6. **Observe from the victim side.** On the test UE, run MobileInsight to decode the device's own RRC/NAS, paging and measurement-report messages, confirming the Identity Request it answered, the reject cause it accepted, and any paging/measurement exposure. This is passive UE-side observation (no transmit), on your own device only.

7. **Validate detectability (blue team).** Run a false-base-station detector against the running rogue cell: Crocodile Hunter from a receive SDR on a host [crocodilehunter-repo], or, portably, Rayhunter flashed on an Orbic RC400L hotspot walked through the cell [rayhunter-repo]:
   ```bash
   # host-based (receive SDR), historical reference detector
   python3 crocodile_hunter.py
   ```
   Expected: the detector raises warnings for the anomalous PCI/EARFCN/SIB configuration and the unexpected identity/downgrade behaviour. Record whether your rogue cell was flagged. Note Crocodile Hunter's repository is archived (treat it as the historical reference) and detection is heuristic, so a warning is a signal, not a definitive verdict; prefer the maintained Rayhunter for current work.

## Field case

> Illustrative worked example. No captured identifiers are asserted below; the bracketed placeholders are kept verbatim for a contributor running the full rig against their own test UE in containment.

Against a test UE with a programmable test SIM, a contained rig (srsENB on a USRP B210 + Open5GS, inside a Faraday enclosure) replicating a test PLMN `[FILL: MCC-MNC]` on EARFCN `[FILL: test EARFCN]` at `[FILL: tx_gain]`:

- The test UE reselected from the (attenuated) reference cell to the rogue cell once the rogue level exceeded it, and camped: `[FILL: srsENB "UE connected" / RRC log line]`.
- The fake cell issued a NAS Identity Request; the test UE returned IMSI `[FILL: test IMSI, e.g. 001010000000001]` (a test IMSI on the reserved MCC 001 test PLMN, never a real subscriber). MobileInsight on the UE showed the matching `Identity request` / `Identity response` NAS pair: `[FILL: MobileInsight NAS log excerpt]`.
- Injecting a TAU Reject with EMM cause 7 ("LTE services not allowed"), the UE acted on the cause and `[FILL: observed outcome: EPS context deleted / dropped to 2G / lost service]`, persisting for `[FILL: duration]`.
- Rayhunter on an Orbic RC400L walked through the enclosure `[FILL: flagged / did not flag]` the rogue cell with warning `[FILL: Rayhunter warning text]`.

The illustrative values show the shape of the finding: identity harvested before authentication, device acting on an unauthenticated reject, and whether a detector caught it. Replace every `[FILL: ...]` with your own captured values; do not report a real subscriber's IMSI, and keep all testing to IMSIs and devices you own and are authorised to test.

## Remediation

- **Developer (UE / modem baseband):** Minimise exposure of the permanent identifier before authentication (refuse or defer Identity Requests that arrive in the clear where the configuration allows), and harden NAS reject-cause handling so an unauthenticated reject cannot silently and persistently strand the device on 2G/3G or delete EPS contexts for the real network [shaik2016]. Treat pre-authentication NAS/RRC messages as untrusted. Do not leak additional stable identifiers above the link that re-enable tracking.
- **Integrator (network / operator):** Page with the temporary identifier (S-TMSI/GUTI), never the IMSI, and rotate it frequently to break the continuity a fake cell or passive observer needs for tracking [shaik2016]. Where the threat model warrants it, prefer and enforce the authentication and procedural protections LTEInspector's findings motivate, and plan migration to 5G, whose concealed SUPI closes the IMSI-in-the-clear exposure at initial registration (it does not by itself end all pre-authentication signalling risk) [hussain2018lteinspector].
- **Operator / programme (defence in depth):** Treat the pre-authentication air interface as attacker-reachable and deploy false-base-station / cell-site-simulator monitoring so rogue eNodeBs are detected in the field: the host-based Crocodile Hunter as the historical reference [crocodilehunter-repo] and the maintained, portable Rayhunter for current use [rayhunter-repo]. Validate those defences by running them against an authorised, RF-contained rogue-cell test like this one, so detection coverage is demonstrated rather than assumed.
