---
slug: droneid-sniffer
name: DroneID (OpenDroneID receiver and spoofer)
vendor: alphafox02
type: project
protocols:
  - DRONE
repo: 'https://github.com/alphafox02/DroneID'
homepage: 'https://github.com/alphafox02/DroneID'
status: active
statusSource: 'https://github.com/alphafox02/DroneID'
statusChecked: '2026-12-24'
note: >-
  A host-side toolkit that ties the two Remote ID transports together: a
  Bluetooth receiver (reads advertisements from a Sniffle-flashed nRF52840
  dongle over serial) and a Wi-Fi monitor-mode receiver feed a decoder that
  prints the ASTM F3411 fields, including drone and operator position, over a
  small ZMQ bus; it can also replay a sample pcap to dry-run the chain. The same
  repository contains a transmit / spoof path (crafts ASTM beacons over BLE and
  Wi-Fi from an editable JSON); use only the receive path for passive
  assessment, and treat the transmit path as AUTHORISED, RF-contained lab work.
  Logging or divulging others' operator locations may be regulated depending on
  jurisdiction.
---
A host-side toolkit that ties the two Remote ID transports together: a Bluetooth receiver (reads advertisements from a Sniffle-flashed nRF52840 dongle over serial) and a Wi-Fi monitor-mode receiver feed a decoder that prints the ASTM F3411 fields, including drone and operator position, over a small ZMQ bus; it can also replay a sample pcap to dry-run the chain. The same repository contains a transmit / spoof path (crafts ASTM beacons over BLE and Wi-Fi from an editable JSON); use only the receive path for passive assessment, and treat the transmit path as AUTHORISED, RF-contained lab work. Logging or divulging others' operator locations may be regulated depending on jurisdiction.
