import { Suspense } from 'react';
import { connection } from 'next/server';
import Link from 'next/link';
import { getAll, getTrending, hasSupabase } from '@/lib/data';
import { CATEGORIES, SITE } from '@/lib/site';
import ResourceCard from '@/components/ResourceCard';


async function HomeContent() {
  await connection(); // always fetch fresh at request time (trending, new uploads)
  const [all, trending] = await Promise.all([getAll(), getTrending(8)]);
  const latest = all.filter((r) => r.kind !== 'blog').slice(0, 6);
  const news = all.filter((r) => r.kind === 'blog').slice(0, 2);
  const count = (id: string) => all.filter((r) => r.category === id).length;

  return (
    <main>
      {!hasSupabase && (
        <div className="wrap"><div className="alert warn" style={{ marginTop: 16 }}>
          <b>Demo mode.</b> Showing sample content. Connect Supabase (see README) to publish your real library.
        </div></div>
      )}
      <header className="hero wrap fade">
        <div className="eyebrow">Free study material · Data Engineering &amp; AI</div>
        <h1>Learn it.<br /><span className="gradtext">Download it. Keep it.</span></h1>
        <p className="lead">{SITE.tagline}. PDFs, cheat sheets, diagrams and AI news. No sign-up. Always free.</p>
        <form action="/library" className="search">
          <span>🔍</span>
          <input name="q" placeholder="Search roadmaps, Spark, prompts…" aria-label="Search the library" />
          <button className="btn sm" type="submit">Search</button>
        </form>
        <div className="cta">
          <Link className="btn" href="/library">Browse library</Link>
          <Link className="btn ghost" href="/#trending">See what&apos;s trending</Link>
        </div>
      </header>

      <section id="trending" className="block wrap">
        <h2 className="sec">Trending now.</h2>
        <p className="sub">Most viewed by learners this week.</p>
        <div className="rail">{trending.map((r) => <ResourceCard key={r.id} r={r} />)}</div>
      </section>

      <section className="block wrap">
        <h2 className="sec">Explore by topic.</h2>
        <p className="sub">Six shelves, organised the way you learn.</p>
        <div className="cats">
          {CATEGORIES.map((c) => (
            <Link key={c.id} href={`/library?cat=${c.id}`} className="cat">
              <span className="ic">{c.icon}</span><b>{c.name}</b><small>{c.blurb}</small><em>{count(c.id)} items</em>
            </Link>
          ))}
        </div>
      </section>

      <section className="block wrap">
        <h2 className="sec">Latest additions.</h2>
        <p className="sub">Fresh from the library.</p>
        <div className="grid">{latest.map((r) => <ResourceCard key={r.id} r={r} />)}</div>
        <div className="cta" style={{ marginTop: 28 }}><Link className="btn ghost" href="/library">View everything</Link></div>
      </section>

      {news.length > 0 && (
        <section className="block wrap">
          <h2 className="sec">AI news &amp; notes.</h2>
          <p className="sub">Short posts so you stay current.</p>
          <div className="news2">
            {news.map((r) => (
              <Link key={r.id} href={`/r/${r.slug}`} className="news">
                <small>{new Date(r.created_at).toLocaleDateString('en', { dateStyle: 'medium' })}</small>
                <h4>{r.title}</h4><p>{r.description}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

export default function Home() {
  return <Suspense fallback={<main className="page wrap"><p className="empty">Loading…</p></main>}><HomeContent /></Suspense>;
}
