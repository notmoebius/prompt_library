import type { CategoryRow } from "@/lib/supa-types";
import { isLocalPostgresMode } from "@/lib/env";
import { getPostgresPool } from "@/lib/postgres";
import { formatSupabaseError } from "@/lib/supabase-error";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { CategoryItem } from "@/types/category";

type CategoryMutationInput = {
  name: string;
  slug: string;
  description: string | null;
};

function fromRow(row: CategoryRow): CategoryItem {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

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

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase.from("categories").select("*").order("name");

  if (error) {
    throw new Error(formatSupabaseError("Failed to load categories", error));
  }

  return (data ?? []).map((row) => fromRow(row as CategoryRow));
}

export async function getCategoryById(id: string): Promise<CategoryItem | null> {
  if (isLocalPostgresMode()) {
    const pool = getPostgresPool();
    const result = await pool.query("select * from categories where id = $1 limit 1", [id]);
    return result.rows[0] ? fromLocalRow(result.rows[0]) : null;
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase.from("categories").select("*").eq("id", id).maybeSingle();

  if (error) {
    throw new Error(formatSupabaseError("Failed to load category", error));
  }

  return data ? fromRow(data as CategoryRow) : null;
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

  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("categories").insert(input);

  if (error) {
    throw new Error(formatSupabaseError("Failed to create category", error));
  }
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

  const supabase = createSupabaseAdminClient();
  const { error } = await supabase
    .from("categories")
    .update({ ...input, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) {
    throw new Error(formatSupabaseError("Failed to update category", error));
  }
}

export async function deleteCategory(id: string): Promise<void> {
  if (isLocalPostgresMode()) {
    const pool = getPostgresPool();
    await pool.query("delete from categories where id = $1", [id]);
    return;
  }

  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("categories").delete().eq("id", id);

  if (error) {
    throw new Error(formatSupabaseError("Failed to delete category", error));
  }
}
