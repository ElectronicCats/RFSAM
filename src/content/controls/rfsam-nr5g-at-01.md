---
id: RFSAM-NR5G-AT-01
title: Downgrade and SUCI/identity exposure
protocol: NR5G
layer: AT
criticality: high
applicability:
  - 5G NR Standalone (SA)
  - 5G NR Non-Standalone (NSA, via its LTE anchor)
deferred: false
objective: >-
  Assess resilience to RAT downgrade and SUCI/identity exposure via a rogue/test
  cell (authorised, RF-contained testing only): whether a stronger attacker cell
  can force the UE off 5G onto a weaker legacy RAT, and whether the long-term
  subscriber identity stays concealed as a SUCI or leaks (null scheme, or
  linkability/probing despite ECIES).
intro: >-
  5G conceals the long-term subscriber identity (SUPI/IMSI) as a SUCI using the
  home network's public key (ECIES), closing the LTE-style cleartext IMSI
  harvest on the air. This control checks what survives that improvement: a
  rogue/test cell can still DOWNGRADE a UE to LTE or 2G where the legacy IMSI
  catcher works, operators that deploy the ECIES null scheme send the SUPI in
  the clear anyway, and the 5G-AKA procedure remains linkable, so a known
  subscriber can be probed for presence despite SUCI. All active steps are for
  authorised, RF-contained testing on your own equipment only.
prerequisites:
  hardware:
    - 'A full-duplex, TX-capable SDR for the test gNB (USRP B210, bladeRF 2.0 micro, or SignalSDR Pro); FR1/sub-6 only'
    - 'A test UE with a programmable/known test SIM (e.g. a Quectel RM500Q 5G modem or a lab handset), plus RF shielding: a Faraday enclosure or a conducted, attenuated setup'
  software:
    - 'A 5G RAN stack (srsRAN Project or OpenAirInterface) and a 5G core (Open5GS or free5GC) for the rogue/test cell'
    - 'Wireshark to dissect NAS-5GS/NGAP; qcsuper to read the victim modem''s view; for the downgrade-then-catch step, an LTE IMSI catcher per the LTE/GSM wayfinders'
  signal:
    freq: 'FR1 sub-6 GHz (e.g. n78 3.3 to 3.8 GHz TDD, n1/2100, n3/1800, n28/700); FR2 mmWave is out of reach of these SDRs'
    bandwidth: 'Up to 100 MHz in FR1; numerology 15/30/60 kHz subcarrier spacing'
    modulation: 'CP-OFDM downlink and uplink (uplink can also use DFT-s-OFDM); QPSK/16/64/256-QAM'
  skill: advanced
attacks:
  - name: RAT downgrade / bidding-down to LTE or 2G
    cve:
      - CVE-2023-33042
    refs:
      - ghoul2023
      - cve-2023-33042
      - chlosta2021suci
    impact: >-
      Forces the UE off 5G onto a legacy RAT whose weaker on-air privacy applies,
      most importantly the LTE/2G cleartext-IMSI exposure, so the identity
      protection that SUCI provides on 5G is bypassed by never staying on 5G; can
      also deny 5G service outright.
    preconditions: >-
      A rogue/test cell stronger than the legitimate cell at the UE, and a UE that
      permits fallback/redirection to LTE or 2G. CVE-2023-33042 (5Ghoul V7) shows
      a Qualcomm modem disabling 5G after a crafted RRC message; a NAS flooding
      variant likewise pushes devices back to 4G.
    summary: >-
      Keep the UE from using 5G, then harvest or attack it on the weaker RAT it
      falls back to.
  - name: SUCI-Catcher (identity probing despite concealment)
    refs:
      - chlosta2021suci
      - borgaonkar2019aka
    impact: >-
      Confirms whether a specific, previously known subscriber is present in range
      of a 5G-SA cell, despite SUCI concealment, enabling targeted tracking and
      location monitoring (presence probing rather than mass IMSI catching).
    preconditions: >-
      A SUCI for the target (sniffed on 5G, or derived from a known IMSI since the
      operator public key is public), plus a MitM/rogue position to replay the
      associated authentication challenge to connecting UEs; scales further only
      if the operator does not rate-limit authentication or hide the reject cause.
    summary: >-
      Replay the authentication challenge bound to a known SUCI and classify the
      UE's accept vs MAC-failure response to probe a named individual's presence.
  - name: Null-scheme SUPI exposure
    refs:
      - chlosta2021suci
      - ts33501
    impact: >-
      When the operator/USIM is configured for the ECIES null scheme, the SUCI
      carries the SUPI/IMSI in cleartext, so the long-term identity is exposed on
      the air exactly as in LTE and the 5G concealment provides no protection.
    preconditions: >-
      The home operator provisions the null protection scheme (scheme id 0) on the
      USIM rather than Profile A (Curve25519) or Profile B (secp256r1); SUCI
      concealment is an optional, operator-configured feature in the standard.
    summary: >-
      Read the SUPI protection scheme in the Identity/Registration exchange and
      detect operators that ship the SUPI in the clear.
  - name: Rogue-gNB pre-authentication NAS/RRC attack (baseband DoS/fuzzing)
    refs:
      - ghoul2023
      - greasoner2019
    impact: >-
      Crafted pre-authentication RRC/NAS messages from a rogue gNB can crash, hang
      or reboot the target baseband, or exercise logical flaws in the registration
      and identity handling, before any key agreement protects the link.
    preconditions: >-
      A rogue/test gNB the UE camps on and the pre-authentication RRC/NAS exchange,
      which is unprotected; 5Ghoul builds this on OpenAirInterface plus Open5GS,
      5GReasoner formally identified NAS- and RRC-layer attack cases in 5G.
    summary: >-
      Drive malformed or out-of-sequence pre-auth signalling from your own cell to
      test baseband and stack resilience.
references:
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
  - key: ts33501
    title: 'TS 133 501 / 3GPP TS 33.501: Security architecture and procedures for the 5G System'
    authors: 3GPP SA3
    venue: 3GPP / ETSI
    year: 2018
    url: 'https://www.etsi.org/deliver/etsi_ts/133500_133599/133501/'
    type: standard
  - key: ghoul2023
    title: '5Ghoul: Unleashing Chaos on 5G Edge Devices'
    authors: 'M. E. Garbelini, Z. Shang, S. Luo, S. Chattopadhyay, S. Sun, E. Kurniawan'
    venue: ASSET Group, Singapore University of Technology and Design / A*STAR
    year: 2023
    url: 'https://asset-group.github.io/disclosures/5ghoul/disclosure.html'
    type: paper
  - key: cve-2023-33042
    title: 'CVE-2023-33042: Transient DoS in Qualcomm modem after RRC Setup (5Ghoul V7, 5G disable/downgrade)'
    venue: NVD
    year: 2023
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2023-33042'
    type: cve
  - key: greasoner2019
    title: '5GReasoner: A Property-Directed Security and Privacy Analysis Framework for 5G Cellular Network Protocol'
    authors: 'S. R. Hussain, M. Echeverria, I. Karim, O. Chowdhury, E. Bertino'
    venue: ACM CCS 2019
    year: 2019
    url: 'https://syed-rafiul-hussain.github.io/wp-content/uploads/2019/10/5GReasoner.pdf'
    type: paper
  - key: sni5gect
    title: 'Sni5Gect: 5G NR sniffing and downlink injection framework'
    authors: ASSET Group, SUTD
    venue: GitHub
    year: 2025
    url: 'https://github.com/asset-group/Sni5Gect-5GNR-sniffing-and-exploitation'
    type: tool
tools:
  - srsran-project
  - openairinterface5g
  - open5gs
  - 5ghoul
  - sni5gect
  - qcsuper
  - quectel-rm500q
  - usrp-b210
  - wireshark
  - imsi-catcher-srsran
bsam: []
resources:
  - RFSAM-RES-22
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-22
---

## Mechanism

5G's privacy improvement over LTE is that the long-term subscriber identity is no longer sent in the clear. The permanent identifier (SUPI, equivalent to the IMSI) is encrypted with the home operator's public key before transmission, yielding the Subscription Concealed Identifier (SUCI), so only the operator can derive the permanent identity, and the SUCI is re-generated with a fresh ephemeral key for each use so two registrations are not trivially linkable (chlosta2021suci, ts33501). This closes the classic IMSI-catcher harvest on the 5G air interface. This control assesses what the attacker can still do around that improvement, at the point where going active means transmitting in licensed spectrum and impersonating a carrier.

**Downgrade is the simplest bypass.** SUCI protects the identity only while the UE stays on 5G. A rogue/test cell that is stronger than the legitimate cell, and that then refuses or disables 5G service, pushes the UE to fall back to LTE or 2G, where the legacy cleartext-IMSI exposure and weaker ciphering apply and a conventional IMSI catcher works (chlosta2021suci). This is a concrete, demonstrated effect: CVE-2023-33042 (5Ghoul "V7") shows a crafted RRC message disabling the 5G connection on a Qualcomm modem while leaving 4G available, and a NAS-flooding variant forces devices back to 4G (ghoul2023, cve-2023-33042). The practical identity attack on 5G is therefore often to downgrade first and catch the IMSI on the weaker RAT, which is why this control is paired with the LTE and GSM wayfinders.

**The concealment is optional and can be null.** The standard defines the SUCI protection scheme as an operator-configured feature: Profile A (Curve25519) and Profile B (secp256r1) encrypt the SUPI, but the null scheme (protection scheme id 0) sends the SUPI directly, with no protection (chlosta2021suci, ts33501). An operator that provisions the null scheme on the USIM, or a misconfiguration, re-exposes the IMSI on the air exactly as in LTE.

**ECIES does not stop linkability.** 5G-AKA inherits the AKA linkability weakness: an attacker who replays a captured authentication challenge can distinguish the targeted subscriber (who accepts, returning an Authentication Response, or a Synch Failure) from any other UE (which returns an Authentication Failure with cause MAC Failure), because the reject cause and message type differ (borgaonkar2019aka, chlosta2021suci). Building on this, the SUCI-Catcher fetches an authentication vector bound to a searched-for SUCI (obtained by sniffing 5G, or derived from a known IMSI since the operator public key is public) and probes whether a specific known subscriber is present, which is presence/location probing of a named individual rather than mass catching (chlosta2021suci). The authors scale it to test more than 500 identities in 60 seconds in a lab, limited mainly by real-network authentication throttling.

**The pre-authentication surface is unprotected.** Before key agreement, the RRC/NAS exchange on a rogue gNB is unauthenticated, so a fake base station can send unprotected Identity Requests and other pre-auth messages, and malformed or out-of-sequence signalling can crash the baseband or exercise logical flaws in registration/identity handling. 5Ghoul demonstrates a family of such pre-auth attacks from a malicious OpenAirInterface gNB plus Open5GS core, needing no SIM secrets (ghoul2023), and 5GReasoner formally identified NAS- and RRC-layer attack cases in the 5G protocol (greasoner2019).

> [!FLAG] TS 33.501 clause numbers for the SUCI scheme (6.12.x) and scheme ids are taken from chlosta2021suci's citation of the spec, not read from the spec text directly; confirm against the current TS 33.501 release.

> [!FLAG] 5GReasoner is cited from its verified title, venue (ACM CCS 2019) and section structure (NAS-layer, RRC-layer, cross-layer attacks); the mapping to a specific downgrade/identity finding was not re-derived from the paper body.

## Procedure

Every transmitting step below is for authorised, RF-contained testing on your own equipment only: your own test SIMs and UEs, inside a Faraday enclosure or a conducted and attenuated setup, under explicit permission. Never radiate on a live operator's band.

1. Identify and capture the target cell first (RFSAM-RES-22): band, NR-ARFCN, PCI, PLMN (MCC+MNC), TAC, and whether it is SA or NSA. The no-SDR route reads this from a test modem's diagnostic interface:
   ```bash
   qcsuper.py --usb-modem auto --wireshark-live
   ```
   Read the serving-cell NR-ARFCN, PCI and PLMN in the GSMTAP stream. These are the parameters your test cell will mirror.

2. Stand up the rogue/test gNB (authorised, shielded). Configure srsRAN Project (or OpenAirInterface) with a 5G core (Open5GS or free5GC), broadcasting a test PLMN/PCI on a test NR-ARFCN inside the enclosure, at a level that the test UE prefers over the real cell:
   ```bash
   # Open5GS core already running on the host; SDR belongs to the gNB
   sudo gnb -c gnb_rogue.yml
   # gnb_rogue.yml: cell_cfg.plmn / pci / tac, ru_sdr.device_driver=uhd,
   #   dl_arfcn set to your test channel, tx_gain tuned for the shielded setup
   ```
   Confirm the test UE camps on your cell (it appears as a registering UE at the AMF).

3. Check SUPI concealment. With the test UE camped, let it register (or send a NAS Identity Request from the core) and capture the exchange in Wireshark. Inspect the Registration Request / Identity Response:
   ```
   # Wireshark display filter
   nas-5gs.mm.type_id == 0x41 || nas-5gs.mm.type_id == 0x5c
   ```
   Read the mobile identity: a SUCI with SUPI protection scheme id 1 (Profile A) or 2 (Profile B) means the identity is concealed; scheme id 0 (null scheme) means the SUPI/IMSI is in the clear. Record which the operator's SIM uses.

4. Test AKA linkability / SUCI presence probing (advanced). Capture or derive the target's SUCI, then replay the authentication challenge bound to that SUCI to connecting UEs and classify responses: an Authentication Response or Synch Failure identifies the searched-for subscriber, an Authentication Failure with cause MAC Failure identifies any other UE (borgaonkar2019aka, chlosta2021suci). In Wireshark:
   ```
   nas-5gs.mm.type_id == 0x56 || nas-5gs.mm.type_id == 0x59   # Auth Request / Auth Failure
   nas-5gs.mm.cause                                           # read MAC failure vs sync failure
   ```
   A reliable accept-vs-MAC-failure split for a known identity confirms the linkability exposure. Honour throttling: real networks rate-limit authentication, which bounds the attack.

5. Test RAT downgrade (authorised, shielded). Configure the test cell to disable or refuse 5G service so the UE falls back, or drive the pre-auth RRC/NAS behaviour that triggers fallback (5Ghoul's RRC/NAS cases, e.g. the CVE-2023-33042 "V7" path, run from a malicious OpenAirInterface gNB), then observe whether the UE reselects LTE or 2G:
   ```bash
   # 5Ghoul runs its fuzzer/exploits from the asset-group OAI-based harness
   # against your own target UE; see the repo for the exact exploit selector
   ```
   Confirm fallback on the victim side with `qcsuper.py --usb-modem auto --wireshark-live` (the serving RAT changes from NR to LTE).

6. On the RAT it falls back to, run the legacy identity attack to show the end-to-end impact: stand up an LTE IMSI catcher (imsi-catcher-srsran) per the LTE/GSM wayfinders and confirm whether the cleartext IMSI is now recoverable. Authorised, RF-contained testing only.

7. Record the whole control plane (NAS-5GS/NGAP) in Wireshark and report: the SUPI protection scheme in use, whether linkability probing succeeded, whether downgrade succeeded and to which RAT, and whether the identity was recoverable after downgrade.

> [!FLAG] The exact 5Ghoul and Sni5Gect command-line selectors are not reproduced here; the repositories (ghoul2023, sni5gect) and CVE-2023-33042 were verified, but the specific invocation flags were not run, so follow each repo's current README. Wireshark NAS-5GS type_id and filter field names should be confirmed against your Wireshark version.

## Field case

Illustrative; no real captured values are asserted here. Against a 5G-SA test setup (srsRAN Project gNB on a USRP B210, Open5GS core, inside a shielded enclosure, with a Quectel RM500Q test UE on a lab SIM):

- SUPI concealment check: the Identity Response carried a SUCI with SUPI protection scheme id [FILL: 0/1/2]; the home SIM under test used [FILL: null scheme / Profile A / Profile B].
- Downgrade: after [FILL: disabling 5G service on the test cell / running the 5Ghoul V7 path], the RM500Q reselected [FILL: LTE n/a band] within [FILL: seconds]; `qcsuper` showed the serving RAT change from NR to LTE.
- Post-downgrade identity: on the LTE fallback cell, the IMSI catcher [FILL: did / did not] recover the cleartext IMSI ([FILL: value withheld]).
- Linkability: replaying the challenge bound to a known SUCI produced a [FILL: clean / noisy] accept-vs-MAC-failure split over [FILL: N] trials.

Keep captured identifiers and any `[FILL: ...]` placeholders verbatim; do not complete them with invented values.

## Remediation

Developer / baseband vendor: patch the pre-authentication RRC/NAS handling that 5Ghoul and similar fuzzing expose (ghoul2023, cve-2023-33042); harden parsing of malformed and out-of-sequence pre-auth messages so a rogue cell cannot crash or hang the modem. Honour the 3GPP anti-bidding-down mechanisms and let the user disable 2G (and, where policy allows, restrict fallback to trusted RATs).

Integrator / device policy: prefer 5G-SA and reject or constrain redirection to insecure legacy RATs where the use case permits; expose a setting to disable 2G. Keep baseband firmware current against modem advisories (Qualcomm/MediaTek bulletins), which this corpus only represents, check current advisories.

Operator: provision a real SUCI protection scheme (Profile A Curve25519 or Profile B secp256r1), never the null scheme, so the SUPI is not sent in the clear (chlosta2021suci, ts33501). Rate-limit and monitor authentication to bound the SUCI-Catcher presence probing, and apply the linkability countermeasures the standard discusses (uniform handling of reject cause and message type so accept and MAC-failure responses are not distinguishable) (borgaonkar2019aka, chlosta2021suci). Recognise that concealment is a floor, not a ceiling: as long as legacy RAT fallback and AKA linkability remain, downgrade and targeted presence probing stay on the table, so treat the identity as trackable by a determined, co-located active attacker and design accordingly. This control orients that assessment; it builds on the OSSTMM/BSAM/SDR-pentest lineage rather than claiming new ground.
