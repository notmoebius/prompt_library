"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { browserGetAllPrompts } from "@/lib/browser-db";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import type { PromptItem } from "@/types/prompt";

export default function AdminPromptsPage() {
  const router = useRouter();
  const [prompts, setPrompts] = useState<PromptItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      const supabase = createSupabaseBrowserClient();
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        router.push("/login");
        return;
      }

      const items = await browserGetAllPrompts();
      setPrompts(items);
      setError(null);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erreur inconnue");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function removePrompt(id: string) {
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: deleteError } = await supabase.from("prompts").delete().eq("id", id);
      if (deleteError) throw deleteError;
      await load();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erreur inconnue");
    }
  }

  async function logout() {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-6 py-10">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-sm font-medium text-accent">Admin</p>
          <h1 className="text-3xl font-bold tracking-tight">CRUD des prompts</h1>
          <div className="mt-3 flex gap-4 text-sm">
            <span className="font-semibold text-foreground">Gerer les prompts</span>
            <Link href="/admin/categories" className="text-accent hover:underline">
              Gerer les categories
            </Link>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/admin/prompts/new"
            className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            Nouveau prompt
          </Link>
          <button
            type="button"
            onClick={logout}
            className="rounded-md border border-border bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50"
          >
            Deconnexion
          </button>
        </div>
      </header>

      {error ? (
        <section className="mb-4 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
          {error}
        </section>
      ) : null}

      <section className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 font-semibold">Titre</th>
              <th className="px-4 py-3 font-semibold">Categorie</th>
              <th className="px-4 py-3 font-semibold">Statut</th>
              <th className="px-4 py-3 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {!loading &&
              prompts.map((prompt) => (
                <tr key={prompt.id} className="border-t border-border">
                  <td className="px-4 py-3">{prompt.title}</td>
                  <td className="px-4 py-3 text-muted">{prompt.category}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        prompt.published
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {prompt.published ? "Publie" : "Brouillon"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-3">
                      <Link
                        href={`/admin/prompts/${prompt.id}/edit`}
                        className="text-accent hover:underline"
                      >
                        Modifier
                      </Link>
                      <button
                        type="button"
                        onClick={() => removePrompt(prompt.id)}
                        className="text-rose-700 hover:underline"
                      >
                        Supprimer
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
