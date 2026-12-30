---
id: RFSAM-NR5G-CR-01
title: Cipher and integrity assessment (NEA/NIA, user-plane integrity, SUCI scheme)
protocol: NR5G
layer: CR
criticality: high
applicability:
  - 5G NR Standalone (SA)
  - 5G NR Non-Standalone (NSA, via its LTE anchor)
deferred: false
objective: >-
  Assess the ciphering and integrity algorithms negotiated on the 5G air
  interface (NEA0 to NEA3, NIA0 to NIA3), whether user-plane integrity
  protection is enabled per DRB, and which SUCI protection scheme conceals the
  long-term identity (null scheme vs Profile A/B), to find null-cipher,
  null-integrity and null-scheme SUPI exposures.
intro: >-
  5G keys its air crypto from the USIM secret through 5G-AKA, so a passive
  recording yields no session key and there is no weak-pairing shortcut, exactly
  as in LTE. What this control checks instead is the cryptographic configuration
  the network and device actually negotiate: which NEA/NIA algorithms are
  selected, whether any are null, whether the user plane now carries integrity
  protection (a feature 5G adds and LTE lacked), and whether the SUCI that should
  conceal the SUPI is built with real public-key concealment or with the null
  scheme that ships the identity in the clear. The active rogue-cell and
  identity-probing attacks that exploit these gaps live under
  /RFSAM/controls/rfsam-nr5g-at-01; this control is the configuration audit.
prerequisites:
  hardware:
    - 'A test UE with a programmable/known test SIM (a Quectel RM500Q 5G modem or a lab handset exposing a Qualcomm DIAG port) for UE-side NAS/RRC capture; optionally a TX-capable SDR (USRP B210) for the authorised, RF-contained test-network step'
  software:
    - 'QCSuper or MobileInsight for UE-side 5G NR RRC/NAS capture, Wireshark for NAS-5GS/RRC dissection, and (authorised lab only) srsRAN Project plus a 5G core (Open5GS or free5GC) to stand up a controlled SA cell'
  signal:
    freq: 'FR1 sub-6 GHz (e.g. n78 3.3 to 3.8 GHz TDD, n1/2100, n3/1800, n28/700); FR2 mmWave is out of reach of common SDRs'
    bandwidth: 'Up to 100 MHz per carrier in FR1; numerology 15/30/60 kHz subcarrier spacing (identified by NR-ARFCN)'
    modulation: 'CP-OFDM downlink and uplink (uplink can also use DFT-s-OFDM); QPSK to 256-QAM'
  skill: advanced
attacks:
  - name: Null ciphering or null integrity selection (NEA0 / NIA0)
    refs:
      - ts33501
      - basin2018
    impact: >-
      NEA0 leaves NAS, RRC or user-plane content in the clear; NIA0 removes
      integrity protection from signalling, so control messages can be injected
      or modified, the primitive a rogue gNB needs for identity requests,
      redirection and denial of service.
    preconditions: >-
      The network selects a null algorithm, or a device tolerates NIA0 outside
      the specification's unauthenticated exceptions (emergency calls and
      unauthenticated emergency registration), or a rogue cell exploits the
      pre-authentication messages that are never integrity protected.
    summary: >-
      3GPP TS 33.501 defines NEA0 (null ciphering) and NIA0 (null integrity) and
      restricts NIA0 to the unauthenticated emergency case; any other use, or a
      baseband that silently tolerates it, removes the protection on that bearer.
  - name: Missing user-plane integrity protection
    refs:
      - ts33501
    impact: >-
      If a data radio bearer is ciphered but not integrity protected, its
      ciphertext stays malleable in the LTE sense, so an active relay can modify
      user traffic without the key; the structural weakness that enabled the
      LTE aLTEr and IMP4GT class carries over wherever 5G user-plane integrity is
      left off.
    preconditions: >-
      The gNB applies a user-plane security policy that does not require
      integrity protection on the DRB (the policy is "required", "preferred" or
      "not needed" per PDU session), or a device or deployment that cannot do
      full-rate UP integrity leaves it disabled.
    summary: >-
      5G adds optional user-plane integrity protection (NIA over DRBs), which LTE
      had only for the control plane; TS 33.501 makes it a per-session policy, so
      a bearer with UP integrity set to "not needed" keeps the old exposure.
  - name: Null-scheme SUCI (SUPI concealment not applied)
    refs:
      - ts33501
      - chlosta2021suci
    impact: >-
      When the USIM and home network are configured for the null protection
      scheme, the SUCI carries the SUPI (IMSI) in cleartext, so the long-term
      identity is exposed on the air exactly as in LTE and the headline 5G
      privacy improvement provides no protection.
    preconditions: >-
      The home operator provisions protection scheme identifier 0 (null) on the
      USIM instead of Profile A (ECIES, Curve25519) or Profile B (ECIES,
      secp256r1); SUCI concealment is an optional, operator-configured feature.
    summary: >-
      Read the SUPI protection scheme in the Registration Request / Identity
      Response and detect deployments that fall back to a cleartext SUPI; the
      active probing of a concealed SUCI is covered in
      /RFSAM/controls/rfsam-nr5g-at-01.
  - name: Algorithm bidding-down and 5G-AKA linkability
    refs:
      - ts33501
      - basin2018
      - borgaonkar2019aka
    impact: >-
      Push the connection onto a weaker or null algorithm, or fall back to LTE/2G
      where crypto is weaker; separately, the authentication exchange remains
      linkable, so a known subscriber can be probed for presence despite SUCI.
    preconditions: >-
      A rogue cell or manipulated pre-authentication messages; bidding-down
      detection depends on the UE enforcing the integrity-protected echo of its
      security capabilities in the Security Mode Command, and the AKA linkability
      is a protocol-level property independent of the selected algorithms.
    summary: >-
      Formal analysis of 5G authentication found the standard's guarantees rest on
      unstated assumptions and do not cover all privacy goals (basin2018), and the
      AKA challenge stays linkable across 3G/4G/5G (borgaonkar2019aka); TS 33.501
      counters capability downgrade by echoing UE security capabilities under
      integrity protection.
references:
  - key: ts33501
    title: '3GPP TS 33.501: Security architecture and procedures for the 5G System (V19.7.0, Release 19)'
    authors: 3GPP SA WG3
    venue: 3GPP / ETSI
    year: 2026
    url: 'https://www.etsi.org/deliver/etsi_ts/133500_133599/133501/19.07.00_60/ts_133501v190700p.pdf'
    type: spec
  - key: basin2018
    title: A Formal Analysis of 5G Authentication
    authors: 'D. Basin, J. Dreier, L. Hirschi, S. Radomirovic, R. Sasse, V. Stettler'
    venue: ACM CCS 2018
    year: 2018
    url: 'https://arxiv.org/abs/1806.10360'
    type: paper
  - key: chlosta2021suci
    title: '5G SUCI-Catchers: Still catching them all?'
    authors: 'M. Chlosta, D. Rupprecht, C. Poepper, T. Holz'
    venue: ACM WiSec 2021
    year: 2021
    url: 'https://poepper.net/papers/WiSec21-5GSUCICatchers.pdf'
    type: paper
  - key: borgaonkar2019aka
    title: 'New Privacy Threat on 3G, 4G, and Upcoming 5G AKA Protocols'
    authors: 'R. Borgaonkar, L. Hirschi, S. Park, A. Shaik'
    venue: PoPETs 2019 (PETS)
    year: 2019
    url: 'https://petsymposium.org/popets/2019/popets-2019-0039.pdf'
    type: paper
tools:
  - qcsuper
  - mobileinsight-core
  - quectel-rm500q
  - wireshark
  - srsran-project
  - open5gs
  - free5gc
bsam: []
resources:
  - RFSAM-RES-22
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

5G protects the air interface with 5G-AKA: the serving network and the USIM run a
mutual-authentication exchange keyed from the operator secret on the card, and
from the resulting anchor key the network derives separate ciphering and
integrity keys for NAS signalling, RRC signalling and the user plane (ts33501).
Because the key never leaves the USIM or the operator core, a passive recording
yields no session key offline and there is no weak-pairing shortcut, exactly as in
LTE. The question this control answers is therefore not "can you crack the
capture" but "which algorithms were negotiated, is any of them null, and is the
identity concealment actually applied".

Two independent algorithm families are negotiated in the Security Mode Command
procedure. Ciphering uses a 5G Encryption Algorithm (NEA) and integrity uses a 5G
Integrity Algorithm (NIA). TS 33.501 registers the identifiers: NEA0 is the null
ciphering algorithm, 128-NEA1 is SNOW 3G based, 128-NEA2 is AES based and
128-NEA3 is ZUC based; the integrity side mirrors this with NIA0 (null) and
128-NIA1/2/3 (ts33501). The weak configurations are the null ones: NEA0 leaves
content in the clear, and NIA0 removes integrity protection. TS 33.501 restricts
NIA0 to unauthenticated emergency use; any other selection, or a baseband that
tolerates it, means signalling is accepted without an integrity check, which is
the primitive a rogue gNB needs (see /RFSAM/controls/rfsam-nr5g-at-01).

5G changes two things relative to LTE that this control checks directly. First,
the user plane can now be integrity protected: TS 33.501 defines a per-session
user-plane security policy (integrity and confidentiality each set to "required",
"preferred" or "not needed") that the gNB signals to the UE, so a data radio
bearer can carry a NIA where LTE had none. Where that policy leaves integrity
"not needed", the ciphertext stays malleable in the sense the LTE Layer Two work
exposed, so the audit must read the UP policy, not assume it. Second, the
long-term identity is no longer sent as a cleartext IMSI: the UE conceals the
SUPI as a SUCI using the home network public key. TS 33.501 Annex C defines the
protection schemes, null scheme (identifier 0, no concealment), Profile A (ECIES
over Curve25519) and Profile B (ECIES over secp256r1). Concealment is optional and
operator configured, so a deployment that provisions the null scheme ships the
SUPI in the clear and gains none of the 5G privacy benefit (chlosta2021suci).

Formal work frames the residual risk. A Tamarin analysis of 5G-AKA found that the
standard's security guarantees depend on assumptions the specification does not
state, and that several privacy goals are not met (basin2018), while the AKA
challenge remains linkable across generations, letting a known subscriber be
probed for presence despite SUCI (borgaonkar2019aka). RFSAM frames these as a
representative, not exhaustive, corpus: check current advisories and your target's
baseband for newer issues.

> [!FLAG] No single CVE tracks the spec-level null-cipher/null-integrity (NEA0,
> NIA0), the missing user-plane integrity policy, or the null-scheme SUCI
> exposures; they are architectural and configuration driven, addressed through
> core/gNB policy and USIM provisioning. Implementation CVEs for specific
> basebands that mishandle these belong under /RFSAM/controls/rfsam-nr5g-ig-01
> and were not enumerated here.

## Procedure

Reading the negotiated algorithms, the user-plane policy and the SUCI scheme is a
control-plane observation. The Security Mode Command that selects NEA/NIA is
integrity protected but not ciphered, so the selected algorithms are readable; the
Registration Request that carries the SUCI is sent before any key is in place. The
most reliable vantage is your own test UE's diagnostic feed or your own authorised
test network, not an external decode of a live stranger's link.

1. Choose a vantage. Preferred for a config audit: a test UE with a known test SIM
   (a Quectel RM500Q 5G modem or a lab handset exposing a Qualcomm DIAG port) so
   you read that device's own NAS/RRC control plane. Alternative, fully contained:
   stand up an authorised SA test cell (step 6) where you both configure and
   observe every field (RFSAM-RES-22).

2. Capture the control plane from the test UE with QCSuper, wrapping the DIAG
   frames as GSMTAP into a live Wireshark session or a pcap:
   ```bash
   ./QCSuper.py --usb-modem /dev/ttyUSB0 --pcap-dump nr5g-cr.pcapng
   # or stream straight into Wireshark:
   ./QCSuper.py --usb-modem /dev/ttyUSB0 --wireshark-live
   ```
   Trigger a registration (toggle airplane mode or re-register) so the capture
   contains the Registration Request, the authentication exchange and the Security
   Mode Command.

   > [!FLAG] QCSuper and MobileInsight 5G NR DIAG coverage varies by modem and
   > firmware; confirm your specific modem surfaces NAS-5GS and NR RRC before
   > relying on the UE-side path, and fall back to the test-network step (6) if it
   > does not.

3. In Wireshark, locate the NAS-5GS Security Mode Command and read the selected
   NAS algorithms. The message carries the selected NAS security algorithms
   element with a ciphering (NEA) and integrity (NIA) field:
   ```
   nas-5gs.mm.msg_type == 0x5d
   ```
   Expected: integrity 128-NIA1/2/3 and ciphering 128-NEA1/2/3 (or NEA0 if the
   operator leaves NAS ciphering off). Integrity shown as NIA0 outside the
   unauthenticated emergency case is a finding.

4. Locate the AS (RRC) SecurityModeCommand and read the RRC-layer selection, which
   sets ciphering and integrity for RRC signalling:
   ```
   nr-rrc.securityModeCommand_element
   ```
   Record `cipheringAlgorithm` and `integrityProtAlgorithm`. Then find the
   user-plane security policy signalled for each PDU session / DRB (in the NGAP
   PDU Session Resource Setup from the core, or the RRC reconfiguration) and
   record whether UP integrity protection is "required", "preferred" or "not
   needed". A DRB with UP integrity "not needed" is the standing malleability
   exposure, noted explicitly.

5. Read the SUCI in the Registration Request 5GS mobile identity and record the
   SUPI protection scheme identifier: scheme 0 is the null scheme (SUPI in the
   clear, a finding), scheme 1 is Profile A and scheme 2 is Profile B. Do not
   record or publish a real SUPI/IMSI; note only the scheme in use.
   ```
   nas-5gs.mm.type_id == 1
   ```
   Cross-check with MobileInsight if you want a second decoder on the same device.

6. Authorised lab step (own equipment, known test SIMs, RF shielding or a
   conducted, attenuated setup, explicit permission; never radiate on a live
   operator band). Stand up a controlled SA cell with srsRAN Project behind a 5G
   core (Open5GS or free5GC), set the permitted NEA/NIA lists and the user-plane
   security policy in the core/gNB configuration, and observe how the test UE
   negotiates when you offer only strong algorithms, only null algorithms, UP
   integrity "required" versus "not needed", and each SUCI protection scheme on
   the test USIM. Confirm whether the device rejects NIA0 for a non-emergency
   registration and whether it detects a bidding-down of its advertised
   capabilities via the integrity-protected echo in the Security Mode Command
   (ts33501, basin2018).

7. Build the inventory: for NAS, for RRC, and for each DRB, record the exact NEA
   and NIA in use and the UP integrity policy, plus the SUCI protection scheme.
   Flag NIA0 outside emergency, NEA0 on bearers carrying sensitive traffic, UP
   integrity "not needed", the null SUCI scheme, and any 128-NEA1/NIA1 (SNOW 3G)
   selected where the device also supports the AES or ZUC variants.

## Field case

Illustrative; replace the placeholders with your own captured values. Do not
record or publish real subscriber identifiers.

A Quectel RM500Q test modem on `/dev/ttyUSB0` was captured with QCSuper during a
fresh registration to an authorised SA test cell. In Wireshark the NAS-5GS
Security Mode Command showed selected NAS algorithms [FILL: NEAx] for ciphering
and [FILL: NIAx] for integrity; the RRC SecurityModeCommand showed
`cipheringAlgorithm` [FILL: neaX] and `integrityProtAlgorithm` [FILL: niaX]. The
NGAP PDU Session Resource Setup carried a user-plane security policy of
[FILL: required/preferred/not needed] for integrity. The Registration Request
5GS mobile identity used SUPI protection scheme [FILL: 0 null / 1 Profile A /
2 Profile B]. The inventory recorded: NAS integrity [FILL: ...], NAS ciphering
[FILL: ...], RRC integrity [FILL: ...], RRC ciphering [FILL: ...], UP integrity
[FILL: ...], SUCI scheme [FILL: ...]. Finding: [FILL: e.g. integrity negotiated as
a 128-bit algorithm, no NIA0, SUCI concealed with Profile A; or NIA0 / null-scheme
SUCI / UP integrity not needed observed, which would be the headline finding].

## Remediation

Operator / network: do not select NEA0 or NIA0 for normal service; reserve NIA0
strictly for the unauthenticated emergency case the specification carves out
(ts33501). Prefer 128-NEA2/128-NIA2 (AES) or 128-NEA3/128-NIA3 (ZUC) and keep NAS
and RRC integrity always on. Set the user-plane security policy to require
integrity protection on sensitive PDU sessions where the radio can support it,
rather than leaving it "not needed". Provision a real SUCI protection scheme
(Profile A or B) on issued USIMs so the SUPI is concealed; never ship the null
scheme (chlosta2021suci). Keep the integrity-protected echo of UE security
capabilities in the Security Mode Command so basebands can detect bidding-down,
and constrain LTE/2G fallback where policy allows, since downgrade drops to weaker
crypto (ts33501).

Device / integrator: use a baseband that enforces the NIA0 restriction, rejecting
null integrity for any non-emergency registration, that honours bidding-down
detection, and that supports full-rate user-plane integrity so the network can
require it. Keep basebands patched against implementation issues (see
/RFSAM/controls/rfsam-nr5g-ig-01). Provision USIMs with Profile A or B
concealment, not the null scheme.

Operator of the handset / defender: treat the cellular link as untrusted and
tunnel sensitive traffic end to end (TLS, DNS over HTTPS, VPN) so any residual
ciphertext malleability or downgrade does not expose plaintext. Detect rogue cells
and downgrade behaviour that would force these weak configurations with a
control-plane monitor from the modem's own feed (see
/RFSAM/controls/rfsam-nr5g-at-01), and be aware that 5G-AKA remains linkable, so
SUCI conceals the identity string but not necessarily the fact of a known
subscriber's presence (basin2018, borgaonkar2019aka).
