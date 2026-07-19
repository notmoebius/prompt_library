export type PromptItem = {
  id: string;
  title: string;
  content: string;
  categoryId: string;
  category: string;
  tags: string[];
  published: boolean;
  createdAt: string;
  updatedAt: string;
};

export type PromptFormValues = {
  title: string;
  content: string;
  categoryId: string;
  tags: string;
  published: boolean;
};
