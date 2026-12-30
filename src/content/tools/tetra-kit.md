---
slug: tetra-kit
name: tetra-kit
vendor: larryth
type: software
protocols:
  - TETRA
repo: 'https://gitlab.com/larryth/tetra-kit'
homepage: 'https://gitlab.com/larryth/tetra-kit'
status: stale
statusNote: >-
  GPLv3 project on GitLab; created 2020, last activity 2025-03-18 (no commits in
  the year since). Still builds and remains a current open TETRA downlink
  decoder.
statusSource: 'https://gitlab.com/api/v4/projects/larryth%2Ftetra-kit'
statusChecked: '2026-12-24'
note: >-
  A self-contained C++ TETRA downlink decoder and recorder. It takes raw I/Q
  from an SDR, demodulates the pi/4-DQPSK downlink and decodes the lower MAC,
  writing decoded frames, SDS short-data and status messages as JSON plus voice
  as PCM, with no GNU Radio flowgraph to wire up by hand. Decodes clear and
  signalling content only: it does NOT break TEA Air Interface Encryption, so on
  a class 3 network the encrypted payload stays opaque without the key.
  Receive-and-decode only on systems you own or are authorised to test; decoding
  or divulging third-party traffic can be illegal.
---
A self-contained C++ TETRA downlink decoder and recorder. It takes raw I/Q from an SDR, demodulates the pi/4-DQPSK downlink and decodes the lower MAC, writing decoded frames, SDS short-data and status messages as JSON plus voice as PCM, with no GNU Radio flowgraph to wire up by hand. Decodes clear and signalling content only: it does NOT break TEA Air Interface Encryption, so on a class 3 network the encrypted payload stays opaque without the key. Receive-and-decode only on systems you own or are authorised to test; decoding or divulging third-party traffic can be illegal.
