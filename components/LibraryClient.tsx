'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Resource } from '@/lib/data';
import { CATEGORIES } from '@/lib/site';
import ResourceCard from './ResourceCard';

const SORTS = { new: 'Newest', views: 'Most viewed', az: 'A to Z' } as const;

export default function LibraryClient({ items, initialQ, initialCat }: { items: Resource[]; initialQ: string; initialCat: string }) {
  const [q, setQ] = useState(initialQ);
  const [cat, setCat] = useState(initialCat || 'all');
  const [sort, setSort] = useState<keyof typeof SORTS>('new');
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') { e.preventDefault(); input.current?.focus(); }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    const f = items.filter((r) => (cat === 'all' || r.category === cat) &&
      (!s || `${r.title} ${r.description} ${r.tags.join(' ')}`.toLowerCase().includes(s)));
    return f.sort((a, b) => sort === 'views' ? b.views - a.views : sort === 'az' ? a.title.localeCompare(b.title) : b.created_at.localeCompare(a.created_at));
  }, [items, q, cat, sort]);

  return (
    <>
      <div className="search" style={{ maxWidth: 640, margin: '22px 0' }}>
        <span>🔍</span>
        <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by title, topic or tag…" aria-label="Search" />
        <kbd>/</kbd>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <div className="chips">
          {[{ id: 'all', name: 'All' }, ...CATEGORIES].map((c) => (
            <button key={c.id} className={`chip ${cat === c.id ? 'on' : ''}`} onClick={() => setCat(c.id)}>{c.name}</button>
          ))}
        </div>
        <select className="chip" value={sort} onChange={(e) => setSort(e.target.value as keyof typeof SORTS)} aria-label="Sort">
          {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>
      <p className="sub" style={{ margin: '18px 0 14px', fontSize: 14 }}>{list.length} resource{list.length === 1 ? '' : 's'}</p>
      {list.length ? <div className="grid">{list.map((r) => <ResourceCard key={r.id} r={r} />)}</div>
        : <p className="empty">No resources match. Try another search or topic.</p>}
    </>
  );
}
