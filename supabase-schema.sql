-- ============================================
-- FichesBac — schéma Supabase
-- À exécuter dans : Supabase > SQL Editor > New query
-- ============================================

-- Table des abonnements (alimentée uniquement par le webhook Stripe)
create table if not exists public.subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  status text not null default 'inactive', -- active | inactive | past_due | canceled
  current_period_end timestamptz,
  updated_at timestamptz default now()
);

-- Quota journalier (limite anti-abus, ex. 20 fiches/jour)
create table if not exists public.usage (
  user_id uuid references auth.users(id) on delete cascade,
  day date not null default current_date,
  count int not null default 0,
  primary key (user_id, day)
);

-- Sécurité : on verrouille tout. Seules les fonctions serverless
-- (clé service_role) peuvent lire/écrire. Le navigateur ne touche jamais
-- ces tables directement.
alter table public.subscriptions enable row level security;
alter table public.usage enable row level security;

-- Politique de lecture pour que l'utilisateur connecté puisse voir
-- SON propre statut d'abonnement (et rien d'autre)
create policy "Lire son propre abonnement"
  on public.subscriptions for select
  using (auth.uid() = user_id);
