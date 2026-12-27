---
id: RFSAM-LTE-CR-01
title: Cipher and integrity assessment (EEA/EIA)
protocol: LTE
layer: CR
criticality: high
applicability:
  - LTE
deferred: false
objective: >-
  Assess the ciphering and integrity algorithms negotiated on the LTE air
  interface (EEA0 to EEA3, EIA0 to EIA3) and the exposure created by
  null-integrity (EIA0), weak or disabled ciphering, missing user-plane
  integrity, and algorithm bidding-down.
intro: >-
  LTE keys its air crypto from the USIM secret through EPS-AKA, so a passive
  recording yields no session key and there is no weak-pairing shortcut. What
  this control checks instead is which algorithms the network and device
  actually negotiate: whether integrity is ever null (EIA0), whether ciphering
  is enabled per bearer, and whether the user plane (which carries no integrity
  protection by design) or algorithm negotiation can be abused by a rogue cell.
prerequisites:
  hardware:
    - 'A test UE exposing a Qualcomm DIAG port (a SIM7600 module or a rooted Qualcomm phone) for UE-side control-plane capture; optionally a disciplined-clock SDR (USRP B210) for external RRC decode, and a TX-capable SDR for the authorised lab step'
  software:
    - 'QCSuper or MobileInsight for UE-side RRC/NAS capture, Wireshark for dissection, and (authorised lab only) srsRAN_4G plus Open5GS to stand up a controlled test cell'
  signal:
    freq: 'Licensed cellular, common bands ~700 MHz to 2.6 GHz; FDD and TDD'
    bandwidth: '1.4 to 20 MHz per carrier (identified by EARFCN)'
    modulation: 'Downlink OFDMA, uplink SC-FDMA (DFT-spread OFDM); QPSK to 256-QAM'
  skill: advanced
attacks:
  - name: Null integrity selection (EIA0)
    refs:
      - ts33401
      - shaik2016
    impact: >-
      NAS and RRC signalling accepted with no integrity protection, so control
      messages can be injected or modified; the foundation for fake-eNB
      identity requests, redirection and denial of service.
    preconditions: >-
      The device accepts EIA0 outside the specification's unauthenticated
      emergency-call exception, or a rogue cell exploits the unauthenticated
      pre-AKA messages that are never integrity protected.
    summary: >-
      3GPP TS 33.401 defines EIA0 (null integrity) and states it shall only be
      used for unauthenticated emergency calls; any other use, or a baseband
      that tolerates it, removes the integrity barrier on signalling.
  - name: aLTEr (user-plane ciphertext malleability)
    refs:
      - rupprecht2019alter
      - ts33401
    impact: >-
      An active relay can bit-flip the AES counter-mode ciphertext of user-plane
      packets (for example a DNS request) and redirect traffic without knowing
      the key.
    preconditions: >-
      An active man-in-the-middle relay between UE and eNB; the user plane is
      ciphered but, by LTE design, carries no integrity protection, so the
      ciphertext is malleable.
    summary: >-
      Breaking LTE on Layer Two shows that encrypting the user plane with
      AES-CTR but not integrity protecting it leaves it malleable, enabling
      traffic redirection while control traffic stays integrity protected.
  - name: IMP4GT (user impersonation)
    refs:
      - rupprecht2020imp4gt
    impact: >-
      Impersonate the victim UE toward the network and the network toward the
      UE, breaking the mutual-authentication assumption at the IP layer.
    preconditions: >-
      The same missing user-plane integrity, combined with IP-stack reflection
      behaviour, exercised through an active relay on authorised test equipment.
    summary: >-
      IMP4GT turns the missing user-plane integrity protection into full
      impersonation in both directions, demonstrated against a commercial
      network by the authors.
  - name: ReVoLTE (keystream reuse)
    refs:
      - rupprecht2020revolte
    impact: >-
      Decrypt a previously recorded VoLTE call by recovering the reused
      keystream.
    preconditions: >-
      A base station that reuses the same keystream for two calls within one
      radio connection, plus a passive recording of the target call.
    summary: >-
      ReVoLTE exploits predictable keystream reuse on the radio layer so an
      adversary with modest resources can recover the plaintext of an encrypted
      VoLTE call, a ciphering (not integrity) weakness.
  - name: Algorithm bidding-down / downgrade
    refs:
      - hussain2018lteinspector
      - shaik2016
      - ts33401
    impact: >-
      Push the connection onto a weaker or null algorithm, or force fallback to
      2G where the crypto is far weaker, undermining the negotiated protection.
    preconditions: >-
      A rogue cell or manipulated pre-authentication messages; bidding-down
      detection depends on the UE enforcing the integrity-protected echo of its
      security capabilities during the Security Mode Command.
    summary: >-
      Adversarial testing of the attach/paging procedures shows unprotected
      pre-AKA messages enable downgrade and redirection; TS 33.401 counters the
      capability-downgrade case by echoing the UE security capabilities in an
      integrity-protected message so the ME can detect bidding down.
references:
  - key: ts33401
    title: '3GPP TS 33.401: 3GPP System Architecture Evolution (SAE); Security architecture (V19.2.0, Release 19)'
    authors: 3GPP SA WG3
    venue: 3GPP / ETSI
    year: 2026
    url: 'https://www.etsi.org/deliver/etsi_ts/133400_133499/133401/19.02.00_60/ts_133401v190200p.pdf'
    type: spec
  - key: shaik2016
    title: Practical Attacks Against Privacy and Availability in 4G/LTE Mobile Communication Systems
    authors: 'A. Shaik, R. Borgaonkar, N. Asokan, V. Niemi, J.-P. Seifert'
    venue: NDSS 2016
    year: 2016
    url: 'https://www.ndss-symposium.org/wp-content/uploads/2017/09/practical-attacks-against-privacy-availability-4g-lte-mobile-communication-systems.pdf'
    type: paper
  - key: rupprecht2019alter
    title: Breaking LTE on Layer Two
    authors: 'D. Rupprecht, K. Kohls, T. Holz, C. Poepper'
    venue: IEEE Symposium on Security and Privacy 2019
    year: 2019
    url: 'https://www.montsecure.com/research/alter-attack/'
    type: paper
  - key: rupprecht2020imp4gt
    title: 'IMP4GT: IMPersonation Attacks in 4G NeTworks'
    authors: 'D. Rupprecht, K. Kohls, T. Holz, C. Poepper'
    venue: NDSS 2020
    year: 2020
    url: 'https://www.ndss-symposium.org/ndss-paper/imp4gt-impersonation-attacks-in-4g-networks/'
    type: paper
  - key: rupprecht2020revolte
    title: 'Call Me Maybe: Eavesdropping Encrypted LTE Calls With ReVoLTE'
    authors: 'D. Rupprecht, K. Kohls, T. Holz, C. Poepper'
    venue: USENIX Security 2020
    year: 2020
    url: 'https://www.usenix.org/conference/usenixsecurity20/presentation/rupprecht'
    type: paper
  - key: hussain2018lteinspector
    title: 'LTEInspector: A Systematic Approach for Adversarial Testing of 4G LTE'
    authors: 'S. R. Hussain, O. Chowdhury, S. Mehnaz, E. Bertino'
    venue: NDSS 2018
    year: 2018
    url: 'https://www.ndss-symposium.org/wp-content/uploads/2018/02/ndss2018_02A-3_Hussain_paper.pdf'
    type: paper
tools:
  - qcsuper
  - mobileinsight-core
  - sim7600
  - ltesniffer
  - srsran-4g
  - open5gs
  - wireshark
bsam: []
resources:
  - RFSAM-RES-08
  - RFSAM-RES-09
  - RFSAM-RES-10
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-22
---

## Mechanism

LTE protects the air interface with EPS-AKA: the serving network and the USIM run
a mutual-authentication exchange keyed from the operator secret on the card, and
from the resulting K_ASME the network derives separate ciphering and integrity
keys for NAS signalling, RRC signalling and the user plane (ts33401). Because the
key never leaves the USIM or the operator core, a passive recording yields no
session key offline and there is no weak-pairing shortcut equivalent to BLE Just
Works or WPA2. The question this control answers is therefore not "can you crack
the capture" but "which algorithms were negotiated, and does that negotiation
leave a gap".

Two independent algorithm families are negotiated in the Security Mode Command
procedure. Ciphering uses an EPS Encryption Algorithm (EEA) and integrity uses an
EPS Integrity Algorithm (EIA). TS 33.401 Annex B registers the identifiers
verbatim: "00002" EEA0 is the null ciphering algorithm, 128-EEA1 is SNOW 3G based,
128-EEA2 is AES based and 128-EEA3 is ZUC based; the integrity side mirrors this
with EIA0 (null) and 128-EIA1/2/3. UEs and eNBs shall implement EEA0, 128-EEA1 and
128-EEA2 and may implement 128-EEA3 (ts33401). The weak configurations are the
null ones: EEA0 leaves user and signalling content in the clear, and EIA0 removes
integrity protection entirely.

EIA0 is the sharp edge. The specification is explicit that "EIA0 shall only be
used for unauthenticated emergency calls" (ts33401); any other selection, or a
baseband that silently tolerates it, means NAS and RRC signalling is accepted
without an integrity check, which is exactly the primitive a rogue eNodeB needs.
The published LTE attacks exploit messages that are unprotected by construction:
the pre-AKA NAS exchange is unauthenticated, so a fake cell can harvest identity
and drive downgrade or denial of service before any key is in place (shaik2016),
and adversarial testing of the attach/detach/paging procedures found further
cases where the UE acts on messages it should not trust (hussain2018lteinspector).

A second, structural gap sits in the user plane. LTE ciphers user-plane packets
but, by design, does not integrity protect them (control-plane signalling is
integrity protected). Breaking LTE on Layer Two (aLTEr) showed that AES
counter-mode without integrity leaves the ciphertext malleable, so an active
relay can bit-flip bytes (for example to rewrite a DNS request) without the key
(rupprecht2019alter). IMP4GT escalated the same missing user-plane integrity into
full two-way impersonation (rupprecht2020imp4gt). On the ciphering side, ReVoLTE
demonstrated that predictable keystream reuse across two calls in one radio
connection lets an attacker decrypt a recorded VoLTE call (rupprecht2020revolte).
RFSAM frames these as a representative, not exhaustive, corpus: check current
advisories and your target's baseband for newer issues.

> [!FLAG] No single CVE tracks the spec-level null-integrity (EIA0), user-plane
> malleability (aLTEr/IMP4GT) or keystream-reuse (ReVoLTE) exposures; they are
> architectural and are addressed through configuration and baseband behaviour.
> Implementation CVEs for specific basebands that mishandle these belong under
> RFSAM-LTE-IG-01 and were not enumerated here.

## Procedure

Reading the negotiated algorithms is a control-plane observation. The Security
Mode Command that selects EEA/EIA is integrity protected but not ciphered, so the
selected algorithms are readable; the most reliable vantage is your own test UE's
diagnostic feed rather than an external SDR decode of a live stranger's link.

1. Choose a vantage. Preferred: a test UE that exposes a Qualcomm DIAG port (a
   SIM7600 module, or a rooted Qualcomm phone) so you read that device's own
   RRC/NAS control plane. Alternative: an external RRC decode with LTESniffer on a
   disciplined-clock SDR, which recovers control information for other users and
   is for authorised testing only (RFSAM-RES-09, RFSAM-RES-10).

2. Capture the control plane from the test UE with QCSuper, wrapping the DIAG
   frames as GSMTAP into a live Wireshark session or a pcap:
   ```bash
   ./QCSuper.py --usb-modem /dev/ttyUSB0 --pcap-dump lte-cr.pcapng
   # or stream straight into Wireshark:
   ./QCSuper.py --usb-modem /dev/ttyUSB0 --wireshark-live
   ```
   Trigger an attach (toggle airplane mode or re-register) so the capture contains
   the authentication and Security Mode Command exchange.

3. In Wireshark, locate the NAS Security Mode Command and read the selected NAS
   algorithms. The message carries the "Selected NAS security algorithms" element
   with a type-of-ciphering (EEA) and type-of-integrity (EIA) field:
   ```
   nas-eps.nas_msg_emm_type == 0x5d
   ```
   Expected: integrity 128-EIA1/2/3 and ciphering 128-EEA1/2/3 (or EEA0 if the
   operator leaves NAS ciphering off). Integrity shown as EIA0 outside an
   emergency call is a finding.

4. Locate the AS (RRC) SecurityModeCommand and read the RRC-layer selection, which
   sets ciphering and integrity for RRC signalling and ciphering for the user
   plane:
   ```
   lte-rrc.securityModeCommand_element
   ```
   Record `cipheringAlgorithm` and `integrityProtAlgorithm`. Note that there is
   no user-plane integrity algorithm to read: LTE does not integrity protect the
   user plane (rupprecht2019alter, rupprecht2020imp4gt).

5. Cross-check with MobileInsight if you want a second decoder on the same device;
   its RRC/NAS analyzers surface the Security Mode Command and the chosen
   algorithms from the UE side.

6. Build the inventory: for NAS and for RRC/UP, record the exact EEA and EIA in
   use. Flag EIA0 (null integrity) outside emergency, EEA0 (null ciphering) on
   bearers that carry sensitive traffic, and any 128-EEA1/EIA1 (SNOW 3G) where the
   device also supports the AES or ZUC variants but the network did not select
   them.

7. Authorised lab step (own equipment, test SIMs, RF shielding or a conducted
   setup, explicit permission; never radiate on a live operator band). Stand up a
   controlled cell with srsRAN_4G behind an Open5GS core, set the permitted
   EEA/EIA lists in the core configuration, and observe how the test UE negotiates
   when you offer only strong algorithms, only null algorithms, or a rogue
   (unauthenticated) cell that can only offer EIA0. Confirm from the UE side
   (MobileInsight) whether the device correctly rejects EIA0 for a non-emergency
   attach and whether it detects a bidding-down of its advertised capabilities
   (ts33401, hussain2018lteinspector).

## Field case

Illustrative; replace the placeholders with your own captured values. Do not
publish real subscriber identifiers.

A SIM7600 test modem on `/dev/ttyUSB0` was captured with QCSuper during a fresh
attach to an authorised test cell. In Wireshark the NAS Security Mode Command
showed selected NAS algorithms [FILL: EEAx] for ciphering and [FILL: EIAx] for
integrity; the RRC SecurityModeCommand showed `cipheringAlgorithm`
[FILL: eeaX] and `integrityProtAlgorithm` [FILL: eiaX]. The inventory recorded:
NAS integrity [FILL: ...], NAS ciphering [FILL: ...], RRC integrity [FILL: ...],
RRC/UP ciphering [FILL: ...]. Finding: [FILL: e.g. integrity negotiated as a
128-bit algorithm, no EIA0 observed outside emergency; or EIA0/EEA0 observed,
which would be the headline finding]. The user plane carried no integrity
algorithm (expected for LTE), noted as the standing aLTEr/IMP4GT exposure rather
than a per-cell misconfiguration.

## Remediation

Operator / network: do not select EEA0 or EIA0 for normal service; reserve EIA0
strictly for the unauthenticated emergency-call case the specification carves out
(ts33401). Prefer 128-EEA2/128-EIA2 (AES) or 128-EEA3/128-EIA3 (ZUC) and ensure
NAS and RRC integrity are always on. Keep the integrity-protected echo of UE
security capabilities in the Security Mode Command so basebands can detect
bidding-down (ts33401). Constrain 2G fallback where policy allows, since downgrade
to GSM drops to far weaker crypto (shaik2016).

Device / integrator: use a baseband that enforces the EIA0 restriction, rejecting
null integrity for any non-emergency attach, and that honours bidding-down
detection. Keep basebands patched against implementation issues (see
RFSAM-LTE-IG-01). Where available, enable and require user-plane integrity
protection; LTE provides none for the general user plane, which is why aLTEr,
IMP4GT and the broader class are mitigated by moving sensitive traffic to
transport-layer protections (TLS, DNSSEC/DoH, VPN) and, for new deployments, by 5G
features that add optional full-rate user-plane integrity
(rupprecht2019alter, rupprecht2020imp4gt).

Operator of the handset / defender: treat the cellular link as untrusted and
tunnel sensitive traffic end to end so ciphertext malleability and keystream
reuse do not expose plaintext (rupprecht2020revolte). Detect rogue cells that
would force these weak configurations with a control-plane monitor such as
Rayhunter or Crocodile Hunter (see RFSAM-LTE-AT-01), which flag unexpected
identity requests and downgrade behaviour from the modem's own feed.
