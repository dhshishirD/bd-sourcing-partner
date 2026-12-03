# PLAN.md — BD Sourcing Partner

> **Step 0 Blueprint** · Working Name: **BD Sourcing Partner** (centralized in `src/config/site.ts` for one-line rebranding)

---

## 1. Key Assumptions & Technical Decisions

1. **Workspace Directory:** `C:\Users\Asus\.gemini\antigravity\scratch\bd-sourcing-partner`.
2. **Brand & Visual System (Default):**
   - **Primary Color:** Deep Forest Green (`#0F3D2E` — nods subtly to Bangladesh while feeling institutional, calm, and high-trust; easy to swap to Navy `#0F2942` in `globals.css`).
   - **Accent Color:** Warm Amber / Ochre (`#B45309` / `#D97706`) used sparingly for verification highlights and CTAs.
   - **Neutrals:** Crisp white (`#FFFFFF`), soft slate canvas (`#F8FAFC`), muted borders (`#E2E8F0`), high-contrast slate ink (`#0F172A` / `#475569`).
   - **Typography:** `Plus Jakarta Sans` (headings) + `Inter` (body) via `next/font/google`.
3. **Cloudflare Deployment (`@opennextjs/cloudflare` vs. `vinext`):**
   - **Primary choice:** **`@opennextjs/cloudflare`** (official OpenNext adapter for Cloudflare Workers, matching the brief). Runs real Next.js with full compatibility for `next-intl` middleware, `@supabase/ssr` cookie auth, Server Actions, and dynamic metadata/sitemaps.
   - **Fallback note:** Cloudflare's newer Vite-based runtime (`vinext`) builds faster but carries edge-case parity risks with `next-intl` + `@supabase/ssr`. If OpenNext hits the free-tier Worker bundle limit (3 MiB compressed), switching to **Cloudflare Workers Paid ($5/mo, 10 MiB)** or **Vercel** works with zero code rewrites.
4. **i18n (`next-intl`):** English (`en`) default with `localePrefix: 'as-needed'` (clean URLs like `/factories`, `/rfq`), all UI strings in `messages/en.json`, ready for `messages/bn.json` later.
5. **Blog Storage:** Database-backed (`blog_posts` table with Markdown rendering + Admin CRUD editor).
6. **File Uploads & Privacy:**
   - Public bucket `public-media`: verified factory photos, product photos, blog covers.
   - Private bucket `private-docs`: RFQ files (max 5 × 10 MB, strict MIME allowlist) and signed deal agreements. Served only via short-lived signed URLs after server-side auth checks.
7. **Anti-Spam & Rate Limiting:** Cloudflare Turnstile on RFQ, Contact, and Auth forms + server-side rate limiting.
8. **No Payments in V1:** Deals track order value, commission %, auto-calculated commission amount, signed agreement PDF, and manual paid/unpaid status.

---

## 2. Folder Structure

```text
bd-sourcing-partner/
├── .github/workflows/deploy.yml     # Lint, typecheck, build, deploy to Cloudflare on push to main
├── messages/en.json                 # next-intl translations (bn.json ready later)
├── public/images/                   # Brand assets & OG fallback
├── scripts/
│   ├── seed-demo.ts                 # Seeds DEMO data (12 industries, 6 factories, 10 products, 3 RFQs, 5 blog drafts)
│   └── clean-demo.ts                # Removes all DEMO-tagged records before launch
├── supabase/migrations/
│   ├── 0001_initial_schema.sql      # Tables, enums, constraints, indexes, FTS triggers
│   ├── 0002_rls_policies.sql        # Strict RLS policies, role guards, public views, storage buckets
│   └── 0003_seed_industries.sql     # 12 core industries + initial FAQs
├── src/
│   ├── config/site.ts               # Single config file: brand name, WhatsApp, email, SEO, clusters, certifications
│   ├── i18n/                        # next-intl routing & request config
│   ├── lib/
│   │   ├── supabase/                # client.ts, server.ts, admin.ts (server-only), middleware.ts
│   │   ├── validations/             # Zod schemas
│   │   ├── email/                   # Resend client + 6 transactional templates
│   │   ├── security/                # Turnstile, upload sanitizer, rate limiter, CSV escaper
│   │   └── seo/                     # Metadata helper + JSON-LD builders
│   ├── types/database.ts
│   ├── components/                  # ui/, layout/, marketing/, factories/, rfq/, portal/
│   ├── app/
│   │   ├── layout.tsx, globals.css, sitemap.ts, robots.ts
│   │   ├── (public)/                # Home, industries, factories, products, rfq, how-it-works, about, services, contact, blog, legal
│   │   ├── (auth)/                  # login, register, forgot-password, auth/callback
│   │   ├── admin/                   # Admin Dashboard
│   │   ├── factory/                 # Factory Portal
│   │   ├── buyer/                   # Buyer Portal
│   │   └── api/                     # Signed URLs, CSV exports, health
│   └── middleware.ts
├── open-next.config.ts
├── wrangler.jsonc
├── next.config.ts
├── .env.example
├── PLAN.md
├── RESEARCH.md
└── README.md
```

---

## 3. Database Schema & RLS Highlights

- **15 Tables:** `profiles`, `industries`, `factories` (with `verification_checklist jsonb` & `fts tsvector`), `factory_industries`, `factory_photos`, `products` (with `fts tsvector`), `rfqs`, `rfq_files`, `rfq_matches`, `quotes`, `messages` (split by `channel: 'buyer_admin' | 'factory_admin'`), `deals` (with generated `commission_amount`), `saved_factories`, `blog_posts`, `faqs`, `audit_log`.
- **Contact Privacy:** Public reads use `public_factories` view excluding `contact_email`, `contact_phone`, exact street `address`, and `verification_notes`.
- **Role Security:** `profiles.role` cannot be set to `admin` from client signup and cannot be modified by non-admins (enforced via Postgres trigger + RLS). Every `/admin` route and Server Action enforces `requireRole('admin')`.

---

## 4. Build Order (Stop After Every Step)

1. **Step 1:** Project setup, design system, layout, navigation, footer
2. **Step 2:** Supabase schema, RLS, auth, roles, seed/cleanup scripts
3. **Step 3:** Public pages and factory directory
4. **Step 4:** RFQ form + Turnstile + Resend emails
5. **Step 5:** Admin dashboard
6. **Step 6:** Factory portal and quotes
7. **Step 7:** Buyer portal
8. **Step 8:** SEO, blog, sitemap, JSON-LD schema
9. **Step 9:** Security review, testing, CI/CD, README, launch checklist

---

## 5. Risks & Mitigations

- **Contact leakage:** Public SQL view + dual-channel RFQ messaging (`buyer_admin` / `factory_admin`).
- **Cloudflare bundle size:** Lean deps, dynamic imports for admin widgets, OpenNext config + Workers Paid / Vercel fallback.
- **Role escalation:** DB trigger + RLS + server middleware + Server Action guards.
- **Spam / unsafe uploads:** Cloudflare Turnstile + Zod + MIME/size limits + private bucket signed URLs.
