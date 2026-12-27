---
id: RFSAM-RFID-IG-01
title: Identify the technology and credential profile (LF/HF/UHF, iCLASS/SEOS)
protocol: RFID
layer: IG
criticality: low
applicability:
  - LF 125/134 kHz (EM4100, HID Prox, Indala, HITAG)
  - HF 13.56 MHz (ISO/IEC 14443-A/B, ISO/IEC 15693)
  - HID iCLASS legacy / iCLASS SE / Seos
  - UHF 860 to 960 MHz RAIN / EPC Gen2 (ISO/IEC 18000-63)
deferred: false
objective: >-
  Assess which carrier band, standard and credential technology a deployment
  uses (LF 125/134 kHz, HF 13.56 MHz, UHF RAIN/EPC Gen2), classify the HF
  credential profile (MIFARE family, the HID iCLASS legacy / SE / Seos
  generation), and record the known downgrade and legacy exposure, so the
  assessment knows the real attack surface before any hands-on crypto or
  cloning step.
intro: >-
  Before touching crypto, work out what the credential actually is and which
  generation it belongs to. The first fork is the carrier (125 kHz LF, 13.56
  MHz HF, or 860 to 960 MHz UHF); the second is the technology and its
  generation, because an HID iCLASS legacy card and an iCLASS Seos card look
  alike at the antenna yet sit on opposite ends of the security scale, and a
  multi-technology reader is only as strong as the weakest credential it still
  accepts.
prerequisites:
  hardware:
    - 'A Proxmark3 (LF+HF, the reference identifier for 125 kHz and 13.56 MHz including iCLASS), or a ChameleonUltra for a pocket HF/LF read'
    - 'For UHF RAIN/EPC Gen2: a Flipper Zero with the external YRM100 (M100) 900 MHz module, the de-facto portable UHF reader (the Proxmark does not cover UHF)'
  software:
    - 'Proxmark3 client (pm3, Iceman fork) for lf/hf search, lf hid read and hf iclass info; the Flipper UHF RFID app for EPC Gen2; ChameleonUltra GUI for a pocket read'
  signal:
    freq: 'LF 125/134 kHz, HF 13.56 MHz, UHF 860 to 960 MHz'
    bandwidth: 'LF and HF are near-field (magnetically coupled, no far-field survey); UHF RAIN/EPC Gen2 is far-field, readable at metres'
    modulation: 'LF: ASK/OOK or FSK load modulation. HF: ASK load modulation (ISO/IEC 14443) or the ISO/IEC 15693 vicinity air interface. UHF: reader-to-tag PIE/ASK, tag-to-reader backscatter (ISO/IEC 18000-63 / EPC Gen2).'
  skill: beginner
attacks:
  - name: iCLASS legacy and iCLASS Elite key recovery
    refs:
      - garcia2012iclass
      - meriac2010iclass
    impact: >-
      Recovery of the iCLASS authentication and data keys, letting an attacker
      read and clone an iCLASS legacy credential; for iCLASS Elite, the master
      key is recoverable from a handful of reader authentication attempts.
    preconditions: >-
      Credential profiled as HID iCLASS legacy (the original proprietary
      cipher) rather than iCLASS SE / Seos (SIO / AES). The generation is what
      this control records.
    summary: >-
      The proprietary iCLASS cipher and key diversification were reverse
      engineered: iCLASS Standard keys are recoverable and the iCLASS Elite
      master key falls from about fifteen reader authentications, and the
      reader keys can be extracted from an RW400 without leaving traces.
  - name: MIFARE-compatible hardware backdoor (Fudan FM11RF08S)
    refs:
      - teuwen2024
    impact: >-
      Anyone holding the backdoor key can authenticate to and dump a card built
      on the affected Fudan silicon in minutes, compromising even diversified
      user keys, so the credential is effectively clonable.
    preconditions: >-
      Credential profiled as a MIFARE Classic compatible card on affected Fudan
      silicon (FM11RF08S and older FM11RF08/FM11RF32 variants). Recognising the
      chip family is this control's job.
    summary: >-
      A hardware backdoor and a cracked backdoor key were found in the
      FM11RF08S (a chip marketed with card-only-attack countermeasures) and an
      older backdoor key common to several MIFARE-compatible manufacturers.
  - name: UHF RAIN/EPC Gen2 identifier cloning and long-range read
    refs:
      - gs1gen2
      - rainalliance
    impact: >-
      The EPC and TID are read in the clear at range and the EPC can be written
      onto another Gen2 tag, so any system that trusts the EPC as an identity is
      cloneable and the population is trackable at a distance.
    preconditions: >-
      Credential profiled as UHF RAIN/EPC Gen2 (ISO/IEC 18000-63) used as an
      identifier with no cryptographic authentication (the common deployment).
    summary: >-
      EPC Gen2 carries a plaintext EPC identifier and chip TID with, at most,
      32-bit access/kill passwords and optional, rarely deployed crypto suites,
      so the air interface offers no transport confidentiality by default.
references:
  - key: garcia2012iclass
    title: Dismantling iClass and iClass Elite
    authors: 'F. D. Garcia, G. de Koning Gans, R. Verdult, M. Meriac'
    venue: 'ESORICS 2012 (Springer LNCS 7459)'
    year: 2012
    url: 'https://www.cs.bham.ac.uk/~garciaf/publications/dismantling.iClass.pdf'
    type: paper
  - key: meriac2010iclass
    title: 'Heart of Darkness: exploring the uncharted backwaters of HID iCLASS security'
    authors: M. Meriac
    venue: 27th Chaos Communication Congress (27C3)
    year: 2010
    url: 'https://get.meriac.com/docs/HID-iCLASS-security.pdf'
    type: talk
  - key: teuwen2024
    title: 'MIFARE Classic: exposing the static encrypted nonce variant, and a few hardware backdoors'
    authors: P. Teuwen (Quarkslab)
    venue: Quarkslab blog / IACR ePrint 2024/1275
    year: 2024
    url: 'https://blog.quarkslab.com/mifare-classic-static-encrypted-nonce-and-backdoors.html'
    type: blog
  - key: gs1gen2
    title: 'EPC Radio-Frequency Identity Protocols Generation-2 UHF RFID (EPC Gen2 Air Interface Protocol)'
    authors: GS1
    venue: GS1 / EPCglobal
    year: 2013
    url: 'https://www.gs1.org/standards/rfid/uhf-air-interface-protocol'
    type: standard
  - key: rainalliance
    title: 'RAIN Alliance: Standards (RAIN RFID is GS1 UHF Gen2 / ISO/IEC 18000-63)'
    authors: The RAIN Alliance
    venue: therainalliance.org
    year: 2026
    url: 'https://therainalliance.org/standards/'
    type: blog
  - key: pm3-iceman
    title: 'Proxmark3 (Iceman fork): RfidResearchGroup/proxmark3, client command reference (lf/hf search, lf hid, hf iclass)'
    authors: RFID Research Group (Iceman)
    venue: GitHub
    year: 2026
    url: 'https://github.com/RfidResearchGroup/proxmark3/blob/master/doc/commands.md'
    type: tool
  - key: flipper-uhf
    title: 'frux-c/uhf_rfid: UHF RAIN/EPC Gen2 reader app for Flipper Zero (YRM100 module)'
    authors: frux-c
    venue: GitHub
    year: 2026
    url: 'https://github.com/frux-c/uhf_rfid'
    type: tool
tools:
  - proxmark3
  - pm3-client
  - flipper-uhf-rfid
  - chameleon-ultra
  - chameleon-ultra-gui
bsam: []
resources:
  - RFSAM-RES-13
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-22
---
## Mechanism

Access-control and item-tagging RFID lives in three worlds, and identifying which one (or which combination) a deployment uses is the whole of this control: it decides every tool, every downstream attack and, often, the finding itself.

**LF 125/134 kHz** carries EM4100/EM4102, HID Prox, Indala and HITAG. These are near-field, mostly fixed read-only identifiers with little or no cryptography; an HID Prox card simply presents a facility code and card number (a Wiegand payload) in the clear, so identity rests on a number that is read, and cloned, with no secret to recover [pm3-iceman].

**HF 13.56 MHz** is the crowded band. ISO/IEC 14443-A/B governs MIFARE Classic (the broken 48-bit Crypto1 cipher, assessed in RFSAM-RFID-CR-01), MIFARE Ultralight, NTAG, DESFire (AES/3DES) and contactless EMV; ISO/IEC 15693 governs vicinity cards. The HF fork that matters most for access control is the HID iCLASS family, because three very different generations share the same 13.56 MHz antenna footprint and look alike until you profile them:

- **iCLASS legacy** uses a proprietary cipher and key diversification that were reverse engineered: the iCLASS Standard keys are recoverable, the iCLASS Elite master key falls from roughly fifteen reader authentication attempts, and the reader-held keys can be extracted from an RW400 reader without leaving a trace [garcia2012iclass][meriac2010iclass].
- **iCLASS SE** and **Seos** are HID's later credentials built on the Secure Identity Object (SIO) data model with AES-based mutual authentication, and are not in scope for the legacy iCLASS attacks.

> [!FLAG] iCLASS SE / Seos use AES-128 on the SIO data model: stated from HID product and datasheet material, but the HID Global pages (hidglobal.com) sit behind anti-bot protection and could not be opened directly during research. Confirm the exact cipher and key length against a current HID Seos datasheet before promotion.

A further HF trap is the MIFARE-compatible clone chip. Some cards marketed as hardened MIFARE Classic (Fudan FM11RF08S, and older FM11RF08/FM11RF32 variants) were found to carry a hardware backdoor whose key was cracked, letting anyone who knows it dump the card and recover even diversified user keys in minutes [teuwen2024]. Profiling the chip family, not just "it answers as 14443-A", is therefore part of identification.

**UHF 860 to 960 MHz RAIN / EPC Gen2** is the far-field world (ISO/IEC 18000-63, technically aligned with the GS1 EPC UHF Gen2 air interface) [gs1gen2][rainalliance]. Unlike LF and HF, UHF tags backscatter to a reader metres away. An EPC Gen2 tag presents a plaintext EPC identifier and a chip TID, protected at most by 32-bit access and kill passwords; cryptographic authentication (the Gen2v2 security suites) exists in the specification but is rarely deployed [gs1gen2]. So a UHF credential used as an identity is readable and clonable at range by design.

The connecting theme, and the reason this is an IG-layer control rather than only the hands-on fingerprint at RFSAM-RFID-SP-01, is **known downgrade and legacy exposure**. Multi-technology readers (for example HID multiCLASS SE) are routinely configured to accept several credential technologies at once so that old cards keep working during a migration. A system that has issued secure iCLASS Seos cards but still accepts 125 kHz HID Prox or iCLASS legacy is only as strong as that weakest enabled technology, and an attacker will target it, not the Seos credential.

> [!FLAG] Multi-technology readers accept the weakest enabled credential (e.g. 125 kHz Prox or iCLASS legacy alongside Seos): this is the standard migration posture of HID multiCLASS/OSDP readers and the core downgrade risk, but it is asserted here from general access-control practice rather than a single cited source. Cite the specific reader configuration guide (or capture a reader that demonstrably accepts a legacy credential) before promotion.

## Procedure

All read steps below energise a tag or interrogate a reader's field. Run them only against credentials, readers and systems you own or are explicitly authorised to test, on your own equipment, and keep test credentials in a controlled set (a shielded pouch or bag for the UHF far-field read in particular, so you do not interrogate bystanders' tags).

1. **Collect the profile before the antenna.** Record the reader make/model and part number (printed or on a label), the credential's printed markings, form factor and any artwork, and the system's own documentation (what was specified and issued). A multiCLASS/OSDP reader part number and an "iCLASS SE" or "Seos" marking already narrow the generation [garcia2012iclass].

2. **Identify the LF band.** Place the credential on the Proxmark LF antenna and autodetect:
   ```
   pm3 --> lf search
   ```
   A 125 kHz tag reports its standard and decoded ID, for example `Valid EM410x ID found!` or `Valid HID Prox ID found!` with the facility/card number. For an HID Prox card, read the Wiegand detail explicitly:
   ```
   pm3 --> lf hid read
   ```
   "No known 125/134 kHz tags found" means it is not an LF credential; move to HF. [pm3-iceman]

3. **Identify the HF band and chip family.** Place the credential on the HF antenna and fingerprint it:
   ```
   pm3 --> hf search
   ```
   This reports the standard and a chip guess (MIFARE Classic 1K/4K, Ultralight, NTAG21x, DESFire, iCLASS, ISO 15693) with the UID, SAK and ATQA. Record the chip family, not just the standard, so a MIFARE-compatible clone chip is caught [teuwen2024][pm3-iceman].

4. **Profile an iCLASS credential's generation (only if step 3 reports iCLASS).** Read the card configuration:
   ```
   pm3 --> hf iclass info
   ```
   The output reports the card's configuration block, applications and whether it presents as a legacy, SE or SR/Seos profile. Legacy routes to the iCLASS key-recovery path [garcia2012iclass][meriac2010iclass]; an SE/Seos (SIO/AES) profile does not, and should be recorded as the stronger generation. Do not attempt `hf iclass dump` or any key recovery at this identification step. [pm3-iceman]

5. **Identify a UHF RAIN/EPC Gen2 tag.** The Proxmark does not cover UHF; use the Flipper Zero with the YRM100 (M100) module and the UHF RFID app. With the tag inside a shielded pouch to avoid reading others, run a read and record the EPC and TID the tag backscatters, and note that it is presented with no authentication by default [flipper-uhf][gs1gen2].

6. **Record the downgrade posture.** List every credential technology the deployment's readers still accept (from steps 1 to 5 and the reader documentation), and mark the weakest enabled one as the effective attack surface. A system issuing Seos but still accepting Prox or iCLASS legacy is recorded as exposed to that legacy path [garcia2012iclass][meriac2010iclass].

   (Pocket alternative for steps 2 to 4: a ChameleonUltra driven from the ChameleonUltra GUI reads and fingerprints HF and LF credentials when no Proxmark is to hand.)

## Field case

An illustrative multi-technology badge assessment (values below are placeholders to be filled from a real, authorised engagement; do not treat them as captured data):

- Reader label: [FILL: reader make/model/part number, e.g. an HID multiCLASS SE part number].
- `lf search` result: [FILL: e.g. "Valid HID Prox ID found!" with the facility/card number, or "No known 125/134 kHz tags found"].
- `hf search` result: [FILL: standard + chip guess + UID/SAK/ATQA].
- `hf iclass info` profile: [FILL: legacy vs SE vs SR/Seos as reported].
- UHF read (if any): [FILL: EPC and TID read through the YRM100, or "no UHF tag present"].

The finding is the shape, not the numbers: if the same badge answers on 125 kHz as HID Prox and on 13.56 MHz as iCLASS Seos, the Seos credential is strong but the reader almost certainly still honours the Prox number, so the practical attack surface is the LF Prox clone, not the Seos card [garcia2012iclass]. Equally, an `hf search` that returns a MIFARE Classic 1K must be confirmed to the chip family, because a MIFARE-compatible clone on affected Fudan silicon changes the exposure entirely [teuwen2024]. Record which technologies are present and which the readers accept; that profile drives RFSAM-RFID-SP-01 (hands-on carrier/chip fingerprint), RFSAM-RFID-CR-01 (Crypto1) and RFSAM-RFID-AT-01 (clone/emulate/relay).

## Remediation

This is an identification and profiling control; its finding is "what credential technologies are deployed, which generation, and which legacy path is still reachable." Remediation is about closing the downgrade and retiring the weak generations once they are known.

- **Developer (credential/chip choice):** specify AES-based credentials (iCLASS Seos, DESFire EV2/EV3, or equivalent) and never make an access decision on a plaintext identifier (LF Prox number, a UID, or a UHF EPC), all of which are read and cloned at this very step [garcia2012iclass][teuwen2024][gs1gen2]. Treat iCLASS legacy and MIFARE Classic / MIFARE-compatible clones as broken credential classes, not as options.
- **Integrator (system design):** on multi-technology readers, disable every credential technology the deployment does not actually require, so the reader does not silently accept a 125 kHz Prox or iCLASS legacy card alongside the secure one. Bind the access decision to cryptographic mutual authentication with diversified per-card keys, not to the card number the reader prints in the clear. For UHF item tags that gate anything, do not rely on the EPC as an identity.
- **Operator (monitoring/lifecycle):** inventory the credential families actually in the field (this control is that inventory tool), plan the migration off LF Prox, iCLASS legacy and MIFARE Classic, and during the migration window track which readers still accept a legacy credential so the downgrade window is time-boxed and audited. Frame any chip/CVE corpus as representative and check current HID and NXP advisories, since credential generations and their known weaknesses date quickly.
