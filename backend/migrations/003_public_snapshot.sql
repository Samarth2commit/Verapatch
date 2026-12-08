-- Curated projection only. No anonymous database access or browser writes.
create table if not exists public.verapatch_public_snapshot (
    id text primary key check (id = 'demo'),
    snapshot jsonb not null,
    updated_at timestamptz not null default now()
);
alter table public.verapatch_public_snapshot enable row level security;
revoke all on public.verapatch_public_snapshot from public, anon, authenticated;
grant select, insert, update on public.verapatch_public_snapshot to service_role;
