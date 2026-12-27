import type { Metadata } from 'next';
import { SITE } from '@/lib/site';

export const metadata: Metadata = { title: 'Copyright & takedown' };

export default function CopyrightPage() {
  const subject = encodeURIComponent('Copyright / takedown request');
  return (
    <main className="page wrap">
      <div className="eyebrow">Legal</div>
      <h1>Copyright &amp; takedown</h1>
      <div className="prose">
        <p>I respect creators. If something here is yours and you want it removed, credited, or corrected, tell me and I will act quickly.</p>
        <h2>What to send</h2>
        <ul>
          <li>The page address (URL) of the item.</li>
          <li>Proof or a clear statement that you own the rights, or act for the owner.</li>
          <li>What you want: removal, a credit, or a link change.</li>
          <li>Your name and a way to reach you.</li>
        </ul>
        <p><a className="btn" style={{ textDecoration: 'none', color: 'var(--on)' }} href={`mailto:${SITE.email}?subject=${subject}`}>Email a request</a></p>
        <h2>Using my original material</h2>
        <p>Items marked Original are © {SITE.owner}. For permission to reuse them, email me from the same address.</p>
      </div>
    </main>
  );
}
