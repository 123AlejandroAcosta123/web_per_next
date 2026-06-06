import { NextResponse } from "next/server";
import { requireAdminApi } from "../../../../lib/admin-auth";
import { createBlogTag, getBlogTags } from "../../../../lib/blog";

export const dynamic = "force-dynamic";

function getSafeError(error: unknown, fallback: string) {
  if (process.env.NODE_ENV === "development" && error instanceof Error) {
    return error.message;
  }

  return fallback;
}

async function guardAdminApi() {
  const admin = await requireAdminApi();

  if (!admin.ok) {
    return NextResponse.json(
      { error: admin.message },
      { status: admin.status }
    );
  }

  return null;
}

export async function GET() {
  const denied = await guardAdminApi();

  if (denied) {
    return denied;
  }

  const tags = await getBlogTags();

  return NextResponse.json({ tags });
}

export async function POST(request: Request) {
  const denied = await guardAdminApi();

  if (denied) {
    return denied;
  }

  try {
    const body = (await request.json()) as { name?: unknown };
    const tag = await createBlogTag(String(body.name ?? ""));

    return NextResponse.json({ tag }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: getSafeError(error, "No se pudo crear el tag.") },
      { status: 400 }
    );
  }
}
