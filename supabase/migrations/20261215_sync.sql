create table public.atlas_sync (
 vault text primary key check (vault ~ '^[0-9a-f]{64}$'),
 revision uuid not null default gen_random_uuid(),
 payload text not null check (length(payload) between 38 and 1000000)
);
alter table public.atlas_sync enable row level security;
revoke all on public.atlas_sync from public, anon, authenticated;
grant select,insert,update(payload,revision) on public.atlas_sync to anon;
create policy vault_access on public.atlas_sync for all to anon
using (vault = (select encode(sha256(convert_to(substring(current_setting('request.headers',true)::json->>'x-client-info' from '^viceatlas/([0-9a-f]{64})$'),'UTF8')),'hex')));

