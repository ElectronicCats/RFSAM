---
id: RFSAM-PAGER-SP-01
title: Survey and characterise a paging channel
protocol: PAGER
layer: SP
criticality: low
applicability:
  - POCSAG
  - FLEX
  - Paging
deferred: false
objective: >-
  Confirm, before committing a decoder, that a known VHF/UHF paging channel
  carries an active narrowband-FM paging signal, and characterise it from the RF
  alone (POCSAG versus FLEX, a candidate bit rate, and that the deviation fits
  the channel passband), so that a later empty or garbled decode is read as the
  wrong channel, scheme or rate rather than as an absent network. Receive-only
  and observational.
intro: >-
  Paging is ordinary narrowband FM, so a live transmitter shows up as a steady
  carrier that keys with short data bursts and, by ear in NFM, the characteristic
  warble of the FSK. This control confirms the specific channel is active and
  clean enough to decode and works out which scheme and rate are present, the
  RF-environment baseline the capture, link and application controls all inherit.
  It is receive-only. Note the legal line before you go further: receiving may be
  lawful while decoding or divulging the paging traffic of others is an offence in
  many jurisdictions, so survey only your own or an explicitly authorised network.
prerequisites:
  hardware:
    - 'A receive-only SDR that reaches the paging band: RTL-SDR Blog V4 is the canonical cheap receiver and covers the VHF (roughly 138 to 175 MHz) and the 929 to 932 MHz paging ranges. A matching VHF/UHF antenna; for a weak or distant transmitter an LNA and a band filter help, but an RTL-SDR cannot transmit.'
  software:
    - 'A spectrum and waterfall viewer with an NFM listen mode (gqrx) to confirm energy, watch the keyed bursts and hear the FSK warble; SDRangel as an alternative that also carries built-in POCSAG and FLEX demodulators, so a scheme can be confirmed by a demod sync lock without recording any message content.'
  signal:
    freq: 'VHF/UHF narrowband FM paging. Common allocations are roughly 138 to 175 MHz and 929 to 932 MHz, with other networks on about 406 to 470 MHz (regional; sigidwiki lists POCSAG activity across 25 to 932 MHz). Channels are narrowband (typically 12.5 or 25 kHz spacing), so you tune a known channel rather than scan a wide swath.'
    bandwidth: 'About 9 kHz occupied in a narrowband-FM channel (12.5 or 25 kHz spacing).'
    modulation: 'Direct FSK on an FM carrier. POCSAG is 2-level FSK (roughly plus or minus 4.5 kHz deviation) at 512, 1200 or 2400 bps; FLEX is 2-level FSK at 1600 and 3200 bps and 4-level FSK at 3200 and 6400 bps.'
  skill: beginner
attacks:
  - name: Channel denial (jamming or carrier capture) of a one-way paging link
    refs:
      - itu-m584
      - hilt2016industrial
    impact: >-
      A continuous carrier or a strong in-band emitter on the narrowband paging
      channel blocks the keyed data bursts, so pages are not delivered. Because
      paging is a one-way broadcast with no acknowledgement and no
      retransmission, the loss is silent: the network has no feedback that a page
      failed to arrive.
    preconditions: >-
      A transmitter on or near the paging channel within range of the receivers.
      The channel has no medium-access control and no retransmission, so any
      added energy on it costs delivery directly.
    summary: >-
      The denial case this survey detects as a signature: a continuous carrier or
      non-paging energy occupying the channel where keyed bursts should be. The
      active transmit technique is an Attack-layer concern and is not performed
      here; on-air transmission on paging frequencies without a licence is
      illegal.
references:
  - key: itu-m584
    title: 'Recommendation ITU-R M.584-2: Codes and formats for radio paging'
    authors: ITU-R
    venue: International Telecommunication Union
    year: 1997
    url: 'https://www.itu.int/rec/R-REC-M.584/en'
    type: standard
  - key: sigidwiki-pocsag
    title: 'POCSAG (Signal Identification Guide)'
    authors: Signal Identification Guide contributors
    venue: sigidwiki.com
    url: 'https://www.sigidwiki.com/wiki/POCSAG'
    type: blog
  - key: sigidwiki-flex
    title: 'FLEX (Signal Identification Guide)'
    authors: Signal Identification Guide contributors
    venue: sigidwiki.com
    url: 'https://www.sigidwiki.com/wiki/FLEX'
    type: blog
  - key: hilt2016industrial
    title: 'Leaking Beeps: Unencrypted Pager Messages in Industrial Environments'
    authors: 'S. Hilt, P. Lin'
    venue: Trend Micro Forward-Looking Threat Research (TrendLabs Research Paper)
    year: 2016
    url: 'https://documents.trendmicro.com/assets/wp/wp_leaking-beeps-industrial.pdf'
    type: paper
  - key: hilt2016healthcare
    title: 'Leaking Beeps: Unencrypted Pager Messages in the Healthcare Industry'
    authors: 'S. Hilt, P. Lin'
    venue: Trend Micro Forward-Looking Threat Research (TrendLabs Research Paper)
    year: 2016
    url: 'https://documents.trendmicro.com/assets/threat-reports/wp-leaking-beeps-healthcare.pdf'
    type: paper
  - key: multimonng
    title: 'multimon-ng: a digital transmission mode decoder (POCSAG and FLEX)'
    authors: E. Oenal
    venue: GitHub
    year: 2026
    url: 'https://github.com/EliasOenal/multimon-ng'
    type: tool
tools:
  - rtl-sdr-v4
  - gqrx
  - sdrangel
bsam: []
resources:
  - RFSAM-RES-01
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

Paging is a one-way broadcast carried as direct FSK on a narrowband FM carrier, standardised for POCSAG by ITU-R Recommendation M.584 (Codes and formats for radio paging) [itu-m584]. There is no channelisation to hunt across and no hopping: a network occupies a single known channel, and a transmitter either keys that channel with short data bursts or it does not. That makes the signal-presence question simple and local, confirm that the specific channel you were handed at the Identify step is alive, and work out enough about the waveform to point the right decoder at it, before you spend time decoding.

Two schemes carry almost all traffic, and which one is on the channel decides the decoder and its settings [hilt2016industrial]. POCSAG is 2-level FSK with a shift of roughly plus or minus 4.5 kHz on the carrier, at 512, 1200 or 2400 bps, in a narrowband (about 9 kHz, NFM) channel [sigidwiki-pocsag]. FLEX uses 2-level FSK at 1600 and 3200 bps and 4-level FSK at 3200 and 6400 bps [sigidwiki-flex]. The practical tells for an SP survey follow from this: a POCSAG burst is two tones (a single shift), while a FLEX 4-level burst shows four deviation states, and the symbol rate sets how fast the warble flutters. The rate is not always known in advance, so the candidate rates for the network are noted here and resolved definitively at the Link layer.

The reason the survey matters, and the reason to be careful, is that there is essentially no security on the air: standard POCSAG and FLEX carry no encryption and no authentication, so communication through pagers is not secure at all, and because pager messages are typically unencrypted an observer can view them even at a distance, the only requirements being some software-defined-radio know-how and a low-cost dongle [hilt2016industrial]. The traffic that rides paging is often sensitive (hospital and clinical alerting, fire and EMS dispatch, and industrial or SCADA alarm, diagnostic and status notifications were all observed in the field) [hilt2016industrial][hilt2016healthcare]. The whole finding on this bearer is therefore exposure (what sensitive content is being broadcast, assessed at the Application layer, RFSAM-PAGER-AP-01) rather than a cipher to break; this SP control establishes only that a decodable signal is present and which one it is, and the decode-and-read step is the Link-layer control (RFSAM-PAGER-LL-01), which carries the sharpest legal caveat.

The adversarial signature this survey can detect is denial. Paging is a one-way broadcast with no acknowledgement and no retransmission [itu-m584], so a continuous carrier or a strong in-band emitter on the channel blocks the keyed bursts and pages simply fail to arrive, with no feedback to the network. On a waterfall that shows up as the channel being held by non-paging energy where short bursts should be. The active transmit technique that produces it is an Attack-layer concern and is not performed here: transmitting on paging frequencies without a licence is illegal in essentially every jurisdiction.

> [!FLAG] the denial/jamming signature is reasoned from the structural facts (narrowband FM, one-way broadcast, no acknowledgement or retransmission [itu-m584]) rather than from a measured jamming study of a paging channel; treat it as an expected signature to look for, not a quantified susceptibility.

> [!FLAG] the frequency ranges are representative regional allocations (sigidwiki lists POCSAG across 25 to 932 MHz and FLEX frequencies clustered near 148 to 170 MHz and 929 to 932 MHz [sigidwiki-pocsag][sigidwiki-flex]); confirm the specific channel and allocation for your area from the regulator's table at the Identify step rather than relying on these as authoritative.

## Procedure

> Receive-only throughout. Confirming energy and characterising the waveform on a paging channel is passive, but decoding or divulging the paging traffic of others can be illegal: survey only your own or an explicitly authorised network, and do not record or repeat third-party message content. Do not transmit at any step here.

1. Confirm the channel is alive on a waterfall and listen to it in NFM. Tune gqrx to the paging channel identified at the Identify step (for example a VHF channel such as 148.8125 MHz, or a 900-band channel such as 929.6625 MHz [sigidwiki-flex]), in narrowband FM:
   ```bash
   gqrx
   # device: the RTL-SDR; tune the known paging channel; mode NFM;
   # filter width ~12.5 kHz; FFT span a few hundred kHz around the carrier
   ```
   Expected: a steady narrowband carrier that keys with short bursts at irregular intervals, and in NFM audio the characteristic FSK warble during each burst. A flat floor with no bursts means either an idle channel or, more often, that you are on the wrong frequency or have an antenna/feed problem (confirm the feed and the channel before concluding the network is dead). A continuous unmodulated carrier that never keys, or broadband energy sitting on the channel, is an interference or denial tell, not paging.

2. Check the deviation fits the channel passband. On the gqrx FFT, confirm the keyed energy stays inside the narrowband channel (about 9 kHz occupied, within a 12.5 or 25 kHz slot [sigidwiki-pocsag]); a POCSAG signal shows a single two-tone shift of roughly plus or minus 4.5 kHz about the centre. If the energy spills well outside the passband you are mistuned or the channel spacing is wider than assumed; recentre before characterising.

3. Read the scheme and estimate the rate from the burst. A POCSAG burst is two deviation states (2-level FSK); a FLEX burst at its higher rates shows four deviation states (4-level FSK), which is the quickest visual distinction between the two families [sigidwiki-pocsag][sigidwiki-flex]. The speed of the warble tracks the symbol rate, so note the candidate rates for the network (POCSAG 512/1200/2400 bps, FLEX 1600/3200/6400 bps) to carry into the decode step.

4. Optionally confirm the scheme by a demod sync lock, without reading content. SDRangel carries built-in POCSAG and FLEX demodulators, so pointing its Pager demod at the same channel and watching it acquire synchronisation confirms which scheme is present:
   ```text
   SDRangel: add the RTL-SDR source, set the centre frequency to the paging channel,
   add a "Pager demod" channel, and watch for a POCSAG or FLEX sync/lock indication.
   ```
   Expected: the demodulator reports a lock on one scheme (POCSAG or FLEX) and a bit rate, which confirms the characterisation. Stop at the sync/scheme confirmation here; reading, logging or divulging the message payloads is the Link-layer decode (RFSAM-PAGER-LL-01), where the standard open decoder is multimon-ng fed FM-demodulated audio [multimonng], and is legally gated to your own or an authorised network.

5. Capture a short baseline recording of the channel for offline characterisation if you need a record (RFSAM-RES-01). An I/Q recording of the keyed bursts lets you re-examine the deviation and symbol rate without staying on-air, and documents the RF-environment baseline this control establishes.

6. Record the finding: timestamp, site, antenna and SDR, the channel, whether it is active, the observed scheme (POCSAG or FLEX, or undetermined), the candidate bit rate(s), whether the deviation fits the passband, and any continuous-carrier or broadband interference seen on the channel. This is the line the capture, link and application controls inherit: a later empty or garbled decode against an active, well-characterised channel points to the wrong rate or scheme, while an idle or interfered channel is itself the finding.

## Field case

Illustrative single-channel survey; the bracketed `[FILL: ...]` values are placeholders for your own authorised bench or site data, not asserted measurements. Receive chain: an RTL-SDR Blog V4 with a VHF/UHF antenna into gqrx, surveying an authorised test channel; nothing transmitted, no third-party content recorded.

- Presence and listen. gqrx at [FILL: channel, e.g. 148.8125 MHz] in NFM showed a narrowband carrier keying with short bursts at [FILL: rough interval], with the FSK warble audible during each burst. The keyed energy stayed inside the [FILL: 12.5 or 25] kHz channel, with a two-tone shift consistent with POCSAG's roughly plus or minus 4.5 kHz deviation [sigidwiki-pocsag]. [FILL: or, for a 4-level FLEX burst, note the four deviation states observed.]
- Scheme and rate. The burst showed [FILL: two / four] deviation states, read as [FILL: POCSAG / FLEX], and the warble rate suggested a candidate bit rate of [FILL: e.g. 1200 bps]. SDRangel's Pager demod [FILL: did / did not] acquire a [FILL: POCSAG/FLEX] sync lock on the same channel, confirming the scheme without any message content being read or logged.
- Interference / denial check. [FILL: note any continuous unmodulated carrier or broadband energy on the channel, or "none observed"]; a channel held by non-paging energy where bursts should be would be the denial signature this survey looks for [itu-m584].

The channel coordinates and the example frequencies above are drawn from public signal-reference material [sigidwiki-pocsag][sigidwiki-flex] as a reproducible starting point, not as a captured observation; every bracketed field is left for the operator's real, authorised run, and no decoded page content is included.

## Remediation

Signal presence and characterisation on a paging channel are observational: there is nothing to decrypt and the finding is that a decodable, unauthenticated broadcast is present and which one it is. The remediation that matters is owned higher up (move sensitive alerting off cleartext paging, assessed at the Application layer, RFSAM-PAGER-AP-01); what belongs here is receiving honestly and reading the channel for what it is [hilt2016industrial].

- Developer (receiver / demod software). Surface a clear sync/lock and scheme (POCSAG versus FLEX) and an estimated bit rate so an operator can characterise a channel without having to read message content, and expose a channel-occupancy or continuous-carrier indication so a denied or interfered channel is visible rather than mistaken for an idle one.

- Integrator (survey rig / monitoring station). Engineer the receive chain for the narrowband channel (a correctly tuned 12.5 or 25 kHz filter, an appropriate VHF/UHF antenna, and an LNA or band filter for weak or distant transmitters) so a weak paging signal is not missed and read as an absent network. Keep the station receive-only; the equipment to transmit on paging frequencies is deliberately out of scope.

- Operator (researcher / SOC running the survey). Establish and re-run this survey as a baseline so a newly active channel, a scheme or rate change, or a continuous carrier appearing on the channel is detectable as a change rather than overlooked. Settle the legal footing first: confirm the network is your own or explicitly authorised and that local law permits what you intend to do, keep the survey receive-only, and never record or repeat the page content of others. The decode-and-read step (RFSAM-PAGER-LL-01) and any transmit test (RFSAM-PAGER-AT-01) carry stricter authorisation and legal constraints and are not part of this control.
