"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { PromptCard } from "@/components/prompt-card";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import type { PromptItem } from "@/types/prompt";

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

type PublicPromptsClientProps = {
  basePath: "/" | "/prompts";
  initialPrompts: PromptItem[];
  initialError?: string;
};

function getCategoryName(row: PromptQueryRow) {
  if (Array.isArray(row.categories)) {
    return row.categories[0]?.name ?? "Sans categorie";
  }
  return row.categories?.name ?? "Sans categorie";
}

export function PublicPromptsClient({
  basePath,
  initialPrompts,
  initialError,
}: PublicPromptsClientProps) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const [error, setError] = useState<string | undefined>(initialError);
  const [allPrompts, setAllPrompts] = useState<PromptItem[]>(initialPrompts);

  const q = searchParams.get("q")?.trim() ?? "";
  const category = searchParams.get("category")?.trim() ?? "";

  const prompts = useMemo(() => {
    return allPrompts.filter((prompt) => {
      const matchCategory = !category || prompt.category === category;
      const query = q.toLowerCase();
      const matchQ =
        !query ||
        prompt.title.toLowerCase().includes(query) ||
        prompt.content.toLowerCase().includes(query);
      return matchCategory && matchQ;
    });
  }, [allPrompts, q, category]);

  const categories = useMemo(
    () => Array.from(new Set(allPrompts.map((p) => p.category))).sort(),
    [allPrompts],
  );

  async function refreshFromSupabase() {
    const supabase = createSupabaseBrowserClient();
    const { data, error: fetchError } = await supabase
      .from("prompts")
      .select("id,title,content,category_id,tags,published,created_at,updated_at,categories(name)")
      .eq("published", true)
      .order("updated_at", { ascending: false });

    if (fetchError) {
      setError(`Chargement Supabase impossible: ${fetchError.message}`);
      return;
    }

    const rows = (data ?? []) as PromptQueryRow[];
    const nextPrompts = rows.map((row) => ({
      id: row.id,
      title: row.title,
      content: row.content,
      categoryId: row.category_id,
      category: getCategoryName(row),
      tags: row.tags ?? [],
      published: row.published,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));

    setError(undefined);
    setAllPrompts(nextPrompts);
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      refreshFromSupabase().catch((e: unknown) => {
        const message = e instanceof Error ? e.message : "Erreur inconnue";
        setError(`Chargement Supabase impossible: ${message}`);
      });
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  function onSearchSubmit(formData: FormData) {
    const nextQ = String(formData.get("q") ?? "").trim();
    const nextCategory = String(formData.get("category") ?? "").trim();
    const params = new URLSearchParams(searchParams.toString());

    if (nextQ) params.set("q", nextQ);
    else params.delete("q");
    if (nextCategory) params.set("category", nextCategory);
    else params.delete("category");

    const target = params.toString() ? `${pathname}?${params.toString()}` : basePath;
    router.push(target);
  }

  function onReset() {
    router.push(basePath);
  }

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-6 py-10">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-sm font-medium text-accent">Front public</p>
          <h1 className="text-3xl font-bold tracking-tight">Bibliotheque de prompts</h1>
          <p className="mt-2 text-sm text-muted">Recherche et filtrage des prompts publies.</p>
        </div>
        <Link
          href="/admin/prompts"
          className="rounded-md border border-border bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50"
        >
          Ouvrir le CRUD admin
        </Link>
      </header>

      {error ? (
        <section className="mb-6 rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </section>
      ) : null}

      <form
        action={onSearchSubmit}
        className="mb-8 grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-[1fr_240px_auto_auto]"
      >
        <input
          type="text"
          name="q"
          defaultValue={q}
          placeholder="Rechercher dans le titre ou le contenu..."
          className="w-full rounded-md border border-border px-3 py-2 text-sm outline-none focus:border-accent"
        />
        <select
          name="category"
          defaultValue={category}
          className="w-full rounded-md border border-border px-3 py-2 text-sm outline-none focus:border-accent"
        >
          <option value="">Toutes les categories</option>
          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
        >
          Rechercher
        </button>
        <button
          type="button"
          onClick={onReset}
          className="rounded-md border border-border bg-white px-4 py-2 text-center text-sm font-semibold hover:bg-slate-50"
        >
          Reinitialiser
        </button>
      </form>

      {prompts.length === 0 ? (
        <section className="rounded-xl border border-border bg-card p-10 text-center text-muted">
          Aucun prompt ne correspond aux filtres actuels.
        </section>
      ) : (
        <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {prompts.map((prompt) => (
            <PromptCard key={prompt.id} prompt={prompt} />
          ))}
        </section>
      )}

      <div className="mt-6">
        <button
          type="button"
          onClick={refreshFromSupabase}
          className="text-sm text-accent hover:underline"
        >
          Rafraichir les donnees
        </button>
      </div>
    </main>
  );
}
