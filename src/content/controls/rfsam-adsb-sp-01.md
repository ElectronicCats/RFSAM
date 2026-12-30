---
id: RFSAM-ADSB-SP-01
title: Survey 1090/978 MHz occupancy and interference
protocol: ADSB
layer: SP
criticality: low
applicability:
  - ADS-B
  - 1090ES
  - 978 UAT
deferred: false
objective: >-
  Assess, before committing a decoder, whether 1090 MHz (and, where general
  aviation is in scope, 978 MHz UAT) energy is present at the test site and how
  congested or interfered the channel is, judged from the RF environment (a
  waterfall) and the receiver's own occupancy statistics (message rate, signal
  distribution and error-corrected frame counts), so a later thin or incomplete
  air picture is read as a channel condition, not an all-clear.
intro: >-
  ADS-B shares 1090 MHz with Mode S and ACAS replies on an asynchronous,
  unmanaged channel, so reception quality is bounded by occupancy and
  interference (FRUIT) long before any decode or plausibility question. This
  control confirms the band is alive and measures how busy and clean it is,
  the RF-environment baseline the capture, authenticity and attack controls all
  inherit. It is observational and receive-only.
prerequisites:
  hardware:
    - 'A receive-only SDR that reaches 1090 MHz (and 978 MHz for UAT): RTL-SDR Blog V4 is the canonical cheap receiver. A quarter-wave (~6.9 cm) 1090 MHz antenna; for weak/distant traffic a 1090 MHz band-pass filter and an LNA, which also keep strong out-of-band emitters from desensitising the front end.'
  software:
    - 'A spectrum/waterfall viewer (gqrx) to confirm energy and gauge pulse density; a decoder that reports occupancy statistics (readsb stats.json, or dump1090 interactive) as the quantitative measure; dump978 for the US 978 MHz UAT link.'
  signal:
    freq: '1090 MHz (Mode S Extended Squitter downlink, worldwide; the 1030 MHz uplink carries the interrogations that provoke the 1090 MHz replies). 978 MHz UAT additionally in the US for lower-altitude general aviation.'
    bandwidth: '~2 MHz around the carrier (a single bursty channel; no hopping and no channelisation, every aircraft squitters on the same frequency)'
    modulation: 'Pulse-position modulation (PPM) at 1 Mbps; a 112-bit Extended Squitter (8 us preamble + 112 us data). 978 UAT uses a different ~1.04 Mbps waveform with a 272-bit long message.'
  skill: beginner
attacks:
  - name: 1090 MHz flooding / jamming (denial of the air picture)
    refs:
      - strohmeier2014security
      - costin2012ghost
      - eurocontrol2007adsb
    impact: >-
      A strong in-band emitter, or a flood of forged or overlapping 1090ES
      frames, raises channel occupancy until the decoder's CRC-valid rate falls
      and distant aircraft drop out, thinning or denying the received picture
      with no fault indication at the receiver.
    preconditions: >-
      A transmitter on or near 1090 MHz within range of the receiver, or enough
      forged traffic to saturate the channel. The link has no medium-access
      control and no retransmission, so any added traffic costs capacity
      directly.
    summary: >-
      The denial/overload case this survey detects as a signature: an occupancy
      and error spike with a coincident fall in CRC-valid message rate and
      effective range. The active transmit technique is an Attack-layer concern,
      not performed here.
references:
  - key: icao9871
    title: 'Technical Provisions for Mode S Services and Extended Squitter (Doc 9871), 2nd ed.'
    authors: ICAO
    venue: International Civil Aviation Organization
    year: 2012
    url: 'https://store.icao.int/en/technical-provisions-for-mode-s-services-and-extended-squitter-doc-9871'
    type: standard
  - key: eurocontrol2007adsb
    title: 'ADS-B for Dummies: 1090 MHz Extended Squitter'
    authors: EUROCONTROL CASCADE Programme
    venue: European Organisation for the Safety of Air Navigation (EUROCONTROL)
    year: 2007
    url: 'https://www.sigidwiki.com/images/1/15/ADS-B_for_Dummies.pdf'
    type: talk
  - key: strohmeier2014security
    title: On the Security of the Automatic Dependent Surveillance-Broadcast Protocol
    authors: 'M. Strohmeier, V. Lenders, I. Martinovic'
    venue: 'IEEE Communications Surveys & Tutorials (arXiv:1307.3664)'
    year: 2014
    url: 'https://arxiv.org/abs/1307.3664'
    type: paper
  - key: schaefer2014opensky
    title: 'Bringing up OpenSky: A Large-scale ADS-B Sensor Network for Research'
    authors: 'M. Schäfer, M. Strohmeier, V. Lenders, I. Martinovic, M. Wilhelm'
    venue: ACM/IEEE IPSN 2014
    year: 2014
    url: 'https://www.cs.ox.ac.uk/files/7238/ipsn2014.pdf'
    type: paper
  - key: sun2021riddle
    title: 'The 1090 Megahertz Riddle: A Guide to Decoding Mode S and ADS-B Signals (2nd edition)'
    authors: J. Sun
    venue: TU Delft OPEN Publishing
    year: 2021
    url: 'https://mode-s.org/1090mhz/'
    type: standard
  - key: readsb
    title: 'readsb: ADS-B decoder swiss knife, stats.json field reference (README-json)'
    authors: wiedehopf
    venue: GitHub
    year: 2026
    url: 'https://github.com/wiedehopf/readsb/blob/dev/README-json.md'
    type: tool
  - key: costin2012ghost
    title: 'Ghost in the Air(Traffic): On insecurity of ADS-B protocol and practical attacks on ADS-B devices'
    authors: 'A. Costin, A. Francillon'
    venue: Black Hat USA 2012
    year: 2012
    url: 'https://www.eurecom.fr/publication/3788'
    type: talk
tools:
  - rtl-sdr-v4
  - gqrx
  - dump1090
  - readsb
  - dump978
bsam: []
resources:
  - RFSAM-RES-01
  - RFSAM-RES-21
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-22
---

## Mechanism

ADS-B "out" rides the Mode S downlink as a 112-bit Extended Squitter, transmitted as 1 Mbps pulse-position modulation on 1090 MHz (DF17 from transponder-equipped aircraft, DF18 for TIS-B / non-transponder sources); the paired 1030 MHz uplink carries the Secondary Surveillance Radar (SSR) and Mode S interrogations that provoke 1090 MHz replies [icao9871][sun2021riddle]. Unlike the extended-squitter broadcast, most Mode S services are interrogation driven, so a receiver on 1090 MHz hears a mixture: ADS-B squitters, Mode S and Mode A/C replies to ground and airborne interrogators, and ACAS/TCAS squitters, all sharing one unchannelised carrier [sun2021riddle][eurocontrol2007adsb]. There is no hopping and no second channel to spread onto worldwide, so a single ~2 MHz receiver sees the whole picture and every transmitter contends for the same medium.

The defining property for a spectrum-layer survey is that this channel has no medium-access control and no retransmission: ADS-B is an asynchronous broadcast, the sender never retransmits, and the protocol has no means to prevent collisions, so loss is simply left to higher layers to absorb [strohmeier2014security]. When replies from different sources overlap in time at the receiver they garble each other, the condition aviation documentation calls FRUIT (False Replies Unsynchronised In Time). Received range and capacity therefore depend directly on the 1090 MHz interference (fruit) and the decoder's performance, not only on raw sensitivity: a Minimum Operational Performance Standards (MOPS) compliant 1090ES receiver reaches its nominal range (quoted as greater than 90 nautical miles air to air and greater than 150 nautical miles air to ground) only under low fruit, below roughly 4000 messages per second, and that range falls as fruit rises, with air to air most sensitive; ground stations mitigate with sector antennas and enhanced decoding that recovers overlapping frames [eurocontrol2007adsb]. The practical consequence is that the same aircraft can be solidly tracked at one site or time and intermittently lost at another purely because of channel occupancy.

Because occupancy varies with traffic density and location, it must be measured, not assumed. Studies of the channel report the ADS-B packet error rate hovering around a mean of roughly 33 percent in one measurement, with loss worse during peak traffic hours, and warn that adding the traffic a cryptographic authentication scheme would require could cause a decrease in operational capacity that "would potentially be crippling" [strohmeier2014security]. The OpenSky sensor network was built in part to assess exactly this, the message loss rate and number of collisions at various locations and times, so that channel bottlenecks can be identified [schaefer2014opensky]. For an auditor the lesson is that a thin or incomplete picture is frequently a channel condition (occupancy, fruit, a weak or overloaded front end) rather than an absence of aircraft, and distinguishing the two is the job of this control.

> [!FLAG] the ~33 percent mean packet error rate [strohmeier2014security] and the low-fruit reference of under 4000 messages per second [eurocontrol2007adsb] are historical, site-specific anchors (2007 to 2014): treat them as order-of-magnitude expectations and measure the local channel, do not present them as a current occupancy figure.

> [!FLAG] ADS-B shares the 960 to 1215 MHz aeronautical radionavigation band with DME/TACAN, whose pulse pairs are commonly cited as an additional in-band contributor to the 1090 MHz occupancy/noise floor: that broader interference claim is not tied here to a source actually opened (the verified fruit sources are SSR / Mode S / Mode A/C / ACAS replies and interrogations and ADS-B squitters [eurocontrol2007adsb][sun2021riddle]); confirm the DME/TACAN contribution against a primary source before relying on it.

The interference the survey watches for is both natural (dense traffic, high fruit) and, as a security concern, deliberate: a strong in-band carrier, broadband noise, or a flood of forged/overlapping 1090ES frames pushes occupancy up until the CRC-valid message rate collapses and distant aircraft drop out, a receive-side denial of the air picture [strohmeier2014security][costin2012ghost]. This SP-layer survey detects that only as an occupancy and error signature; the active transmit technique belongs to the Attack-layer control and is legally sensitive aviation-spectrum work done only over a conducted or shielded path, never on-air.

## Procedure

> Receive-only throughout. Confirming energy and measuring occupancy on 1090/978 MHz is passive and generally lawful; do not transmit on 1090/978 MHz at any step here (that is the Attack-layer control, done only over a conducted or shielded path on authorised equipment).

1. Confirm 1090 MHz energy is present and gauge pulse density on a waterfall. ADS-B sits above the noise floor as short bursts, so the band being alive is directly visible:
   ```bash
   gqrx
   # set device to the RTL-SDR, tune 1090.000 MHz, sample rate ~2.4 MSPS, FFT span ~2 MHz
   ```
   Expected: intermittent narrow pulses popping up at the carrier as aircraft squitter. A near-continuous wall of pulses suggests a busy sky (or a strong nearby transmitter); a flat floor with no bursts means either a quiet sky or, more often, an antenna/filter-chain problem (confirm the feed with a known-good 1090 MHz antenna before blaming the band). Note any discrete carrier or wideband hump that does not look like bursty squitter traffic, that is an interference tell, not ADS-B [eurocontrol2007adsb].

2. Measure occupancy quantitatively with the decoder's own statistics. Run readsb and let it write its JSON, which includes the stats document:
   ```bash
   readsb --device-type rtlsdr --gain -10 --net --write-json /run/readsb --write-json-every 1
   ```
   Then read the occupancy fields from the stats file:
   ```bash
   jq '{messages, local: {accepted: .local.accepted, signal: .local.signal, peak_signal: .local.peak_signal, strong_signals: .local.strong_signals}}' /run/readsb/stats.json
   ```
   Expected (per the stats.json field reference [readsb]): `messages` gives the total accepted over each window (`total`, `last1min`, `last5min`); `local.accepted` is an array whose index N counts valid Mode S messages accepted after correcting N bit errors; `local.signal` and `local.peak_signal` are mean and peak received power in dBFS (always negative); `local.strong_signals` counts messages above -3 dBFS. Derive a message rate from `messages.last1min` over the window, that rate is your occupancy proxy.

3. Read the congestion and interference signature from those numbers. A healthy, lightly loaded channel shows most frames in `local.accepted[0]` (no bit errors corrected), a mean `local.signal` well below 0 dBFS, and few or no `strong_signals`. Congestion/fruit shows as a growing share of frames in the higher `local.accepted` buckets (more garbled frames needing error correction) and a high message rate; front-end overload or a too-close/too-strong emitter shows as many `strong_signals` and a `peak_signal` near 0 dBFS (clipping), which paradoxically loses messages. Compare the measured rate against the low-fruit reference of roughly 4000 messages per second below which a MOPS receiver holds nominal range [eurocontrol2007adsb]; a rate far above that, or a sharp rise with a coincident fall in accepted messages, is the congestion/denial signature [strohmeier2014security].

4. (US / general aviation in scope) Survey the 978 MHz UAT link separately. The 1090 decoders do not cover UAT and it is a distinct channel, so its occupancy is a separate measurement; tune a second SDR to 978 MHz:
   ```bash
   dump978-fa --sdr driver=rtlsdr --json-port 30979
   ```
   Expected: UAT downlink activity from lower-altitude general aviation, judged the same way (is the channel alive, how busy, any non-UAT interference). Record it as its own baseline, not folded into the 1090 figure.

5. Record the RF-environment baseline: timestamp, site, antenna/filter/LNA chain, SDR, the waterfall observation at 1090 (and 978) MHz, the measured message rate, the `local.accepted` error-bucket distribution, `local.signal`/`peak_signal`, and `strong_signals`. This is the line every later ADS-B control inherits: under a congested or interfered channel, a missing or intermittent aircraft is a channel condition, not evidence of absence, and a new carrier or a sudden occupancy/error spike against this baseline is itself the finding.

> [!FLAG] 978 MHz UAT is surveyed here as a separate link whose occupancy is measured independently; the common statement that UAT was introduced partly to relieve 1090 MHz congestion for general aviation is plausible but not tied to a source opened here, confirm it before asserting the motive.

## Field case

Illustrative walkthrough, substitute the values you capture; the bracketed `[FILL: ...]` figures are placeholders for your own bench data, not asserted measurements. This is a representative single-site survey showing how to read the two views (waterfall plus decoder statistics) rather than a measured incident log.

Receive chain: a quarter-wave 1090 MHz whip into an RTL-SDR Blog V4, optionally through a 1090 MHz band-pass filter and LNA, with readsb writing JSON to `/run/readsb`.

- Nominal baseline. gqrx at 1090.000 MHz showed the expected intermittent bursty squitter pulses above a flat floor (the band is alive) with no discrete carrier or wideband hump. readsb reported `messages.last1min` of [FILL: messages in the last minute], a mean `local.signal` of [FILL: dBFS] with [FILL: count] `strong_signals`, and the bulk of `local.accepted` in the zero-error bucket (`local.accepted[0]`), a lightly loaded, clean channel in which a "not seen" aircraft is more likely out of range than lost to congestion [readsb][eurocontrol2007adsb].
- Congested / interfered signature. With the antenna raised and the sky busy (or a contained in-band source present in an authorised RF-contained setup), the waterfall filled toward a near-continuous pulse wall, the message rate rose sharply, the share of frames in the higher `local.accepted` error-correction buckets grew, and `strong_signals` climbed with `peak_signal` approaching 0 dBFS. The point is the two-view method: the waterfall says the channel is busy or interfered, and the decoder statistics say the busyness is costing CRC-valid messages and effective range [strohmeier2014security][schaefer2014opensky].

Read the measured message rate and error distribution from your own `stats.json` rather than assuming them; the EUROCONTROL low-fruit threshold of roughly 4000 messages per second [eurocontrol2007adsb] and the ~33 percent order-of-magnitude loss figure [strohmeier2014security] are documented reference anchors to compare against, not values to report as your result. `[FILL: insert measured message rate, local.accepted bucket distribution, local.signal / peak_signal, and strong_signals from your own bench run, for both 1090 and, if surveyed, 978 MHz.]`

## Remediation

Channel occupancy and interference at 1090/978 MHz are a resilience-and-reception problem, not a confidentiality one (there is nothing to protect and nothing to decrypt); remediation is about receiving honestly and not over-trusting a thin picture [strohmeier2014security].

- Developer (receiver / decoder software). Expose occupancy and quality telemetry, message rate, the error-correction bucket distribution, signal and peak-signal levels, and a strong-signal/overload count, so downstream systems can see a congested or clipped channel rather than silently trusting a sparse feed [readsb]. Prefer enhanced decoding that recovers overlapping (garbled) frames, which the standards material notes improves resistance to fruit [eurocontrol2007adsb].

- Integrator (ground station / sensor network). Engineer the receive chain for the local occupancy: a 1090 MHz band-pass filter and LNA to lift weak traffic and reject out-of-band emitters, and, at busy sites, directional or sector antennas that cut fruit and restore range [eurocontrol2007adsb]. Do not treat a single receiver's picture as complete; fuse multiple sites so a channel bottleneck at one location is visible and covered, which is the design rationale of large sensor networks [schaefer2014opensky]. Never let a thinned or denied picture silently drive a safety- or security-relevant decision.

- Operator (researcher / SOC running a receiver). Run this survey as a periodic baseline so a new carrier, a sudden occupancy or error-rate spike, or a coincident range collapse is detectable as a change rather than mistaken for a quiet sky [strohmeier2014security]. Keep the chain receive-only: confirming and measuring the channel is passive and generally lawful, but transmitting on 1090/978 MHz is protected aviation safety spectrum and belongs only to the Attack-layer control, done over a conducted (cabled) or shielded (Faraday) path on authorised equipment, never radiated on-air under any circumstances [costin2012ghost].
