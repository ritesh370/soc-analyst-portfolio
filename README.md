# SOC Analyst Portfolio — Ritesh Sharma

Premium cybersecurity blog & SOC analyst portfolio. Public visitors read published investigations, articles and projects. Only the owner can access `/admin` to write, draft, schedule and publish.

Stack: Next.js (App Router) + TypeScript + Tailwind CSS + Supabase Auth/Postgres/Storage. Markdown editor with toolbar, preview, autosave, screenshot upload and a SOC 23-section template.

## Run locally
```bash
npm install
cp .env.example .env.local   # fill values below
npm run dev                  # http://localhost:3000
```
Without Supabase env vars the public site still runs with honest seed content (profile + SOC140 lab write-up); admin login stays disabled until Supabase is configured.

## Supabase setup (exact steps)
1. Create a project at supabase.com.
2. SQL Editor → paste `supabase/schema.sql`. **First change `you@example.com` in the `is_owner()` function to your real owner email**, then Run. This creates `posts`, `messages`, `audit_log`, Row Level Security (public reads published only; owner full CRUD), and the public `post-images` storage bucket with owner-only upload/delete.
3. Authentication → Users → Add user: create your owner account with the same email + a strong password. (Disable public sign-ups: Authentication → Providers → Email → turn off "Allow new users to sign up".)
4. Project Settings → API: copy Project URL and anon public key.
5. Set env vars (locally in `.env.local`, on Vercel in Project → Settings → Environment Variables):
   - `NEXT_PUBLIC_SUPABASE_URL` = Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = anon key (safe in frontend; RLS protects data)
   - `OWNER_EMAIL` = your owner email (same as in schema.sql)
   - `NEXT_PUBLIC_SITE_URL` = your live URL, e.g. `https://your-site.vercel.app`
   Never put the Supabase **service_role** key in this app or in GitHub.

## Deploy on Vercel
1. Push this repo to GitHub.
2. vercel.com → Add New Project → import the repo (framework auto-detected: Next.js).
3. Add the four env vars above → Deploy.
4. In Supabase → Authentication → URL Configuration, set Site URL to your Vercel URL (needed for password-reset emails).
5. Open `https://your-site.vercel.app/admin/login`, sign in as owner, write and publish.

## Security model
- `/admin` is protected by middleware + server-side owner-email check on every admin page and API route (not by hiding the URL).
- RLS: anonymous/public can only `SELECT` published (or due scheduled) posts; insert/update/delete require the owner JWT email.
- Drafts are never returned to public queries.
- Image uploads: owner-only, PNG/JPG/WebP, max 8MB, stored in Supabase Storage.
- Contact form: honeypot + timing spam check, length limits.
- Admin actions are written to `audit_log`.
- SEO: per-post meta title/description, Open Graph, JSON-LD Article schema, `/sitemap.xml`, `/robots.txt` (admin disallowed).

## Content rules
Defensive security education only. Defang IOCs (a[.]pomf[.]cat), redact sensitive evidence, and only publish steps you actually performed.
