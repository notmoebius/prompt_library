# Prompt Library

Application Next.js pour gérer une bibliothèque de prompts:
- front public en cards avec recherche/filtrage (`/` et `/prompts`)
- espace admin CRUD (`/admin/prompts`)
- CRUD des catégories (`/admin/categories`)
- auth admin (`/login`) via Supabase ou mode local

## Setup rapide

1. Copier les variables d'environnement:
```bash
cp .env.example .env.local
```

2. Choisir un mode de connexion:

### Mode A - PostgreSQL local (v13)
- définir `DATABASE_URL`
- définir `LOCAL_ADMIN_USERNAME` et `LOCAL_ADMIN_PASSWORD`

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
- `ADMIN_EMAILS` (emails autorisés pour l'admin, séparés par virgule)

3. Créer les tables en base:
- exécuter [`supabase/schema.sql`](supabase/schema.sql)
  - inclut les tables `prompts` et `categories`
- optionnel: précharger des données d'exemple avec [`supabase/seed.sql`](supabase/seed.sql)

4. Si mode Supabase: créer au moins un utilisateur dans Supabase Auth.

5. Lancer l'app:
```bash
npm run dev
```

6. Créer des catégories dans l'admin avant de créer des prompts:
- `/admin/categories`

## PostgreSQL 13 via Podman

Lancer le conteneur PostgreSQL 13 avec :
```bash
podman compose up -d
```

Puis vérifier l'état :
```bash
podman ps
```

La base sera disponible sur `127.0.0.1:5432` avec les identifiants :
- utilisateur: `postgres`
- mot de passe: `postgres`
- base: `prompt_library`

## Routes

- `/` liste publique (cards + recherche + filtre catégorie)
- `/prompts` alias public (cards + recherche + filtre catégorie)
- `/prompts/[id]` détail public
- `/login` connexion admin
- `/admin/prompts` CRUD admin
- `/admin/prompts/new` création
- `/admin/prompts/[id]/edit` édition
- `/admin/categories` CRUD catégories
- `/admin/categories/new` création catégorie
- `/admin/categories/[id]/edit` édition catégorie
