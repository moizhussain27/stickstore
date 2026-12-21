-- Orders placed per connection, so a script can't flood the store with fake COD orders.
-- Only the server (service role) reads or writes it. The IP is stored as a keyed hash, never raw.
create table if not exists public.order_attempts (
  id bigint generated always as identity primary key,
  ip_hash text not null,
  created_at timestamptz not null default now()
);

create index if not exists order_attempts_ip_time on public.order_attempts (ip_hash, created_at desc);

-- No policies: visitors and signed-in users can't read or change it.
alter table public.order_attempts enable row level security;
revoke all on public.order_attempts from anon, authenticated;

select 'order_attempts ready' as result;
