---
id: RFSAM-RFID-AP-01
title: Assess trust in card-resident application data
protocol: RFID
layer: AP
criticality: high
applicability:
  - MIFARE Classic transit / stored-value cards
  - Closed-loop purse and ticketing cards
  - Access-control cards carrying rights/flags on the card
  - MIFARE Ultralight / NTAG application data
deferred: false
objective: >-
  Determine whether the application data a credential carries on the card
  itself (stored value or ride count, access rights or group/expiry flags,
  personal data) is trusted by the backend without a server-side integrity
  check, so that a recovered dump can be read for disclosure, tampered to forge
  value or rights, or rolled back to a pre-spend state, independently of simple
  identity cloning.
intro: >-
  Above the bytes sits the application: the stored value, access rights, flags
  and personal data that a card asserts. Once a dump is readable (via
  RFSAM-RFID-CR-01, or because the data sits on an unprotected tag), the
  question is no longer whether the identity can be copied but whether the
  system trusts what the card says about itself. Where value or entitlement is
  held on the card and reconciled against the card rather than a server-side
  ledger, it can be forged, raised or rolled back.
prerequisites:
  hardware:
    - 'A Proxmark3 (Iceman firmware) to read, dump, modify and write back individual blocks and to restore a saved dump'
    - 'Alternatively a libnfc-driven PN532 / ACR122U reader for reading and writing HF MIFARE Classic blocks'
    - 'A target card you own or are explicitly authorised to test, plus the sector keys for it (from RFSAM-RFID-CR-01) or an unprotected tag'
  software:
    - 'pm3 client (Iceman): hf mf dump / rdbl / wrbl / restore / view, to read, edit and write back application blocks'
    - 'mfdread, to parse a MIFARE Classic dump into per-sector data, keys A/B and access-condition bits so application fields and value blocks are legible'
  signal:
    freq: 'HF 13.56 MHz (ISO/IEC 14443-A), near-field, magnetically coupled; no far-field radiation to survey'
    bandwidth: 'Subcarrier load modulation at 847.5 kHz (fc/16); ~106 kbit/s baseline data rate'
    modulation: 'ISO/IEC 14443-A load modulation; this control operates on the decoded application payload, not the air interface'
  skill: intermediate
attacks:
  - name: Offline stored-value forgery and rollback
    refs:
      - koninggans2008practical
      - anderson2008subway
    impact: >-
      A card that holds value, credit or a ride count in its own memory can have
      that value raised, reset or rolled back to a pre-spend state, because the
      system reconciles against the card rather than a server-side balance of
      record.
    preconditions: >-
      The application stores value on the card (transit stored-value, a
      closed-loop purse) and the sector keys are recoverable (RFSAM-RFID-CR-01)
      or absent; the backend trusts the card-resident value with no online
      ledger to contradict it.
    summary: >-
      With read and write of memory established, the value block (or a saved
      pre-spend dump) is edited or restored, and the terminal accepts the
      forged balance; demonstrated against the MIFARE Classic CharlieCard and
      noted in principle for the OV-chipkaart-class attack.
  - name: Access-rights and entitlement tampering
    refs:
      - koninggans2008practical
    impact: >-
      Application fields that encode an access level, group membership, expiry
      date or feature flag can be edited in the dump and written back,
      escalating privilege or extending validity where the reader trusts
      card-asserted rights.
    preconditions: >-
      The access or entitlement decision reads data stored on the card, the
      keys are recoverable (RFSAM-RFID-CR-01), and no server-side authorisation
      overrides the card-resident value.
    summary: >-
      Once arbitrary memory blocks can be modified, any application field the
      system trusts (rights, group, expiry) is forgeable; the attack is on the
      meaning of the data, not on copying the identity.
  - name: Application-data disclosure (privacy)
    refs:
      - garcia2009pickpocket
      - koninggans2008practical
    impact: >-
      Personal or sensitive application data on the card (identifiers, names,
      history, value) is read in full from a recovered dump, a privacy exposure
      independent of whether the credential is ever cloned.
    preconditions: >-
      The card carries personal or application data that becomes readable once
      the sector keys are held, or that sits on an unprotected tag/sector.
    summary: >-
      Reading any sector of the card (once one key per sector is known) exposes
      whatever the application stored there; mfdread renders the dump into
      legible fields.
references:
  - key: koninggans2008practical
    title: A Practical Attack on the MIFARE Classic
    authors: 'G. de Koning Gans, J. Hoepman, F. D. Garcia'
    venue: 'CARDIS 2008 (Springer LNCS 5189) / arXiv 0803.2285'
    year: 2008
    url: 'https://arxiv.org/abs/0803.2285'
    type: paper
  - key: anderson2008subway
    title: "The Anatomy of a Subway Hack: Breaking Crypto RFID's and Magstripes of Ticketing Systems"
    authors: 'Z. Anderson, R. J. Ryan, A. Chiesa'
    venue: DEF CON 16
    year: 2008
    url: 'https://www.defcon.org/images/defcon-16/dc16-presentations/defcon-16-anderson-ryan-chiesa.pdf'
    type: talk
  - key: garcia2009pickpocket
    title: Wirelessly Pickpocketing a Mifare Classic Card
    authors: 'F. D. Garcia, P. van Rossum, R. Verdult, R. Wichers Schreur'
    venue: 'IEEE Symposium on Security and Privacy (S&P) 2009, pp. 3 to 15'
    year: 2009
    url: 'https://doi.org/10.1109/SP.2009.6'
    type: paper
  - key: mfdread
    title: 'mfdread: MIFARE Classic dump parser (per-sector data, keys, access bits)'
    authors: 'A. Shipulin (zhovner)'
    venue: GitHub
    year: 2024
    url: 'https://github.com/zhovner/mfdread'
    type: tool
  - key: pm3-iceman
    title: 'Proxmark3 (Iceman fork): RfidResearchGroup/proxmark3, client command reference (hf mf rdbl/wrbl/restore/view)'
    authors: RFID Research Group (Iceman)
    venue: GitHub
    year: 2026
    url: 'https://github.com/RfidResearchGroup/proxmark3/blob/master/doc/commands.md'
    type: tool
tools:
  - pm3-client
  - mfdread
bsam: []
resources:
  - RFSAM-RES-13
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---
## Mechanism

The earlier RFID controls answer "what is this credential" (RFSAM-RFID-IG-01, RFSAM-RFID-SP-01), "can its keys be recovered" (RFSAM-RFID-CR-01) and "can the identity be cloned, emulated or relayed" (RFSAM-RFID-AT-01). This control asks a different question: does the system trust the application data the card carries about itself, the stored value, the access rights, the flags and the personal data, and can that data be read, forged or rolled back once the dump is in hand.

The enabling primitive is read and write of memory. The 2008 dismantling of MIFARE Classic established not only key recovery but arbitrary memory access: with one known key per sector, an attacker can read any sector of the card, and, as de Koning Gans, Hoepman and Garcia put it, the same holds for modifying memory blocks [koninggans2008practical]. So the application payload is not merely exposed; it is writable. Everything below follows from that.

**Stored value held on the card.** Many closed-loop transit and purse systems store the balance, credit or ride count in the card's own memory and reconcile against the card at the gate, with the backend acting as a loose or delayed ledger rather than an authoritative one. MIFARE Classic defines a value-block format for exactly this (a 4-byte value stored redundantly with its inverse and a block address), and the Proxmark can read, write and restore these blocks directly [pm3-iceman]. Where the gate trusts the card-resident value, three manipulations follow: raise the value by editing the value block and writing it back; reset it to a maximum; or, most simply, save a dump before spending and restore that pre-spend dump afterwards, rolling the balance back to what it was. The MIT analysis of the Boston CharlieCard (a MIFARE Classic fare card) demonstrated attacks that broke the card and its stored-value model, alongside the magstripe CharlieTicket, and became the MBTA v. Anderson case when the talk was briefly enjoined [anderson2008subway].

> [!FLAG] CharlieCard stored-value detail (anderson2008subway): the DEF CON 16 slides PDF at the cited defcon.org URL could not be opened directly during research (the connection reset repeatedly); the title, authors, year and the fact that it demonstrated attacks against the MIFARE Classic CharlieCard and the magstripe CharlieTicket were confirmed from the MBTA v. Anderson case record, and the specific "value stored on the card, readable and overwritable" point from the students' associated class report. Confirm the exact stored-value claim against the slides before promotion.

**Access rights and entitlement on the card.** The same read/write primitive applies to any application field the system trusts: an access level or group byte, an expiry date, a feature flag, a door/zone bitmap. If the reader or backend reads that field off the card and acts on it without an independent check, editing the dump and writing it back forges the entitlement, a privilege escalation or validity extension that has nothing to do with cloning the identity [koninggans2008practical].

**Disclosure and privacy.** Independently of any tampering, reading the card exposes whatever the application stored. Garcia, van Rossum, Verdult and Wichers Schreur showed the full contents of a MIFARE Classic card can be recovered wirelessly in minutes [garcia2009pickpocket], so personal identifiers, names, travel history or value held on the card are a privacy exposure in their own right. A dump parser such as mfdread renders the raw blocks into legible per-sector fields, keys and access bits, which is how an assessor reads the application structure out of the capture [mfdread].

This control verifies the defender-side question behind all three: is any value, right or sensitive datum trusted on the card itself, with no authoritative server-side copy to contradict a forged or rolled-back card.

## Procedure

> Every step that writes to or restores a card alters live application data. Run them only against cards you own or are explicitly authorised to test, on your own equipment, keeping the card under your physical control. Modify value or rights only on test credentials in a system you are permitted to assess, never against a production fare or access backend without written authorisation.

1. **Obtain a dump and the sector keys.** This control starts from a readable card: recover the keys and dump per RFSAM-RFID-CR-01, producing the key file and dump (for example `hf-mf-<UID>-key.bin` and `hf-mf-<UID>-dump.bin`). On an unprotected tag or sector, read it directly. Keep the first dump untouched as the reference state.
   ```
   pm3 --> hf mf dump
   ```
   Expected: `hf-mf-<UID>-dump.bin` (and key file) written; this is the baseline application state.

2. **Parse the dump into application structure.** Render the raw blocks into legible fields so value blocks and application data are identifiable [mfdread]:
   ```
   python3 mfdread.py hf-mf-<UID>-dump.bin
   ```
   Expected: per-sector data with keys A/B and access-condition bits. Note which blocks hold non-zero application data versus blank/default sectors, and flag any block whose layout matches the MIFARE value-block format (a 4-byte value, its one's complement, the value again, then a 1-byte address repeated with its complement). Cross-check inline with the Proxmark view:
   ```
   pm3 --> hf mf view -f hf-mf-<UID>-dump.bin
   ```

3. **Classify the trust model before touching anything.** Decide, from documentation and observed behaviour, whether the system treats the card as the ledger (card-resident value/rights reconciled at the gate) or as a token pointing at a server-side record. Only the former is in scope for forgery and rollback. Record this as the primary finding; a system with an authoritative server-side ledger resists the steps below even though the data is readable.

4. **Read a candidate application block.** Read the block you intend to test (a value block, or a rights/expiry field) so you have its exact current contents:
   ```
   pm3 --> hf mf rdbl --blk 4 -k FFFFFFFFFFFF
   ```
   Expected: the 16 raw bytes of the block. Preserve them verbatim; they are the value to restore afterwards.

5. **Test tamper: write a modified block back.** On your authorised test card, edit the field (raise a value, change a rights byte, extend an expiry) and write the modified 16 bytes back [pm3-iceman]:
   ```
   pm3 --> hf mf wrbl --blk 4 -k FFFFFFFFFFFF -d <32-hex-modified-block>
   ```
   Expected: `Write ( ok )`. Re-read with `hf mf rdbl` to confirm, then present the card to the test reader/gate and record whether the forged value or right is accepted.

6. **Test rollback (stored value).** Restore the untouched baseline dump from step 1 after a spend, returning the card to its pre-spend state [pm3-iceman]:
   ```
   pm3 --> hf mf restore --1k --uid <uid> -k hf-mf-<UID>-key.bin -f hf-mf-<UID>-dump.bin
   ```
   Expected: each block writes back; the card now presents the earlier balance. Record whether the gate accepts the restored value or detects the discrepancy against a backend.

7. **Record what the backend checked.** For each accepted manipulation, note whether anything resisted it: a server-side balance of record, a cryptographic MAC/signature over the application data that the card cannot forge, anti-passback or velocity/anomaly detection, or a transaction counter the backend reconciles. The presence or absence of these is the control's deliverable.

## Field case

A representative closed-loop stored-value assessment (authorised, own card and a permitted test gate). The values below are placeholders to be filled from a real engagement; do not treat them as captured data.

- Card: MIFARE Classic 1K, keys recovered per RFSAM-RFID-CR-01. `mfdread` on the dump showed the application data confined to one sector, with a block matching the value-block format.
- Candidate value block (as read with `hf mf rdbl`): [FILL: 16 raw bytes], decoded as a stored value of [FILL: amount/units].
- After editing and `hf mf wrbl`, the re-read block showed [FILL: new value]; presenting the card to the test gate: [FILL: accepted? / rejected and on what basis].
- Rollback test: a pre-spend dump restored with `hf mf restore` after a [FILL: amount] spend returned the balance to [FILL: pre-spend value]; the gate [FILL: accepted the restored balance / flagged a discrepancy].
- Backend defences observed: [FILL: server-side ledger present? MAC over value? anti-passback / velocity detection? transaction counter reconciled?].

The decisive question is the same in every variant: does the system hold an authoritative record anywhere other than the card. Where it does not, the value block is a number the holder controls, and raise, reset and rollback all succeed; where the backend reconciles against a server-side ledger or verifies a MAC it issued over the application data, the readable dump is still a privacy exposure but the forgery fails. The CharlieCard analysis is the canonical public example of the former against a MIFARE Classic fare card [anderson2008subway], and the read-and-modify-memory primitive it relied on is the one dismantled in the MIFARE Classic literature [koninggans2008practical][garcia2009pickpocket].

Note: the manipulation shapes above are a representative composite of well-documented MIFARE Classic stored-value behaviour, not a single logged engagement; the bracketed values are intentionally unmeasured placeholders to be filled from a specific authorised test. Do not cite them as a measured finding.

## Remediation

Layered, in order of effectiveness against this control:

- **Developer (data model / credential).** Do not make the card the authoritative store of value or rights. Keep the balance and entitlements in a server-side ledger and treat the card as a token that points at that record, not as the record itself. Where offline operation forces data onto the card, protect its integrity with a cryptographic MAC or signature issued by a key the card and holder cannot extract (a SAM-held diversified key over the application data, or a credential such as MIFARE DESFire EV2/EV3 with authenticated, integrity-protected files), so an edited or rolled-back block fails verification. Note that this binds the data's integrity; it does not help if the system still simply trusts whatever the card asserts.
- **Integrator (reader / backend).** Reconcile every transaction against the authoritative record rather than the card: verify the MAC over application data, maintain and check a monotonic transaction counter so a restored pre-spend dump is detected as a replay, and reject a card whose on-card value disagrees with the backend. Never grant access or value on a plaintext card field that carries no integrity protection.
- **Operator (deployment / monitoring).** Treat all card-resident application data as untrusted input. Add anti-passback, impossible-travel/velocity and value-anomaly detection so a forged balance or an entitlement that jumps is flagged, and alert on cards whose on-card state repeatedly contradicts the backend. Where a legacy system genuinely reconciles against the card, assume stored value and rights are forgeable and prioritise moving the authoritative state server-side.
