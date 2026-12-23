-- Just Today PWA — Cloud Sync Schema
-- Migration: 001_just_today_sync.sql
--
-- Creates the per-user workout sync table with strict Row Level Security (RLS)
-- and an automatic `updated_at` timestamp trigger.

create table if not exists public.user_workout_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  preferences jsonb not null default '{"difficulty":"medium","duration":20,"location":"home","equipment":["bodyweight"]}'::jsonb,
  history jsonb not null default '{"recentExerciseIds":[],"lastCompletedDate":null,"totalPoints":0}'::jsonb,
  avatar_config jsonb not null default '{"color":"volt","headgear":"none","eyewear":"none","outfit":"none"}'::jsonb,
  owned_items jsonb not null default '{"colors":["volt"],"headgear":["none"],"eyewear":["none"],"outfits":["none"]}'::jsonb,
  today_state jsonb default null,
  updated_at timestamptz not null default now()
);

comment on table public.user_workout_state is
  'Offline-first cloud sync state for the Just Today workout PWA, one row per authenticated user.';

-- Auto-update `updated_at` on every row update.
create or replace function public.set_user_workout_state_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_user_workout_state_updated_at on public.user_workout_state;

create trigger trg_user_workout_state_updated_at
  before update on public.user_workout_state
  for each row
  execute function public.set_user_workout_state_updated_at();

-- Lock down privileges and enable Row Level Security.
revoke all on public.user_workout_state from anon;
grant select, insert, update on public.user_workout_state to authenticated;

alter table public.user_workout_state enable row level security;

drop policy if exists "Users can select own workout state" on public.user_workout_state;
create policy "Users can select own workout state"
  on public.user_workout_state
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own workout state" on public.user_workout_state;
create policy "Users can insert own workout state"
  on public.user_workout_state
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own workout state" on public.user_workout_state;
create policy "Users can update own workout state"
  on public.user_workout_state
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
