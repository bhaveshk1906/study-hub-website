import Link from 'next/link';
import { SITE } from '@/lib/site';

export default function Footer() {
  return (
    <footer className="site">
      <div className="wrap cols">
        <div>
          <b>© {SITE.year} {SITE.owner}. All rights reserved.</b>
          <br />
          Original content may not be republished or sold. Third-party material belongs to its owners and is credited on each page.
        </div>
        <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
          <Link href="/terms">Terms</Link>
          <Link href="/copyright">Copyright &amp; takedown</Link>
          <Link href="/about">About &amp; contact</Link>
          <Link href="/admin">Owner login</Link>
        </div>
      </div>
    </footer>
  );
}
