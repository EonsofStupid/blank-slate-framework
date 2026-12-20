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

