---
id: RFSAM-GSM-IG-01
title: Inventory the GSM baseband and Osmocom/OpenBTS RAN-core stack, then check the published vulnerability corpus
protocol: GSM
layer: IG
criticality: high
applicability:
  - GSM
  - 2G
deferred: false
objective: >-
  Establish which GSM/2G baseband (modem SoC + firmware) the target device runs
  and, where the network is in scope, which RAN/core implementation and version
  the BTS/BSC/core runs (the Osmocom stack or OpenBTS), then determine whether
  either carries a known, named, CVE-tracked vulnerability, before any
  over-the-air GSM testing.
intro: >-
  GSM has two software surfaces worth inventorying before any RF work: the
  device-side baseband (the modem SoC that still implements a 2G stack, reachable
  over the air and often reachable by downgrade) and, where the network is in
  scope, the RAN/core stack (BTS + BSC + core, which in open deployments and labs
  is the Osmocom stack or OpenBTS). Identify both and cross-reference the
  published corpora. This is the GSM analogue of the cellular information-gathering
  controls (/RFSAM/controls/rfsam-lte-ig-01 and /RFSAM/controls/rfsam-nr5g-ig-01);
  the BSAM registry covers only Bluetooth, so there is no BSAM control to defer to
  and RFSAM owns this end to end.
prerequisites:
  hardware:
    - 'For device-side identification: the target handset/modem, or a representative commercial multi-mode modem that retains a 2G stack (for example a SIMCom SIM7600 on a USB/serial port) to model the inventory step'
    - 'No RF capture is required for inventory itself; this is an information-gathering control. (Identifying and capturing the cell on-air is RFSAM-RES-23, read-only reception.)'
  software:
    - 'An AT terminal for reading modem identity (AT+CGMI / AT+CGMM / AT+CGMR); QCSuper or MobileInsight to confirm the baseband family and read its firmware from the DIAG feed'
    - 'For network-side scope: the source tree / package metadata of the GSM RAN-core stack under test (Osmocom osmo-bts / osmo-bsc / osmo-msc / osmo-hlr / osmo-sgsn, or OpenBTS) to read its version'
  signal:
    freq: 'GSM-850 / E-GSM-900 / DCS-1800 / PCS-1900 MHz (band depends on region); downlink/uplink paired FDD, 45 MHz (900) / 95 MHz (1800) apart'
    bandwidth: '200 kHz per ARFCN carrier; each carrier TDMA-divided into 8 timeslots'
    modulation: 'GMSK (0.3 BT Gaussian-filtered MSK) at 270.833 kbit/s; EDGE adds 8-PSK'
  skill: intermediate
attacks:
  - name: Baseband remote code execution from a rogue GSM cell (foundational)
    refs:
      - weinmann2012baseband
    impact: >-
      Arbitrary code execution on the baseband processor, below the application
      processor and its hardening, from over-the-air GSM message handling; the
      compromise is of the modem itself, not the application OS.
    preconditions: >-
      A memory-corruption bug in the device's GSM protocol stack and an attacker
      able to deliver the triggering messages, in practice from a rogue GSM base
      station the handset camps on (the one-way-authentication property means the
      handset cannot tell the cell is rogue).
    summary: >-
      The foundational demonstration that memory corruptions in deployed cellular
      baseband stacks are remotely exploitable, with the triggering messages
      delivered from an attacker-run GSM cell, establishing why baseband
      vendor/firmware identification belongs in information-gathering.
  - name: Osmocom osmo-bsc remote unauthenticated crash via Abis/IP (IPA)
    cve:
      - CVE-2026-158886
    refs:
      - cve-2026-158886
    impact: >-
      A remote, unauthenticated NULL-pointer dereference crashes osmo-bsc,
      denying the BSC (and the cells behind it) until restart; the Abis/IP OML
      and RSL ports are the reachable surface.
    preconditions: >-
      An in-scope BSC running an affected, unpatched libosmocore (1.13.0 through
      1.14.2) with an attacker-reachable Abis/IP OML or RSL port; the trigger is a
      3-octet IPA header declaring an oversized payload, needing no credential.
    summary: >-
      A CWE-476 NULL-pointer dereference in libosmocore iofd_handle_segmented_read
      that a single malformed IPA header turns into a remote osmo-bsc crash;
      representative of the open GSM stack being a finding on version alone.
  - name: Osmocom osmo-sgsn GPRS stack buffer overflow
    cve:
      - CVE-2026-155635
    refs:
      - cve-2026-155635
    impact: >-
      A stack-based buffer overflow that overwrites SGSN stack memory and crashes
      the SGSN, denying GPRS/packet service; memory corruption with the usual
      overflow consequences.
    preconditions: >-
      An in-scope osmo-sgsn (before 1.13.2) built with Iu support, and an attacker
      acting as or spoofing the GGSN able to return an over-long GSN Address in a
      GTP-C Create PDP Context Response.
    summary: >-
      A CWE-121 stack overflow in osmo-sgsn iu_rab_act_ps() when copying the
      GTP-C user-plane GSN Address, representative of the GPRS half of the open
      GSM/2G stack carrying its own CVE-tracked exposure.
  - name: One-way authentication / 2G-downgrade reachability
    refs:
      - nohl2009
    impact: >-
      Because GSM authenticates the network to the phone one-way only (the cell
      never proves itself), a handset camps on a rogue 2G cell without warning,
      which is the delivery channel for the baseband-triggering messages above and
      keeps the legacy GSM stack reachable even on a 4G/5G device that can be
      downgraded.
    preconditions: >-
      The target device still implements and will use a 2G stack (either a 2G-only
      device or a modern device that can be downgraded to GSM), so the GSM
      baseband parsing surface is reachable over the air.
    summary: >-
      GSM's lack of network authentication is what makes a rogue 2G cell a
      practical delivery path, so the device's 2G capability and downgrade
      behaviour are part of the inventory, not only its firmware version.
references:
  - key: weinmann2012baseband
    title: 'Baseband Attacks: Remote Exploitation of Memory Corruptions in Cellular Protocol Stacks'
    authors: R.-P. Weinmann
    venue: USENIX WOOT 2012
    year: 2012
    url: 'https://www.usenix.org/conference/woot12/workshop-program/presentation/weinmann'
    type: paper
  - key: cve-2026-158886
    title: 'CVE-2026-158886: Osmocom libosmocore (osmo-bsc) remote NULL-pointer dereference via Abis/IP IPA header'
    venue: NVD
    year: 2026
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2026-158886'
    type: cve
  - key: cve-2026-155635
    title: 'CVE-2026-155635: Osmocom osmo-sgsn stack-based buffer overflow in iu_rab_act_ps() (GTP-C GSN Address)'
    venue: NVD
    year: 2026
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2026-155635'
    type: cve
  - key: osmocomstack
    title: 'OsmoBTS and the Osmocom open GSM network stack (osmo-bts / osmo-bsc / osmo-msc / osmo-hlr / osmo-sgsn)'
    authors: Osmocom
    venue: GitHub
    year: 2026
    url: 'https://github.com/osmocom/osmo-bts'
    type: tool
  - key: nohl2009
    title: 'GSM: SRSLY? (lack of network authentication; A5/1 context)'
    authors: 'K. Nohl, C. Paget'
    venue: 26th Chaos Communication Congress (26C3), Berlin
    year: 2009
    url: 'https://fahrplan.events.ccc.de/congress/2009/Fahrplan/attachments/1519_26C3.Karsten.Nohl.GSM.pdf'
    type: talk
tools:
  - sim7600
  - qcsuper
  - mobileinsight-core
  - osmo-bts
  - openbts
bsam: []
resources:
  - RFSAM-RES-23
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

A cellular device is really two computers: the application processor running the user-facing OS, and the baseband, a modem SoC running its own real-time OS whose firmware parses attacker-influenceable radio messages over the air. Memory-corruption bugs in that firmware yield code execution below the application processor and its hardening (ASLR/DEP/code-signing), which is exactly the gap Weinmann's foundational WOOT 2012 work demonstrated by exploiting memory corruptions in deployed cellular baseband stacks, with the triggering messages delivered from an attacker-run GSM base station that the handset camps on [weinmann2012baseband]. GSM is the archetype for this delivery path because GSM authenticates one-way: the handset authenticates to the network, but the network never proves itself, so a handset reselects onto and attaches to a rogue 2G cell with no warning [nohl2009]. That is why the device's 2G capability matters at inventory time even in 2026: a 2G-only device exposes its GSM stack directly, and a modern 4G/5G device exposes it whenever it can be downgraded to GSM, so the legacy GSM parsing surface stays reachable.

The network side is the symmetric surface, and in open deployments, test labs and research it is the Osmocom stack (osmo-bts the base station, osmo-bsc the controller, osmo-msc / osmo-hlr the core, osmo-sgsn the GPRS node) or the older OpenBTS all-in-one [osmocomstack]. These parse attacker-influenced signalling and carry their own CVE-tracked exposure, so the implementation and version of an in-scope stack is a finding in its own right. Two current, representative examples: a NULL-pointer dereference in libosmocore (versions 1.13.0 through 1.14.2) lets a remote, unauthenticated attacker crash osmo-bsc with a single 3-octet IPA header declaring an oversized payload to the Abis/IP OML or RSL port [cve-2026-158886], and a stack-based buffer overflow in osmo-sgsn (before 1.13.2, built with Iu support) lets an attacker acting as or spoofing the GGSN crash the SGSN by returning an over-long GSN Address in a GTP-C Create PDP Context Response [cve-2026-155635]. An unpatched build can be matched to one of these on inventory alone, before any custom fuzzing.

This control therefore inventories two things, (1) the device baseband vendor and firmware version (and whether it uses a 2G stack directly or by downgrade), and (2), where the BTS/BSC/core is in scope, the RAN-core implementation and version, and cross-references both against the corpora above. It deepens what the GSM Wayfinder's information-gathering step summarises: the Wayfinder works out the cell, the operator and the cipher from the cell's own broadcasts, which is the on-air recon shared with the carrier survey (/RFSAM/controls/rfsam-gsm-sp-01), the control-channel decode (/RFSAM/controls/rfsam-gsm-ll-01) and the cipher read (/RFSAM/controls/rfsam-gsm-cr-01); this control adds the software-inventory half those controls do not cover. The corpora here are representative, not exhaustive, and CVE inventories date fast, so confirm against current vendor security bulletins and the Osmocom advisories for the exact chipset/build in scope rather than treating any list as complete [cve-2026-158886].

> [!FLAG] Osmocom CVE recency and version ranges: CVE-2026-158886 and CVE-2026-155635 were published in December 2026 and carry NVD statuses of "Deferred"/"Received" at the time of research; the affected version ranges (libosmocore 1.13.0 to 1.14.2; osmo-sgsn before 1.13.2) are taken from the NVD records and should be re-confirmed against the Osmocom advisory and the exact build in scope before relying on them.

> [!FLAG] Weinmann device/chipset specifics: the foundational baseband-RCE result is cited for the general class (GSM baseband memory corruption reachable from a rogue cell); the specific vendors, chipsets and exploit particulars are in the paper and were not re-derived here. Treat the corpus as representative and match the actual baseband in scope to its vendor's current advisories.

## Procedure

Steps 1 to 5 are passive inventory on equipment you own or are authorised to test. No transmitting is required to identify a baseband or a stack version; the only on-air step (identifying and capturing the live cell, RFSAM-RES-23) is read-only reception of what the network already broadcasts. Any step that would transmit a GSM cell to deliver a triggering message is out of scope here and is authorised-testing-only (see the GSM AT-layer control): own equipment, test SIMs, RF shielding, explicit permission.

1. **Read the device baseband identity over AT.** On the target modem (or a representative multi-mode SIM7600 on `/dev/ttyUSB*`):
   ```bash
   # 115200 8N1 to the modem's AT port
   picocom -b 115200 /dev/ttyUSB2
   ```
   Then issue:
   ```text
   AT+CGMI
   AT+CGMM
   AT+CGMR
   ```
   Expected: `AT+CGMI` returns the manufacturer (for example `SIMCOM INCORPORATED` / `QUALCOMM`), `AT+CGMM` the model, and `AT+CGMR` the firmware/revision string. Record the vendor and exact revision: this is the key you will look up.

2. **Confirm the baseband family and the 2G stack from the DIAG feed.** Qualcomm-based modems (the SIM7600 included) expose a `/dev/diag` port; QCSuper reads the chipset and signalling from it:
   ```bash
   ./qcsuper.py --usb-modem /dev/ttyUSB0 --info
   ```
   Expected: chipset/build identification confirming the baseband vendor (Qualcomm vs MediaTek/Shannon/UNISOC), which pins which vendor's bulletins apply. (MobileInsight reads the same diagnostic feed on a supported phone.) Note whether the modem is 2G-capable, since that is what makes the GSM stack reachable.

3. **Record the 2G/downgrade behaviour.** Determine whether the device is 2G-only or a 4G/5G device that will fall back to GSM, and whether 2G can be disabled in its settings. A device that readily downgrades keeps its GSM baseband parsing surface reachable from a rogue 2G cell, so this is part of the inventory, not only the firmware version [nohl2009].

4. **Where the network is in scope, read the RAN-core implementation and version.** For an Osmocom or OpenBTS stack under test:
   ```bash
   # Osmocom components report their version with --version
   osmo-bts-trx --version
   osmo-bsc --version
   # or from the package manager where installed from packages
   dpkg -l | grep -E 'osmo-|libosmocore'
   ```
   Expected: a concrete version string for each component and the libosmocore version. Record them; this is what you match against the Osmocom advisories. (OpenBTS reports its build from its own `OpenBTS --version` / release tag.)

5. **Cross-reference both inventories.** Match the device baseband against the vendor's security bulletins and the baseband corpus (the foundational baseband-RCE class [weinmann2012baseband]), noting the device's reported security-patch level. Match the in-scope stack version against the Osmocom advisories: flag a libosmocore in the 1.13.0 to 1.14.2 range exposing osmo-bsc on Abis/IP [cve-2026-158886], and an osmo-sgsn before 1.13.2 built with Iu support [cve-2026-155635], as reachable on version alone.

6. **(Optional) Capture the live cell for operator/context attribution.** Where it helps scope the engagement, identify the serving cell on-air read-only (RFSAM-RES-23): its band, ARFCN, and the MCC/MNC that attribute it to an operator. This is the on-air recon shared with /RFSAM/controls/rfsam-gsm-sp-01; it adds the operator/cell context to the software inventory but is not required to complete the inventory itself.

7. **Record patch status and risk.** Flag end-of-life basebands with no OEM patch path, devices that readily downgrade to 2G, and unpatched Osmocom/OpenBTS builds reachable by attacker-influenced packets, as high-risk on inventory alone, before any custom fuzzing or over-the-air testing.

## Field case

Illustrative walkthrough; substitute the values you capture, and do not treat any bracketed value as measured until you supply it. Working a fixed-wireless 2G/4G gateway (a multi-mode modem module) in an authorised lab, the inventory step runs before any RF capture. `AT+CGMI` / `AT+CGMM` / `AT+CGMR` over the device's AT port return the baseband family and a firmware revision string, and QCSuper's `--info` confirms the Qualcomm baseband and that the module retains a 2G stack. If the device will downgrade to GSM and its reported security-patch level is old, the engagement is reframed around the reachable legacy GSM baseband surface [weinmann2012baseband][nohl2009] rather than starting from blind fuzzing.

- Baseband vendor/family: [FILL: from AT+CGMI / AT+CGMM, confirmed via QCSuper --info]
- Firmware revision read: [FILL: AT+CGMR revision string for the unit under test]
- 2G capability / downgrade behaviour: [FILL: 2G-only, or 4G/5G with GSM fallback; is 2G disableable]
- Reported security-patch level: [FILL: patch date]
- Verdict: [FILL: e.g. "GSM stack reachable by downgrade; patch level predates vendor's latest baseband bulletin, treated as in-scope for the baseband corpus pending the exact patch-date check"]

The symmetric network-side version applies unchanged. If the in-scope stack is an Osmocom deployment, reading the component and libosmocore versions is decisive on its own: a libosmocore in the 1.13.0 to 1.14.2 range with osmo-bsc exposing an Abis/IP OML or RSL port is matchable to CVE-2026-158886 (a remote unauthenticated crash) before any custom testing [cve-2026-158886], and an osmo-sgsn before 1.13.2 built with Iu support is matchable to CVE-2026-155635 [cve-2026-155635].

- Stack and component versions: [FILL: osmo-bts/osmo-bsc/osmo-msc versions and libosmocore version, or OpenBTS build]
- Abis/IP exposure: [FILL: are the OML/RSL ports reachable by the attacker model]
- Verdict: [FILL: e.g. "libosmocore 1.14.1, osmo-bsc on reachable Abis/IP, within CVE-2026-158886 exposure window pending the advisory check"]

> [!FLAG] no live field data: this control is a draft with an illustrative field case only. The bracketed values are placeholders to be replaced by real measurements from an authorised engagement before this control can move to reviewed or verified.

## Remediation

**Developer (baseband / stack vendors).** Apply memory-safety discipline to the GSM RR/MM/CC and GPRS message parsers, which are the over-the-air surface the foundational baseband-RCE class reaches [weinmann2012baseband]; harden the baseband core toward parity with the application processor. For the open GSM stack, bounds-check every length-prefixed field and validate framing before dispatch: the osmo-bsc crash was a missing check that turned a 3-octet IPA header into a NULL dereference [cve-2026-158886], and the osmo-sgsn overflow was an unchecked copy of a peer-supplied GSN Address [cve-2026-155635]. Treat RAN-facing and GTP-C-facing inputs as untrusted.

**Integrator (device OEMs / network operators).** Maintain a current baseband-firmware update path and surface the modem patch level, not just the application-processor patch date; track each shipped chipset against its vendor's security bulletins. Where 2G is not needed, disable it on the device so the GSM baseband surface cannot be reached by downgrade [nohl2009]. For deployed GSM stacks, pin the Osmocom/OpenBTS build to a patched release, keep libosmocore current, and do not expose Abis/IP OML or RSL ports to untrusted networks [cve-2026-158886][osmocomstack].

**Operator (defenders / assessors).** Inventory first: record the baseband vendor + firmware revision and the device's 2G/downgrade behaviour, and (where in scope) the Osmocom/OpenBTS implementation + component and libosmocore versions, then match both against current advisories and the corpora here; flag end-of-life basebands, easily-downgraded devices, and unpatched or network-exposed stacks as high-risk on inventory alone. Keep the only on-air step (RFSAM-RES-23) receive-only, and conduct any active follow-on that transmits a GSM cell to deliver a triggering message only under the authorised-testing framing of the GSM AT-layer control (own equipment, test SIMs, RF shielding, explicit permission). There is no BSAM cellular control to defer to; this cross-reference is RFSAM's domain.
