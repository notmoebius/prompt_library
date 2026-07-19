import type { CategoryItem } from "@/types/category";

type AdminCategoryFormProps = {
  mode: "create" | "edit";
  action: (formData: FormData) => Promise<void>;
  category?: CategoryItem;
};

export function AdminCategoryForm({ mode, action, category }: AdminCategoryFormProps) {
  return (
    <form action={action} className="space-y-5 rounded-xl border border-border bg-card p-6 shadow-sm">
      <div>
        <label htmlFor="name" className="mb-2 block text-sm font-medium">
          Nom
        </label>
        <input
          id="name"
          name="name"
          defaultValue={category?.name ?? ""}
          className="w-full rounded-md border border-border px-3 py-2 text-sm outline-none focus:border-accent"
          placeholder="Ex: Marketing"
          required
        />
      </div>
      <div>
        <label htmlFor="description" className="mb-2 block text-sm font-medium">
          Description (optionnel)
        </label>
        <textarea
          id="description"
          name="description"
          defaultValue={category?.description ?? ""}
          rows={4}
          className="w-full rounded-md border border-border px-3 py-2 text-sm outline-none focus:border-accent"
          placeholder="Description courte de la categorie..."
        />
      </div>
      <button
        type="submit"
        className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
      >
        {mode === "create" ? "Creer la categorie" : "Enregistrer les modifications"}
      </button>
    </form>
  );
}
