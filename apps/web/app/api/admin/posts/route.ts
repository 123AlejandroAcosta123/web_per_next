import { NextResponse } from "next/server";
import { requireAdminApi } from "../../../../lib/admin-auth";
import {
  deletePost,
  getAllPosts,
  getBlogCategories,
  getBlogTags,
  savePost
} from "../../../../lib/blog";
import type { BlogPostInput } from "../../../../lib/blog";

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

  const [posts, categories, tags] = await Promise.all([
    getAllPosts(),
    getBlogCategories(),
    getBlogTags()
  ]);

  return NextResponse.json({ categories, posts, tags });
}

export async function POST(request: Request) {
  const denied = await guardAdminApi();

  if (denied) {
    return denied;
  }

  try {
    const input = (await request.json()) as BlogPostInput;
    const post = await savePost(input);

    return NextResponse.json({ post }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: getSafeError(error, "No se pudo guardar la publicacion.") },
      { status: 400 }
    );
  }
}

export async function PUT(request: Request) {
  const denied = await guardAdminApi();

  if (denied) {
    return denied;
  }

  try {
    const input = (await request.json()) as BlogPostInput;
    const post = await savePost(input);

    return NextResponse.json({ post });
  } catch (error) {
    return NextResponse.json(
      { error: getSafeError(error, "No se pudo actualizar la publicacion.") },
      { status: 400 }
    );
  }
}

export async function DELETE(request: Request) {
  const denied = await guardAdminApi();

  if (denied) {
    return denied;
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "Missing post id" }, { status: 400 });
  }

  try {
    const result = await deletePost(id);

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: getSafeError(error, "No se pudo eliminar la publicacion.") },
      { status: 400 }
    );
  }
}
