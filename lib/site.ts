// Edit these when you're ready. Everything on the site reads from here.
export const SITE = {
  name: 'Study Hub',            // site name (placeholder)
  owner: 'Bhavesh Khairnar',    // shown in footer, copyright and watermark
  tagline: 'Free study material for Data Engineering & AI',
  email: 'bhaveshkhairnar52@gmail.com', // public: contact + copyright takedown address
  about:
    "I'm a data engineering and AI enthusiast who likes learning by building. I created this library to keep useful study material in one place and share it freely: notes, cheat sheets, roadmaps and short updates on what is happening in AI. No sign-up, no paywall. If something here helps you learn, it has done its job.",
  socials: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/bhavesh-khairnar-24a4151a0' },
    { label: 'X', href: 'https://x.com/bhavesh_khair19' },
    { label: 'Instagram', href: 'https://www.instagram.com/bhaveshkhairnar19' },
  ] as { label: string; href: string }[],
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
