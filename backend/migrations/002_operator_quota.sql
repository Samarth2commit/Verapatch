-- Small, durable operator-action quota. No anonymous access to rows or RPC.
-- This does not replace durable job idempotency or external-provider budgets.
begin;

create table public.verapatch_operator_quota (
  subject uuid not null references public.verapatch_operator_allowlist(subject) on delete cascade,
  window_start timestamptz not null,
  used integer not null check (used > 0),
  primary key (subject, window_start)
);

alter table public.verapatch_operator_quota enable row level security;
revoke all on table public.verapatch_operator_quota from public, anon, authenticated, service_role;

create function public.verapatch_consume_operator_quota(p_subject uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_window timestamptz := pg_catalog.date_trunc('minute', pg_catalog.now());
  accepted integer;
begin
  if not exists (
    select 1 from public.verapatch_operator_allowlist
    where subject = p_subject and enabled = true
  ) then
    return false;
  end if;

  insert into public.verapatch_operator_quota (subject, window_start, used)
  values (p_subject, current_window, 1)
  on conflict (subject, window_start) do update
    set used = verapatch_operator_quota.used + 1
    where verapatch_operator_quota.used < 5
  returning used into accepted;

  return accepted is not null;
end;
$$;

revoke all on function public.verapatch_consume_operator_quota(uuid)
  from public, anon, authenticated, service_role;
grant execute on function public.verapatch_consume_operator_quota(uuid) to service_role;

commit;
