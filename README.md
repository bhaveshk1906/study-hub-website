# Study Hub (Style A · Neon dark / Apple light)

Next.js 16 + Supabase. Visitors are read-only. Only your account can upload, edit and delete.

## Run it now (demo mode, no accounts needed)
```powershell
cd site
npm run dev        # http://localhost:3000, shows sample content
```

## Go live (all free tiers), about 30 minutes
1. **Supabase project:** supabase.com, New project. Then Authentication, Providers, Email: turn **off "Allow new users to sign up"** after step 3.
2. **Database:** open `supabase/schema.sql`, replace `YOUR_EMAIL_HERE` with your login email, paste it into SQL Editor, Run.
3. **Your account:** Authentication, Users, Add user (your email + a long password, tick auto-confirm). Then disable sign-ups (step 1).
4. **Keys:** copy `.env.example` to `.env.local` and fill the four values from Project Settings, API:
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (secret, server only)
   - `NEXT_PUBLIC_OWNER_EMAIL` (same email as step 2)
5. `npm run dev`, open `/admin`, sign in, add your first resource.
6. **Personalise:** edit `lib/site.ts` (name, bio, email, social links).
7. **Deploy:** push to GitHub, import the repo on vercel.com (free), add the same four env vars. Your link is `yourname.vercel.app`.

## How it protects your content
- Database rules (row-level security) allow writes only for your email. Hiding `/admin` is not the protection; the database is.
- Files sit in a **private** bucket. Visitors get a 60-second signed link per download, which also counts the download and stamps PDFs with your © if "Stamp my ©" is ticked.
- Each resource has a Rights label (Original / Credited · Third-party / Link only) and source credit shown to visitors.

## Known limits
- Supabase free plan: 50 MB per file, 1 GB total storage. For bigger files or more space, swap storage to Cloudflare R2 (the download route is the only place to change) or link out.
- Views are counted once per browser session by the browser itself, so counts can be inflated by scripts. Good enough for "trending"; not for analytics.
- Admin sign-in needs a password and an authenticator code (TOTP).
- The Terms page is starter text, not legal advice.

## Two-factor login
The first sign-in at `/admin` asks you to scan a QR code with an authenticator app. Then run `supabase/schema.sql` again so the database also requires the code.

Lost your phone? In the Supabase SQL Editor run this, then set up 2FA again at `/admin`:
```sql
delete from auth.mfa_factors where user_id = (select id from auth.users where email = 'YOUR_OWNER_EMAIL');
```
