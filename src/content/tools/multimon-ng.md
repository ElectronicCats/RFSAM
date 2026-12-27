---
slug: multimon-ng
name: multimon-ng
vendor: Elias Oenal (EliasOenal)
type: software
protocols:
  - PAGER
repo: 'https://github.com/EliasOenal/multimon-ng'
homepage: 'https://github.com/EliasOenal/multimon-ng'
status: active
statusNote: Active; last push 2026-12-18.
statusSource: 'https://github.com/EliasOenal/multimon-ng'
statusChecked: '2026-12-24'
note: >-
  The standard open decoder for digital radio modes, most relevant here as the
  go-to POCSAG and FLEX pager decoder. Fed FM-demodulated audio (typically from
  rtl_fm, or an SDR app via a virtual audio cable), it slices the FSK and prints
  the pager address (capcode) and message text, and it can run POCSAG
  512/1200/2400 and FLEX at once so you need not know the scheme or rate in
  advance. Receive and decode only; decoding or divulging the paging traffic of
  others can be illegal, so use it on your own or an authorised network.
---
The standard open decoder for digital radio modes, most relevant here as the go-to POCSAG and FLEX pager decoder. Fed FM-demodulated audio (typically from rtl_fm, or an SDR app via a virtual audio cable), it slices the FSK and prints the pager address (capcode) and message text, and it can run POCSAG 512/1200/2400 and FLEX at once so you need not know the scheme or rate in advance. Receive and decode only; decoding or divulging the paging traffic of others can be illegal, so use it on your own or an authorised network.
