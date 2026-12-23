-- Kit On PWA — Cloud Sync + Verified Stripe Supporter Purchases Schema
-- Migration: 002_supporter_purchases.sql

alter table if exists public.user_workout_state
  add column if not exists supporter_perks jsonb not null default '{}'::jsonb;

create table if not exists public.supporter_purchases (
  id bigint generated always as identity primary key,
  email text not null check (email = lower(btrim(email)) and length(email) > 3),
  entitlement_id text not null check (entitlement_id in ('custom-title', 'girlfriend-sharon', 'pe-overlord')),
  stripe_session_id text not null unique,
  stripe_payment_intent text,
  amount_total integer,
  currency text,
  purchased_at timestamptz not null default now()
);

comment on table public.supporter_purchases is
  'Verified Stripe Checkout purchases recorded by the stripe-webhook Edge Function. Read-only for authenticated users matching their verified email.';

create index if not exists idx_supporter_purchases_email
  on public.supporter_purchases (email);

revoke all on public.supporter_purchases from anon, authenticated;
grant select on public.supporter_purchases to authenticated;

alter table public.supporter_purchases enable row level security;

drop policy if exists "Users can select own verified purchases" on public.supporter_purchases;
create policy "Users can select own verified purchases"
  on public.supporter_purchases
  for select
  to authenticated
  using (lower(coalesce(((select auth.jwt()) ->> 'email'), '')) = email);
