# AGENTS.md

Guidance for coding agents (Claude Code, Codex, Cursor and similar) working in this repository. Human contributors should start with `README.md` and `CONTRIBUTING.md`.

## What this is

RFSAM (Radio Frequency Security Assessment Methodology) is a content-first Astro 5 static site, deployed to Firebase Hosting at https://rfsam.org. Most work here is authoring or correcting Markdown content and data files, not application code. The methodology content is CC BY-SA 4.0.

## Commands

```bash
npm install
npm run dev                      # local dev server
npm run build                    # static build into dist/ (also runs the zod content schemas)
npm run validate                 # ID + cross-reference checks (scripts/validate.mjs)
npm test                         # node --test scripts/*.test.mjs
node --test scripts/validate.test.mjs                        # one test file
node --test --test-name-pattern="<name>" scripts/*.test.mjs  # one test
node scripts/seed-tools.mjs      # regenerate src/content/tools/ from the tool sources
```

CI (`.github/workflows/validate.yml`, Node 20) runs `npm test`, `npm run validate`, `npm run build` on every PR; all three must pass. Pushes to `main` deploy the site.

There are two independent validation layers and a change must satisfy both: the zod schemas in `src/content.config.ts` (checked only by `npm run build`) and the cross-reference checks in `scripts/validate.mjs`.

## Architecture

### The model: protocol × layer

Everything is indexed on two axes defined once in `src/lib/taxonomy.js` (protocol ids, layer ids `IG SP PHY LL CR AT AP`, criticality, review statuses, tool statuses, and the control-id regex). Both the zod schemas and the validator import from it, so a new protocol, layer or enum value starts there. Display metadata for the same ids lives in `src/data/protocols.js` and `src/data/layers.js`.

Control IDs are `RFSAM-<PROTOCOL>-<LAYER>-<NN>`; the protocol and layer segments must equal the `protocol` and `layer` frontmatter fields, and the file is the lower-cased id (`src/content/controls/rfsam-ble-at-01.md`).

### Three content collections (`src/content/`)

- `controls/`: one hand-authored Markdown file per control. Body sections in fixed order: `## Mechanism`, `## Procedure`, `## Field case`, `## Remediation`. Start from `_template.md` (files prefixed `_` are excluded from the collection and the validator). `rfsam-ble-at-01.md` is the reference depth.
- `resources/`: reusable procedures, ids `RFSAM-RES-NN`, referenced from controls.
- `tools/`: **generated, never edit by hand.** `scripts/seed-tools.mjs` deletes and rewrites the whole directory from its inline `tools` array plus every `src/data/protocol-tools/*.json` (the base array wins on slug collision). Change a tool in those sources, rerun the seed script, and commit both the source and the regenerated `.md` files.

### Data that must stay in sync

The validator enforces these cross-file links, so a single logical change usually touches several files:

- A control's `tools[]` must be slugs in `src/content/tools/`, `bsam[]` must be keys in `src/data/bsam.js`, `resources[]` must be existing resource ids, and every `attacks[].refs` key must exist in that control's `references[]`.
- `src/data/coverage-map.js` (drives `/roadmap`) must agree with the controls directory: adding a control file means adding it or flipping its entry from `planned` to `existing`; an `existing` entry without a file fails, and so does a file not in the map.
- Wayfinder toolchains: every `tool`, `deps` and `decoder` slug must exist in the tools catalogue. BLE and Wi-Fi are inline in `src/data/toolchains.js`; other protocols live in `src/data/toolchains/<proto>.js` (a JSON-style object literal: double quotes, no comments, no trailing commas) and are wired in by an import plus one key in `toolchains.js`.
- Tool lifecycle `status` (`active mature archived research eol stale`) requires `statusSource` and `statusChecked`, plus `statusNote` unless `active`; `successor` is only allowed with `eol` or `stale` and must be an existing slug. A tool with no `status` is "not assessed" and must carry none of the status fields.

### Controls vs Wayfinder

They are paired but distinct. The Wayfinder (`src/data/toolchains`, rendered by `src/pages/wayfinder/[protocol].astro`) is the kit map: which hardware and software to use at each of six fixed steps. A control is the method and the finding. A control's `layer`, `tools[]` and attack framing must be consistent with that protocol's toolchain at the same layer, so read the toolchain before writing a control.

### reviewStatus lifecycle

`stub` → `draft` → `reviewed` → `verified`. `draft` and above need a non-empty `objective`; `reviewed` and `verified` need at least one reference and no `[!FLAG]` markers in the body. `reviewed` means citations and method are confirmed but the field case is still illustrative; `verified` additionally requires a field case from real captured data. `src/lib/taxonomy.js` is authoritative if a doc disagrees.

### Other directories

- `Skill/`: a self-contained agent skill (SKILL.md, per-protocol references, Python helper scripts) that runs RFSAM audits. It is not part of the Astro build. Its `references/` mirror the site's controls, so a change to a control may need the matching reference updated. `Skill/loot/` holds audit artifacts and secrets and is gitignored.
- `reference/` and `scripts/migrate.mjs`: provenance of the original corpus and its one-time import. Do not rerun the migration over authored controls.
- `docs/` is gitignored (internal working docs, never published).

## Authoring rules

Read the relevant guide before writing content: `CONTROLS-AUTHORING.md` (controls), `WAYFINDER-AUTHORING.md` (toolchains and the tool catalogue), `CONTRIBUTING.md` (schema table, criticality rubric). The parts most easily violated:

- **Cite or flag everything.** Every nontrivial claim, attack and number maps to a `references[]` entry whose URL was actually checked (`gh api repos/<owner>/<name>` for a repo, the NVD page for a CVE). Never invent a URL or a tool. Mark anything unverified inline with `> [!FLAG] the claim: what still needs checking`.
- **An agent writes `draft`, never `reviewed` or `verified`.** Promotion is a separate human review pass. Set `confidence` honestly. When delegating, one control per sub-agent, and run validate and build centrally afterwards.
- **Verbatim load-bearing content.** Command strings, captured field-case values and `[FILL: …]` placeholders are kept exactly. Do not paraphrase, complete or fabricate field-case data.
- **No em or en dashes in site content** (`src/content`, `src/data`, the tool sources). They were removed deliberately; use commas, colons or parentheses. Do not alter dashes inside command strings, placeholders or cited titles.
- **BSAM deference.** For Bluetooth at the link layer and above, set `deferred: true`, cite the `bsam[]` ids, and describe only the RF-capture prerequisite; do not re-derive BSAM's content (`src/data/bsamRelation.js`).
- **Tone: "a north", not novelty.** Never claim "first" or "nobody does this"; frame tool and CVE lists as representative.
- **Authorised-testing framing** on every active, transmit or decrypt step: own equipment, test devices, RF shielding, explicit permission.

## Site code notes

The site is served from the root of https://rfsam.org with no base path (`astro.config.mjs`), and internal links are root-relative in components, pages and Markdown bodies (e.g. `/controls/rfsam-ble-at-01`). The old `/RFSAM/` prefix from the GitHub Pages deployment 404s; `npm run validate` rejects it in control bodies.
