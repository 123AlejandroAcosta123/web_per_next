import { NextResponse } from "next/server";
import { requireAdminApi } from "../../../../lib/admin-auth";
import { getPendingComments, updateCommentStatus } from "../../../../lib/blog";
import type { BlogCommentStatus } from "../../../../lib/blog";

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

  const comments = await getPendingComments();

  return NextResponse.json({ comments });
}

export async function PUT(request: Request) {
  const denied = await guardAdminApi();

  if (denied) {
    return denied;
  }

  const body = (await request.json()) as {
    id?: string;
    status?: BlogCommentStatus;
  };

  if (!body.id || !body.status) {
    return NextResponse.json({ error: "Datos incompletos." }, { status: 400 });
  }

  if (!["pending", "approved", "rejected"].includes(body.status)) {
    return NextResponse.json({ error: "Estado invalido." }, { status: 400 });
  }

  try {
    const result = await updateCommentStatus(body.id, body.status);

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: getSafeError(error, "No se pudo actualizar el comentario.") },
      { status: 400 }
    );
  }
}
