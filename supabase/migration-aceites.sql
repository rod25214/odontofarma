-- Aceites de política de privacidade, termos de uso e cookies.
-- Uma linha por usuário (user_id = sub do Google).
-- Execute no SQL Editor do Supabase (projeto fowgreliqxqcnufgxroi).
-- Idempotente: pode rodar de novo.

create table if not exists public.aceites (
  user_id text primary key,
  privacidade_versao text not null default '',
  privacidade_aceita_em timestamptz,
  termos_versao text not null default '',
  termos_aceito_em timestamptz,
  cookies_versao text not null default '',
  cookies_aceito_em timestamptz,
  origem text not null default 'app',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- RLS ligado e sem políticas públicas: só o servidor (service role) acessa.
alter table public.aceites enable row level security;
