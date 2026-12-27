---
id: RFSAM-ADSB-IG-01
title: Inventory the ADS-B air picture and identity surface
protocol: ADSB
layer: IG
criticality: low
applicability:
  - ADS-B
  - 1090ES
  - 978 UAT
  - Mode S Extended Squitter
deferred: false
objective: >-
  Determine, before any capture, which ADS-B link(s) the target uses (1090ES
  worldwide, 978 MHz UAT for US general aviation), which identifiers each frame
  exposes in the clear (the 24-bit ICAO address, callsign, CPR-encoded position,
  velocity, and the DF17/DF18 and type-code mix), and how completely the air
  picture and each aircraft's identity can be inventoried from public sources
  (crowdsourced aggregators plus registry correlation) without transmitting, so
  the identity and tracking exposure is scoped receive-only and OSINT-only before
  the capture, authenticity and attack controls run.
intro: >-
  ADS-B is a one-way, unencrypted, unauthenticated broadcast, so the entire
  identity surface (ICAO address, callsign, position, velocity) is readable by any
  receiver and, increasingly, from public aggregators without a receiver at all.
  This Information-Gathering control works out what you are listening for before
  touching the air: which link and identifiers the target exposes, and how fully
  the air picture and aircraft ownership can be inventoried and correlated from
  open sources. It is receive-only and OSINT-only; no transmission occurs here.
prerequisites:
  hardware:
    - 'None required for the OSINT inventory. For the on-air identifier check you choose the receiver you will later capture with: a receive-only SDR that reaches 1090 MHz (and 978 MHz for UAT), RTL-SDR Blog V4 is the canonical cheap choice, with a quarter-wave (~6.9 cm) 1090 MHz antenna.'
  software:
    - 'An HTTP client (curl) to query a public ADS-B aggregator API, and pyModeS to decode an example frame offline and read out the exposed identifier fields (ICAO 24-bit address, callsign, type code). The decoders you scope for later capture (dump1090 / readsb for 1090ES, dump978 for UAT) are named here but not run.'
  signal:
    freq: '1090 MHz (Mode S Extended Squitter / 1090ES, worldwide); 978 MHz UAT additionally in the US for lower-altitude general aviation. Identifying which link the target uses is itself an output of this control.'
    bandwidth: '~2 MHz around the carrier (a single bursty channel; no hopping and no channelisation)'
    modulation: 'Pulse-Position Modulation (PPM) at 1 Mbps; a 112-bit Extended Squitter (8 us preamble + 112 us data). 978 UAT uses a different ~1.04 Mbps waveform with a 272-bit long message.'
  skill: beginner
attacks:
  - name: Passive air-picture reconnaissance and aircraft tracking (OSINT)
    refs:
      - strohmeier2018firstclass
      - schaefer2014opensky
      - costin2012ghost
    impact: >-
      An analyst inventories every transmitting aircraft's identity (ICAO address,
      callsign), position and track in a region, correlates the 24-bit ICAO
      address to a registration and operator through public registries, and (as
      demonstrated on real data) infers sensitive activity such as corporate
      mergers or government relationships from the movements of specific aircraft,
      all from public broadcasts and public databases with no transmission.
    preconditions: >-
      Either a receive-capable SDR in radio range, or merely access to a public
      ADS-B aggregator; plus public registry data to resolve ICAO addresses to
      registrations. No keys, no association, no equipment on the aircraft side.
    summary: >-
      Because the link is an unencrypted broadcast of unauthenticated identity and
      position, the whole air picture and the identity behind each ICAO address are
      inventoriable from open sources, the reconnaissance baseline this control
      scopes.
  - name: Target selection for spoofing / injection (reconnaissance for the Attack layer)
    refs:
      - costin2012ghost
      - strohmeier2014security
    impact: >-
      Reading a genuine ICAO address, callsign and position passively gives an
      attacker the exact identity to later forge, move or delete at the Attack
      layer; the inventory step is the precondition for a convincing track
      manipulation rather than a bare ghost.
    preconditions: >-
      Passive reception or an aggregator query to learn a real aircraft's current
      identifiers. The active transmit side is out of scope here and is the
      legally sensitive, RF-contained Attack-layer control.
    summary: >-
      The identity surface mapped here is what an injection attack imitates, so
      scoping it is both the defender's inventory and the attacker's homework.
references:
  - key: strohmeier2018firstclass
    title: 'The Real First Class? Inferring Confidential Corporate Mergers and Government Relations from Air Traffic Communication'
    authors: 'M. Strohmeier, M. Smith, V. Lenders, I. Martinovic'
    venue: 'IEEE European Symposium on Security and Privacy (EuroS&P) 2018'
    year: 2018
    url: 'https://ora.ox.ac.uk/objects/uuid:3df6e2a7-f82a-4119-9326-6c658c559b8e'
    type: paper
  - key: schaefer2014opensky
    title: 'Bringing up OpenSky: A Large-scale ADS-B Sensor Network for Research'
    authors: 'M. Schäfer, M. Strohmeier, V. Lenders, I. Martinovic, M. Wilhelm'
    venue: ACM/IEEE IPSN 2014
    year: 2014
    url: 'https://www.cs.ox.ac.uk/files/7238/ipsn2014.pdf'
    type: paper
  - key: costin2012ghost
    title: 'Ghost in the Air(Traffic): On insecurity of ADS-B protocol and practical attacks on ADS-B devices'
    authors: 'A. Costin, A. Francillon'
    venue: Black Hat USA 2012
    year: 2012
    url: 'https://www.eurecom.fr/publication/3788'
    type: talk
  - key: strohmeier2014security
    title: On the Security of the Automatic Dependent Surveillance-Broadcast Protocol
    authors: 'M. Strohmeier, V. Lenders, I. Martinovic'
    venue: IEEE Communications Surveys & Tutorials
    year: 2014
    url: 'https://arxiv.org/abs/1307.3664'
    type: paper
  - key: icao9871
    title: 'Technical Provisions for Mode S Services and Extended Squitter (Doc 9871), 2nd ed.'
    authors: ICAO
    venue: International Civil Aviation Organization
    year: 2012
    url: 'https://store.icao.int/en/technical-provisions-for-mode-s-services-and-extended-squitter-doc-9871'
    type: standard
  - key: sun2021riddle
    title: 'The 1090 Megahertz Riddle: A Guide to Decoding Mode S and ADS-B Signals (2nd edition)'
    authors: J. Sun
    venue: TU Delft OPEN Publishing
    year: 2021
    url: 'https://mode-s.org/1090mhz/'
    type: standard
  - key: faaadsbprivacy
    title: 'ADS-B Privacy (Privacy ICAO Address, PIA, and Limiting Aircraft Data Displayed, LADD)'
    authors: Federal Aviation Administration
    venue: FAA Equip ADS-B
    year: 2024
    url: 'https://www.faa.gov/air_traffic/technology/equipadsb/privacy'
    type: standard
tools:
  - rtl-sdr-v4
  - pymodes
bsam: []
resources: []
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

ADS-B "out" is a periodic, one-way broadcast in which an aircraft reports its own identity, position and velocity with no interrogation, no association, no encryption and no authentication [costin2012ghost][strohmeier2014security]. Worldwide it rides the 1090 MHz Mode S Extended Squitter (1090ES), a 112-bit frame sent as 1 Mbps pulse-position modulation; in the US, lower-altitude general aviation additionally uses a separate 978 MHz UAT link [sun2021riddle]. The 5-bit downlink format selects DF17 (transponder-equipped aircraft) or DF18 (TIS-B / non-transponder sources), and a 5-bit type code selects the payload: aircraft identification (the 8-character callsign), airborne or surface position (latitude and longitude in Compact Position Reporting, CPR), or velocity [sun2021riddle]. Every frame carries the 24-bit ICAO aircraft address, the aircraft's unique radio identity; because none of these fields is authenticated or encrypted, they are readable by any receiver in range [icao9871][strohmeier2014security].

For an Information-Gathering pass the point is to scope that exposure before touching the air. Three facts set the scope. First, which link the target uses (1090ES everywhere, 978 UAT for US general aviation) decides the frequency you would tune and the decoder you would run; identifying it is an output of this control, not an assumption [sun2021riddle]. Second, which identifiers the target exposes: the ICAO address keys all tracking and plausibility work, and the callsign, position and velocity are the payload an auditor (or an attacker) inventories [icao9871]. Third, and distinctively for this layer, the inventory does not require a receiver at all: the broadcast is the same everywhere, so crowdsourced sensor networks aggregate it into public databases and APIs that let anyone query the live and historical air picture for a region [schaefer2014opensky]. The OpenSky Network was built explicitly as a large-scale, crowdsourced ADS-B sensor network serving unfiltered air traffic data for research [schaefer2014opensky].

The security consequence of this openness is the identity correlation it enables. The 24-bit ICAO address is allocated to states in country blocks and is, for most civil aircraft, bound to a registration (tail number) that public registries and third-party databases expose, so an ICAO address resolves to a registration, type and operator [icao9871]. Combining public aircraft metadata with aggregated air traffic communication is not hypothetical: Strohmeier, Smith, Lenders and Martinovic used exactly this (public metadata plus an unfiltered crowdsourced feed) to study merger and acquisition activity for 36 listed corporations and to track 542 verified government aircraft from 113 governments, inferring confidential corporate and government relationships purely from the movements of identifiable aircraft [strohmeier2018firstclass]. That result is the clearest statement of the Information-Gathering risk: the exposure is not a single intercepted frame but the whole correlatable picture.

The same inventory is the reconnaissance step for the active attacks. Reading a genuine ICAO address, callsign and position passively is what lets an injection at the Attack layer move or delete a real track rather than add a bare ghost [costin2012ghost][strohmeier2014security]. This control stays entirely receive-only and OSINT-only; the transmit side is the legally sensitive, RF-contained Attack-layer control (/RFSAM/controls/rfsam-adsb-at-01), and the on-air capture baseline is the PHY control (/RFSAM/controls/rfsam-adsb-phy-01).

> [!FLAG] the ICAO 24-bit address to registration binding: the country-block allocation is specified by ICAO [icao9871], but the specific public registries and third-party databases that resolve an address to an owner (and their coverage and licensing) were not each individually opened here; the demonstrated end-to-end correlation is cited via [strohmeier2018firstclass]. Confirm the specific registry you rely on before asserting an owner.

## Procedure

> Receive-only and OSINT-only throughout. Querying a public aggregator and decoding an example frame offline are passive; respect each aggregator's terms of service and local privacy law. Do NOT transmit on 1090/978 MHz at any step here (that is the Attack-layer control, done only over a conducted or shielded path on authorised equipment).

1. Fix which link(s) are in scope. Worldwide traffic and most commercial aircraft use 1090ES; include 978 MHz UAT only if US lower-altitude general aviation is in scope. This decides the carrier you would tune and the decoder you would run later (dump1090 / readsb for 1090ES, dump978 for UAT) [sun2021riddle]. Record the decision; it is the first output.

2. Inventory the air picture from a public aggregator, no receiver needed. Query a crowdsourced ADS-B network's public API for all aircraft in a bounding box and read out the identity surface it already exposes:
   ```bash
   curl -s 'https://opensky-network.org/api/states/all?lamin=49.0&lomin=6.0&lamax=51.0&lomax=8.0' | \
     python3 -c "import sys,json; d=json.load(sys.stdin); \
     [print(s[0], (s[1] or '').strip(), s[2], s[5], s[6]) for s in (d.get('states') or [])]"
   ```
   Expected: one line per aircraft of `icao24 callsign origin_country longitude latitude`, i.e. the full inventory of who is in the sky in that box, drawn entirely from public broadcasts aggregated by the network [schaefer2014opensky]. The count and completeness of this list is the OSINT exposure finding.
   > [!FLAG] OpenSky access terms: the public REST interface historically served anonymous, rate-limited queries, but access now generally requires a free account and OAuth token and is rate-limited; confirm the current terms and authenticate as required before relying on this endpoint. FlightAware and ADS-B Exchange are comparable public sources with their own APIs and terms, not individually verified here.

3. Enumerate the exposed identifier fields on a single frame, offline. You do not need to capture to confirm what a frame reveals; decode a known Extended Squitter with pyModeS to read the clear-text identity fields:
   ```bash
   python3 -c "import pyModeS as pms; m='8D406B902015A678D4D220AA4BDA'; print('DF', pms.df(m)); print('ICAO', pms.adsb.icao(m)); print('typecode', pms.adsb.typecode(m)); print('callsign', pms.adsb.callsign(m))"
   ```
   Expected: `DF 17`, `ICAO 406b90`, a type code of 4 (identification), and callsign `EZY85MH`. The point is the inventory: the 24-bit ICAO address and the callsign are present in the clear with no key and no signature, exactly the fields the aggregator in step 2 is reporting at scale [icao9871][sun2021riddle].

4. Correlate ICAO addresses to identity. The leading bits of the 24-bit address place the aircraft in a national allocation block, and for most civil aircraft the address binds to a registration (tail number), type and operator via public registries and third-party databases [icao9871]. Resolve a sample of the addresses from step 2 to registrations/operators using the registry appropriate to each allocation block, and note how much of the fleet or the specific aircraft of interest can be named. This correlation (public metadata joined to the aggregated feed) is the method the privacy literature used to infer sensitive corporate and government activity from aircraft movements [strohmeier2018firstclass].

5. (On-air cross-check, optional and receive-only) If you hold a receiver, confirm the aggregator's picture against your own site by scoping, not capturing here: note the receiver you would use (an RTL-SDR V4 on a quarter-wave 1090 MHz antenna) and defer the actual decode to the PHY control (/RFSAM/controls/rfsam-adsb-phy-01). The IG deliverable is the inventory and the scope, not a live capture.

6. Record the information-gathering baseline: which link(s) are in scope; the exposed identifier surface (ICAO address, callsign, CPR position, velocity, and the DF17/DF18 and type-code mix present); the size and completeness of the OSINT air picture from the aggregator; how far ICAO addresses could be correlated to named operators; and which downstream system trusts the feed (a tracking display, collision logic, or an aggregator), since that is what a later spoof or flood actually disrupts. This baseline is inherited by the SP, PHY, LL and AT controls.

## Field case

An illustrative, receive-only / OSINT-only walkthrough; the bracketed `[FILL: ...]` values are placeholders for the operator's own authorised run and must not be presented as measured results.

Scope: 1090ES only (no US general aviation in scope, so 978 UAT excluded). Region of interest: `[FILL: bounding box, e.g. lamin/lomin/lamax/lomax]`.

- Public inventory. The step-2 OpenSky query over the bounding box returned `[FILL: number]` aircraft, each with an ICAO address, a trimmed callsign, an origin country and a live longitude/latitude, the whole regional air picture assembled from public broadcasts with no receiver of our own [schaefer2014opensky].
- Identifier surface. Decoding the canonical frame `8D406B902015A678D4D220AA4BDA` with pyModeS returned `DF 17`, ICAO `406b90`, type code 4, callsign `EZY85MH`, confirming the ICAO address and callsign are broadcast in the clear. This is the standard pyModeS / ADS-B documentation example (DF17 identification), used here as a reproducible decode, not as captured local traffic [sun2021riddle].
- Correlation. Of the `[FILL: number]` addresses inventoried, `[FILL: number]` resolved to a registration and operator through `[FILL: which public registry / database]`; `[FILL: note any aircraft of specific interest and whether it could be named]`. The documented upper bound of this technique is the inference of confidential corporate mergers and government relationships from the movements of identifiable aircraft [strohmeier2018firstclass].
- Downstream trust. The feed observed is consumed by `[FILL: which tracking display / aggregator / logic]`, which scopes what a later spoof or flood would disrupt.

Nothing was transmitted; every value above is read from a public broadcast, a public API, or a public registry, or is a documentation example.

## Remediation

The ADS-B identity exposure is architectural: the link broadcasts unauthenticated identity and position in the clear by design [strohmeier2014security], so remediation is about limiting what is published and republished and understanding the residual exposure, not about securing the radio.

- **Developer (receiver / feeder / aggregator software):** make the identity exposure explicit and support the published privacy programs. Where policy requires, honour suppression lists before republishing a feed, and expose the ICAO-to-registration correlation as a deliberate, logged step rather than an invisible join, so an operator can see how much identity a feed reveals [faaadsbprivacy].

- **Integrator (aggregator / display operators):** honour the data-sharing agreements that govern republication. Under the FAA's Limiting Aircraft Data Displayed (LADD) program, vendors bound by agreements must not publicly display data for listed aircraft, though LADD limits only FAA-sourced data and does not change the broadcast itself [faaadsbprivacy]. Do not present an OSINT-correlated identity as authoritative; the broadcast is unauthenticated (see /RFSAM/controls/rfsam-adsb-ll-01).

- **Operator / asset owner (aircraft or sensitive fleet):** understand that ADS-B Out broadcasts your identity and position in the clear to any receiver. Where eligible, the FAA Privacy ICAO Address (PIA) program issues a temporary ICAO address decoupled from the registry and paired with a third-party call sign, which prevents non-FAA third parties from tying the broadcast address to the owner; LADD limits FAA-sourced data [faaadsbprivacy]. Neither makes an aircraft invisible: off-the-shelf receivers still decode the live broadcast, and the privacy literature has shown even rotating addresses can be re-linked by behaviour, so treat these as risk reduction, not concealment [strohmeier2018firstclass][faaadsbprivacy].

- **Tester (this control):** keep it receive-only and OSINT-only. Querying public aggregators and decoding example frames is passive, but respect each aggregator's terms of service and applicable privacy law, and do not transmit on 1090/978 MHz (aviation safety spectrum); the transmit side is the authorised, RF-contained Attack-layer control (/RFSAM/controls/rfsam-adsb-at-01) [costin2012ghost].
