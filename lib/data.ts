import { createClient } from '@supabase/supabase-js';
import { SAMPLE } from './sample';

export type Resource = {
  id: string; slug: string; title: string; description: string; category: string;
  kind: string; rights: string; source_name: string | null; source_url: string | null;
  file_path: string | null; external_url: string | null; size_bytes: number | null;
  body: string | null; tags: string[]; views: number; downloads: number;
  watermark: boolean; published: boolean; created_at: string; weekly_views?: number;
};

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const hasSupabase = Boolean(URL && ANON);

/** Read-only public client (row-level security only returns published rows). */
const anon = () => createClient(URL!, ANON!, { auth: { persistSession: false } });
/** Server-only client with the service key (signed URLs). Never import into client code. */
export const serviceClient = () =>
  createClient(URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });

export async function getAll(): Promise<Resource[]> {
  if (!hasSupabase) return [...SAMPLE].sort((a, b) => b.created_at.localeCompare(a.created_at));
  const { data, error } = await anon().from('resources').select('*').eq('published', true).order('created_at', { ascending: false });
  if (error) { console.error('getAll', error.message); return []; }
  return (data ?? []) as Resource[];
}

export async function getBySlug(slug: string): Promise<Resource | null> {
  if (!hasSupabase) return SAMPLE.find((r) => r.slug === slug) ?? null;
  const { data } = await anon().from('resources').select('*').eq('slug', slug).eq('published', true).maybeSingle();
  return (data as Resource) ?? null;
}

export async function getById(id: string): Promise<Resource | null> {
  if (!hasSupabase) return SAMPLE.find((r) => r.id === id) ?? null;
  const { data } = await anon().from('resources').select('*').eq('id', id).eq('published', true).maybeSingle();
  return (data as Resource) ?? null;
}

/** Most viewed in the last 7 days (falls back to all-time views). */
export async function getTrending(n = 6): Promise<Resource[]> {
  if (!hasSupabase) return [...SAMPLE].sort((a, b) => (b.weekly_views ?? 0) - (a.weekly_views ?? 0)).slice(0, n);
  const { data, error } = await anon().rpc('get_trending', { n });
  if (error) { console.error('trending', error.message); return (await getAll()).slice(0, n); }
  return (data ?? []) as Resource[];
}

export const fmt = (n: number) => (n >= 1000 ? (n / 1000).toFixed(1).replace('.0', '') + 'k' : String(n));
export const fmtSize = (b: number | null) =>
  b == null ? '' : b > 1e6 ? (b / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1e3)) + ' KB';
