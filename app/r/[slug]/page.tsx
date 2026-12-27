import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getAll, getBySlug, fmt, fmtSize, type Resource } from '@/lib/data';
import { catName, rightsLabel } from '@/lib/site';
import ResourceCard from '@/components/ResourceCard';
import ViewTracker from '@/components/ViewTracker';


export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const r = await getBySlug((await params).slug);
  return r ? { title: r.title, description: r.description } : { title: 'Not found' };
}

function youtubeEmbed(url: string | null) {
  const m = url?.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})/);
  return m ? `https://www.youtube-nocookie.com/embed/${m[1]}` : null;
}

function Body({ text }: { text: string }) {
  return (
    <div className="post">
      {text.split(/\n{2,}/).map((p, i) => p.startsWith('## ')
        ? <h2 key={i}>{p.slice(3)}</h2> : <p key={i}>{p}</p>)}
    </div>
  );
}

function Preview({ r }: { r: Resource }) {
  const file = `/api/download/${r.id}?inline=1`;
  const yt = youtubeEmbed(r.external_url);
  if (r.kind === 'blog') return null;
  if (yt) return <div className="previewbox"><iframe src={yt} style={{ height: 420 }} allowFullScreen title={r.title} /></div>;
  if (r.kind === 'pdf') return <div className="previewbox"><iframe src={file} title={`Preview of ${r.title}`} /></div>;
  if (r.kind === 'image') return <div className="previewbox"><img src={file} alt={r.title} /></div>;
  return <div className="previewbox"><div className={`thumb k-${r.kind}`}><span>{r.kind}</span></div></div>;
}

async function DetailContent({ params }: { params: Promise<{ slug: string }> }) {
  const r = await getBySlug((await params).slug);
  if (!r) notFound();
  const related = (await getAll()).filter((x) => x.category === r.category && x.id !== r.id).slice(0, 3);
  const isBlog = r.kind === 'blog';
  const isLink = !!r.external_url;

  return (
    <main className="page wrap">
      <ViewTracker id={r.id} />
      <div className="crumbs"><Link href="/library">Library</Link> / <Link href={`/library?cat=${r.category}`}>{catName(r.category)}</Link></div>

      {isBlog ? (
        <article style={{ maxWidth: 760 }}>
          <h1>{r.title}</h1>
          <p className="sub">{new Date(r.created_at).toLocaleDateString('en', { dateStyle: 'long' })} · {fmt(r.views)} views</p>
          <Body text={r.body ?? r.description} />
        </article>
      ) : (
        <div className="detail" style={{ marginTop: 20 }}>
          <Preview r={r} />
          <div>
            <span className="badge">{catName(r.category)}</span>
            <h1 style={{ fontSize: 'clamp(28px,3.4vw,42px)' }}>{r.title}</h1>
            <p style={{ color: 'var(--muted)', fontSize: 17 }}>{r.description}</p>
            <dl className="meta">
              <dt>Type</dt><dd>{r.kind.toUpperCase()}{r.size_bytes ? ` · ${fmtSize(r.size_bytes)}` : ''}</dd>
              <dt>Added</dt><dd>{new Date(r.created_at).toLocaleDateString('en', { dateStyle: 'medium' })}</dd>
              <dt>Views</dt><dd>{r.views.toLocaleString()}</dd>
              {!isLink && <><dt>Downloads</dt><dd>{r.downloads.toLocaleString()}</dd></>}
              <dt>Rights</dt><dd>{rightsLabel(r.rights)}</dd>
              {r.tags.length > 0 && <><dt>Tags</dt><dd>{r.tags.map((t) => '#' + t).join(' ')}</dd></>}
            </dl>
            <div className="note">
              {r.rights === 'original'
                ? '© Owner. All rights reserved. Personal, non-commercial study use only. Do not republish or sell.'
                : <>Shared with credit to the original author{r.source_name ? <> ({r.source_url ? <a href={r.source_url} target="_blank" rel="noreferrer noopener" style={{ textDecoration: 'underline' }}>{r.source_name}</a> : r.source_name})</> : ''}. Rights belong to the original owner. <Link href="/copyright" style={{ textDecoration: 'underline' }}>Report a problem</Link>.</>}
            </div>
            <div className="cta" style={{ justifyContent: 'flex-start' }}>
              {isLink
                ? <a className="btn" href={`/api/download/${r.id}`} target="_blank" rel="noreferrer noopener">Open ↗</a>
                : <a className="btn" href={`/api/download/${r.id}`}>⬇ Download</a>}
              {r.source_url && <a className="btn ghost" href={r.source_url} target="_blank" rel="noreferrer noopener">View source ↗</a>}
            </div>
          </div>
        </div>
      )}

      {related.length > 0 && (
        <section style={{ marginTop: 70 }}>
          <h2 className="sec" style={{ fontSize: 30 }}>More in {catName(r.category)}</h2>
          <div className="grid" style={{ marginTop: 20 }}>{related.map((x) => <ResourceCard key={x.id} r={x} />)}</div>
        </section>
      )}
    </main>
  );
}

export default function Detail({ params }: { params: Promise<{ slug: string }> }) {
  return <Suspense fallback={<main className="page wrap"><p className="empty">Loading…</p></main>}><DetailContent params={params} /></Suspense>;
}
