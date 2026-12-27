---
id: RFSAM-PAGER-IG-01
title: 'Inventory the paging network: frequency, scheme, capcodes and exposed content'
protocol: PAGER
layer: IG
criticality: medium
applicability:
  - POCSAG
  - FLEX
  - Paging
deferred: false
objective: >-
  Determine, passively and from OSINT, the paging infrastructure in range before
  any active work: which frequency and channel are in use, whether the scheme is
  POCSAG or FLEX and at what bit rate, which capcodes (RICs) and operator are
  present, and which sensitive data classes (clinical and medical, dispatch,
  industrial and SCADA telemetry, IT and building-management alerts) are being
  broadcast in cleartext, all within the legal limits that govern decoding
  someone else's paging traffic.
intro: >-
  Standard paging carries no authentication and no encryption, so every page on
  the channel is readable by any receiver in range. The whole finding at this
  layer is therefore an exposure one: what the network is, who runs it, and what
  sensitive content it broadcasts in the clear. Paging is narrowband and cannot
  be blind-scanned, so the inventory starts with the law and with OSINT, then
  confirms the channel, scheme and bit rate on the air. There is nothing to
  crack here, which is exactly why the exposure, and the ease of later forgery,
  is the point.
prerequisites:
  hardware:
    - >-
      A receive-only SDR covering the VHF and UHF paging bands (an RTL-SDR Blog
      V4 is ample). No transmit capability is used or needed at this layer.
  software:
    - >-
      gqrx or SDRangel for the waterfall and NFM confirmation; rtl_fm (from the
      rtl-sdr utilities) piped into multimon-ng for the POCSAG and FLEX decode,
      or SDRangel's built-in pager demod, or PDW on Windows.
  signal:
    freq: >-
      VHF and UHF paging. Common allocations are roughly 137 to 160 MHz
      (including bands widely used around 148 to 153 MHz) and 929 to 932 MHz in
      some regions, with other networks on 450 to 470 MHz. Narrowband FM
      channels (typically 12.5 or 25 kHz spacing).
    bandwidth: '12.5 or 25 kHz per channel (narrowband FM)'
    modulation: >-
      Direct 2 level FSK on an FM carrier (POCSAG, roughly 4.5 kHz deviation);
      FLEX uses 2 level FSK at its lower rates and 4 level FSK at 3200 and 6400
      bps.
  skill: beginner
attacks:
  - name: Cleartext interception of clinical and medical paging
    refs:
      - hilt2016healthcare
      - iturm584
    impact: >-
      Patient identifiers, diagnoses, room and bed numbers, physician names and
      clinical instructions carried in hospital and clinical alerting are
      readable by anyone with a receiver in range, a confidentiality and
      regulatory (for example HIPAA) exposure that needs no decryption and no
      key.
    preconditions: >-
      A healthcare paging network running standard POCSAG or FLEX in range of the
      receiver, with no authentication or encryption on the air.
    summary: >-
      The Leaking Beeps healthcare study captured large volumes of unencrypted
      clinical pages; identifying such a network and its content class is the
      finding this control records, not a decryption step.
  - name: Cleartext interception of dispatch and industrial or SCADA telemetry
    refs:
      - hilt2016industrial
    impact: >-
      Dispatch locations and incident details, and industrial or SCADA telemetry
      and alarm pages (device names, process values, fault codes), are broadcast
      in the clear, exposing operational detail and, where a downstream system
      treats a received page as authoritative, a path to misplaced trust (since a
      page can later be forged, see RFSAM-PAGER-AT-01).
    preconditions: >-
      A public-safety dispatch or industrial paging network using standard POCSAG
      or FLEX in range.
    summary: >-
      The industrial Leaking Beeps study documented unencrypted ICS and SCADA and
      dispatch paging; classifying this traffic and its operator is part of the
      inventory.
  - name: Corporate and IT-system information leaked over paging
    refs:
      - hilt2016itsystems
    impact: >-
      Automated IT monitoring and building-management systems that page on events
      leak host names, IP addresses, service and error messages and other
      internal detail usable for reconnaissance of the operator.
    preconditions: >-
      An organisation whose monitoring or building-management systems emit pages
      over a standard POCSAG or FLEX network in range.
    summary: >-
      The IT-systems Leaking Beeps study showed paged alerts leaking internal
      infrastructure detail; noting the operator and the content class captures
      the exposure.
references:
  - key: iturm584
    title: 'Recommendation ITU-R M.584-2: Codes and formats for radio paging'
    authors: ITU-R
    venue: International Telecommunication Union
    year: 1997
    url: 'https://www.itu.int/dms_pubrec/itu-r/rec/m/r-rec-m.584-2-199711-i!!pdf-e.pdf'
    type: standard
  - key: aribstd43
    title: 'ARIB STD-43: FLEX-TD Radio Paging System'
    authors: Association of Radio Industries and Businesses (ARIB)
    venue: ARIB
    url: 'http://www.arib.or.jp/english/html/overview/doc/1-STD-43_A-E1.pdf'
    type: standard
  - key: hilt2016healthcare
    title: 'Leaking Beeps: Unencrypted Pager Messages in the Healthcare Industry'
    authors: 'S. Hilt, P. Lin'
    venue: Trend Micro (TrendLabs Research Paper)
    year: 2016
    url: 'https://documents.trendmicro.com/assets/threat-reports/wp-leaking-beeps-healthcare.pdf'
    type: paper
  - key: hilt2016industrial
    title: 'Leaking Beeps: Unencrypted Pager Messages in Industrial Environments'
    authors: 'S. Hilt, P. Lin'
    venue: Trend Micro (TrendLabs Research Paper)
    year: 2016
    url: 'https://documents.trendmicro.com/assets/wp/wp_leaking-beeps-industrial.pdf'
    type: paper
  - key: hilt2016itsystems
    title: 'Leaking Beeps: A Closer Look at IT Systems That Leak Pages'
    authors: 'S. Hilt, P. Lin'
    venue: Trend Micro (TrendLabs Research Paper)
    year: 2016
    url: 'https://documents.trendmicro.com/assets/wp/wp-leaking-beeps-a-closer-look-at-it-systems-that-leak-pages.pdf'
    type: paper
  - key: multimonng
    title: 'multimon-ng: POCSAG and FLEX (and other digital modes) decoder'
    authors: E. Oenal et al.
    venue: GitHub
    year: 2026
    url: 'https://github.com/EliasOenal/multimon-ng'
    type: tool
tools:
  - rtl-sdr-v4
  - gqrx
  - sdrangel
  - rtl-sdr
  - multimon-ng
  - pdw
bsam: []
resources: []
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

Paging is a one-way broadcast service: a transmitter keys short data bursts to a pager address (a capcode, also called a RIC) carrying a numeric or alphanumeric message, and every receiver in range decodes every message on the channel. There is no addressable return path and, in the standard schemes, no security layer at all. POCSAG is ITU-R Recommendation M.584's Radio-paging Code No. 1 (the recommendation notes the code "is sometimes referred to as POCSAG") and defines only the codeword framing and error-detecting check, with no encryption and no authentication [iturm584]. Motorola FLEX, standardised publicly as ARIB STD-43, adds higher bit rates and four-level signalling but likewise carries no on-air confidentiality or origin authentication [aribstd43]. The security story is therefore the absence of security: the assessment is about what sensitive content is broadcast in the clear and, separately, how trivially a page can later be forged (RFSAM-PAGER-AT-01).

Physically the channel is ordinary narrowband FM, and the data is recovered by FM demodulating the channel and slicing the resulting audio for the FSK symbols. POCSAG runs at 512, 1200 or 2400 bps (2 level FSK); FLEX runs at 1600, 3200 and 6400 bps, using 4 level FSK at the two higher rates [iturm584][aribstd43]. The scheme and rate are not always known in advance, so the practical approach is a decoder that runs several modes at once: multimon-ng decodes POCSAG (POCSAG512, POCSAG1200, POCSAG2400) and FLEX together from an FM-demodulated audio stream and prints the address and message, so you need not fix the scheme or rate before you tune [multimonng].

Because paging is narrowband, it cannot be blind-scanned the way a wideband 2.4 GHz band can: you must know the frequency, the scheme and the bit rate before you can decode, which is why this information-gathering control leans on OSINT (regulator allocation tables and public frequency references) and a waterfall confirmation rather than a wide sweep. The exposure that makes the inventory worth doing is documented: Trend Micro's Leaking Beeps research captured unencrypted pages revealing patient data and clinical detail in healthcare networks [hilt2016healthcare], ICS and SCADA telemetry and dispatch traffic in industrial environments [hilt2016industrial], and internal host names, addresses and system messages leaked by automated IT and building-management alerting [hilt2016itsystems]. Treat those as representative content classes to look for, and check current advisories; the specific mix on any given network is what this control establishes.

This layer is receive-side reconnaissance and it starts with the law, not the radio. In many jurisdictions receiving a transmission is tolerated while decoding or divulging the content of other people's pages is a distinct offence, so confirm that the network is your own or explicitly authorised and that local law permits decoding before you decode anything, and do not log or repeat third-party message content.

> [!FLAG] "Neither POCSAG nor FLEX defines encryption or authentication": read from the scope of the ITU-R M.584 code definition and the public FLEX standard, both of which specify only framing and signalling. A few private networks bolt on proprietary scrambling or a vendor encryption option; confirm per deployment rather than assuming the air interface is always cleartext.

> [!FLAG] FLEX standard reference: ARIB STD-43 is the best citable public standard for FLEX and the linked PDF resolves, but it is large and served slowly, and the exact edition letter should be confirmed from the cover. Motorola's own authoritative spec (FLEX-93001) is not publicly available, so it is not cited here.

## Procedure

> Receive-only, passive reconnaissance. Nothing is transmitted at this layer. The sensitive step is the decode: assess only your own or an explicitly authorised network, confirm local law permits decoding, and do not record or repeat third-party message content.

1. Establish the legal footing first. Confirm in writing that the paging network under assessment is your own or explicitly authorised, and that decoding (not just receiving) is lawful where you are. Decide up front that you will not log or repeat the content of any third-party page you happen to hear. This gate precedes any radio step.

2. Find the candidate frequency by OSINT. Paging is narrowband and must be tuned to a known channel, so start from the regulator's spectrum allocation table for the region and any public frequency reference for the operator, and note the candidate channels (commonly around 137 to 160 MHz, 450 to 470 MHz, or 929 to 932 MHz depending on region).

3. Confirm the channel on a waterfall before committing a decoder. Tune the candidate frequency in gqrx (or SDRangel) in narrowband FM: a paging transmitter shows as a steady narrowband carrier that keys with short data bursts, with the characteristic FSK warble audible in NFM. Check the deviation fits the passband.
   ```bash
   gqrx
   ```
   Expected: keyed data bursts on the waterfall at the candidate frequency, confirming the channel is active and worth decoding rather than guessing.

4. Decode to identify the scheme and bit rate. Pipe rtl_fm's FM-demodulated audio into multimon-ng with the POCSAG and FLEX modes enabled together, so whichever scheme and rate is present resolves without being set in advance:
   ```bash
   rtl_fm -f 148.5625M -M fm -s 22050 -g 42 - | multimon-ng -t raw -a POCSAG512 -a POCSAG1200 -a POCSAG2400 -a FLEX /dev/stdin
   ```
   Expected: decoded lines tagged by the mode that resolved, for example `POCSAG1200: Address: 1234567 Function: 0 Alpha: ...` for an alphanumeric POCSAG page, or `FLEX|...|1600/2/K|...` for a FLEX frame. The tag tells you the scheme and bit rate in use on the channel; that is the identification this step produces.
   > [!FLAG] rtl_fm sample rate, gain and ppm, and the exact multimon-ng output format: the 22050 Hz rate and the mode flags are the canonical rtl_fm into multimon-ng pipeline and the output format shown is representative, but the gain, ppm correction and squelch need tuning to the local signal and the precise line format can vary by multimon-ng version. This pipeline was not run in this environment.

5. Inventory the capcodes and the operator. From the decoded stream, record the distinct pager addresses (capcodes or RICs) seen and the message format (numeric only versus alphanumeric), and tie the channel to an operator using the OSINT from step 2. The output is an inventory of the network: frequency, scheme, bit rate, the set of active capcodes, and who runs it, without retaining third-party message bodies.

6. Classify the sensitive data classes present, not the content itself. Note which categories the network carries (clinical and medical alerting, fire and EMS dispatch, industrial or SCADA telemetry, IT and building-management alerts), because that classification, not the individual messages, is what drives the risk writeup and the legal footing. Record the classification as the finding; do not transcribe or repeat the pages that led to it.

## Field case

An illustrative inventory of an authorised network; the bracketed fields are for the operator's own run and must not be presented as captured values. Legal footing: written authorisation on file for [FILL: operator and network], confirmed that decoding is lawful in [FILL: jurisdiction], and a standing decision not to log third-party page content.

OSINT: the regulator allocation table and the operator's public frequency reference placed the network at [FILL: frequency, e.g. 148.5625 MHz]. On gqrx the channel showed keyed narrowband bursts at that frequency, confirming activity before any decode.

Decode and identification: `rtl_fm -f 148.5625M -M fm -s 22050 -g 42 - | multimon-ng -t raw -a POCSAG512 -a POCSAG1200 -a POCSAG2400 -a FLEX /dev/stdin` resolved pages tagged [FILL: e.g. POCSAG1200], establishing the scheme and bit rate. Distinct capcodes observed: [FILL: count and any operator-assigned ranges]. Message format: [FILL: numeric only or alphanumeric].

Content classification (categories, not content): the network carries [FILL: e.g. clinical alerting and EMS dispatch]. No message bodies were retained. The finding is the pair (the network is standard, unauthenticated, cleartext POCSAG or FLEX at the identified frequency and rate) and (it broadcasts [FILL: sensitive data class] in the clear to any receiver in range), which scopes the exposure and the downstream forgery test (RFSAM-PAGER-AT-01).

## Remediation

The exposure is inherent to standard paging, so remediation is about what the page carries and which bearer carries it, not about securing the air interface, which cannot be done without leaving the standard.

- **Developer (of alerting and dispatch systems):** keep sensitive detail out of the page body. Send a minimal reference (a ticket or event identifier) that requires an authenticated lookup in a separate system, rather than placing patient identifiers, clinical detail, dispatch locations, host names or process values directly in a cleartext page [hilt2016healthcare][hilt2016itsystems].

- **Integrator:** move sensitive alerting onto an authenticated and encrypted bearer (a secure messaging or paging application over an authenticated channel) and treat any remaining legacy paging as a public broadcast bulletin board. Never let a downstream system treat a received page as authoritative, because an unauthenticated page can be forged as readily as it can be read (RFSAM-PAGER-AT-01) [hilt2016industrial].

- **Operator or asset owner:** inventory what is actually being broadcast (this control) and minimise it; assume every page is read by anyone in range. Where clinical, dispatch or industrial data is involved, treat the cleartext broadcast as a confidentiality and regulatory (for example HIPAA) exposure and plan migration accordingly [hilt2016healthcare]. Observe the legal line throughout: decode only your own or an authorised network and do not divulge third-party content.
