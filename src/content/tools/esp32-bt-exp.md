---
slug: esp32-bt-exp
name: ESP32-BT-exp
vendor: esp32beans
type: software
protocols:
  - Bluetooth Classic
  - BLE
status: stale
statusNote: >-
  Discovery-only demo; last push 2023-09, upstream dormant. Espressif ships
  maintained Bluetooth Classic and BLE discovery examples in arduino-esp32.
statusSource: 'https://github.com/esp32beans/ESP32-BT-exp'
statusChecked: '2026-12-22'
repo: 'https://github.com/esp32beans/ESP32-BT-exp'
note: >-
  An Arduino-ESP32 sketch that brings up the Bluedroid stack in dual-mode
  (Classic + BLE) and dumps discovered devices in pairing/inquiry mode (MIT).
  Discovery only, no pairing or connection. Classic (BR/EDR) discovery needs the
  original ESP32, not the C-series, which has no Bluetooth Classic radio.
---
An Arduino-ESP32 sketch that brings up the Bluedroid stack in dual-mode (Classic + BLE) and dumps discovered devices in pairing/inquiry mode (MIT). Discovery only, no pairing or connection. Classic (BR/EDR) discovery needs the original ESP32, not the C-series, which has no Bluetooth Classic radio.
