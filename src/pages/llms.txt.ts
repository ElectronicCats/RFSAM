import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { protocols } from '../data/protocols.js';
import { SITE, REPO, llmsIntro, sortControls, mdUrl, layerName } from '../lib/machine.js';

// /llms.txt: the index of the site for language models (format: https://llmstxt.org).
export const GET: APIRoute = async () => {
  const controls = sortControls(await getCollection('controls'));
  const out = [llmsIntro()];

  out.push('## Machine-readable', '');
  out.push(`- [All controls in one file](${SITE}/llms-full.txt): every control below as Markdown, concatenated.`);
  out.push(`- [Controls index](${SITE}/controls.json): id, title, protocol, layer, criticality, review status, tools, attacks and URLs as JSON.`);
  out.push(`- [RFSAM agent skill](${REPO}/tree/main/Skill): a SKILL.md with an authorisation gate, per-protocol references, report templates and helper scripts for running an RFSAM audit with an AI agent.`);
  out.push('');

  for (const p of protocols) {
    const list = controls.filter((c) => c.data.protocol === p.id);
    if (!list.length) continue;
    out.push(`## Controls: ${p.name} (${p.id})`, '');
    for (const { data: d } of list) {
      const obj = (d.objective ?? '').replace(/\s+/g, ' ').trim();
      out.push(`- [${d.id}: ${d.title}](${mdUrl(d.id)}): ${layerName(d.layer)} layer, ${d.criticality}, ${d.reviewStatus}.${obj ? ' ' + obj : ''}`);
    }
    out.push('');
  }

  out.push('## Optional', '');
  out.push(`- [Methodology](${SITE}/methodology/): the descent and the prior work RFSAM builds on (OSSTMM, BSAM, the SDR-pentest lineage).`);
  out.push(`- [Wayfinder](${SITE}/wayfinder/): per-protocol maps of the hardware and software to use at each step.`);
  out.push(`- [Tools](${SITE}/tools/): the catalogue of hardware and software the controls and the Wayfinder refer to.`);
  out.push(`- [Resources](${SITE}/resources/): how-to references cited by the controls.`);
  out.push(`- [Roadmap](${SITE}/roadmap/): which protocol and layer combinations exist and which are planned.`);
  out.push(`- [Source repository](${REPO}): the Markdown sources and the contributing guide.`);
  out.push('');

  return new Response(out.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
