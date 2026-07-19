-- Idempotent seed for categories and prompts.

insert into public.categories (id, name, slug, description)
values
  ('11111111-1111-1111-1111-111111111111', 'Marketing', 'marketing', 'Prompts pour contenu et acquisition'),
  ('22222222-2222-2222-2222-222222222222', 'Productivite', 'productivite', 'Prompts pour gagner du temps'),
  ('33333333-3333-3333-3333-333333333333', 'Produit', 'produit', 'Prompts product management et specs')
on conflict (id) do update
set
  name = excluded.name,
  slug = excluded.slug,
  description = excluded.description,
  updated_at = now();

insert into public.prompts (id, title, content, category_id, tags, published)
values
  (
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    'Resume article technique',
    'Tu es un expert en vulgarisation. Resume cet article en 5 points cles, puis donne 3 actions concretes.',
    '22222222-2222-2222-2222-222222222222',
    array['resume', 'tech', 'action'],
    true
  ),
  (
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    'Idees posts LinkedIn',
    'Genere 10 idees de posts LinkedIn pour un freelance no-code. Donne un hook, un plan et un CTA.',
    '11111111-1111-1111-1111-111111111111',
    array['linkedin', 'content', 'freelance'],
    true
  ),
  (
    'cccccccc-cccc-cccc-cccc-cccccccccccc',
    'Spec MVP',
    'Aide-moi a definir un MVP: objectifs, utilisateurs, fonctionnalites core, metriques de succes et risques.',
    '33333333-3333-3333-3333-333333333333',
    array['mvp', 'product', 'planning'],
    false
  )
on conflict (id) do update
set
  title = excluded.title,
  content = excluded.content,
  category_id = excluded.category_id,
  tags = excluded.tags,
  published = excluded.published,
  updated_at = now();
