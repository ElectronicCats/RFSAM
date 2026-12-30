---
id: RFSAM-GNSS-CR-01
title: Verify GNSS signal authentication support and enforcement
protocol: GNSS
layer: CR
criticality: medium
applicability:
  - Galileo E1 OS (OSNMA)
  - GPS L1C (Chimera)
  - Multi-constellation GNSS receivers
deferred: false
objective: >-
  Determine whether the receiver under test supports GNSS signal authentication
  (Galileo OSNMA, GPS Chimera) and, more importantly, whether it enforces it:
  that it cryptographically verifies the navigation message and restricts its
  position/velocity/time solution to authenticated signals, rather than merely
  logging an authentication result while still trusting an unauthenticated or
  forged signal.
intro: >-
  Civilian GNSS is unauthenticated by design, which is exactly why spoofing works
  (RFSAM-GNSS-AT-01). Signal authentication closes part of that gap: Galileo
  OSNMA cryptographically signs the Open Service navigation message, and GPS
  Chimera binds a signature into both the L1C message and its spreading code. The
  security question is not whether the constellation broadcasts authentication,
  but whether the specific receiver validates it and enforces it on the fix. This
  control checks support, validation and enforcement, and records the residual
  limit that cryptography does not remove: relay attacks.
prerequisites:
  hardware:
    - 'A GNSS receiver under test that can be configured to validate authentication: an OSNMA-capable receiver, or an SDR plus the GNSS-SDR software receiver (RTL-SDR V4 for Galileo E1 single-band, or HackRF One / bladeRF 2.0 micro / USRP B210 for wider band)'
    - 'An active GNSS antenna with a bias-tee to power it (on the RTL-SDR V4, enable the on-board bias-tee)'
    - 'Optionally a reference GNSS module (u-blox NEO class) to read what the receiver reports'
    - 'For the contained negative test only: a TX-capable SDR (HackRF One / bladeRF 2.0 micro / USRP B210) and RF containment (a shielded enclosure or a cabled, conducted path with attenuators)'
  software:
    - 'gnss-sdr (software GNSS receiver with OSNMA verification: osnma_enable, osnma_mode strict/replay)'
    - 'gpsd (gpsmon/cgps) or u-center to read the receiver output and any authentication status it exposes'
    - 'gps-sdr-sim or SignalSim to synthesise an unauthenticated test signal for the contained negative test'
  signal:
    freq: 'Galileo E1 1575.42 MHz (OSNMA on E1-B I/NAV); GPS L1C 1575.42 MHz (Chimera). Neighbours: GPS L1 C/A 1575.42 MHz, GLONASS L1 ~1602 MHz, BeiDou B1 1561.098 MHz'
    bandwidth: '~2 MHz for the E1/L1 main lobe; survey ~2.5 to 20 MHz around L1'
    modulation: 'Galileo E1-B/C CBOC on the carrier, OSNMA data carried in the E1-B I/NAV message; GPS L1C BPSK/TMBOC with Chimera markers in message and pilot channels'
  skill: advanced
attacks:
  - name: Forged navigation message (unauthenticated or unenforced signal)
    refs:
      - osnma-sis-icd
      - gnsssdr-osnma
    impact: >-
      A receiver that does not validate OSNMA/Chimera, or that validates but does
      not enforce it on the fix, accepts a synthesised navigation message and
      derives an attacker-chosen position and time with no cryptographic barrier.
    preconditions: >-
      The receiver tracks unauthenticated civilian signals, or supports
      authentication but runs in a warn-only (non-strict) mode, so a forged
      satellite still contributes to the solution.
    summary: >-
      The threat that signal authentication exists to counter: without
      enforcement there is no cryptographic check on the message origin, so a
      counterfeit signal is indistinguishable from a genuine one.
  - name: Relay/replay of authenticated signals
    refs:
      - relay-attack
    impact: >-
      Even a receiver that fully validates and enforces OSNMA/Chimera can be
      driven to a position thousands of kilometres from truth by relaying
      genuine, validly signed signals, without breaking any cryptographic
      operation.
    preconditions: >-
      An attacker who receives the authentic signals near the victim and
      retransmits them into the target. Delayed-key-disclosure schemes resist
      record-now-replay-later forgery, but not real-time relay.
    summary: >-
      Cryptographic authentication proves the message originated from the system,
      not that it travelled the genuine path, so relay (meaconing-style)
      spoofing defeats it; authentication is necessary but not sufficient.
references:
  - key: osnma-sis-icd
    title: Galileo Open Service Navigation Message Authentication (OSNMA) Signal-in-Space Interface Control Document (SIS ICD), Issue 1.1
    authors: European Union Agency for the Space Programme (EUSPA) / European GNSS Service Centre
    venue: European GNSS Service Centre
    year: 2023
    url: 'https://www.gsc-europa.eu/sites/default/files/sites/all/files/Galileo_OSNMA_SIS_ICD_v1.1.pdf'
    type: standard
  - key: osnma-rx-guidelines
    title: Galileo Open Service Navigation Message Authentication (OSNMA) Receiver Guidelines, Issue 1.3
    authors: European Union Agency for the Space Programme (EUSPA) / European GNSS Service Centre
    venue: European GNSS Service Centre
    year: 2024
    url: 'https://www.gsc-europa.eu/sites/default/files/sites/all/files/Galileo_OSNMA_Receiver_Guidelines_v1.3.pdf'
    type: standard
  - key: euspa-osnma-operational
    title: 'From Testing to Operations: Galileo OSNMA Service Now Available to Users'
    authors: EUSPA
    venue: EUSPA newsroom
    year: 2025
    url: 'https://www.euspa.europa.eu/newsroom-events/news/testing-operations-galileo-osnma-service-now-available-users'
    type: blog
  - key: gnsssdr-osnma
    title: Introducing GNSS Navigation Message Authentication (OSNMA in GNSS-SDR)
    authors: Carles Fernandez-Prades et al. (GNSS-SDR / CTTC)
    venue: gnss-sdr.org
    year: 2024
    url: 'https://gnss-sdr.org/osnma/'
    type: blog
  - key: chimera-navi
    title: Stochastic Reachability-Based GPS Spoofing Detection with Chimera Signal Enhancement
    authors: 'J. Mina, A. K. Kanhere, S. Kousik, G. X. Gao'
    venue: 'NAVIGATION: Journal of the Institute of Navigation, vol. 70, no. 4'
    year: 2023
    url: 'https://navi.ion.org/content/70/4/navi.616'
    type: paper
  - key: relay-attack
    title: 'Cryptography Is Not Enough: Relay Attacks on Authenticated GNSS Signals'
    authors: 'M. Motallebighomi, H. Sathaye, M. Singh, A. Ranganathan'
    venue: 'arXiv:2204.11641'
    year: 2022
    url: 'https://arxiv.org/abs/2204.11641'
    type: paper
tools:
  - gnss-sdr
  - gpsd
  - u-center
  - ublox-neo-gps
  - gps-sdr-sim
  - signalsim
bsam: []
resources:
  - RFSAM-RES-01
  - RFSAM-RES-20
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-22
---

## Mechanism

Civilian GNSS signals (GPS L1 C/A, GLONASS, BeiDou B1, Galileo E1 OS) are unencrypted and unauthenticated: the spreading codes and message format are published, so any receiver can decode them and, equally, anyone can generate them. There is no key to recover and no handshake to crack; the entire resilience question at this layer is trust, can the receiver tell a genuine signal from a counterfeit one. Signal authentication is the cryptographic answer, and this control verifies whether a given receiver actually uses it.

**Galileo OSNMA** (Open Service Navigation Message Authentication) adds authentication of the Open Service navigation message on E1-B. It uses a TESLA-style delayed key disclosure scheme: the satellites broadcast truncated message authentication tags (carried in the MACK field of the E1-B I/NAV pages) and reveal the TESLA key that verifies them in a later subframe, so a forger cannot produce a valid tag before the key is public [osnma-sis-icd][gnsssdr-osnma]. The key chain is anchored by a root key authenticated with ECDSA (P-256 in the test configuration), and the broadcast public key is itself authenticated against a Merkle tree root using SHA-256; a receiver retrieves the public key and Merkle tree from the European GNSS Service Centre or from the DSM-PKR broadcast [gnsssdr-osnma]. A receiver must be synchronised to Galileo System Time (within a bounded tolerance) before it can process OSNMA data [osnma-rx-guidelines]. OSNMA moved from its Public Observation test phase (opened November 2021) to an operational Initial Service on 24 July 2025, when the NMA status flag changed from Test to Operational; it is already a mandatory technology for version 2 Smart Tachographs [euspa-osnma-operational].

**GPS Chimera** (Chips-Message Robust Authentication) is a signal enhancement proposed by the U.S. Air Force Research Laboratory for the GPS L1C signal. It inserts a digital signature into both the navigation message and the pilot channel, so a civilian user can authenticate the message and the signal together rather than the message alone [chimera-navi]. Authentication keys are disclosed on two channels: a slow channel delivers the key once every 3 minutes inside the navigation message (for L1C-only users), and a fast channel delivers it roughly once every 1.5 s over a secure internet connection or once every 6 s via an augmentation system [chimera-navi]. Like OSNMA, it relies on key disclosure delayed until after the protected interval. Chimera authenticates both the data and the spreading code, which is a stronger binding than navigation-message-only authentication; it has been exercised through test transmissions rather than declared as a continuous operational service.

> [!FLAG] Chimera operational status and the spreading-code binding: the openable NAVIGATION reference (chimera-navi) establishes the AFRL origin, the L1C target, the message-plus-pilot signature and the slow/fast key channels. The canonical primary (Anderson et al., "Chips-Message Robust Authentication (Chimera) for GPS Civilian Signals", ION GNSS+ 2017, DOI 10.33012/2017.15206) was not citable here because ion.org returned HTTP 403, so the exact spreading-code-marker (CHIPS) mechanics and the current deployment status are summarised from the secondary source and should be confirmed against the primary and the GPS IS-AGT-100 interface document before promotion.

How a receiver advertises and enforces authentication is where the real finding lives. In the GNSS-SDR software receiver, OSNMA is enabled by default with warnings when Galileo E1 OS channels are configured: a failed authentication produces a warning but the receiver keeps using the signal. Setting `osnma_mode=strict` restricts the PVT solution to authenticated signals; a separate `osnma_mode=replay` skips only the computer-clock check for captured files while keeping the other verification steps [gnsssdr-osnma]. A hardware receiver advertises support through its datasheet, its output messages, and the GSC list of receivers implementing OSNMA [euspa-osnma-operational]. The distinction that this control tests is between a receiver that merely reports an authentication result and one that enforces it by excluding unauthenticated or failed signals from the fix.

The honest limit: authentication is necessary but not sufficient. Delayed-key-disclosure schemes (both OSNMA and the GPS effort) have proven secure against record-now-replay-later forgery, but they do not stop a real-time relay attack. An attacker who receives genuine, validly signed signals near the victim and retransmits them can drive even a fully OSNMA-enforcing receiver to a position thousands of kilometres from truth without breaking any cryptographic operation; this was demonstrated against a commercial u-blox M9N receiver and against GNSS-SDR [relay-attack]. Signal authentication therefore belongs alongside, not instead of, the consistency and cross-checks assessed at the Attack layer (RFSAM-GNSS-AT-01).

## Procedure

Steps 1 to 3 are passive receive-only. Step 4 (the contained negative test) transmits and is authorised, RF-contained testing only: your own equipment, a receiver you own or have written permission to test, inside a shielded enclosure or over a cabled (conducted) path with attenuators. Never transmit GNSS over the air; it is illegal in most jurisdictions.

1. Establish what the receiver supports. From the datasheet, the chipset generation, and the GSC list of receivers implementing OSNMA, determine whether the target claims OSNMA (Galileo E1) and/or Chimera (GPS L1C) support [euspa-osnma-operational]. Read the live output and note any authentication status it exposes:
   ```bash
   gpsmon /dev/ttyACM0
   ```
   Expected: a 3D fix with Galileo (E1) satellites in view. Record whether the receiver surfaces any OSNMA/authentication field at all; many commodity modules do not.

2. Validate OSNMA with the software receiver. Obtain the OSNMA public key (`.crt`) and the Merkle tree file from the European GNSS Service Centre (registration required), then run GNSS-SDR against live Galileo E1 or a captured E1 I/Q recording (RFSAM-RES-01) with OSNMA enabled:
   ```bash
   gnss-sdr --config_file=galileo_e1_osnma.conf \
            --osnma_enable=true \
            --osnma_public_key=OSNMA_PublicKey.crt \
            --osnma_merkletree=OSNMA_MerkleTree.xml
   ```
   Expected: per-satellite OSNMA tag verification in the log, with a clear authenticated or not-authenticated result per Galileo PRN once the receiver is synchronised to Galileo System Time [gnsssdr-osnma][osnma-rx-guidelines].

3. Test enforcement, not just validation. Re-run with strict mode so the fix is restricted to authenticated signals:
   ```bash
   gnss-sdr --config_file=galileo_e1_osnma.conf --osnma_mode=strict
   ```
   Expected: a PVT solution is produced only from authenticated satellites; signals that fail or lack authentication are excluded from the fix. Confirm the contrast with the default (warn-only) mode, where a failed authentication raises a warning but the signal still contributes. The finding is whether the receiver under test can and does enforce, versus merely log [gnsssdr-osnma].

4. Negative test in a contained setup (authorised, RF-contained only). Synthesise an unauthenticated counterfeit signal and confirm the authentication-enforcing configuration rejects it while a non-enforcing one accepts it. For GPS L1 C/A (which carries no authentication) use gps-sdr-sim; for a multi-constellation unauthenticated set use SignalSim. Generate the baseband, then replay it only into the shielded or cabled path:
   ```bash
   gps-sdr-sim -e brdc0010.22n -l 30.286502,120.032669,100 -b 8
   # transmit ONLY into a shielded enclosure or a cabled, attenuated path
   hackrf_transfer -t gpssim.bin -f 1575420000 -s 2600000 -a 1 -x 0
   ```
   Expected: an enforcing receiver either refuses to use the counterfeit (no authenticated fix) or flags it; a non-enforcing receiver walks its position toward the synthesised coordinates with no authentication barrier. Because C/A and legacy signals carry no authentication at all, this step also documents that authentication protects only the signals that carry it, not every band the receiver tracks.

5. Read the receiver-eye authentication status. On a hardware receiver that exposes it, confirm through u-center or the UBX/NMEA output that an authentication field is present and reflects the enforced state, not just a static capability bit.
   ```bash
   cgps -s
   ```
   Expected: the receiver reports which signals are authenticated and (for an enforcing receiver) that the fix is built only from them. Record the exact field and value so the result is reproducible.

6. Document the residual relay exposure. Note explicitly that passing steps 2 to 5 means the receiver resists forged (synthesised) signals, but does not, by itself, resist a real-time relay of genuine authenticated signals [relay-attack]. This is a limit of the authentication layer, not a receiver defect, and it is why authentication is recorded as one layer of defence rather than a complete one.

## Field case

A representative, reproducible bench example; substitute the values you capture. No first-party OSNMA measurements were taken for this control, and every `[FILL: ...]` marker is an unmeasured placeholder for the operator to complete from an actual run, not an asserted finding.

OSNMA validation run: GNSS-SDR is run over a captured Galileo E1 I/Q recording (RFSAM-RES-01) with the GSC public key and Merkle tree loaded. The log reports OSNMA tag verification on [FILL: number of Galileo PRNs] satellites, with [FILL: how many authenticated / how many failed] once synchronised to Galileo System Time. In default (warn-only) mode a failed PRN raises a warning but still contributes; re-running with `osnma_mode=strict` restricts the fix and [FILL: which satellites are excluded / whether a fix is still obtained].

Contained negative test (authorised, RF-contained): an unauthenticated GPS L1 C/A signal for a decoy position is generated with

```bash
gps-sdr-sim -e brdc0010.22n -l 30.286502,120.032669,100 -b 8
```

and replayed into a shielded enclosure with

```bash
hackrf_transfer -t gpssim.bin -f 1575420000 -s 2600000 -a 1 -x 0
```

Observed outcome: the target receiver [FILL: accepts and migrates toward 30.286502,120.032669 / rejects or flags the unauthenticated signal], and its reported authentication field reads [FILL: exact field and value]. Because L1 C/A carries no authentication, this documents the boundary of what OSNMA/Chimera protect: the authenticated Galileo E1 or GPS L1C signals, not the legacy civilian bands the same receiver still tracks.

This mirrors the public record: OSNMA is an operational Initial Service that an enforcing receiver can use to reject forged navigation messages [euspa-osnma-operational], while the relay demonstration shows even an enforcing receiver can be moved thousands of kilometres by relayed genuine signals [relay-attack]. The bracketed figures are method scaffolding for a real contained run on your own hardware.

## Remediation

Layered, because authentication counters forgery but not relay, and only on the signals that carry it [relay-attack]:

- **Developer (receiver / firmware).** Implement OSNMA per the SIS ICD and Receiver Guidelines, retrieve and pin the public key and Merkle tree from the GSC, and require synchronisation to Galileo System Time before trusting results [osnma-sis-icd][osnma-rx-guidelines]. Default to enforcement (authenticated-only PVT), not warn-only: a logged authentication failure that still feeds the fix gives no protection [gnsssdr-osnma]. Where the hardware supports GPS L1C, add Chimera so both the message and the spreading code are authenticated [chimera-navi]. Expose a per-signal authentication status so downstream systems can see the enforced state.
- **Integrator (device / system).** Treat signal authentication as one layer, not the whole defence. Combine it with the non-cryptographic consistency checks assessed at the Attack layer (power/distortion monitoring, RAIM, clock- and position-jump limits) and with independent sources (inertial, a holdover oscillator, a second constellation or band), so a relay attack that authentication cannot catch still fails a geometry or consistency check [relay-attack]. Make loss of authentication an explicit, alarmed state rather than a silent fallback to unauthenticated tracking.
- **Operator.** Prefer authenticated, multi-constellation receivers for safety- or timing-critical use, and confirm by test that the deployed receiver enforces authentication rather than only advertising support. Record that authentication raises the bar against counterfeit signals but does not by itself defeat a relay, and keep the degraded-mode and interference-monitoring procedures from RFSAM-GNSS-SP-01 and RFSAM-GNSS-AT-01 in place. Conduct any signal-generation testing only under authorisation and RF containment.
