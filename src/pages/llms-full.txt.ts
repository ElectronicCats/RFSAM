import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { llmsIntro, sortControls, controlMarkdown } from '../lib/machine.js';

// /llms-full.txt: the introduction plus every control as Markdown, in one file.
export const GET: APIRoute = async () => {
  const controls = sortControls(await getCollection('controls'));
  const body = controls.map((entry) => controlMarkdown(entry)).join('\n---\n\n');
  return new Response(`${llmsIntro()}\n---\n\n${body}`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
