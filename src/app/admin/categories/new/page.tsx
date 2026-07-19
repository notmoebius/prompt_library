"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { toSlug } from "@/lib/slug";

export default function NewCategoryPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(formData: FormData) {
    try {
      const name = String(formData.get("name") ?? "").trim();
      const description = String(formData.get("description") ?? "").trim() || null;
      const slug = toSlug(name);

      const supabase = createSupabaseBrowserClient();
      const { error: createError } = await supabase
        .from("categories")
        .insert({ name, slug, description });
      if (createError) throw createError;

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
      <h1 className="mb-6 text-3xl font-bold tracking-tight">Nouvelle categorie</h1>
      {error ? (
        <div className="mb-4 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
          {error}
        </div>
      ) : null}
      <form action={onSubmit} className="space-y-5 rounded-xl border border-border bg-card p-6 shadow-sm">
        <div>
          <label htmlFor="name" className="mb-2 block text-sm font-medium">Nom</label>
          <input id="name" name="name" required className="w-full rounded-md border border-border px-3 py-2 text-sm" />
        </div>
        <div>
          <label htmlFor="description" className="mb-2 block text-sm font-medium">Description</label>
          <textarea id="description" name="description" rows={4} className="w-full rounded-md border border-border px-3 py-2 text-sm" />
        </div>
        <button type="submit" className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white">
          Creer la categorie
        </button>
      </form>
    </main>
  );
}
