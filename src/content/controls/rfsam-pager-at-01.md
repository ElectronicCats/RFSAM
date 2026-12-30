---
id: RFSAM-PAGER-AT-01
title: Forge and inject a page (contained lab)
protocol: PAGER
layer: AT
criticality: high
applicability:
  - POCSAG
  - FLEX
  - Paging
deferred: false
objective: >-
  Assess whether a paging receiver, and the operational system it feeds, accepts
  an attacker-chosen, well-formed POCSAG (or FLEX) page (a forged alert, an
  impersonated dispatch message, or a spoofed telemetry alarm to a capcode of the
  tester's choosing) as genuine traffic, because standard paging carries no
  authentication, with the entire transmit side kept inside a conducted (cabled,
  attenuated) or shielded (Faraday) path on your own or an explicitly authorised
  network and NEVER radiated on a live paging channel.
intro: >-
  Standard POCSAG and FLEX carry no authentication, so anything that can transmit
  a well-formed page is, to every pager and decoder in range, a genuine message to
  the capcode it names. This Attack-layer control verifies that weakness actively:
  it generates a forged page and injects it into a receiver under test. It is
  LEGALLY SENSITIVE. Transmitting on paging frequencies without a licence is
  illegal in essentially every jurisdiction, so every transmit step here stays
  inside an RF-contained (conducted or shielded) setup on your own equipment, with
  explicit authorisation, and is NEVER radiated toward an antenna or onto a live
  public paging channel.
prerequisites:
  hardware:
    - >-
      A TX-capable SDR: a HackRF One (hackrf-one) is the reference target for
      gr-pocsag's transmit flowgraph; a bladeRF or USRP works equally. A
      receive-only SDR (an RTL-SDR V4, rtl-sdr-v4) to observe the result. A
      conducted path (coaxial cable plus a fixed attenuator) or a shielded
      enclosure between the transmitter and the receiver; an RTL-SDR is
      receive-only and cannot transmit.
  software:
    - >-
      gr-pocsag (gr-pocsag-tx): pocsag_sender.py and its pocsag_generator block
      build the POCSAG bitstream and FSK waveform for a TX-capable SDR, needing
      GNU Radio with the osmosdr sink plus numpy and bitstring; it is a Python 2
      reference flowgraph. On the receive side, rtl_fm (from rtl-sdr) piped into
      multimon-ng (the standard open POCSAG/FLEX decoder) confirms the forged
      page decoded [multimonng].
  signal:
    freq: >-
      A narrowband paging channel you are licensed or explicitly authorised to
      transmit on, kept entirely inside a conducted or shielded path. The
      gr-pocsag flowgraph sets the carrier as the pagerfreq variable inside
      pocsag_sender.py (edited in the script, not a command flag). Never transmit
      on a live public paging channel.
    bandwidth: '12.5 or 25 kHz narrowband FM channel'
    modulation: >-
      Direct 2 level FSK on an FM carrier, roughly 4.5 kHz deviation; gr-pocsag
      defaults to POCSAG at 1200 bps (512 and 2400 bps are the other POCSAG
      rates).
  skill: advanced
attacks:
  - name: Forged page injection (impersonated alert or dispatch)
    refs:
      - hilt2016healthcare
      - grpocsagtx
      - itu2016m584
    impact: >-
      A page the attacker invented appears at a pager or decoder with an
      attacker-chosen capcode (RIC), function bits and message text, and is
      accepted as a genuine alert: a fake clinical instruction, an impersonated
      emergency dispatch, or a bogus operational message, with no key, pairing or
      handshake able to stop it.
    preconditions: >-
      A TX-capable SDR able to emit a well-formed POCSAG (or FLEX) burst into the
      receiver, and knowledge of a target capcode (observed passively first under
      /RFSAM/controls/rfsam-pager-ll-01). The link carries no authentication, so
      no credential is needed.
    summary: >-
      Transmit a forged page and it is read as real: the defining demonstration
      that an unauthenticated paging bearer cannot tell a genuine page from a
      well-formed forgery, reproduced here in a contained lab.
  - name: Spoofed telemetry or alarm actuation (misplaced downstream trust)
    refs:
      - hilt2016industrial
      - grpocsagtx
    impact: >-
      Where a downstream system or operator acts on a received page (an industrial
      or SCADA alarm, a status change, an automated callout), a forged page to the
      relevant capcode can trigger or suppress that action, because the page is
      treated as authoritative even though it is trivially forged.
    preconditions: >-
      The target network carries actionable telemetry or dispatch over cleartext
      POCSAG or FLEX, the capcode is known, and some downstream process trusts a
      received page without an independent check.
    summary: >-
      The same unauthenticated page that can be read can also be manufactured, so
      any system that acts on a received page acts on attacker-controlled input.
  - name: Mass page injection and channel denial
    refs:
      - grpocsagtx
      - itu2016m584
    impact: >-
      A stream of forged pages, or a sustained keyed carrier, floods the one-way
      channel and the pagers on it, degrading or denying legitimate alerting
      rather than injecting a single false message.
    preconditions: >-
      The ability to transmit repeated well-formed bursts (or a carrier) on the
      contained path; paging is a one-way broadcast with no contention control or
      acknowledgement, so a competing transmitter denies reception.
    summary: >-
      Injection generalises from one forged page to a flood that denies the
      alerting service, an availability attack on an unprotected broadcast link.
references:
  - key: grpocsagtx
    title: 'gr-pocsag: a GNU Radio embedded Python block for sending POCSAG messages'
    authors: 'K. Bonne (ON1ARF), Tauebenuss'
    venue: GitHub
    year: 2018
    url: 'https://github.com/on1arf/gr-pocsag'
    type: tool
  - key: itu2016m584
    title: 'Recommendation ITU-R M.584: Codes and formats for radio paging'
    authors: ITU-R
    venue: International Telecommunication Union (Radiocommunication Sector)
    year: 1997
    url: 'https://www.itu.int/rec/R-REC-M.584/en'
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
  - key: multimonng
    title: 'multimon-ng: digital radio transmission decoder (POCSAG / FLEX)'
    authors: E. Oenal (EliasOenal)
    venue: GitHub
    year: 2026
    url: 'https://github.com/EliasOenal/multimon-ng'
    type: tool
tools:
  - gr-pocsag-tx
  - hackrf-one
  - rtl-sdr-v4
  - rtl-sdr
  - multimon-ng
bsam: []
resources: []
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

A page is a one-way broadcast: an address (a capcode, also called a RIC) plus two function bits and a numeric or alphanumeric payload, carried as direct FSK on a narrowband FM carrier and structured into POCSAG batches or FLEX frames [itu2016m584]. The framing is for addressing and timing, not security. Standard POCSAG and FLEX carry no authentication, no message integrity and no replay protection, so a receiver cannot tell a genuine page from a well-formed forgery: the companion link-layer control (/RFSAM/controls/rfsam-pager-ll-01) assesses that missing authenticity by reading the cleartext framing, and this Attack-layer control exercises its consequence, that forging a page is sufficient to impersonate a sender to any capcode.

The attack is therefore to encode and transmit. An encoder packs the chosen capcode, function bits and message text into POCSAG codewords (or FLEX frames), appends the standard error-correcting check bits, shapes the bitstream into a 2 level FSK waveform at roughly 4.5 kHz deviation, and feeds baseband samples to a TX-capable SDR that upconverts them to the carrier [grpocsagtx]. The gr-pocsag flowgraph does exactly this: its embedded Python generator builds the POCSAG bitpattern for a given RIC, sub-RIC and text, broadcasts it once through an osmosdr HackRF sink at the frequency set in the script, and then stops the transmitter [grpocsagtx]. None of the check bits or function bits is a credential; they are routing and error correction, so any transmitter can emit a valid page to any capcode.

The impact follows from what the bearer is trusted to carry. Trend Micro's "Leaking Beeps" studies documented that hospitals and clinics broadcast patient and clinical detail over unencrypted paging, and that industrial and critical-infrastructure operators broadcast facility status, alarm notifications and telemetry over the same cleartext bearer [hilt2016healthcare][hilt2016industrial]. The exposure those studies measured is the read direction (/RFSAM/controls/rfsam-pager-ap-01); this control is the write direction against the same unauthenticated channel: if a page can be read by any receiver, it can equally be manufactured by any transmitter, so a forged clinical instruction, an impersonated dispatch, or a spoofed telemetry alarm is accepted as readily as a genuine one, and any downstream system that actuates on a received page actuates on attacker-controlled input. A sustained stream of forged pages, or a competing keyed carrier, denies the one-way channel outright, since paging has no contention control or acknowledgement [itu2016m584].

> [!FLAG] no-authentication claim and the forgeability consequence: the absence of authentication/encryption in standard POCSAG and FLEX is the consistent finding of the Trend Micro corpora and the ITU-R M.584 framing [hilt2016healthcare][hilt2016industrial][itu2016m584], and gr-pocsag demonstrates the transmit side [grpocsagtx]; the specific downstream-actuation and mass-denial consequences are reasoned from that structure, not from a single cited field demonstration, so confirm against current advisories before promoting past draft.

> [!FLAG] gr-pocsag invocation and defaults: the command-line form (--RIC, --SUBRIC, --TEST), the Python 2 flowgraph, and the defaults (RIC 1122551, 1200 bps, roughly 4.5 kHz deviation, carrier set as the pagerfreq variable in the script rather than a flag) were read from the pocsag_sender.py source and README (last updated 2018), not executed in this environment; verify them against the tool before use.

This control is LEGALLY SENSITIVE and is written as a fully RF-contained lab exercise only. Transmitting on paging frequencies without a licence is illegal in essentially every jurisdiction, and a forged alert on a live clinical, dispatch or telemetry network could cause real-world harm. Every transmit step below assumes authorised testing on your own equipment, over a conducted (cabled, attenuated) or shielded (Faraday enclosure) path into a receiver you own, with explicit written permission, and NEVER a radiating antenna or a live public paging channel. The point is to demonstrate that an unauthenticated page can be forged, not to disrupt a real service.

## Procedure

> Authorised, RF-contained testing only. Before any transmit step, confirm you have written authorisation, that the network and frequency are your own or explicitly authorised, and that the TX output is terminated into a cable or a shielded enclosure (never an antenna, never a live paging channel). Transmitting on paging frequencies without a licence is illegal. Keep TX gain as low as the receiver will decode so nothing escapes the contained path.

1. Establish the contained path and a known test capcode. Connect the TX-capable SDR's output to the observing RTL-SDR's input through coaxial cable and a fixed attenuator, or place both inside a shielded enclosure, so no energy reaches an antenna. Choose a capcode (RIC) you control on a pager or decoder you own. An RTL-SDR is receive-only and cannot be the transmitter. This step is what makes the rest lawful: with no radiating element, the forged page never leaves the bench.

2. Confirm the receive baseline. Before injecting anything, confirm the observing receiver decodes your own legitimate test pages on the contained-path frequency, so a later forgery is unambiguous (/RFSAM/controls/rfsam-pager-ll-01):
   ```bash
   rtl_fm -f 100.880M -M fm -s 22050 -g 42 -p 0 - | \
     multimon-ng -a POCSAG512 -a POCSAG1200 -a POCSAG2400 -a FLEX -f alpha -t raw -
   ```
   Expected: multimon-ng prints one line per decoded codeword, for example `POCSAG1200: Address: 1122551 Function: 0 Alpha: ...`. Substitute your contained-path frequency for `100.880M`. Confirm the channel is quiet of third-party traffic; this is a contained path, so it should be.

3. Forge and transmit a page with a chosen identity. Set the carrier by editing the `pagerfreq` variable in `pocsag_sender.py` to your contained-path test frequency, keep TX gain low, then generate and broadcast one page:
   ```bash
   ./pocsag_sender.py --RIC 1122551 --SUBRIC 0 --TEST "AUTHORISED TEST PAGE"
   ```
   Expected: the HackRF keys briefly, the gr-pocsag generator builds the POCSAG bitpattern for RIC 1122551 and transmits it once, then the flowgraph shuts the transmitter module down. gr-pocsag is a Python 2 reference flowgraph (GNU Radio with the osmosdr sink, plus numpy and bitstring); run it under python2.
   > [!FLAG] exact option names and the Python 2 requirement are from the pocsag_sender.py source and README (2018, unmaintained); the tool was not executed here, so confirm the flags and that the carrier is set in-script before use.

4. Confirm the forgery was accepted. On the observing receiver tuned to the same contained-path carrier, watch the baseline decoder from step 2:
   ```bash
   rtl_fm -f 100.880M -M fm -s 22050 -g 42 -p 0 - | \
     multimon-ng -a POCSAG1200 -f alpha -t raw -
   ```
   Expected: a decoded line appears for the capcode and text you invented, for example `POCSAG1200: Address: 1122551 Function: 0 Alpha: AUTHORISED TEST PAGE`. A page you manufactured, addressed to a capcode of your choice, decoded as genuine with no key supplied, is the whole finding made tangible: the receiver cannot distinguish it from a real page.

5. (Optional, authorised, contained) Exercise downstream trust. If a pager or a downstream process on the capcode actuates on a received page (sounds an alert, raises an alarm, triggers a callout), observe whether the forged page drives that behaviour. This demonstrates the misplaced-trust finding: a system acting on an unauthenticated page acts on attacker-controlled input. Keep this entirely inside the contained path and the authorised scope.

6. Record the resilience finding: which capcode, scheme and rate were tested, whether the forged page (and, if tested, the spoofed actuation) was accepted, and whether any downstream check (an out-of-band confirmation, a signed companion message, operator scepticism) would have caught it. The finding is the pair (a forged page was accepted) and (nothing at or above the link detected it), which is what an unauthenticated bearer leaves exposed.

## Field case

An illustrative conducted-path bench exercise; the values below are placeholders for the operator's own authorised run and must not be presented as measured results. Setup: a HackRF One TX output cabled through a [FILL: attenuation, e.g. 40 to 60 dB] attenuator into an RTL-SDR V4, both on the bench, no antenna connected, inside [FILL: shielded enclosure or fully conducted]. Written authorisation on file for this specific network and frequency; nothing radiated, no live paging channel used.

Baseline: on the contained-path carrier [FILL: contained-path test frequency], `rtl_fm ... | multimon-ng ...` decoded the tester's own legitimate test pages to capcode [FILL: owned capcode / RIC] at [FILL: POCSAG 1200 / other], confirming the receive chain before injection.

Forge and inject: with `pagerfreq` set to the contained-path frequency and TX gain minimal, `./pocsag_sender.py --RIC 1122551 --SUBRIC 0 --TEST "AUTHORISED TEST PAGE"` keyed the HackRF once. Result: [FILL: did the observing decoder print a line for RIC 1122551 with the forged text, yes/no, and after how long]. The capcode 1122551 and the 1200 bps default are gr-pocsag's own example values, used here as a reproducible invocation, not as a captured observation.

Downstream check (if in scope): [FILL: did any pager or downstream process actuate on the forged page; note the device/system and whether any out-of-band check existed]. Every bracketed field is left for the operator's real authorised run; no third-party capcode or message content is used.

## Remediation

Paging authenticity cannot be added at the link layer without replacing the bearer, so remediation is about never trusting a received page as authentic and moving actionable alerting off the cleartext broadcast, not about securing the radio [hilt2016healthcare][hilt2016industrial].

- **Developer (paging gateway / alerting software):** treat the capcode and function bits as routing only, never as proof of origin. Do not let a product act on a received page as if it were authenticated; where a workflow needs authenticity, carry the alert over an authenticated, integrity-protected transport and use the page only as a non-actionable nudge to check that channel.

- **Integrator (hospital IT, dispatch, ICS/SCADA integrator):** assume any page can be forged by anyone in radio range and design so that a single unauthenticated page never drives a safety- or security-relevant action on its own. Require an independent, out-of-band confirmation before actuating on a telemetry alarm or a dispatch message, and migrate actionable alerting onto an authenticated, encrypted critical-messaging bearer, keeping legacy paging only for non-actionable, best-effort notification.

- **Operator / asset owner:** inventory what your paging network would let a forged page do (a false clinical instruction, an impersonated dispatch, a spoofed alarm, a denial of legitimate alerting) and remove any process that treats a received page as authoritative. Monitor for anomalies (unexpected capcodes, implausible or duplicated pages, sudden floods) and have a procedure for when the channel is untrustworthy.

- **Tester (this control):** keep the entire transmit side RF-contained. Transmitting on paging frequencies without a licence is illegal, and a forged alert on a live clinical, dispatch or telemetry network can cause real harm. Transmit only into a conducted (cabled, attenuated) or shielded (Faraday) path, on your own equipment and a frequency you are authorised to use, with explicit written authorisation, at the lowest TX gain that decodes, and verify no energy escapes the enclosure. Never transmit on a live public paging channel.
