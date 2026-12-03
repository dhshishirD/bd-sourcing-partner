# BD Sourcing Partner

Production-ready B2B sourcing agency website and RFQ marketplace connecting overseas buyers with physically verified export manufacturers in Bangladesh (Gazipur, Dhaka, Savar, Narayanganj & beyond).

> **Renaming the Brand:** Update `name`, `shortName`, `legalName`, contact email, WhatsApp number, and office details in a single file: `src/config/site.ts`.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router) + Strict TypeScript + Tailwind CSS v4
- **Internationalization:** `next-intl` (English default; structured to add Bangla `messages/bn.json` later)
- **Database, Auth & Storage:** Supabase (Postgres, Auth, Storage, strict Row Level Security on every table)
- **Validation & Forms:** React Hook Form + Zod
- **Email Notifications:** Resend
- **Anti-Spam:** Cloudflare Turnstile + server-side rate limiting
- **Deployment:** Cloudflare Workers via `@opennextjs/cloudflare` + GitHub Actions CI/CD

---

## 1. Local Setup

```bash
npm install
cp .env.example .env.local
```

Edit `.env.local` with your Supabase, Resend, and Cloudflare Turnstile keys, then start the development server:

```bash
npm run dev
```

Visit `http://localhost:3000`.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start local development server |
| `npm run typecheck` | Run strict TypeScript check (`tsc --noEmit`) |
| `npm run lint` | Run ESLint across the repository |
| `npm run build` | Build optimized production Next.js bundle |
| `npm run seed:demo` | Seed clearly marked `[DEMO]` factories, products, RFQs & 5 SEO blog drafts |
| `npm run clean:demo` | Remove all `is_demo = true` records prior to production launch |
| `npm run cf:build` | Build Cloudflare Worker bundle via `@opennextjs/cloudflare` |
| `npm run cf:preview` | Preview Worker locally in Wrangler |
| `npm run cf:deploy` | Build and deploy directly to Cloudflare Workers |

---

## 2. Environment Variables

Copy `.env.example` to `.env.local` (never commit `.env.local` or secrets):

| Variable | Visibility | Purpose |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | Public | Production canonical URL (used for SEO metadata, sitemap, email links) |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Public | Digits-only WhatsApp number (e.g., `88017XXXXXXXX`) |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Public | Public agency email |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Supabase publishable/anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | **Secret** | Server-only key for admin actions, signed URLs, RFQ intake & seed scripts |
| `RESEND_API_KEY` | **Secret** | Resend transactional email API key |
| `EMAIL_FROM` | Server | Verified sender address (e.g., `"BD Sourcing Partner <noreply@yourdomain.com>"`) |
| `ADMIN_NOTIFICATION_EMAIL` | Server | Email address receiving new RFQ, factory registration, and quote alerts |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Public | Cloudflare Turnstile site key |
| `TURNSTILE_SECRET_KEY` | **Secret** | Cloudflare Turnstile server verification secret |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Public | Optional GA4 measurement ID (`G-XXXXXXXXXX`) |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Public | Optional Google Search Console verification code |

---

## 3. Running Supabase Migrations

Create a new project at [supabase.com](https://supabase.com), then apply the SQL migrations in exact order (`supabase/migrations/`):

1. `0001_initial_schema.sql` — 17 tables, enums, indexes, full-text search triggers, auto-profile trigger, and role-escalation guard.
2. `0002_rls_policies.sql` — Strict RLS policies on every table, contact-safe `public_factories` and `factory_assigned_rfqs` views, and Storage bucket policies (`public-media` & `private-docs`).
3. `0003_seed_industries.sql` — 12 Bangladesh export industries and 8 initial FAQs.

**Using Supabase CLI:**

```bash
npx supabase login
npx supabase link --project-ref <your-project-ref>
npx supabase db push
```

Or paste and run each file sequentially inside the **Supabase Dashboard → SQL Editor**.

Also configure **Authentication → URL Configuration** in Supabase:
- **Site URL:** `https://yourdomain.com`
- **Redirect URLs:** `https://yourdomain.com/auth/callback` and `http://localhost:3000/auth/callback`

---

## 4. Creating Your First Admin User

For security, **no user can sign up as `admin` from the browser** (enforced in both Zod validation and the Postgres `handle_new_user()` trigger).

1. Register your own account normally at `/register` (e.g., `you@yourdomain.com`).
2. Confirm your email address in Supabase Auth.
3. Open **Supabase Dashboard → SQL Editor** and run:

```sql
update public.profiles
set role = 'admin'
where id = (
  select id from auth.users where email = 'you@yourdomain.com'
);
```

4. Sign out and sign back in — you will now have full access to `/admin`.

---

## 5. Seeding & Removing Demo Data

To test all flows with realistic clearly marked `[DEMO]` records (6 factories, 10 products, 3 RFQs, and 5 SEO blog drafts):

```bash
npm run seed:demo
```

Before launching to real buyers, wipe all demo records (preserving the 12 core industries, FAQs, and any real records):

```bash
npm run clean:demo
```

---

## 6. Deploying to Cloudflare Workers (OpenNext)

### Manual First Deploy

```bash
npx wrangler login
npm run cf:deploy
```

Set your production **secrets** on Cloudflare Workers (never put secrets in `wrangler.jsonc`):

```bash
npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put TURNSTILE_SECRET_KEY
npx wrangler secret put EMAIL_FROM
npx wrangler secret put ADMIN_NOTIFICATION_EMAIL
```

### Automatic Deploy on Push to `main` (GitHub Actions)

In your GitHub repository (**Settings → Secrets and variables → Actions**):
- **Repository Secrets:** `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`
- **Repository Variables:** `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`

Every push to `main` automatically runs `.github/workflows/deploy.yml` (typecheck → lint → build → OpenNext build → Wrangler deploy).

> **Cloudflare Worker Size Note:** Full Next.js apps packaged with OpenNext can exceed the Cloudflare Workers **Free** tier's 3 MiB compressed Worker limit. If Wrangler reports a size limit error, either enable **Cloudflare Workers Paid ($5/month, 10 MiB limit)** or deploy the exact same repository to **Vercel** with zero code changes.

---

## 7. Connecting Your Custom Domain & SSL

1. Add your domain to Cloudflare DNS (or point your registrar's nameservers to Cloudflare).
2. In **Cloudflare Dashboard → Workers & Pages → `bd-sourcing-partner` → Settings → Domains & Routes**, click **Add → Custom Domain** and enter `yourdomain.com` and `www.yourdomain.com`.
3. Under **SSL/TLS → Overview**, set encryption mode to **Full (Strict)** and enable **Always Use HTTPS**.
4. Update `NEXT_PUBLIC_SITE_URL=https://yourdomain.com` in GitHub Variables and Supabase Auth Site URL.

---

## 8. Adding Bangla (`bn`) Later

The codebase is pre-wired with `next-intl`:
1. Copy `messages/en.json` to `messages/bn.json` and translate strings.
2. Add `'bn'` to `locales` in `src/i18n/routing.ts` and `supportedLocales` in `src/config/site.ts`.
3. Add a subtle language toggle in `src/components/layout/header.tsx`.
