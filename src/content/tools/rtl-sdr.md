---
slug: rtl-sdr
name: rtl-sdr (librtlsdr utilities)
vendor: Osmocom (Steve Markgraf et al.)
type: software
protocols:
  - PAGER
repo: 'https://github.com/osmocom/rtl-sdr'
homepage: 'https://osmocom.org/projects/rtl-sdr/wiki'
status: active
statusNote: Active Osmocom mirror; last push 2026-08-11.
statusSource: 'https://github.com/osmocom/rtl-sdr'
statusChecked: '2026-12-24'
note: >-
  The librtlsdr library and its command-line utilities (rtl_fm, rtl_sdr,
  rtl_tcp, rtl_test) that drive RTL2832U dongles. For paging the key tool is
  rtl_fm: it tunes the narrowband paging channel and emits demodulated NFM audio
  or samples, the canonical rtl_fm piped into multimon-ng receive chain.
  Software only; pair it with an RTL-SDR dongle (see rtl-sdr-v4).
---
The librtlsdr library and its command-line utilities (rtl_fm, rtl_sdr, rtl_tcp, rtl_test) that drive RTL2832U dongles. For paging the key tool is rtl_fm: it tunes the narrowband paging channel and emits demodulated NFM audio or samples, the canonical rtl_fm piped into multimon-ng receive chain. Software only; pair it with an RTL-SDR dongle (see rtl-sdr-v4).
