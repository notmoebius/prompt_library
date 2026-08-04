"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getPromptById } from "@/lib/prompts-repository";
import type { PromptItem } from "@/types/prompt";

type PromptDetailClientProps = {
  id: string;
};

export function PromptDetailClient({ id }: PromptDetailClientProps) {
  const [prompt, setPrompt] = useState<PromptItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPrompt() {
      try {
        const promptItem = await getPromptById(id);

        if (!promptItem || !promptItem.published) {
          setError("Prompt introuvable.");
          setLoading(false);
          return;
        }

        setPrompt(promptItem);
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
