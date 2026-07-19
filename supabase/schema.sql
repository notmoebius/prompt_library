create extension if not exists "pgcrypto";

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.prompts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null,
  category_id uuid not null,
  tags text[] not null default '{}',
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Migration for older schemas that had prompts.category (text) instead of prompts.category_id (uuid).
do $$
begin
  if not exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'prompts'
      and column_name = 'category_id'
  ) then
    alter table public.prompts add column category_id uuid;
  end if;

  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'prompts'
      and column_name = 'category'
  ) then
    update public.prompts p
    set category_id = c.id
    from public.categories c
    where p.category_id is null
      and lower(c.name) = lower(p.category);
  end if;

  if exists (select 1 from public.prompts where category_id is null) then
    insert into public.categories (name, slug, description)
    values ('Non classe', 'non-classe', 'Categorie par defaut')
    on conflict (slug) do update
    set name = excluded.name;

    update public.prompts
    set category_id = (select id from public.categories where slug = 'non-classe' limit 1)
    where category_id is null;
  end if;

  alter table public.prompts alter column category_id set not null;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'prompts_category_id_fkey'
  ) then
    alter table public.prompts
      add constraint prompts_category_id_fkey
      foreign key (category_id)
      references public.categories(id)
      on update cascade
      on delete restrict;
  end if;
end $$;

create index if not exists idx_prompts_category_id on public.prompts(category_id);
create index if not exists idx_prompts_published on public.prompts(published);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_prompts_updated_at on public.prompts;
create trigger trg_prompts_updated_at
before update on public.prompts
for each row
execute function public.set_updated_at();

drop trigger if exists trg_categories_updated_at on public.categories;
create trigger trg_categories_updated_at
before update on public.categories
for each row
execute function public.set_updated_at();
