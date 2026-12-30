import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import matter from 'gray-matter';
import { parseControlId, CRITICALITY_IDS, TOOL_STATUSES } from '../src/lib/taxonomy.js';

export function checkControl({ data, body, file }, reg) {
  const errs = [];
  const tag = `${file}: `;
  const parsed = parseControlId(data.id);
  if (!parsed) {
    errs.push(`${tag}id '${data.id}' is not a valid RFSAM-<PROTO>-<LAYER>-<NN>`);
  } else {
    if (parsed.protocol !== data.protocol) errs.push(`${tag}id protocol segment '${parsed.protocol}' != protocol field '${data.protocol}'`);
    if (parsed.layer !== data.layer) errs.push(`${tag}id layer segment '${parsed.layer}' != layer field '${data.layer}'`);
  }
  if (!CRITICALITY_IDS.includes(data.criticality)) errs.push(`${tag}invalid criticality '${data.criticality}'`);
  if (!data.title?.trim()) errs.push(`${tag}empty title`);

  const refKeys = new Set((data.references ?? []).map((r) => r.key));
  for (const a of data.attacks ?? []) {
    for (const k of a.refs ?? []) {
      if (!refKeys.has(k)) errs.push(`${tag}attack '${a.name}' cites unknown reference key '${k}'`);
    }
  }
  for (const b of data.bsam ?? []) if (!reg.bsamKeys.has(b)) errs.push(`${tag}unknown BSAM id '${b}'`);
  for (const r of data.resources ?? []) if (!reg.resourceIds.has(r)) errs.push(`${tag}unknown resource id '${r}'`);
  for (const t of data.tools ?? []) if (!reg.toolSlugs.has(t)) errs.push(`${tag}unknown tool slug '${t}'`);

  if (['draft', 'reviewed', 'verified'].includes(data.reviewStatus)) {
    if (!data.objective?.trim()) errs.push(`${tag}${data.reviewStatus} control needs a non-empty objective`);
  }
  if (data.reviewStatus === 'reviewed' || data.reviewStatus === 'verified') {
    if (!(data.references ?? []).length) errs.push(`${tag}${data.reviewStatus} control needs at least one reference`);
    if (/\[!FLAG\]/.test(body)) errs.push(`${tag}${data.reviewStatus} control has unresolved [!FLAG] markers`);
  }
  if (/\/RFSAM\/(controls|wayfinder|resources|tools|methodology|roadmap)\b/.test(body ?? '')) {
    errs.push(`${tag}body uses the old '/RFSAM/' path prefix; internal links are root-relative (e.g. /controls/rfsam-ble-at-01)`);
  }
  return errs;
}

// Checks on one tool entry: software/successor slugs resolve, and a lifecycle
// status is never stated without its reason, its source and the date it was checked.
export function checkTool({ data, file }, reg) {
  const errs = [];
  const tag = `tools/${file}: `;
  for (const s of data.software ?? []) {
    if (!reg.toolSlugs.has(s)) errs.push(`${tag}unknown software slug '${s}'`);
  }
  if (data.successor && !reg.toolSlugs.has(data.successor)) {
    errs.push(`${tag}unknown successor slug '${data.successor}'`);
  }
  if (data.successor && !['eol', 'stale'].includes(data.status)) {
    errs.push(`${tag}successor is only meaningful with status 'eol' or 'stale'`);
  }
  if (data.status) {
    if (!TOOL_STATUSES.includes(data.status)) errs.push(`${tag}invalid status '${data.status}'`);
    if (data.status !== 'active' && !data.statusNote?.trim()) {
      errs.push(`${tag}status '${data.status}' needs a statusNote saying why`);
    }
    if (!data.statusSource) errs.push(`${tag}status '${data.status}' needs a statusSource url`);
    if (!data.statusChecked) errs.push(`${tag}status '${data.status}' needs a statusChecked date`);
  } else {
    for (const k of ['statusNote', 'statusSource', 'statusChecked']) {
      if (data[k]) errs.push(`${tag}${k} is set but status is not`);
    }
  }
  return errs;
}

// The coverage map and the controls directory must agree: an entry marked
// 'existing' has a control file, and every control file is listed in the map.
export function checkCoverage(coverageMap, controlIds) {
  const errs = [];
  const mapped = new Set();
  for (const p of coverageMap) {
    for (const c of p.controls ?? []) {
      mapped.add(c.id);
      const has = controlIds.has(c.id);
      if (c.status === 'existing' && !has) errs.push(`coverage-map: ${c.id} is 'existing' but has no control file`);
      if (c.status !== 'existing' && has) errs.push(`coverage-map: ${c.id} is '${c.status}' but a control file exists`);
    }
  }
  for (const id of controlIds) {
    if (!mapped.has(id)) errs.push(`coverage-map: control ${id} is not listed`);
  }
  return errs;
}

// Wayfinder toolchains (WAYFINDER-AUTHORING.md, rules 2 and 5): every slug resolves,
// software is bonded to the hardware or input it needs, and a radio that software
// runs on is that software's dep, not a second tool hanging off the step.
export function checkToolchains(toolchains, reg) {
  const errs = [];
  const isHardware = (slug) => reg.toolTypes?.get(slug) === 'hardware';
  for (const [proto, tc] of Object.entries(toolchains)) {
    for (const [layer, def] of Object.entries(tc.layers ?? {})) {
      const tag = `toolchains.${proto}.${layer}: `;
      if (def.decoder && !reg.toolSlugs.has(def.decoder)) errs.push(`${tag}unknown decoder slug '${def.decoder}'`);
      const tools = def.tools ?? [];
      const depended = new Set(tools.flatMap((t) => t.deps ?? []));
      for (const t of tools) {
        if (!reg.toolSlugs.has(t.tool)) { errs.push(`${tag}unknown tool slug '${t.tool}'`); continue; }
        for (const d of t.deps ?? []) {
          if (!reg.toolSlugs.has(d)) errs.push(`${tag}unknown dep slug '${d}' under '${t.tool}'`);
        }
        if (!isHardware(t.tool) && !(t.deps ?? []).length && !t.needs) {
          errs.push(`${tag}software '${t.tool}' has no deps and no needs; bond it to the hardware or input it depends on`);
        }
        if (isHardware(t.tool) && depended.has(t.tool)) {
          errs.push(`${tag}hardware '${t.tool}' is a step tool and also a dep of software in the same step; keep it only as the dep`);
        }
      }
    }
  }
  return errs;
}

function idsFromDir(dir, field) {
  const out = new Set();
  for (const f of readdirSync(dir).filter((f) => f.endsWith('.md'))) {
    const { data } = matter(readFileSync(join(dir, f), 'utf8'));
    out.add(field ? data[field] : f.replace(/\.md$/, ''));
  }
  return out;
}

function toolTypesFromDir(dir) {
  const out = new Map();
  for (const f of readdirSync(dir).filter((f) => f.endsWith('.md'))) {
    const { data } = matter(readFileSync(join(dir, f), 'utf8'));
    out.set(f.replace(/\.md$/, ''), data.type ?? 'hardware');
  }
  return out;
}

export async function loadRegistries() {
  const { bsam } = await import('../src/data/bsam.js');
  return {
    bsamKeys: new Set(Object.keys(bsam)),
    resourceIds: idsFromDir('src/content/resources', 'id'),
    toolSlugs: idsFromDir('src/content/tools', null),
    toolTypes: toolTypesFromDir('src/content/tools'),
  };
}

export async function runValidation() {
  const reg = await loadRegistries();
  const dir = 'src/content/controls';
  const files = readdirSync(dir).filter((f) => f.endsWith('.md') && !f.startsWith('_'));
  const all = [];
  const controlIds = new Set();
  for (const f of files) {
    const { data, content } = matter(readFileSync(join(dir, f), 'utf8'));
    controlIds.add(data.id);
    all.push(...checkControl({ data, body: content, file: f }, reg));
  }
  const { coverageMap } = await import('../src/data/coverage-map.js');
  all.push(...checkCoverage(coverageMap, controlIds));

  // Toolchain integrity: slugs resolve and the Wayfinder bonding rules hold.
  const { toolchains } = await import('../src/data/toolchains.js');
  all.push(...checkToolchains(toolchains, reg));
  for (const f of readdirSync('src/content/tools').filter((f) => f.endsWith('.md'))) {
    const { data } = matter(readFileSync(join('src/content/tools', f), 'utf8'));
    all.push(...checkTool({ data, file: f }, reg));
  }
  return all;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const errs = await runValidation();
  if (errs.length) {
    console.error(`✖ ${errs.length} validation error(s):`);
    for (const e of errs) console.error('  - ' + e);
    process.exit(1);
  }
  console.log('✔ all controls valid');
}
