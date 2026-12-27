---
id: RFSAM-PAGER-AP-01
title: Read cleartext page content (receive only)
protocol: PAGER
layer: AP
criticality: medium
applicability:
  - POCSAG
  - FLEX
  - Paging
deferred: false
objective: >-
  Determine what sensitive content a paging network broadcasts in cleartext, by
  decoding received POCSAG / FLEX pages (receive only) and classifying the
  message payload (patient identifiers and clinical detail, emergency dispatch
  locations, door or access codes, SCADA and telemetry alarms), to quantify the
  confidentiality and privacy exposure of an unauthenticated, unencrypted
  bearer. Assess only your own or an explicitly authorised network.
intro: >-
  Standard POCSAG and FLEX carry no authentication and no encryption, so every
  page on the channel is broadcast in cleartext to any receiver in range. This
  Application-layer control reads the decoded message content and classifies the
  exposure: not whether a link can be cracked (there is no key), but what
  sensitive data is being sent in the clear. It is LEGALLY SENSITIVE: receiving
  may be permitted while decoding or divulging the paging traffic of others is an
  offence in many jurisdictions, so this control is strictly receive only,
  scoped to your own or an authorised network, and never records or repeats
  third-party message content.
prerequisites:
  hardware:
    - >-
      A receive-only SDR covering the paging band: an RTL-SDR V4 (rtl-sdr-v4)
      dongle with a VHF/UHF antenna is ample. No transmit hardware is used or
      needed; this control never keys a transmitter.
  software:
    - >-
      The librtlsdr utilities (rtl_fm, from rtl-sdr) and multimon-ng as the
      POCSAG/FLEX decoder; optionally SDRangel (built-in pager demod), gqrx for
      the survey, or PDW on Windows.
  signal:
    freq: >-
      A known narrowband paging channel. Common allocations are roughly 137 to
      160 MHz and 929 to 932 MHz, with other networks on 450 to 470 MHz; paging
      is narrowband and cannot be blind-scanned, so the exact channel is an
      Instrument-Gathering prerequisite.
    bandwidth: '12.5 or 25 kHz narrowband FM channel'
    modulation: >-
      Direct FSK on an FM carrier: POCSAG is 2 level FSK at 512, 1200 or 2400
      bps; FLEX is 2 level FSK at 1600 bps and 4 level FSK at 3200 and 6400 bps.
  skill: intermediate
attacks:
  - name: Clinical message and PHI interception (healthcare paging)
    refs:
      - hilt2016healthcare
    impact: >-
      Patient names, diagnoses, treatments and test results sent as cleartext
      pages are readable by any receiver in range, a confidentiality and privacy
      (for example PHI) exposure with no attacker interaction beyond decoding.
    preconditions: >-
      The target network is a cleartext POCSAG or FLEX hospital or clinical
      alerting system, and the assessor is in range on the correct channel,
      scheme and bit rate. No key or pairing exists to prevent the read.
    summary: >-
      Trend Micro's healthcare study monitored paging traffic and found hospitals
      broadcasting patient and clinical detail in the clear, decodable with a
      low-cost SDR; this control reproduces that read on an authorised network.
  - name: Industrial and SCADA alert and telemetry interception
    refs:
      - hilt2016industrial
    impact: >-
      Facility status updates, alarm notifications and sensor diagnostics in
      cleartext pages reveal what ICS/SCADA devices are deployed and their state,
      aiding reconnaissance of the operational environment.
    preconditions: >-
      The target network carries industrial or SCADA alerting over cleartext
      POCSAG or FLEX, and the assessor is in range on the correct channel.
    summary: >-
      Trend Micro's industrial study found critical-infrastructure operators
      (manufacturing, HVAC and similar) leaking alarm and telemetry content over
      unencrypted paging; this control classifies that same exposure.
  - name: Emergency dispatch and operational metadata interception
    refs:
      - hilt2016healthcare
      - hilt2016industrial
    impact: >-
      Dispatch locations, incident detail, names, contact numbers and occasional
      access or door codes carried in cleartext pages expose operational and
      personal information that supports tracking, social engineering or physical
      targeting.
    preconditions: >-
      The network pages dispatch or operational traffic in the clear, and the
      assessor is in range on the correct channel, scheme and rate.
    summary: >-
      The documented paging corpora show dispatch and operational metadata sent
      unencrypted; reading and classifying it quantifies the exposure a cleartext
      bearer creates.
references:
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
  - key: multimonng
    title: 'multimon-ng: digital radio transmission decoder (POCSAG / FLEX)'
    authors: E. Oenal (EliasOenal)
    venue: GitHub
    year: 2026
    url: 'https://github.com/EliasOenal/multimon-ng'
    type: tool
  - key: pdw
    title: 'PDW: Paging Decoder for Windows (POCSAG / FLEX)'
    authors: 'P. Hunt, maintained by Discriminator'
    venue: GitHub
    year: 2026
    url: 'https://github.com/Discriminator/PDW'
    type: tool
tools:
  - rtl-sdr-v4
  - rtl-sdr
  - multimon-ng
  - sdrangel
  - pdw
bsam: []
resources: []
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

A page is the whole application: an address (a capcode or RIC) plus a short
numeric or alphanumeric payload, broadcast one way to every receiver tuned to
the channel. Standard POCSAG and FLEX carry no authentication and no encryption,
so there is no key, no cipher and no handshake on the air: every message is sent
in cleartext [hilt2016healthcare]. That is why the assessment at this layer is
about exposure rather than cryptanalysis. There is nothing to crack (the
Cryptography-layer question does not apply to standard paging); the finding is
what sensitive content is being broadcast and who can therefore read it. The
companion link-layer decode (/RFSAM/controls/rfsam-pager-ll-01) produces the raw
pages; this control reads and classifies their content, and the forgeability of
those same unauthenticated pages is assessed as a transmit test under
/RFSAM/controls/rfsam-pager-at-01.

The exposure is well documented. Trend Micro's healthcare study monitored paging
traffic and found hospitals and clinics broadcasting patient names, diagnoses,
treatments and test results in the clear, decodable with a software-defined radio
and a low-cost USB dongle, and noted that an eavesdropper need not be physically
close to the sender [hilt2016healthcare]. The companion industrial study found
critical-infrastructure operators (including manufacturing and HVAC) leaking
facility status updates, alarm notifications and sensor diagnostics over
unencrypted pages, content that both reveals the presence of specific ICS/SCADA
devices and exposes their operational state [hilt2016industrial]. Across both
corpora the common thread is the same: the sensitivity of the leaked data, not
the difficulty of reading it, is the risk, because reading it requires only a
receiver on the right channel.

The read itself is deterministic once the channel is known. The paging channel is
ordinary narrowband FM; FM-demodulating it and slicing the audio recovers the FSK
symbols, which a POCSAG/FLEX decoder resolves into (address, message) pairs
[multimonng]. Because the scheme (POCSAG or FLEX) and bit rate are not always
known in advance, a decoder that runs several modes at once (multimon-ng, or PDW
on Windows) reads the channel without needing them specified first [multimonng]
[pdw].

> [!FLAG] exact decoder invocation and output strings: the rtl_fm sample rate,
> the multimon-ng flag set and the printed line format below are the documented
> canonical pipe, but were not executed in this environment; confirm them against
> the live decoder on your own or the authorised network.

This control is LEGALLY SENSITIVE and is written as receive only. In many
jurisdictions receiving a transmission is tolerated while decoding or divulging
the content of other people's pages is an offence, so before decoding anything
confirm (as an Instrument-Gathering step,
/RFSAM/controls/rfsam-pager-ig-01) that the network is your own or explicitly
authorised and that local law permits decoding. Do not log or repeat third-party
page content. No transmitter is keyed anywhere in this control.

## Procedure

> Receive only, and legally gated. Before decoding, confirm in writing that the
> network is your own or an explicitly authorised one and that local law permits
> decoding its content. Do not retain or repeat third-party message content.

1. Confirm the channel, scheme and bit rate first (Instrument-Gathering,
   /RFSAM/controls/rfsam-pager-ig-01). Paging is narrowband and cannot be
   blind-scanned, so establish the paging frequency for the network from an
   allocation reference, then confirm activity on a waterfall (for example in
   gqrx or SDRangel): a paging transmitter shows as a steady narrowband carrier
   that keys with short data bursts.

2. Demodulate the channel and decode POCSAG and FLEX together. The canonical open
   pipe tunes the channel with rtl_fm and feeds demodulated audio into
   multimon-ng with several modes enabled, so you need not know the scheme or
   rate in advance:
   ```bash
   rtl_fm -f 148.5625M -M fm -s 22050 -g 42 -p 0 - | \
     multimon-ng -t raw -a POCSAG512 -a POCSAG1200 -a POCSAG2400 -a FLEX /dev/stdin
   ```
   Expected: as pages key up, multimon-ng prints one line per codeword with the
   address (capcode) and the decoded payload, for example:
   ```text
   POCSAG1200: Address:  1234000  Function: 3  Alpha:   WARD 4 BED 12 REVIEW BLOODS
   POCSAG512: Address:  0999123  Function: 0  Numeric: 1234567
   FLEX: 2026-12-25 13:05:10 1600/2/K 001.234.567 ALN  PUMP STATION 3 LOW PRESSURE ALARM
   ```
   The frequency (148.5625 MHz here) is per-network; substitute the channel you
   confirmed in step 1. If nothing resolves, the scheme or rate is wrong, or the
   squelch/gain is clipping the bursts; adjust gain and re-run.

3. As an alternative or cross-check, decode in one application. SDRangel carries
   POCSAG and FLEX demodulators and goes from I/Q to text with no external audio
   pipe; on Windows, PDW decodes POCSAG (512/1200/2400) and FLEX from an SDR
   application's audio feed [pdw]. Use whichever matches your receiver, the
   decoded (address, message) output is the same.

4. Classify the content, not just capture it. For each decoded page, record the
   address (capcode or RIC) and the category of the payload rather than the
   verbatim third-party text: patient or personal identifiers and clinical detail
   [hilt2016healthcare]; dispatch locations and incident detail; door or access
   codes; SCADA or telemetry alarms and facility status
   [hilt2016industrial]. The finding is the mapping from the broadcast channel to
   the sensitivity of what rides it.

5. Quantify and bound the exposure. Note over a defined window how much of the
   observed traffic falls into each sensitive category, and whether any payload
   contains data that is directly identifying or directly actionable (for example
   a credential or an access code). Keep the sample only as long as the authorised
   assessment requires, redact or hash identifiers in any retained notes, and do
   not reproduce captured third-party content in the report.

## Field case

An illustrative receive-only exercise on an authorised test network; the values
below are placeholders for the operator's own run and must not be presented as
captured from a third-party network. Legal footing: written authorisation on file
to decode this specific network, confirmed that local law permits it; no
transmitter keyed; third-party content not retained.

Survey: the confirmed paging channel for the network is [FILL: frequency, e.g.
148.5625 MHz], [FILL: POCSAG or FLEX] at [FILL: bit rate]. On the waterfall the
carrier keyed with short data bursts as expected before any decode.

Decode: running

```bash
rtl_fm -f 148.5625M -M fm -s 22050 -g 42 -p 0 - | \
  multimon-ng -t raw -a POCSAG512 -a POCSAG1200 -a POCSAG2400 -a FLEX /dev/stdin
```

produced decoded (address, message) pairs at a rate of [FILL: pages per minute
observed]. Classification over a [FILL: window length] window: [FILL: counts per
category, e.g. N clinical, N dispatch, N SCADA/telemetry, N numeric-only or
non-sensitive], and whether any single page carried directly identifying or
directly actionable content: [FILL: yes/no and the category, with the content
itself redacted]. The example line `WARD 4 BED 12 REVIEW BLOODS` above is an
illustrative format, not a captured message. The finding is the pair (this
channel carries sensitive category X in the clear) and (any receiver in range can
read it), which is the exposure this control exists to make concrete.

## Remediation

Standard paging has no air-interface confidentiality and that cannot be added
without changing what is sent or the bearer it is sent on, so remediation is
about not broadcasting sensitive content in the clear rather than securing the
radio [hilt2016healthcare][hilt2016industrial].

- **Developer (alerting / paging-gateway software):** do not place sensitive
  content in the page body. Send a non-identifying reference (a ticket or
  callback token the recipient resolves over an authenticated channel) instead of
  patient identifiers, clinical detail, locations or access codes. Where a
  product must carry alerting, offer an authenticated and encrypted transport
  rather than cleartext POCSAG or FLEX.

- **Integrator (hospital IT, dispatch, ICS/SCADA integrator):** treat every page
  as a public broadcast. Migrate sensitive clinical, dispatch and telemetry
  alerting off cleartext paging onto an authenticated, encrypted secure-messaging
  bearer (for example encrypted smartphone alerting), and where paging must remain
  for coverage or reliability, minimise its payload to the non-sensitive minimum.
  Do not let a received page actuate anything on its own: a cleartext page is also
  trivially forged (/RFSAM/controls/rfsam-pager-at-01), so downstream systems must
  not treat it as authoritative.

- **Operator / asset owner:** inventory what your pages actually broadcast by
  running this receive-only read on your own network, map each capcode or RIC to
  the sensitivity of its traffic, and drive the sensitive categories off the
  cleartext bearer. Apply the relevant data-protection and sector obligations (for
  example PHI handling) to paging content, and set policy that identifiers,
  credentials and access codes are never paged in the clear.
