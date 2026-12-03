-- 0001_initial_schema.sql
-- Core schema, enums, triggers, full-text search, and indexes for BD Sourcing Partner

create extension if not exists "pgcrypto";

-- ============================================================================
-- ENUMS
-- ============================================================================
create type public.user_role as enum ('buyer', 'factory', 'admin');
create type public.factory_status as enum ('pending', 'verified', 'rejected', 'suspended');
create type public.photo_type as enum ('facility', 'production', 'verification_visit', 'certificate');
create type public.product_status as enum ('draft', 'published', 'archived');
create type public.rfq_status as enum (
  'new',
  'reviewing',
  'matched',
  'quoted',
  'negotiating',
  'won',
  'lost',
  'closed'
);
create type public.match_status as enum ('sent', 'viewed', 'quoted', 'declined');
create type public.quote_status as enum ('submitted', 'forwarded_to_buyer', 'accepted', 'rejected');
create type public.message_channel as enum ('buyer_admin', 'factory_admin');
create type public.deal_status as enum (
  'pending',
  'signed',
  'in_production',
  'completed',
  'paid',
  'cancelled'
);
create type public.blog_status as enum ('draft', 'published');

-- ============================================================================
-- UPDATED_AT TRIGGER HELPER
-- ============================================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================================
-- 1. PROFILES
-- ============================================================================
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.user_role not null default 'buyer',
  full_name text not null default '',
  company_name text,
  phone text,
  country text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_profiles_role on public.profiles (role);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Prevent client-side privilege escalation: only DB superuser/service_role or an existing admin may change role.
create or replace function public.guard_profile_role_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  jwt_role text := current_setting('request.jwt.claim.role', true);
  caller_role public.user_role;
begin
  if new.role is distinct from old.role then
    -- Allow SQL migrations / service_role / postgres admin console
    if jwt_role is null or jwt_role = 'service_role' then
      return new;
    end if;

    select role into caller_role from public.profiles where id = auth.uid();
    if caller_role is distinct from 'admin' then
      raise exception 'Role modification is restricted to platform administrators.';
    end if;
  end if;
  return new;
end;
$$;

create trigger trg_profiles_guard_role
  before update on public.profiles
  for each row execute function public.guard_profile_role_change();

-- Automatically provision a profile on signup. Never allow 'admin' from signup metadata.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_role text := coalesce(new.raw_user_meta_data ->> 'role', 'buyer');
  safe_role public.user_role;
begin
  if requested_role = 'factory' then
    safe_role := 'factory';
  else
    safe_role := 'buyer';
  end if;

  insert into public.profiles (id, role, full_name, company_name, phone, country)
  values (
    new.id,
    safe_role,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)),
    nullif(trim(new.raw_user_meta_data ->> 'company_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'phone'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'country'), '')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================================
-- 2. INDUSTRIES
-- ============================================================================
create table public.industries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  short_description text not null,
  seo_content text not null default '',
  icon_name text not null default 'Factory',
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_industries_slug on public.industries (slug);
create index idx_industries_active_order on public.industries (is_active, display_order);

create trigger trg_industries_updated_at
  before update on public.industries
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 3. FACTORIES
-- ============================================================================
create table public.factories (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles (id) on delete set null,
  name text not null,
  slug text not null unique,
  description text not null default '',
  address text not null default '',
  city text not null default 'Gazipur',
  lat double precision,
  lng double precision,
  year_established integer check (year_established is null or (year_established >= 1950 and year_established <= 2100)),
  employees integer check (employees is null or employees >= 0),
  capacity text not null default '',
  moq integer check (moq is null or moq >= 0),
  lead_time_days integer check (lead_time_days is null or lead_time_days >= 0),
  certifications text[] not null default '{}',
  status public.factory_status not null default 'pending',
  verified_at timestamptz,
  verification_checklist jsonb not null default '{
    "trade_licence_checked": false,
    "physical_visit_completed": false,
    "visit_date": null,
    "photos_taken": false,
    "certificates_verified": false
  }'::jsonb,
  verification_notes text,
  contact_email text,
  contact_phone text,
  is_featured boolean not null default false,
  is_demo boolean not null default false,
  fts tsvector,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_factories_slug on public.factories (slug);
create index idx_factories_owner on public.factories (owner_id);
create index idx_factories_status_featured on public.factories (status, is_featured);
create index idx_factories_city on public.factories (city);
create index idx_factories_moq on public.factories (moq);
create index idx_factories_certifications on public.factories using gin (certifications);
create index idx_factories_fts on public.factories using gin (fts);

create or replace function public.factories_fts_update()
returns trigger
language plpgsql
as $$
begin
  new.fts :=
    setweight(to_tsvector('english', coalesce(new.name, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(new.city, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(array_to_string(new.certifications, ' '), '')), 'B') ||
    setweight(to_tsvector('english', coalesce(new.description, '')), 'C') ||
    setweight(to_tsvector('english', coalesce(new.capacity, '')), 'D');
  return new;
end;
$$;

create trigger trg_factories_fts
  before insert or update on public.factories
  for each row execute function public.factories_fts_update();

create trigger trg_factories_updated_at
  before update on public.factories
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 4. FACTORY_INDUSTRIES & 5. FACTORY_PHOTOS
-- ============================================================================
create table public.factory_industries (
  factory_id uuid not null references public.factories (id) on delete cascade,
  industry_id uuid not null references public.industries (id) on delete cascade,
  primary key (factory_id, industry_id)
);

create index idx_factory_industries_industry on public.factory_industries (industry_id);

create table public.factory_photos (
  id uuid primary key default gen_random_uuid(),
  factory_id uuid not null references public.factories (id) on delete cascade,
  storage_path text not null,
  caption text,
  photo_type public.photo_type not null default 'facility',
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index idx_factory_photos_factory on public.factory_photos (factory_id, display_order);

-- ============================================================================
-- 6. PRODUCTS
-- ============================================================================
create table public.products (
  id uuid primary key default gen_random_uuid(),
  factory_id uuid not null references public.factories (id) on delete cascade,
  industry_id uuid references public.industries (id) on delete set null,
  title text not null,
  slug text not null unique,
  description text not null default '',
  images text[] not null default '{}',
  moq integer check (moq is null or moq >= 0),
  price_range text,
  status public.product_status not null default 'published',
  is_demo boolean not null default false,
  fts tsvector,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_products_factory on public.products (factory_id);
create index idx_products_industry on public.products (industry_id);
create index idx_products_status on public.products (status);
create index idx_products_fts on public.products using gin (fts);

create or replace function public.products_fts_update()
returns trigger
language plpgsql
as $$
begin
  new.fts :=
    setweight(to_tsvector('english', coalesce(new.title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(new.description, '')), 'B');
  return new;
end;
$$;

create trigger trg_products_fts
  before insert or update on public.products
  for each row execute function public.products_fts_update();

create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 7. RFQS & 8. RFQ_FILES & 9. RFQ_MATCHES
-- ============================================================================
create table public.rfqs (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique default ('RFQ-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))),
  buyer_id uuid references public.profiles (id) on delete set null,
  title text not null,
  industry_id uuid references public.industries (id) on delete set null,
  description text not null,
  target_price numeric(12, 2) check (target_price is null or target_price >= 0),
  currency text not null default 'USD',
  quantity integer not null check (quantity > 0),
  moq_flexibility text not null default 'flexible',
  private_label boolean not null default false,
  packaging_requirements text,
  certifications_needed text[] not null default '{}',
  sample_needed boolean not null default true,
  delivery_country_port text not null,
  required_delivery_timeline text not null,
  buyer_name text not null,
  buyer_company text not null,
  buyer_country text not null,
  buyer_email text not null,
  buyer_phone text not null,
  buyer_website text,
  referral_source text,
  consent_accepted boolean not null default false,
  status public.rfq_status not null default 'new',
  admin_notes text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_rfqs_status_created on public.rfqs (status, created_at desc);
create index idx_rfqs_buyer on public.rfqs (buyer_id);
create index idx_rfqs_industry on public.rfqs (industry_id);

create trigger trg_rfqs_updated_at
  before update on public.rfqs
  for each row execute function public.set_updated_at();

create table public.rfq_files (
  id uuid primary key default gen_random_uuid(),
  rfq_id uuid not null references public.rfqs (id) on delete cascade,
  storage_path text not null,
  file_name text not null,
  mime_type text not null,
  size_bytes integer not null check (size_bytes > 0 and size_bytes <= 10485760),
  created_at timestamptz not null default now()
);

create index idx_rfq_files_rfq on public.rfq_files (rfq_id);

create table public.rfq_matches (
  id uuid primary key default gen_random_uuid(),
  rfq_id uuid not null references public.rfqs (id) on delete cascade,
  factory_id uuid not null references public.factories (id) on delete cascade,
  status public.match_status not null default 'sent',
  matched_at timestamptz not null default now(),
  matched_by uuid references public.profiles (id) on delete set null,
  unique (rfq_id, factory_id)
);

create index idx_rfq_matches_rfq on public.rfq_matches (rfq_id);
create index idx_rfq_matches_factory on public.rfq_matches (factory_id);

-- ============================================================================
-- 10. QUOTES
-- ============================================================================
create table public.quotes (
  id uuid primary key default gen_random_uuid(),
  rfq_id uuid not null references public.rfqs (id) on delete cascade,
  factory_id uuid not null references public.factories (id) on delete cascade,
  unit_price numeric(12, 2) not null check (unit_price >= 0),
  currency text not null default 'USD',
  moq integer not null check (moq > 0),
  lead_time_days integer not null check (lead_time_days > 0),
  notes text,
  valid_until date,
  status public.quote_status not null default 'submitted',
  forwarded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_quotes_rfq on public.quotes (rfq_id);
create index idx_quotes_factory on public.quotes (factory_id);
create index idx_quotes_status on public.quotes (status);

create trigger trg_quotes_updated_at
  before update on public.quotes
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 11. MESSAGES (Two-channel thread per RFQ to protect contact privacy)
-- ============================================================================
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  rfq_id uuid not null references public.rfqs (id) on delete cascade,
  factory_id uuid references public.factories (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  sender_role public.user_role not null,
  channel public.message_channel not null,
  body text not null check (char_length(trim(body)) > 0),
  created_at timestamptz not null default now()
);

create index idx_messages_rfq_channel_created on public.messages (rfq_id, channel, created_at asc);

-- ============================================================================
-- 12. DEALS (Auto-calculated commission)
-- ============================================================================
create table public.deals (
  id uuid primary key default gen_random_uuid(),
  rfq_id uuid not null references public.rfqs (id) on delete cascade,
  factory_id uuid not null references public.factories (id) on delete cascade,
  order_value numeric(14, 2) not null check (order_value >= 0),
  currency text not null default 'USD',
  commission_percent numeric(5, 2) not null check (commission_percent >= 0 and commission_percent <= 100),
  commission_amount numeric(14, 2) generated always as (round((order_value * commission_percent / 100.0)::numeric, 2)) stored,
  status public.deal_status not null default 'pending',
  signed_agreement_url text,
  paid_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_deals_status on public.deals (status);
create index idx_deals_rfq on public.deals (rfq_id);
create index idx_deals_factory on public.deals (factory_id);

create trigger trg_deals_updated_at
  before update on public.deals
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 13. SAVED_FACTORIES (Buyer Portal)
-- ============================================================================
create table public.saved_factories (
  buyer_id uuid not null references public.profiles (id) on delete cascade,
  factory_id uuid not null references public.factories (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (buyer_id, factory_id)
);

-- ============================================================================
-- 14. BLOG_POSTS
-- ============================================================================
create table public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text not null default '',
  content text not null default '',
  cover_image text,
  target_keyword text,
  industry_id uuid references public.industries (id) on delete set null,
  status public.blog_status not null default 'draft',
  published_at timestamptz,
  author_id uuid references public.profiles (id) on delete set null,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_blog_posts_status_published on public.blog_posts (status, published_at desc);
create index idx_blog_posts_slug on public.blog_posts (slug);

create trigger trg_blog_posts_updated_at
  before update on public.blog_posts
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 15. FAQS, 16. CONTACT_INQUIRIES, 17. AUDIT_LOG
-- ============================================================================
create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  category text not null default 'General',
  display_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_faqs_published_order on public.faqs (is_published, display_order);

create trigger trg_faqs_updated_at
  before update on public.faqs
  for each row execute function public.set_updated_at();

create table public.contact_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  company text,
  email text not null,
  phone text,
  country text,
  subject text not null,
  message text not null,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

create table public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles (id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index idx_audit_log_created on public.audit_log (created_at desc);
create index idx_audit_log_entity on public.audit_log (entity_type, entity_id);
