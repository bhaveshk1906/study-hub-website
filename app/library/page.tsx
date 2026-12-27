import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getAll } from '@/lib/data';
import LibraryClient from '@/components/LibraryClient';

export const metadata: Metadata = { title: 'Library' };

async function LibraryContent({ searchParams }: { searchParams: Promise<{ q?: string; cat?: string }> }) {
  const { q = '', cat = '' } = await searchParams;
  const items = await getAll();
  return (
    <main className="page wrap">
      <h1>The <span className="gradtext">library.</span></h1>
      <p className="sub" style={{ marginBottom: 0 }}>Search, filter, preview and download. No account needed.</p>
      <LibraryClient items={items} initialQ={q} initialCat={cat} />
    </main>
  );
}

export default function Library({ searchParams }: { searchParams: Promise<{ q?: string; cat?: string }> }) {
  return <Suspense fallback={<main className="page wrap"><p className="empty">Loading…</p></main>}><LibraryContent searchParams={searchParams} /></Suspense>;
}
