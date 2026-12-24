-- Portfolio CMS schema, admin authorization, mandatory AAL2 writes, and media storage.

create table if not exists public.portfolio_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.portfolio_admins enable row level security;
grant select on public.portfolio_admins to authenticated;

create or replace function public.is_portfolio_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.portfolio_admins
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_portfolio_admin() from public;
grant execute on function public.is_portfolio_admin() to authenticated;

drop policy if exists "Admins can read their membership" on public.portfolio_admins;
create policy "Admins can read their membership"
on public.portfolio_admins for select
to authenticated
using (user_id = (select auth.uid()));

create table if not exists public.site_content (
  id text primary key default 'main',
  content jsonb not null default '{}'::jsonb,
  published_content jsonb,
  published boolean not null default false,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null,
  constraint singleton_content check (id = 'main')
);

alter table public.site_content enable row level security;
revoke all on public.site_content from anon;
grant select, insert, update on public.site_content to authenticated;

drop policy if exists "Anyone can read published content" on public.site_content;

create or replace function public.get_published_portfolio()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select published_content from public.site_content
  where id = 'main' and published;
$$;

revoke all on function public.get_published_portfolio() from public;
grant execute on function public.get_published_portfolio() to anon, authenticated;

drop policy if exists "AAL2 admins can read drafts" on public.site_content;
create policy "AAL2 admins can read drafts"
on public.site_content for select
to authenticated
using (public.is_portfolio_admin() and (select auth.jwt()->>'aal') = 'aal2');

drop policy if exists "AAL2 admins can insert content" on public.site_content;
create policy "AAL2 admins can insert content"
on public.site_content for insert
to authenticated
with check (public.is_portfolio_admin() and (select auth.jwt()->>'aal') = 'aal2');

drop policy if exists "AAL2 admins can update content" on public.site_content;
create policy "AAL2 admins can update content"
on public.site_content for update
to authenticated
using (public.is_portfolio_admin() and (select auth.jwt()->>'aal') = 'aal2')
with check (public.is_portfolio_admin() and (select auth.jwt()->>'aal') = 'aal2');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio-media', 'portfolio-media', true, 8388608, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "AAL2 admins can upload portfolio media" on storage.objects;
create policy "AAL2 admins can upload portfolio media"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'portfolio-media'
  and public.is_portfolio_admin()
  and (select auth.jwt()->>'aal') = 'aal2'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists "AAL2 admins can update portfolio media" on storage.objects;
create policy "AAL2 admins can update portfolio media"
on storage.objects for update
to authenticated
using (bucket_id = 'portfolio-media' and public.is_portfolio_admin() and (select auth.jwt()->>'aal') = 'aal2')
with check (bucket_id = 'portfolio-media' and public.is_portfolio_admin() and (select auth.jwt()->>'aal') = 'aal2');

drop policy if exists "AAL2 admins can delete portfolio media" on storage.objects;
create policy "AAL2 admins can delete portfolio media"
on storage.objects for delete
to authenticated
using (bucket_id = 'portfolio-media' and public.is_portfolio_admin() and (select auth.jwt()->>'aal') = 'aal2');
