---
id: RFSAM-SATCOM-PHY-01
title: Demodulate the civil L-band downlink waveform
protocol: SATCOM
layer: PHY
criticality: low
applicability:
  - Iridium
  - Inmarsat Classic Aero
  - Inmarsat STD-C
  - Civilian L-band MSS
deferred: false
objective: >-
  Determine, receive-only, whether the civil L-band satellite downlink waveform
  can be demodulated at the physical layer to a raw symbol or burst stream using
  commodity SDR and open demodulators (Iridium DQPSK bursts via gr-iridium,
  Inmarsat Classic Aero and STD-C carriers via JAERO or SatDump), with no
  physical-layer transmission security (no low-probability-of-intercept
  spreading, no scrambling that requires a secret, no TRANSEC) preventing symbol
  recovery, and whether the physical observables themselves (Iridium burst
  timing, Doppler and beam geometry, Inmarsat carrier presence and duty cycle)
  leak metadata independent of any content decode.
intro: >-
  Civil L-band satcom carries its physical layer in the open. This
  Physical-layer control is the demodulation step that sits between confirming a
  signal is present (the Signal-presence control) and reading its framing (the
  Link-layer control): it locks the waveform and recovers the raw symbol or burst
  stream, and it shows that two things hold at the air interface without any key.
  First, the waveform demodulates with commodity hardware because it has no
  transmission-security layer. Second, the physical observables (how the bursts
  and carriers appear in time, frequency and Doppler) are a metadata leak that
  persists even where a payload is or becomes encrypted. It is strictly
  RECEIVE-ONLY and legally sensitive: these are other parties' transmissions, so
  observe only what you are permitted to, do not divulge or retain third-party
  content, and note that receiving may be lawful where decoding or divulging
  others' messages is not.
prerequisites:
  hardware:
    - 'An active (powered) L-band patch antenna with an LNA and the correct sky geometry (upward view with a clear sky for the Iridium low-earth-orbit passes; a fixed aim at the geostationary satellite azimuth and elevation for Inmarsat), with the SDR bias-tee enabled to power it. A receive-only SDR that reaches L-band: a HackRF One or USRP B210 gives the wide instantaneous bandwidth needed to catch Iridium bursts across the full 1616 to 1626.5 MHz band for the burst demodulator; an RTL-SDR Blog V4 (tuning to about 1.766 GHz) is enough to lock a single narrow Inmarsat carrier. These downlinks are weak, so an unpowered antenna typically recovers nothing.'
  software:
    - 'For Iridium, GNU Radio with gr-iridium (the burst detector and demodulator) to turn wideband I/Q into a raw frame or bit stream; optionally inspectrum to inspect burst duration, symbol rate and the DQPSK constellation offline. For Inmarsat, JAERO (Classic Aero and STD-C) or SatDump (STD-C pipeline) as the soundcard-style carrier demodulator. No link-layer message parsing or content retention is performed at this layer.'
  signal:
    freq: 'Civilian L-band satellite downlink. Iridium: 1616 to 1626.5 MHz (same band both directions). Inmarsat user downlinks: roughly 1518 to 1559 MHz (STD-C and Classic Aero carriers in the 1530s to 1540s MHz). Adjacent, and a separate wayfinder: the GNSS band 1559 to 1610 MHz, GPS L1 at 1575.42 MHz.'
    bandwidth: 'Iridium energy is spread across about 10.5 MHz as short bursts, so the burst demodulator wants a wideband capture (HackRF or USRP) rather than the ~2.4 MHz an RTL-SDR passes at once. Inmarsat carriers are narrow continuous lines a few kHz wide that a single narrowband receiver can lock.'
    modulation: 'Iridium: short DQPSK bursts on a TDMA/FDMA grid (brief flashes scattered across the band as spot beams sweep past), demodulated burst by burst. Inmarsat Classic Aero and STD-C: continuous low-rate narrowband carriers (Classic Aero is MSK-like at 600/1200 bps, demodulated like differentially encoded BPSK, with faster OQPSK channels at 8400/10500 bps).'
  skill: intermediate
attacks:
  - name: Open waveform demodulation (no physical-layer transmission security)
    refs:
      - jedermann2026iridium
      - griridium
      - jaero
    impact: >-
      A passive listener in the footprint can lock the downlink waveform and
      recover its raw symbol or burst stream with commodity SDR and open
      demodulators, because the civil air interface has no low-probability-of-
      intercept spreading, no scrambling that requires a secret and no
      transmission-security layer. The systematic Iridium radio-link measurement
      study reports that nearly all the signalling and radio communication
      protocols in use lack encryption, so symbol recovery succeeds with no key
      and is the precondition that makes every higher-layer reading reachable.
    preconditions: >-
      An active L-band antenna with the correct sky geometry and a wideband (for
      Iridium) or narrowband (for a single Inmarsat carrier) SDR inside the
      footprint. The downlink is a one-way broadcast, so no key, pairing or
      interaction with the satellite is required: demodulating the waveform (this
      control) is what establishes that the physical layer offers no barrier.
    summary: >-
      Locking and demodulating the waveform to a symbol or burst stream, with no
      key and only open tools, is the physical-layer finding: the air interface
      provides no transmission security, so the confidentiality of anything it
      carries rests entirely on the assumption that nobody is receiving.
  - name: Physical-layer metadata and traffic analysis (persists under encryption)
    refs:
      - jedermann2026iridium
      - pavur2020sok
    impact: >-
      The physical observables are a leak in their own right, independent of
      whether a payload is readable. Iridium burst timing, Doppler shift across a
      low-earth-orbit pass and ring-alert beam geometry, and Inmarsat carrier
      presence and duty cycle, reveal that a terminal is active, which satellite
      and beam it is using and a coarse location, by traffic analysis alone. This
      survives payload encryption: an encrypted link still radiates the same
      bursts and carriers. The Iridium measurement work further notes the absence
      of source authentication at the radio link, so an observer cannot
      distinguish a genuine physical-layer transmission from an injected one.
    preconditions: >-
      The same passive reception as above; deriving coarse geolocation needs
      burst timing or Doppler collected across a satellite pass, or carrier
      presence tracked over time for a geostationary terminal. No content decode
      is required for the metadata to be observable.
    summary: >-
      Even where content is or becomes encrypted, the burst and carrier structure
      at the physical layer leaks who is transmitting, through which satellite and
      roughly where, so this metadata exposure is distinct from and outlives the
      cleartext-content finding at the link layer.
references:
  - key: jedermann2026iridium
    title: Systematic Security Analysis of the Iridium Satellite Radio Link
    authors: 'E. Jedermann, P. Kulpinski, M. Strohmeier, V. Lenders, J. Schmitt'
    venue: arXiv preprint (cs.CR)
    year: 2026
    url: 'https://arxiv.org/abs/2603.12062'
    type: paper
  - key: pavur2020sok
    title: 'SoK: Building a Launchpad for Impactful Satellite Cyber-Security Research'
    authors: 'J. Pavur, I. Martinovic'
    venue: arXiv preprint (cs.CR)
    year: 2020
    url: 'https://arxiv.org/abs/2010.10872'
    type: paper
  - key: driessen2012satphone
    title: 'Don''t Trust Satellite Phones: A Security Analysis of Two Satphone Standards'
    authors: 'B. Driessen, R. Hund, C. Willems, C. Paar, T. Holz'
    venue: IEEE Symposium on Security and Privacy (S&P) 2012
    year: 2012
    url: 'https://www.ieee-security.org/TC/SP2012/papers/4681a128.pdf'
    type: paper
  - key: griridium
    title: 'gr-iridium: GNU Radio Iridium burst detector and demodulator'
    authors: muccc (Munich CCC)
    venue: GitHub
    year: 2026
    url: 'https://github.com/muccc/gr-iridium'
    type: tool
  - key: jaero
    title: 'JAERO: a SatCom ACARS (Inmarsat Classic Aero) and STD-C demodulator and decoder'
    authors: Jonti (jontio)
    venue: GitHub
    year: 2024
    url: 'https://github.com/jontio/JAERO'
    type: tool
  - key: satdump
    title: 'SatDump: satellite data processing suite (Inmarsat STD-C pipeline)'
    authors: SatDump project
    venue: GitHub
    year: 2026
    url: 'https://github.com/SatDump/SatDump'
    type: tool
  - key: lbandplan
    title: 'L band (frequency plan): Iridium 1616 to 1626.5 MHz, Inmarsat 1525 to 1646.5 MHz, GPS L1 1575.42 MHz'
    venue: Wikipedia
    url: 'https://en.wikipedia.org/wiki/L_band'
    type: blog
tools:
  - gr-iridium
  - jaero
  - satdump
  - hackrf-one
  - rtl-sdr-v4
  - inspectrum
bsam: []
resources:
  - RFSAM-RES-01
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

The physical layer is where the downlink stops being energy on a waterfall and becomes a recoverable symbol stream, and for civil L-band satcom that recovery needs no key. The two families demand opposite demodulators, which is why the system must be identified first. Iridium is a low-earth-orbit constellation whose air interface is short DQPSK bursts on a TDMA/FDMA grid spread across roughly 1616 to 1626.5 MHz: you do not lock one carrier, you capture a wide slice of the band and let a burst detector find each flash and demodulate it in place. gr-iridium is the reference open front end that does exactly this, scanning wideband L-band I/Q, detecting the bursts and demodulating each into a raw frame or bit line with a per-burst confidence value [griridium][lbandplan]. Inmarsat is geostationary, so its user downlinks are steady narrowband carriers in the 1530s to 1540s MHz that a soundcard-style demodulator locks and tracks: JAERO demodulates the 600 and 1200 bps Classic Aero signals as MSK-like differentially encoded carriers (with OQPSK demodulators for the faster 8400 and 10500 bps channels), and JAERO or SatDump locks the STD-C carrier the same way [jaero][satdump]. In both cases the demodulation is the physical-layer step: it produces symbols and raw frames, and the question it answers is whether the waveform locks at all, not yet what the framing says.

The security property this control isolates is that there is nothing at the physical layer to stop the lock. Civil Iridium and Inmarsat downlinks use no low-probability-of-intercept spreading, no scrambling that depends on a secret and no transmission-security layer, so a commodity SDR and an open demodulator recover the symbol or burst stream directly. The systematic measurement study of the Iridium radio link, built from a month-long dataset of up- and downlink traffic captured with custom SDR tools, reports that nearly all of the signalling and radio communication protocols currently in use lack encryption, which is the physical-layer reality that makes every later reading possible [jedermann2026iridium]. Where cryptography exists at all it is mostly in satphone voice, and even there the GMR-1 and GMR-2 stream ciphers were reverse engineered and broken, GMR-1 as a variant of the weak GSM A5/2 cipher, so a protected bearer is not automatically a safe one [driessen2012satphone]; that cryptanalysis is out of scope for this receive-only control, which targets the plain fact that the waveform demodulates.

What makes the physical layer a distinct finding, rather than a repeat of signal presence or of the link-layer content assessment, is the metadata. The way the bursts and carriers appear in time, frequency and Doppler is observable independently of any payload, and it survives payload encryption: an encrypted link still radiates the same DQPSK bursts and the same continuous carrier. Iridium burst timing, the Doppler ramp of a satellite crossing overhead and the ring-alert beam geometry reveal that a terminal is active, which satellite and spot beam serve it and a coarse location; an Inmarsat carrier's presence and duty cycle reveal an active terminal pointed at a known geostationary slot. The Iridium radio-link study also notes the absence of source authentication at the radio link, so a receiver cannot tell a genuine physical-layer transmission from an injected one [jedermann2026iridium]. Satellite radio-link security research treats this radio-layer exposure, not only decoded content, as a core problem [pavur2020sok]. The link-layer control reads the cleartext framing; this control shows that even without reading a byte of payload, the physical layer leaks who is transmitting, through which satellite and roughly where.

> [!FLAG] Iridium burst modulation and symbol rate: described here as short DQPSK bursts on a TDMA/FDMA grid from the Wayfinder facts and the gr-iridium project [griridium][lbandplan]; the exact symbol rate and burst length were not independently measured in this environment and a primary Iridium air-interface figure should replace the project and encyclopedia citations at review.

> [!FLAG] Inmarsat Aero channel nomenclature and symbol rates (600/1200 bps MSK-like, 8400/10500 bps OQPSK): taken from the JAERO project description [jaero], not independently measured here. The precise STD-C constellation and symbol rate were not separately verified.

> [!FLAG] geolocation and traffic-analysis claims (Doppler and burst timing yielding coarse location, carrier presence revealing an active terminal, absence of source authentication): grounded on the Iridium measurement study [jedermann2026iridium] and the satellite-security SoK [pavur2020sok]; the specific feasibility and accuracy of geolocation from these observables was not reproduced during drafting and should be confirmed against the primary sources at review.

This is a receive-only, legally sensitive activity. Receiving may be lawful in your jurisdiction while decoding, divulging or retaining other parties' content is not, and some services (distress and SafetyNET, SSAS) are especially sensitive. Work only on signals you are legally permitted to receive, on your own or authorised equipment, enable no transmit path, and do not record or divulge third-party content.

## Procedure

> Receive-only. No transmit step exists in this control. Before capturing, confirm you are legally permitted to receive the downlink in question and that you will not decode, record or divulge other parties' content. Use your own or authorised equipment and antennas, and keep this to physical-layer demodulation (does the waveform lock), not to parsing or retaining message content.

1. Decide the target system first, because it sets the antenna, the capture width and the demodulator. Iridium (LEO, bursty, 1616 to 1626.5 MHz) needs an upward-facing active patch with a clear sky view, a wideband SDR and a burst demodulator; Inmarsat (geostationary, steady carriers, roughly 1525 to 1559 MHz) needs an active patch aimed at the satellite azimuth and elevation, a single narrowband lock and a carrier demodulator. Enable the SDR bias-tee so the antenna LNA is powered, or the weak downlink will not demodulate. Confirm on a waterfall that you are on the satcom band and not the adjacent GNSS band (1559 to 1610 MHz, GPS L1 at 1575.42 MHz), which is a separate methodology (/RFSAM/wayfinder/gnss).

2. Iridium, demodulate the bursts. Capture wideband L-band I/Q across the Iridium band with the active patch and a wideband SDR, logging overflow or dropped-sample counters so you know the capture is complete (RFSAM-RES-01). Run the gr-iridium extractor, live or over the recording, to demodulate each detected burst into a raw bit line:
   ```bash
   iridium-extractor -D 4 examples/hackrf.conf > output.bits
   ```
   Expected: `output.bits`, one demodulated burst per line, each carrying a confidence value. The point at this layer is that bursts lock and demodulate at all: a non-trivial rate of lines with usable confidence, scaling with antenna sky view and satellite passes, is the physical-layer result. Do not parse the frames into messages here, that is the link-layer control.

3. Iridium, inspect the waveform offline (optional, still receive-only). Open a short I/Q capture in inspectrum to confirm the physical structure by eye: brief bursts scattered in time and frequency, each a DQPSK burst of the expected duration and symbol rate. This confirms you are demodulating a genuine Iridium air interface rather than noise or an adjacent emitter, and lets you read burst timing (a physical observable) without touching content.

4. Inmarsat, lock a carrier. Point the active patch at the satellite, tune one identified carrier in the 1530s to 1540s MHz, and run JAERO as the demodulator: select the SDR or soundcard source, set the carrier frequency and the matching Aero bitrate (600/1200 bps, or 8400/10500 bps for the faster channels), and watch the demodulator lock indicator and signal-quality (EbNo) readout rather than the decoded text. For the maritime side, lock the STD-C carrier with JAERO's STD-C mode or SatDump's STD-C pipeline.
   Expected: the demodulator achieves and holds symbol lock on the carrier, with a stable quality metric and no cryptographic or key step anywhere in the lock. A carrier that locks cleanly is the physical-layer finding; whether its framing is readable is the link-layer question.

5. Observe the physical-layer metadata, independent of content. For Iridium, note across a pass how burst timing and the Doppler ramp change as the satellite crosses overhead, and that ring-alert bursts recur on a beam pattern; for Inmarsat, note that the carrier's mere presence and duty cycle mark an active terminal aimed at a known geostationary slot. Record these as observables that would persist even if the payload were encrypted. Do not retain third-party content; metadata observation here is about burst and carrier structure, not messages.

6. Record the physical-layer finding as the pair: for each system, whether the waveform demodulated to a symbol or burst stream with no key (and at what confidence or lock quality), and which physical observables (burst timing, Doppler, beam geometry, carrier presence and duty) were visible. A capture that does not lock should be recorded as a site, geometry, antenna or bandwidth condition (weak L-band signal, poor sky view, LNA not powered, too narrow a capture for Iridium), not as evidence that the link carries transmission security.

## Field case

An illustrative receive-only observation; every bracketed value is a placeholder for the operator's own authorised run and must not be presented as a measured result.

Setup: an active L-band patch antenna with [FILL: upward sky view for Iridium / azimuth AAA deg, elevation EE deg toward the Inmarsat satellite], bias-tee enabled, feeding a [FILL: HackRF One or USRP B210 for Iridium full-band / RTL-SDR V4 for a single Inmarsat carrier]. Receive-only; no transmit path connected. Observing only signals permitted at this location per [FILL: legal basis / authorisation].

Iridium demodulation: a [FILL: duration] wideband capture across 1616 to 1626.5 MHz was run through `iridium-extractor -D 4 examples/hackrf.conf > output.bits`, which produced [FILL: number] demodulated burst lines, of which [FILL: number] carried a usable confidence value. Opening the capture in inspectrum showed [FILL: describe burst structure, e.g. short bursts scattered across the band at the expected DQPSK symbol rate / nothing distinguishable from noise in this window]. No frames were parsed into messages and no content was retained.

Inmarsat carrier lock: JAERO tuned to [FILL: carrier frequency] at [FILL: bitrate] achieved symbol lock with a signal quality of [FILL: EbNo or lock indicator] held over [FILL: duration], with no key or cryptographic step in the lock. [FILL: SatDump STD-C pipeline locked the carrier, yes/no].

Physical-layer metadata: [FILL: describe what was observable without decoding, e.g. the Iridium burst timing and Doppler ramp across a NN second overhead pass, or the Inmarsat carrier's steady presence marking an active terminal]. These observables were noted as persisting regardless of payload protection.

The 1621 MHz Iridium and 1537 MHz Inmarsat tuning points are representative starting frequencies used here as a reproducible demodulation recipe, not as captured observations; every bracketed field is left for the operator's real run. The finding, if borne out, is that the civil L-band waveform demodulates to symbols with no key and leaks physical-layer metadata, so the confidentiality of anything it carries rests on the assumption that nobody is receiving.

## Remediation

Because the exposure is the absence of any physical-layer transmission security on a broadcast downlink the receiver cannot be stopped from hearing, remediation is about not relying on the waveform being private rather than about securing the radio.

- **Developer (of systems and waveforms that send over civilian satcom):** do not treat the physical layer as a confidentiality boundary. The civil air interface has no transmission security, so a commodity receiver recovers the symbol stream and the burst or carrier structure regardless of what you do above it [jedermann2026iridium][griridium]. Apply end-to-end application-layer encryption to anything sensitive before it is handed to the bearer, and where a protected bearer is used prefer current cryptography, since the legacy satphone stream ciphers are broken [driessen2012satphone]. Treat physical-layer metadata (burst timing, carrier presence) as inherently observable and design assuming an adversary performs traffic analysis.

- **Integrator (maritime, aviation, fleet and IoT platforms):** assume the waveform your assets radiate can be locked and demodulated by a passive listener in the footprint, and that its presence and timing leak that the asset is active and roughly where, even if you later encrypt the payload. Inventory what each service actually transmits and, for anything sensitive, select a service tier or overlay that protects the content at a layer you control, while accepting that the physical-layer metadata cannot be hidden on these bearers.

- **Operator / asset owner:** understand that anyone with a modest SDR and an active L-band antenna can demodulate the civil downlink waveform with no key and characterise its physical-layer behaviour, so the link offers no privacy by itself. Where that matters, require an encrypted service or an end-to-end layer, and account for the fact that even an encrypted link still reveals, at the physical layer, that a terminal is transmitting through a given satellite.

- **Tester (this control):** keep it strictly receive-only and within the law. Receiving may be permitted while decoding, divulging or retaining other parties' content is not; confine this control to demodulation and physical-layer observation, do not parse or retain third-party messages, work on your own or authorised traffic, and confirm the legal basis for reception at your location before you begin. Use the representative research corpus (jedermann2026iridium for Iridium, pavur2020sok for satellite radio-link security, driessen2012satphone for satphone ciphers) as a north for what to check against current advisories, not as a licence to intercept.
