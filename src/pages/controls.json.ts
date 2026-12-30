import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { controlsIndex } from '../lib/machine.js';

// /controls.json: the structured index of every control.
export const GET: APIRoute = async () =>
  new Response(JSON.stringify(controlsIndex(await getCollection('controls')), null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
