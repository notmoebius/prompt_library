import { PromptDetailClient } from "@/components/prompt-detail-client";

export const dynamic = "force-dynamic";

type PromptDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function PromptDetailPage({ params }: PromptDetailPageProps) {
  const { id } = await params;

  return (
    <PromptDetailClient id={id} />
  );
}
