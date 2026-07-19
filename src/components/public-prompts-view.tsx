import Link from "next/link";
import { PromptCard } from "@/components/prompt-card";
import type { PromptItem } from "@/types/prompt";

type PublicPromptsViewProps = {
  basePath: "/" | "/prompts";
  prompts: PromptItem[];
  categories: string[];
  q: string;
  category: string;
};

export function PublicPromptsView({
  basePath,
  prompts,
  categories,
  q,
  category,
}: PublicPromptsViewProps) {
  return (
    <main className="mx-auto min-h-screen max-w-6xl px-6 py-10">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-sm font-medium text-accent">Front public</p>
          <h1 className="text-3xl font-bold tracking-tight">Bibliotheque de prompts</h1>
          <p className="mt-2 text-sm text-muted">
            Recherche et filtrage des prompts publies.
          </p>
        </div>
        <Link
          href="/admin/prompts"
          className="rounded-md border border-border bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50"
        >
          Ouvrir le CRUD admin
        </Link>
      </header>

      <form
        action={basePath}
        method="get"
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
        <Link
          href={basePath}
          className="rounded-md border border-border bg-white px-4 py-2 text-center text-sm font-semibold hover:bg-slate-50"
        >
          Reinitialiser
        </Link>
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
    </main>
  );
}
