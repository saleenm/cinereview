-- Extend public.movies so it can hold the complete CineReview movie records.
--   data      : the full Movie object (all 8 languages, ratings, pros/cons...)
--   card      : light subset used by listing pages (no long texts)
--   position  : original order in the legacy file (newest = highest)
--   legacy_id : the string id used by the legacy file / blog posts
alter table public.movies
  add column if not exists legacy_id text,
  add column if not exists position int,
  add column if not exists card jsonb,
  add column if not exists data jsonb;

create unique index if not exists movies_legacy_id_key on public.movies (legacy_id);
create index if not exists movies_position_idx on public.movies (position);

-- Keep updated_at fresh on every update.
create or replace function public.movies_touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists movies_touch_updated_at on public.movies;
create trigger movies_touch_updated_at before update on public.movies
  for each row execute function public.movies_touch_updated_at();
