'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { sb, supabaseConfigured, OWNER_EMAIL } from '@/lib/supabase-browser';
import { CATEGORIES, KINDS, RIGHTS, catName } from '@/lib/site';
import type { Resource } from '@/lib/data';

const MAX = 50 * 1024 * 1024; // Supabase free plan per-file cap
const EMPTY = { title: '', description: '', category: 'de', kind: 'auto', rights: 'original', source_name: '', source_url: '', external_url: '', tags: '', body: '', watermark: false, published: true };
type Form = typeof EMPTY;

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'item';
const inferKind = (name: string) => {
  const e = name.split('.').pop()?.toLowerCase() ?? '';
  if (e === 'pdf') return 'pdf';
  if (['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'].includes(e)) return 'image';
  if (['zip', 'rar', '7z', 'tar', 'gz'].includes(e)) return 'zip';
  if (['doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx', 'txt', 'md'].includes(e)) return 'doc';
  return 'doc';
};

export default function Admin() {
  const [state, setState] = useState<'loading' | 'out' | 'enroll' | 'verify' | 'in' | 'denied'>('loading');
  const [factorId, setFactorId] = useState('');
  const [setup, setSetup] = useState<{ qr: string; secret: string } | null>(null);
  const [code, setCode] = useState('');
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [msg, setMsg] = useState<{ t: 'ok' | 'err'; m: string } | null>(null);
  const [rows, setRows] = useState<Resource[]>([]);
  const [form, setForm] = useState<Form>(EMPTY);
  const [file, setFile] = useState<File | null>(null);
  const [editing, setEditing] = useState<Resource | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await sb().from('resources').select('*').order('created_at', { ascending: false });
    if (error) setMsg({ t: 'err', m: error.message });
    setRows((data ?? []) as Resource[]);
  }, []);

  const check = useCallback(async () => {
    const { data } = await sb().auth.getSession();
    const u = data.session?.user;
    if (!u) return setState('out');
    if (OWNER_EMAIL && u.email?.toLowerCase() !== OWNER_EMAIL) { await sb().auth.signOut(); return setState('denied'); }
    // Password alone is not enough: an authenticator code is required (also enforced by the database).
    const factors = await sb().auth.mfa.listFactors();
    const level = await sb().auth.mfa.getAuthenticatorAssuranceLevel();
    if (factors.error || level.error) { setMsg({ t: 'err', m: 'Could not check two-factor status. Reload and try again.' }); return setState('out'); }
    const totp = factors.data.totp[0]; // verified factors only
    if (!totp) return setState('enroll');
    if (level.data.currentLevel !== 'aal2') { setFactorId(totp.id); return setState('verify'); }
    setState('in'); load();
  }, [load]);

  useEffect(() => { if (supabaseConfigured) check(); }, [check]);

  if (!supabaseConfigured) {
    return (
      <main className="page wrap"><h1>Owner area</h1>
        <div className="alert warn">Supabase is not connected yet, so there is nothing to manage. Follow the README, add your keys to <code>.env.local</code>, then reload. Visitors only ever see the public site.</div>
        <Link className="btn ghost" href="/">Back to site</Link></main>
    );
  }

  const login = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg(null);
    const { error } = await sb().auth.signInWithPassword({ email, password: pw });
    if (error) return setMsg({ t: 'err', m: 'Login failed. Check your email and password.' });
    setPw(''); check();
  };
  const logout = async () => { await sb().auth.signOut(); setRows([]); setSetup(null); setCode(''); setMsg(null); setState('out'); };

  const startSetup = async () => {
    setMsg(null); setBusy(true);
    // Remove half-finished setups first, otherwise Supabase refuses a new one.
    const factors = await sb().auth.mfa.listFactors();
    for (const f of factors.data?.all ?? []) if (f.status !== 'verified') await sb().auth.mfa.unenroll({ factorId: f.id });
    const { data, error } = await sb().auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Owner authenticator' });
    setBusy(false);
    if (error) return setMsg({ t: 'err', m: error.message });
    const [head, ...svg] = data.totp.qr_code.split(',');
    setFactorId(data.id);
    setSetup({ qr: `${head},${encodeURIComponent(svg.join(','))}`, secret: data.totp.secret });
  };

  const verify = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg(null); setBusy(true);
    const { error } = await sb().auth.mfa.challengeAndVerify({ factorId, code: code.trim() });
    setBusy(false); setCode('');
    if (error) return setMsg({ t: 'err', m: 'That code did not work. Wait for the next one and try again.' });
    setSetup(null); check();
  };

  const reset = () => { setForm(EMPTY); setFile(null); setEditing(null); };
  const edit = (r: Resource) => {
    setEditing(r); setFile(null); window.scrollTo({ top: 0, behavior: 'smooth' });
    setForm({ title: r.title, description: r.description, category: r.category, kind: r.kind, rights: r.rights, source_name: r.source_name ?? '', source_url: r.source_url ?? '', external_url: r.external_url ?? '', tags: r.tags.join(', '), body: r.body ?? '', watermark: r.watermark, published: r.published });
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg(null);
    if (file && file.size > MAX) return setMsg({ t: 'err', m: 'File is over 50 MB. Upload it elsewhere and use an external link, or compress it.' });
    if (!file && !editing && !form.external_url && form.kind !== 'blog') return setMsg({ t: 'err', m: 'Choose a file, paste an external link, or set the type to Blog post.' });
    setBusy(true);
    try {
      let file_path = editing?.file_path ?? null;
      let size_bytes = editing?.size_bytes ?? null;
      let kind = form.kind === 'auto' ? (file ? inferKind(file.name) : form.external_url ? 'video' : 'pdf') : form.kind;
      if (file) {
        const safe = file.name.replace(/[^\w.\-]+/g, '_');
        const path = `${crypto.randomUUID()}/${safe}`;
        const up = await sb().storage.from('resources').upload(path, file, { contentType: file.type || undefined });
        if (up.error) throw up.error;
        if (editing?.file_path) await sb().storage.from('resources').remove([editing.file_path]);
        file_path = path; size_bytes = file.size;
      }
      const row = {
        title: form.title.trim(), description: form.description.trim(), category: form.category, kind, rights: form.rights,
        source_name: form.source_name || null, source_url: form.source_url || null, external_url: form.external_url || null,
        body: form.body || null, tags: form.tags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean),
        watermark: form.watermark, published: form.published, file_path, size_bytes,
      };
      const res = editing
        ? await sb().from('resources').update(row).eq('id', editing.id)
        : await sb().from('resources').insert({ ...row, slug: `${slugify(row.title)}-${Math.random().toString(36).slice(2, 6)}` });
      if (res.error) throw res.error;
      setMsg({ t: 'ok', m: editing ? 'Saved changes.' : 'Published.' });
      reset(); load();
    } catch (err) {
      setMsg({ t: 'err', m: (err as Error).message });
    } finally { setBusy(false); }
  };

  const del = async (r: Resource) => {
    if (!confirm(`Permanently delete "${r.title}" and its file? This cannot be undone.`)) return;
    if (r.file_path) await sb().storage.from('resources').remove([r.file_path]);
    const { error } = await sb().from('resources').delete().eq('id', r.id);
    setMsg(error ? { t: 'err', m: error.message } : { t: 'ok', m: 'Deleted.' });
    load();
  };
  const togglePub = async (r: Resource) => { await sb().from('resources').update({ published: !r.published }).eq('id', r.id); load(); };
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));

  if (state === 'loading') return <main className="page wrap"><p className="empty">Loading…</p></main>;

  if (state === 'enroll' || state === 'verify') {
    const codeForm = (
      <form className="form" onSubmit={verify}>
        <label className="full">6-digit code from your authenticator app
          <input required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} autoFocus value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} /></label>
        <button className="btn full" disabled={busy} type="submit">Verify</button>
      </form>
    );
    return (
      <main className="page wrap" style={{ maxWidth: 460 }}>
        <h1>{state === 'enroll' ? 'Set up 2FA' : 'Enter your code'}</h1>
        {msg && <div className={`alert ${msg.t}`}>{msg.m}</div>}
        {state === 'verify' && codeForm}
        {state === 'enroll' && !setup && (<>
          <p className="sub">Two-factor login is required. Install Google Authenticator, Microsoft Authenticator or Authy on your phone, then continue.</p>
          <button className="btn" disabled={busy} onClick={startSetup}>Show QR code</button>
        </>)}
        {state === 'enroll' && setup && (<>
          <p className="sub">Scan this with your authenticator app, then enter the code it shows.</p>
          <img src={setup.qr} alt="QR code for your authenticator app" width={220} height={220} style={{ background: '#fff', padding: 10, borderRadius: 12 }} />
          <p style={{ fontSize: 13, color: 'var(--muted)', margin: '12px 0 18px', wordBreak: 'break-all' }}>Can&apos;t scan? Enter this key by hand: <code>{setup.secret}</code></p>
          {codeForm}
        </>)}
        <button className="btn ghost sm" style={{ marginTop: 18 }} onClick={logout}>Cancel and sign out</button>
      </main>
    );
  }

  if (state !== 'in') {
    return (
      <main className="page wrap" style={{ maxWidth: 460 }}>
        <h1>Owner login</h1>
        <p className="sub">Only the site owner can sign in. Visitors do not need an account.</p>
        {state === 'denied' && <div className="alert err">That account is not the owner.</div>}
        {msg && <div className={`alert ${msg.t}`}>{msg.m}</div>}
        <form className="form" onSubmit={login}>
          <label className="full">Email<input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <label className="full">Password<input type="password" required autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} /></label>
          <button className="btn full" type="submit">Sign in</button>
        </form>
      </main>
    );
  }

  return (
    <main className="page wrap">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <h1 style={{ margin: 0 }}>Dashboard</h1>
        <div style={{ display: 'flex', gap: 10 }}><Link className="btn ghost sm" href="/">View site</Link><button className="btn ghost sm" onClick={logout}>Sign out</button></div>
      </div>
      {msg && <div className={`alert ${msg.t}`}>{msg.m}</div>}

      <div className="panel" style={{ margin: '24px 0 40px' }}>
        <h2 style={{ fontSize: 22, marginBottom: 14 }}>{editing ? `Editing: ${editing.title}` : 'Add a resource'}</h2>
        <form className="form" onSubmit={save}>
          <label className="full">Title<input required value={form.title} onChange={(e) => set('title', e.target.value)} /></label>
          <label className="full">Short description<textarea rows={2} required value={form.description} onChange={(e) => set('description', e.target.value)} /></label>
          <label>Topic<select value={form.category} onChange={(e) => set('category', e.target.value)}>{CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
          <label>Type<select value={form.kind} onChange={(e) => set('kind', e.target.value)}><option value="auto">Auto-detect</option>{KINDS.map((k) => <option key={k} value={k}>{k}</option>)}</select></label>
          <label className="full">File (PDF, image, ZIP… max 50 MB){editing?.file_path && <small>Current file kept unless you choose a new one.</small>}
            <input type="file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></label>
          <label className="full">…or external link (YouTube, Drive, article)<input type="url" placeholder="https://" value={form.external_url} onChange={(e) => set('external_url', e.target.value)} /></label>
          <label>Rights<select value={form.rights} onChange={(e) => set('rights', e.target.value)}>{RIGHTS.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}</select></label>
          <label>Tags (comma separated)<input value={form.tags} onChange={(e) => set('tags', e.target.value)} placeholder="spark, beginner" /></label>
          <label>Original author / source name<input value={form.source_name} onChange={(e) => set('source_name', e.target.value)} placeholder="Required for third-party items" /></label>
          <label>Source URL<input type="url" value={form.source_url} onChange={(e) => set('source_url', e.target.value)} placeholder="https://" /></label>
          {form.kind === 'blog' && <label className="full">Post body (use “## Heading” and blank lines between paragraphs)<textarea rows={10} value={form.body} onChange={(e) => set('body', e.target.value)} /></label>}
          <label className="check"><input type="checkbox" checked={form.watermark} onChange={(e) => set('watermark', e.target.checked)} /> Stamp my © on PDF downloads</label>
          <label className="check"><input type="checkbox" checked={form.published} onChange={(e) => set('published', e.target.checked)} /> Published (visible to visitors)</label>
          <div className="full" style={{ display: 'flex', gap: 10 }}>
            <button className="btn" disabled={busy} type="submit">{busy ? 'Saving…' : editing ? 'Save changes' : 'Publish'}</button>
            {editing && <button type="button" className="btn ghost" onClick={reset}>Cancel</button>}
          </div>
        </form>
      </div>

      <h2 style={{ fontSize: 22, marginBottom: 10 }}>All resources ({rows.length})</h2>
      <div style={{ overflowX: 'auto' }}>
        <table className="t">
          <thead><tr><th>Title</th><th>Topic</th><th>Type</th><th>Views</th><th>Downloads</th><th>Status</th><th /></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td><Link href={`/r/${r.slug}`} target="_blank">{r.title}</Link></td><td>{catName(r.category)}</td><td>{r.kind}</td>
                <td>{r.views}</td><td>{r.downloads}</td>
                <td><button className="chip" onClick={() => togglePub(r)}>{r.published ? 'Published' : 'Hidden'}</button></td>
                <td style={{ whiteSpace: 'nowrap' }}><button className="btn ghost sm" onClick={() => edit(r)}>Edit</button> <button className="btn danger sm" onClick={() => del(r)}>Delete</button></td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={7} className="empty">Nothing here yet. Add your first resource above.</td></tr>}
          </tbody>
        </table>
      </div>
    </main>
  );
}
