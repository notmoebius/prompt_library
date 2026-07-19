import { PublicPromptsClient } from "@/components/public-prompts-client";

export const dynamic = "force-dynamic";

export default function PromptsPage() {
  return (
    <PublicPromptsClient basePath="/prompts" initialPrompts={[]} />
  );
}
