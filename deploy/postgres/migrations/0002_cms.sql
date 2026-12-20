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
