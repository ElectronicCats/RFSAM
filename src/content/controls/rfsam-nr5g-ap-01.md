---
id: RFSAM-NR5G-AP-01
title: NAS-5GS control-plane trust and identity handling
protocol: NR5G
layer: AP
criticality: high
applicability:
  - 5G NR Standalone (SA)
deferred: false
objective: >-
  Verify that a 5G Standalone UE and core enforce NAS-5GS security before
  trusting control-plane signalling: that integrity and ciphering are activated
  by the Security Mode Command before any sensitive NAS procedure, that the UE
  does not accept unprotected or replayed NAS messages, that UE capability and
  identity are not exposed before security activation, and that the 5G-GUTI is
  reallocated often enough to resist linkability (authorised, RF-contained
  testing on your own equipment only).
intro: >-
  Above the air link, 5G Standalone runs NAS-5GS between the UE and the 5G core
  (AMF), carrying registration, 5G-AKA authentication, identity (SUCI/5G-GUTI)
  and PDU-session setup. This is the trust the device places in the network's
  signalling. The only way to exercise it is to be the network: stand up your
  own gNB and 5G core with an authorised test UE and drive, inspect and mutate
  the NAS-5GS exchange. This control checks whether security activation really
  gates control-plane trust, and what identity leaks before it. All active steps
  require running your own radiating gNB and are for authorised, RF-contained
  testing only. In Non-Standalone (NSA) the control plane still rides LTE NAS
  (EPS), so that case is covered by the LTE wayfinder and controls, not here.
prerequisites:
  hardware:
    - 'A full-duplex, TX-capable SDR for the test gNB (USRP B210, bladeRF 2.0 micro, or SignalSDR Pro); FR1/sub-6 only'
    - 'A test UE with a known/programmable test SIM (e.g. a Quectel RM500Q 5G modem or a lab handset), plus RF shielding: a Faraday enclosure or a conducted, attenuated setup'
  software:
    - 'A 5G RAN stack (srsRAN Project or OpenAirInterface) for the test gNB and a 5G core (Open5GS or free5GC) you fully control'
    - 'Wireshark/tshark to dissect NAS-5GS over NGAP; 5Greplay to replay and mutate captured NAS/NGAP procedures against your own core'
  signal:
    freq: 'FR1 sub-6 GHz (e.g. n78 3.3 to 3.8 GHz TDD, n1/2100, n3/1800, n28/700); FR2 mmWave is out of reach of these SDRs'
    bandwidth: 'Up to 100 MHz in FR1; numerology 15/30/60 kHz subcarrier spacing'
    modulation: 'CP-OFDM downlink and uplink (uplink can also use DFT-s-OFDM); QPSK/16/64/256-QAM'
  skill: advanced
attacks:
  - name: Unprotected or pre-security NAS acceptance
    refs:
      - greasoner2019
      - tu2024basechecker
      - gpp33501
    impact: >-
      If a UE acts on NAS messages that are not integrity-protected, or accepts a
      Security Mode Command that installs the null integrity/null ciphering
      algorithms outside the narrow cases the standard permits, the attacker
      gains control-plane influence (forced service rejection, configuration, or
      a bidding-down of the agreed security) without ever holding the USIM
      secret.
    preconditions: >-
      A rogue/test gNB the UE camps on, and a UE or baseband whose NAS state
      machine does not strictly require integrity protection before trusting a
      given message. 5GReasoner and 5GBaseChecker both demonstrate such
      security-mode and message-ordering logic flaws in commercial stacks.
    summary: >-
      Confirm the UE trusts NAS control-plane messages only after integrity is
      activated, and never installs null security except where the standard
      allows it.
  - name: 5G-GUTI linkability and identity tracking
    refs:
      - borgaonkar2019aka
      - greasoner2019
      - chlosta2021suci
    impact: >-
      A 5G-GUTI that is reused across registrations, or an AKA exchange that is
      linkable, lets an attacker confirm presence of and track a specific
      subscriber at the NAS layer even though the long-term SUPI is concealed as
      a SUCI, turning a privacy improvement into a residual tracking channel.
    preconditions: >-
      The ability to observe or trigger repeated registrations of the target UE
      (your own test UE here) and to read the assigned 5G-GUTI each time; a core
      or UE that does not reallocate the 5G-GUTI frequently.
    summary: >-
      Check that the temporary identity changes often enough and that the AKA
      exchange does not leak a linkable, replayable response.
  - name: Malformed NAS/NGAP fuzzing of the core
    refs:
      - bennett2024ransacked
      - greasoner2019
    impact: >-
      Malformed, out-of-sequence or over-long NAS-5GS/NGAP messages can crash,
      hang or corrupt the AMF/SMF, a denial of service against the control plane
      and, in the memory-safety cases RANsacked found, a path to worse; this is
      the upstream mirror of the device-side baseband bugs.
    preconditions: >-
      The ability to send NAS/NGAP toward the core: from a test gNB on the air,
      or by replaying and mutating a captured NGAP/SCTP stream with 5Greplay
      against your own AMF.
    summary: >-
      Fuzz your own core's NAS/NGAP handling and confirm it rejects malformed
      input without crashing.
references:
  - key: greasoner2019
    title: '5GReasoner: A Property-Directed Security and Privacy Analysis Framework for 5G Cellular Network Protocol'
    authors: 'S. R. Hussain, M. Echeverria, I. Karim, O. Chowdhury, E. Bertino'
    venue: ACM CCS 2019
    year: 2019
    url: 'https://syed-rafiul-hussain.github.io/wp-content/uploads/2019/10/5GReasoner.pdf'
    type: paper
  - key: borgaonkar2019aka
    title: 'New Privacy Threat on 3G, 4G, and Upcoming 5G AKA Protocols'
    authors: 'R. Borgaonkar, L. Hirschi, S. Park, A. Shaik'
    venue: PoPETs 2019 (PETS)
    year: 2019
    url: 'https://petsymposium.org/popets/2019/popets-2019-0039.pdf'
    type: paper
  - key: chlosta2021suci
    title: '5G SUCI-Catchers: Still catching them all?'
    authors: 'M. Chlosta, D. Rupprecht, C. Poepper, T. Holz'
    venue: ACM WiSec 2021
    year: 2021
    url: 'https://poepper.net/papers/WiSec21-5GSUCICatchers.pdf'
    type: paper
  - key: bennett2024ransacked
    title: 'RANsacked: A Domain-Informed Approach for Fuzzing LTE and 5G RAN-Core Interfaces'
    authors: 'N. Bennett, W. Zhu, B. Simon, R. Kennedy, W. Enck, P. Traynor, K. R. B. Butler'
    venue: ACM CCS 2024
    year: 2024
    url: 'https://enck.org/pubs/bennett-ccs24.pdf'
    type: paper
  - key: tu2024basechecker
    title: 'Logic Gone Astray: A Security Analysis Framework for the Control Plane Protocols of 5G Basebands'
    authors: 'K. Tu, A. Al Ishtiaq, S. M. M. Rashid, Y. Dong, W. Wang, T. Wu, S. R. Hussain'
    venue: USENIX Security 2024
    year: 2024
    url: 'https://www.usenix.org/conference/usenixsecurity24/presentation/tu'
    type: paper
  - key: gpp33501
    title: '3GPP TS 33.501 (ETSI TS 133 501): Security architecture and procedures for the 5G System'
    venue: 3GPP / ETSI
    year: 2024
    url: 'https://www.etsi.org/deliver/etsi_ts/133500_133599/133501/'
    type: standard
tools:
  - srsran-project
  - open5gs
  - free5gc
  - 5greplay
  - wireshark
  - quectel-rm500q
bsam: []
resources:
  - RFSAM-RES-22
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

In 5G Standalone, the application-layer trust between a device and the network lives in NAS-5GS (Non-Access Stratum for the 5G System), the signalling the UE exchanges with the AMF in the 5G core, carried over NGAP between the gNB and the AMF. NAS-5GS runs registration, 5G-AKA authentication, identity requests, generic UE configuration and PDU-session establishment. Unlike the air link below it, this is the layer where the device decides what network commands to obey and what to reveal about itself, so it is the right place to test "what the device trusts above the link".

The protection model is that control-plane trust is gated by a security activation step. After 5G-AKA authenticates both sides, the AMF sends a NAS Security Mode Command that selects the integrity and ciphering algorithms; from then on NAS messages are integrity-protected and (mostly) ciphered, and the standard restricts which messages a UE may accept before that point and when the null algorithms (NIA0/NEA0) are permitted [gpp33501]. If a stack trusts the wrong message too early, or installs null security outside those narrow cases, the device-to-network trust is broken without any USIM secret.

That gate has been shown to leak in practice. 5GReasoner model-checked the 5G NAS and RRC procedures and found control-plane and privacy attacks including installing null cipher/integrity, replaying NAS messages, desynchronising the NAS security context, and a traceability attack on the temporary identity, several of them reachable before or around authentication [greasoner2019]. 5GBaseChecker learned the control-plane state machines of 17 commercial 5G basebands plus two open-source UE stacks by differential testing and found logic flaws where devices accepted messages they should have rejected, including security-mode and message-ordering deviations, so the pre-security NAS surface is a real and device-specific weakness rather than a theoretical one [tu2024basechecker].

Identity handling is the second half of the picture. 5G conceals the long-term SUPI as a SUCI using the home network public key, which closes the LTE-style cleartext IMSI harvest on the air (and is why the identity exposure at the link and attack layers is framed around downgrade and SUCI probing in [the NR5G Attack control](/RFSAM/controls/rfsam-nr5g-at-01)). What remains at the NAS layer is the temporary identity, the 5G-GUTI, and the authentication exchange itself. If the AMF reuses the same 5G-GUTI across registrations, or if the 5G-AKA response is linkable, a known subscriber can be confirmed present and tracked even though the SUPI never appears in the clear [borgaonkar2019aka][chlosta2021suci]. 5G-GUTI reallocation frequency is therefore a concrete, testable property of the core's NAS behaviour [greasoner2019].

The same NAS/NGAP surface faces upward into the core. RANsacked fuzzed the LTE and 5G RAN-to-core interfaces (the NAS and NGAP messages an attacker-controlled or compromised base station can send to the core) and reported a large set of memory-safety and reachability bugs across open-source and commercial cores, so an operator's AMF/SMF is itself an attack surface that this control can exercise safely against a core you own [bennett2024ransacked]. Testing all of this means being the network: a test gNB on a TX-capable SDR with your own 5G core (Open5GS or free5GC) behind it, an authorised test UE camped on it, and the whole radio path RF-contained. Because standing up a radiating gNB transmits in licensed cellular spectrum, every active step below is for authorised testing on your own equipment inside shielding or a conducted path only.

## Procedure

> Authorised-testing framing applies to the whole procedure. Running a gNB transmits in licensed 5G spectrum. Do this only on your own equipment, with your own test SIMs, inside a Faraday enclosure or a conducted (cabled, attenuated) path, at the lowest TX gain that lets the UE camp, under explicit written authorisation. Never radiate on a live operator's band. See also the bring-up prerequisite in [RFSAM-RES-22](/RFSAM/resources) and [the NR5G Identification control](/RFSAM/controls/rfsam-nr5g-ig-01) for cell parameters.

1. **Stand up your own 5G core.** Bring up Open5GS (AMF/SMF/UPF/AUSF/UDM) and provision one test subscriber whose SUPI, K and OPc match your test SIM. With the Open5GS packages installed, the subscriber goes into the UDM/UDR database:
   ```bash
   # inspect the core services are up
   systemctl --no-pager status open5gs-amfd open5gs-smfd open5gs-upfd | grep -E "Active:|\.service"
   # provision the test subscriber (IMSI/SUPI, K, OPc) in the Open5GS database
   open5gs-dbctl add 999700000000001 \
     465B5CE8B199B49FAA5F0A2EE238A6BC \
     E8ED289DEBA952E4283B54E88E6183CA
   ```
   Expected: the AMF/SMF/UPF services report `Active: active (running)`, and `open5gs-dbctl showpretty` lists the new SUPI 999700000000001 with the test PLMN 999/70. These secrets are your own lab test credentials, not any real subscriber's.

2. **Point a test gNB at the core and let the UE register.** Configure srsRAN Project's `gnb` with your test PLMN (999/70), a test PCI and a test NR-ARFCN inside your authorised/contained band, and the AMF address of your Open5GS core. Start it and power the test UE (keep the whole path shielded):
   ```bash
   sudo gnb -c gnb_open5gs.yaml
   ```
   Expected: the gNB logs an NG Setup success with the AMF, then on UE power-up a RRC connection and a NAS-5GS Registration. On the core, `journalctl -u open5gs-amfd -f` shows the Registration request, the 5G-AKA authentication, the Security Mode Command/Complete, and a Registration accept with an assigned 5G-GUTI. If the UE does not camp, confirm band/ARFCN against the Identification control; do not raise gain beyond the contained level.

3. **Capture and dissect the NAS-5GS exchange.** On the core host, capture the NGAP/SCTP stream to the AMF and inspect the NAS-5GS procedures:
   ```bash
   sudo tshark -i lo -f "sctp port 38412" -w /tmp/nas5gs.pcapng
   # then, offline, list the NAS-5GS message types in order
   tshark -r /tmp/nas5gs.pcapng -Y nas-5gs -T fields \
     -e frame.number -e nas-5gs.mm.message_type -e nas-5gs.sm.message_type
   ```
   Expected: an ordered list of NAS-5GS Mobility Management messages: Registration request, Authentication request/response, Security Mode Command, Security Mode Complete, Registration accept, then PDU session establishment. Read the order against the standard: no sensitive procedure or configuration should be accepted by the UE before the Security Mode Complete [gpp33501].

4. **Check identity exposure before security activation.** In the same capture, confirm the Registration request carries a SUCI (concealed) and not a cleartext SUPI/IMSI, and check whether UE capability information is transferred before or after the Security Mode Command:
   ```bash
   tshark -r /tmp/nas5gs.pcapng -Y "nas-5gs.mm.message_type == 0x41" \
     -V | grep -E "SUCI|SUPI|Mobile identity|5G-GUTI"
   ```
   Expected: the initial Registration request shows a SUCI (or a 5G-GUTI from a prior registration), never a cleartext SUPI; if an operator's core uses the ECIES null scheme the SUPI appears in the clear, which is a finding. UE radio/security capability should appear only after security activation; capability sent before the Security Mode Command is an LTE-style leak and should be recorded.

   > [!FLAG] UE capability transfer must follow NAS security activation per 3GPP TS 33.501: confirm the exact clause and release that mandates post-security capability transfer before citing it as the normative requirement, and confirm the Wireshark field name for the capability message in your dissector build.

5. **Measure 5G-GUTI reallocation.** Trigger several registrations of the test UE (toggle airplane mode or power-cycle the modem) and compare the 5G-GUTI assigned in each Registration accept:
   ```bash
   tshark -r /tmp/nas5gs.pcapng -Y "nas-5gs.mm.message_type == 0x42" \
     -T fields -e frame.number -e nas-5gs.mm.5g_guti
   ```
   Expected: a distinct 5G-GUTI per registration. A 5G-GUTI that repeats across registrations is a linkability finding: a known temporary identity becomes a tracking handle despite SUCI concealment [borgaonkar2019aka][greasoner2019].

6. **Replay and mutate NAS/NGAP against your own core.** Using the capture from step 3 as input, drive 5Greplay to replay a NAS-5GS/NGAP procedure toward your own AMF and then mutate selected fields (for example an out-of-sequence or over-long message) to observe how the core handles malformed control-plane input:
   ```bash
   # conceptual invocation: replay the captured NGAP/NAS toward your own AMF
   ./5greplay replay -t <your-amf-ip> -i /tmp/nas5gs.pcapng
   ```
   Expected: the AMF processes well-formed replayed messages and rejects malformed ones without crashing. An AMF/SMF that crashes, hangs or restarts on a mutated NAS/NGAP message is a control-plane denial-of-service finding, the upstream mirror of the device-side baseband bugs [bennett2024ransacked][greasoner2019]. Keep this entirely against your own core.

   > [!FLAG] 5Greplay command line: confirm the exact subcommand, rule-file syntax and target flags against the current 5Greplay README before running, the invocation above is conceptual and the tool's CLI has changed across releases.

## Field case

A worked assessment of a lab 5G SA deployment (own gNB plus Open5GS, one authorised test UE, conducted and attenuated RF path). Operator-specific values are placeholders.

- **Setup.** Test PLMN [FILL: MCC/MNC], test NR-ARFCN [FILL: NR-ARFCN in authorised/contained band], PCI [FILL: 0 to 1007], test SIM SUPI [FILL: your test IMSI]. Core: Open5GS [FILL: version], RAN: srsRAN Project [FILL: version], UE: [FILL: modem/handset model].
- **NAS order (step 3).** Observed sequence: [FILL: list of NAS-5GS message types in order]. Security Mode Complete seen at frame [FILL: n]; no sensitive procedure accepted before it: [FILL: yes/no, with the offending message if no].
- **Identity (step 4).** Registration request mobile identity type: [FILL: SUCI / 5G-GUTI / cleartext SUPI]. SUPI concealed: [FILL: yes/no, note null-scheme if cleartext]. UE capability transferred before Security Mode Command: [FILL: yes/no].
- **5G-GUTI reallocation (step 5).** Across [FILL: k] registrations the assigned 5G-GUTIs were: [FILL: list]. Reallocated every time: [FILL: yes/no].
- **Fuzz/replay (step 6).** Mutated field(s): [FILL: which NAS/NGAP field]. Core behaviour: [FILL: rejected cleanly / hang / crash / restart], AMF log excerpt: [FILL: log line].
- **Verdict.** [FILL: pass/fail per attack: pre-security acceptance, GUTI linkability, malformed-NAS robustness], with the single most material finding and its evidence frame numbers.

## Remediation

NAS-5GS trust is enforced by the UE baseband and the core's NAS stack, not by anything the air interface can add, so remediation is layered across the device vendor, the integrator who selects and configures the core, and the operator.

- **Developer (UE baseband / core NAS stack):** implement the security-activation gate exactly as specified: reject or ignore NAS messages that require integrity protection until the NAS security context is established, and permit the null algorithms (NIA0/NEA0) only in the cases the standard allows [gpp33501]. Treat the control-plane state machine as adversarial input and test it with property-directed and differential tools of the 5GReasoner and 5GBaseChecker kind, which repeatedly find accept-too-early and ordering flaws in shipping stacks [greasoner2019][tu2024basechecker]. On the core side, harden NAS/NGAP parsers against malformed and out-of-sequence input so a single bad message cannot take down the AMF/SMF [bennett2024ransacked].

- **Integrator (deploying the 5G core):** never configure the ECIES null scheme for SUPI concealment in production, so the subscriber identity is actually concealed as a SUCI rather than sent in the clear [chlosta2021suci]. Configure the AMF to reallocate the 5G-GUTI frequently (at minimum on every registration and at regular intervals) to limit NAS-layer linkability and tracking [borgaonkar2019aka][greasoner2019]. Confirm UE radio capability is only requested and used after NAS security activation.

- **Operator / asset owner:** include the NAS control plane in the security baseline, not just the RAN. Monitor the AMF for abnormal NAS procedure rates, repeated authentication failures and crashes or restarts that indicate control-plane fuzzing, and keep baseband and core software patched against the NAS/RRC and RAN-core advisories as they are published. Treat 5G-GUTI reallocation and SUPI concealment settings as auditable configuration.

- **Tester (this control):** keep the entire radio path RF-contained. A test gNB transmits in licensed cellular spectrum; radiate only into a conducted (cabled, attenuated) or shielded (Faraday) path, on your own equipment, with your own test SIMs, under explicit written authorisation, at the lowest TX gain that lets the UE camp, and verify no energy escapes the enclosure. Drive all NAS fuzzing and replay against a 5G core you own, never against a live network.
