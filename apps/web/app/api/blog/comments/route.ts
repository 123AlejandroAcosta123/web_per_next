import { NextResponse } from "next/server";
import { createComment } from "../../../../lib/blog";

export const dynamic = "force-dynamic";

function getSafeError(error: unknown, fallback: string) {
  if (process.env.NODE_ENV === "development" && error instanceof Error) {
    return error.message;
  }

  return fallback;
}

function sanitize(value: unknown, maxLength: number) {
  return String(value ?? "")
    .replace(/\0/g, "")
    .replace(/<[^>]*>/g, "")
    .trim()
    .slice(0, maxLength);
}

export async function POST(request: Request) {
  let body: {
    postId?: string;
    authorName?: string;
    authorEmail?: string;
    content?: string;
  };

  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Solicitud invalida." }, { status: 400 });
  }

  const postId = sanitize(body.postId, 80);
  const authorName = sanitize(body.authorName, 90);
  const authorEmail = sanitize(body.authorEmail, 160);
  const content = sanitize(body.content, 1400);

  if (!postId || !authorName || !authorEmail || !content) {
    return NextResponse.json({ error: "Completa todos los campos." }, { status: 400 });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(authorEmail)) {
    return NextResponse.json({ error: "Correo invalido." }, { status: 400 });
  }

  try {
    const result = await createComment({
      authorEmail,
      authorName,
      content,
      postId
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo comentar.";

    if (message.toLowerCase().includes("row-level security")) {
      return NextResponse.json(
        {
          error:
            "Supabase esta bloqueando los comentarios por RLS. Debes crear una politica de INSERT para blog_comments."
        },
        { status: 403 }
      );
    }

    return NextResponse.json(
      { error: getSafeError(error, "No se pudo enviar el comentario.") },
      { status: 400 }
    );
  }
}
