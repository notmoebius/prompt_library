"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { browserGetAllCategories, browserGetPromptById } from "@/lib/browser-db";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import type { CategoryItem } from "@/types/category";

export default function EditPromptPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [defaults, setDefaults] = useState({
    title: "",
    content: "",
    categoryId: "",
    tags: "",
    published: false,
  });

  useEffect(() => {
    Promise.all([browserGetAllCategories(), browserGetPromptById(id)])
      .then(([cats, prompt]) => {
        setCategories(cats);
        if (!prompt) throw new Error("Prompt introuvable");
        setDefaults({
          title: prompt.title,
          content: prompt.content,
          categoryId: prompt.categoryId,
          tags: prompt.tags.join(", "),
          published: prompt.published,
        });
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Erreur inconnue"))
      .finally(() => setLoading(false));
  }, [id]);

  async function onSubmit(formData: FormData) {
    try {
      const title = String(formData.get("title") ?? "").trim();
      const content = String(formData.get("content") ?? "").trim();
      const categoryId = String(formData.get("category_id") ?? "").trim();
      const tags = String(formData.get("tags") ?? "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
      const published = formData.get("published") === "on";

      const supabase = createSupabaseBrowserClient();
      const { error: updateError } = await supabase
        .from("prompts")
        .update({
          title,
          content,
          category_id: categoryId,
          tags,
          published,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id);

      if (updateError) throw updateError;
      router.push("/admin/prompts");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erreur inconnue");
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-4xl px-6 py-10">
      <Link href="/admin/prompts" className="mb-6 inline-block text-sm text-accent hover:underline">
        Retour au CRUD
      </Link>
      <h1 className="mb-6 text-3xl font-bold tracking-tight">Modifier le prompt</h1>
      {error ? (
        <div className="mb-4 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
          {error}
        </div>
      ) : null}
      {!loading ? (
        <form action={onSubmit} className="space-y-5 rounded-xl border border-border bg-card p-6 shadow-sm">
          <div>
            <label htmlFor="title" className="mb-2 block text-sm font-medium">Titre</label>
            <input id="title" name="title" defaultValue={defaults.title} required className="w-full rounded-md border border-border px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="content" className="mb-2 block text-sm font-medium">Prompt</label>
            <textarea id="content" name="content" defaultValue={defaults.content} required rows={8} className="w-full rounded-md border border-border px-3 py-2 text-sm" />
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="category_id" className="mb-2 block text-sm font-medium">Categorie</label>
              <select id="category_id" name="category_id" defaultValue={defaults.categoryId} required className="w-full rounded-md border border-border px-3 py-2 text-sm">
                <option value="">Choisir une categorie</option>
                {categories.map((item) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="tags" className="mb-2 block text-sm font-medium">Tags</label>
              <input id="tags" name="tags" defaultValue={defaults.tags} className="w-full rounded-md border border-border px-3 py-2 text-sm" />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="published" defaultChecked={defaults.published} className="h-4 w-4" />
            Publie ce prompt
          </label>
          <button type="submit" className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white">
            Enregistrer les modifications
          </button>
        </form>
      ) : null}
    </main>
  );
}
