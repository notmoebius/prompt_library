# Prompt Library

Application Next.js pour gerer une bibliotheque de prompts:
- front public en cards avec recherche/filtrage (`/` et `/prompts`)
- espace admin CRUD (`/admin/prompts`)
- CRUD des categories (`/admin/categories`)
- auth admin (`/login`) via Supabase ou mode local

## Setup rapide

1. Copier les variables d'environnement:
```bash
cp .env.example .env.local
```

2. Choisir un mode de connexion:

### Mode A - PostgreSQL local (v13)
- definir `DATABASE_URL`
- definir `LOCAL_ADMIN_USERNAME` et `LOCAL_ADMIN_PASSWORD`

Exemple:
```env
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/prompt_library
LOCAL_ADMIN_USERNAME=admin
LOCAL_ADMIN_PASSWORD=change-me
```

### Mode B - Supabase
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `ADMIN_EMAILS` (emails autorises pour l'admin, separes par virgule)

3. Creer les tables en base:
- executer [`supabase/schema.sql`](supabase/schema.sql)
  - inclut les tables `prompts` et `categories`
- optionnel: precharger des donnees d'exemple avec [`supabase/seed.sql`](supabase/seed.sql)

4. Si mode Supabase: creer au moins un utilisateur dans Supabase Auth:
- Dashboard Supabase > Authentication > Users

5. Lancer l'app:
```bash
npm run dev
```

6. Creer des categories dans l'admin avant de creer des prompts:
- `/admin/categories`

## Seed Supabase

Dans le SQL Editor Supabase:
1. Executer `supabase/schema.sql`
2. Executer `supabase/seed.sql`

Le seed ajoute 3 categories et 3 prompts d'exemple (dont 2 publies).

## Routes

- `/` liste publique (cards + recherche + filtre categorie)
- `/prompts` alias public (cards + recherche + filtre categorie)
- `/prompts/[id]` detail public
- `/login` connexion admin
- `/admin/prompts` CRUD admin
- `/admin/prompts/new` creation
- `/admin/prompts/[id]/edit` edition
- `/admin/categories` CRUD categories
- `/admin/categories/new` creation categorie
- `/admin/categories/[id]/edit` edition categorie
