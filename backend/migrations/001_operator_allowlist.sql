-- Server-managed operator access. Apply only to the project's Supabase DB.
-- No browser role receives table access or a policy for these records.
begin;

create table public.verapatch_operator_allowlist (
  subject uuid primary key references auth.users(id) on delete cascade,
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.verapatch_operator_allowlist enable row level security;
revoke all on table public.verapatch_operator_allowlist from public, anon, authenticated, service_role;
grant select on table public.verapatch_operator_allowlist to service_role;

commit;
