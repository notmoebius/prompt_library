"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import type { PromptItem } from "@/types/prompt";

type PromptDetailClientProps = {
  id: string;
};

type PromptQueryRow = {
  id: string;
  title: string;
  content: string;
  category_id: string;
  tags: string[] | null;
  published: boolean;
  created_at: string;
  updated_at: string;
  categories?: { name: string } | Array<{ name: string }> | null;
};

function getCategoryName(row: PromptQueryRow) {
  if (Array.isArray(row.categories)) {
    return row.categories[0]?.name ?? "Sans categorie";
  }
  return row.categories?.name ?? "Sans categorie";
}

export function PromptDetailClient({ id }: PromptDetailClientProps) {
  const [prompt, setPrompt] = useState<PromptItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPrompt() {
      try {
        const supabase = createSupabaseBrowserClient();
        const { data, error: fetchError } = await supabase
          .from("prompts")
          .select("id,title,content,category_id,tags,published,created_at,updated_at,categories(name)")
          .eq("id", id)
          .eq("published", true)
          .maybeSingle();

        if (fetchError) {
          setError(fetchError.message);
          setLoading(false);
          return;
        }

        if (!data) {
          setError("Prompt introuvable.");
          setLoading(false);
          return;
        }

        const row = data as PromptQueryRow;
        setPrompt({
          id: row.id,
          title: row.title,
          content: row.content,
          categoryId: row.category_id,
          category: getCategoryName(row),
          tags: row.tags ?? [],
          published: row.published,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
        });
        setLoading(false);
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : "Erreur inconnue");
        setLoading(false);
      }
    }

    loadPrompt();
  }, [id]);

  return (
    <main className="mx-auto min-h-screen max-w-4xl px-6 py-10">
      <Link href="/prompts" className="mb-6 inline-block text-sm text-accent hover:underline">
        Retour a la liste
      </Link>

      {loading ? <p className="text-sm text-muted">Chargement...</p> : null}
      {error ? (
        <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
          {error}
        </div>
      ) : null}

      {!loading && !error && prompt ? (
        <article className="rounded-xl border border-border bg-card p-8 shadow-sm">
          <div className="mb-4 flex items-center gap-3">
            <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
              {prompt.category}
            </span>
            <span className="text-xs text-muted">
              Maj le {new Date(prompt.updatedAt).toLocaleDateString("fr-FR")}
            </span>
          </div>
          <h1 className="mb-4 text-3xl font-bold tracking-tight">{prompt.title}</h1>
          <pre className="mb-6 whitespace-pre-wrap rounded-md bg-slate-50 p-4 text-sm leading-6 text-slate-700">
            {prompt.content}
          </pre>
          <div className="flex flex-wrap gap-2">
            {prompt.tags.map((tag) => (
              <span
                key={`${prompt.id}-${tag}`}
                className="rounded-md border border-border bg-slate-50 px-2 py-1 text-xs text-slate-600"
              >
                #{tag}
              </span>
            ))}
          </div>
        </article>
      ) : null}
    </main>
  );
}
