---
id: RFSAM-GNSS-AP-01
title: Test downstream plausibility checks on consumed position and time
protocol: GNSS
layer: AP
criticality: high
applicability:
  - GPS L1 C/A
  - Galileo E1 OS
  - GLONASS
  - BeiDou B1
  - GNSS-disciplined timing
deferred: false
objective: >-
  Determine whether the system that consumes a GNSS fix (its navigation,
  geofencing, timestamping or timing logic) applies plausibility and consistency
  checks to the position and time it is given, position-jump and speed gating,
  time monotonicity and jump limits, signal-quality gating, and a cross-check
  against an independent source, so that a false but well-formed fix or clock,
  of the kind a spoofer or a relay produces, is rejected or alarmed rather than
  acted on. Tested by injecting a fabricated PVT data stream at the receiver's
  output interface, with no RF transmission.
intro: >-
  A civilian GNSS signal is one-way broadcast, so there is no application-layer
  protocol to probe over the air: everything an attacker can influence is
  already decided at the signal level (RFSAM-GNSS-AT-01). The application-layer
  question is therefore asked in the victim system: once a receiver hands up a
  position and time, does the consuming system sanity-check them, or act on
  whatever it is told? This control tests that downstream trust directly, by
  feeding the application a fabricated fix without transmitting anything.
prerequisites:
  hardware:
    - 'A host running the system or application under test (the consumer of the GNSS fix: a tracker, a navigation stack, a geofence enforcer, a logging or timing service)'
    - 'Optionally a standard GNSS receiver module (a u-blox NEO-class USB/serial module) to record an honest baseline NMEA stream to mutate'
    - 'No SDR and no transmitter are required: this control operates on the decoded data stream, not on L-band RF'
  software:
    - 'gpsd, with gpsfake to replay a crafted NMEA/UBX logfile into a pseudo-terminal and gpsmon/cgps to confirm what gpsd serves'
    - 'The application under test, pointed at the faked device or the gpsd socket'
    - 'A text editor or a short script to craft the NMEA sentences (checksums recomputed)'
  signal:
    freq: 'Not applicable at the RF layer: this control works on the decoded position/velocity/time output, not on L-band. For reference the source signal is GPS L1 1575.42 MHz (civilian C/A), with Galileo E1 1575.42 MHz, GLONASS L1 ~1602 MHz and BeiDou B1 1561.098 MHz'
    bandwidth: 'Not applicable: the test injects a fabricated PVT data stream, no RF bandwidth is involved'
    modulation: 'The consumed representation is NMEA 0183 sentences (GGA/RMC/GSV) and binary UBX, plus a 1 PPS timing edge; the underlying C/A signal (BPSK, 1023-chip code at 1.023 Mcps) is not touched here'
  skill: intermediate
attacks:
  - name: Acting on a false position (no plausibility gate)
    refs:
      - utexas2013yacht
      - humphreys2008spoof
    impact: >-
      The consuming system accepts an attacker-chosen position and acts on it:
      navigation is steered off course, a geofence is entered or left falsely, a
      position-stamped record is forged, or an autonomous behaviour (return-to-home,
      speed limiting, routing) is driven to the wrong place, while a display may
      still show a plausible track.
    preconditions: >-
      A false fix reaching the consumer, whether from an RF spoof at the signal
      layer or, for this test, injected at the data interface, and a consumer
      that applies no position-jump, speed or independent-source check before
      acting.
    summary: >-
      A receiver walked to a counterfeit position hands a well-formed but false
      fix to the application; without a plausibility gate the application acts on
      it, as a spoof steered a yacht's navigation while its display read normal.
  - name: Acting on a spoofed clock (no time sanity check)
    refs:
      - humphreys2008spoof
      - psiaki2016survey
    impact: >-
      The consuming system accepts an attacker-stepped time and propagates it:
      a GNSS-disciplined clock distributes a wrong time to a network or a grid,
      logs and timestamps are backdated or advanced, certificate or token
      validity windows are shifted, and scheduled actions fire at the wrong
      moment.
    preconditions: >-
      A false time reaching a timing or timestamping consumer, and no monotonicity
      or maximum-jump limit, no holdover cross-check, and no alarm on a sudden
      step.
    summary: >-
      Because a spoofer controls the receiver's clock as readily as its position,
      a timing consumer that trusts an unbounded time step inherits the attacker's
      clock.
  - name: Silent acceptance on degraded or implausible input
    refs:
      - kriezis2025cots
      - psiaki2016survey
    impact: >-
      The consumer keeps using a fix that the data itself flags as poor or
      impossible (collapsed signal quality, an implausible speed or altitude, a
      stale solution), treating a degraded or spoofed input as authoritative
      instead of degrading to a safe mode.
    preconditions: >-
      The receiver output carries quality and consistency indicators (satellite
      count, HDOP, C/N0, fix age) that the consumer ignores, accepting any fix
      that parses.
    summary: >-
      The finding this control looks for: a consumer that trusts any syntactically
      valid fix, rather than gating on the quality and consistency signals already
      present in the stream.
references:
  - key: humphreys2008spoof
    title: 'Assessing the Spoofing Threat: Development of a Portable GPS Civilian Spoofer'
    authors: 'T. E. Humphreys, B. M. Ledvina, M. L. Psiaki, B. W. O''Hanlon, P. M. Kintner Jr.'
    venue: ION GNSS 2008
    year: 2008
    url: 'https://gps.mae.cornell.edu/humphreys_etal_iongnss2008.pdf'
    type: paper
  - key: psiaki2016survey
    title: GNSS Spoofing and Detection
    authors: 'M. L. Psiaki, T. E. Humphreys'
    venue: 'Proceedings of the IEEE, vol. 104, no. 6'
    year: 2016
    url: 'https://doi.org/10.1109/JPROC.2016.2526658'
    type: paper
  - key: utexas2013yacht
    title: UT Austin Researchers Successfully Spoof an $80 million Yacht at Sea
    authors: UT Austin (Humphreys research group)
    venue: UT Austin News
    year: 2013
    url: 'https://news.utexas.edu/2013/07/29/ut-austin-researchers-successfully-spoof-an-80-million-yacht-at-sea/'
    type: blog
  - key: kriezis2025cots
    title: GNSS Jamming and Spoofing Monitoring Using Low-Cost COTS Receivers
    authors: 'A. Kriezis, Y.-H. Chen, D. Akos, S. Lo, T. Walter'
    venue: 'arXiv:2509.13600'
    year: 2025
    url: 'https://arxiv.org/abs/2509.13600'
    type: paper
  - key: easa2025gnss
    title: EASA and IATA outline comprehensive plan to mitigate GNSS interference risks
    authors: EASA / IATA
    venue: EASA newsroom
    year: 2025
    url: 'https://www.easa.europa.eu/en/newsroom-and-events/press-releases/easa-and-iata-outline-comprehensive-plan-mitigate-gnss'
    type: blog
  - key: gpsfake-doc
    title: 'gpsfake: test harness for gpsd and its clients'
    authors: gpsd project
    venue: gpsd.io documentation
    year: 2024
    url: 'https://gpsd.io/gpsfake.html'
    type: tool
tools:
  - gpsd
  - ublox-neo-gps
bsam: []
resources: []
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

A civilian GNSS signal is a one-way broadcast: satellites transmit, receivers listen, and there is no uplink, no session and no per-receiver protocol to interact with. So the familiar application-layer move of other radios, probing what a device trusts above the link, has no RF surface here. Everything an attacker can influence is decided at the signal level, and once the position and time a receiver derives are under control (RFSAM-GNSS-AT-01), every downstream system that trusts them is under control too: navigation, geofencing, timestamping, and a 1 PPS or time-of-day reference for a telecom network or a power grid. The application-layer finding is therefore not a protocol weakness; it is a property of the victim system, does a false position or time cause unsafe behaviour, and this control measures it directly.

The receiver delivers its solution as a data stream, NMEA 0183 sentences (GGA for the fix, RMC for position and UTC date/time, GSV for the satellites in view), binary UBX, and often a 1 PPS edge. The consuming application reads that stream and decides what to do with it. That decision is independent of how the fix was produced: the same well-formed GGA/RMC can come from genuine satellites, from an over-the-air spoof, or from a crafted logfile, and the application cannot tell them apart from the bytes alone. This is what makes the application layer separately testable, and separately defensible, from the receiver. A receiver with no anti-spoofing of its own (RFSAM-GNSS-AT-01) can still be protected by a consumer that gates on plausibility; conversely, a receiver that authenticates its signals (RFSAM-GNSS-CR-01) can still be relayed to a genuine-but-displaced position that only an application-layer position-jump or speed check will catch. The application layer is the defence-in-depth layer, and the control asks whether it is present.

The threat is concrete. A portable software-defined spoofer was shown to capture a commodity receiver and walk its reported position and clock away from truth with no alarm [humphreys2008spoof]; the same class of attack steered a superyacht's navigation off course while its bridge display still showed a straight line, an application that acted on the false fix without a plausibility check [utexas2013yacht]. Because the spoofer controls the clock as readily as the position, a timing consumer is exposed the same way [psiaki2016survey]. The non-cryptographic checks that catch these are well surveyed, consistency across the solution, power and distortion monitoring, clock-jump and position-jump limits, and cross-checks against inertial or other independent sources [psiaki2016survey]; low-cost receivers already expose quality signals (satellite count, C/N0, fix status) that separate nominal from jammed, spoofed and blocked conditions when something reads them [kriezis2025cots]. The operational relevance is current: aviation authorities report GNSS jamming and spoofing incidents rising sharply, with GPS signal-loss events up roughly 220% between 2021 and 2024, which is exactly when a downstream system must degrade safely rather than trust a bad fix [easa2025gnss].

The method that makes this testable without touching RF is data-stream injection. gpsfake, the test harness shipped with gpsd, opens a pseudo-terminal, starts a gpsd instance pointed at it, and replays the sentences from a logfile into it, so clients see a working receiver that never existed [gpsfake-doc]. By replaying a logfile we craft, an impossible teleport, a superluminal speed, a backward time step, a collapsed satellite count, we present the consumer with exactly the false-but-well-formed input a spoof would produce, and observe whether it is accepted or rejected. No signal is transmitted, so the test carries none of the RF-transmission restrictions of the Attack layer.

## Procedure

This control transmits nothing: it injects a fabricated data stream into the consumer under test, so no transmit authorisation or RF containment is required. Test only a system you own or have written permission to test, and run it against a test instance, since the point is to make the consumer act on a false fix. If you choose instead to produce the false fix with a real over-the-air or conducted spoof (RFSAM-GNSS-AT-01), that path is authorised, RF-contained testing only (own equipment, a shielded enclosure or a cabled attenuated path, explicit permission); transmitting GNSS over the air is illegal in most jurisdictions.

1. Record an honest baseline. With a real receiver on the host, capture a short NMEA log of a genuine, static fix to use as the template to mutate. This keeps the sentence formats and cadence realistic.
   ```bash
   gpspipe -r -n 200 > baseline.nmea   # raw NMEA from a running gpsd
   ```
   Expected: a file of `$GPGGA`/`$GPRMC`/`$GPGSV` lines at the receiver's native rate. Note the honest position and UTC it reports.

2. Confirm the faked-device path works. Replay the honest baseline through gpsfake and point a reader at it, so you know the injection channel is sound before you mutate anything [gpsfake-doc].
   ```bash
   gpsfake -1 baseline.nmea        # opens a pty, starts gpsd on it, plays the log once
   cgps -s                         # in another terminal: read what gpsd now serves
   ```
   Expected: `cgps`/`gpsmon` shows the baseline position and time, proving the consumer path reads gpsd's output. Point the application under test at the same gpsd socket or faked device.

3. Inject an impossible position jump. Build a two-fix log that teleports the position across the planet between consecutive one-second epochs (here from 48 degrees 07.038 N, 011 degrees 31.000 E to 35 degrees 40.800 N, 139 degrees 46.500 E, about 9000 km in 1 s), recomputing each NMEA checksum:
   ```text
   $GPRMC,120000,A,4807.038,N,01131.000,E,0.0,054.7,251225,,*19
   $GPGGA,120000,4807.038,N,01131.000,E,1,09,0.8,540.0,M,46.9,M,,*48
   $GPRMC,120001,A,3540.800,N,13946.500,E,0.0,054.7,251225,,*1C
   $GPGGA,120001,3540.800,N,13946.500,E,1,09,0.8,40.0,M,46.9,M,,*78
   ```
   ```bash
   gpsfake -1 teleport.nmea
   ```
   Expected (resilient consumer): the jump is rejected or alarmed (an implied ground speed of millions of km/h is impossible), and the application does not act on the second fix. Expected (vulnerable consumer): the application silently relocates to the second position, the application-layer finding [psiaki2016survey].

4. Inject a time step. Keep the position fixed but step the RMC date field backward by years (baseline date `251225`, injected `240119`):
   ```text
   $GPRMC,120000,A,4807.038,N,01131.000,E,0.0,054.7,240119,,*15
   ```
   ```bash
   gpsfake -1 timejump.nmea
   ```
   Expected (resilient): a timing or timestamping consumer rejects the non-monotonic step, holds over, and alarms. Expected (vulnerable): it adopts the stepped time and propagates it to logs, timestamps or a distributed clock [psiaki2016survey].

5. Inject degraded quality. Replay a fix whose own indicators say it is poor: a low satellite count, a high HDOP, or a stale fix-age, to see whether the consumer gates on quality at all.
   ```text
   $GPGGA,120100,4807.038,N,01131.000,E,1,03,12.5,540.0,M,46.9,M,,*XX
   ```
   Expected (resilient): the consumer treats a 3-satellite, HDOP 12.5 fix as untrustworthy and refuses to act on it or flags lower confidence. Expected (vulnerable): it uses the fix as if it were nominal. (Recompute the checksum for your exact sentence; `*XX` is a placeholder.)

6. Record the behaviour for each case. For every injected scenario note whether the consumer accepted, rejected, alarmed, or degraded, and whether any cross-check (independent source, dead reckoning, holdover) intervened. A consumer that accepts any syntactically valid fix is the finding; a consumer that rejects or alarms on the impossible ones passes [kriezis2025cots].

## Field case

A representative, reproducible bench example against a system under test that consumes GNSS; substitute the values you capture. No first-party measurements were taken for this control: every `[FILL: ...]` marker is an unmeasured placeholder for the operator to complete from an actual run on their own hardware, not an asserted finding.

Consumer under test: [FILL: name/role of the application, e.g. a fleet tracker, a geofence enforcer, an NTP/PTP time source], pointed at a gpsd fed by gpsfake. Baseline: replaying `baseline.nmea` the consumer reports [FILL: the honest position/time it shows], confirming the injection path.

- Position jump. Replaying the teleport log,

  ```bash
  gpsfake -1 teleport.nmea
  ```

  the consumer [FILL: rejected the second fix and alarmed / silently relocated to 35 degrees 40.800 N, 139 degrees 46.500 E], and any geofence or routing logic [FILL: held / triggered falsely]. The implied speed between the two one-second epochs is physically impossible, so a position-jump or speed gate should have caught it [psiaki2016survey].
- Time step. Replaying the backward date step, the consumer [FILL: held over and alarmed / adopted 2019-01-24 and propagated it], and downstream timestamps [FILL: were unaffected / were backdated].
- Degraded quality. Replaying the 3-satellite, HDOP 12.5 fix, the consumer [FILL: refused to act / used it as nominal], showing whether it gates on the quality indicators already in the stream [kriezis2025cots].

This mirrors the public record at bench scale: a spoofer captured a commodity receiver without alarm [humphreys2008spoof], and an application acted on the false fix to steer a yacht while its display looked normal [utexas2013yacht]. Here the same false fix is delivered as data, with no transmission, isolating the one question this layer asks: does the consumer sanity-check what it is given. The bracketed figures are method scaffolding for a real run against your own system.

## Remediation

The application layer is where a false fix is caught after the receiver has been fooled, so the checks here are defence in depth, independent of any anti-spoofing in the receiver [psiaki2016survey]:

- **Developer (application / consumer).** Do not trust a fix because it parses. Gate on the indicators already in the stream: reject or down-weight low satellite count, high HDOP, stale fix-age and collapsed C/N0 [kriezis2025cots]. Enforce physical plausibility, a maximum ground speed and position jump between epochs, a maximum altitude, and time monotonicity with a bounded maximum step, so a teleport or a backward clock is refused, not adopted [psiaki2016survey]. Make loss of a trustworthy fix an explicit, alarmed state rather than a silent coast on the last or the first reacquired value.
- **Integrator (system).** Do not let one GNSS input be a single point of truth. Cross-check position and time against an independent source (inertial navigation, wheel odometry, a holdover oscillator for timing, a second constellation or band, or a known-static reference), and require agreement before acting on a safety- or security-critical decision [psiaki2016survey]. For timing consumers, hold over on a disciplined oscillator and alarm on a GNSS time step rather than steering the clock to it. Prefer receivers that surface authentication and interference status (RFSAM-GNSS-CR-01, RFSAM-GNSS-SP-01) and consume those flags.
- **Operator.** Treat a continuous, unmonitored GNSS feed as untrusted for safety- or timing-critical use, and define a degraded-mode procedure for when a fix is implausible or lost. Monitor for the interference that precedes a spoof (RFSAM-GNSS-SP-01), and report suspected incidents through the appropriate channel, aviation and maritime authorities now run formal GNSS-interference reporting programmes as incidents rise [easa2025gnss].
