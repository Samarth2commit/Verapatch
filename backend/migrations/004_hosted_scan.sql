-- One active controlled scan; deduplicate requests and publish completed evidence atomically.
begin;
create table public.verapatch_scan_jobs (
  id uuid primary key default gen_random_uuid(),
  subject uuid not null references public.verapatch_operator_allowlist(subject),
  request_key text not null check (length(request_key) between 8 and 128),
  status text not null check (status in ('RUNNING', 'COMPLETED', 'FAILED', 'INTERRUPTED')),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  unique(subject, request_key)
);
create unique index verapatch_one_active_scan on public.verapatch_scan_jobs ((true)) where status = 'RUNNING';
alter table public.verapatch_scan_jobs enable row level security;
revoke all on public.verapatch_scan_jobs from public, anon, authenticated, service_role;

create function public.verapatch_begin_scan(p_subject uuid, p_key text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare job public.verapatch_scan_jobs;
begin
  if not exists (select 1 from public.verapatch_operator_allowlist where subject = p_subject and enabled) then
    raise exception 'operator not approved';
  end if;
  update public.verapatch_scan_jobs set status = 'INTERRUPTED', finished_at = now()
    where status = 'RUNNING' and started_at < now() - interval '4 minutes';
  select * into job from public.verapatch_scan_jobs where subject = p_subject and request_key = p_key;
  if found then return jsonb_build_object('id', job.id, 'status', job.status, 'created', false); end if;
  begin
    insert into public.verapatch_scan_jobs(subject, request_key, status) values (p_subject, p_key, 'RUNNING') returning * into job;
  exception when unique_violation then
    select * into job from public.verapatch_scan_jobs where subject = p_subject and request_key = p_key;
    if found then return jsonb_build_object('id', job.id, 'status', job.status, 'created', false); end if;
    return jsonb_build_object('status', 'BUSY', 'created', false);
  end;
  return jsonb_build_object('id', job.id, 'status', job.status, 'created', true);
end $$;

create function public.verapatch_finish_scan(p_id uuid, p_subject uuid, p_snapshot jsonb) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  update public.verapatch_scan_jobs set status = case when p_snapshot is null then 'FAILED' else 'COMPLETED' end,
    finished_at = now() where id = p_id and subject = p_subject and status = 'RUNNING';
  if not found then return false; end if;
  if p_snapshot is not null then
    insert into public.verapatch_public_snapshot(id, snapshot, updated_at) values ('demo', p_snapshot, now())
      on conflict(id) do update set snapshot = excluded.snapshot, updated_at = excluded.updated_at;
  end if;
  return true;
end $$;
revoke all on function public.verapatch_begin_scan(uuid, text) from public, anon, authenticated;
revoke all on function public.verapatch_finish_scan(uuid, uuid, jsonb) from public, anon, authenticated;
grant execute on function public.verapatch_begin_scan(uuid, text) to service_role;
grant execute on function public.verapatch_finish_scan(uuid, uuid, jsonb) to service_role;
commit;
