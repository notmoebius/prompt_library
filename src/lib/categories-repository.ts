import { isLocalPostgresMode } from "@/lib/env";
import { getPostgresPool } from "@/lib/postgres";
import type { CategoryItem } from "@/types/category";

type CategoryMutationInput = {
  name: string;
  slug: string;
  description: string | null;
};

function fromLocalRow(row: {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}): CategoryItem {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getAllCategories(): Promise<CategoryItem[]> {
  if (isLocalPostgresMode()) {
    const pool = getPostgresPool();
    const result = await pool.query("select * from categories order by name asc");
    return result.rows.map((row) => fromLocalRow(row));
  }

  throw new Error("Supabase mode is no longer supported. Configure DATABASE_URL and use PostgreSQL.");
}

export async function getCategoryById(id: string): Promise<CategoryItem | null> {
  if (isLocalPostgresMode()) {
    const pool = getPostgresPool();
    const result = await pool.query("select * from categories where id = $1 limit 1", [id]);
    return result.rows[0] ? fromLocalRow(result.rows[0]) : null;
  }

  throw new Error("Supabase mode is no longer supported. Configure DATABASE_URL and use PostgreSQL.");
}

export async function createCategory(input: CategoryMutationInput): Promise<void> {
  if (isLocalPostgresMode()) {
    const pool = getPostgresPool();
    await pool.query(
      "insert into categories (name, slug, description) values ($1, $2, $3)",
      [input.name, input.slug, input.description],
    );
    return;
  }

  throw new Error("Supabase mode is no longer supported. Configure DATABASE_URL and use PostgreSQL.");
}

export async function updateCategory(id: string, input: CategoryMutationInput): Promise<void> {
  if (isLocalPostgresMode()) {
    const pool = getPostgresPool();
    await pool.query(
      "update categories set name = $1, slug = $2, description = $3, updated_at = now() where id = $4",
      [input.name, input.slug, input.description, id],
    );
    return;
  }

  throw new Error("Supabase mode is no longer supported. Configure DATABASE_URL and use PostgreSQL.");
}

export async function deleteCategory(id: string): Promise<void> {
  if (isLocalPostgresMode()) {
    const pool = getPostgresPool();
    await pool.query("delete from categories where id = $1", [id]);
    return;
  }

  throw new Error("Supabase mode is no longer supported. Configure DATABASE_URL and use PostgreSQL.");
}
