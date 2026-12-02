create extension if not exists pgcrypto;

create table if not exists public.providers (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 150),
  description text,
  location text,
  website text,
  contact_email text,
  contact_phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.providers (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 180),
  description text,
  course_type text not null,
  schedule text,
  format text not null check (format in ('online', 'in-person', 'hybrid')),
  location text,
  duration_weeks integer check (duration_weeks is null or duration_weeks > 0),
  price numeric(12, 2) check (price is null or price >= 0),
  currency text not null default 'GBP' check (currency ~ '^[A-Z]{3}$'),
  status text not null default 'draft'
    check (status in ('draft', 'pending_review', 'published', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.course_moderation (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  reviewer_id uuid not null references auth.users (id),
  decision text not null check (decision in ('approved', 'rejected')),
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists courses_public_listing_idx
  on public.courses (status, created_at desc);
create index if not exists courses_provider_idx
  on public.courses (provider_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists providers_set_updated_at on public.providers;
create trigger providers_set_updated_at
before update on public.providers
for each row execute function public.set_updated_at();

drop trigger if exists courses_set_updated_at on public.courses;
create trigger courses_set_updated_at
before update on public.courses
for each row execute function public.set_updated_at();

alter table public.providers enable row level security;
alter table public.courses enable row level security;
alter table public.course_moderation enable row level security;

revoke all on table public.providers from public, anon, authenticated;
grant select (
  id,
  owner_id,
  name,
  description,
  location,
  website,
  contact_email,
  created_at,
  updated_at
) on table public.providers to anon, authenticated;
grant insert (owner_id, name, description, location, website, contact_email, contact_phone)
  on table public.providers to authenticated;
grant update (name, description, location, website, contact_email, contact_phone)
  on table public.providers to authenticated;

drop policy if exists "Providers are publicly readable" on public.providers;
create policy "Providers are publicly readable"
  on public.providers for select
  using (true);

drop policy if exists "Owners can create their provider profile" on public.providers;
create policy "Owners can create their provider profile"
  on public.providers for insert to authenticated
  with check (owner_id = (select auth.uid()));

drop policy if exists "Owners can update their provider profile" on public.providers;
create policy "Owners can update their provider profile"
  on public.providers for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

grant select (
  id,
  provider_id,
  title,
  description,
  course_type,
  schedule,
  format,
  location,
  duration_weeks,
  price,
  currency,
  status,
  created_at,
  updated_at
) on table public.courses to anon, authenticated;
grant insert (
  provider_id,
  title,
  description,
  course_type,
  schedule,
  format,
  location,
  duration_weeks,
  price,
  currency,
  status
) on table public.courses to authenticated;
grant update (
  title,
  description,
  course_type,
  schedule,
  format,
  location,
  duration_weeks,
  price,
  currency,
  status
) on table public.courses to authenticated;
grant delete on table public.courses to authenticated;

drop policy if exists "Published courses and owner courses are readable" on public.courses;
create policy "Published courses and owner courses are readable"
  on public.courses for select
  using (
    status = 'published'
    or exists (
      select 1
      from public.providers as provider
      where provider.id = courses.provider_id
        and provider.owner_id = (select auth.uid())
    )
  );

drop policy if exists "Owners can create courses for their provider" on public.courses;
create policy "Owners can create courses for their provider"
  on public.courses for insert to authenticated
  with check (
    status in ('draft', 'pending_review')
    and exists (
      select 1
      from public.providers as provider
      where provider.id = courses.provider_id
        and provider.owner_id = (select auth.uid())
    )
  );

drop policy if exists "Owners can update their courses" on public.courses;
create policy "Owners can update their courses"
  on public.courses for update to authenticated
  using (
    exists (
      select 1
      from public.providers as provider
      where provider.id = courses.provider_id
        and provider.owner_id = (select auth.uid())
    )
  )
  with check (
    status in ('draft', 'pending_review')
    and exists (
      select 1
      from public.providers as provider
      where provider.id = courses.provider_id
        and provider.owner_id = (select auth.uid())
    )
  );

drop policy if exists "Owners can delete their courses" on public.courses;
create policy "Owners can delete their courses"
  on public.courses for delete to authenticated
  using (
    exists (
      select 1
      from public.providers as provider
      where provider.id = courses.provider_id
        and provider.owner_id = (select auth.uid())
    )
  );

revoke all on table public.course_moderation from public, anon, authenticated;
grant select, insert, update on table public.course_moderation to authenticated;

drop policy if exists "Administrators can manage course moderation" on public.course_moderation;
create policy "Administrators can manage course moderation"
  on public.course_moderation for all to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'administrator')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'administrator');

create or replace function public.get_my_provider_phone()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select provider.contact_phone
  from public.providers as provider
  where provider.owner_id = auth.uid()
  limit 1
$$;

revoke execute on function public.get_my_provider_phone() from public, anon;
grant execute on function public.get_my_provider_phone() to authenticated;
