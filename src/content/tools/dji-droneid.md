---
slug: dji-droneid
name: DJI DroneID RF Analysis (dji_droneid)
vendor: proto17
type: software
protocols:
  - DRONE
repo: 'https://github.com/proto17/dji_droneid'
homepage: 'https://github.com/proto17/dji_droneid'
status: research
statusSource: 'https://github.com/proto17/dji_droneid'
statusChecked: '2026-12-24'
statusNote: >-
  Explicitly a work in progress; last commit 2024-05 (checked 2026-12-24). The
  de-facto open reference for demodulating the DJI DroneID beacon, developed
  with the Ruhr-University Bochum / CISPA groups.
note: >-
  Octave / MATLAB code that demodulates captured DJI DroneID bursts and recovers
  the frame fields, the practical open way to reproduce the operator-location
  extraction from an SDR recording of your own DJI aircraft. Expects a 2.4 GHz
  capture at about 30.72 MSPS of the burst that repeats roughly every 600 ms
  (about 10 MHz wide, 15 MHz with guard carriers). A research tool, not a
  turnkey product. AUTHORISED capture of your own aircraft only; decoding or
  divulging a third party's beacon may be unlawful.
---
Octave / MATLAB code that demodulates captured DJI DroneID bursts and recovers the frame fields, the practical open way to reproduce the operator-location extraction from an SDR recording of your own DJI aircraft. Expects a 2.4 GHz capture at about 30.72 MSPS of the burst that repeats roughly every 600 ms (about 10 MHz wide, 15 MHz with guard carriers). A research tool, not a turnkey product. AUTHORISED capture of your own aircraft only; decoding or divulging a third party's beacon may be unlawful.
