---
id: RFSAM-TETRA-SP-01
title: Survey, locate and characterise the TETRA downlink
protocol: TETRA
layer: SP
criticality: low
applicability:
  - TETRA
  - TMO
  - ETSI EN 300 392
deferred: false
objective: >-
  Determine, before committing a decoder, whether a continuous TETRA downlink
  carrier (pi/4-DQPSK, 25 kHz channel, 4-slot TDMA) is present in the candidate
  bands at the test site, at what centre frequency and channel spacing, and
  confirm it is TETRA and not an incompatible lookalike (TETRAPOL, DMR, P25,
  NXDN), so the later Identify and Capture steps have a verified target
  frequency. Receive-only: energy and channelisation are confirmed here, nothing
  is demodulated, decoded or divulged.
intro: >-
  A TETRA base station radiates a continuous downlink in a 25 kHz channel with a
  characteristic 4-slot TDMA structure, so unlike some protocols TETRA can be
  surveyed on an ordinary waterfall. This control confirms the band is alive,
  locates the downlink main carrier and checks the channel spacing and burst
  timing, the RF-environment baseline the Identify, Capture and higher-layer
  controls all inherit. It is observational and receive-only. TETRA networks are
  licensed, often mission-critical public-safety systems, so receiving is scoped
  to systems you own or are explicitly authorised to test, and decoding or
  divulging third-party traffic can be an offence.
prerequisites:
  hardware:
    - 'A receive-only SDR covering the TETRA bands: an RTL-SDR Blog V4 reaches the 380 to 430 MHz emergency/commercial bands directly and is enough to find the continuous 25 kHz downlink carriers. A HackRF One when the network is in the 800 MHz band or when you want to see many carriers at once. A whip or discone antenna for the band of interest. No transmit capability is used.'
    - 'Optionally an LNA and a band-pass filter for the band of interest, to keep strong out-of-band emitters from desensitising the front end at a congested site.'
  software:
    - 'A spectrum/waterfall viewer (gqrx) to confirm energy and read the channelisation and burst structure; a scanning power sweep (rtl_power for the RTL-SDR, hackrf_sweep for the HackRF) to find occupied 25 kHz channels across a band; optionally a short raw I/Q recording (rtl_sdr) to confirm the 4-slot TDMA burst timing offline.'
  signal:
    freq: 'TETRA downlink carriers: commonly 380 to 400 MHz (emergency services), also 410 to 430 MHz and the 800 MHz band (around 806 to 870 MHz) for commercial and public-access systems. 25 kHz channel raster; downlink (base to radio) and uplink are separated by a fixed duplex spacing (often 10 MHz).'
    bandwidth: '25 kHz per carrier. Survey a few MHz at a time with an RTL-SDR (about 2.4 MHz usable), or tens of MHz with a HackRF to map several carriers at once.'
    modulation: 'pi/4-DQPSK at 18 ksymbol/s (36 kbit/s gross) in a 25 kHz channel, root-raised-cosine filtered, carrying four TDMA timeslots. The control channel (MCCH) is slot 1 of the main carrier.'
  skill: intermediate
attacks:
  - name: Passive network presence and identity/location leakage
    cve:
      - CVE-2022-24403
    refs:
      - etsi392
      - tetraburst
    impact: >-
      Merely locating the downlink reveals that a TETRA network exists at the
      site and on which carriers. The downlink control channel then broadcasts
      the network identity (MCC/MNC) and location area in the clear even on an
      encrypted (class 3) cell, and TETRA:BURST documents a weak identity
      obfuscation scheme (CVE-2022-24403) that supports deanonymising and
      tracking individual radios, none of which requires breaking the voice
      cipher.
    preconditions: >-
      Receive-only RF access to the downlink within range of a cell. The link
      carries the control-channel broadcast in the clear and offers no key,
      pairing or handshake that would prevent a passive observer from reading
      network identity, which is what makes survey and identify productive here.
    summary: >-
      Survey and locate turn an unauthenticated clear broadcast into network
      discovery and the substrate for traffic analysis and deanonymisation,
      assessed in depth at the Identify, Attack and Application layers rather
      than performed here.
  - name: Downlink denial / jamming (availability)
    refs:
      - etsi392
    impact: >-
      Because a TETRA cell carries its voice and signalling on a single
      continuous 25 kHz downlink carrier per channel, a co-channel emitter
      within range can deny the cell. A survey baseline detects this condition
      as the known downlink carrier vanishing, dropping in level or showing a
      broadband emitter across the raster, rather than as a decode fault later.
    preconditions: >-
      An emitter on or near the downlink carrier, within range of the receivers
      under test. No medium-access negotiation protects the carrier.
    summary: >-
      The survey's value as a baseline is detecting loss or corruption of the
      known downlink; the active transmit technique is an Attack-layer concern
      and is not performed here.
references:
  - key: etsi392
    title: 'ETSI EN 300 392-2: Terrestrial Trunked Radio (TETRA); Voice plus Data (V+D); Part 2: Air Interface (AI)'
    authors: ETSI
    venue: European Telecommunications Standards Institute
    year: 2016
    url: 'https://www.etsi.org/deliver/etsi_en/300300_300399/30039202/'
    type: standard
  - key: tetraburst
    title: 'TETRA:BURST: five vulnerabilities in the TETRA radio standard'
    authors: Midnight Blue (RE:TETRA project)
    venue: Midnight Blue
    year: 2023
    url: 'https://www.midnightblue.nl/research/tetraburst'
    type: blog
  - key: sigidwiki_tetra
    title: 'Terrestrial Trunked Radio (TETRA) signal identification'
    authors: Signal Identification Wiki
    venue: sigidwiki.com
    year: 2023
    url: 'https://www.sigidwiki.com/wiki/Terrestrial_Trunked_Radio_(TETRA)'
    type: blog
  - key: osmotetra
    title: 'osmo-tetra: Osmocom TETRA MAC/PHY experimentation code'
    authors: Osmocom
    venue: GitHub
    year: 2026
    url: 'https://github.com/osmocom/osmo-tetra'
    type: tool
tools:
  - rtl-sdr-v4
  - hackrf-one
  - gqrx
bsam: []
resources:
  - RFSAM-RES-01
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

TETRA is a trunked digital land-mobile-radio system standardised by ETSI: Voice plus Data in EN 300 392 and Direct Mode in EN 300 396 [etsi392]. The air interface that matters for a survey is the Trunked Mode Operation (TMO) downlink: a base station transmits a continuous carrier in a 25 kHz channel, pi/4-DQPSK modulated at 18 ksymbol/s (36 kbit/s gross), root-raised-cosine filtered, carrying four TDMA timeslots, and slot 1 of the main carrier is the control channel (MCCH) [etsi392]. Because the downlink is a constant-envelope carrier with a fixed 25 kHz raster and a regular 4-slot burst cadence, it is visible on an ordinary waterfall, which is what makes the Survey step genuinely useful for TETRA where it is not for bursty or hopping links [sigidwiki_tetra].

The signal sits in a crowded LMR world, so the first job of the survey is presence and the second is not mistaking it for an incompatible lookalike. Emergency-service networks commonly use 380 to 400 MHz; commercial and public-access TETRA also uses 410 to 430 MHz and the 800 MHz band (around 806 to 870 MHz), on a 25 kHz raster with downlink and uplink separated by a fixed duplex spacing (often 10 MHz) [etsi392][sigidwiki_tetra]. TETRAPOL, DMR, P25 and NXDN share the same bands but are mutually incompatible systems; the pi/4-DQPSK, 25 kHz, 4-slot TDMA burst structure is the TETRA fingerprint, and the authoritative confirmation is that an open TETRA demodulator locks to the known 25 kHz TETRA burst timing rather than scanning for it [etsi392][osmotetra].

The survey only confirms energy and channelisation; it does not decode. What is observable later depends entirely on the cell's configuration, which is why the security context belongs to the Identify step and above. TETRA uses Air Interface Encryption (AIE) with the TEA1/TEA2/TEA3/TEA4 stream-cipher family under the TAA1 authentication and key-management suite, in security classes 1 (clear, no AIE), 2 (static cipher key) and 3 (dynamic keys, full AIE) [tetraburst]. These algorithms were secret until the 2023 TETRA:BURST disclosure by Midnight Blue, which is the representative weakness corpus: a TEA1 backdoor that compresses the key to a size brute-forceable in minutes on consumer hardware (CVE-2022-24402), a keystream-recovery attack that exploits the air interface keystream's dependence on unauthenticated network time (CVE-2022-24401), a DCK-to-zero authentication flaw (CVE-2022-24400), deanonymisation (CVE-2022-24403) and message malleability (CVE-2022-24404) [tetraburst]. The key-reduction backdoor is specific to TEA1, while the keystream-recovery and malleability issues affect all non-end-to-end-encrypted traffic regardless of which TEA variant is in use [tetraburst]. None of this is exercised here; the survey precedes it, and the only application-layer-relevant leak at this stage is that the control channel broadcasts network identity and location area in the clear [etsi392][tetraburst].

> [!FLAG] the TEA1 effective key size: TETRA:BURST is widely reported as reducing the effective key to 32 bits, but the Midnight Blue disclosure page states the reduction only as "brute-forceable in minutes on consumer hardware" and attributes the 32-bit figure to an earlier context; treat the exact bit count as unconfirmed against the primary paper.

This control is receive-only. TETRA bands carry licensed, frequently mission-critical public-safety traffic, so a survey is scoped to systems you own or are explicitly authorised to test, and receiving is kept passive: no transmit, no demodulation of third-party content, and no divulging of what is received, which can be an offence depending on jurisdiction.

## Procedure

> Receive-only, passive survey. Every step below is reception and spectral measurement only; nothing is transmitted and no third-party traffic is demodulated or divulged. Confirm you own or are explicitly authorised to survey the network in scope before you begin.

1. Pick the candidate band and sweep it for occupied 25 kHz channels. For an emergency-services survey start at 380 to 400 MHz; use the RTL-SDR with a power sweep to find standing carriers (RFSAM-RES-01):
   ```bash
   rtl_power -f 380M:400M:25k -i 10 -g 40 -e 2m tetra_380-400.csv
   ```
   Expected: a CSV of power per 25 kHz bin over two minutes. TETRA downlink carriers show as bins that stay consistently above the noise floor (the downlink is continuous), spaced on the 25 kHz raster, unlike the intermittent uplink or bursty neighbours. Plot it (for example with a heatmap script) and note the candidate centre frequencies.

2. Confirm the channelisation and burst structure on a waterfall. Tune gqrx to a candidate carrier and inspect it live:
   ```bash
   gqrx
   ```
   In gqrx set the device to the RTL-SDR, tune to the candidate centre frequency, set the sample rate to about 2.4 MHz and widen the FFT/waterfall. Expected: a continuous carrier occupying roughly 25 kHz, with the regular 4-slot TDMA cadence visible on the waterfall as a steady downlink rather than sporadic bursts [sigidwiki_tetra]. Measure the spacing to adjacent carriers; a 25 kHz raster is consistent with TETRA.

3. Record a short raw I/Q snippet to confirm the burst timing offline, if the live waterfall is ambiguous (RFSAM-RES-01):
   ```bash
   rtl_sdr -f 392800000 -s 2400000 -g 40 -n 24000000 tetra_candidate.iq
   ```
   Expected: a 10-second 8-bit I/Q capture (centre and sample rate set to your candidate) you can re-open in gqrx or inspection tools to confirm the constant-envelope downlink and the 4-slot cadence. Log the SDR's overflow counter; a capture with overflows is silently incomplete.

4. Confirm it is TETRA and not a lookalike. The pi/4-DQPSK, 25 kHz, 4-slot TDMA fingerprint distinguishes TETRA from TETRAPOL, DMR, P25 and NXDN [etsi392]. The authoritative confirmation is that an open TETRA demodulator locks to the known 25 kHz TETRA burst timing on the candidate carrier; the demodulation and control-channel decode belong to the Capture (Lower-Layer) step and the protocol's Wayfinder (/RFSAM/wayfinder/tetra), not to this survey [osmotetra]. At this step, record only that the signal is consistent with TETRA.

5. For the 800 MHz band, or to map many carriers at once, sweep wide with the HackRF:
   ```bash
   hackrf_sweep -f 806:870 -w 25000 -l 32 -g 40 > tetra_800.csv
   ```
   Expected: a wideband power sweep across 806 to 870 MHz binned near the 25 kHz raster; TETRA downlinks again stand out as continuous carriers on the raster. Use this to locate the downlink main carriers before committing the narrower capture radio to one of them.

6. Record the survey finding: which band(s) were swept, each downlink carrier centre frequency and the measured channel spacing, whether the carrier is continuous (consistent with a TETRA downlink), the candidate main carrier (the likely MCCH host, to be confirmed at Identify), and any denial condition (a known carrier absent, depressed, or masked by a broadband emitter). This is the target frequency and the RF baseline the later steps inherit.

## Field case

An illustrative passive survey of an authorised test network; every bracketed value is for the operator's own authorised run and must not be presented as a measured result. Setup: an RTL-SDR Blog V4 with a [FILL: antenna, e.g. 380 to 430 MHz whip] on the bench, receive-only, surveying [FILL: the network and band in scope, with authorisation on file].

Band sweep: `rtl_power -f 380M:400M:25k -i 10 -g 40 -e 2m tetra_380-400.csv` produced [FILL: number of standing carriers] continuously occupied 25 kHz bins. The strongest candidate sat at [FILL: candidate downlink centre, e.g. 392.800 MHz], with adjacent carriers at [FILL: spacing, consistent with the 25 kHz raster].

Waterfall confirmation: tuned gqrx to [FILL: candidate centre] at 2.4 MHz sample rate. Observation: [FILL: did a continuous ~25 kHz carrier with a regular 4-slot cadence appear, yes/no]. A 10-second snippet captured with `rtl_sdr -f 392800000 -s 2400000 -g 40 -n 24000000 tetra_candidate.iq` [FILL: confirmed / did not confirm the 4-slot burst timing offline].

Lookalike check: the pi/4-DQPSK, 25 kHz, 4-slot structure was [FILL: consistent / not consistent] with TETRA rather than TETRAPOL, DMR, P25 or NXDN; final confirmation (demodulator lock) is deferred to the Capture step. Finding recorded: candidate TETRA downlink main carrier at [FILL: frequency], [FILL: continuous], to be carried into Identify. The 392.800 MHz centre used in the commands above is an illustrative tuning value, not a captured observation; every bracketed field is left for the operator's real run.

## Remediation

A passive survey is observational, so remediation is about not over-trusting silence and about limiting what the clear downlink leaks, rather than about hardening the radio against reception (which is not possible for a broadcast carrier) [etsi392].

- **Developer (TETRA infrastructure and radio firmware):** minimise what the downlink control channel broadcasts in the clear beyond what signalling requires, and prefer configurations and firmware that mitigate the TETRA:BURST identity and keystream weaknesses (CVE-2022-24400 to CVE-2022-24404); track vendor advisories and apply the published fixes [tetraburst]. Do not rely on the air interface alone for confidentiality of sensitive content; support end-to-end encryption above AIE.

- **Integrator (network operator design):** choose security class 3 (dynamic-key AIE) over class 1 (clear) or class 2 (static key) where the mission allows, and avoid TEA1 for anything requiring confidentiality given the key-reduction backdoor (CVE-2022-24402); where sensitive voice or SDS is carried, deploy an end-to-end encryption overlay so that the content stays protected even if AIE is stripped [tetraburst]. Recognise that network presence and location area are inherently discoverable by a passive survey and plan operationally accordingly.

- **Operator / asset owner:** treat the downlink as publicly observable: assume an adversary can locate your cells and read network identity and location area, and monitor for denial conditions (a known downlink carrier going absent, dropping in level, or a broadband emitter across the band), which this survey baseline is designed to detect. Have a procedure for when the cell is jammed or unavailable, and do not send operationally sensitive data over clear voice or SDS on the assumption that the air interface protects it.

- **Tester (this control):** keep the survey receive-only and scoped to systems you own or are explicitly authorised to test. TETRA bands carry licensed, often mission-critical public-safety traffic; do not demodulate, decode or divulge third-party content, which can be an offence. The survey confirms presence, frequency and channelisation only, and hands a verified target to the authorised Capture step.
