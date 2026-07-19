import type { CategoryItem } from "@/types/category";
import type { PromptFormValues, PromptItem } from "@/types/prompt";

type AdminPromptFormProps = {
  mode: "create" | "edit";
  action: (formData: FormData) => Promise<void>;
  categories: CategoryItem[];
  prompt?: PromptItem;
};

function toFormValues(prompt?: PromptItem): PromptFormValues {
  if (!prompt) {
    return {
      title: "",
      content: "",
      categoryId: "",
      tags: "",
      published: false,
    };
  }

  return {
    title: prompt.title,
    content: prompt.content,
    categoryId: prompt.categoryId,
    tags: prompt.tags.join(", "),
    published: prompt.published,
  };
}

export function AdminPromptForm({ mode, action, categories, prompt }: AdminPromptFormProps) {
  const values = toFormValues(prompt);
  const options = values.categoryId && !categories.some((item) => item.id === values.categoryId)
    ? [{ id: values.categoryId, name: prompt?.category ?? "Categorie actuelle", slug: "", description: null, createdAt: "", updatedAt: "" }, ...categories]
    : categories;

  return (
    <form action={action} className="space-y-5 rounded-xl border border-border bg-card p-6 shadow-sm">
      <div>
        <label htmlFor="title" className="mb-2 block text-sm font-medium">
          Titre
        </label>
        <input
          id="title"
          name="title"
          defaultValue={values.title}
          className="w-full rounded-md border border-border px-3 py-2 text-sm outline-none focus:border-accent"
          placeholder="Ex: Generer un plan de contenu"
        />
      </div>

      <div>
        <label htmlFor="content" className="mb-2 block text-sm font-medium">
          Prompt
        </label>
        <textarea
          id="content"
          name="content"
          defaultValue={values.content}
          rows={8}
          className="w-full rounded-md border border-border px-3 py-2 text-sm outline-none focus:border-accent"
          placeholder="Ecris ton prompt ici..."
        />
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="category" className="mb-2 block text-sm font-medium">
            Categorie
          </label>
          <select
            id="category"
            name="category_id"
            defaultValue={values.categoryId}
            className="w-full rounded-md border border-border px-3 py-2 text-sm outline-none focus:border-accent"
            required
          >
            <option value="" disabled>
              Choisir une categorie
            </option>
            {options.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="tags" className="mb-2 block text-sm font-medium">
            Tags (separes par des virgules)
          </label>
          <input
            id="tags"
            name="tags"
            defaultValue={values.tags}
            className="w-full rounded-md border border-border px-3 py-2 text-sm outline-none focus:border-accent"
            placeholder="Ex: linkedin, seo, copywriting"
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="published"
          defaultChecked={values.published}
          className="h-4 w-4 rounded border-border"
        />
        Publie ce prompt
      </label>

      <button
        type="submit"
        className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
      >
        {mode === "create" ? "Creer le prompt" : "Enregistrer les modifications"}
      </button>
    </form>
  );
}
