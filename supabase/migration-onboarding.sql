-- Respostas do onboarding mobile, uma linha por usuário (user_id = sub do Google).
-- Execute no SQL Editor do Supabase (projeto fowgreliqxqcnufgxroi).
-- Idempotente: pode rodar de novo.

create table if not exists public.onboarding_respostas (
  user_id text primary key,
  status text not null default 'pulou' check (status in ('respondido', 'pulou')),
  perfil text,
  como text,
  dificuldade text,
  frequencia text,
  hoje text,
  recursos jsonb not null default '[]'::jsonb,
  ack boolean not null default false,
  answers jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- RLS ligado e sem políticas públicas: só o servidor (service role) acessa.
alter table public.onboarding_respostas enable row level security;
