---
slug: osmo-tetra
name: osmo-tetra (tetra-rx)
vendor: Osmocom
type: software
protocols:
  - TETRA
repo: 'https://github.com/osmocom/osmo-tetra'
homepage: 'https://osmocom.org/projects/tetra/wiki'
status: active
statusSource: 'https://github.com/osmocom/osmo-tetra'
statusChecked: '2026-12-24'
note: >-
  The Osmocom TETRA MAC/PHY experimentation code (GitHub mirror of the Osmocom
  gitea). Its tetra-rx decodes the demodulated TMO downlink lower MAC and
  logical channels and emits GSMTAP frames that Wireshark's TETRA dissector
  parses, giving protocol-level visibility of the control channel and
  signalling. You drive the GNU Radio receiver scripts yourself; it decodes, it
  does not decrypt AIE. The telive live-monitor chain needs the sq5bpf patched
  fork osmo-tetra-sq5bpf (https://github.com/sq5bpf/osmo-tetra-sq5bpf), which
  adds SDS decoding and a UDP pipe to telive, rather than this plain build.
  Authorised systems only.
---
The Osmocom TETRA MAC/PHY experimentation code (GitHub mirror of the Osmocom gitea). Its tetra-rx decodes the demodulated TMO downlink lower MAC and logical channels and emits GSMTAP frames that Wireshark's TETRA dissector parses, giving protocol-level visibility of the control channel and signalling. You drive the GNU Radio receiver scripts yourself; it decodes, it does not decrypt AIE. The telive live-monitor chain needs the sq5bpf patched fork osmo-tetra-sq5bpf (https://github.com/sq5bpf/osmo-tetra-sq5bpf), which adds SDS decoding and a UDP pipe to telive, rather than this plain build. Authorised systems only.
