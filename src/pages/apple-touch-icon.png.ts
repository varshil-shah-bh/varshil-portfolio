import type { APIRoute } from 'astro';
import { renderAppleTouchIcon } from '~/lib/images';

export const GET: APIRoute = async () =>
  new Response(new Uint8Array(await renderAppleTouchIcon()), { headers: { 'Content-Type': 'image/png' } });
