-- ============================================================================
-- S.R.S Thavudu Mill — Supabase (PostgreSQL) Database Schema & Strict RLS
-- Phase 2, Step 6
-- ----------------------------------------------------------------------------
-- INSTRUCTIONS:
-- 1. Replace 'OWNER_ADMIN_EMAIL@EXAMPLE.COM' inside `public.is_admin()` below
--    with the SINGLE authorized Admin email address you will use to sign in.
-- 2. Paste this entire file into Supabase Dashboard -> SQL Editor -> Run.
-- 3. Next, run `supabase/seed.sql` to add the 4 initial products, 5 chatbot
--    options, and initial shop settings row.
-- ============================================================================

-- Ensure pgcrypto/uuid generator is available
create extension if not exists pgcrypto;

-- ============================================================================
-- 0. ADMIN AUTHORIZATION HELPER (Server-Side Only via Verified JWT Email)
-- ============================================================================
create or replace function public.is_admin()
returns boolean
language sql
stable
security invoker
set search_path = public
as $$
  select
    auth.role() = 'authenticated'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = lower('OWNER_ADMIN_EMAIL@EXAMPLE.COM');
$$;

-- Helper trigger function to maintain `updated_at` timestamps automatically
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
-- 1. PRODUCTS TABLE
-- ============================================================================
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null, -- e.g. 'karukkai-thavudu' (matches frontend ids)
  category text not null default 'bran',
  name_en text not null,
  name_ta text not null,
  local_hint text not null default '',
  desc_en text not null default '',
  desc_ta text not null default '',
  unit_en text not null default '/ KG',
  unit_ta text not null default '/ கிலோ',
  current_rate numeric(10, 2) not null check (current_rate >= 0),
  bag_rate numeric(10, 2) not null default 0 check (bag_rate >= 0),
  bag25_rate numeric(10, 2) not null default 0 check (bag25_rate >= 0),
  bag_label_en text not null default '50 KG Bag',
  bag_label_ta text not null default '50 கிலோ மூட்டை',
  badge_en text not null default 'Fresh Stock',
  badge_ta text not null default 'புதிய இருப்பு',
  use_en text not null default 'Cattle Feed',
  use_ta text not null default 'கால்நடை தீவனம்',
  is_available boolean not null default true,
  availability_status text not null default 'in_stock'
    check (availability_status in ('in_stock', 'low_stock', 'out_of_stock')),
  image_url text not null default 'assets/products/default-product.jpg',
  display_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_display_order on public.products (display_order asc);

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 2. RATE HISTORY TABLE (Auto-populated via SQL trigger on rate change)
-- ============================================================================
create table if not exists public.rate_history (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  old_rate numeric(10, 2),
  new_rate numeric(10, 2) not null,
  changed_by_email text not null default 'system',
  changed_at timestamptz not null default now()
);

create index if not exists idx_rate_history_product on public.rate_history (product_id, changed_at desc);

-- ============================================================================
-- 3. CHATBOT OPTIONS TABLE (Exactly 5 main options, 1–5)
-- ============================================================================
create table if not exists public.chatbot_options (
  id uuid primary key default gen_random_uuid(),
  option_number integer unique not null check (option_number between 1 and 5),
  option_key text unique not null, -- 'rates' | 'available' | 'location' | 'contact' | 'preorder'
  title_en text not null,
  title_ta text not null,
  answer_en text not null default '',
  answer_ta text not null default '',
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_chatbot_options_updated_at on public.chatbot_options;
create trigger trg_chatbot_options_updated_at
  before update on public.chatbot_options
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 4. SHOP SETTINGS TABLE (Singleton Row id = 1)
-- ============================================================================
create table if not exists public.shop_settings (
  id integer primary key default 1 check (id = 1),
  shop_name text not null default 'S.R.S Thavudu Mill',
  shop_name_ta text not null default 'எஸ்.ஆர்.எஸ் தவுடு மில்',
  tagline_en text not null default 'Pure Rice Bran & Quality Cattle Feed',
  tagline_ta text not null default 'தூய அரிசி தவுடு & தரமான கால்நடை தீவனம்',
  phone text not null default '+91 98400 12345',
  whatsapp text not null default '+91 98400 12345',
  email text not null default 'info@srsthavudumill.in',
  address_en text not null default '',
  address_ta text not null default '',
  landmark_en text not null default '',
  landmark_ta text not null default '',
  maps_url text not null default '',
  maps_embed_url text not null default '',
  announcement_en text not null default '',
  announcement_ta text not null default '',
  announcement_enabled boolean not null default false,
  rates_last_updated timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_shop_settings_updated_at on public.shop_settings;
create trigger trg_shop_settings_updated_at
  before update on public.shop_settings
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 5. ANONYMOUS ANALYTICS EVENTS TABLE (NO PII: no names, phones, or emails)
-- ============================================================================
create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null check (
    event_type in (
      'page_view',
      'product_view',
      'chatbot_click',
      'preorder_click',
      'call_click',
      'whatsapp_click'
    )
  ),
  target_name text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_analytics_created_at on public.analytics_events (created_at desc);
create index if not exists idx_analytics_event_type on public.analytics_events (event_type);

-- ============================================================================
-- 6. ADMIN AUDIT LOGS TABLE (Strictly Admin-Only)
-- ============================================================================
create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  admin_email text not null,
  event_type text not null check (
    event_type in (
      'login_success',
      'login_failed',
      'logout',
      'password_change',
      'rate_update'
    )
  ),
  ip_address text not null default '',
  device_info text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_admin_audit_created_at on public.admin_audit_logs (created_at desc);

-- ============================================================================
-- AUTOMATIC TRIGGER: Log Every `products.current_rate` Change to `rate_history`
-- ============================================================================
create or replace function public.log_product_rate_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  actor_email text;
begin
  if old.current_rate is distinct from new.current_rate then
    actor_email := coalesce(nullif(auth.jwt() ->> 'email', ''), 'sql_editor_or_system');

    insert into public.rate_history (
      product_id,
      product_name,
      old_rate,
      new_rate,
      changed_by_email,
      changed_at
    ) values (
      new.id,
      new.name_en,
      old.current_rate,
      new.current_rate,
      actor_email,
      now()
    );

    -- Also refresh `shop_settings.rates_last_updated` automatically
    update public.shop_settings
    set rates_last_updated = now()
    where id = 1;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_products_rate_history on public.products;
create trigger trg_products_rate_history
  after update of current_rate on public.products
  for each row execute function public.log_product_rate_change();

-- ============================================================================
-- STRICT ROW LEVEL SECURITY (RLS) ON EVERY TABLE
-- ============================================================================
alter table public.products enable row level security;
alter table public.rate_history enable row level security;
alter table public.chatbot_options enable row level security;
alter table public.shop_settings enable row level security;
alter table public.analytics_events enable row level security;
alter table public.admin_audit_logs enable row level security;

-- ---- products: Public READ-ONLY; Admin FULL ACCESS ----
drop policy if exists "products_public_read" on public.products;
create policy "products_public_read"
  on public.products for select
  to anon, authenticated
  using (true);

drop policy if exists "products_admin_insert" on public.products;
create policy "products_admin_insert"
  on public.products for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "products_admin_update" on public.products;
create policy "products_admin_update"
  on public.products for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "products_admin_delete" on public.products;
create policy "products_admin_delete"
  on public.products for delete
  to authenticated
  using (public.is_admin());

-- ---- chatbot_options: Public READ-ONLY; Admin FULL ACCESS ----
drop policy if exists "chatbot_public_read" on public.chatbot_options;
create policy "chatbot_public_read"
  on public.chatbot_options for select
  to anon, authenticated
  using (true);

drop policy if exists "chatbot_admin_insert" on public.chatbot_options;
create policy "chatbot_admin_insert"
  on public.chatbot_options for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "chatbot_admin_update" on public.chatbot_options;
create policy "chatbot_admin_update"
  on public.chatbot_options for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "chatbot_admin_delete" on public.chatbot_options;
create policy "chatbot_admin_delete"
  on public.chatbot_options for delete
  to authenticated
  using (public.is_admin());

-- ---- shop_settings: Public READ-ONLY; Admin FULL ACCESS ----
drop policy if exists "settings_public_read" on public.shop_settings;
create policy "settings_public_read"
  on public.shop_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "settings_admin_insert" on public.shop_settings;
create policy "settings_admin_insert"
  on public.shop_settings for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "settings_admin_update" on public.shop_settings;
create policy "settings_admin_update"
  on public.shop_settings for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "settings_admin_delete" on public.shop_settings;
create policy "settings_admin_delete"
  on public.shop_settings for delete
  to authenticated
  using (public.is_admin());

-- ---- analytics_events: Public INSERT-ONLY; Admin READ & DELETE ----
drop policy if exists "analytics_public_insert" on public.analytics_events;
create policy "analytics_public_insert"
  on public.analytics_events for insert
  to anon, authenticated
  with check (
    event_type in (
      'page_view',
      'product_view',
      'chatbot_click',
      'preorder_click',
      'call_click',
      'whatsapp_click'
    )
    and char_length(target_name) <= 120
  );

drop policy if exists "analytics_admin_read" on public.analytics_events;
create policy "analytics_admin_read"
  on public.analytics_events for select
  to authenticated
  using (public.is_admin());

drop policy if exists "analytics_admin_delete" on public.analytics_events;
create policy "analytics_admin_delete"
  on public.analytics_events for delete
  to authenticated
  using (public.is_admin());

-- ---- rate_history: Admin READ-ONLY (writes happen via SECURITY DEFINER trigger) ----
drop policy if exists "rate_history_admin_read" on public.rate_history;
create policy "rate_history_admin_read"
  on public.rate_history for select
  to authenticated
  using (public.is_admin());

-- ---- admin_audit_logs: Admin READ & INSERT ONLY ----
drop policy if exists "audit_logs_admin_read" on public.admin_audit_logs;
create policy "audit_logs_admin_read"
  on public.admin_audit_logs for select
  to authenticated
  using (public.is_admin());

drop policy if exists "audit_logs_admin_insert" on public.admin_audit_logs;
create policy "audit_logs_admin_insert"
  on public.admin_audit_logs for insert
  to authenticated
  with check (public.is_admin());
