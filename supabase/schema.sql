-- Safe to run more than once. Run in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run.
-- BEFORE running: replace YOUR_EMAIL_HERE (below) with the email you will use to log in as owner.

-- 1) Who is the owner? Only this email, after 2FA, can write anything.
create or replace function public.is_owner() returns boolean
language sql stable as $$
  select coalesce(auth.jwt() ->> 'email', '') = 'bhaveshkhairnar52@gmail.com'
     and coalesce(auth.jwt() ->> 'aal', '') = 'aal2'   -- signed in with password AND authenticator code
$$;

-- 2) Resources
create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  description text not null default '',
  category text not null default 'de',
  kind text not null default 'pdf',          -- pdf | image | zip | doc | video | blog | link
  rights text not null default 'original',   -- original | third-party | link
  source_name text, source_url text,
  file_path text,                            -- path inside the private 'resources' bucket
  external_url text,                         -- YouTube / outside link
  size_bytes bigint,
  body text,                                 -- blog post text
  tags text[] not null default '{}',
  views integer not null default 0,
  downloads integer not null default 0,
  watermark boolean not null default false,  -- stamp PDFs with your copyright on download
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.daily_stats (
  resource_id uuid references public.resources(id) on delete cascade,
  day date not null default current_date,
  views integer not null default 0,
  primary key (resource_id, day)
);

alter table public.resources enable row level security;
alter table public.daily_stats enable row level security;

-- Visitors: read published rows only. Owner: everything.
drop policy if exists "public read published" on public.resources;
create policy "public read published" on public.resources for select using (published or public.is_owner());
drop policy if exists "owner insert" on public.resources;
create policy "owner insert" on public.resources for insert with check (public.is_owner());
drop policy if exists "owner update" on public.resources;
create policy "owner update" on public.resources for update using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner delete" on public.resources;
create policy "owner delete" on public.resources for delete using (public.is_owner());
drop policy if exists "owner read stats" on public.daily_stats;
create policy "owner read stats" on public.daily_stats for select using (public.is_owner());

-- 3) Counters (visitors can only call these two functions, nothing else)
create or replace function public.track_event(p_id uuid, p_kind text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from resources where id = p_id and published) then return; end if;
  if p_kind = 'view' then
    update resources set views = views + 1 where id = p_id;
    insert into daily_stats (resource_id, day, views) values (p_id, current_date, 1)
      on conflict (resource_id, day) do update set views = daily_stats.views + 1;
  elsif p_kind = 'download' then
    update resources set downloads = downloads + 1 where id = p_id;
  end if;
end $$;
grant execute on function public.track_event(uuid, text) to anon, authenticated;

create or replace function public.get_trending(n int default 6) returns setof public.resources
language sql stable as $$
  select r.* from resources r
  left join (select resource_id, sum(views) v from daily_stats where day >= current_date - 7 group by 1) s
    on s.resource_id = r.id
  where r.published
  order by coalesce(s.v, 0) desc, r.views desc
  limit n
$$;
grant execute on function public.get_trending(int) to anon, authenticated;

-- 4) File storage: private bucket, only you can upload/delete. Visitors download through the site
--    (signed, short-lived links), which is also how downloads are counted and PDFs are watermarked.
insert into storage.buckets (id, name, public, file_size_limit)
values ('resources', 'resources', false, 52428800)   -- 50 MB = Supabase free-plan max per file
on conflict (id) do nothing;

drop policy if exists "owner manages files" on storage.objects;
create policy "owner manages files" on storage.objects for all
  using (bucket_id = 'resources' and public.is_owner())
  with check (bucket_id = 'resources' and public.is_owner());
