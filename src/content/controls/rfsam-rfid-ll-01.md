---
id: RFSAM-RFID-LL-01
title: Read and dump tag memory with no cryptographic barrier
protocol: RFID
layer: LL
criticality: medium
applicability:
  - LF 125/134 kHz read-only IDs (EM4100/EM4102, HID Prox, Indala)
  - MIFARE Ultralight / NTAG21x (ISO/IEC 14443-A, NFC Forum Type 2)
  - ISO/IEC 15693 vicinity cards (iCODE and compatibles)
  - "ISO/IEC 14443 anticollision (UID disclosure, any HF tag)"
deferred: false
objective: >-
  Determine whether a credential's UID and memory contents can be read and
  dumped off the air at the link layer with no cryptographic barrier (the
  no-crypto tag classes: LF read-only IDs, MIFARE Ultralight/NTAG Type 2 and
  ISO/IEC 15693 vicinity cards), and whether its user pages are write-protected
  by lock bits or a password or are openly rewritable, so the assessment knows
  whether a full verbatim copy, and direct tampering, is possible before any
  crypto or cloning step.
intro: >-
  A large class of RFID/NFC credentials has nothing to break at the link layer:
  the UID is transmitted in clear during anticollision, and MIFARE
  Ultralight/NTAG and ISO/IEC 15693 memory is read with a bare READ command and
  no authentication. For these tags the dump is the compromise, a verbatim
  UID plus memory image that feeds cloning (RFSAM-RFID-AT-01), and where lock
  bits and passwords are left at their factory defaults the same pages can be
  rewritten in place.
prerequisites:
  hardware:
    - 'A Proxmark3 (LF+HF, the reference reader/dumper for both bands), or a ChameleonUltra / BomberCat (HF, pocket read)'
    - 'Alternatively a libnfc-driven PN532 / ACR122U USB reader for HF ISO/IEC 14443-A read and dump'
  software:
    - 'Proxmark3 client (pm3, Iceman fork): hf search, hf 14a info, hf mfu info/dump, hf 15 info/dump, lf search; libnfc (nfc-list, nfc-mfultralight) for a PN532/ACR122U; ChameleonUltra GUI for a pocket read'
  signal:
    freq: 'LF 125/134 kHz, HF 13.56 MHz'
    bandwidth: 'Near-field, magnetically coupled, no far-field channel; reads are centimetres by design'
    modulation: 'LF: ASK/OOK or FSK load modulation. HF: ASK load modulation (ISO/IEC 14443-A/B) or the ISO/IEC 15693 vicinity air interface'
  skill: beginner
attacks:
  - name: Unauthenticated memory read of Type 2 and vicinity tags
    refs:
      - ntag-datasheet
      - iso15693-1
      - pm3-iceman
    impact: >-
      The full user memory and any NDEF content of a MIFARE Ultralight/NTAG
      (Type 2) or ISO/IEC 15693 tag is read off the air with no key, so a
      complete byte-for-byte image of the credential is captured in one command.
    preconditions: >-
      The tag is a Type 2 (MIFARE Ultralight/NTAG) or ISO/IEC 15693 credential
      whose optional password protection (NTAG AUTH0/PWD) is not configured over
      the pages of interest, the common default on access tokens and tickets.
    summary: >-
      Type 2 tags serve all memory reads in their unauthenticated ACTIVE state
      (the AUTHENTICATED state is entered only after an optional PWD_AUTH), and
      ISO/IEC 15693 exposes an inventory plus read-single-block interface, so the
      memory image is dumped with no cryptanalysis.
  - name: UID disclosure and verbatim capture via anticollision
    refs:
      - ntag-datasheet
      - pm3-iceman
    impact: >-
      The UID is read in clear during the anticollision exchange of every
      ISO/IEC 14443 (and 15693) tag, enabling silent tracking of a population and
      seeding a UID-only clone for readers that trust the card number as identity.
    preconditions: >-
      Any ISO/IEC 14443 or 15693 tag in the reader's field; the UID is
      transmitted during anticollision by design, before and independent of any
      authentication.
    summary: >-
      Anticollision (ISO/IEC 14443-3) always transmits the UID in the clear, so
      the identifier the access decision may rest on is captured passively, with
      no secret recovered.
  - name: Open rewrite of unlocked pages (tamper and rollback)
    refs:
      - ntag-datasheet
      - pm3-iceman
    impact: >-
      Where a Type 2 tag's static and dynamic lock bits and password are left at
      their factory defaults, any reader can WRITE its user pages, counters and
      capability container, so NDEF content can be tampered and a saved earlier
      state (value or counter) rewritten in place.
    preconditions: >-
      A MIFARE Ultralight/NTAG tag whose lock bits (default 00 00h, unlocked) and
      password are not configured, so the pages accept an unauthenticated WRITE.
    summary: >-
      The same no-authentication link layer that serves reads also serves writes
      until lock bits or a password are set, so unprotected Type 2 tags are
      directly rewritable, not merely readable.
references:
  - key: ntag-datasheet
    title: 'NTAG213/215/216: NFC Forum Type 2 Tag compliant IC with 144/504/888 bytes user memory (data sheet 265332, rev 3.2)'
    authors: NXP Semiconductors
    venue: NXP Semiconductors
    year: 2015
    url: 'https://www.nxp.com/docs/en/data-sheet/NTAG213_215_216.pdf'
    type: spec
  - key: iso14443-3
    title: 'ISO/IEC 14443-3: Cards and security devices for personal identification: Contactless proximity objects: Part 3: Initialization and anticollision'
    venue: ISO/IEC
    year: 2018
    url: 'https://www.iso.org/standard/73599.html'
    type: standard
  - key: iso15693-1
    title: 'ISO/IEC 15693-1:2018: Cards and security devices for personal identification: Contactless vicinity objects: Part 1: Physical characteristics'
    venue: ISO/IEC
    year: 2018
    url: 'https://www.iso.org/standard/70837.html'
    type: standard
  - key: pm3-iceman
    title: 'Proxmark3 (Iceman fork): RfidResearchGroup/proxmark3, client command reference (hf search, hf mfu, hf 15, lf search)'
    authors: RFID Research Group (Iceman)
    venue: GitHub
    year: 2026
    url: 'https://github.com/RfidResearchGroup/proxmark3/blob/master/doc/commands.md'
    type: tool
  - key: libnfc-tool
    title: 'libnfc: platform-independent NFC library (nfc-list, nfc-mfultralight)'
    authors: nfc-tools
    venue: GitHub
    year: 2025
    url: 'https://github.com/nfc-tools/libnfc'
    type: tool
tools:
  - pm3-client
  - libnfc
  - acr122u
  - chameleon-ultra-gui
  - bombercat
bsam: []
resources:
  - RFSAM-RES-13
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

RFSAM-RFID-SP-01 identifies what a credential is and RFSAM-RFID-CR-01 breaks the Crypto1 cipher on MIFARE Classic. This control covers the step between them that the Wayfinder places at the link layer: reading and dumping the tag's actual data off the reader. The finding it records is that for a large, common class of credentials there is nothing cryptographic to break at this layer at all, so the dump itself is the compromise.

The link layer leaks the UID unconditionally. ISO/IEC 14443 (and ISO/IEC 15693) select a tag through an anticollision exchange that transmits the UID in the clear, before and independent of any authentication [iso14443-3]. The NTAG21x UID (a 7-byte serial number programmed into the first nine bytes of memory) is defined "in accordance with ISO/IEC 14443-3" and is read during the anticollision phase [ntag-datasheet]. So the identifier that a weak access system may trust as identity is captured passively, with no secret recovered, and a population of tags can be tracked by UID alone.

> [!FLAG] UID transmitted in clear during ISO/IEC 14443-3 anticollision: the primary standard page (iso.org) is behind anti-bot protection and could not be opened directly during research. The specific claim is corroborated by the NXP NTAG datasheet (UID defined "in accordance with ISO/IEC 14443-3", read in the anticollision phase) [ntag-datasheet]; confirm the exact part and edition against the ISO/IEC 14443-3 text before promotion.

Above the UID, three tag classes carry no per-block cryptography:

- **LF read-only IDs (EM4100/EM4102, HID Prox, Indala).** These present a fixed card number with little or no cryptography; the raw ID is read straight off the carrier with a single command [pm3-iceman]. There is no key to recover, which is why RFSAM-RFID-CR-01 explicitly puts LF tags out of scope for the Crypto1 attacks.
- **MIFARE Ultralight and NTAG21x (ISO/IEC 14443-A, NFC Forum Type 2).** The datasheet is explicit that all memory operations run in the unauthenticated ACTIVE state, and the AUTHENTICATED state (in which "all operations on memory pages, which are configured as password verification protected, can be accessed") is entered only after a successful PWD_AUTH command [ntag-datasheet]. Password protection is optional and covers only the pages above the configured AUTH0 pointer; on access tokens and single-use tickets it is frequently left unset, so a bare READ returns the full user memory and any NDEF content.
- **ISO/IEC 15693 vicinity cards (iCODE and compatibles).** The vicinity air interface exposes an inventory plus read-single-block interface, so the readable blocks are dumped with no authentication by default [iso15693-1][pm3-iceman].

The same no-authentication link layer that serves reads also serves writes. On a Type 2 tag the static and dynamic lock bytes have a factory default of 00 00h (fully unlocked), and write protection exists only once those lock bits are set or a password is configured [ntag-datasheet]. Until then any reader can WRITE the user pages, the capability container and the one-way counter, so an unprotected Ultralight/NTAG is directly tamperable: NDEF records can be rewritten, and a saved earlier memory state (a value or counter) can be written back in place. This is the integrity half of the link-layer exposure, distinct from the confidentiality half (the read/dump above).

For a Crypto1-protected MIFARE Classic the same pm3/libnfc dump commands apply, but only "as far as the keys you hold allow": dumping those sectors consumes the keys recovered at RFSAM-RFID-CR-01 and is covered there. The distinct link-layer finding of this control is the no-crypto class, where the dump needs no key at all, and the clone or tamper that follows (RFSAM-RFID-AT-01) is gated only by whether the reader trusts the card data and the UID.

## Procedure

All steps below energise a tag in the reader's field and, in step 5, write to it. Run them only against credentials you own or are explicitly authorised to test, on your own reader, and keep test tokens in a controlled set (a shielded pouch) so you do not interrogate or alter bystanders' cards. Do not run the write step (step 5) against any credential you do not own.

1. **Capture the UID off anticollision.** Place the HF card on the antenna and read the link-layer identity:
   ```
   pm3 --> hf 14a info
   ```
   Expected: the UID, ATQA, SAK and a chip guess, read from the anticollision exchange with no authentication. Record the UID and its length (4-byte vs 7-byte); for a UID-only access system this value alone is the clonable identity [pm3-iceman][iso14443-3].

2. **Read an LF ID.** For a 125/134 kHz credential, read the raw card number:
   ```
   pm3 --> lf search
   pm3 --> lf em 410x read
   ```
   Expected: `Valid EM410x ID found!` with the 40-bit ID, or `Valid HID Prox ID found!` with the facility/card number. No key is involved; the number read here is the whole credential [pm3-iceman].

3. **Dump a Type 2 tag (MIFARE Ultralight / NTAG).** Fingerprint, then dump the memory with no key:
   ```
   pm3 --> hf mfu info
   pm3 --> hf mfu dump
   ```
   Expected: `hf mfu info` reports the tag type (e.g. NTAG215), the version/signature and the AUTH0/lock configuration; `hf mfu dump` writes every readable page to `hf-mfu-<UID>-dump.bin`. If `info` shows AUTH0 at its default (protection effectively off), the complete user memory and NDEF content dump with no PWD_AUTH [ntag-datasheet]. A libnfc PN532/ACR122U reader does the same HF dump without a Proxmark:
   ```
   nfc-list
   nfc-mfultralight r dump.mfd
   ```
   [libnfc-tool]

4. **Dump an ISO/IEC 15693 vicinity card.** For a 13.56 MHz vicinity tag:
   ```
   pm3 --> hf 15 info
   pm3 --> hf 15 dump
   ```
   Expected: the UID and block count, then the readable blocks dumped with no authentication [iso15693-1][pm3-iceman].

5. **Test write protection (authorised, own tag only).** Confirm whether the Type 2 tag's pages are actually locked. Read the lock/configuration state and, on a tag you own, attempt a single-page write to an unused user page and read it back:
   ```
   pm3 --> hf mfu info
   pm3 --> hf mfu wrbl -b <page> -d <4 hex bytes>
   pm3 --> hf mfu rdbl -b <page>
   ```
   Expected: if the static/dynamic lock bytes are at their default 00 00h and no password is set, the write succeeds and the read-back shows the new bytes, demonstrating that the tag is openly rewritable, not merely readable [ntag-datasheet]. If the write is refused, the lock bits or a password are in force; record which. (A pocket alternative for steps 1 to 4: a ChameleonUltra GUI or BomberCat HF read when no Proxmark is to hand.)

## Field case

An illustrative read of an authorised, own NTAG215 access token (values below are placeholders to be filled from a real, authorised engagement; do not treat them as captured data):

- `hf 14a info` UID / ATQA / SAK: [FILL: e.g. 7-byte UID, ATQA 0044, SAK 00].
- `hf mfu info` tag type and protection: [FILL: e.g. "NTAG215", AUTH0 at default, lock bytes 00 00h].
- `hf mfu dump` output file and size: [FILL: e.g. hf-mfu-<UID>-dump.bin, 540 bytes].
- NDEF / user content read: [FILL: decoded NDEF record or raw user pages, recorded verbatim].
- Write test (step 5, own tag): [FILL: write to page N accepted/refused, read-back bytes].

The finding is the shape, not the numbers: if `hf mfu info` reports AUTH0 at its default and the lock bytes at 00 00h, a bare `hf mfu dump` returns the entire token image with no key, and the step-5 write succeeds, so the token offers neither confidentiality nor integrity at the link layer. The captured UID plus memory image is sufficient to clone the token (RFSAM-RFID-AT-01), and the accepted write shows the content can be tampered or a prior state rolled back in place. Had the same token answered as MIFARE Classic, the dump would instead depend on the Crypto1 keys recovered at RFSAM-RFID-CR-01; had it answered as DESFire, there is no unauthenticated read to perform and this control records that the link layer is closed.

The LF counterpart is starker still: an EM4100 or HID Prox badge returns its entire credential (a fixed card number) from a single `lf search`, with nothing to authenticate and nothing to decrypt, so the read at step 2 is already the whole credential.

## Remediation

This is a link-layer read/dump control; its finding is "can the UID and memory be captured, and the pages rewritten, with no cryptographic barrier." Remediation is about ensuring the credential's security never rests on data that is read (and often written) in the clear at this layer.

- **Developer (credential/chip choice):** do not store a security decision, or any data whose integrity matters, in the openly readable and writable memory of a Type 2 (MIFARE Ultralight/NTAG) or ISO/IEC 15693 tag, and never treat a UID or an LF card number as a secret, all are captured at this step with no key [ntag-datasheet][iso14443-3]. Where a tag must hold value or state, use a credential with authenticated, integrity-protected memory (MIFARE DESFire EV2/EV3 with AES, or equivalent), not an unauthenticated Type 2 tag.
- **Integrator (system design):** if an Ultralight/NTAG or ISO/IEC 15693 tag is used at all, set its lock bits and configure its password (NTAG AUTH0/PWD) over every page that must not change, so the factory-default open-write state is closed; verify with step 5 that a write is actually refused. Bind the access or value decision to a server-side check (an authenticated backend record keyed to the credential), not to the tag's self-asserted content, since that content is both readable and, until locked, writable at the link layer.
- **Operator (monitoring/lifecycle):** inventory which deployed tokens are no-crypto classes (this control is that inventory tool), and treat their UID and memory as public and forgeable. Where value or access rests on such a token, add backend anti-passback, duplicate-UID and anomaly detection so a cloned or rolled-back token is caught in use, and prioritise migration off unauthenticated Type 2 and LF credentials. Frame any chip corpus as representative and check current NXP advisories, since tag families and their defaults date quickly.
