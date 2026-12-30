---
slug: esp-sdr
name: ESP-SDR
vendor: ESPARGOS
type: project
protocols:
  - LTE
status: active
statusNote: >-
  Public and active: last push 2026-11-16. Uses an undocumented raw I/Q path on
  ESP32-family chips; a low-duty-cycle SDR, not a continuous wideband radio.
statusSource: 'https://github.com/ESPARGOS/esp-sdr'
statusChecked: '2026-12-22'
repo: 'https://github.com/ESPARGOS/esp-sdr'
note: >-
  Turns the Wi-Fi radio of ESP32-family chips into a low-duty-cycle
  software-defined radio by using their undocumented raw I/Q capture (and, with
  this project, transmit) path: raw I/Q samples in and out instead of a fixed
  Wi-Fi modem. Not an attack tool on its own; it is the radio layer that NoModem
  builds its LTE stack on.
---
Turns the Wi-Fi radio of ESP32-family chips into a low-duty-cycle software-defined radio by using their undocumented raw I/Q capture (and, with this project, transmit) path: raw I/Q samples in and out instead of a fixed Wi-Fi modem. Not an attack tool on its own; it is the radio layer that NoModem builds its LTE stack on.
