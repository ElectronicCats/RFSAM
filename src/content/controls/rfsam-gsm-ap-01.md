---
id: RFSAM-GSM-AP-01
title: Inspect decoded L3, SMS and USSD content for cleartext exposure
protocol: GSM
layer: AP
criticality: medium
applicability:
  - GSM
  - 2G
deferred: false
objective: >-
  Determine, from an authorised GSM capture whose radio link is unciphered (A5/0)
  or has been decrypted (A5/1 key recovered), what application-layer content the
  cell carries in the clear above the link: the Layer 3 call-control signalling
  (called/calling numbers, call setup), the point-to-point SMS payloads (sender,
  recipient and message text), any USSD transaction, and whether a silent (Type 0)
  SMS can be used to generate locating signalling without alerting the subscriber,
  establishing whether subscriber content is confidentiality-protected end to end
  or only by the (defeatable) radio cipher.
intro: >-
  GSM protects the air interface with the A5 ciphers (/RFSAM/controls/rfsam-gsm-cr-01)
  and nothing above them: SMS, USSD and call-control are plain Layer 3 payloads
  carried on the SDCCH and TCH, with no end-to-end encryption. So the moment the
  radio cipher is absent (A5/0) or recovered (A5/1), the message text, the dialled
  numbers and any supplementary-service transaction are readable in the same
  GSMTAP capture the link controls already produce. This control reads that
  application-layer exposure in Wireshark. It is the content half of the GSM
  capture chain: the carrier survey (/RFSAM/controls/rfsam-gsm-sp-01) finds the
  ARFCN, the link control (/RFSAM/controls/rfsam-gsm-ll-01) enumerates the
  signalling and identity exposure, the cipher control
  (/RFSAM/controls/rfsam-gsm-cr-01) establishes and where needed defeats the A5
  cipher, and this control inspects the content those steps unlock. The BSAM
  registry is Bluetooth-only, so RFSAM owns this control end to end.
prerequisites:
  hardware:
    - 'A receive SDR covering the target band: RTL-SDR Blog V4 reaches GSM-850/900 and DCS-1800; PCS-1900 is at the top of its tuning range, so prefer HackRF One, bladeRF 2.0 micro, or USRP B210 there'
    - 'Reception only, this control transmits nothing on the air; the optional silent-SMS step sends a message to your own test handset through the test network, it does not transmit RF'
  software:
    - 'kalibrate-rtl (kal) to find a live ARFCN and the clock offset (use the matching HackRF/UHD kalibrate fork for those radios)'
    - 'gr-gsm (grgsm_livemon_headless, grgsm_decode) to demodulate and decode the downlink and stream GSMTAP'
    - 'Wireshark to dissect the decoded GSM Layer 3 stack (Mobility Management, Call Control, SMS CP/RP, USSD/Supplementary Services) from the GSMTAP capture'
    - 'Kraken + the A5/1 rainbow tables only for the authorised-lab step that decrypts an A5/1 SDCCH/TCH so its content becomes readable'
  signal:
    freq: 'GSM-850 / E-GSM-900 / DCS-1800 / PCS-1900 MHz (band depends on region); downlink/uplink paired FDD, 45 MHz (900) / 95 MHz (1800) apart'
    bandwidth: '200 kHz per ARFCN carrier; each carrier TDMA-divided into 8 timeslots'
    modulation: 'GMSK (0.3 BT Gaussian-filtered MSK) at 270.833 kbit/s'
  skill: advanced
attacks:
  - name: Cleartext SMS and call-control content exposure (no end-to-end protection)
    refs:
      - ts24011
      - ts23040
      - nohl2009
    impact: >-
      Once the radio link is unciphered or decrypted, the SMS payload (originating
      and destination addresses and the message text, including one-time passcodes
      and other sensitive text) and the call-control signalling (the dialled and
      calling numbers, call setup and progress) are readable off the air, because
      GSM applies only hop-by-hop radio ciphering and no end-to-end confidentiality
      above the link.
    preconditions: >-
      An authorised capture of a cell running A5/0 (no ciphering) or an A5/1 session
      whose key has been recovered (see /RFSAM/controls/rfsam-gsm-cr-01), so the
      SDCCH/TCH frames carrying the SMS CP/RP transport and the call-control
      messages decode to plaintext.
    summary: >-
      SMS and call-control ride the GSM radio link as cleartext Layer 3 payloads
      with no protection of their own, so defeating the A5 cipher once exposes the
      message content and the dialled numbers; this control measures that exposure.
  - name: Silent (Type 0) SMS covert locating ping
    refs:
      - ts23040
      - kune2012
    impact: >-
      A Type 0 ("silent") short message is delivered to and acknowledged by the
      handset without any indication to the user, so it can be used to generate
      on-air paging and response toward a target without the subscriber noticing;
      combined with paging-channel and TMSI correlation this confirms presence and
      narrows location, a covert tracking primitive rather than a content read.
    preconditions: >-
      The ability to send a Type 0 SMS toward the target (an operator or test SMS
      gateway able to set the message as Type 0, or your own test handset on an
      authorised test network), plus a capture able to observe the resulting paging
      and signalling.
    summary: >-
      The Type 0 silent SMS defined in the SMS realisation standard pings a handset
      invisibly; paired with the passive paging/location technique it becomes a
      covert presence and location probe, which this control exercises only against
      the operator's own authorised test handset.
  - name: USSD / supplementary-service transaction exposure
    refs:
      - ts24090
      - nohl2009
    impact: >-
      USSD transactions (balance queries, operator menus, some account and
      provisioning dialogues) are carried as cleartext Layer 3 Facility messages
      with no end-to-end protection, so on an unciphered or decrypted link their
      request and response strings, which can carry account and subscriber data,
      are readable off the air.
    preconditions: >-
      An unciphered or decrypted SDCCH carrying a USSD transaction during the
      capture window.
    summary: >-
      USSD rides the same unprotected Layer 3 path as SMS, so the same decrypt that
      exposes a message also exposes a USSD dialogue; this control reads it from the
      decoded capture.
references:
  - key: ts24011
    title: '3GPP TS 24.011, Point-to-point (PP) Short Message Service (SMS) support on mobile radio interface (SMS CP/RP transport over the SDCCH)'
    authors: 3GPP / ETSI
    venue: 3GPP
    url: 'https://portal.3gpp.org/desktopmodules/Specifications/SpecificationDetails.aspx?specificationId=1017'
    type: standard
  - key: ts23040
    title: '3GPP TS 23.040, Technical realization of the Short Message Service (SMS) (TPDU formats, TP-PID/TP-DCS, Type 0 "silent" short message)'
    authors: 3GPP / ETSI
    venue: 3GPP
    url: 'https://portal.3gpp.org/desktopmodules/Specifications/SpecificationDetails.aspx?specificationId=747'
    type: standard
  - key: ts24090
    title: '3GPP TS 24.090, Unstructured Supplementary Service Data (USSD); Stage 3'
    authors: 3GPP / ETSI
    venue: 3GPP
    url: 'https://portal.3gpp.org/desktopmodules/Specifications/SpecificationDetails.aspx?specificationId=1035'
    type: standard
  - key: kune2012
    title: Location Leaks on the GSM Air Interface
    authors: 'D. Foo Kune, J. Koelndorfer, N. Hopper, Y. Kim'
    venue: NDSS 2012
    year: 2012
    url: 'https://www.ndss-symposium.org/wp-content/uploads/2017/09/03_1.pdf'
    type: paper
  - key: nohl2009
    title: 'GSM: SRSLY? (A5/1 rainbow tables / Berlin A5/1 Security Project; establishes that a captured A5/1 session can be decrypted)'
    authors: 'K. Nohl, C. Paget'
    venue: 26th Chaos Communication Congress (26C3), Berlin
    year: 2009
    url: 'https://fahrplan.events.ccc.de/congress/2009/Fahrplan/attachments/1519_26C3.Karsten.Nohl.GSM.pdf'
    type: talk
  - key: grgsm
    title: 'gr-gsm, GNU Radio blocks and tools for receiving GSM transmissions (grgsm_livemon / grgsm_decode, GSMTAP to Wireshark)'
    authors: P. Krysik (ptrkrysik)
    venue: GitHub
    url: 'https://github.com/ptrkrysik/gr-gsm'
    type: tool
  - key: grgsmtestdata
    title: 'gr-gsm sample capture vf_call6_a725_d174_g5_Kc1EF00BAB3BAC7002.cfile (SRLabs Airprobe How-To origin) and the gr-gsm "Usage: Decoding How-To" wiki'
    authors: 'P. Krysik et al. (gr-gsm); SRLabs'
    venue: 'GitHub: ptrkrysik/test_data and ptrkrysik/gr-gsm'
    year: 2017
    url: 'https://github.com/ptrkrysik/test_data'
    type: tool
tools:
  - kalibrate-rtl
  - gr-gsm
  - kraken-a51
  - wireshark
  - rtl-sdr-v4
  - hackrf-one
  - bladerf-2-micro
  - usrp-b210
bsam: []
resources:
  - RFSAM-RES-01
  - RFSAM-RES-23
reviewStatus: draft
confidence: medium
lastResearched: 2026-12-25
---

## Mechanism

GSM confidentiality is supplied entirely at the radio link, by the A5 ciphers applied after the Cipher Mode Command (/RFSAM/controls/rfsam-gsm-cr-01). Nothing above that link adds protection of its own: the Layer 3 call-control messages, the point-to-point SMS and the USSD supplementary-service transactions are plain signalling payloads carried on the Standalone Dedicated Control Channel (SDCCH) and, for the voice bearer, the Traffic Channel (TCH). So the single fact that decides application-layer exposure is the one established by the cipher control: if the cell runs A5/0 (no ciphering) or the captured A5/1 session key has been recovered [nohl2009], then every payload above the link decodes to plaintext in the same GSMTAP capture the link controls already produce [grgsm].

Point-to-point SMS is transported on the radio interface by the Short Message Control and Relay protocols (CP/RP) specified in 3GPP TS 24.011, which wrap the message and carry it over the SDCCH [ts24011]; the message itself (the originating and destination addresses, the protocol identifier TP-PID, the data-coding scheme TP-DCS, and the user data, i.e. the text) is the Transfer-Protocol Data Unit of TS 23.040 [ts23040]. Because there is no end-to-end encryption, an SMS carrying a one-time passcode, a password reset, or any other sensitive text is readable off the air once the link cipher is defeated. The same is true of call-control: the Setup and related messages name the called and calling numbers, so an unciphered or decrypted SDCCH exposes who is calling whom [ts24011][ts23040].

TS 23.040 also defines the Type 0 short message, the "silent" SMS: a message whose protocol identifier marks it as a short message type 0, which the handset must acknowledge but must not store or indicate to the user [ts23040]. That makes it a covert probe rather than a content read. An observer who can send a Type 0 message toward a target generates paging and a signalling response without the subscriber noticing, and when combined with the passive paging-channel and TMSI-correlation technique (which Foo Kune et al. show can map a phone number to its current TMSI by repeatedly triggering pages and can then locate the handset to roughly 1 km around a single tower), the silent SMS becomes a presence and location primitive [kune2012][ts23040]. This control exercises the silent-SMS step only against the operator's own authorised test handset.

USSD completes the picture. Unstructured Supplementary Service Data (balance checks, operator menus and some account and provisioning dialogues) is carried as cleartext Layer 3 Facility messages per 3GPP TS 24.090 [ts24090], with no protection above the radio link, so a USSD transaction captured during an unciphered or decrypted window is as readable as an SMS. In all three cases the finding is the same: GSM's only confidentiality is the (defeatable) radio cipher, and defeating it once exposes the content layer. Reading that content is the work of the Wireshark GSM dissectors on the GSMTAP capture; no additional tooling is required beyond the capture and decrypt chain [grgsm][nohl2009].

## Procedure

> Authorised testing only. Steps 1 to 3 are receive-only: you decode what the
> network already broadcasts and transmit nothing. Step 4 (decrypt) and step 6
> (silent SMS) are authorised-testing-only and must use your own equipment, your
> own test SIMs and test handsets, RF shielding or a conducted path where
> relevant, and explicit written permission: recovering keys from, or reading the
> content of, traffic you are not authorised to intercept is illegal in most
> jurisdictions. Do not send a silent SMS toward any handset that is not your own
> test device.

1. **Reach a decoded GSM downlink.** Carry forward the ARFCN, downlink frequency and ppm from the carrier survey (RFSAM-RES-23 and /RFSAM/controls/rfsam-gsm-sp-01), then demodulate and decode with gr-gsm so each frame is forwarded as GSMTAP over UDP to localhost port 4729:
   ```bash
   kal -c 12 -g 40
   grgsm_livemon_headless -f 937.4M -g 40 --ppm <N>
   ```
   Expected: an `average absolute error: <N> ppm` line from kalibrate, then a running count of decoded frames from gr-gsm [grgsm].

2. **Open the GSMTAP stream in Wireshark with the Layer 3 dissectors.** Capture on loopback and let Wireshark dissect the GSM signalling stack:
   ```bash
   sudo wireshark -k -i lo -f 'udp port 4729' -Y 'gsm_a or gsm_sms'
   ```
   Expected: Mobility Management, Radio Resource and, once a dedicated channel is active, Call Control and SMS frames in the Info column. This proves the content dissectors are working before you assess exposure [grgsm].

3. **Determine the cipher state first.** This control only yields content when the link is readable. Confirm from the Cipher Mode Command whether the cell runs A5/0 (content is already plaintext) or A5/1/A5/2 (content is ciphered until decrypted), exactly as the cipher control does (/RFSAM/controls/rfsam-gsm-cr-01):
   ```text
   gsm_a.dtap.msg_rr_type == 0x35
   ```
   If the cell runs A5/0, skip to step 5. If it runs A5/1 and you are authorised to decrypt, continue to step 4. If it runs A5/3 (KASUMI), the content is not recoverable by this chain and the control's verdict is "content confidentiality holds at the link layer for this session".

4. **(Authorised lab only) Decrypt the A5/1 SDCCH/TCH so its content becomes readable.** Recover the session key Kc with Kraken against the A5/1 rainbow tables (the key-recovery procedure is step 6 of /RFSAM/controls/rfsam-gsm-cr-01), then decode the dedicated channel with the recovered key so the Layer 3 payloads decrypt:
   ```bash
   grgsm_decode -c capture.cfile -s <samp_rate> -a <ARFCN> -m SDCCH8 -t <ts> -e 1 -k 0xNN,0xNN,0xNN,0xNN,0xNN,0xNN,0xNN,0xNN
   ```
   Expected: the decrypted SDCCH8 frames forwarded as GSMTAP, now carrying readable Call Control and SMS CP/RP messages [grgsm][nohl2009].

5. **Read the SMS and call-control content.** In Wireshark, isolate the SMS transport and the call-control signalling:
   ```text
   gsm_sms or gsm_a.dtap.msg_cc_type
   ```
   For each SMS, read the GSM SMS layer: the originating/destination address (TP-OA/TP-DA), the TP-PID and TP-DCS, and the decoded TP-User-Data (the message text) [ts24011][ts23040]. For each call, open the Setup message and read the called and calling party numbers. Record what identities and content are exposed; a readable message text or a dialled number on an unciphered or decrypted link is the finding.

6. **(Authorised test network only) Exercise the silent (Type 0) SMS probe against your own test handset.** Send a Type 0 short message (TP-PID set to the short-message-type-0 value per TS 23.040) to your own authorised test handset, using a test SMS gateway or operator test facility, and watch the capture: the handset is paged and acknowledges with no user-visible indication, demonstrating the covert locating ping [ts23040][kune2012]. Do not direct this at any device that is not your own test handset.
   > [!FLAG] exact TP-PID value and gateway invocation: this step asserts that a Type 0 SMS is acknowledged silently per TS 23.040, which is specified, but the concrete TP-PID byte and the specific gateway command used to originate a Type 0 message were not bench-verified here. Confirm the TP-PID encoding against TS 23.040 and your gateway's documentation before relying on the exact value.

7. **Record the content-exposure inventory.** For the captured session: the cipher state (A5/0 / decrypted A5/1 / A5/3 and thus not readable); whether any SMS text, SMS addresses, or call-control numbers were readable, and a redacted summary of what class of content was exposed; whether a USSD transaction was observed and readable (filter `gsm_ss` / Facility messages per TS 24.090 [ts24090]); and whether the silent-SMS probe against the test handset produced observable signalling. The verdict is whether subscriber content is protected end to end (it is not in GSM) and whether the link cipher that is its only protection held for this session.

## Field case

> Authorised testing only. The content read below the public-sample dry run uses
> [FILL: ...] placeholders for the operator's own authorised capture; do not treat
> any bracketed value as captured data, and never present test data as a real
> interception.

Reproducible dry run from a public sample, not a live interception: gr-gsm's SRLabs "Airprobe How-To" sample capture `vf_call6_a725_d174_g5_Kc1EF00BAB3BAC7002.cfile` (ptrkrysik/test_data) decodes on ARFCN 725 (E-GSM-900 downlink) at sample rate 100e6/174, and re-decoding its SDCCH8 with the capture's known key (`grgsm_decode ... -m SDCCH8 -t 1 -e 1 -k 0x1E,0xF0,0x0B,0xAB,0x3B,0xAC,0x70,0x02`) yields the decrypted Layer 3 stream, where Wireshark dissects the call-control signalling of the sample voice call end to end [grgsmtestdata][grgsm]. This public capture is a voice call, so it exercises the call-control read of step 5; use it to confirm the decrypt-and-dissect chain before a live authorised capture.

Against an authorised target, substitute your own measured content inventory:

- Band / ARFCN / downlink / cipher state: [FILL: band, ARFCN, downlink centre frequency, measured ppm, and A5/0 or decrypted A5/1 or A5/3]
- Call-control exposure: [FILL: were called/calling numbers readable in Setup messages, yes/no; redacted example]
- SMS exposure: [FILL: number of SMS observed; whether TP-OA/TP-DA addresses and TP-User-Data text were readable; class of content, e.g. one-time passcode, redacted]
- USSD exposure: [FILL: was any USSD transaction observed and readable, yes/no; service type, redacted]
- Silent (Type 0) SMS probe against own test handset: [FILL: did the test handset page and acknowledge with no user indication, yes/no; observed signalling]
- Verdict: [FILL: e.g. "cell ran A5/0, SMS text and dialled numbers readable in the clear" or "A5/3 in force, content not recoverable by this chain"]

> [!FLAG] no live field data: this control is a draft with an illustrative field
> case only. The call-control, SMS, USSD and silent-SMS results are placeholders
> to be replaced by real measurements from an authorised capture on your own test
> network before this control can move to reviewed or verified.

## Remediation

GSM provides no end-to-end confidentiality above the radio link, so the exposure this control measures is inherent once the A5 cipher is weak, absent or broken; remediation is layered and mostly architectural [nohl2009][ts24011].

- **Developer (application and service designers).** Do not treat an SMS or a USSD channel as confidential. Anything sensitive sent over SMS (one-time passcodes, password resets, account data) can be read off the air on a 2G link whose cipher is A5/0 or recovered A5/1, so move second-factor and account flows to an authenticated, end-to-end-encrypted transport and treat SMS as an unprotected bearer [ts23040][nohl2009]. Where SMS must be used, minimise the sensitive content it carries.

- **Integrator (device and product owners).** Prefer radios and configurations that resist silent downgrade to GSM and that do not fall back to an unauthenticated, weakly-ciphered 2G carrier for sensitive traffic; a device that stays on an authenticated, A5/3-or-better (or 4G/5G) link removes itself from the population whose content this chain can read [nohl2009]. Surface the active cipher and any 2G fallback to the user where the baseband allows it.

- **Operator (network and defenders).** Run A5/3 (KASUMI) and disable A5/1 and A5/0 so the content layer is not readable even when captured; the single most effective control here is the same one the cipher control recommends [nohl2009]. Reduce the value of silent-SMS and paging-based tracking by paging on TMSI and reallocating TMSIs promptly (/RFSAM/controls/rfsam-gsm-ll-01) [kune2012]. Where possible retire 2G or gate downgrade from 4G/5G.

- **Auditor / operator of the test.** Keep the capture and decode receive-only and transmit nothing on licensed cellular spectrum. The decrypt step and the silent-SMS probe are authorised-testing-only: use your own equipment, your own test SIMs and test handsets, RF shielding or a conducted path where relevant, and explicit written permission, and never direct a silent SMS at a device that is not your own test handset. Treat the content-exposure inventory as a confidentiality and privacy finding, and conduct any active rogue-cell follow-on only under the authorised-testing framing of the GSM AT-layer work. There is no BSAM cellular control to defer to; this is RFSAM's domain.
