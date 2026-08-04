import { isLocalPostgresMode } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getPostgresPool } from "@/lib/postgres";
import type { PromptRow, CategoryRow } from "@/lib/supa-types";

export type DataBackend = "supabase" | "postgres";

export function getDataBackend(): DataBackend {
  return isLocalPostgresMode() ? "postgres" : "supabase";
}

export async function queryPromptsWithCategory() {
  if (getDataBackend() === "postgres") {
    const pool = getPostgresPool();
    const result = await pool.query(`
      select p.id, p.title, p.content, p.category_id, p.tags, p.published, p.created_at, p.updated_at,
             c.name as category_name
      from prompts p
      join categories c on c.id = p.category_id
      order by p.updated_at desc
    `);
    return result.rows;
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("prompts")
    .select("id,title,content,category_id,tags,published,created_at,updated_at,categories(name)")
    .order("updated_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data as PromptRow[];
}

export async function queryCategories() {
  if (getDataBackend() === "postgres") {
    const pool = getPostgresPool();
    const result = await pool.query("select * from categories order by name asc");
    return result.rows as CategoryRow[];
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase.from("categories").select("*").order("name");

  if (error) throw new Error(error.message);
  return data as CategoryRow[];
}
