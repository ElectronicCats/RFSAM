---
id: RFSAM-P25-IG-01
title: Inventory the system, control channel, NAC and talkgroups
protocol: P25
layer: IG
criticality: info
applicability:
  - P25
  - APCO Project 25
  - TIA-102
deferred: false
objective: >-
  Before any decode or active work, establish the P25 system profile from passive
  reception and OSINT: the band and channel plan, conventional versus trunked, Phase
  1 (FDMA) versus Phase 2 (TDMA), the control-channel frequency, the system identity
  (NAC for conventional; WACN, System ID and RFSS/site for trunked), the talkgroup and
  unit-ID inventory, and the encryption posture, so later layers are pointed at the
  right channel, phase and talkgroups.
intro: >-
  P25 has several forks (band, conventional versus trunked, Phase 1 versus Phase 2,
  and which talkgroups are encrypted) that change everything downstream, so the first
  job is to fingerprint the system before touching the decode. The whole profile,
  including the always-cleartext control-channel metadata (NAC, system identity,
  talkgroups and unit IDs), is readable passively without ever defeating a key. This
  is receive-only and OSINT work: in many jurisdictions receiving public-safety radio
  is permitted but decoding, recording or divulging others' traffic can be unlawful,
  so confirm authorisation and local law first.
prerequisites:
  hardware:
    - 'A receive-only SDR that covers the P25 bands: an RTL-SDR V4 reaches all three (VHF 136 to 174 MHz, UHF 380 to 520 MHz, 700/800 MHz); a HackRF One gives wider instantaneous bandwidth for scanning a multi-channel trunked site at once. No transmitter is used in this control.'
  software:
    - 'A waterfall/spectrum tool (gqrx or SDRangel) plus the rtl_power band sweeper (rtl-sdr tools) to find activity and the continuous control channel; OP25 (boatbod fork) or SDRTrunk to follow a trunked control channel and read its cleartext metadata; DSD-FME to read the NAC and metadata of a single conventional channel. All are receive-only here.'
  signal:
    freq: 'VHF 136 to 174 MHz, UHF 380 to 520 MHz, and 700/800 MHz public-safety land mobile radio, 12.5 kHz narrowband channels.'
    bandwidth: '12.5 kHz per channel (Phase 2 TDMA carries two voice timeslots inside the same 12.5 kHz).'
    modulation: 'Phase 1: C4FM (continuous 4-level FM / 4FSK) or linear-equivalent CQPSK at 9600 symbols/s. Phase 2: H-DQPSK downlink TDMA. Voice: IMBE (Phase 1), AMBE+2 (Phase 2).'
  skill: intermediate
attacks:
  - name: Cleartext control-channel metadata (traffic analysis and unit tracking)
    refs:
      - clark2011
    impact: >-
      The control channel broadcasts talkgroup assignments, source/unit IDs and system
      identity (WACN, System ID, RFSS, NAC) in the clear even on an otherwise fully
      encrypted system, so who is talking to whom, on which talkgroup and when is
      recoverable without defeating any key, supporting traffic analysis, unit tracking
      and operational-pattern inference.
    preconditions: >-
      Reception of the control channel (trunked) or the conventional channel, and a
      decoder that prints the TSBK/MAC metadata; no key or handshake protects it.
    summary: >-
      P25 metadata is cleartext by design; the IG profile reads it directly, which is
      why the control itself establishes this exposure rather than only mapping to it.
  - name: Accidental clear (unencrypted) voice on protected talkgroups
    refs:
      - clark2011
    impact: >-
      A radio keyed in the clear on a talkgroup that should be encrypted exposes the
      audio outright; the encryption-flag field in the control/voice metadata reveals
      per-talkgroup clear-versus-encrypted posture, so the inventory shows where this
      recurring operational failure can occur.
    preconditions: >-
      Reception of the talkgroup's traffic; the posture is read from the cleartext
      encryption flags without decrypting anything.
    summary: >-
      Encryption is per-talkgroup and optional, so inventorying which talkgroups ever
      run clear is a first-class IG finding.
  - name: Legacy DES-OFB weak encryption still in use
    refs:
      - clark2011
    impact: >-
      TIA-102 permits DES-OFB, a deprecated and cryptographically weak option, alongside
      AES-256; the algorithm-ID flag in the metadata shows whether DES is still deployed
      where AES-256 could replace it, which is a configuration finding surfaced at this
      layer.
    preconditions: >-
      Reception of traffic whose metadata carries the algorithm-ID; no decryption is
      performed.
    summary: >-
      The inventory records which algorithm each encrypted talkgroup declares, flagging
      continued reliance on weak DES-OFB.
  - name: Selective low-energy jamming and clear fallback
    refs:
      - clark2011
    impact: >-
      P25's framing allows highly selective, low-energy jamming of only the parts of a
      frame needed to deny a transmission, which can also pressure operators into
      falling back to clear voice; knowing the band, phase and control-channel structure
      from the IG profile is the prerequisite for assessing that exposure at later layers.
    preconditions: >-
      Knowledge of the system's band, phase and control-channel structure (the output of
      this control). Reproducing the jamming itself is authorised, transmit-only work
      handled at the Attack layer, not here.
    summary: >-
      A representative active weakness the IG profile maps to; see the P25 Attack-layer
      control for the authorised, RF-contained treatment.
references:
  - key: clark2011
    title: "Why (Special Agent) Johnny (Still) Can't Encrypt: A Security Analysis of the APCO Project 25 Two-Way Radio System"
    authors: 'S. Clark, T. Goodspeed, P. Metzger, Z. Wasserman, K. Xu, M. Blaze'
    venue: 20th USENIX Security Symposium (USENIX Security 11)
    year: 2011
    url: 'https://www.usenix.org/conference/usenix-security-11/why-special-agent-johnny-still-cant-encrypt-security-analysis-apco'
    type: paper
  - key: op25wiki
    title: OP25 (boatbod fork) project wiki
    authors: boatbod (fork of Osmocom OP25)
    venue: GitHub
    year: 2026
    url: 'https://github.com/boatbod/op25/wiki'
    type: tool
  - key: sdrtrunk
    title: 'SDRTrunk: trunked mobile radio decoder, monitor and recorder'
    authors: D. Sheirer (DSheirer)
    venue: GitHub
    year: 2026
    url: 'https://github.com/DSheirer/sdrtrunk'
    type: tool
  - key: dsdfme
    title: 'DSD-FME: Digital Speech Decoder (FME fork)'
    authors: lwvmobile
    venue: GitHub
    year: 2026
    url: 'https://github.com/lwvmobile/dsd-fme'
    type: tool
  - key: radioreference
    title: RadioReference Database (frequencies, trunked systems and talkgroups)
    venue: RadioReference.com
    year: 2026
    url: 'https://www.radioreference.com/db/'
    type: blog
  - key: fccULS
    title: FCC Universal Licensing System (licence database)
    venue: U.S. Federal Communications Commission
    year: 2026
    url: 'https://www.fcc.gov/uls'
    type: spec
tools:
  - rtl-sdr-v4
  - hackrf-one
  - gqrx
  - sdrangel
  - op25
  - sdrtrunk
  - dsd-fme
bsam: []
resources:
  - RFSAM-RES-01
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

P25 (APCO Project 25, the TIA-102 suite) is public-safety land mobile radio in narrowband 12.5 kHz channels across VHF (136 to 174 MHz), UHF (380 to 520 MHz) and the 700/800 MHz bands. A system is deployed either conventional (traffic on fixed frequencies) or trunked (a continuous control channel assigns talkgroups to a pool of voice channels), and either Phase 1 (FDMA, C4FM or CQPSK at 9600 symbols/s) or Phase 2 (TDMA, H-DQPSK, two voice timeslots inside one 12.5 kHz channel). Each fork changes how you capture: a trunked system must be followed from its control channel before any voice makes sense, and the decoder has to be told the phase because it will not infer it from a blind scan. This control establishes which fork you are facing, plus the identity that ties captures together, before any decode or active step at a later layer.

The reason the inventory is so productive is structural: in P25 the control-channel metadata is sent in the clear even on an otherwise encrypted system. The TSBK (Phase 1) and MAC (Phase 2) messages carry talkgroup grants, source and unit IDs, and the system identity (WACN, System ID, RFSS/site, and the NAC for conventional), none of which is protected by any key [clark2011]. Reading them is not an attack on the crypto; it is reading what the system broadcasts to operate. The landmark academic analysis of P25 showed exactly this: encrypted P25 still leaks enough cleartext metadata for traffic analysis and unit tracking, that P25 framing permits highly selective low-energy jamming, and that clear (unencrypted) traffic on talkgroups that should be protected is a recurring operational failure [clark2011]. The IG profile surfaces the configuration behind all three: which talkgroups are encrypted, with which algorithm, and which ever run clear.

Encryption in TIA-102 is optional and applied per-talkgroup, with DES-OFB (legacy, cryptographically weak, deprecated) and AES-256 (current) as the options [clark2011]. The decoders used here do not break either one; they read the cleartext algorithm-ID and key-ID flags that accompany each transmission, so the inventory can record per-talkgroup posture (clear, DES-OFB, or AES-256) without ever possessing a key. The open P25 decoders expose this metadata directly: OP25 follows a trunking control channel and prints talkgroups, unit IDs, NAC and WACN/System ID [op25wiki]; SDRTrunk decodes, monitors and records trunked P25 Phase 1 and Phase 2 (and Motorola SmartNet/SmartZone) across many channels with per-talkgroup aliasing [sdrtrunk]; and DSD-FME reads a single conventional channel's NAC, talkgroup, source ID and encryption flags from FM/discriminator audio [dsdfme]. For a licensed system the assigned frequencies are usually discoverable before any reception from the national licence database (the FCC Universal Licensing System in the United States) [fccULS] and from community frequency references, which also catalogue trunked systems, sites and talkgroups [radioreference].

> [!FLAG] P25 modulation and phase parameters (C4FM/CQPSK at 9600 symbols/s, Phase 2 H-DQPSK TDMA, IMBE/AMBE+2 vocoders): drawn from the project's P25 Wayfinder and the decoder documentation, not independently re-verified against the paywalled TIA-102 standard. The security claims are cited to Clark et al. 2011.

> [!FLAG] fccULS reference: the canonical U.S. licence database at https://www.fcc.gov/uls could not be fetched in this environment (the site returns HTTP 403 to automated clients); the URL is the well-known FCC ULS landing page and should be confirmed in a browser during review.

## Procedure

> Receive-only and OSINT throughout. No transmitter is used. Confirm authorisation and local law before capture: in many jurisdictions receiving public-safety radio is permitted but decoding, recording or divulging others' traffic can be unlawful. Work your own or test systems, or operate under explicit authorisation.

1. OSINT the system before touching the air. For a licensed system, look up the operator's assigned frequencies in the national licence database (FCC ULS in the United States) and the community frequency references, which also list the trunked system type, sites and talkgroups:
   - FCC Universal Licensing System: https://www.fcc.gov/uls (licence/frequency search by callsign, licensee or frequency).
   - RadioReference database: https://www.radioreference.com/db/ (frequencies, trunked system type, control channels, sites and talkgroup lists).

   Expected: a candidate band and channel list, a first indication of conventional versus trunked, and often the control-channel frequencies and system identity (WACN, System ID) to confirm on the air. Treat these as leads to verify by reception, not as the finding.

2. Sweep the candidate band to find activity and the continuous control channel. A trunked control channel stands out as a steady, unbroken digital carrier while voice channels key up and drop. Sweep with rtl_power and inspect the result, or watch a live waterfall in gqrx or SDRangel:
   ```bash
   rtl_power -f 851M:862M:12.5k -g 40 -i 10 -e 10m 800band.csv
   ```
   Expected: a CSV of power per 12.5 kHz bin over the sweep; rendered as a heatmap (for example with heatmap.py from the rtl-sdr tools) it shows which channels are busy and which carrier is continuously present (the control-channel candidate). Adjust the range to the band you are surveying (VHF 136 to 174 MHz, UHF 380 to 520 MHz, or 700/800 MHz).

3. Confirm the control-channel candidate on a live waterfall. Open gqrx (or SDRangel) on the suspected control-channel frequency and confirm a steady 9600-baud digital carrier rather than bursty voice:
   ```bash
   gqrx
   ```
   Expected: a continuous, unbroken digital carrier (the control channel) distinct from the intermittent voice channels around it. Note the exact centre frequency to hand to the decoder.

4. For a trunked system, follow the control channel with OP25 and read its cleartext metadata. OP25 (boatbod fork) demodulates C4FM/CQPSK, follows a Phase 1 or Phase 2 control channel and prints the talkgroups, unit IDs, NAC and WACN/System ID [op25wiki]:
   ```bash
   ./rx.py --args 'rtl' --gains 'lna:40' -S 2400000 -q 0 -T trunk.tsv -V -2 -U 2> stderr.log
   ```
   Expected: the OP25 terminal/UI shows the control-channel NAC, WACN, System ID and RFSS/site, a live list of active talkgroups with their source/unit IDs, and per-call encryption flags (clear, or an algorithm ID such as DES-OFB or AES-256). This is the core of the trunked inventory; no key is needed to read it.
   > [!FLAG] OP25 rx.py flags vary by fork and version (the trunk.tsv system-tuning file and whether -2 selects Phase 2 depend on the build); confirm against the current boatbod wiki for the installed version. Not executed in this environment.

5. (Alternative/parallel for trunked) Use SDRTrunk for a multi-channel view. SDRTrunk is a cross-platform Java application that decodes, monitors and records trunked P25 Phase 1 and Phase 2 across many channels at once, with per-talkgroup aliasing [sdrtrunk]. Launch it, add the SDR as a tuner, create a P25 decoder channel on the control-channel frequency, and read the decoded system identity and talkgroup activity from its event view.
   Expected: SDRTrunk identifies the system (WACN, System ID, NAC) and populates a talkgroup/alias list with observed encryption indicators, cross-checking the OP25 output.

6. For a conventional system (no control channel), read each channel's NAC and metadata with DSD-FME. Feed it FM/discriminator audio from rtl_fm on the fixed frequency [dsdfme]:
   ```bash
   rtl_fm -f 154.070M -s 48000 -g 36 -E dc - | dsd-fme -i - -fp 2> p25meta.log
   ```
   Expected: DSD-FME prints the NAC, talkgroup and source ID for traffic on that channel and the encryption algorithm/key-ID flags, so each conventional channel's identity and posture is recorded.
   > [!FLAG] DSD-FME input and mode flags (the pipe form and -fp for Phase 1) vary by build; confirm against the installed dsd-fme help/wiki. Not executed in this environment.

7. Record the encryption posture per talkgroup. From the metadata in steps 4 to 6, note for each observed talkgroup whether it ran clear, DES-OFB or AES-256, and whether any talkgroup that should be protected was ever seen in the clear. This is read entirely from cleartext flags; nothing is decrypted.

8. Compile the system profile. Produce one record per system: band and channel plan; conventional or trunked; Phase 1 or Phase 2; control-channel frequency (if trunked); NAC (conventional) and WACN/System ID/RFSS/site (trunked); the talkgroup and unit-ID inventory; and the per-talkgroup encryption posture. Optionally archive the raw control-channel I/Q for offline re-analysis (RFSAM-RES-01). This profile is the input every later P25 control (/RFSAM/controls/) depends on.

## Field case

An illustrative worked inventory; every bracketed value is a placeholder for the operator's own authorised run and must not be presented as a captured result.

OSINT: a licence/frequency lookup for [FILL: licensee or agency] in the FCC ULS and RadioReference returned [FILL: candidate frequencies and system type, e.g. trunked P25 Phase 2 in the 800 MHz band], with a published control-channel candidate at [FILL: frequency in MHz].

Survey: `rtl_power -f 851M:862M:12.5k -g 40 -i 10 -e 10m 800band.csv` over [FILL: duration] produced a heatmap showing [FILL: number] busy channels and one continuously present carrier at [FILL: control-channel frequency], confirmed in gqrx as a steady digital carrier.

Decode (trunked): `./rx.py --args 'rtl' --gains 'lna:40' -S 2400000 -q 0 -T trunk.tsv -V -2 -U 2> stderr.log` tuned to [FILL: control-channel frequency] reported NAC [FILL: NAC hex], WACN [FILL: WACN hex], System ID [FILL: SysID], RFSS/site [FILL: rfss/site], and an active talkgroup list including [FILL: talkgroup IDs and aliases] with source/unit IDs [FILL: unit IDs]. Per-talkgroup encryption posture observed: [FILL: which talkgroups ran clear, DES-OFB or AES-256, and whether any protected talkgroup was seen in the clear].

The 800 MHz sweep range, the `rtl_power` invocation and the OP25 command are reproducible defaults used here to show the method; all system-identity, talkgroup and posture values are left for the operator's real capture and are never fabricated.

## Remediation

The IG profile is a reconnaissance baseline; the hardening it informs sits with the system owner and integrator, because the cleartext metadata cannot be removed without changing the standard [clark2011].

- **Developer (radio/infrastructure vendor):** keep the AES-256 option fully supported and make encryption easy to apply correctly per talkgroup; deprecate and warn on DES-OFB selection, since it is cryptographically weak [clark2011]. Surface clear-versus-encrypted state prominently in dispatch and radio UIs so an operator can see at a glance when a talkgroup is transmitting in the clear.

- **Integrator (system builder):** enable encryption on every sensitive talkgroup (not merely make it available), standardise on AES-256 and retire DES-OFB, and verify the configuration by doing exactly this passive inventory against the built system: confirm that talkgroups which must be protected never appear with a clear or DES-OFB flag. Treat the always-cleartext control-channel metadata (talkgroups, unit IDs, system identity) as exposed and account for the traffic-analysis and unit-tracking risk in the threat model.

- **Operator / asset owner:** monitor for accidental clear transmissions on protected talkgroups and have a procedure to correct a radio found keying in the clear; periodically re-run this inventory to detect drift (a talkgroup that starts running clear, or a radio still using DES). Recognise that even on a fully AES-256 system the cleartext metadata reveals who is communicating, on which talkgroup and when, so operational patterns are inferable without any audio being decrypted [clark2011].

- **Tester (this control):** keep the work receive-only and confirm local law and authorisation before capture. Decoding, recording or divulging others' public-safety traffic can be unlawful even where reception is permitted; inventory your own or test systems, or operate under explicit written authorisation, and record only the metadata and posture needed for the finding.
