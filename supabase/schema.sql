-- Execute este arquivo no SQL Editor do Supabase (projeto mbygeomplpoypmzwyupk)

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text,
  cro text,
  uf text,
  especialidade text,
  updated_at timestamptz default now()
);

create table if not exists public.pacientes (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  nome text not null,
  idade_meses integer,
  peso_kg numeric,
  observacoes text,
  created_at timestamptz default now()
);

create table if not exists public.calculos (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  paciente_id text,
  crianca_nome text,
  idade_meses integer,
  peso_kg numeric,
  medicamento_id text,
  apresentacao_id text,
  dose_mg_kg numeric,
  doses_por_dia integer,
  duracao_dias integer,
  resultado jsonb,
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;
alter table public.pacientes enable row level security;
alter table public.calculos enable row level security;

create policy "profiles own" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "pacientes own" on public.pacientes
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "calculos own" on public.calculos
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- trigger para criar perfil automaticamente
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();