import { NextResponse } from "next/server";
import { requireAdminApi } from "../../../../lib/admin-auth";
import { slugify } from "../../../../lib/blog";
import { createClient } from "../../../../lib/supabase/server";

export const dynamic = "force-dynamic";

const bucket = (process.env.SUPABASE_BLOG_IMAGES_BUCKET ?? "blog-images").trim();
const featuredFolder = "featured";
const maxImageSize = 5 * 1024 * 1024;
const allowedImageTypes = new Map([
  ["image/jpeg", "jpeg"],
  ["image/png", "png"],
  ["image/webp", "webp"]
]);
const allowedImageExtensions = new Set(["jpg", "jpeg", "png", "webp"]);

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

function extractStoragePath(value: string) {
  if (!value) {
    return "";
  }

  const marker = `/storage/v1/object/public/${bucket}/`;
  const markerIndex = value.indexOf(marker);

  if (markerIndex >= 0) {
    return decodeURIComponent(value.slice(markerIndex + marker.length));
  }

  return value.replace(/^\/+/, "");
}

export async function POST(request: Request) {
  const denied = await guardAdminApi();

  if (denied) {
    return denied;
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const rawSlug = String(formData.get("slug") ?? "");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Imagen requerida." }, { status: 400 });
  }

  const typeExtension = allowedImageTypes.get(file.type);
  const originalExtension = file.name.split(".").pop()?.toLowerCase() ?? "";
  const extension = allowedImageExtensions.has(originalExtension)
    ? originalExtension
    : typeExtension;

  if (!extension) {
    return NextResponse.json(
      { error: "Formato no permitido. Usa JPG, PNG o WEBP." },
      { status: 400 }
    );
  }

  if (file.size > maxImageSize) {
    return NextResponse.json(
      { error: "La imagen no puede superar 5 MB." },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  const fileSlug =
    slugify(rawSlug) || slugify(file.name.replace(/\.[^.]+$/, "")) || "blog-image";
  const fileName = `${fileSlug}-${Date.now()}.${extension}`;
  const path = `${featuredFolder}/${fileName}`;
  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: "3600",
    contentType: file.type,
    upsert: false
  });

  if (error) {
    const normalizedError = error.message.toLowerCase();
    const isRlsError = normalizedError.includes("row-level security");
    const isBucketError =
      normalizedError.includes("bucket") ||
      normalizedError.includes("not found") ||
      normalizedError.includes("does not exist");

    return NextResponse.json(
      {
        bucket,
        path,
        error: isRlsError
          ? `Supabase Storage bloqueo la subida por RLS en el bucket "${bucket}". Crea una policy de INSERT para storage.objects.`
          : isBucketError
            ? `No se encontro el bucket "${bucket}". Verifica que SUPABASE_BLOG_IMAGES_BUCKET coincida exactamente con el bucket de Supabase.`
          : getSafeError(error, `No se pudo subir la imagen destacada al bucket ${bucket}.`)
      },
      { status: 400 }
    );
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);

  if (!data.publicUrl) {
    return NextResponse.json(
      {
        error:
          `La imagen se subio, pero no se pudo obtener la URL publica. Verifica si el bucket ${bucket} es publico.`
      },
      { status: 400 }
    );
  }

  return NextResponse.json({ bucket, path, url: data.publicUrl });
}

export async function DELETE(request: Request) {
  const denied = await guardAdminApi();

  if (denied) {
    return denied;
  }

  const { searchParams } = new URL(request.url);
  const path = extractStoragePath(searchParams.get("path") ?? "");

  if (!path) {
    return NextResponse.json({ error: "Ruta de imagen requerida." }, { status: 400 });
  }

  const supabase = await createClient();
  const { error } = await supabase.storage.from(bucket).remove([path]);

  if (error) {
    return NextResponse.json(
      { error: getSafeError(error, "No se pudo eliminar la imagen.") },
      { status: 400 }
    );
  }

  return NextResponse.json({ deleted: true });
}
