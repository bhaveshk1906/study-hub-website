import { createClient } from '@supabase/supabase-js';
import { hasSupabase } from '@/lib/data';

export async function POST(req: Request) {
  if (!hasSupabase) return Response.json({ ok: true, demo: true });
  const { id } = await req.json().catch(() => ({}));
  if (typeof id !== 'string' || !/^[0-9a-f-]{36}$/i.test(id)) return Response.json({ ok: false }, { status: 400 });
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { auth: { persistSession: false } });
  await sb.rpc('track_event', { p_id: id, p_kind: 'view' });
  return Response.json({ ok: true });
}
