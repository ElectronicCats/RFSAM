---
slug: opendroneid-core-c
name: Open Drone ID Core C Library
vendor: OpenDroneID project
type: software
protocols:
  - DRONE
repo: 'https://github.com/opendroneid/opendroneid-core-c'
homepage: 'https://github.com/opendroneid/opendroneid-core-c'
status: active
statusSource: 'https://github.com/opendroneid/opendroneid-core-c'
statusChecked: '2026-12-24'
note: >-
  The reference C implementation of the ASTM F3411 / ASD-STAN prEN 4709-002
  Remote ID message pack: it encodes and decodes the Basic ID, Location, System
  (operator / takeoff location), and other RID messages carried over Bluetooth
  LE and Wi-Fi. It is the library the ESP32 and other receivers build on and the
  authority for reading the RID fields correctly. A library, not a radio front
  end; pair it with a capture path.
---
The reference C implementation of the ASTM F3411 / ASD-STAN prEN 4709-002 Remote ID message pack: it encodes and decodes the Basic ID, Location, System (operator / takeoff location), and other RID messages carried over Bluetooth LE and Wi-Fi. It is the library the ESP32 and other receivers build on and the authority for reading the RID fields correctly. A library, not a radio front end; pair it with a capture path.
