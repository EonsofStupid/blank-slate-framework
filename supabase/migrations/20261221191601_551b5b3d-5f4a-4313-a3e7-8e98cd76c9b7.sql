-- A single reservation makes first-admin claims safe across concurrent server processes.
-- Existing sites keep their current roles; the earliest role holder reserves ownership.
create table cl_owner (
  id integer primary key default 1 check (id = 1),
  user_id uuid not null
);

insert into cl_owner (id, user_id)
select 1, user_id from cl_user_roles order by created_at, user_id limit 1;

-- Only the verified server may reserve ownership; no client policy exposes this row.
revoke all on public.cl_owner from anon, authenticated;
grant all on public.cl_owner to service_role;
alter table public.cl_owner enable row level security;
