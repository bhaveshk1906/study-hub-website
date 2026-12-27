// Edit these when you're ready. Everything on the site reads from here.
export const SITE = {
  name: 'Study Hub',            // site name (placeholder)
  owner: 'Your Name',           // shown in footer, copyright and watermark
  tagline: 'Free study material for Data Engineering & AI',
  email: 'you@example.com',     // contact + copyright takedown address
  about:
    'Add your bio here: who you are, why you built this library, and what you are learning. Photo and social links can go next to it.',
  socials: [] as { label: string; href: string }[], // e.g. { label: 'LinkedIn', href: 'https://...' }
  year: 2026,
};

export const CATEGORIES = [
  { id: 'de', name: 'Data Engineering', icon: '🗄️', blurb: 'Pipelines, warehouses, Spark, Airflow' },
  { id: 'ai', name: 'AI & Machine Learning', icon: '🧠', blurb: 'LLMs, agents, ML fundamentals' },
  { id: 'py', name: 'Python & SQL', icon: '🐍', blurb: 'Core skills every data person needs' },
  { id: 'cl', name: 'Cloud & DevOps', icon: '☁️', blurb: 'AWS, Azure, GCP, Docker, CI/CD' },
  { id: 'cr', name: 'Career & Interviews', icon: '🎯', blurb: 'Roadmaps, cheat sheets, questions' },
  { id: 'nw', name: 'AI News & Blog', icon: '📰', blurb: 'Updates and posts, written by me' },
] as const;

export const KINDS = ['pdf', 'image', 'zip', 'doc', 'video', 'blog', 'link'] as const;
export const RIGHTS = [
  { id: 'original', label: 'Original' },
  { id: 'third-party', label: 'Credited · Third-party' },
  { id: 'link', label: 'Link only' },
] as const;

export const catName = (id: string) => CATEGORIES.find((c) => c.id === id)?.name ?? id;
export const rightsLabel = (id: string) => RIGHTS.find((r) => r.id === id)?.label ?? id;
