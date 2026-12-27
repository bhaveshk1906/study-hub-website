import Link from 'next/link';
import { fmt, fmtSize, type Resource } from '@/lib/data';
import { rightsLabel } from '@/lib/site';

export default function ResourceCard({ r }: { r: Resource }) {
  const meta = r.kind === 'blog' ? 'Blog post' : r.kind === 'video' || r.kind === 'link' ? 'Link' : fmtSize(r.size_bytes);
  return (
    <Link href={`/r/${r.slug}`} className="card">
      <div className={`thumb k-${r.kind}`}><span>{r.kind}</span></div>
      <h3>{r.title}</h3>
      <p>{r.description}</p>
      <div className="row"><span>👁 {fmt(r.views)}</span><span>{meta}</span></div>
      <div className="rights">{rightsLabel(r.rights)}</div>
    </Link>
  );
}
