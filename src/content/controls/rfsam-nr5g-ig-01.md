---
id: RFSAM-NR5G-IG-01
title: Inventory the 5G baseband and RAN/core stack, then check the pre-authentication vulnerability corpus
protocol: NR5G
layer: IG
criticality: high
applicability:
  - 5G NR
  - 5G SA
  - 5G NSA
deferred: false
objective: >-
  Establish which 5G baseband (modem SoC + firmware) the target device runs
  and, where the network is in scope, which RAN/core implementation and
  version the gNB/5G core runs, then determine whether either carries a known,
  named, CVE-tracked pre-authentication vulnerability, before any over-the-air
  testing.
intro: >-
  5G has two software surfaces worth inventorying before any RF work: the
  device-side baseband (the modem SoC, reachable over the air during the
  pre-authentication RRC and NAS exchange) and, where the network is in scope,
  the RAN/core stack (gNB + 5G core, increasingly open source). Identify both
  and cross-reference the published corpora. The BSAM registry covers only
  Bluetooth, so there is no BSAM control to defer to: RFSAM owns this end to
  end.
prerequisites:
  hardware:
    - 'For device-side identification: the target handset/modem, or a commercial Qualcomm-based 5G modem such as a Quectel RM500Q on a USB/serial port to model the inventory step'
    - 'No RF capture is required for inventory itself; this is an information-gathering control. (Identifying the cell on-air is RFSAM-RES-22.)'
    - 'Only the optional resilience check (standing up a controlled/rogue gNB) needs a TX-capable SDR such as a USRP B210, inside RF shielding'
  software:
    - 'An AT terminal for reading modem identity (AT+CGMI / AT+CGMM / AT+CGMR); QCSuper or MobileInsight to confirm the baseband and read its signalling from the DIAG feed'
    - 'For network-side scope: the source tree / package metadata of the RAN-core stack under test (srsRAN Project, Open5GS, OpenAirInterface, free5GC) to read its version'
    - 'For the optional resilience check: the 5Ghoul suite running on an OpenAirInterface gNB'
  signal:
    freq: 'Licensed cellular; FR1 sub-6 GHz (~410 MHz to 7.125 GHz; common bands n78/3.5 GHz, n1/2100, n3/1800, n28/700) and FR2 mmWave (~24.25 to 52.6 GHz); FDD and TDD'
    bandwidth: 'Flexible numerology (subcarrier spacing 15/30/60/120 kHz); carrier up to 100 MHz in FR1 and 400 MHz in FR2; identified by NR-ARFCN'
    modulation: 'CP-OFDM downlink and uplink (uplink can also use DFT-s-OFDM); QPSK/16/64/256-QAM'
  skill: intermediate
attacks:
  - name: 5Ghoul pre-authentication RRC/NAS baseband DoS corpus
    cve:
      - CVE-2023-33042
      - CVE-2023-20702
    refs:
      - ghoul2023disclosure
      - cve-2023-33042
      - cve-2023-20702
    impact: >-
      Modem crash, hang or reboot that interrupts 3G/4G/5G connectivity; one
      finding (CVE-2023-33042) blocks all 5G connectivity until a manual
      reboot. Sustained injection keeps the device off the network.
    preconditions: >-
      Target device uses an affected, unpatched Qualcomm or MediaTek 5G
      baseband; the attacker impersonates a base station with an SDR and
      delivers the malformed message during RRC setup or early NAS, so no SIM
      secret is needed (the bugs are reached before authentication).
    summary: >-
      Fourteen implementation-level 5G vulnerabilities (twelve new) in Qualcomm
      and MediaTek basebands, triggered pre-authentication from a rogue gNB.
      Representative of the device-side pre-auth attack surface this control
      inventories; check current vendor advisories for the exact chipset.
  - name: 5GBaseChecker control-plane logic vulnerabilities
    refs:
      - tu2024basechecker
    impact: >-
      Exploitable deviations in 5G baseband control-plane handling (for example
      accepting messages that should be rejected pre-authentication), enabling
      spoofing, downgrade or denial of service depending on the finding.
    preconditions: >-
      Target uses an affected commercial 5G baseband; the issue is reached from
      the control-plane exchange a fake or anomalous cell can drive.
    summary: >-
      Differential, automata-learning analysis of 17 commercial 5G basebands
      and 2 open-source UE stacks that found 22 implementation issues, 13 of
      them exploitable. Extends the corpus from memory bugs to protocol logic.
  - name: RANsacked RAN-core fuzzing corpus (5G cores)
    refs:
      - bennett2024ransacked
    impact: >-
      A single unauthenticated packet can persistently crash the AMF/MME on an
      affected core, denying service across a cell or wider area; several
      findings are memory-corruption bugs reachable from the RAN interface.
    preconditions: >-
      An in-scope gNB/5G core running an affected, unpatched build; some
      findings are reachable before the UE is authenticated (no valid SIM).
    summary: >-
      ASN.1-structure-aware fuzzing of LTE and 5G RAN-core interfaces that
      reported 119 vulnerabilities (93 CVEs assigned) across seven cores,
      including the 5G-capable Open5GS, OpenAirInterface and Magma. Pull the
      per-build CVE IDs for the exact core in scope.
  - name: Baseband remote code execution (foundational)
    refs:
      - weinmann2012baseband
    impact: >-
      Arbitrary code execution on the baseband processor, below the application
      processor and its hardening, from over-the-air message handling.
    preconditions: >-
      A memory-corruption bug in the baseband over-the-air protocol stack and an
      attacker able to deliver the triggering messages (for example a rogue
      cell).
    summary: >-
      The foundational demonstration that memory corruptions in cellular
      baseband stacks are remotely exploitable, establishing why baseband
      vendor/firmware identification belongs in information-gathering.
references:
  - key: ghoul2023disclosure
    title: "5Ghoul: Unleashing Chaos on 5G Edge Devices (vulnerability disclosure report)"
    authors: "M. E. Garbelini, Z. Shang, S. Luo, S. Chattopadhyay, S. Sun, E. Kurniawan"
    venue: ASSET Research Group, Singapore University of Technology and Design
    year: 2023
    url: 'https://asset-group.github.io/disclosures/5ghoul/disclosure.html'
    type: blog
  - key: cve-2023-33042
    title: "CVE-2023-33042: Qualcomm modem transient denial of service on RRC Setup (5Ghoul V7)"
    venue: NVD
    year: 2023
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2023-33042'
    type: cve
  - key: cve-2023-20702
    title: "CVE-2023-20702: MediaTek 5G NR RLC invalid memory access, remote denial of service (5Ghoul V10)"
    venue: NVD
    year: 2023
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2023-20702'
    type: cve
  - key: tu2024basechecker
    title: "Logic Gone Astray: A Security Analysis Framework for the Control Plane Protocols of 5G Basebands"
    authors: "K. Tu, A. Al Ishtiaq, S. M. M. Rashid, Y. Dong, W. Wang, T. Wu, S. R. Hussain"
    venue: USENIX Security 2024
    year: 2024
    url: 'https://www.usenix.org/conference/usenixsecurity24/presentation/tu'
    type: paper
  - key: bennett2024ransacked
    title: "RANsacked: A Domain-Informed Approach for Fuzzing LTE and 5G RAN-Core Interfaces"
    authors: "N. Bennett, W. Zhu, B. Simon, R. Kennedy, W. Enck, P. Traynor, K. R. B. Butler"
    venue: ACM CCS 2024
    year: 2024
    url: 'https://enck.org/pubs/bennett-ccs24.pdf'
    type: paper
  - key: weinmann2012baseband
    title: "Baseband Attacks: Remote Exploitation of Memory Corruptions in Cellular Protocol Stacks"
    authors: R.-P. Weinmann
    venue: USENIX WOOT 2012
    year: 2012
    url: 'https://www.usenix.org/conference/woot12/workshop-program/presentation/weinmann'
    type: paper
  - key: gpp33501
    title: "3GPP TS 33.501 (ETSI TS 133 501): Security architecture and procedures for the 5G System"
    venue: 3GPP / ETSI
    year: 2024
    url: 'https://www.etsi.org/deliver/etsi_ts/133500_133599/133501/'
    type: standard
tools:
  - quectel-rm500q
  - qcsuper
  - mobileinsight-core
  - sni5gect
  - 5ghoul
bsam: []
resources:
  - RFSAM-RES-22
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-22
---
## Mechanism

The 5G baseband is the same "second computer" as in LTE: a modem SoC running its own real-time OS, parsing attacker-influenceable radio messages over the air, with memory-corruption bugs that yield execution below the application processor and its hardening, which is exactly the gap Weinmann's foundational WOOT 2012 work demonstrated against deployed cellular protocol stacks [weinmann2012baseband]. What 5G adds is a larger pre-authentication parsing surface: the SSB/MIB, the RRC setup and the early NAS-5GS exchange all happen before the UE can authenticate the network, so a rogue gNB can drive malformed RRC/NAS at a camped UE without any USIM secret.

That surface is live and CVE-tracked. The 5Ghoul corpus reported fourteen implementation-level vulnerabilities (twelve new) in Qualcomm and MediaTek 5G basebands, triggered during RRC setup or early NAS from an SDR impersonating a base station, and found all of them before authentication [ghoul2023disclosure]. Most cause the modem to crash, hang or reboot; CVE-2023-33042 (5Ghoul V7) is a transient denial of service in a Qualcomm modem triggered after an RRC Setup message is received, which the disclosure reports can block 5G connectivity until a manual reboot [cve-2023-33042] [ghoul2023disclosure]. A representative MediaTek instance, CVE-2023-20702 (5Ghoul V10), is an invalid memory access in the 5G NR RLC layer reachable from a single malformed 1-byte RLC SDU, a remote denial of service needing no user interaction [cve-2023-20702]. 5GBaseChecker extended the corpus from memory bugs to control-plane logic: differential, automata-learning testing of 17 commercial 5G basebands and two open-source UE stacks found 22 implementation issues, 13 of them exploitable (spoofing, downgrade and denial of service) [tu2024basechecker].

Symmetrically, where the network side is in scope, the gNB and 5G core parse attacker-influenced RRC/NAS/NGAP messages and are increasingly open source. RANsacked applied ASN.1-structure-aware fuzzing to the RAN-core interface and reported 119 vulnerabilities (93 CVEs assigned) across seven cellular cores, including the 5G-capable Open5GS, OpenAirInterface and Magma, several of which let a single unauthenticated packet persistently crash the AMF/MME before the UE is verified [bennett2024ransacked]. That makes the implementation-and-version of an in-scope core a finding in its own right: an unpatched build can be matched to a known single-packet crash on inventory alone. No single RANsacked CVE ID is asserted here; pull the per-build CVE mapping for the exact core in scope from the paper or NVD before relying on any one of them [bennett2024ransacked].

One structural difference from LTE is worth recording at inventory time: 5G conceals the long-term subscriber identity. The SUPI (the 5G IMSI) is no longer sent in the clear on the air; it is encrypted into a SUCI with the home network's public key (ECIES), per the 5G security architecture [gpp33501]. This closes the LTE-style passive IMSI harvest, so there is no native 5G IMSI catcher, and the practical identity attack shifts to downgrading the UE to LTE or 2G (assessed in RFSAM-NR5G-AT-01 and the LTE and GSM wayfinders). The air-interface ciphering and integrity are still keyed by 5G-AKA from the USIM secret shared only with the operator, so a passive recording yields no session key offline [gpp33501].

This control therefore inventories two things, (1) the device baseband vendor and firmware version, and (2), where the gNB/5G core is in scope, the RAN/core implementation and version, and cross-references both against the corpora above. It is the 5G analogue of RFSAM-LTE-IG-01; the difference is the wider and higher bands, the SSB-based cell search, and the SUCI concealment noted above. The corpora here are representative, not exhaustive: CVE inventories date fast, so confirm against current vendor security bulletins for the exact chipset/build in scope [ghoul2023disclosure].

> [!FLAG] 5Ghoul additional disclosures: beyond the twelve CVE-assigned findings cited here, the project reports further baseband vulnerabilities (a September 2025 update names twelve more, all high severity) whose CVE IDs are still under embargo. Confirm the current, named CVE set and which chipsets it covers against the vendor advisories before relying on any total count. The underlying academic paper (to appear in IEEE TDSC) was not opened here; the cited source is the project's own disclosure report.

> [!FLAG] affected-chipset breadth: the 5Ghoul disclosure reports the vendor December 2023 bulletins as covering 70-plus Qualcomm and 30-plus MediaTek chipset models, but those per-model counts were not re-verified chipset by chipset here. Match the specific modem in scope to the vendor advisory rather than assuming coverage from the headline figure.

## Procedure

Steps 1 to 6 are passive inventory on equipment you own or are authorised to test; no transmitting is required to identify a baseband, and the only on-air step (identifying the live cell, RFSAM-RES-22) is read-only reception of what the network already broadcasts. Step 7 transmits and is authorised-testing-only.

1. **Read the device baseband identity over AT.** On the target modem (or a representative Quectel RM500Q on `/dev/ttyUSB*`):
   ```bash
   # 115200 8N1 to the modem AT port
   picocom -b 115200 /dev/ttyUSB2
   ```
   Then issue:
   ```
   AT+CGMI
   AT+CGMM
   AT+CGMR
   ```
   Expected: `AT+CGMI` returns the manufacturer (for example `Quectel` / `Qualcomm`), `AT+CGMM` the model (for example `RM500Q-GL`), and `AT+CGMR` the firmware revision string. Record the vendor and exact revision: this is the key you will look up.

2. **Determine SA vs NSA and the serving cell.** This decides whether there is a 5G core to talk to at all. On a Quectel modem:
   ```
   AT+QENG="servingcell"
   ```
   Expected: a line reporting the mode (`NR5G-SA` or `NR5G-NSA` / `LTE`), the band and NR-ARFCN, PCI, and the operator (MCC-MNC). Record SA vs NSA; a Standalone cell has its own 5G core (NGAP/NAS-5GS), a Non-Standalone carrier still rides an LTE anchor.

3. **Confirm the baseband family and pull signalling from the DIAG feed.** Qualcomm-based modems expose a `/dev/diag` port; QCSuper reads the chipset and frames from it:
   ```bash
   ./qcsuper.py --usb-modem /dev/ttyUSB0 --info
   ```
   Expected: chipset/build identification confirming the baseband vendor (Qualcomm vs MediaTek/Shannon), which pins the bulletins and corpora that apply. MobileInsight reads the same diagnostic feed on a supported phone.

4. **(Optional) Capture live 5G signalling for context.** Stream the DIAG feed into Wireshark to read the broadcast/control-plane identifiers the inventory relies on:
   ```bash
   ./qcsuper.py --usb-modem /dev/ttyUSB0 --wireshark-live
   ```
   Expected: a live PCAP of the frames the modem receives. (Identifying and capturing the cell on-air with an SDR instead is RFSAM-RES-22.)

5. **Where the network is in scope, read the RAN/core implementation and version.** For an open-source core under test:
   ```bash
   # Open5GS (Debian/Ubuntu package)
   dpkg -l | grep open5gs
   # srsRAN Project gNB
   gnb --version
   ```
   Expected: a concrete version string (for example `open5gs 2.7.x`, `srsRAN Project 24.x`). Record it; this is what you match against RANsacked and the per-stack advisories.

6. **Cross-reference both inventories.** Match the device baseband against the vendor security bulletins and the baseband corpus: the 5Ghoul pre-auth RRC/NAS set [ghoul2023disclosure] [cve-2023-33042] [cve-2023-20702], the 5GBaseChecker control-plane findings [tu2024basechecker], and the foundational baseband-RCE work [weinmann2012baseband]. Match the in-scope core version against RANsacked [bennett2024ransacked] and that build's upstream advisories. Note the device patch level (for example the Android security-patch date) against each, and flag end-of-life basebands with no OEM patch path, and unpatched cores reachable by attacker-influenced packets, as high-risk on inventory alone.

7. **(Optional, authorised testing only) Confirm exposure with a controlled resilience check.** Reproduce a named 5Ghoul finding against your own test UE from a controlled/rogue gNB, on your own equipment, with a test SIM (001/01), inside RF shielding, under explicit permission; never radiate on a live operator band. The 5Ghoul suite drives a malicious OpenAirInterface gNB:
   ```bash
   # inside the 5Ghoul container, RF-contained setup only
   ./container.sh run release-5g
   sudo bin/5g_fuzzer --MCC=001 --MNC=01 --GlobalTimeout=false --EnableMutation=false
   ```
   Expected: once the test UE camps, the suite prints `[!] 1/2 UE connected to eNB/gNB`, confirming the setup before any attack is launched. Add `--EnableSimulator=true` for a no-SDR dry run (OpenAirInterface simulation). Observe whether the target baseband crashes, hangs or drops 5G, matching the inventory verdict to real behaviour.

> [!FLAG] vendor-specific AT and DIAG behaviour: the serving-cell command (`AT+QENG="servingcell"`) is Quectel-specific, and QCSuper / MobileInsight 5G-frame support is modem- and firmware-dependent (QCSuper documents 5G only on some modems). Confirm the exact syntax and 5G support against the RM500Q AT manual and the tool compatibility list for the unit under test; the `5g_fuzzer` flags above are from the current 5Ghoul README and should be re-checked against the release you run.

## Field case

Illustrative walkthrough; substitute the values you capture. Working a Qualcomm-based 5G CPE/USB modem (a Quectel RM500Q class device) in an authorised lab, the inventory step runs before any RF work. `AT+CGMI` / `AT+CGMM` / `AT+CGMR` over the modem AT port return the Qualcomm baseband family and a firmware revision string, and `AT+QENG="servingcell"` reports whether the device is camped SA or NSA. If the firmware revision and reported patch level predate the Qualcomm December 2023 fixes, then on inventory alone that places the device within the published exposure window of the 5Ghoul pre-authentication RRC finding CVE-2023-33042 [cve-2023-33042] [ghoul2023disclosure], a transient 5G denial of service reachable from a rogue gNB during RRC setup, so the engagement is reframed around that known finding rather than starting from blind fuzzing. The exact revision string and patch date are device-specific and are recorded per engagement:

- Baseband vendor/family: Qualcomm (confirmed via `AT+CGMI` / `AT+CGMM`)
- Firmware revision read: [FILL: AT+CGMR revision string for the unit under test]
- Mode: [FILL: NR5G-SA or NR5G-NSA from AT+QENG="servingcell"]
- Reported security-patch level: [FILL: patch date]
- Verdict: within the published 5Ghoul (CVE-2023-33042) exposure window pending the exact patch-date check against the Qualcomm bulletin

The bracketed `[FILL: ...]` values must be supplied from the actual unit under test; do not cite a specific revision string or patch date until measured. The symmetric network-side version applies unchanged: if the in-scope gNB/5G core is an unpatched Open5GS or OpenAirInterface build, the RANsacked corpus already lists single-packet AMF/MME-crash CVEs for affected versions before any custom fuzzing [bennett2024ransacked], so the inventory step can be decisive on its own.

## Remediation

**Developer (baseband / stack vendors).** Apply memory-safety discipline to the pre-authentication RRC and NAS parsers and the lower-layer (RLC/MAC) paths, bounds-check every length-prefixed field, since these are the surfaces the 5Ghoul set [ghoul2023disclosure] and CVE-2023-20702 (a 1-byte RLC SDU) [cve-2023-20702] hit, and validate control-plane state transitions so a baseband rejects messages that are illegal before authentication [tu2024basechecker]. Harden the baseband core toward parity with the application processor, the gap Weinmann identified [weinmann2012baseband]. For RAN/core implementations, treat RAN-facing inputs as untrusted and fuzz the ASN.1 decode paths the way RANsacked did [bennett2024ransacked].

**Integrator (device OEMs / network operators).** Maintain a current baseband-firmware update path and surface the modem patch level, not just the application-processor patch date; track each shipped chipset against its vendor security bulletins (Qualcomm and MediaTek both shipped 5Ghoul fixes in their December 2023 bulletins) [ghoul2023disclosure]. For deployed cores, pin the gNB/5G core build to a patched release and subscribe to the upstream advisories for that stack.

**Operator (defenders / assessors).** Inventory first: record the baseband vendor + firmware revision and (where in scope) the RAN/core implementation + version, and match both against current advisories and the corpora here; flag end-of-life basebands and unpatched cores as high-risk. Never expose an unauthenticated AMF/MME to attacker-reachable packets [bennett2024ransacked]. Any step beyond inventory that transmits (standing up a test cell to deliver the triggering message, step 7) is authorised-testing-only: your own equipment and test SIMs, inside RF shielding, under explicit permission, never on a live operator band. There is no BSAM cellular control to defer to; this cross-reference is RFSAM's domain.
