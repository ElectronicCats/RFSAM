// Plain-text and JSON views of the controls, for the machine-readable endpoints
// (/llms.txt, /llms-full.txt, /controls.json, /controls/<id>.md).
import { protocols } from '../data/protocols.js';
import { layers } from '../data/layers.js';
import { meta } from '../data/meta.js';
import { layerRank } from './taxonomy.js';

export const SITE = 'https://rfsam.org';
export const REPO = 'https://github.com/ElectronicCats/RFSAM';

const prank = (pid) => protocols.findIndex((p) => p.id === pid);
export const protoName = (pid) => protocols.find((p) => p.id === pid)?.name ?? pid;
export const layerName = (lid) => layers.find((l) => l.id === lid)?.name ?? lid;

// Protocol order, then the descent (IG, SP, PHY, LL, CR, AT, AP), then id.
export const sortControls = (controls) =>
  [...controls].sort((a, b) =>
    prank(a.data.protocol) - prank(b.data.protocol) ||
    layerRank(a.data.layer) - layerRank(b.data.layer) ||
    a.data.id.localeCompare(b.data.id));

export const pageUrl = (id) => `${SITE}/controls/${id.toLowerCase()}/`;
export const mdUrl = (id) => `${SITE}/controls/${id.toLowerCase()}.md`;

const oneLine = (s) => (s ?? '').replace(/\s+/g, ' ').trim();

// One control as a standalone Markdown document: the frontmatter as readable
// sections, then the body (Mechanism, Procedure, Field case, Remediation) verbatim.
export function controlMarkdown(entry) {
  const d = entry.data;
  const out = [];
  out.push(`# ${d.id}: ${d.title}`, '');
  out.push(`- Protocol: ${protoName(d.protocol)} (${d.protocol})`);
  out.push(`- Layer: ${layerName(d.layer)} (${d.layer})`);
  out.push(`- Criticality: ${d.criticality}`);
  out.push(`- Review status: ${d.reviewStatus} (confidence: ${d.confidence})`);
  if (d.lastResearched) out.push(`- Last researched: ${d.lastResearched.toISOString().slice(0, 10)}`);
  if (d.deferred) out.push(`- Deferred to BSAM: ${d.bsam.join(', ') || 'yes'}`);
  if (d.applicability.length) out.push(`- Applies to: ${d.applicability.join('; ')}`);
  out.push(`- Page: ${pageUrl(d.id)}`, '');
  if (d.objective) out.push('## Objective', '', oneLine(d.objective), '');
  if (d.intro) out.push(oneLine(d.intro), '');

  const pre = d.prerequisites;
  if (pre && (pre.hardware.length || pre.software.length || pre.signal || pre.skill)) {
    out.push('## Prerequisites', '');
    for (const h of pre.hardware) out.push(`- Hardware: ${oneLine(h)}`);
    for (const s of pre.software) out.push(`- Software: ${oneLine(s)}`);
    const sig = pre.signal;
    if (sig) {
      const parts = [sig.freq, sig.bandwidth, sig.modulation].filter(Boolean);
      if (parts.length) out.push(`- Signal: ${parts.join('; ')}`);
    }
    if (pre.skill) out.push(`- Skill: ${pre.skill}`);
    out.push('');
  }
  if (d.tools.length) out.push('## Tools', '', ...d.tools.map((t) => `- ${t}: ${SITE}/tools/${t}/`), '');

  out.push((entry.body ?? '').trim(), '');

  if (d.attacks.length) {
    out.push('## Known attacks', '');
    for (const a of d.attacks) {
      const cve = a.cve?.length ? ` (${a.cve.join(', ')})` : '';
      out.push(`### ${a.name}${cve}`, '', oneLine(a.summary), '');
      if (a.impact) out.push(`- Impact: ${oneLine(a.impact)}`);
      if (a.preconditions) out.push(`- Preconditions: ${oneLine(a.preconditions)}`);
      if (a.refs.length) out.push(`- References: ${a.refs.map((r) => `[${r}]`).join(' ')}`);
      out.push('');
    }
  }
  if (d.references.length) {
    out.push('## References', '');
    for (const r of d.references) {
      const who = [r.authors, r.venue, r.year].filter(Boolean).join(', ');
      out.push(`- [${r.key}] ${r.title}${who ? ` (${who})` : ''}. ${r.url}`);
    }
    out.push('');
  }
  return out.join('\n');
}

// The structured index served at /controls.json.
export function controlsIndex(controls) {
  return {
    name: meta.title,
    description: meta.subtitle,
    organisation: meta.org,
    version: meta.version,
    license: 'CC BY-SA 4.0',
    site: SITE,
    repository: REPO,
    layers: layers.map((l) => ({ id: l.id, name: l.name })),
    protocols: protocols.map((p) => ({ id: p.id, name: p.name, band: p.band })),
    controls: sortControls(controls).map(({ data: d }) => ({
      id: d.id,
      title: d.title,
      protocol: d.protocol,
      layer: d.layer,
      criticality: d.criticality,
      reviewStatus: d.reviewStatus,
      confidence: d.confidence,
      deferredToBsam: d.deferred,
      bsam: d.bsam,
      objective: oneLine(d.objective),
      tools: d.tools,
      attacks: d.attacks.map((a) => ({ name: a.name, cve: a.cve ?? [] })),
      lastResearched: d.lastResearched ? d.lastResearched.toISOString().slice(0, 10) : null,
      url: pageUrl(d.id),
      markdown: mdUrl(d.id),
    })),
  };
}

// The head of /llms.txt and /llms-full.txt: what RFSAM is and how to read it.
export function llmsIntro() {
  return [
    `# ${meta.title}`,
    '',
    `> ${meta.subtitle}: an open, structured methodology for RF research and security auditing, by ${meta.org}. It walks a device or signal down the same descent of layers for each wireless protocol, with a cited verification procedure (a control) at each step.`,
    '',
    `Base URL: ${SITE}/`,
    '',
    'How to read RFSAM:',
    '',
    '- A control verifies one thing for one protocol and one layer. Its id is `RFSAM-<PROTOCOL>-<LAYER>-<NN>`, for example `RFSAM-BLE-CR-01`.',
    `- Layers, in the order of the descent: ${layers.map((l) => `${l.id} (${l.name})`).join(', ')}. IG is the pass done before the descent.`,
    `- Protocols: ${protocols.map((p) => p.id).join(', ')}.`,
    '- Every control has four sections: Mechanism, Procedure, Field case, Remediation, plus its known attacks and references.',
    '- Review status: `verified` means the field case uses real captured data. `reviewed` means the citations and method are confirmed but the field case is an illustrative template. Quote the status when you cite a control.',
    '- Where BSAM (Tarlogic) already covers a Bluetooth check, RFSAM defers to it and describes only the RF capture that reaches it. Those controls are marked as deferred to BSAM.',
    '- Steps that transmit, replay, decrypt or stand up rogue infrastructure are for authorised testing only: your own equipment or written permission, test devices, RF shielding.',
    '- The tool and CVE lists are representative, not exhaustive. Check current advisories.',
    '- License: CC BY-SA 4.0. Attribute it as RFSAM, ' + meta.org + ', with the control id and URL.',
    '',
  ].join('\n');
}
