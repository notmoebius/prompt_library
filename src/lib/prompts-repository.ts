import type { PromptItem } from "@/types/prompt";
import { isLocalPostgresMode } from "@/lib/env";
import { getPostgresPool } from "@/lib/postgres";

type PromptMutationInput = {
  title: string;
  content: string;
  categoryId: string;
  tags: string[];
  published: boolean;
};

type PublishedPromptFilters = {
  q?: string;
  category?: string;
};

function fromLocalRow(row: {
  id: string;
  title: string;
  content: string;
  category_id: string;
  category_name: string;
  tags: string[] | null;
  published: boolean;
  created_at: string;
  updated_at: string;
}): PromptItem {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    categoryId: row.category_id,
    category: row.category_name,
    tags: row.tags ?? [],
    published: row.published,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getAllPrompts(): Promise<PromptItem[]> {
  if (isLocalPostgresMode()) {
    const pool = getPostgresPool();
    const result = await pool.query(
      "select p.*, c.name as category_name from prompts p join categories c on c.id = p.category_id order by p.updated_at desc",
    );
    return result.rows.map((row) => fromLocalRow(row));
  }

  throw new Error("Supabase mode is no longer supported. Configure DATABASE_URL and use PostgreSQL.");
}

export async function getPublishedPrompts(
  filters: PublishedPromptFilters = {},
): Promise<PromptItem[]> {
  const q = filters.q?.trim();
  const category = filters.category?.trim();

  if (isLocalPostgresMode()) {
    const pool = getPostgresPool();
    const whereParts = ["p.published = true"];
    const values: string[] = [];

    if (category) {
      values.push(category);
      whereParts.push(`c.name = $${values.length}`);
    }

    if (q) {
      values.push(`%${q}%`);
      whereParts.push(
        `(p.title ilike $${values.length} or p.content ilike $${values.length})`,
      );
    }

    const sql = `select p.*, c.name as category_name from prompts p join categories c on c.id = p.category_id where ${whereParts.join(
      " and ",
    )} order by p.updated_at desc`;
    const result = await pool.query(sql, values);
    return result.rows.map((row) => fromLocalRow(row));
  }

  throw new Error("Supabase mode is no longer supported. Configure DATABASE_URL and use PostgreSQL.");
}

export async function getPublishedPromptCategories(): Promise<string[]> {
  if (isLocalPostgresMode()) {
    const pool = getPostgresPool();
    const result = await pool.query(
      "select distinct c.name as category from prompts p join categories c on c.id = p.category_id where p.published = true order by c.name asc",
    );
    return result.rows
      .map((row) => String(row.category))
      .filter(Boolean);
  }

  throw new Error("Supabase mode is no longer supported. Configure DATABASE_URL and use PostgreSQL.");
}

export async function getPromptById(id: string): Promise<PromptItem | null> {
  if (isLocalPostgresMode()) {
    const pool = getPostgresPool();
    const result = await pool.query(
      "select p.*, c.name as category_name from prompts p join categories c on c.id = p.category_id where p.id = $1 limit 1",
      [id],
    );
    return result.rows[0] ? fromLocalRow(result.rows[0]) : null;
  }

  throw new Error("Supabase mode is no longer supported. Configure DATABASE_URL and use PostgreSQL.");
}

export async function createPrompt(input: PromptMutationInput): Promise<void> {
  if (isLocalPostgresMode()) {
    const pool = getPostgresPool();
    await pool.query(
      "insert into prompts (title, content, category_id, tags, published) values ($1, $2, $3, $4, $5)",
      [input.title, input.content, input.categoryId, input.tags, input.published],
    );
    return;
  }

  throw new Error("Supabase mode is no longer supported. Configure DATABASE_URL and use PostgreSQL.");
}

export async function updatePrompt(id: string, input: PromptMutationInput): Promise<void> {
  if (isLocalPostgresMode()) {
    const pool = getPostgresPool();
    await pool.query(
      "update prompts set title = $1, content = $2, category_id = $3, tags = $4, published = $5, updated_at = now() where id = $6",
      [input.title, input.content, input.categoryId, input.tags, input.published, id],
    );
    return;
  }

  throw new Error("Supabase mode is no longer supported. Configure DATABASE_URL and use PostgreSQL.");
}

export async function deletePrompt(id: string): Promise<void> {
  if (isLocalPostgresMode()) {
    const pool = getPostgresPool();
    await pool.query("delete from prompts where id = $1", [id]);
    return;
  }

  throw new Error("Supabase mode is no longer supported. Configure DATABASE_URL and use PostgreSQL.");
}
