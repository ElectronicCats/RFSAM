---
slug: gr-iridium
name: gr-iridium
vendor: muccc (Munich CCC)
type: software
protocols:
  - SATCOM
repo: 'https://github.com/muccc/gr-iridium'
status: active
statusSource: 'https://github.com/muccc/gr-iridium'
statusChecked: '2026-12-24'
note: >-
  GNU Radio based Iridium burst detector and demodulator. It takes raw L-band
  I/Q from an SDR tuned to the Iridium downlink (1616 to 1626.5 MHz), finds the
  short DQPSK bursts of the TDMA/FDMA air interface and demodulates them into a
  stream of raw frames (iridium-frames) that iridium-toolkit then parses. The
  reference open capture front end for Iridium; needs a working GNU Radio
  install and a wideband L-band SDR.
---
GNU Radio based Iridium burst detector and demodulator. It takes raw L-band I/Q from an SDR tuned to the Iridium downlink (1616 to 1626.5 MHz), finds the short DQPSK bursts of the TDMA/FDMA air interface and demodulates them into a stream of raw frames (iridium-frames) that iridium-toolkit then parses. The reference open capture front end for Iridium; needs a working GNU Radio install and a wideband L-band SDR.
