-- Kadr: initial schema, security and storage.
-- Run once in Supabase > SQL Editor (or `supabase db push`).
-- Every table has Row Level Security. Tables are not exposed to the Data API
-- automatically on this project, so access is granted explicitly below.

create extension if not exists vector with schema extensions;

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------------------------------------------------------------------------
-- profiles: one row per account
-- ---------------------------------------------------------------------------

create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  role        text not null default 'client' check (role in ('client', 'photographer', 'admin')),
  full_name   text check (char_length(full_name) <= 120),
  avatar_url  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- Defined after profiles exists. SECURITY DEFINER avoids recursive RLS checks.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- New sign-ups get a profile. Only 'client' or 'photographer' can be chosen;
-- nobody can make themselves admin.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  requested text := new.raw_user_meta_data ->> 'role';
begin
  insert into public.profiles (id, role, full_name)
  values (
    new.id,
    case when requested = 'photographer' then 'photographer' else 'client' end,
    left(new.raw_user_meta_data ->> 'full_name', 120)
  );
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Signed-in users can't change their own role. (SQL Editor / service role,
-- where auth.uid() is null, can — that's how the first admin is created.)
create or replace function public.guard_profile_role()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.role is distinct from old.role and auth.uid() is not null and not public.is_admin() then
    raise exception 'Only an admin can change roles';
  end if;
  return new;
end $$;

create trigger profiles_guard_role before update on public.profiles
  for each row execute function public.guard_profile_role();

-- ---------------------------------------------------------------------------
-- categories
-- ---------------------------------------------------------------------------

create table public.categories (
  slug   text primary key check (slug ~ '^[a-z-]+$'),
  label  text not null
);

insert into public.categories (slug, label) values
  ('wedding', 'Wedding'),
  ('couple', 'Couple'),
  ('portrait', 'Portrait'),
  ('editorial', 'Editorial & fashion'),
  ('street', 'Street'),
  ('documentary', 'Documentary'),
  ('lifestyle', 'Lifestyle'),
  ('commercial', 'Commercial'),
  ('family', 'Family'),
  ('event', 'Event');

-- ---------------------------------------------------------------------------
-- photographer_profiles: the public "shop window"
-- ---------------------------------------------------------------------------

create table public.photographer_profiles (
  id              uuid primary key references public.profiles (id) on delete cascade,
  slug            text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 60),
  display_name    text not null check (char_length(display_name) between 2 and 80),
  tagline         text check (char_length(tagline) <= 90),
  bio             text check (char_length(bio) <= 2000),
  district        text check (district in ('Sabail', 'Nasimi', 'Yasamal', 'Narimanov', 'Khatai', 'Nizami', 'Absheron')),
  travels         boolean not null default false,
  price_from      integer check (price_from >= 0),
  price_unit      text not null default 'session' check (price_unit in ('session', 'hour')),
  languages       text[] not null default '{}',
  years_active    smallint check (years_active between 0 and 70),
  response_hours  smallint check (response_hours between 0 and 720),
  instagram       text check (instagram ~ '^[A-Za-z0-9._]{1,30}$'),
  cover_image_id  uuid,
  status          text not null default 'pending' check (status in ('pending', 'active', 'suspended')),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create trigger photographer_profiles_updated_at before update on public.photographer_profiles
  for each row execute function public.set_updated_at();

-- Only admins change status (pending → active → suspended).
create or replace function public.guard_photographer_status()
returns trigger language plpgsql set search_path = '' as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if tg_op = 'INSERT' then
      new.status := 'pending';
    elsif new.status is distinct from old.status then
      raise exception 'Only an admin can change a photographer''s status';
    end if;
  end if;
  return new;
end $$;

create trigger photographer_profiles_guard_status
  before insert or update on public.photographer_profiles
  for each row execute function public.guard_photographer_status();

create table public.photographer_categories (
  photographer_id  uuid not null references public.photographer_profiles (id) on delete cascade,
  category_slug    text not null references public.categories (slug) on update cascade,
  primary key (photographer_id, category_slug)
);

-- ---------------------------------------------------------------------------
-- portfolio_images + metadata + embeddings
-- ---------------------------------------------------------------------------

create table public.portfolio_images (
  id               uuid primary key default gen_random_uuid(),
  photographer_id  uuid not null references public.photographer_profiles (id) on delete cascade,
  storage_path     text not null unique,
  category_slug    text references public.categories (slug) on update cascade,
  alt              text check (char_length(alt) <= 200),
  width            integer check (width > 0),
  height           integer check (height > 0),
  status           text not null default 'pending' check (status in ('pending', 'approved', 'removed')),
  sort_order       integer not null default 0,
  created_at       timestamptz not null default now()
);

create index portfolio_images_photographer_idx on public.portfolio_images (photographer_id, sort_order);
create index portfolio_images_status_idx on public.portfolio_images (status);

alter table public.photographer_profiles
  add constraint photographer_profiles_cover_fk
  foreign key (cover_image_id) references public.portfolio_images (id) on delete set null;

-- Moderation: new uploads start as pending; only admins approve or remove.
create or replace function public.guard_image_status()
returns trigger language plpgsql set search_path = '' as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if tg_op = 'INSERT' then
      new.status := 'pending';
    elsif new.status is distinct from old.status then
      raise exception 'Only an admin can moderate images';
    end if;
  end if;
  return new;
end $$;

create trigger portfolio_images_guard_status
  before insert or update on public.portfolio_images
  for each row execute function public.guard_image_status();

create table public.image_metadata (
  image_id     uuid primary key references public.portfolio_images (id) on delete cascade,
  description  text check (char_length(description) <= 1000),
  -- {"lighting": [...], "palette": [...], "mood": [...], "composition": [...], "setting": [...], "subject": [...]}
  attributes   jsonb not null default '{}'::jsonb check (jsonb_typeof(attributes) = 'object'),
  source       text not null default 'manual' check (source in ('ai', 'edited', 'manual')),
  ai_model     text,
  approved_at  timestamptz,
  updated_at   timestamptz not null default now()
);

create index image_metadata_attributes_idx on public.image_metadata using gin (attributes);

create trigger image_metadata_updated_at before update on public.image_metadata
  for each row execute function public.set_updated_at();

-- Phase 3: CLIP-style embeddings (512 dimensions, e.g. ViT-B/32).
-- Written and read only on the server with the secret key; no client access.
create table public.image_embeddings (
  image_id    uuid primary key references public.portfolio_images (id) on delete cascade,
  model       text not null,
  embedding   extensions.vector(512) not null,
  created_at  timestamptz not null default now()
);

create index image_embeddings_hnsw_idx on public.image_embeddings
  using hnsw (embedding extensions.vector_cosine_ops);

-- ---------------------------------------------------------------------------
-- Client activity
-- ---------------------------------------------------------------------------

create table public.favorites (
  client_id        uuid not null references public.profiles (id) on delete cascade,
  photographer_id  uuid not null references public.photographer_profiles (id) on delete cascade,
  created_at       timestamptz not null default now(),
  primary key (client_id, photographer_id)
);

create table public.inquiries (
  id               uuid primary key default gen_random_uuid(),
  photographer_id  uuid not null references public.photographer_profiles (id) on delete cascade,
  client_id        uuid references public.profiles (id) on delete set null,
  client_name      text not null check (char_length(client_name) between 2 and 120),
  client_email     text not null check (client_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$'),
  shoot_type       text references public.categories (slug) on update cascade,
  preferred_date   date,
  message          text not null check (char_length(message) between 20 and 1500),
  status           text not null default 'new' check (status in ('new', 'replied', 'archived')),
  created_at       timestamptz not null default now()
);

create index inquiries_photographer_idx on public.inquiries (photographer_id, created_at desc);

create table public.reports (
  id           uuid primary key default gen_random_uuid(),
  reporter_id  uuid references public.profiles (id) on delete set null,
  target_type  text not null check (target_type in ('image', 'profile')),
  target_id    uuid not null,
  reason       text not null check (char_length(reason) between 5 and 1000),
  status       text not null default 'open' check (status in ('open', 'resolved', 'dismissed')),
  resolved_by  uuid references public.profiles (id) on delete set null,
  created_at   timestamptz not null default now()
);

create table public.search_history (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid references public.profiles (id) on delete set null,
  mode          text not null check (mode in ('text', 'image')),
  query_text    text check (char_length(query_text) <= 500),
  filters       jsonb not null default '{}'::jsonb,
  result_count  integer,
  created_at    timestamptz not null default now()
);

create index search_history_created_idx on public.search_history (created_at desc);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.profiles                enable row level security;
alter table public.categories              enable row level security;
alter table public.photographer_profiles   enable row level security;
alter table public.photographer_categories enable row level security;
alter table public.portfolio_images        enable row level security;
alter table public.image_metadata          enable row level security;
alter table public.image_embeddings        enable row level security;
alter table public.favorites               enable row level security;
alter table public.inquiries               enable row level security;
alter table public.reports                 enable row level security;
alter table public.search_history          enable row level security;

-- profiles: private to the owner (public names live on photographer_profiles)
create policy "profiles: read own or admin" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());
create policy "profiles: update own or admin" on public.profiles
  for update to authenticated using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

-- categories: public list
create policy "categories: anyone can read" on public.categories
  for select to anon, authenticated using (true);

-- photographer_profiles
create policy "photographers: read active, own or admin" on public.photographer_profiles
  for select to anon, authenticated
  using (status = 'active' or id = auth.uid() or public.is_admin());
create policy "photographers: create own" on public.photographer_profiles
  for insert to authenticated
  with check (
    id = auth.uid()
    and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'photographer')
  );
create policy "photographers: update own or admin" on public.photographer_profiles
  for update to authenticated
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());
create policy "photographers: admin delete" on public.photographer_profiles
  for delete to authenticated using (public.is_admin());

-- photographer_categories
create policy "photographer categories: read visible" on public.photographer_categories
  for select to anon, authenticated
  using (exists (select 1 from public.photographer_profiles pp where pp.id = photographer_id));
create policy "photographer categories: manage own" on public.photographer_categories
  for all to authenticated
  using (photographer_id = auth.uid() or public.is_admin())
  with check (photographer_id = auth.uid() or public.is_admin());

-- portfolio_images: public sees approved images of active photographers
create policy "images: read approved, own or admin" on public.portfolio_images
  for select to anon, authenticated
  using (
    (status = 'approved' and exists (
      select 1 from public.photographer_profiles pp where pp.id = photographer_id and pp.status = 'active'))
    or photographer_id = auth.uid()
    or public.is_admin()
  );
create policy "images: upload own" on public.portfolio_images
  for insert to authenticated
  with check (photographer_id = auth.uid() and storage_path like auth.uid()::text || '/%');
create policy "images: update own or admin" on public.portfolio_images
  for update to authenticated
  using (photographer_id = auth.uid() or public.is_admin())
  with check (photographer_id = auth.uid() or public.is_admin());
create policy "images: delete own or admin" on public.portfolio_images
  for delete to authenticated using (photographer_id = auth.uid() or public.is_admin());

-- image_metadata follows the visibility of its image
create policy "metadata: read with image" on public.image_metadata
  for select to anon, authenticated
  using (exists (select 1 from public.portfolio_images i where i.id = image_id));
create policy "metadata: manage own or admin" on public.image_metadata
  for all to authenticated
  using (exists (select 1 from public.portfolio_images i where i.id = image_id
                 and (i.photographer_id = auth.uid() or public.is_admin())))
  with check (exists (select 1 from public.portfolio_images i where i.id = image_id
                      and (i.photographer_id = auth.uid() or public.is_admin())));

-- image_embeddings: no policies on purpose → only the server (secret key) can use it.

-- favorites: each client manages their own list
create policy "favorites: read own" on public.favorites
  for select to authenticated using (client_id = auth.uid());
create policy "favorites: add own" on public.favorites
  for insert to authenticated with check (client_id = auth.uid());
create policy "favorites: remove own" on public.favorites
  for delete to authenticated using (client_id = auth.uid());

-- inquiries: signed-in clients send; the photographer and the sender can read
create policy "inquiries: send to active photographer" on public.inquiries
  for insert to authenticated
  with check (
    client_id = auth.uid()
    and status = 'new'
    and exists (select 1 from public.photographer_profiles pp where pp.id = photographer_id and pp.status = 'active')
  );
create policy "inquiries: read as photographer, sender or admin" on public.inquiries
  for select to authenticated
  using (photographer_id = auth.uid() or client_id = auth.uid() or public.is_admin());
create policy "inquiries: photographer updates status" on public.inquiries
  for update to authenticated
  using (photographer_id = auth.uid() or public.is_admin())
  with check (photographer_id = auth.uid() or public.is_admin());

-- reports
create policy "reports: file own" on public.reports
  for insert to authenticated
  with check (reporter_id = auth.uid() and status = 'open' and resolved_by is null);
create policy "reports: read own or admin" on public.reports
  for select to authenticated using (reporter_id = auth.uid() or public.is_admin());
create policy "reports: admin resolves" on public.reports
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- search_history: anyone may log a search; only admins read it
create policy "search history: log" on public.search_history
  for insert to anon, authenticated
  with check (user_id is null or user_id = auth.uid());
create policy "search history: admin reads" on public.search_history
  for select to authenticated using (public.is_admin());

-- ---------------------------------------------------------------------------
-- Data API grants (RLS above still decides which rows)
-- ---------------------------------------------------------------------------

grant usage on schema public to anon, authenticated;

grant select on public.categories, public.photographer_profiles, public.photographer_categories,
  public.portfolio_images, public.image_metadata to anon, authenticated;

grant select, update on public.profiles to authenticated;
grant insert, update, delete on public.photographer_profiles to authenticated;
grant insert, delete on public.photographer_categories to authenticated;
grant insert, update, delete on public.portfolio_images to authenticated;
grant insert, update, delete on public.image_metadata to authenticated;
grant select, insert, delete on public.favorites to authenticated;
grant select, insert, update on public.inquiries to authenticated;
grant select, insert, update on public.reports to authenticated;
grant insert on public.search_history to anon, authenticated;
grant select on public.search_history to authenticated;

grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Storage: one public bucket of web-sized portfolio images
-- Files live under "<photographer uuid>/<file>". Browser resizes to ≤2000 px
-- WebP before upload, so 5 MB is a generous ceiling and 1 GB goes a long way.
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio', 'portfolio', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "portfolio files: upload to own folder" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'portfolio' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "portfolio files: update own" on storage.objects
  for update to authenticated
  using (bucket_id = 'portfolio' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "portfolio files: delete own or admin" on storage.objects
  for delete to authenticated
  using (bucket_id = 'portfolio' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
