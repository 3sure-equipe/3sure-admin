-- ============================================================
-- Site vitrine (público): projetos, promoções, fotos e contato.
-- Rode inteiro no SQL Editor do Supabase. Pode rodar de novo.
-- ============================================================

-- 1) O que cada site mostra na vitrine
alter table public.sites
  add column if not exists showcase boolean not null default false,
  add column if not exists showcase_kind text not null default 'demonstracao',
  add column if not exists showcase_text text not null default '',
  add column if not exists showcase_image text not null default '',
  add column if not exists showcase_featured boolean not null default false,
  add column if not exists showcase_order int not null default 0;

alter table public.sites drop constraint if exists sites_showcase_kind_check;
alter table public.sites add constraint sites_showcase_kind_check
  check (showcase_kind in ('cliente','demonstracao'));

-- 2) Promoções
create table if not exists public.promotions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  created_by text,
  title text not null,
  highlight text not null default '',
  description text not null default '',
  theme text not null default 'padrao'
    check (theme in ('padrao','black_friday','natal','ano_novo','especial')),
  starts_on date,
  ends_on date,
  active boolean not null default true,
  message text not null default '',
  check (starts_on is null or ends_on is null or ends_on >= starts_on)
);

alter table public.promotions enable row level security;
drop policy if exists "socios" on public.promotions;
create policy "socios" on public.promotions for all to authenticated
  using (public.is_partner()) with check (public.is_partner());
revoke all on public.promotions from anon;
grant select, insert, update, delete on public.promotions to authenticated, service_role;

do $$ begin
  alter publication supabase_realtime add table public.promotions;
exception when duplicate_object then null; end $$;

-- 3) Contato mostrado no site (edite pelo painel)
insert into public.settings (key, value) values
  ('vitrine_whatsapp', ''), ('vitrine_instagram', ''), ('vitrine_email', '3sure.equipe@gmail.com')
on conflict (key) do nothing;

-- 4) Única porta de leitura do visitante: devolve só o que é público
create or replace function public.vitrine_publica()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'projects', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', s.id, 'name', s.name, 'segment', coalesce(s.segment, ''),
        'url', coalesce(s.site_url, ''), 'kind', s.showcase_kind,
        'text', s.showcase_text, 'image', s.showcase_image, 'featured', s.showcase_featured
      ) order by s.showcase_featured desc, s.showcase_order, s.created_at desc)
      from public.sites s where s.showcase
    ), '[]'::jsonb),
    'promotions', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', p.id, 'title', p.title, 'highlight', p.highlight, 'description', p.description,
        'theme', p.theme, 'ends_on', p.ends_on, 'message', p.message
      ) order by p.ends_on nulls last, p.created_at desc)
      from public.promotions p
      where p.active
        and (p.starts_on is null or p.starts_on <= (now() at time zone 'America/Sao_Paulo')::date)
        and (p.ends_on is null or p.ends_on >= (now() at time zone 'America/Sao_Paulo')::date)
    ), '[]'::jsonb),
    'contact', jsonb_build_object(
      'whatsapp', coalesce((select value from public.settings where key = 'vitrine_whatsapp'), ''),
      'instagram', coalesce((select value from public.settings where key = 'vitrine_instagram'), ''),
      'email', coalesce((select value from public.settings where key = 'vitrine_email'), '')
    )
  );
$$;
revoke all on function public.vitrine_publica() from public;
grant usage on schema public to anon;
grant execute on function public.vitrine_publica() to anon, authenticated;

-- 5) Fotos dos projetos (leitura pública, envio só dos sócios)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('vitrine', 'vitrine', true, 5242880, array['image/webp','image/jpeg','image/png'])
on conflict (id) do update set public = true,
  file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "vitrine socios" on storage.objects;
create policy "vitrine socios" on storage.objects for all to authenticated
  using (bucket_id = 'vitrine' and public.is_partner())
  with check (bucket_id = 'vitrine' and public.is_partner());
