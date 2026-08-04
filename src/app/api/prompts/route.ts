import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  createPrompt,
  getAllPrompts,
  getPublishedPrompts,
} from "@/lib/prompts-repository";

type PromptPayload = {
  title: string;
  content: string;
  categoryId: string;
  tags: string[];
  published: boolean;
};

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const publishedOnly = searchParams.get("published") === "true";

  try {
    const prompts = publishedOnly
      ? await getPublishedPrompts({
          q: searchParams.get("q") ?? undefined,
          category: searchParams.get("category") ?? undefined,
        })
      : await getAllPrompts();

    return NextResponse.json(prompts);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load prompts" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as PromptPayload;

    await createPrompt({
      title: payload.title,
      content: payload.content,
      categoryId: payload.categoryId,
      tags: payload.tags ?? [],
      published: payload.published ?? false,
    });

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create prompt" },
      { status: 500 },
    );
  }
}
