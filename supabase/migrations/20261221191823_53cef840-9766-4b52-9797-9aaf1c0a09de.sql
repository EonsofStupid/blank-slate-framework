-- Explicitly document server-only access; client grants remain revoked.
create policy "Server reserves ownership" on public.cl_owner
  for all to service_role using (true) with check (true);
