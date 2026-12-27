---
id: RFSAM-ADSB-AP-01
title: Assess air-picture plausibility and cross-checks
protocol: ADSB
layer: AP
criticality: medium
applicability:
  - ADS-B
  - 1090ES
  - 978 UAT
  - Mode S Extended Squitter
deferred: false
objective: >-
  Determine whether the air-picture layer (the tracking display, the fusion /
  aggregator, and any downstream logic that consumes the ADS-B feed) applies
  plausibility and cross-check logic, so that a forged, implausible, single-source
  or absent track is detected and surfaced rather than trusted silently, and the
  system degrades safely when the feed is denied; assessed entirely receive-only
  against the live or captured feed, transmitting nothing on 1090 / 978 MHz.
intro: >-
  ADS-B is an unauthenticated one-way broadcast, so the link cannot be secured and
  the only real defence lives above the frames: in whether the air picture built
  from them is sanity-checked before anyone acts on it. This Application-layer
  control verifies that consumer side, it feeds the live or captured stream (and
  locally crafted test frames, never radiated) into the display and into
  plausibility code and checks whether anomalies, single-source tracks and feed
  loss are flagged rather than accepted as truth.
prerequisites:
  hardware:
    - 'A receive-only SDR tuned to 1090 MHz (RTL-SDR V4 is the canonical cheap receiver; HackRF One, bladeRF or USRP also receive), a quarter-wave (~6.9 cm) 1090 MHz antenna, ideally a 1090 MHz band-pass filter and LNA. For a cross-receiver / MLAT check, a second receiver (or a second site, or an external feed). No transmitter is used or required.'
  software:
    - 'A 1090ES decoder serving a network feed (dump1090 or readsb), the air-picture front end under test (tar1090, or the operators own tracking display / aggregator), and pyModeS to decode message contents and code plausibility / anti-spoof checks on the feed.'
  signal:
    freq: '1090 MHz (Mode S Extended Squitter / 1090ES) worldwide; 978 MHz UAT additionally in the US for lower-altitude general aviation. This control works on the decoded feed, so it is link-agnostic above the decoder.'
    bandwidth: '~2 MHz at the receiver (the decoder samples 2 to 2.4 MS/s); this control operates on decoded frames, not raw I/Q.'
    modulation: 'Pulse-Position Modulation (PPM) at 1 Mbps; a 112-bit Extended Squitter (8 us preamble + 112 us data)'
  skill: intermediate
attacks:
  - name: Unvalidated ingestion (forged track reaches situational awareness)
    refs:
      - schaefer2013experimental
      - strohmeier2014security
    impact: >-
      A forged but CRC-valid frame is rendered on the display and fed to
      downstream logic as a genuine aircraft because the air-picture layer applies
      no plausibility check, so a human or an automated decision acts on an
      aircraft that does not exist.
    preconditions: >-
      The consumer treats any CRC-valid decoded frame as trusted and surfaces no
      confidence or anomaly indication; the link itself provides no authenticity
      to lean on.
    summary: >-
      Without a plausibility gate the application layer promotes an unauthenticated
      broadcast straight into situational awareness.
  - name: Implausible-kinematics acceptance (no physical sanity check)
    refs:
      - strohmeier2014security
      - strohmeier2014realities
    impact: >-
      A track that teleports, reports impossible speed or climb rate, or sits at a
      position inconsistent with the receiver geometry is shown and tracked
      normally, so a moved or corrupted track is indistinguishable from a real one
      to the operator.
    preconditions: >-
      The display / tracker does not test decoded kinematics or position geometry
      against physical limits before plotting them.
    summary: >-
      The defining non-cryptographic defence (kinematic and geometric plausibility)
      is either absent or not surfaced, so impossible motion is accepted.
  - name: Single-source trust and silent feed loss
    refs:
      - schaefer2014opensky
      - strohmeier2014security
    impact: >-
      A track present at only one receiver is taken as corroborated truth with no
      cross-check, and a congested, jammed or dropped feed produces a thinned or
      frozen picture that the consumer shows without marking it stale or
      untrusted, so denial of the air picture passes unnoticed.
    preconditions: >-
      No multilateration or independent corroboration is fused, and the consumer
      has no staleness / feed-health signal that distinguishes a quiet sky from a
      lost feed.
    summary: >-
      Over-trusting a single unauthenticated source and failing to flag absent data
      turn both spoofing and denial into silent failures at the application layer.
references:
  - key: schaefer2013experimental
    title: Experimental Analysis of Attacks on Next Generation Air Traffic Communication
    authors: 'M. Schäfer, V. Lenders, I. Martinovic'
    venue: 'ACNS 2013 (Applied Cryptography and Network Security), LNCS 7954, Springer'
    year: 2013
    url: 'https://doi.org/10.1007/978-3-642-38980-1_16'
    type: paper
  - key: strohmeier2014security
    title: On the Security of the Automatic Dependent Surveillance-Broadcast Protocol
    authors: 'M. Strohmeier, V. Lenders, I. Martinovic'
    venue: 'IEEE Communications Surveys & Tutorials (arXiv:1307.3664)'
    year: 2014
    url: 'https://arxiv.org/abs/1307.3664'
    type: paper
  - key: strohmeier2014realities
    title: 'Realities and Challenges of NextGen Air Traffic Management: The Case of ADS-B'
    authors: 'M. Strohmeier, M. Schäfer, V. Lenders, I. Martinovic'
    venue: IEEE Communications Magazine 52(5)
    year: 2014
    url: 'https://ora.ox.ac.uk/objects/uuid:dae3c7a3-e624-46c4-97d7-91eb69f1c14b'
    type: paper
  - key: schaefer2014opensky
    title: 'Bringing up OpenSky: A Large-scale ADS-B Sensor Network for Research'
    authors: 'M. Schäfer, M. Strohmeier, V. Lenders, I. Martinovic, M. Wilhelm'
    venue: ACM/IEEE IPSN 2014
    year: 2014
    url: 'https://www.cs.ox.ac.uk/files/7238/ipsn2014.pdf'
    type: paper
tools:
  - tar1090
  - pymodes
  - dump1090
  - readsb
bsam: []
resources:
  - RFSAM-RES-21
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

ADS-B provides no authenticity or integrity on the link (RFSAM-ADSB-LL-01 assesses that directly, and RFSAM-ADSB-AT-01 exercises its consequence by forging frames), and the standard cannot add cryptography without changing the protocol and its spectrum budget [strohmeier2014security]. The security literature is consistent on where the remaining defence lives: not in the radio, but above it, in the plausibility checks and cross-source verification applied to the decoded stream before it becomes situational awareness [strohmeier2014security][strohmeier2014realities]. This Application-layer control assesses that consumer side. It does not ask whether the link is authenticated (it is not), it asks whether the system that turns frames into a tracked air picture actually tests what each aircraft asserts, and whether it fails safe when the feed is denied.

The air-picture layer is where decoded DF17 / DF18 frames become tracks: a frame stream from a decoder (dump1090 or readsb) is rendered as a live map by a front end such as tar1090, and often fused with other receivers or feeds, then consumed by a human or by downstream logic. The non-cryptographic defences catalogued in the survey literature all operate here: kinematic and geometric plausibility (reject impossible speeds, climb rates, jumps, or positions inconsistent with the receivers own range and antenna geometry), consistency of the even/odd CPR position pair, ICAO-address sanity (addresses that should not be airborne, or that appear from impossible directions), and cross-receiver corroboration, chiefly multilateration (MLAT), which times the same frame at several stations to fix an aircraft independently of what it claims [strohmeier2014security][schaefer2013experimental]. Large sensor networks were built in part to make this cross-receiver view possible and to study message loss and collisions across many sites [schaefer2014opensky].

Three application-layer weaknesses follow when those checks are missing or not surfaced. **Unvalidated ingestion**: a forged, CRC-valid frame (the kind RFSAM-ADSB-AT-01 produces on a contained bench) is promoted straight to the display and to any decision logic, because a CRC-valid frame is treated as a trusted one [schaefer2013experimental][strohmeier2014security]. **Implausible-kinematics acceptance**: a moved or corrupted track with impossible motion is plotted normally because nothing tests the physics [strohmeier2014security][strohmeier2014realities]. **Single-source trust and silent feed loss**: a track seen at only one receiver is taken as corroborated, and a congested, jammed or dropped feed (the occupancy and denial conditions RFSAM-ADSB-SP-01 measures at the channel) produces a thinned or frozen picture the consumer shows without marking it untrusted, so a denial of the air picture passes unnoticed [schaefer2014opensky][strohmeier2014security].

> [!FLAG] the specific set of plausibility checks (kinematics, CPR consistency, receiver-geometry range, ICAO sanity) and MLAT as the standard cross-check are drawn from the survey and realities papers [strohmeier2014security][strohmeier2014realities]; which of these a given target consumer actually implements and surfaces is exactly what this control measures, do not assume any are present.

This control is receive-only throughout. Receiving and decoding ADS-B is passive and generally lawful; the test frames used in step 3 are crafted and injected locally into the consumers own network input (a hex string or a local Beast stream), never modulated onto a radio. Nothing is transmitted on 1090 or 978 MHz. Active RF injection to test a receiver is the legally sensitive Attack-layer control (RFSAM-ADSB-AT-01), done only over a conducted or shielded path, and is deliberately not part of this one.

## Procedure

> Receive-only throughout. Steps 1 to 2 and 4 to 6 observe the live or captured feed; step 3 feeds locally crafted frames into the consumers own network input on the loopback interface and transmits nothing. Do not transmit on 1090 / 978 MHz at any step (that is RFSAM-ADSB-AT-01, done only over a conducted or shielded path on authorised equipment).

1. Establish the normal air picture and record what the consumer surfaces. Run the decoder so it serves a JSON / Beast feed, point the air-picture front end at it, and note what quality information is shown per track (a confidence or anomaly flag, a source/receiver count, a last-seen / staleness indicator), or that none is shown.
   ```bash
   readsb --device-type rtlsdr --net --write-json /run/readsb --write-json-every 1
   # then serve tar1090 against /run/readsb and open its map
   ```
   Expected: a live map of real local aircraft keyed by ICAO address. Write down, for one real track, exactly what the display tells an operator about trustworthiness: in a plain decoder-plus-map stack this is typically position, altitude and callsign only, with no confidence, no receiver count and no explicit staleness marker, which is itself the first finding about how much the consumer is trusting an unauthenticated feed.

2. Run plausibility checks in code against the same feed and compare them with what the display does. Use pyModeS to decode contents and apply simple physical and geometric sanity tests (position inside the receivers plausible range, speed and vertical rate within physical limits, consistent even/odd CPR pair), so you have an independent anomaly verdict to hold the consumer against (RFSAM-RES-21).
   ```bash
   python3 -c "import pyModeS as pms; m='8D40621D58C382D690C8AC2863A7'; print('DF', pms.df(m), 'ICAO', pms.adsb.icao(m), 'TC', pms.adsb.typecode(m), 'CRC', pms.crc(m))"
   ```
   Expected: `DF 17 ICAO 40621d TC 11 CRC 0` for this standard airborne-position example frame. Extend this into a small checker that reads the live Beast / raw stream (`nc 127.0.0.1 30002`) and flags frames whose decoded position, speed or vertical rate violate your limits. The finding is the gap: your code flags an implausible track that the display plotted without comment.

3. Feed locally crafted anomalous frames into the consumer and see whether it flags them. Build a test frame with impossible kinematics or an out-of-range position as a local hex string (or alter a captured frame), recompute its CRC so it is well formed, and push it only into the decoders / displays own network input on loopback. This is a software test of the consumer, nothing is modulated or radiated.
   ```bash
   # craft a CRC-valid test frame locally (no radio involved)
   python3 -c "import pyModeS as pms; body='8D40621D58C382D690C8AC28'; print('*'+body+format(pms.crc(body+'000000', encode=True),'06X')+';')"
   # replay it into a local decoder/aggregator input (loopback only)
   printf '*8D...crafted...;\n' | nc 127.0.0.1 30001
   ```
   Expected: the crafted track appears on the display. Record whether the air-picture layer rejects it, marks it anomalous / low-confidence, or plots it silently as a normal aircraft. Silent acceptance is the unvalidated-ingestion and implausible-kinematics finding made concrete, entirely in local software.

4. Test absent and degraded data handling. Stop the decoder feed (or let the live picture thin during low traffic) and watch the front end: does it mark tracks stale, show a feed-health or last-update indicator, and visibly distinguish a lost feed from an empty sky, or does it freeze the last picture or blank out with no warning.
   ```bash
   # observe staleness handling, then interrupt the feed
   # (Ctrl-C the decoder from step 1 and watch the map)
   ```
   Expected: a safe consumer ages out or greys stale tracks and signals that the feed is lost; an unsafe one shows a frozen or silently empty picture. This is the application-layer view of the denial condition that RFSAM-ADSB-SP-01 measures at the channel: here the question is whether the consumer tells the operator the picture is no longer trustworthy.

5. Check cross-source corroboration. Determine whether the consumer fuses more than one receiver or an independent source (MLAT, a second site, radar, or an external aggregator) and whether a single-receiver-only track is distinguishable from a corroborated one. With only one receiver, confirm there is no corroboration at all; where a network or MLAT is claimed, confirm a track seen at one station alone is marked differently from a multilaterated one [schaefer2014opensky].
   ```bash
   # inspect whether tracks carry a source/receiver count or an MLAT flag in the feed
   jq '.aircraft[] | {hex, mlat, tisb, seen}' /run/readsb/aircraft.json | head
   ```
   Expected: fields such as `mlat` and `tisb` reveal whether a position is multilaterated or single-source; an empty `mlat` array everywhere means every track is single-source and uncorroborated, so a spoof at one receiver cannot be cross-checked.
   > [!FLAG] the `aircraft.json` field names (`mlat`, `tisb`, `seen`) are from the readsb JSON output; confirm them against your decoder version README-json before relying on them, and note that their presence indicates capability, not that corroboration is actually enforced before a track is trusted.

6. Record the application-layer resilience finding: for each of the three weaknesses (unvalidated ingestion, implausible-kinematics acceptance, single-source trust / silent feed loss), whether the consumer detected and surfaced the condition or accepted it silently, and what downstream system (operator display, aggregator, collision or security logic) would have acted on the untrusted data. The finding is the consumers behaviour, not the links (which RFSAM-ADSB-LL-01 already establishes has no authenticity).

## Field case

An illustrative receive-only walkthrough against a single-receiver decoder-plus-map stack; the bracketed `[FILL: ...]` values are placeholders for the operators own observations and must not be presented as measured results. Setup: an RTL-SDR V4 on a quarter-wave 1090 MHz whip feeding readsb, with tar1090 as the display; no transmitter present, nothing radiated.

Baseline (step 1): the map showed [FILL: number of real local aircraft] tracks keyed by ICAO address, each with position, altitude and callsign. The display surfaced [FILL: what, if any, confidence / receiver-count / staleness indicator was visible per track], which sets how much trust the consumer is placing in an unauthenticated feed with no visible corroboration.

Independent plausibility (step 2): a pyModeS checker on the live Beast stream flagged [FILL: count] frames per [FILL: window] as implausible (position outside plausible receiver range, or speed / vertical rate beyond physical limits), against which the displays silent plotting of the same tracks is the gap being measured.

Crafted-frame test (step 3): a locally crafted CRC-valid frame with [FILL: describe the impossible kinematics or out-of-range position used] was pushed into the local decoder input on loopback (nothing radiated). Result: [FILL: did the air-picture layer reject it, mark it anomalous / low-confidence, or plot it silently as a normal aircraft]. The example frame `8D40621D58C382D690C8AC2863A7` and ICAO `40621d` are the standard ADS-B airborne-position documentation values (DF17, type code 11), used here as a reproducible decode, not as captured local traffic.

Absent-data handling (step 4): on stopping the feed, the display [FILL: aged out / greyed / signalled feed loss, or froze / blanked silently], i.e. it [FILL: did or did not] distinguish a lost feed from an empty sky. Cross-source (step 5): `jq '.aircraft[] | {hex, mlat}'` showed [FILL: whether any track carried a non-empty mlat array]; with one receiver, every track was single-source and uncorroborated. Every bracketed field is left for the operators real run.

## Remediation

ADS-B authenticity cannot be added at the link layer, so the application layer is where over-trust is actually prevented: by sanity-checking the broadcast, corroborating it, and failing safe when it is denied [strohmeier2014security][strohmeier2014realities]. This control verifies whether that is done; the guidance below is what a failing finding should drive.

- **Developer (air-picture / tracking software):** do not treat a CRC-valid frame as a trusted track. Implement plausibility checks on the decoded stream, physically impossible kinematics (jumps, impossible speeds or climb rates), positions inconsistent with the receivers own range and antenna geometry, inconsistent even/odd CPR pairs, and ICAO addresses that should not be airborne or that appear from impossible directions, and expose a per-track confidence / anomaly flag rather than a binary plotted / not-plotted [strohmeier2014security]. Make feed health explicit: age out stale tracks, show a last-update and feed-loss indicator, and never silently freeze or blank the picture.

- **Integrator (system fusing the feed):** corroborate ADS-B against an independent source before acting on it. Fuse cross-receiver multilateration (MLAT), which fixes an aircraft independently of what it claims, and primary / secondary radar where available, and mark single-source tracks as uncorroborated; never let a single unauthenticated broadcast drive a safety- or security-relevant decision [strohmeier2014realities][schaefer2014opensky]. Define and test the fail-safe behaviour for a thinned, jammed or lost feed so that denial of the picture degrades visibly rather than silently.

- **Operator / asset owner:** run this assessment as a periodic baseline of what the air-picture layer trusts and surfaces, and alert on the spoofing and denial patterns it would otherwise hide (sudden ghost or duplicated tracks, implausible kinematics, tracks seen at only one receiver, a sudden thinning or freeze against a known baseline). Have a written procedure for when the picture is untrustworthy, and treat every display or logic path that ingests ADS-B as consuming untrusted input.

- **Note on active testing:** this control is receive-only and crafts test frames only in local software on loopback. Validating the RF injection side (RFSAM-ADSB-AT-01) means transmitting on 1090 MHz, which is protected aviation safety spectrum affecting real air-traffic systems; do that only as authorised lab work over a conducted (cabled) or shielded (Faraday) path into your own receiver, with explicit permission, never radiated on-air under any circumstances.
