import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { editionIds } from '@/lib/editions';

export const dynamic = 'force-static';
export function generateStaticParams() { return editionIds.map((work) => ({ work })); }
export async function GET(_: Request, context: { params: Promise<{ work: string }> }) {
  const { work } = await context.params;
  if (!editionIds.includes(work)) return Response.json({ error: 'Издание не найдено.' }, { status: 404 });
  const body = await readFile(join(process.cwd(), 'content', 'editions', work + '.json'), 'utf8');
  return new Response(body, { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400' } });
}
