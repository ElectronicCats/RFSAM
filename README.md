# RFSAM: Radio Frequency Security Assessment Methodology

An open, structured methodology for RF research and auditing, by [Electronic Cats](https://electroniccats.com) and [PWNLabs](https://pwnlab.mx).

RFSAM is meant to be **a north** for RF work: faced with an unknown signal or device, where do you start, and how do you know what you've missed? It walks you from the spectrum up through the signal, link, crypto, attack and application layers, per protocol, with a verification procedure and a real worked example at each step.

It does **not** claim to invent RF security. OSSTMM, BSAM, the SDR‑pentest lineage and a deep body of research came first; RFSAM organises that landscape into something you can navigate by. For Bluetooth at the link layer and above it defers to [Tarlogic's BSAM](https://www.tarlogic.com/bsam/) rather than duplicating it.

## The model

Controls are indexed on two axes: **protocol** and **layer**. The layer axis is a descent from spectrum down to application:

| | layer | what it asks |
|---|---|---|
| `IG` | Info Gathering | identify components, check known CVEs (pre‑descent) |
| `SP` | Spectrum | what is transmitting, can you see it |
| `PHY` | Signal / PHY | waveform → bits |
| `LL` | Link / Protocol | frames, addressing, identifiers |
| `CR` | Crypto | pairing, keys, confidentiality, integrity |
| `AT` | Attack | injection, replay, hijack, rogue infrastructure |
| `AP` | Application | what the device trusts above the link |

Control IDs follow `RFSAM-<PROTOCOL>-<LAYER>-<NN>` (e.g. `RFSAM-BLE-AT-01`). The protocol and layer segments must match the control's fields; this is enforced in validation.

Each control carries a `reviewStatus`: **stub** (migrated outline), **draft** (researched and cited, awaiting review), **reviewed** (citations and method confirmed, but the field case is still an illustrative template), or **verified** (reviewed and demonstrated with a real field case). Every nontrivial claim cites a source; uncertain claims are flagged inline for review.

## Repository structure

```
src/content/controls/   one Markdown file per control (+ _template.md)
src/content/resources/   reusable procedures referenced by controls
src/content/tools/       the standard-tooling reference
src/data/                meta, layers, criticality, protocols, BSAM registry, coverage map
src/components, src/layouts, src/pages, src/styles   the Astro site
scripts/migrate.mjs      one-time import of the legacy corpus
scripts/validate.mjs     ID and cross-reference validation
src/lib/taxonomy.js      layer/protocol ids and the control-id rule
reference/               provenance: the original corpus and prototype
Skill/                   the RFSAM agent skill: runs an audit with the methodology
AGENTS.md                guidance for coding agents working on this repository
```

The site is built with [Astro](https://astro.build) and deployed to Firebase Hosting at **https://rfsam.org**.

## Using RFSAM with AI agents

The site publishes machine-readable copies of the methodology:

- `https://rfsam.org/llms.txt`: how RFSAM is organised, with a link to every control as Markdown.
- `https://rfsam.org/llms-full.txt`: every control in one file.
- `https://rfsam.org/controls.json`: the index of controls as structured data.
- `https://rfsam.org/controls/<id>.md`: one control as Markdown, for example `rfsam-ble-cr-01.md`.

The [`Skill/`](Skill) folder is an agent skill (a `SKILL.md` with references, report templates and helper scripts) for running an RFSAM audit with an AI agent. It asks for authorisation and a working mode before any step that transmits. To install it, copy the folder into your agent's skills directory and name it `rfsam`.

## Running locally

```bash
npm install
npm run dev        # local dev server
npm run build      # static build into dist/
npm run validate   # ID + cross-reference checks
npm test           # unit tests for the scripts
```

## Using RFSAM with an agent

`Skill/` packages the methodology as an agent skill named `rfsam`. It walks an authorized audit down the descent (IG → SP → PHY → LL → CR → AT → AP) for the same 15 protocols, registers findings with evidence, and scaffolds the report. It works as guidance without any hardware attached.

The skill is a folder with a `SKILL.md` entry point, so install it by copying the folder into your agent's skills directory under the name `rfsam`. For Claude Code:

```bash
git clone https://github.com/ElectronicCats/RFSAM
mkdir -p ~/.claude/skills
cp -r RFSAM/Skill ~/.claude/skills/rfsam
```

Then ask for an RF audit, for example: "Audit this BLE device following RFSAM". Before any active step the skill asks for ownership, authorization and a mode (observational, active, lab or defensive), and it refuses surveillance of third parties, over-the-air jamming and unlicensed rogue infrastructure. Captures, keys and findings are written to a `loot/` directory that must stay out of version control.

To work on this repository itself with a coding agent, see [AGENTS.md](AGENTS.md).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for the control schema, the ID/layer rules, the criticality rubric, and how to add a control. Pull requests welcome.

## License

The methodology content is licensed **CC BY‑SA 4.0**, see [LICENSE](LICENSE). Reuse and adapt it with attribution to Electronic Cats/PWNLabs, sharing derivatives under the same license.
