-- Map view: cached coordinates for pipeline companies.
-- Kept out of public.prospects so a geocode never bumps updated_at or fires record triggers.
-- Filled lazily by the Pipeline map (and scripts/geocode-prospects.mjs for a bulk backfill).

create table if not exists public.prospect_geocodes (
  prospect_id uuid primary key references public.prospects(id) on delete cascade,
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  precision text not null check (precision in ('address', 'city', 'state')),
  -- Fingerprint of street|city|state|zip|country when looked up; a mismatch means re-geocode.
  address_key text not null,
  source text not null default 'nominatim',
  geocoded_at timestamptz not null default now()
);

comment on table public.prospect_geocodes is
  'Map coordinates for prospects (Pipeline > Map). Derived data; safe to truncate.';

alter table public.prospect_geocodes enable row level security;

-- Same audience as public.prospects: any signed-in user.
create policy "Authenticated users can read prospect geocodes"
  on public.prospect_geocodes for select to authenticated using (true);
create policy "Authenticated users can insert prospect geocodes"
  on public.prospect_geocodes for insert to authenticated with check (true);
create policy "Authenticated users can update prospect geocodes"
  on public.prospect_geocodes for update to authenticated using (true) with check (true);
