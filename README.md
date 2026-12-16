# StackVerdict (public site)

Next.js 16 + React 19 + Tailwind v4. Reads published content from Supabase (anon key, server side).
Admin panel lives in `../admin`, database SQL in `../supabase/0001_schema.sql`.

## Run locally (Windows PowerShell)

```
copy .env.example .env.local   (then fill in the values)
npm install
npm run dev
```

Open http://localhost:3000

## Pages
- `/` home · `/software` directory (filters) · `/software/[slug]` review · `/software/[slug]/alternatives`
- `/category` · `/category/[slug]`
- `/compare` builder · `/compare/all` hub · `/compare/[slug]` editorial comparison
- `/tools` + 4 calculators · `/get-listed` · `/search`
- `/blog` · `/blog/[slug]` · `/blog/category/[slug]` · `/blog/categories` · `/blog/rss.xml`
- `/sitemap.xml` · `/robots.txt` · about, contact, privacy, terms, write-for-us

## Instant updates
POST `/api/revalidate` with header `x-revalidate-secret: <REVALIDATE_SECRET>`.
Add a Supabase Database Webhook on `article`, `software`, `software_pricing`, `software_categories`, `comparisons`.
