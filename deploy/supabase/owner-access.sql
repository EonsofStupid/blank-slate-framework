-- Only the verified server may reserve ownership; no client policy exposes this row.
revoke all on public.cl_owner from anon, authenticated;
grant all on public.cl_owner to service_role;
alter table public.cl_owner enable row level security;
-- Explicitly document server-only access; client grants remain revoked.
create policy "Server reserves ownership" on public.cl_owner
  for all to service_role using (true) with check (true);
