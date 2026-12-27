import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE } from '@/lib/site';

export const metadata: Metadata = { title: 'Terms of use' };

// Plain-language starter text. Have it reviewed against the laws that apply to you before relying on it.
export default function Terms() {
  return (
    <main className="page wrap">
      <div className="eyebrow">Legal</div>
      <h1>Terms of use</h1>
      <div className="prose">
        <p>Last updated {SITE.year}. By using {SITE.name} you agree to these terms.</p>
        <h2>Free to read and download</h2>
        <p>You can browse, preview and download resources for your own personal, non-commercial learning. No account is needed.</p>
        <h2>Rights</h2>
        <p>Material marked <b>Original</b> is © {SITE.year} {SITE.owner}. All rights reserved. You may not republish, resell, redistribute, upload elsewhere, or use it to train or build a competing product without written permission.</p>
        <p>Material marked <b>Credited · Third-party</b> belongs to its original authors and is shared with credit. Their rights, and their licence terms, apply, not mine. Items marked <b>Link only</b> point to the original source.</p>
        <h2>No warranty</h2>
        <p>Resources are provided as-is for education. They may contain mistakes or become out of date. Use them at your own risk.</p>
        <h2>Takedown</h2>
        <p>If you own something here and want it removed or credited differently, see <Link href="/copyright">Copyright &amp; takedown</Link>. I will act promptly.</p>
        <h2>Privacy</h2>
        <p>Visitors are not asked to sign up. The site counts page views and downloads per resource (no personal profile) to rank what is trending.</p>
      </div>
    </main>
  );
}
