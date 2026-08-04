import { NextResponse } from "next/server";
import { createCategory, getAllCategories } from "@/lib/categories-repository";

type CategoryPayload = {
  name: string;
  slug: string;
  description: string | null;
};

export async function GET() {
  try {
    const categories = await getAllCategories();
    return NextResponse.json(categories);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load categories" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as CategoryPayload;

    await createCategory({
      name: payload.name,
      slug: payload.slug,
      description: payload.description ?? null,
    });

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create category" },
      { status: 500 },
    );
  }
}
