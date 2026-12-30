import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { controlMarkdown } from '../../lib/machine.js';

// /controls/<id>.md: each control as plain Markdown, for tools and agents.
export async function getStaticPaths() {
  const controls = await getCollection('controls');
  return controls.map((entry) => ({ params: { id: entry.data.id.toLowerCase() }, props: { entry } }));
}

export const GET: APIRoute = ({ props }) =>
  new Response(controlMarkdown(props.entry), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
