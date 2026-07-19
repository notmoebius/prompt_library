import { PublicPromptsClient } from "@/components/public-prompts-client";

export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <PublicPromptsClient basePath="/" initialPrompts={[]} />
  );
}
