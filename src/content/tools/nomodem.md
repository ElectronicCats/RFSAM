---
slug: nomodem
name: NoModem
vendor: jonathanmuller
type: project
protocols:
  - LTE
status: research
statusNote: >-
  Published 2026-12-17, very actively developed. The README marks 10 MHz cells
  working and 20 MHz experimental, states the scanner build contains no transmit
  code, and restricts the connecting (transmit) path to an authorised lab.
statusSource: 'https://github.com/jonathanmuller/NoModem'
statusChecked: '2026-12-22'
repo: 'https://github.com/jonathanmuller/NoModem'
note: >-
  Turns a ~$5 ESP32-S3 into a software-defined LTE device on the chip's own
  Wi-Fi radio (via esp-sdr), with a SoftSIM profile instead of a SIM card and an
  LTE stack built on parts of srsRAN. Ships a receive-only cell scanner that
  reads band, EARFCN, PCI, bandwidth, PLMN, TAC and cell ID with no SDR and no
  modem, a very low-cost route to the LTE spectrum/identity survey. A separate
  app performs a full SoftSIM attach (real IP, UDP/TCP sockets); that path
  transmits on licensed spectrum, so the project restricts it to a shielded or
  cabled lab with an authorised test cell. New and fast-moving (published
  December 2026): 10 MHz cells work, 20 MHz is experimental.
---
Turns a ~$5 ESP32-S3 into a software-defined LTE device on the chip's own Wi-Fi radio (via esp-sdr), with a SoftSIM profile instead of a SIM card and an LTE stack built on parts of srsRAN. Ships a receive-only cell scanner that reads band, EARFCN, PCI, bandwidth, PLMN, TAC and cell ID with no SDR and no modem, a very low-cost route to the LTE spectrum/identity survey. A separate app performs a full SoftSIM attach (real IP, UDP/TCP sockets); that path transmits on licensed spectrum, so the project restricts it to a shielded or cabled lab with an authorised test cell. New and fast-moving (published December 2026): 10 MHz cells work, 20 MHz is experimental.
