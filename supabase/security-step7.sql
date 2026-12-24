-- ============================================================================
-- S.R.S Thavudu Mill — Step 7 Security Migration (Additive; keeps Steps 1–6)
-- ----------------------------------------------------------------------------
-- INSTRUCTIONS:
-- 1. Replace 'OWNER_ADMIN_EMAIL@EXAMPLE.COM' below with your SINGLE authorized
--    Admin email address (same one used in supabase/schema.sql).
-- 2. Paste into Supabase Dashboard -> SQL Editor -> Run.
-- ============================================================================

-- 1. Server-side Failed Login Lockout State (Singleton row id = 1)
-- RLS is ENABLED with NO public/anon/authenticated policies:
-- ONLY the Supabase Edge Function using `service_role` can read or write it.
create table if not exists public.admin_security_state (
  id integer primary key default 1 check (id = 1),
  failed_attempts integer not null default 0 check (failed_attempts >= 0),
  locked_until timestamptz null,
  last_failed_at timestamptz null,
  last_success_at timestamptz null,
  updated_at timestamptz not null default now()
);

insert into public.admin_security_state (id, failed_attempts)
values (1, 0)
on conflict (id) do nothing;

alter table public.admin_security_state enable row level security;

-- Explicitly revoke direct client access (Edge Function uses service_role)
revoke all on table public.admin_security_state from anon, authenticated;

-- 2. Extend `admin_audit_logs.event_type` to also allow lockout & session revoke
alter table public.admin_audit_logs
  drop constraint if exists admin_audit_logs_event_type_check;

alter table public.admin_audit_logs
  add constraint admin_audit_logs_event_type_check
  check (
    event_type in (
      'login_success',
      'login_failed',
      'account_locked',
      'logout',
      'sessions_revoked',
      'password_change',
      'rate_update'
    )
  );

-- 3. Strict MFA-Verified Admin Helper (Requires JWT email MATCH + AAL2 OTP!)
-- Use `public.is_admin_mfa()` in Step 8 CRUD policies so password-only (aal1)
-- tokens can NEVER read or modify protected Admin tables.
create or replace function public.is_admin_mfa()
returns boolean
language sql
stable
security invoker
set search_path = public
as $$
  select
    auth.role() = 'authenticated'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = lower('OWNER_ADMIN_EMAIL@EXAMPLE.COM')
    and coalesce(auth.jwt() ->> 'aal', '') = 'aal2';
$$;

-- Upgrade admin-only policies on existing tables to require MFA (aal2)
-- Public read-only access on products, chatbot_options, shop_settings stays intact!
drop policy if exists "products_admin_insert" on public.products;
create policy "products_admin_insert"
  on public.products for insert to authenticated
  with check (public.is_admin_mfa());

drop policy if exists "products_admin_update" on public.products;
create policy "products_admin_update"
  on public.products for update to authenticated
  using (public.is_admin_mfa()) with check (public.is_admin_mfa());

drop policy if exists "products_admin_delete" on public.products;
create policy "products_admin_delete"
  on public.products for delete to authenticated
  using (public.is_admin_mfa());

drop policy if exists "chatbot_admin_insert" on public.chatbot_options;
create policy "chatbot_admin_insert"
  on public.chatbot_options for insert to authenticated
  with check (public.is_admin_mfa());

drop policy if exists "chatbot_admin_update" on public.chatbot_options;
create policy "chatbot_admin_update"
  on public.chatbot_options for update to authenticated
  using (public.is_admin_mfa()) with check (public.is_admin_mfa());

drop policy if exists "chatbot_admin_delete" on public.chatbot_options;
create policy "chatbot_admin_delete"
  on public.chatbot_options for delete to authenticated
  using (public.is_admin_mfa());

drop policy if exists "settings_admin_insert" on public.shop_settings;
create policy "settings_admin_insert"
  on public.shop_settings for insert to authenticated
  with check (public.is_admin_mfa());

drop policy if exists "settings_admin_update" on public.shop_settings;
create policy "settings_admin_update"
  on public.shop_settings for update to authenticated
  using (public.is_admin_mfa()) with check (public.is_admin_mfa());

drop policy if exists "settings_admin_delete" on public.shop_settings;
create policy "settings_admin_delete"
  on public.shop_settings for delete to authenticated
  using (public.is_admin_mfa());

drop policy if exists "rate_history_admin_read" on public.rate_history;
create policy "rate_history_admin_read"
  on public.rate_history for select to authenticated
  using (public.is_admin_mfa());

drop policy if exists "analytics_admin_read" on public.analytics_events;
create policy "analytics_admin_read"
  on public.analytics_events for select to authenticated
  using (public.is_admin_mfa());

drop policy if exists "analytics_admin_delete" on public.analytics_events;
create policy "analytics_admin_delete"
  on public.analytics_events for delete to authenticated
  using (public.is_admin_mfa());

drop policy if exists "audit_logs_admin_read" on public.admin_audit_logs;
create policy "audit_logs_admin_read"
  on public.admin_audit_logs for select to authenticated
  using (public.is_admin_mfa());

drop policy if exists "audit_logs_admin_insert" on public.admin_audit_logs;
create policy "audit_logs_admin_insert"
  on public.admin_audit_logs for insert to authenticated
  with check (public.is_admin_mfa());
