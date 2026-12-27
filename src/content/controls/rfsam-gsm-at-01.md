---
id: RFSAM-GSM-AT-01
title: Rogue BTS identity capture and cipher downgrade (contained lab)
protocol: GSM
layer: AT
criticality: high
applicability:
  - GSM
  - 2G
deferred: false
objective: >-
  Determine, in an authorised RF-contained lab, whether a test handset will
  reselect and attach to an operator-impersonating rogue base station (a fake
  cell carrying the target MCC/MNC/LAC), whether that cell can harvest the
  handset's IMSI/IMEI with an Identity Request, and whether it can force the
  session to A5/0 (no ciphering), confirming GSM's one-way authentication lets an
  active cell capture identities and strip confidentiality.
intro: >-
  GSM authenticates the handset to the network but never the network to the
  handset, so a base station that broadcasts a cell's identity at sufficient
  signal strength is, to every handset in range, a legitimate cell. This
  Attack-layer control stands up that rogue BTS actively (the classic IMSI
  catcher) and measures whether a test handset attaches, discloses its IMSI/IMEI,
  and accepts A5/0. It is LEGALLY SENSITIVE: transmitting a GSM cell in licensed
  cellular spectrum is illegal, so every transmit step here stays inside a
  shielded enclosure (or conducted path) on your own equipment with your own test
  SIMs and explicit written authorisation, and is NEVER radiated. It is the
  active counterpart to the passive identity read in
  /RFSAM/controls/rfsam-gsm-ll-01 and the passive cipher assessment in
  /RFSAM/controls/rfsam-gsm-cr-01, which both defer the rogue-cell technique here.
  The BSAM registry is Bluetooth-only, so RFSAM owns this control end to end.
prerequisites:
  hardware:
    - 'A clock-disciplined, TX-capable SDR: USRP B210 (driven by osmo-trx-uhd) is the reference radio; a bladeRF 2.0 micro also works. A receive SDR (RTL-SDR V4 / HackRF One) to observe your own cell, plus a shielded enclosure or fully conducted (cabled, attenuated) path, and a caged/airplane-safe test handset.'
    - 'Your own test SIMs provisioned into the lab HLR; never a production SIM or a third party handset.'
    - 'Transmitting side kept inside a Faraday enclosure or conducted path at all times; nothing radiated into licensed spectrum.'
  software:
    - 'The Osmocom GSM stack (osmo-trx-uhd + osmo-bts-trx + osmo-bsc + osmo-msc + osmo-mgw + osmo-hlr, with osmo-stp for the SCCP transport) to stand up the cell, or OpenBTS as the all-in-one alternative.'
    - 'gr-gsm / kalibrate-rtl and Wireshark to recon the real target cell''s broadcast parameters (MCC/MNC/LAC/ARFCN) to clone, and to observe your own rogue cell''s BCCH and the attach signalling (GSMTAP).'
  signal:
    freq: 'GSM-850 / E-GSM-900 / DCS-1800 / PCS-1900 MHz (band depends on region); FDD, downlink/uplink spaced 45 MHz (900) / 95 MHz (1800). Choose an ARFCN inside the shielded enclosure only.'
    bandwidth: '200 kHz per ARFCN carrier; each carrier TDMA-divided into 8 timeslots'
    modulation: 'GMSK (0.3 BT Gaussian-filtered MSK) at 270.833 kbit/s'
  skill: advanced
attacks:
  - name: Rogue-BTS IMSI / IMEI capture (active IMSI catcher)
    refs:
      - dabrowski2014
      - vandenbroek2015
      - 3gpp24008
    impact: >-
      A fake cell that broadcasts the target operator's MCC/MNC/LAC at higher
      received power makes handsets in range reselect and attach to it, after
      which it issues an Identity Request and the handset returns its permanent
      IMSI (and, on request, its IMEI), letting the operator of the cell identify
      and locate every subscriber that camps on it.
    preconditions: >-
      A TX-capable SDR broadcasting a cell with the cloned identity at adequate
      power inside the handset's reselection range, and GSM's one-way
      authentication, the network never proves itself, so the handset answers an
      Identity Request without the cell holding any credential.
    summary: >-
      Standing up an unauthenticated cell and demanding the IMSI/IMEI is the
      defining IMSI-catcher technique this control reproduces in a contained lab.
  - name: Cipher downgrade to A5/0 (no ciphering)
    refs:
      - nohl2009
      - dabrowski2014
    impact: >-
      Because the network chooses the ciphering algorithm and the handset cannot
      authenticate that choice, the rogue cell issues a Cipher Mode Command
      selecting A5/0 (no encryption), so the handset's subsequent signalling and
      bearer traffic on that cell are sent in the clear to the attacker.
    preconditions: >-
      The handset has attached to the rogue cell (previous attack), and GSM lets
      the network set the cipher mode with no handset-side authentication of that
      decision, so a cell can select A5/0 or a weak A5 variant at will.
    summary: >-
      The same one-way-authentication gap that enables the IMSI catch lets the
      fake cell strip confidentiality by forcing A5/0.
  - name: Forced reselection and 2G downgrade / denial
    refs:
      - vandenbroek2015
      - nohl2009
    impact: >-
      A sufficiently strong rogue 2G cell can hold a handset on itself and, where
      the device supports 4G/5G, keep it on the unauthenticated GSM layer rather
      than letting it return to a mutually-authenticated network, sustaining the
      identity capture and denying the subscriber normal (authenticated) service.
    preconditions: >-
      A rogue cell broadcasting at higher received power than the surrounding real
      cells inside the enclosure, and a handset willing to camp on or fall back to
      2G.
    summary: >-
      Holding a handset on the fake 2G cell is what makes the IMSI catch and the
      cipher downgrade persistent rather than momentary.
references:
  - key: nohl2009
    title: 'GSM: SRSLY? (lack of network authentication; the fake-BTS and A5/1 context)'
    authors: 'K. Nohl, C. Paget'
    venue: 26th Chaos Communication Congress (26C3), Berlin
    year: 2009
    url: 'https://fahrplan.events.ccc.de/congress/2009/Fahrplan/attachments/1519_26C3.Karsten.Nohl.GSM.pdf'
    type: talk
  - key: dabrowski2014
    title: 'IMSI-Catch Me If You Can: IMSI-Catcher-Catchers'
    authors: 'A. Dabrowski, N. Pianta, T. Klepp, M. Mulazzani, E. Weippl'
    venue: ACSAC 2014
    year: 2014
    url: 'https://ics.uci.edu/~dabrowsa/dabrowski-acsac14-IMSICatcherCatcher.pdf'
    type: paper
  - key: vandenbroek2015
    title: Defeating IMSI Catchers
    authors: 'F. van den Broek, R. Verdult, J. de Ruiter'
    venue: 'ACM CCS 2015'
    year: 2015
    url: 'https://www.cs.ru.nl/~rverdult/Defeating_IMSI_Catchers-CCS_2015.pdf'
    type: paper
  - key: 3gpp24008
    title: 'ETSI TS 124 008 (3GPP TS 24.008): Mobile radio interface Layer 3 specification; Core network protocols; Stage 3 (Identification procedure, Identity Request/Response)'
    authors: 3GPP / ETSI
    venue: ETSI / 3GPP
    year: 2000
    url: 'https://archive.org/details/etsi_ts_124_008_v03.19.00'
    type: standard
  - key: osmobts
    title: 'OsmoBTS User Manual and the Osmocom Cellular Network Infrastructure project (osmo-trx + osmo-bts + osmo-bsc + osmo-msc + osmo-hlr)'
    authors: Osmocom
    venue: Osmocom
    url: 'https://downloads.osmocom.org/docs/osmo-bts/master/osmobts-usermanual.pdf'
    type: tool
  - key: osmobtsrepo
    title: 'osmo-bts, Osmocom GSM Base Transceiver Station'
    authors: Osmocom
    venue: GitHub
    url: 'https://github.com/osmocom/osmo-bts'
    type: tool
  - key: openbtsrepo
    title: 'OpenBTS, GSM+GPRS Radio Access Network Node (GSM-in-a-box over SIP/Asterisk)'
    authors: Range Networks
    venue: GitHub
    url: 'https://github.com/RangeNetworks/openbts'
    type: tool
  - key: grgsm
    title: 'gr-gsm, GNU Radio blocks and tools for receiving GSM transmissions (grgsm_livemon -> GSMTAP)'
    authors: P. Krysik (ptrkrysik)
    venue: GitHub
    url: 'https://github.com/ptrkrysik/gr-gsm'
    type: tool
tools:
  - osmo-bts
  - openbts
  - usrp-b210
  - bladerf-2-micro
  - gr-gsm
  - kalibrate-rtl
  - wireshark
  - rtl-sdr-v4
  - hackrf-one
bsam: []
resources:
  - RFSAM-RES-23
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

GSM's authentication is one-way. During attach or location update the network can challenge the handset (RAND / SRES), and the handset proves it holds the SIM's key, but there is no reciprocal step: the handset never verifies that the cell it is talking to is a genuine operator cell [nohl2009][3gpp24008]. A handset therefore selects and camps on whichever cell advertises the right identity (MCC/MNC/LAC) at the strongest received signal level, with no way to tell a real BTS from an impersonator. That asymmetry is the root weakness this control exercises: anything that can transmit a well-formed GSM cell at adequate power is, to every handset in range, a candidate serving cell.

A rogue BTS exploits it in three linked moves. First, impersonation: broadcast a BCCH carrying the target operator's MCC/MNC and a plausible LAC at higher received power than the surrounding real cells, and idle handsets reselect to it and attach [dabrowski2014][vandenbroek2015]. Second, identity capture: the Identification procedure of the L3 mobility-management protocol lets the network send an Identity Request for the IMSI or the IMEI, and because the handset cannot authenticate the cell, it answers with its permanent identity [3gpp24008][dabrowski2014]. This is the active counterpart to the passive IMSI exposure that /RFSAM/controls/rfsam-gsm-ll-01 and /RFSAM/controls/rfsam-gsm-cr-01 measure: where the passive controls wait for the real cell to leak an IMSI, the rogue cell compels it. Third, cipher downgrade: the network, not the handset, selects the A5 algorithm in the Cipher Mode Command, and the handset cannot authenticate that choice, so the rogue cell can set A5/0 (no ciphering) and read the handset's signalling and bearer traffic in the clear, or select a weak A5 variant [nohl2009][dabrowski2014]. Van den Broek, Verdult and de Ruiter describe this active catcher behaviour precisely while proposing SIM-side detection for it, which doubles as a catalogue of what the rogue cell does: forced reselection, Identity Request, and suppressed or absent ciphering [vandenbroek2015].

The rogue cell is stood up with an open GSM stack on a TX-capable SDR. The Osmocom Cellular Network Infrastructure project chains osmo-trx (driving the radio), osmo-bts (the base station), and osmo-bsc / osmo-msc / osmo-mgw / osmo-hlr (the core) into a complete 2G network you configure with the cloned identity [osmobts][osmobtsrepo]. OpenBTS is the older all-in-one alternative, presenting the GSM air interface as a single application that routes calls and SMS over SIP/Asterisk [openbtsrepo]. Either way the cell transmits real GSM in licensed cellular spectrum, which is why this control is written as a shielded-enclosure exercise only: the transmit side is for authorised, RF-contained testing on your own equipment with your own test SIMs, never radiated. Reconnaissance of the real cell to clone (its MCC/MNC/LAC/ARFCN) is the passive survey and decode of /RFSAM/controls/rfsam-gsm-sp-01 and /RFSAM/controls/rfsam-gsm-ll-01 (RFSAM-RES-23), and you can point the same gr-gsm receiver at your own rogue cell inside the enclosure to confirm its BCCH and watch the attach [grgsm].

## Procedure

> Authorised, RF-contained testing ONLY. Every transmit step below stands up a
> live GSM cell and MUST stay inside a shielded (Faraday) enclosure or a fully
> conducted, attenuated path, on your own equipment, with your own test SIMs in a
> caged test handset, and with explicit written authorisation. Transmitting a GSM
> cell in licensed cellular spectrum is illegal and will interfere with real
> subscribers. Steps 1 and 6 (receive/observe) are passive; steps 2 to 5
> transmit and are the sensitive ones. Keep TX power at the minimum the test
> handset needs and verify no energy escapes the enclosure.

1. **Recon the cell to impersonate (passive, outside the enclosure is receive-only).** Read the target operator's broadcast identity so the rogue cell is a faithful clone: run the carrier survey and control-channel decode (/RFSAM/controls/rfsam-gsm-sp-01, /RFSAM/controls/rfsam-gsm-ll-01, RFSAM-RES-23) and record the MCC, MNC, LAC, Cell-ID and a free ARFCN.
   ```bash
   kal -s GSM900 -g 40
   grgsm_livemon_headless -f <downlink> -g 40 --ppm <N>
   ```
   Expected: the System Information in Wireshark gives you the MCC/MNC/LAC to reproduce. These are read-only; transmit nothing here.

2. **Bring up the core and the base station inside the enclosure.** Start the Osmocom stack, each component reading its config from /etc/osmocom/. The reference order is the SCCP transport, HLR, MSC, media gateway, BSC, then the BTS:
   ```bash
   osmo-stp &
   osmo-hlr &
   osmo-mgw &
   osmo-msc &
   osmo-bsc &
   osmo-bts-trx &
   ```
   Expected: each daemon logs that it has connected to its peer (BSC to MSC over the A interface, BTS to BSC over Abis/IPA); osmo-bsc reports the BTS as connected. Configure the BTS's `cell_identity`, `location_area_code` and `network country code` / `mobile network code` in osmo-bsc.cfg to the values recorded in step 1, and the ARFCN to the free channel chosen for the enclosure [osmobts].

3. **Drive the radio with osmo-trx on the TX-capable SDR.** Start the transceiver against the USRP B210 (or bladeRF), which actually keys the GSM carrier:
   ```bash
   osmo-trx-uhd
   ```
   Expected: osmo-trx locks the SDR clock and reports the carrier up; osmo-bts-trx transitions the TRX to active and begins broadcasting the BCCH. Confirm the SDR output is terminated into the enclosure, not an antenna.

4. **Provision the test SIM and confirm the handset reselects and attaches.** Add the test SIM's IMSI and Ki to osmo-hlr, then power the caged test handset:
   ```bash
   osmo-hlr-db-tool create /var/lib/osmocom/hlr.db
   ```
   Expected: in the osmo-msc VTY (`telnet localhost 4254`) a `subscriber ... show` or the MSC log shows the test IMSI performing a Location Updating Request and the MSC accepting it, i.e. the handset has camped on your cell. Watching the same cell with gr-gsm inside the enclosure shows your BCCH and the attach signalling as GSMTAP [grgsm].

5. **Harvest the identity and downgrade the cipher.** With the handset attached, confirm the two findings:
   - **Identity capture:** when the handset attaches without a valid TMSI for this (fake) LAC, the MSC's Identification procedure requests the IMSI, and the handset returns it; request the IMEI the same way. Read the captured IMSI/IMEI in the osmo-msc VTY or log [3gpp24008][dabrowski2014].
   - **Cipher downgrade:** set the permitted A5 algorithms on the MSC so the Cipher Mode Command selects A5/0 (no ciphering), and confirm from the GSMTAP capture that the handset's subsequent signalling is unciphered [nohl2009][dabrowski2014].

   > [!FLAG] exact config directives and VTY commands: the daemon invocation order and tool names (osmo-trx-uhd, osmo-bts-trx, osmo-bsc, osmo-msc, osmo-mgw, osmo-hlr, osmo-stp, osmo-hlr-db-tool) are from the Osmocom project, but the precise config-file keys for cloning MCC/MNC/LAC and for restricting the A5 set to A5/0, and the exact VTY node paths, were not bench-verified in this environment. Confirm them against the current OsmoBTS/OsmoBSC/OsmoMSC manuals before relying on them [osmobts].

6. **Record the resilience finding.** For the test handset: did it reselect and attach to the cloned cell; was the IMSI (and IMEI) captured; was A5/0 (or a weak A5) accepted; and did the handset or its OS surface any 2G / rogue-cell / downgrade warning to the user. The finding is the chain (handset attached) -> (identity captured) -> (ciphering stripped), and whether anything on the device side resisted or alerted [vandenbroek2015][dabrowski2014].

## Field case

> Authorised, RF-contained testing only. The values below are placeholders for
> the operator's own shielded-enclosure run on their own equipment and test SIMs,
> and must not be presented as captured production data.

Setup: a USRP B210 driven by osmo-trx-uhd, running the Osmocom stack, inside [FILL: shielded enclosure / fully conducted path], with the SDR output terminated into the enclosure and no antenna radiating. A caged test handset holds the operator's own test SIM (IMSI [FILL: test IMSI]). Written authorisation on file; nothing radiated into licensed spectrum.

Recon (passive, step 1): the real target cell broadcasts MCC [FILL], MNC [FILL], LAC [FILL], Cell-ID [FILL] on ARFCN [FILL]; the rogue cell is configured with the same MCC/MNC/LAC on a free ARFCN [FILL] inside the enclosure.

Attach and capture: after `osmo-trx-uhd` brings the carrier up and the test handset is powered, the osmo-msc log shows [FILL: Location Updating Request from the test IMSI, accepted yes/no, and after how long]. The Identity Request returns IMSI [FILL] and IMEI [FILL]. The Cipher Mode Command selects [FILL: A5/0 observed / A5/1 / rejected], confirmed unciphered in the GSMTAP capture [FILL: yes/no].

Device-side resistance: [FILL: did the handset or OS show any 2G-only or rogue-cell / no-ciphering indicator; note the device and OS version]. Verdict: [FILL: e.g. "test handset attached to the cloned cell, disclosed its IMSI/IMEI on Identity Request, and accepted A5/0 with no user-visible warning" or "device refused to fall back to 2G / surfaced a downgrade warning"]. Every bracketed field is for the operator's real authorised run; the daemon names and invocation order are the reproducible part, the captured identities and cipher outcome are not fabricated here.

> [!FLAG] no live field data: this control is a draft with an illustrative field
> case only. The MCC/MNC/LAC, the captured IMSI/IMEI, the observed cipher mode and
> the device-side behaviour are placeholders to be replaced by real measurements
> from an authorised shielded-enclosure run before this control can move to
> reviewed or verified.

## Remediation

The rogue-BTS attack is a direct consequence of GSM's one-way authentication and network-chosen ciphering, which cannot be fixed within 2G itself, so remediation is about removing the 2G attack surface and detecting the fake cell rather than hardening the GSM air interface [nohl2009][vandenbroek2015].

- **Developer (handset / modem vendors).** Surface the serving cell's cipher state and 2G fallback to the user, and alert on a cell that demands the IMSI or runs A5/0, the behaviours van den Broek et al. use for SIM-side detection [vandenbroek2015]. Do not silently accept an Identity Request for the IMSI when a valid TMSI is held, and let the user disable 2G entirely. Prefer networks that offer mutual authentication (3G and later), and treat a forced downgrade to 2G as a security event, not a routine handover.

- **Integrator (device OEMs / IoT product owners).** For new designs, do not ship 2G-only radios for anything carrying sensitive data, and gate or disable 2G fallback where the device does not need it, a device that never camps on an unauthenticated GSM cell is immune to this capture. Where 2G is unavoidable, add end-to-end application-layer authentication and encryption above the link so a captured IMSI or a stripped cipher does not yield usable plaintext or let an attacker impersonate the device.

- **Operator / defender.** Minimise what a rogue cell can harvest by reallocating TMSIs promptly and avoiding IMSI paging, and monitor for anomalous cells, unexpected ARFCNs or BCCH broadcasts cloning your MCC/MNC/LAC, that advertise a fake base station mimicking your network [dabrowski2014][vandenbroek2015]. Where the regulatory and network situation allows, retire 2G or gate downgrade from 4G/5G, since the unauthenticated GSM layer is what makes the whole attack reachable [nohl2009].

- **Tester (this control).** Keep the entire transmit side RF-contained: a GSM cell is licensed spectrum, so stand it up only inside a shielded enclosure or a fully conducted, attenuated path, on your own equipment, with your own test SIMs in a caged handset, at the lowest TX power that works, under explicit written authorisation, and verify no energy escapes the enclosure. Never transmit toward an antenna or let a third party handset camp on the cell. The passive identity and cipher reads of /RFSAM/controls/rfsam-gsm-ll-01 and /RFSAM/controls/rfsam-gsm-cr-01 are the safe, non-transmitting way to assess the same weaknesses when a contained lab is not available.
