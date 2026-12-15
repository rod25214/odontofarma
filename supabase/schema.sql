-- Execute este arquivo no SQL Editor do Supabase (projeto fowgreliqxqcnufgxroi)

create table if not exists public.profiles (
  user_id text primary key,
  nome text default '',
  cro text default '',
  uf text default '',
  especialidade text default '',
  clinica text default '',
  endereco text default '',
  telefone text default '',
  logo_data_url text,
  updated_at timestamptz default now()
);

create table if not exists public.pacientes (
  user_id text not null,
  id text not null,
  nome text not null,
  idade_meses integer default 0,
  peso_kg numeric default 0,
  created_at timestamptz default now(),
  primary key (user_id, id)
);

create table if not exists public.calculos (
  user_id text not null,
  id text not null,
  crianca_nome text,
  idade_meses integer,
  peso_kg numeric,
  medicamento_id text,
  apresentacao_id text,
  dose_mg_kg numeric,
  doses_por_dia integer,
  duracao_dias integer,
  resultado jsonb,
  created_at timestamptz default now(),
  primary key (user_id, id)
);

create table if not exists public.catalogo_salvos (
  user_id text not null,
  item_id text not null,
  produto text,
  substancia text,
  apresentacao text,
  laboratorio text,
  tarja text,
  url text,
  salvo_em timestamptz default now(),
  primary key (user_id, item_id)
);

create table if not exists public.catalogo_meta (
  user_id text primary key,
  sugestoes_em timestamptz
);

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

create index if not exists calculos_user_id_idx on public.calculos (user_id, created_at desc);
create index if not exists pacientes_user_id_idx on public.pacientes (user_id, created_at desc);
create index if not exists catalogo_salvos_user_id_idx on public.catalogo_salvos (user_id, salvo_em desc);

-- RLS ligado e sem políticas públicas: só o servidor (service role) acessa.
-- As rotas /api/data usam o ID da conta Google da sessão para filtrar por user_id.
alter table public.profiles enable row level security;
alter table public.pacientes enable row level security;
alter table public.calculos enable row level security;
alter table public.catalogo_salvos enable row level security;
alter table public.catalogo_meta enable row level security;
alter table public.onboarding_respostas enable row level security;
alter table public.aceites enable row level security;
