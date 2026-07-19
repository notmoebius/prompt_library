"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { browserGetAllCategories } from "@/lib/browser-db";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { toSlug } from "@/lib/slug";
import type { CategoryItem } from "@/types/category";

export default function EditCategoryPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<CategoryItem | null>(null);

  useEffect(() => {
    browserGetAllCategories()
      .then((items) => {
        const found = items.find((item) => item.id === id) ?? null;
        setCategory(found);
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Erreur inconnue"))
      .finally(() => setLoading(false));
  }, [id]);

  async function onSubmit(formData: FormData) {
    try {
      const name = String(formData.get("name") ?? "").trim();
      const description = String(formData.get("description") ?? "").trim() || null;
      const slug = toSlug(name);

      const supabase = createSupabaseBrowserClient();
      const { error: updateError } = await supabase
        .from("categories")
        .update({ name, slug, description, updated_at: new Date().toISOString() })
        .eq("id", id);
      if (updateError) throw updateError;
      router.push("/admin/categories");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erreur inconnue");
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-4xl px-6 py-10">
      <Link href="/admin/categories" className="mb-6 inline-block text-sm text-accent hover:underline">
        Retour aux categories
      </Link>
      <h1 className="mb-6 text-3xl font-bold tracking-tight">Modifier la categorie</h1>
      {error ? (
        <div className="mb-4 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
          {error}
        </div>
      ) : null}
      {!loading && category ? (
        <form action={onSubmit} className="space-y-5 rounded-xl border border-border bg-card p-6 shadow-sm">
          <div>
            <label htmlFor="name" className="mb-2 block text-sm font-medium">Nom</label>
            <input id="name" name="name" defaultValue={category.name} required className="w-full rounded-md border border-border px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="description" className="mb-2 block text-sm font-medium">Description</label>
            <textarea id="description" name="description" defaultValue={category.description ?? ""} rows={4} className="w-full rounded-md border border-border px-3 py-2 text-sm" />
          </div>
          <button type="submit" className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white">
            Enregistrer les modifications
          </button>
        </form>
      ) : null}
    </main>
  );
}
