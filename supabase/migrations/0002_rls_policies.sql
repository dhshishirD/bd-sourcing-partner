-- 0002_rls_policies.sql
-- Strict Row Level Security on every table, contact-privacy views, and storage bucket policies

-- ============================================================================
-- SECURITY HELPER FUNCTIONS
-- ============================================================================
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.owns_factory(p_factory_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.factories
    where id = p_factory_id and owner_id = auth.uid()
  );
$$;

create or replace function public.is_verified_factory(p_factory_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.factories
    where id = p_factory_id and status = 'verified'
  );
$$;

-- ============================================================================
-- CONTACT-SAFE PUBLIC VIEWS (Never expose contact_email, contact_phone, exact address, or admin notes)
-- ============================================================================
create or replace view public.public_factories as
select
  f.id,
  f.name,
  f.slug,
  f.description,
  f.city,
  f.year_established,
  f.employees,
  f.capacity,
  f.moq,
  f.lead_time_days,
  f.certifications,
  f.status,
  f.verified_at,
  f.is_featured,
  f.is_demo,
  f.fts,
  f.created_at,
  f.updated_at,
  jsonb_build_object(
    'trade_licence_checked', coalesce((f.verification_checklist ->> 'trade_licence_checked')::boolean, false),
    'physical_visit_completed', coalesce((f.verification_checklist ->> 'physical_visit_completed')::boolean, false),
    'visit_date', f.verification_checklist ->> 'visit_date',
    'photos_taken', coalesce((f.verification_checklist ->> 'photos_taken')::boolean, false),
    'certificates_verified', coalesce((f.verification_checklist ->> 'certificates_verified')::boolean, false)
  ) as verification_summary
from public.factories f
where f.status = 'verified';

grant select on public.public_factories to anon, authenticated;

-- Privacy-safe view of matched RFQs for factory owners (strips buyer email, phone, company, website, admin_notes)
create or replace view public.factory_assigned_rfqs as
select
  m.id as match_id,
  m.factory_id,
  m.status as match_status,
  m.matched_at,
  r.id as rfq_id,
  r.reference_code,
  r.title,
  r.industry_id,
  r.description,
  r.target_price,
  r.currency,
  r.quantity,
  r.moq_flexibility,
  r.private_label,
  r.packaging_requirements,
  r.certifications_needed,
  r.sample_needed,
  r.delivery_country_port,
  r.required_delivery_timeline,
  r.buyer_country,
  r.status as rfq_status,
  r.created_at
from public.rfq_matches m
join public.rfqs r on r.id = m.rfq_id
join public.factories f on f.id = m.factory_id
where f.owner_id = auth.uid() or public.is_admin();

grant select on public.factory_assigned_rfqs to authenticated;

-- ============================================================================
-- ENABLE RLS ON ALL TABLES
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.industries enable row level security;
alter table public.factories enable row level security;
alter table public.factory_industries enable row level security;
alter table public.factory_photos enable row level security;
alter table public.products enable row level security;
alter table public.rfqs enable row level security;
alter table public.rfq_files enable row level security;
alter table public.rfq_matches enable row level security;
alter table public.quotes enable row level security;
alter table public.messages enable row level security;
alter table public.deals enable row level security;
alter table public.saved_factories enable row level security;
alter table public.blog_posts enable row level security;
alter table public.faqs enable row level security;
alter table public.contact_inquiries enable row level security;
alter table public.audit_log enable row level security;

-- ============================================================================
-- 1. PROFILES POLICIES
-- ============================================================================
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

create policy "Admins can insert profiles"
  on public.profiles for insert
  with check (public.is_admin() or auth.uid() = id);

-- ============================================================================
-- 2. INDUSTRIES POLICIES
-- ============================================================================
create policy "Public can read active industries"
  on public.industries for select
  using (is_active = true or public.is_admin());

create policy "Admins manage industries"
  on public.industries for all
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- 3. FACTORIES POLICIES
-- Note: Public reads go strictly through public.public_factories view so
-- contact_email, contact_phone, exact address, and verification_notes are NEVER exposed.
-- ============================================================================
create policy "Owners and admins can read full factory record"
  on public.factories for select
  using (owner_id = auth.uid() or public.is_admin());

create policy "Factory users can create own pending factory"
  on public.factories for insert
  with check (
    public.is_admin()
    or (
      owner_id = auth.uid()
      and status = 'pending'
      and is_featured = false
      and exists (
        select 1 from public.profiles
        where id = auth.uid() and role = 'factory'
      )
    )
  );

create policy "Factory owners can update own factory without self-verifying"
  on public.factories for update
  using (owner_id = auth.uid() or public.is_admin())
  with check (
    public.is_admin()
    or (
      owner_id = auth.uid()
      and status = (select f.status from public.factories f where f.id = factories.id)
      and is_featured = (select f.is_featured from public.factories f where f.id = factories.id)
      and verified_at is not distinct from (select f.verified_at from public.factories f where f.id = factories.id)
    )
  );

create policy "Admins can delete factories"
  on public.factories for delete
  using (public.is_admin());

-- ============================================================================
-- 4. FACTORY_INDUSTRIES POLICIES
-- ============================================================================
create policy "Public can read industries of verified factories"
  on public.factory_industries for select
  using (
    public.is_verified_factory(factory_id)
    or public.owns_factory(factory_id)
    or public.is_admin()
  );

create policy "Owners and admins manage factory industries"
  on public.factory_industries for all
  using (public.owns_factory(factory_id) or public.is_admin())
  with check (public.owns_factory(factory_id) or public.is_admin());

-- ============================================================================
-- 5. FACTORY_PHOTOS POLICIES
-- ============================================================================
create policy "Public can view photos of verified factories"
  on public.factory_photos for select
  using (
    public.is_verified_factory(factory_id)
    or public.owns_factory(factory_id)
    or public.is_admin()
  );

create policy "Owners and admins manage factory photos"
  on public.factory_photos for all
  using (public.owns_factory(factory_id) or public.is_admin())
  with check (public.owns_factory(factory_id) or public.is_admin());

-- ============================================================================
-- 6. PRODUCTS POLICIES
-- ============================================================================
create policy "Public can view published products of verified factories"
  on public.products for select
  using (
    (status = 'published' and public.is_verified_factory(factory_id))
    or public.owns_factory(factory_id)
    or public.is_admin()
  );

create policy "Factory owners and admins manage products"
  on public.products for all
  using (public.owns_factory(factory_id) or public.is_admin())
  with check (public.owns_factory(factory_id) or public.is_admin());

-- ============================================================================
-- 7. RFQS POLICIES
-- Note: Public/anonymous RFQ submissions are validated & inserted server-side.
-- ============================================================================
create policy "Buyers view own RFQs and admins view all"
  on public.rfqs for select
  using (buyer_id = auth.uid() or public.is_admin());

create policy "Admins manage RFQs"
  on public.rfqs for all
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- 8. RFQ_FILES POLICIES
-- ============================================================================
create policy "Buyers and admins view own RFQ files"
  on public.rfq_files for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.rfqs r
      where r.id = rfq_files.rfq_id and r.buyer_id = auth.uid()
    )
    or exists (
      select 1 from public.rfq_matches m
      join public.factories f on f.id = m.factory_id
      where m.rfq_id = rfq_files.rfq_id and f.owner_id = auth.uid()
    )
  );

create policy "Admins manage RFQ files"
  on public.rfq_files for all
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- 9. RFQ_MATCHES POLICIES
-- ============================================================================
create policy "Matched factories, RFQ buyer, and admins view matches"
  on public.rfq_matches for select
  using (
    public.is_admin()
    or public.owns_factory(factory_id)
    or exists (
      select 1 from public.rfqs r
      where r.id = rfq_matches.rfq_id and r.buyer_id = auth.uid()
    )
  );

create policy "Matched factories can update match status"
  on public.rfq_matches for update
  using (public.owns_factory(factory_id) or public.is_admin())
  with check (public.owns_factory(factory_id) or public.is_admin());

create policy "Admins create and delete matches"
  on public.rfq_matches for insert
  with check (public.is_admin());

create policy "Admins delete matches"
  on public.rfq_matches for delete
  using (public.is_admin());

-- ============================================================================
-- 10. QUOTES POLICIES
-- ============================================================================
create policy "Factories view own quotes, buyers view forwarded quotes, admins view all"
  on public.quotes for select
  using (
    public.is_admin()
    or public.owns_factory(factory_id)
    or (
      status in ('forwarded_to_buyer', 'accepted', 'rejected')
      and exists (
        select 1 from public.rfqs r
        where r.id = quotes.rfq_id and r.buyer_id = auth.uid()
      )
    )
  );

create policy "Matched verified factories can submit quotes"
  on public.quotes for insert
  with check (
    public.is_admin()
    or (
      public.owns_factory(factory_id)
      and status = 'submitted'
      and exists (
        select 1 from public.rfq_matches m
        where m.rfq_id = quotes.rfq_id and m.factory_id = quotes.factory_id
      )
    )
  );

create policy "Admins update quotes and factories edit submitted quotes"
  on public.quotes for update
  using (
    public.is_admin()
    or (public.owns_factory(factory_id) and status = 'submitted')
  )
  with check (
    public.is_admin()
    or (public.owns_factory(factory_id) and status = 'submitted')
  );

create policy "Admins delete quotes"
  on public.quotes for delete
  using (public.is_admin());

-- ============================================================================
-- 11. MESSAGES POLICIES (Strictly separated channels)
-- ============================================================================
create policy "Participants view messages in their channel"
  on public.messages for select
  using (
    public.is_admin()
    or (
      channel = 'buyer_admin'
      and exists (
        select 1 from public.rfqs r
        where r.id = messages.rfq_id and r.buyer_id = auth.uid()
      )
    )
    or (
      channel = 'factory_admin'
      and factory_id is not null
      and public.owns_factory(factory_id)
    )
  );

create policy "Participants send messages in their channel"
  on public.messages for insert
  with check (
    sender_id = auth.uid()
    and (
      public.is_admin()
      or (
        channel = 'buyer_admin'
        and sender_role = 'buyer'
        and exists (
          select 1 from public.rfqs r
          where r.id = messages.rfq_id and r.buyer_id = auth.uid()
        )
      )
      or (
        channel = 'factory_admin'
        and sender_role = 'factory'
        and factory_id is not null
        and public.owns_factory(factory_id)
        and exists (
          select 1 from public.rfq_matches m
          where m.rfq_id = messages.rfq_id and m.factory_id = messages.factory_id
        )
      )
    )
  );

-- ============================================================================
-- 12. DEALS POLICIES (Admin-only financial records)
-- ============================================================================
create policy "Admins manage deals"
  on public.deals for all
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- 13. SAVED_FACTORIES POLICIES
-- ============================================================================
create policy "Buyers manage own saved factories"
  on public.saved_factories for all
  using (buyer_id = auth.uid() or public.is_admin())
  with check (
    (buyer_id = auth.uid() and public.is_verified_factory(factory_id))
    or public.is_admin()
  );

-- ============================================================================
-- 14. BLOG_POSTS POLICIES
-- ============================================================================
create policy "Public reads published blog posts"
  on public.blog_posts for select
  using (status = 'published' or public.is_admin());

create policy "Admins manage blog posts"
  on public.blog_posts for all
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- 15. FAQS POLICIES
-- ============================================================================
create policy "Public reads published FAQs"
  on public.faqs for select
  using (is_published = true or public.is_admin());

create policy "Admins manage FAQs"
  on public.faqs for all
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- 16. CONTACT_INQUIRIES & 17. AUDIT_LOG POLICIES
-- ============================================================================
create policy "Admins manage contact inquiries"
  on public.contact_inquiries for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins read and write audit log"
  on public.audit_log for all
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- STORAGE BUCKETS & POLICIES
-- ============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'public-media',
    'public-media',
    true,
    5242880,
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'private-docs',
    'private-docs',
    false,
    10485760,
    array[
      'application/pdf',
      'image/jpeg',
      'image/png',
      'image/webp',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ]
  )
on conflict (id) do nothing;

-- Public media: anyone can read; authenticated factory owners can upload under their own user prefix; admins can manage all.
create policy "Public read access to public-media"
  on storage.objects for select
  using (bucket_id = 'public-media');

create policy "Authenticated users upload to own folder in public-media"
  on storage.objects for insert
  with check (
    bucket_id = 'public-media'
    and (
      public.is_admin()
      or (auth.uid() is not null and (storage.foldername(name))[1] = auth.uid()::text)
    )
  );

create policy "Owners and admins delete in public-media"
  on storage.objects for delete
  using (
    bucket_id = 'public-media'
    and (
      public.is_admin()
      or (auth.uid() is not null and (storage.foldername(name))[1] = auth.uid()::text)
    )
  );

-- Private docs: only admins via client or server-side signed URLs (service role).
create policy "Admins full access to private-docs"
  on storage.objects for all
  using (bucket_id = 'private-docs' and public.is_admin())
  with check (bucket_id = 'private-docs' and public.is_admin());
