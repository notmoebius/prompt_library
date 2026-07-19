import Link from "next/link";
import type { PromptItem } from "@/types/prompt";

type PromptCardProps = {
  prompt: PromptItem;
};

export function PromptCard({ prompt }: PromptCardProps) {
  return (
    <article className="rounded-xl border border-border bg-card p-5 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-3">
        <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
          {prompt.category}
        </span>
        <span className="text-xs text-muted">
          {new Date(prompt.updatedAt).toLocaleDateString("fr-FR")}
        </span>
      </div>
      <h3 className="mb-2 text-lg font-semibold">{prompt.title}</h3>
      <p className="mb-4 text-sm text-muted">{prompt.content}</p>
      <div className="mb-4 flex flex-wrap gap-2">
        {prompt.tags.map((tag) => (
          <span
            key={`${prompt.id}-${tag}`}
            className="rounded-md border border-border bg-slate-50 px-2 py-1 text-xs text-slate-600"
          >
            #{tag}
          </span>
        ))}
      </div>
      <Link
        href={`/prompts/${prompt.id}`}
        className="inline-flex rounded-md bg-accent px-3 py-2 text-sm font-medium text-white hover:opacity-90"
      >
        Voir le prompt
      </Link>
    </article>
  );
}
