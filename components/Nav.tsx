import Link from 'next/link';
import { SITE } from '@/lib/site';
import ThemeToggle from './ThemeToggle';

export default function Nav() {
  return (
    <nav className="top">
      <div className="wrap">
        <Link className="logo" href="/">◆ {SITE.name}</Link>
        <div className="links">
          <Link href="/#trending">Trending</Link>
          <Link href="/library">Library</Link>
          <Link href="/library?cat=nw">News</Link>
          <Link href="/about">About</Link>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link className="iconbtn" href="/library" aria-label="Search">🔍</Link>
          <ThemeToggle />
        </div>
      </div>
    </nav>
  );
}
