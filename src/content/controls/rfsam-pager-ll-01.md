---
id: RFSAM-PAGER-LL-01
title: Decode POCSAG and FLEX pages
protocol: PAGER
layer: LL
criticality: medium
applicability:
  - POCSAG
  - FLEX
  - ReFLEX
deferred: false
objective: >-
  Determine whether paging traffic on a known channel can be passively decoded
  into its link-layer fields (the pager address / capcode, the function bits, and
  the numeric or alphanumeric payload), demonstrating that standard POCSAG and
  FLEX carry no authentication and no encryption and that every page on the
  channel is readable in cleartext by any receiver in range.
intro: >-
  Standard paging has no security on the air: POCSAG and FLEX frames carry no
  authentication and no encryption, so a receiver that FM demodulates the channel
  and slices the FSK recovers every page in cleartext, address and message alike.
  This Link-layer control verifies that exposure by decoding the framing. It is
  LEGALLY SENSITIVE: in many jurisdictions receiving is tolerated but decoding or
  divulging the pages of others is an offence, so this control is written as a
  passive, receive-only check of your own or an explicitly authorised network, and
  it does not record or repeat third-party message content.
prerequisites:
  hardware:
    - 'A receive-only SDR covering the paging channel: an RTL-SDR V4 (or any RTL2832U dongle) is ample; the VHF/UHF paging bands are well within its range. No transmit capability is required or used.'
  software:
    - 'rtl_fm (from the rtl-sdr / librtlsdr utilities) to FM demodulate the channel, piped into multimon-ng running POCSAG and FLEX demods together. Alternatives: the gr-pocsag-decoder GNU Radio flowgraph (POCSAG only), PDW on Windows, or SDRangel built-in pager demods. gqrx or SDRangel for the waterfall survey.'
  signal:
    freq: 'A known narrowband paging channel in the VHF/UHF paging bands (commonly about 137 to 160 MHz and 929 to 932 MHz, with regional allocations on 450 to 470 MHz). Paging cannot be blind scanned: you must know the channel.'
    bandwidth: 'Narrowband FM, typically 12.5 or 25 kHz channel spacing (POCSAG roughly 4.5 kHz deviation)'
    modulation: 'Direct FSK on an FM carrier: POCSAG is 2 level FSK at 512, 1200 or 2400 bps; FLEX is 2 level FSK at 1600 bps and 4 level FSK at 3200 and 6400 bps'
  skill: intermediate
attacks:
  - name: Passive paging interception (cleartext content exposure)
    refs:
      - hilt2016leakingbeeps
    impact: >-
      Any receiver in range decodes every page on the channel in cleartext,
      exposing whatever the network broadcasts: in documented studies patient
      names and clinical details, dispatch locations, and industrial / SCADA
      telemetry alarms, with no proximity to the transmitter required.
    preconditions: >-
      Knowledge of the paging frequency and a receive-only SDR; no key, pairing or
      authentication exists because the standard carries none.
    summary: >-
      Because POCSAG and FLEX are unauthenticated and unencrypted, passively
      decoding the link layer reveals every address and message in cleartext, the
      representative "leaking beeps" exposure this control verifies.
references:
  - key: itu2016m584
    title: 'Recommendation ITU-R M.584: Codes and formats for radio paging'
    authors: ITU-R
    venue: International Telecommunication Union (Radiocommunication Sector)
    year: 1997
    url: 'https://www.itu.int/rec/R-REC-M.584/en'
    type: standard
  - key: hilt2016leakingbeeps
    title: 'Leaking Beeps: Unencrypted Pager Messages in the Healthcare Industry'
    authors: 'S. Hilt, P. Lin'
    venue: Trend Micro (TrendLabs Research Paper)
    year: 2016
    url: 'https://documents.trendmicro.com/assets/threat-reports/wp-leaking-beeps-healthcare.pdf'
    type: paper
  - key: multimonng
    title: 'multimon-ng: digital radio transmission decoder (POCSAG and FLEX)'
    authors: E. Oenal et al.
    venue: GitHub
    year: 2026
    url: 'https://github.com/EliasOenal/multimon-ng'
    type: tool
  - key: rtlsdr
    title: 'rtl-sdr (librtlsdr utilities, rtl_fm)'
    authors: Osmocom
    venue: GitHub / Osmocom
    year: 2026
    url: 'https://github.com/osmocom/rtl-sdr'
    type: tool
tools:
  - rtl-sdr-v4
  - rtl-sdr
  - multimon-ng
  - gr-pocsag-decoder
  - pdw
  - sdrangel
bsam: []
resources: []
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

Paging is a one-way broadcast carried as direct FSK on a narrowband FM carrier; the data is recovered by FM demodulating the channel and slicing the resulting audio for the FSK symbols, the same discriminator-tap technique the legacy scanner decoders used. Nothing above the bits protects the content: standard POCSAG and FLEX carry no authentication and no encryption, so there is no key, no cipher and no handshake on the air, and any receiver in range decodes every message on the channel in cleartext [hilt2016leakingbeeps]. The security finding at this layer is therefore the absence of security, and the practical consequence is content exposure: Trend Micro's "Leaking Beeps" studies showed a roughly USD 20 SDR dongle was enough to read unencrypted pages revealing patient names and clinical detail, dispatch information, and industrial telemetry, with no proximity to the transmitter required [hilt2016leakingbeeps].

**POCSAG framing.** POCSAG (standardised as CCIR / ITU-R Radiopaging Code No. 1 in Recommendation ITU-R M.584) structures the bitstream as a preamble followed by batches [itu2016m584]. Each batch is a synchronisation codeword followed by eight frames of two 32 bit codewords each, and the transmitter sends a preamble of alternating bits so the receiver can achieve bit and batch synchronisation before the first sync codeword. A codeword is either an address codeword or a message codeword, distinguished by its leading flag bit. An address codeword carries the pager address bits plus two function bits; a message codeword carries payload bits. The low-order part of the full address is encoded implicitly by which of the eight frames in the batch the address codeword appears in, which is why the usable capcode space is larger than the bits carried in a single codeword. Each codeword ends in error-correcting check bits and a parity bit, so the decoder corrects limited bit errors rather than relying on a clean channel.

> [!FLAG] POCSAG bit-level constants: the batch layout (one sync codeword plus eight two-codeword frames), the 32 bit codeword with a leading address/message flag, the two function bits, the frame-position-implied low address bits, and the BCH error-correcting check bits are the standard POCSAG structure described across the decoder implementations and the ITU-R M.584 family. The exact sync-codeword value and the precise BCH(31,21) generator were not re-read from the paywalled ITU text in this environment; confirm against ITU-R M.584 or the multimon-ng POCSAG source before promoting past draft.

**Capcode and function bits.** Each page is addressed to a capcode (also called a RIC, Radio Identity Code): the pager is programmed with one or more capcodes and acts on a page only when its capcode matches. The two function bits select one of four sub-addresses or message classes for that capcode (commonly mapped by operators to tone-only, numeric, or alphanumeric behaviour, or to distinct recipients sharing a capcode). None of this is a credential: it is routing, not authentication, so any transmitter can emit a page to any capcode.

**Numeric vs alphanumeric payload.** A numeric page packs each digit (and a small set of symbols such as space and hyphen) into a 4 bit code (BCD-style), so numeric pages are compact and were historically used for callback numbers. An alphanumeric page carries 7 bit characters packed across the 20 message bits of successive message codewords, spilling into as many codewords and frames as the text needs. The decoder must know, or infer, which encoding a given message uses; multimon-ng prints both an "Alpha" and a "Numeric" interpretation so the operator can read whichever is meaningful.

> [!FLAG] Payload bit widths: 4 bit numeric (BCD) packing and 7 bit character packing for alphanumeric POCSAG are the widely implemented encoding, matching how multimon-ng and PDW decode and print pages. The exact bit ordering was taken from the decoder behaviour and secondary references, not re-derived from the primary ITU-R M.584 text here.

**FLEX framing.** Motorola FLEX is the other common scheme and uses different framing and higher bit rates (1600, 3200 and 6400 bps), with 2 level FSK at the lower rate and 4 level FSK at 3200 and 6400 bps. FLEX organises traffic into fixed time frames broadcast in a repeating cycle, each frame beginning with synchronisation and a frame information word that lets a pager wake only for the frames carrying its address, which is how FLEX achieves better battery life and capacity than POCSAG. As with POCSAG, the framing is for addressing and timing, not security: FLEX pages are equally cleartext and unauthenticated [hilt2016leakingbeeps]. The two-way ReFLEX variant adds an uplink but does not add confidentiality or authentication to the paging content relevant here.

> [!FLAG] FLEX internal structure: the frame/cycle organisation, the frame information word, and the 2 level vs 4 level FSK split across 1600/3200/6400 bps are described from the multimon-ng and PDW FLEX decoder behaviour and secondary documentation. FLEX is a Motorola specification without a freely published primary standard verified in this environment; treat the detailed FLEX frame fields as representative and confirm against the decoder source before promoting past draft.

A note on scope and the CR layer: there is nothing to crack here. The offline key-recovery step that exists for Wi-Fi or BLE does not apply, because standard paging has no key. A few private networks bolt on proprietary scrambling or an encryption option, but it is rarely seen and is out of scope for the open methodology. The exposure is assessed as readable content; the ease of forging a page is a separate, authorised-only transmit test (RFSAM-PAGER-AT-01).

## Procedure

> Receive-only throughout. Before decoding, confirm the network is your own or explicitly authorised and that local law permits decoding: receiving may be lawful while decoding or divulging the message content of others is an offence (see RFSAM-PAGER-IG-01). Do not log or repeat third-party page content. No transmit step appears in this control.

1. Confirm legal footing and the channel parameters. From the Identify step (RFSAM-PAGER-IG-01) you need the paging frequency, the scheme (POCSAG or FLEX), and the candidate bit rate(s) for the network you are authorised to assess. Paging is narrowband and cannot be blind scanned, so you must know the channel before you tune.

2. Survey the channel to confirm activity before committing a decoder. Centre the known frequency in a waterfall and listen in narrowband FM; a paging transmitter shows as a steady narrowband carrier that keys with short data bursts (and, by ear, the characteristic warble of the FSK).
   ```bash
   gqrx
   ```
   Expected: the keyed bursts sit centred in the NFM passband with the deviation fitting the channel. This step is receive-only and decodes nothing on its own; it just confirms the channel is active and clean enough to decode.

3. Decode POCSAG and FLEX together with the standard open pipeline: rtl_fm FM demodulates the channel and pipes demodulated audio into multimon-ng, which slices the FSK and prints the address and message [rtlsdr][multimonng]. Running all POCSAG rates and FLEX at once means you need not know the exact scheme or rate in advance.
   ```bash
   rtl_fm -f 148.5625M -M fm -s 22050 -g 42 -p 0 - | \
     multimon-ng -a POCSAG512 -a POCSAG1200 -a POCSAG2400 -a FLEX -f alpha -t raw -
   ```
   Replace `148.5625M` with your authorised channel, `-g` with a gain that gives clean bursts, and `-p` with your dongle's measured ppm error. multimon-ng reads 16 bit signed samples at 22050 Hz from the pipe (`-t raw -`).
   Expected output, one line per decoded codeword, for example:
   ```text
   POCSAG1200: Address:  1234567  Function: 3  Alpha:   [authorised test page text]
   POCSAG1200: Address:  2345678  Function: 0  Numeric: 5551234
   FLEX: 2026-12-25 12:00:00 1600/2/A  001.234.567 ALN  [authorised test page text]
   ```
   Read it as: the `Address` is the capcode (RIC), `Function` is the two-bit function selector, and `Alpha` / `Numeric` is the decoded payload. A page decoding at all, with no key supplied, is the finding: the link is cleartext and unauthenticated.

4. (Alternative, GNU Radio) Decode POCSAG inside a single SDR framework with the gr-pocsag-decoder flowgraph, which demodulates I/Q to a bitstream and a Python module turns the bits into ASCII or BCD text. Use this when you want the whole receive chain in GNU Radio; it handles POCSAG only (no FLEX) and is an unmaintained reference flowgraph (last updated 2020), so expect to adjust it for your SDR source.

5. (Alternative, Windows / discriminator tap) Decode with PDW from an FM demodulated audio feed, either an SDR application's virtual audio cable or a discriminator-tapped scanner. PDW decodes POCSAG (512/1200/2400) and FLEX and is the long-standing Windows GUI for paging. SDRangel is the cross-platform equivalent that both surveys the channel and carries POCSAG and FLEX demods, so it can go from I/Q to decoded pages in one application with no external audio pipe.

6. Record the finding. Note the channel, the scheme and rate that resolved, and that pages decoded in cleartext with no authentication, without logging or repeating any third-party message content. If you are assessing your own network, the richer finding is which sensitive fields are being broadcast (the Application-layer assessment, RFSAM-PAGER-AP-01).

## Field case

An illustrative, authorised, receive-only decode of an operator's own paging channel; the bracketed values are placeholders for the operator's real run and must not be presented as captured third-party content.

Setup: an RTL-SDR V4 on an antenna cut for the band, assessing [FILL: own or authorised network name and the written authorisation reference], channel [FILL: paging frequency, e.g. 148.5625 MHz] identified in RFSAM-PAGER-IG-01 as [FILL: POCSAG or FLEX] at [FILL: candidate bit rate(s)]. Legal footing confirmed: the network is [FILL: own / authorised], and the run does not record or repeat any page not originated by the tester.

Survey: in gqrx on [FILL: frequency], the channel showed [FILL: steady keyed narrowband bursts / quiet], with the FSK warble audible in NFM.

Decode: the command

```bash
rtl_fm -f 148.5625M -M fm -s 22050 -g 42 -p 0 - | \
  multimon-ng -a POCSAG512 -a POCSAG1200 -a POCSAG2400 -a FLEX -f alpha -t raw -
```

resolved pages as [FILL: POCSAG1200 / FLEX 1600], printing `Address` (capcode), `Function` and the `Alpha` or `Numeric` payload. Test pages the tester originated to a known capcode decoded as [FILL: the tester's own injected test-page text], confirming the channel is cleartext and unauthenticated. The finding recorded was [FILL: scheme + rate + that pages decode without any key, plus, for an owned network, which sensitive field classes appear], with no third-party message content logged or reproduced.

> [!FLAG] Field case is an illustrative template, not captured data. Promotion to verified requires a real authorised decode whose non-sensitive confirmation (scheme, rate, that the tester's own test page decoded) is recorded without retaining third-party content.

## Remediation

Standard paging cannot be made confidential or authentic at the link layer without replacing the bearer, so remediation is about not broadcasting sensitive content in cleartext and not trusting a received page as authentic.

- **Developer (paging gateway / integration):** do not place sensitive data in the page body. Send a non-identifying notification (a ticket or reference number that is meaningless off-system) and require the recipient to retrieve the detail over an authenticated, encrypted channel (a secure app or portal). Treat the capcode and function bits as routing only, never as access control.

- **Integrator (deploying a paging-dependent workflow):** where confidentiality or authenticity matters, move the alerting onto an authenticated and encrypted bearer (a secure messaging / critical-alerting platform over the data network) and keep legacy paging only for non-sensitive, best-effort notification. Do not let any downstream system treat a received page as authoritative, for example actuating on an unauthenticated telemetry alarm, because a page can be trivially forged (RFSAM-PAGER-AT-01).

- **Operator / asset owner:** inventory what your paging network actually broadcasts (patient identifiers and clinical detail, dispatch locations, access or door codes, SCADA and telemetry alarms) and treat that content as public to anyone in radio range, since it is [hilt2016leakingbeeps]. Prioritise removing regulated or safety-sensitive content from cleartext paging, and understand that encryption or scrambling, where a vendor offers it, is the exception and must be verified, not assumed.
