export type PromptRow = {
  id: string;
  title: string;
  content: string;
  category_id: string;
  categories?: { name: string } | Array<{ name: string }> | null;
  tags: string[] | null;
  published: boolean;
  created_at: string;
  updated_at: string;
};

export type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  created_at: string;
  updated_at: string;
};
