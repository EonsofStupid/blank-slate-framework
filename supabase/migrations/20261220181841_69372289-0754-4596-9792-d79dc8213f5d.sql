drop table if exists public.site_sections, public.site_pages, public.sites, public.templates, public.user_roles cascade;
drop function if exists public.has_role(uuid, public.app_role);
drop function if exists public.owns_page(uuid);
drop function if exists public.owns_site(uuid);
drop function if exists public.update_updated_at_column();
drop type if exists public.app_role;

-- The site's content model. One database is one site (decision 0020), so no table lists sites.
-- Plain Postgres only: no schema is named, and nothing here knows about Supabase. What a
-- Supabase database needs on top (grants and row rules) is in deploy/supabase/access.sql.
drop table if exists cl_records;

create table cl_content_types (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  plural text not null,
  created_at timestamptz not null default now()
);

create table cl_field_groups (
  id uuid primary key default gen_random_uuid(),
  content_type_id uuid not null references cl_content_types (id) on delete cascade,
  slug text not null,
  name text not null,
  position integer not null default 0,
  unique (content_type_id, slug)
);

create table cl_fields (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references cl_field_groups (id) on delete cascade,
  key text not null,
  label text not null,
  type text not null check (type in ('text', 'long_text', 'number', 'yes_no', 'choice', 'link')),
  required boolean not null default false,
  options jsonb not null default '[]'::jsonb,
  help text not null default '',
  position integer not null default 0,
  unique (group_id, key)
);

create table cl_authors (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  bio text not null default '',
  created_at timestamptz not null default now()
);

create table cl_media (
  id uuid primary key default gen_random_uuid(),
  url text not null,
  alt text not null default '',
  caption text not null default '',
  created_at timestamptz not null default now()
);

create table cl_entries (
  id uuid primary key default gen_random_uuid(),
  content_type_id uuid not null references cl_content_types (id) on delete restrict,
  slug text not null,
  title text not null,
  excerpt text not null default '',
  body text not null default '',
  status text not null default 'draft' check (status in ('draft', 'published')),
  author_id uuid references cl_authors (id) on delete set null,
  media_id uuid references cl_media (id) on delete set null,
  featured boolean not null default false,
  fields jsonb not null default '{}'::jsonb,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (content_type_id, slug)
);
create index cl_entries_listing on cl_entries (content_type_id, status, published_at desc);
create index cl_entries_author on cl_entries (author_id);
create index cl_entries_media on cl_entries (media_id);

create table cl_taxonomies (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  plural text not null,
  created_at timestamptz not null default now()
);

create table cl_terms (
  id uuid primary key default gen_random_uuid(),
  taxonomy_id uuid not null references cl_taxonomies (id) on delete cascade,
  slug text not null,
  name text not null,
  description text not null default '',
  position integer not null default 0,
  unique (taxonomy_id, slug)
);

create table cl_entry_terms (
  entry_id uuid not null references cl_entries (id) on delete cascade,
  term_id uuid not null references cl_terms (id) on delete cascade,
  primary key (entry_id, term_id)
);
create index cl_entry_terms_term on cl_entry_terms (term_id);

create table cl_menus (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null
);

create table cl_menu_items (
  id uuid primary key default gen_random_uuid(),
  menu_id uuid not null references cl_menus (id) on delete cascade,
  label text not null,
  url text not null,
  position integer not null default 0
);
create index cl_menu_items_menu on cl_menu_items (menu_id, position);

create table cl_layouts (
  id uuid primary key default gen_random_uuid(),
  page_type text not null unique check (
    page_type in ('home', 'post', 'page', 'category', 'tag', 'author', 'search', 'not-found')
  ),
  name text not null,
  sections jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table cl_settings (
  id integer primary key default 1 check (id = 1),
  site_name text not null,
  tagline text not null default '',
  footer_text text not null default '',
  posts_per_page integer not null default 10 check (posts_per_page between 1 and 50),
  updated_at timestamptz not null default now()
);

create table cl_user_roles (
  user_id uuid not null,
  role text not null check (role in ('admin', 'editor')),
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);

-- What a Supabase database needs on top of deploy/postgres/migrations/: who may reach each
-- table through the Data API. Visitors read what is published; people with a role in
-- cl_user_roles manage content; roles are written by the server only.
create or replace function public.cl_can_edit()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.cl_user_roles
    where user_id = auth.uid() and role in ('admin', 'editor')
  )
$$;
revoke execute on function public.cl_can_edit() from public, anon;
grant execute on function public.cl_can_edit() to authenticated, service_role;

do $$
declare
  t text;
begin
  foreach t in array array[
    'cl_content_types', 'cl_field_groups', 'cl_fields', 'cl_authors', 'cl_media', 'cl_entries',
    'cl_taxonomies', 'cl_terms', 'cl_entry_terms', 'cl_menus', 'cl_menu_items', 'cl_layouts',
    'cl_settings'
  ] loop
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant insert, update, delete on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('alter table public.%I enable row level security', t);
    execute format(
      'create policy "Editors manage %s" on public.%I for all to authenticated using (public.cl_can_edit()) with check (public.cl_can_edit())',
      t, t
    );
    if t not in ('cl_entries', 'cl_entry_terms') then
      execute format(
        'create policy "Anyone can read %s" on public.%I for select to anon, authenticated using (true)',
        t, t
      );
    end if;
  end loop;
end $$;

create policy "Anyone can read published cl_entries" on public.cl_entries
  for select to anon, authenticated using (status = 'published');

create policy "Anyone can read topics of published cl_entries" on public.cl_entry_terms
  for select to anon, authenticated using (
    exists (select 1 from public.cl_entries e where e.id = entry_id and e.status = 'published')
  );

grant select on public.cl_user_roles to authenticated;
grant all on public.cl_user_roles to service_role;
alter table public.cl_user_roles enable row level security;
create policy "People read their own roles" on public.cl_user_roles
  for select to authenticated using (user_id = auth.uid());