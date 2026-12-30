---
id: RFSAM-DMR-AT-01
title: Inject and impersonate (contained lab)
protocol: DMR
layer: AT
criticality: high
applicability:
  - DMR
  - MOTOTRBO
  - DMR Tier II
  - DMR Tier III
deferred: false
objective: >-
  Assess resilience to active DMR threats on a system you own or are explicitly
  authorised to test, with every transmit step kept inside a conducted (cabled,
  attenuated) or shielded (Faraday) path and NEVER radiated on licensed land
  mobile spectrum: determine whether the system accepts an attacker-originated
  burst that merely asserts a source radio ID, talkgroup and color code (there is
  no radio authentication to prove them), whether captured bursts or signalling
  can be replayed, and whether any voice privacy in use (Basic Privacy scramble or
  Enhanced Privacy RC4 keystream) is defeated once its key is known or enumerated
  rather than providing real integrity.
intro: >-
  DMR has no authentication of radios: a source radio ID, talkgroup and color code
  are asserted in the clear, never proven, so anything that can emit a conforming
  4FSK burst is, to every receiver on the channel, a legitimate radio. This
  Attack-layer control exercises that weakness actively by originating, replaying
  and (where weak privacy is in use with a known key) injecting conforming DMR
  traffic into a system under test. It is LEGALLY SENSITIVE. VHF/UHF land mobile
  radio is licensed spectrum, so every transmit step here stays inside a conducted
  or shielded setup on your own equipment, with explicit authorisation, and is
  never radiated on the air.
prerequisites:
  hardware:
    - 'A transmit-capable MMDVM modem board (an MMDVM_HS / ZUMspot-class hotspot board, or a full MMDVM repeater interface) driven by MMDVMHost to originate/relay DMR; an SDR (RTL-SDR V4 or HackRF One) plus a decoder to observe the result; a conducted path (coaxial cable plus a fixed attenuator) or a shielded enclosure between the modem and the receiver so nothing radiates. A supported DMR radio and its USB programming cable if you use dmrconfig to read/write a codeplug.'
  software:
    - 'MMDVMHost (drives the MMDVM modem as a DMR endpoint/repeater); dmrconfig (reads and writes the codeplug of supported radios over USB, exposing talkgroups, contacts, color code and any Basic/Enhanced Privacy key); DSD-FME (decodes the channel to confirm the injected color code, slot, call type, source/destination radio IDs and, with a supplied key, Basic/Enhanced Privacy payload).'
  signal:
    freq: 'VHF 136 to 174 MHz or UHF 400 to 470 MHz land mobile radio, plus the Tier I license-free PMR446 segment at 446 MHz; all within an RTL-SDR range.'
    bandwidth: '12.5 kHz channel'
    modulation: '4FSK (four-level FSK) at 4800 symbols/s (9600 bit/s gross), two-slot TDMA (two ~27.5 ms timeslots per carrier); voice is the AMBE+2 half-rate vocoder.'
  skill: advanced
attacks:
  - name: Unauthenticated burst injection and radio-ID / talkgroup impersonation
    refs:
      - etsi_dmr
      - mmdvmhost
    impact: >-
      An attacker originates group or private calls and signalling that assert any
      chosen source radio ID, talkgroup and color code; receivers and loggers on
      the system treat them as genuine because nothing proves the asserted
      identity, enabling impersonation, false dispatch, or control-signalling
      manipulation.
    preconditions: >-
      A transmit-capable MMDVM modem on the target channel (frequency, color code
      and slot/talkgroup plan read from the Identify step), inside the contained
      path. No key, pairing or handshake exists to stop it.
    summary: >-
      DMR asserts identity without proving it, so a conforming burst with a
      chosen source ID and talkgroup impersonates any radio.
  - name: Burst and signalling replay
    refs:
      - etsi_dmr
      - mmdvmhost
    impact: >-
      Captured bursts (voice superframes, CSBK control signalling, short data) are
      retransmitted and accepted again, because the air interface carries no
      sequence number or freshness binding a burst to one live transmission.
    preconditions: >-
      A prior capture of the target traffic (from the Capture step) and a
      transmit-capable modem on the contained path.
    summary: >-
      With no anti-replay in the air interface, a recorded burst re-emitted later
      is indistinguishable from the original.
  - name: Weak voice privacy defeated once the key is known (Basic scramble, Enhanced RC4)
    refs:
      - dmrhub_crypto
      - dsdfme
    impact: >-
      Basic Privacy is a static scramble selected by a small key number and
      Enhanced Privacy is an RC4 (ARC4) keystream keyed by a short value; both
      protect only the voice/data payload, never the identity or signalling, and
      neither adds integrity, so a known, reused, enumerated or
      codeplug-recovered key lets an authorised tester read and inject conforming
      "private" traffic that the system still trusts.
    preconditions: >-
      The Basic Privacy key number or the Enhanced Privacy key value, typically
      read from a codeplug with dmrconfig or known for a system you administer.
      Vendor AES, where used, is genuine encryption and out of scope to defeat.
    summary: >-
      DMR privacy is confidentiality on a weak, poorly handled key, not
      authentication, so once the key is known the "private" channel is readable
      and injectable.
  - name: Codeplug key and identity recovery, test-radio provisioning
    refs:
      - dmrconfig
    impact: >-
      dmrconfig reads and writes the codeplug of many common DMR radios over USB
      as editable text, exposing (and letting you set) the talkgroup and contact
      plan, channel and color-code settings and the Basic/Enhanced Privacy key
      values, which both recovers the keys that unlock weak-privacy decode and
      provisions an authorised test radio.
    preconditions: >-
      USB access to a supported radio (TYT MD-380/390/UV380, Anytone, Baofeng DMR
      and similar) and its programming cable; a radio you own or are authorised to
      touch.
    summary: >-
      The radio codeplug is a soft target that yields identities and privacy keys
      and provisions a conforming test radio.
  - name: Channel or control-channel denial
    refs:
      - etsi_dmr
    impact: >-
      Transmitting noise or conforming bursts on the 12.5 kHz channel, or on a
      Tier III / Capacity Plus control channel that assigns traffic channels,
      degrades or denies service; it is crude and physical rather than a protocol
      exploit, but the single control channel is a concentrated target.
    preconditions: >-
      A transmitter on the target channel inside the contained path; for a trunked
      system, the control-channel frequency from the Identify step.
    summary: >-
      Jamming the channel, or the control channel of a trunked system, denies
      service without any protocol weakness.
references:
  - key: etsi_dmr
    title: 'Digital Mobile Radio (DMR) Systems; Part 1: DMR Air Interface (AI) protocol'
    authors: ETSI (TC ERM)
    venue: ETSI TS 102 361-1 V2.7.1
    year: 2026
    url: 'https://www.etsi.org/deliver/etsi_ts/102300_102399/10236101/02.07.01_60/ts_10236101v020701p.pdf'
    type: standard
  - key: mmdvmhost
    title: 'MMDVMHost: host program driving an MMDVM multimode digital voice modem'
    authors: J. Naylor (G4KLX)
    venue: GitHub
    year: 2026
    url: 'https://github.com/g4klx/MMDVMHost'
    type: tool
  - key: dmrconfig
    title: 'dmrconfig: configuration (codeplug) utility for DMR radios'
    authors: 'S. Vakulenko (KK6ABQ); OpenRTX project'
    venue: GitHub
    year: 2025
    url: 'https://github.com/OpenRTX/dmrconfig'
    type: tool
  - key: dsdfme
    title: 'DSD-FME: Digital Speech Decoder, Florida Man Edition'
    authors: lwvmobile
    venue: GitHub
    year: 2026
    url: 'https://github.com/lwvmobile/dsd-fme'
    type: tool
  - key: dmrhub_crypto
    title: 'Encryption in DMR: Basic Privacy, Enhanced and AES'
    authors: DMRhub
    venue: dmrhub.ru (technical article)
    year: 2024
    url: 'https://dmrhub.ru/tech/en/dmr-shifrovanie'
    type: blog
tools:
  - mmdvmhost
  - dmrconfig
  - dsd-fme
bsam: []
resources: []
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

DMR is a two-slot TDMA land mobile radio air interface: a 12.5 kHz channel carries 4FSK (four-level FSK) at 4800 symbols/s, split into two alternating timeslots so one carrier holds two calls, with voice encoded by the AMBE+2 half-rate vocoder [etsi_dmr]. Every burst carries, in the clear, the color code (a 4-bit network/site identifier), the call type (group or private), the source and destination radio IDs, and the control signalling (CSBK Control Signalling Blocks and embedded Link Control); the Tier III trunking variant adds a dedicated control channel that assigns traffic channels [etsi_dmr]. The companion Capture-layer method (RFSAM-DMR-LL-01) reads all of that passively.

The Attack-layer consequence is that the air interface specifies no cryptographic authentication of a radio: the source radio ID, talkgroup and color code are fields a transmitter sets, not claims the system can verify, and there is no sequence number or freshness that would bind a burst to one live transmission [etsi_dmr]. A receiver therefore cannot distinguish a genuine radio from a conforming forgery, so originating a burst with a chosen source ID is sufficient to impersonate a radio, and a recorded burst re-emitted later is accepted again as a replay.

> [!FLAG] "no cryptographic radio authentication" is read from the DMR air interface specification describing identity as cleartext fields with no authentication handshake [etsi_dmr]; it was not independently re-derived here, and a specific deployment may layer a vendor option (for example Motorola RAS, Radio Authentication System) that gates which IDs a repeater accepts. Confirm the target system's options at the Identify step.

The open way to generate a conforming DMR signal on commodity hardware is an MMDVM (Multi-Mode Digital Voice Modem) board driven by MMDVMHost, the host program that turns a cheap modem or hotspot board into a DMR (and YSF, P25, NXDN, D-STAR, M17) hotspot or repeater that transmits and receives on a VHF/UHF channel [mmdvmhost]. On a system you own or are authorised to test it originates, relays, replays or spoofs DMR traffic, with the asserted source radio ID set in its own configuration (the Id field) and the color code set to match the target, demonstrating directly that identity is asserted, not proven [mmdvmhost]. MMDVMHost requires an external MMDVM modem board; it is not an SDR tool.

DMR privacy, where enabled, is confidentiality on a weak and poorly handled key, not authentication or integrity. Basic Privacy is a static scramble selected by a small key number (reported as a value in the 1 to 255 range), not a real cipher, so once the key setting is known or enumerated the payload descrambles; Enhanced Privacy is an RC4 (ARC4) keystream keyed by a short value (reported around 40 bits), which is a real cipher but with a small key space and known keystream weaknesses, while some vendors add AES (128 or 256 bit), which is genuine encryption and out of scope to defeat here [dmrhub_crypto]. All of these protect only the voice/data payload: the identity and signalling stay in the clear, and none of them authenticates the sender, so an attacker who knows or recovers the key can read AND inject conforming "private" traffic that the system still trusts [dmrhub_crypto]. DSD-FME applies a supplied Basic or Enhanced Privacy key to decode such traffic; it applies a known key, it does not crack one [dsdfme].

> [!FLAG] the key-size figures (Basic Privacy 1 to 255 key number, Enhanced Privacy around 40 bit, AES 128/256) come from a secondary technical article [dmrhub_crypto], not from the ETSI specification or a vendor manual; exact key length and format vary by manufacturer. Treat the numbers as representative and confirm against the specific radio's documentation or codeplug (dmrconfig) before relying on them. There is no general offline key-cracker to point at well-chosen Enhanced Privacy or AES; this control defeats privacy only with a known, reused, enumerated or codeplug-recovered key.

The radio's own codeplug is the other soft target. dmrconfig reads and writes the configuration of many common DMR handhelds (TYT MD-380/390/UV380, Anytone AT-D868UV/878UV, Baofeng DMR and similar) over USB as an editable text file, exposing and letting you set the talkgroup and contact plan, channel and color-code settings, and the Basic/Enhanced Privacy key values [dmrconfig]. It is both a key/identity-recovery step and the way to provision a conforming test radio.

Denial of service by jamming the 12.5 kHz channel, or the Tier III / Capacity Plus control channel that assigns traffic channels, is possible but crude: it is physical interference, not a protocol exploit, though the single control channel is a concentrated target [etsi_dmr]. There is no magic DMR exploit here; the leverage is the absent authentication, the readable codeplug, and the weak optional privacy, combined under an authorised, contained setup.

This control is LEGALLY SENSITIVE and is written as a fully RF-contained lab exercise only. VHF/UHF land mobile radio is licensed spectrum used by commercial, utility, public-service-adjacent and amateur systems; transmitting on it without a licence is illegal, and even a licensed amateur may not transmit encrypted traffic in most jurisdictions. Every transmit step below assumes authorised testing on your own equipment, over a conducted (cabled, attenuated) or shielded (Faraday-enclosure) path into a receiver you own, with explicit permission, and never a radiating antenna.

## Procedure

> Authorised, RF-contained testing only. Before any transmit step (steps 3 to 5), confirm the MMDVM modem output is terminated into a cable or a shielded enclosure (never an antenna), that attenuation keeps the signal inside that path, and that you have written authorisation for the system and the band. Transmitting on land mobile spectrum otherwise is illegal. Reading a codeplug (step 1) and decoding (steps 2 and 5) are passive; the transmit steps are the sensitive ones.

1. Read the target identities and any privacy key from a radio you own or are authorised to touch (this also provisions the test radio). dmrconfig saves the codeplug to device.img and a text configuration to device.conf:
   ```bash
   dmrconfig -r
   ```
   Expected: device.img plus device.conf. Read the text config to list the color code, talkgroups and contacts, and any privacy/encryption key fields the radio exposes:
   ```bash
   dmrconfig device.img | less
   ```
   Expected: a human-readable dump of channels (with their color code and slot), the contact/talkgroup list, and, on radios that support it, the Basic/Enhanced Privacy key entries. Note the color code, the talkgroup you will originate on, and any key value for step 5.
   > [!FLAG] the exact field name and presence of privacy-key entries in device.conf depend on the radio model and dmrconfig's support for it [dmrconfig]; confirm on your specific radio rather than assuming the key is exposed.

2. Establish the receive baseline and confirm the clear signalling. Point an SDR-fed decoder at the target channel and read the color code, slot and radio IDs before you transmit, so a later injected burst is unambiguous (RFSAM-DMR-LL-01):
   ```bash
   dsd-fme -i - -o /dev/null
   ```
   Expected: DSD-FME prints each burst's color code, timeslot, call type (group/private) and source/destination radio IDs. Record the baseline so you can tell your injected traffic from genuine traffic.

3. Build the contained path. Connect the MMDVM modem's RF output to the observing SDR's input through coaxial cable and a fixed attenuator (so no energy reaches an antenna), or place both inside a shielded enclosure. This step is what makes the rest lawful: with no radiating element, the injected burst never leaves the bench.

4. Originate a conforming burst with a chosen identity using MMDVMHost and the MMDVM modem. In the MMDVMHost configuration file, set the asserted DMR ID and the target color code, point it at the modem's serial port, and set the contained-path frequency:
   ```ini
   [General]
   Id=123456
   Duplex=0

   [Modem]
   Protocol=uart
   UARTPort=/dev/ttyACM0
   RXFrequency=435000000
   TXFrequency=435000000

   [DMR]
   Enable=1
   ColorCode=1
   ```
   Run the host against that file:
   ```bash
   MMDVMHost MMDVM-Host.ini
   ```
   Expected: MMDVMHost opens the modem, logs the DMR mode and color code, and transmits DMR on the configured frequency when a call is routed through it (from a connected test radio or the network/gateway side). The asserted Id is whatever you set, which is the impersonation lever: the system has no way to prove it. To exercise replay, route a previously captured call through the same transmit path instead of a live one.
   > [!FLAG] MMDVMHost is a hotspot/repeater host, not a one-shot frame injector: originating a specific call is done by driving a call through it (a connected radio, or the network/gateway side), and the exact routing depends on your test rig [mmdvmhost]. The .ini keys above are from the project's reference MMDVM-Host.ini; confirm against your modem and version.

5. Confirm the injected burst was accepted, and test privacy if in use. Observe on the SDR-fed decoder tuned to the same contained-path frequency:
   ```bash
   dsd-fme -i - -o /dev/null
   ```
   Expected: a new burst appears with the color code you set and the source radio ID 123456, proving the system accepted an attacker-chosen identity as genuine. If the target uses Basic or Enhanced Privacy and you recovered the key in step 1, supply it to DSD-FME to read (and demonstrate injection of) the "private" payload, confirming that privacy is confidentiality on a weak key, not authentication. Keep the DSD-FME key options to those your build supports; it applies a known key and never recovers one [dsdfme].

6. Record the resilience finding: which channel/system was tested, whether an asserted source ID and talkgroup were accepted, whether a replayed burst was accepted again, whether any voice privacy was defeated with a known key, and whether anything downstream (RAS/ID gating, a dispatch console sanity check, logging anomaly detection) flagged it. The finding is the pair (injection/replay succeeded on the system) and (was it detected or gated).

## Field case

An illustrative conducted-path bench exercise; values below are placeholders for the operator's own authorised run and must not be presented as measured results. Setup: an MMDVM_HS hotspot board driven by MMDVMHost, its RF output cabled through a [FILL: attenuation, e.g. 40 to 60 dB] attenuator into an RTL-SDR V4, both on the bench, no antenna connected, inside [FILL: shielded enclosure or fully conducted]. The test DMR radio and the hotspot are owned by the tester; written authorisation on file; nothing radiated.

Identities: dmrconfig -r saved device.img and device.conf from the owned test radio; dmrconfig device.img listed color code [FILL: color code 0 to 15], talkgroup [FILL: TG] and [FILL: whether a Basic/Enhanced Privacy key field was present, and its value if so]. Baseline: dsd-fme on the contained path showed [FILL: the genuine test radio's source ID and the empty state before injection].

Inject: with Id=123456, ColorCode=1 and the modem on /dev/ttyACM0, MMDVMHost MMDVM-Host.ini transmitted a call routed from [FILL: the connected test radio or the gateway side] into the cabled RTL-SDR. Result: [FILL: did DSD-FME show a burst with source ID 123456 and color code 1, yes/no, and the call type]. Privacy: [FILL: if a key was recovered, did supplying it to DSD-FME render the payload; otherwise note privacy was off or AES and left intact]. Detection: [FILL: did any RAS/ID gating, console check or logging anomaly flag the asserted ID or the replay]. The ID 123456 and color code 1 are the project reference MMDVM-Host.ini example values, used here as a reproducible invocation, not as a captured observation; every bracketed field is left for the operator's real run.

## Remediation

DMR authenticity cannot be added at the air interface without changing the standard or adopting a vendor option, so remediation is about not over-trusting an asserted identity, limiting who can transmit, and treating optional privacy as confidentiality only [etsi_dmr][dmrhub_crypto].

- **Developer (radio / infrastructure vendor):** do not let an asserted source radio ID or talkgroup imply trust. Where the product offers it, support and document an authentication/gating option (for example a radio-authentication/RAS-style scheme that gates which IDs a repeater or network accepts), and never present Basic or Enhanced Privacy as authentication or integrity, since neither stops injection or replay of a conforming burst [etsi_dmr][dmrhub_crypto]. If encryption is offered, offer AES rather than the legacy scramble/RC4 tiers.

- **Integrator (system owner integrating repeaters, gateways, dispatch):** enable the strongest gating the equipment supports (ID allow-lists, RAS or equivalent, talkgroup whitelists such as MMDVMHost's own Slot1TGWhiteList/Slot2TGWhiteList), and corroborate critical actions rather than acting on a single radio ID. Protect codeplugs and programming access as credentials: a codeplug read over USB yields talkgroups, contacts and any privacy key [dmrconfig]. Use AES where confidentiality matters and treat Basic/Enhanced Privacy as obfuscation only.

- **Operator / fleet owner:** control physical and USB access to radios and programming cables so codeplugs and keys are not trivially read or cloned [dmrconfig], rotate privacy keys and never reuse one key across a large fleet, and monitor for anomalies (an ID transmitting from an impossible place, duplicated IDs, repeated identical bursts suggesting replay, or loss of the control channel suggesting jamming). Treat any dispatch or automation that acts on a bare radio ID as consuming untrusted input.

- **Tester (this control):** keep the entire transmit side RF-contained. VHF/UHF land mobile radio is licensed spectrum; radiating DMR on-air without a licence is illegal, and transmitting encrypted traffic is additionally prohibited for amateurs in most jurisdictions. Transmit only into a conducted (cabled, attenuated) or shielded (Faraday) path, on your own equipment, with explicit written authorisation, at the lowest modem power that decodes, and verify no energy escapes the enclosure. Recover or apply a privacy key only on a system you administer or are authorised to test.
