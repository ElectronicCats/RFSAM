---
id: RFSAM-ADSB-AT-01
title: Forge and inject (contained lab)
protocol: ADSB
layer: AT
criticality: high
applicability:
  - ADS-B
  - 1090ES
  - Mode S Extended Squitter
deferred: false
objective: >-
  Assess resilience to forged / injected ADS-B frames (authorised, contained-lab
  testing only): determine whether a target receiver and the air picture it feeds
  accept an attacker-chosen DF17 Extended Squitter (ghost aircraft, moved track,
  or flooded picture) as genuine traffic, and whether any downstream plausibility
  or cross-check detects it, with the entire transmit side kept inside a conducted
  (cabled) or shielded (Faraday) path into your own receiver and never radiated.
intro: >-
  Because the ADS-B link carries no authentication or integrity, anything that can
  transmit a well-formed 1090ES frame is, to every receiver in range, a real
  aircraft. This Attack-layer control verifies that weakness actively: it forges an
  Extended Squitter and injects it into a receiver under test. It is LEGALLY
  SENSITIVE. 1090 MHz is protected aviation safety spectrum; transmitting ADS-B
  over the air is illegal and dangerous, so every transmit step here stays inside
  an RF-contained (conducted or shielded) setup on your own equipment, with
  explicit authorisation, and is NEVER radiated.
prerequisites:
  hardware:
    - 'A TX-capable SDR: HackRF One (the reference target for ADSB-Out via hackrf_transfer); bladeRF or USRP work equally. An RTL-SDR or other receive-only SDR to observe the result. A conducted path (coaxial cable plus a fixed attenuator) or a shielded enclosure between TX and RX; an RTL-SDR cannot transmit.'
  software:
    - 'ADSB-Out (the DF17 1090ES frame encoder; Python 2) and the HackRF tools (hackrf_transfer); a 1090ES decoder (dump1090 or readsb) and optionally tar1090 / pyModeS to observe and plausibility-check the injected frame.'
  signal:
    freq: '1090 MHz (Mode S Extended Squitter / 1090ES). 978 MHz UAT uses a different waveform and a separate generator, out of scope for this tool.'
    bandwidth: '~2 MHz (ADSB-Out writes baseband I/Q transmitted at 2 MS/s)'
    modulation: 'Pulse-Position Modulation (PPM) at 1 Mbps; a 112-bit Extended Squitter (8 us preamble + 112 us data)'
  skill: advanced
attacks:
  - name: Ghost-aircraft injection (forged Extended Squitter)
    refs:
      - costin2012ghost
      - schaefer2013experimental
      - strohmeier2014security
    impact: >-
      A non-existent aircraft appears on the air picture with an attacker-chosen
      ICAO address, position, altitude and callsign; every receiver in range
      accepts the forged DF17 frame as genuine traffic.
    preconditions: >-
      A TX-capable SDR able to emit a well-formed, CRC-valid 1090ES frame at
      adequate power into the receiver. No key, pairing or handshake exists to
      stop it; the link carries no authentication.
    summary: >-
      Transmit a forged Extended Squitter and a ghost aircraft appears, the
      defining ADS-B spoofing demonstration this control reproduces in a contained
      lab.
  - name: Track manipulation (move or alter an existing aircraft)
    refs:
      - schaefer2013experimental
      - strohmeier2014security
    impact: >-
      Replaying or overshadowing an existing ICAO address with altered position or
      velocity drags a real track to a false location or injects implausible
      kinematics, because there is no integrity binding a frame to its originator.
    preconditions: >-
      Knowledge of a target ICAO address (read passively first) and RF access to
      the receiver, inside the contained path.
    summary: >-
      The same unauthenticated frame that adds a ghost can also move or corrupt an
      existing aircraft's reported state.
  - name: Air-picture flooding / denial
    refs:
      - schaefer2013experimental
      - strohmeier2014security
    impact: >-
      A stream of forged frames (many ICAO addresses, or high-rate squitters)
      saturates the receiver and the display, degrading or denying the usable air
      picture rather than adding a single false track.
    preconditions: >-
      The ability to transmit many well-formed frames in quick succession on the
      contained path.
    summary: >-
      Injection generalises from one ghost to a flood that denies the picture, a
      documented availability attack on the link.
references:
  - key: costin2012ghost
    title: 'Ghost in the Air(Traffic): On insecurity of ADS-B protocol and practical attacks on ADS-B devices'
    authors: 'A. Costin, A. Francillon'
    venue: Black Hat USA 2012
    year: 2012
    url: 'https://www.eurecom.fr/publication/3788'
    type: talk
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
    venue: IEEE Communications Surveys & Tutorials
    year: 2014
    url: 'https://arxiv.org/abs/1307.3664'
    type: paper
  - key: adsbout2021
    title: 'ADSB-Out: 1090ES ADS-B Out encoder for TX-capable SDR'
    authors: L. Yusupov (lyusupov)
    venue: GitHub
    year: 2021
    url: 'https://github.com/lyusupov/ADSB-Out'
    type: tool
tools:
  - adsb-out
  - hackrf-one
  - dump1090
  - readsb
  - tar1090
  - pymodes
bsam: []
resources:
  - RFSAM-RES-21
  - RFSAM-RES-01
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-22
---

## Mechanism

ADS-B "out" is a one-way broadcast: an aircraft transmits a 112-bit Mode S Extended Squitter as 1 Mbps pulse-position modulation on 1090 MHz (DF17 from transponder-equipped aircraft, DF18 for TIS-B / non-transponder sources), carrying the 24-bit ICAO address, a type code, and the implied payload (callsign, CPR-encoded position, or velocity) [strohmeier2014security]. The link has no signature, no message authentication code, no sequence number and no replay protection; the trailing 24 bits are an error-detecting CRC that any transmitter can recompute, not a proof of origin [strohmeier2014security]. The companion link-layer control (RFSAM-ADSB-LL-01) assesses that missing authenticity directly. This Attack-layer control exercises its consequence: a receiver cannot distinguish a genuine aircraft from a well-formed forgery, so forging one is sufficient to impersonate an aircraft.

The attack is therefore to encode and transmit. An encoder builds a CRC-valid DF17 frame with a chosen ICAO address, position and altitude, CPR-encodes the latitude/longitude into the even/odd frame pair, Manchester-modulates it into the 1 Mbps PPM waveform, and writes baseband I/Q samples; a TX-capable SDR upconverts those samples to the carrier and radiates them [adsbout2021]. The frame forging is carrier-independent: the I/Q file is baseband, and the carrier is whatever the SDR is tuned to, which is why ADSB-Out's own example transmits at 868 MHz with the receiver retuned to match, deliberately keeping the live 1090 MHz aviation band clear [adsbout2021].

Three attack families follow, all documented experimentally. **Ghost-aircraft injection**: Costin and Francillon built an SDR receive/transmit chain in GNU Radio and showed that injecting forged ADS-B is practical for a moderately capable attacker, producing aircraft that do not exist [costin2012ghost]. **Track manipulation**: Schäfer, Lenders and Martinovic experimentally analysed injection, modification and deletion against ADS-B receivers and confirmed the absence of any link-layer defence, so an existing track can be moved or corrupted as readily as a ghost can be added [schaefer2013experimental]. **Flooding / denial**: the same work and the Strohmeier survey treat high-rate forged traffic as an availability attack that saturates the picture, and the survey catalogues the proposed (non-cryptographic) countermeasures such as multilateration and plausibility checking [schaefer2013experimental][strohmeier2014security].

> [!FLAG] carrier-independence of the I/Q file: inferred from reading ADSB_Encoder.py (it writes baseband I/Q) and the ADSB-Out README workflow (hackrf_transfer sets the carrier), not from an independent on-bench measurement in this environment.

This control is LEGALLY SENSITIVE and is written as a fully RF-contained lab exercise only. 1090 MHz (and 978 MHz UAT) is protected aviation safety spectrum feeding real air-traffic and collision-avoidance systems; transmitting ADS-B over the air is illegal in essentially every jurisdiction and endangers aircraft. Every transmit step below assumes authorised testing on your own equipment, over a conducted (cabled, attenuated) or shielded (Faraday-enclosure) path into a receiver you own, with explicit permission, and NEVER a radiating antenna. The experimental ADS-B literature took the same precaution: Schäfer et al. describe their safety precautions and a contained hardware setup rather than on-air transmission [schaefer2013experimental].

## Procedure

> Authorised, RF-contained testing only. Before any transmit step, confirm the TX output is terminated into a cable or a shielded enclosure (never an antenna), that attenuation keeps the signal inside that path, and that you have written authorisation. Transmitting ADS-B on-air is illegal and dangerous. Receiving and decoding (steps 1 and 5) are passive; the transmit step (step 4) is the sensitive one.

1. Establish the receive baseline and read a real ICAO address passively (RFSAM-RES-21). Confirm your observing receiver decodes 1090ES before you inject anything, so a later ghost is unambiguous.
   ```bash
   dump1090 --device-type rtlsdr --net --interactive
   ```
   Expected: a live table of real local aircraft keyed by ICAO hex address. Note one real address if you intend to test track manipulation, and note the empty rows you will later watch the ghost appear in.

2. Build the contained path. Connect the TX-capable SDR's output to the observing RTL-SDR's input through coaxial cable and a fixed attenuator (so no energy reaches an antenna), or place both inside a shielded enclosure. An RTL-SDR is receive-only and cannot be the transmitter. This step is what makes the rest lawful: with no radiating element, the forged frame never leaves the bench.

3. Forge a DF17 Extended Squitter with a chosen identity. ADSB-Out encodes an airborne-position report (it hardcodes type code 11) for a chosen ICAO address, latitude, longitude and altitude into a baseband I/Q file (RFSAM-RES-01):
   ```bash
   ADSB_Encoder.py  0xABCDEF 12.34 56.78 9999.0
   ```
   Expected: a `Samples.iq8s` baseband I/Q file encoding the even/odd CPR frame pair for ICAO `0xABCDEF`.
   > [!FLAG] ADSB-Out is written for Python 2 (its `__main__` uses `print` statements) and raises a SyntaxError under Python 3; run it under python2 or port the prints. Verified by reading ADSB_Encoder.py; the tool was not executed in this environment.

   Align the raw file to the transmit buffer size as the tool instructs:
   ```bash
   dd if=Samples.iq8s of=Samples_256K.iq8s bs=4k seek=63
   ```
   Expected: a `Samples_256K.iq8s` padded to the 256K buffer.

4. Inject into the receiver over the contained path ONLY. The ADSB-Out example transmits at 868 MHz with the receiver retuned to match, which keeps the aviation band clear and is the safe default for demonstrating the technique:
   ```bash
   hackrf_transfer -t Samples_256K.iq8s -f 868000000 -s 2000000 -x 10
   ```
   Expected: HackRF streams the samples (`hackrf_set_freq(868000000 Hz)`, `hackrf_sample_rate_set(2000000 Hz)`), stopped with Ctrl-C.
   To exercise a receiver that genuinely listens on the aviation carrier, set `-f 1090000000` instead, but ONLY inside the conducted/shielded path and never toward an antenna; the forged I/Q is identical, only the carrier changes. Keep `-x` (TX gain) as low as the receiver will decode, to stay inside the enclosure's isolation.

5. Confirm the forgery was accepted. Observe the result on the receiver you tuned to the same carrier as the injection:
   ```bash
   dump1090 --net --freq 868000000
   ```
   Expected: a new aircraft row for ICAO `ABCDEF` at the forged position appears alongside (or instead of) the real traffic, proving the receiver accepted an attacker-chosen frame as genuine. Render it on tar1090 for the air-picture view, and use pyModeS to confirm the decoded fields match what you encoded. For track manipulation, re-encode with a real ICAO address and an altered position and watch that track jump; for flooding, loop the transmit over many addresses and watch the picture saturate.

6. Record the resilience finding: which carrier/receiver was tested, whether the ghost / moved track / flood was accepted, and whether any downstream plausibility check (impossible kinematics, cross-receiver inconsistency, suspect ICAO address) or multilateration flagged it (RFSAM-ADSB-LL-01 and the Application-layer plausibility controls). The finding is the pair (injection succeeded at the receiver) and (was it detected downstream).

## Field case

An illustrative conducted-path bench exercise; values below are placeholders for the operator's own authorised run and must not be presented as measured results. Setup: a HackRF One TX output cabled through a [FILL: attenuation, e.g. 40 to 60 dB] attenuator into an RTL-SDR V4, both on the bench, no antenna connected, inside [FILL: shielded enclosure or fully conducted]. Written authorisation on file; nothing radiated.

Baseline: `dump1090 --net --interactive` decoded [FILL: number of real local aircraft] genuine aircraft on 1090 MHz through a separate receive antenna before the injection chain was cabled up.

Forge and inject: `ADSB_Encoder.py 0xABCDEF 12.34 56.78 9999.0` produced `Samples.iq8s`; after `dd ... seek=63`, `hackrf_transfer -t Samples_256K.iq8s -f 868000000 -s 2000000 -x 10` streamed the frame into the cabled RTL-SDR with the observing `dump1090 --net --freq 868000000` retuned to match. Result: [FILL: did a row for ICAO ABCDEF at 12.34 N, 56.78 E appear, yes/no, and after how many seconds]. The forged aircraft, if accepted, is the whole finding made tangible: a receiver reported an aircraft that does not exist, from a frame that never left a cable.

Detection check: [FILL: did any plausibility rule or multilateration flag the ghost; note the receiver/software and its configured checks]. The ICAO `0xABCDEF` and the 12.34 / 56.78 / 9999.0 coordinates are ADSB-Out's own README example values, used here as a reproducible invocation, not as a captured observation; every bracketed field is left for the operator's real run.

## Remediation

ADS-B authenticity cannot be added at the link layer without changing the standard, so remediation is about detecting forgeries and not over-trusting the feed rather than securing the radio [strohmeier2014security].

- **Developer (decoder / receiver software):** never treat a CRC-valid frame as a trusted one. Run plausibility checks on the decoded stream, physically impossible kinematics (jumps, impossible speeds or climb rates), positions inconsistent with the receiver's own range and antenna geometry, and ICAO addresses that should not be airborne or that appear from impossible directions [strohmeier2014security]. Expose an anomaly/confidence flag rather than a binary "valid".

- **Integrator (system fusing the feed):** corroborate ADS-B against an independent source before acting on it. Cross-receiver multilateration (MLAT) times the same frame at several stations to fix an aircraft independently of what it claims and is the standard anti-spoof cross-check; fuse with primary/secondary radar where available, and never let a single unauthenticated broadcast drive a safety- or security-relevant decision [schaefer2013experimental][strohmeier2014security].

- **Operator / asset owner:** monitor for spoofing patterns (sudden ghost tracks, duplicated or implausible ICAO addresses, tracks seen at only one receiver, sudden floods against a known baseline) and have a procedure for when the picture is untrustworthy. Treat any display or logic that ingests ADS-B as consuming untrusted input.

- **Tester (this control):** keep the entire transmit side RF-contained. 1090/978 MHz is aviation safety spectrum; radiating forged ADS-B on-air is illegal and dangerous. Transmit only into a conducted (cabled, attenuated) or shielded (Faraday) path, on your own equipment, with explicit written authorisation, at the lowest TX gain that decodes, and verify no energy escapes the enclosure. The reproducible way to demonstrate the weakness without touching the live band is ADSB-Out's own approach: forge at baseband and transmit on an offset carrier with the receiver retuned to match [adsbout2021].
