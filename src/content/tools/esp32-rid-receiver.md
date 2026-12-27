---
slug: esp32-rid-receiver
name: RID (ESP32 Remote ID receiver)
vendor: Peter J. Burke
type: project
protocols:
  - DRONE
repo: 'https://github.com/PeterJBurke/RID'
homepage: 'https://github.com/PeterJBurke/RID'
status: stale
statusSource: 'https://github.com/PeterJBurke/RID'
statusChecked: '2026-12-24'
statusNote: >-
  Last commit 2024-03 (checked 2026-12-24); still builds under PlatformIO. A
  fork of sxjack/uav_electronic_ids using the opendroneid-core-c libraries.
note: >-
  ESP32 firmware (PlatformIO) that listens for Broadcast Remote ID on both
  Bluetooth LE and Wi-Fi and displays the received drone and operator latitude /
  longitude on a small LCD, with no host PC. The simplest standalone field way
  to confirm a beacon and read the operator-location leak. Built on
  opendroneid-core-c. Receive and display only; not a logging or analysis
  platform.
---
ESP32 firmware (PlatformIO) that listens for Broadcast Remote ID on both Bluetooth LE and Wi-Fi and displays the received drone and operator latitude / longitude on a small LCD, with no host PC. The simplest standalone field way to confirm a beacon and read the operator-location leak. Built on opendroneid-core-c. Receive and display only; not a logging or analysis platform.
