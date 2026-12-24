-- ============================================================================
-- S.R.S Thavudu Mill — Step 8 Supabase Storage Bucket (`product-images`)
-- ----------------------------------------------------------------------------
-- Enables secure product image uploads directly from the Admin Dashboard.
-- Public users can ONLY view images. Upload / update / delete requires
-- `public.is_admin_mfa()` (authorized Admin email + verified AAL2 OTP).
-- ============================================================================

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

-- Public read-only access to product images
drop policy if exists "product_images_public_read" on storage.objects;
create policy "product_images_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'product-images');

-- MFA-verified Admin upload access
drop policy if exists "product_images_admin_insert" on storage.objects;
create policy "product_images_admin_insert"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'product-images' and public.is_admin_mfa());

-- MFA-verified Admin overwrite/update access
drop policy if exists "product_images_admin_update" on storage.objects;
create policy "product_images_admin_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'product-images' and public.is_admin_mfa())
  with check (bucket_id = 'product-images' and public.is_admin_mfa());

-- MFA-verified Admin delete access
drop policy if exists "product_images_admin_delete" on storage.objects;
create policy "product_images_admin_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'product-images' and public.is_admin_mfa());
