'use client';
export default function ThemeToggle() {
  const toggle = () => {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch {}
  };
  return (
    <button className="iconbtn" onClick={toggle} aria-label="Toggle light and dark mode" title="Light / dark">
      ◐
    </button>
  );
}
