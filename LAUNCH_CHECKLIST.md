# Production Launch Checklist — BD Sourcing Partner

Complete every item below before inviting real international buyers or factories to the live domain.

---

## 1. Brand, Legal & Bangladesh Business Compliance
- [ ] Confirm final brand name, email, WhatsApp number, and office address in `src/config/site.ts`.
- [ ] Have a Bangladesh corporate/trade lawyer review and replace placeholder copy on:
  - `/legal/terms` (Terms of Service)
  - `/legal/privacy` (Privacy Policy + UK/EU GDPR notice)
  - `/legal/non-circumvention` (Commission & Non-Circumvention Policy)
- [ ] Verify local business credentials are active: Trade Licence (Buying House / Sourcing Agent), TIN, VAT/BIN, and (for garment/textile buying house operations) Department of Textiles (DoT) registration & BGBA membership.
- [ ] Confirm Authorized Dealer (AD) Bank Foreign Currency account readiness for inbound agency commission remittances.

## 2. Clean Data & Real Factory Verification
- [ ] Run `npm run clean:demo` to remove all `[DEMO]` factories, products, RFQs, and demo drafts.
- [ ] Replace representative homepage images in `public/images/` (`visit-factory-floor.jpg`, `visit-qc-inspection.jpg`, `visit-samples-desk.jpg`) with real, permission-cleared Gazipur/Dhaka visit photos.
- [ ] Onboard and physically verify your first 10–15 real export factories via `/admin/factories` (Trade Licence checked, visit date logged, photos uploaded, certificates sighted).
- [ ] Review, refine, and publish your 5 SEO blog articles inside `/admin/content`.

## 3. Infrastructure, Domain & SSL
- [ ] Production Supabase project created and migrations `0001`, `0002`, `0003` applied cleanly.
- [ ] First Admin account promoted directly via SQL (see `README.md` Section 4).
- [ ] Supabase automated daily database backups enabled (enable Point-in-Time Recovery on Pro plan once deal volume grows).
- [ ] Custom domain connected on Cloudflare Workers with SSL/TLS set to **Full (Strict)** and **Always Use HTTPS** enabled.
- [ ] GitHub Actions CI/CD secrets & variables configured and test push to `main` deploys cleanly.
- [ ] Production Resend sending domain verified (SPF, DKIM, DMARC records passing).
- [ ] Production Cloudflare Turnstile keys configured (replace test keys in `.env` / Cloudflare secrets).
- [ ] Cloudflare WAF Rate Limiting rule configured on `/api/rfq` and `/login` (e.g., 10 requests / 10 min per IP).

## 4. SEO & Analytics
- [ ] Set `NEXT_PUBLIC_GA_MEASUREMENT_ID` (GA4) and verify real-time pageviews.
- [ ] Set `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` and verify property in Google Search Console.
- [ ] Submit `https://yourdomain.com/sitemap.xml` in Google Search Console.
- [ ] Test rich snippets (`Organization`, `LocalBusiness`, `BreadcrumbList`, `FAQPage`, `Product`, `Article`) in Google Rich Results Test.
- [ ] Verify `/opengraph-image` preview on LinkedIn Post Inspector and WhatsApp link share.

## 5. Security & End-to-End Functional Verification
- [ ] Verify RLS in Supabase:
  - Anonymous user querying `factories` directly gets 0 rows; querying `public_factories` returns only `verified` factories with zero `contact_email` or `contact_phone`.
  - Factory user cannot approve own factory or view buyer email/phone in `rfqs`.
  - Buyer user cannot view other buyers' RFQs or unforwarded factory quotes (`status = 'submitted'`).
  - Non-admin user visiting `/admin` or `/api/admin/export` is redirected / blocked (`403`).
- [ ] Run full end-to-end test on production domain:
  1. Submit an RFQ on `/rfq` with 2 attachments → confirm reference code, private storage upload, and Buyer + Admin emails delivered.
  2. Log in as Admin → inspect attachment via signed URL → match RFQ to a test factory → confirm Factory email delivered without buyer PII.
  3. Log in as Factory → view assigned RFQ → submit FOB quote → confirm Admin email delivered.
  4. Log in as Admin → forward quote to Buyer → confirm Buyer email delivered.
  5. Log in as Buyer → verify RFQ timeline, forwarded quote, messaging thread, and saved factory bookmark.
  6. Log in as Admin → record a Deal → verify auto-calculated commission, upload PDF agreement, mark Paid, and export CSVs (`RFQs`, `Factories`, `Deals`).
- [ ] Delete all test records created during verification before announcing launch.
