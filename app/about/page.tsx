import type { Metadata } from 'next';
import { SITE } from '@/lib/site';

export const metadata: Metadata = { title: 'About & contact' };

export default function About() {
  return (
    <main className="page wrap">
      <div className="eyebrow">About</div>
      <h1>Hi, I&apos;m <span className="gradtext">{SITE.owner}.</span></h1>
      <div className="prose">
        <p>{SITE.about}</p>
        <h2>Contact</h2>
        <p>Questions, corrections or requests: <a href={`mailto:${SITE.email}`}>{SITE.email}</a></p>
        {SITE.socials.length > 0 && (<><h2>Find me</h2><ul>{SITE.socials.map((s) => <li key={s.href}><a href={s.href} target="_blank" rel="noreferrer noopener">{s.label}</a></li>)}</ul></>)}
      </div>
    </main>
  );
}
