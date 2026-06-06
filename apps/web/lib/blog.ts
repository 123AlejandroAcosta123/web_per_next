import { createClient } from "./supabase/server";

export type BlogPostStatus = "draft" | "published";

export type BlogCategory = {
  id: string;
  name: string;
  slug: string;
};

export type BlogTag = {
  id: string;
  name: string;
  slug: string;
};

export type BlogCommentStatus = "pending" | "approved" | "rejected";

export type BlogComment = {
  id: string;
  postId: string;
  authorName: string;
  authorEmail: string;
  content: string;
  status: BlogCommentStatus;
  createdAt: string;
};

export type BlogPost = {
  id: string;
  title: string;
  slug: string;
  category: string;
  categoryId: string;
  author: string;
  publishedAt: string;
  excerpt: string;
  content: string;
  image: string;
  metaTitle: string;
  metaDescription: string;
  tags: string[];
  tagIds: string[];
  status: BlogPostStatus;
  createdAt: string;
  updatedAt: string;
};

export type BlogPostInput = {
  id?: string;
  title: string;
  slug: string;
  category?: string;
  categoryId: string;
  author: string;
  publishedAt: string;
  excerpt: string;
  content: string;
  image: string;
  metaTitle: string;
  metaDescription: string;
  tags?: string[];
  tagIds: string[];
  status: BlogPostStatus;
};

type BlogPostRow = {
  id: string;
  title: string | null;
  slug: string | null;
  category_id: string | null;
  published_at: string | null;
  excerpt: string | null;
  content: string | null;
  featured_image: string | null;
  meta_title: string | null;
  meta_description: string | null;
  status: BlogPostStatus | null;
  created_at: string | null;
  updated_at: string | null;
  blog_categories?: BlogCategoryRow | BlogCategoryRow[] | null;
  blog_post_tags?: BlogPostTagRow[] | null;
};

type BlogCategoryRow = {
  id: string;
  name: string | null;
  slug: string | null;
};

type BlogTagRow = {
  id: string;
  name: string | null;
  slug: string | null;
};

type BlogPostTagRow = {
  tag_id?: string | null;
  blog_tags?: BlogTagRow | BlogTagRow[] | null;
};

const fallbackImage = "/hero-creative-director.png";
const storageBucket = process.env.SUPABASE_BLOG_IMAGES_BUCKET ?? "blog-images";

export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

function normalizeCategory(category: BlogPostRow["blog_categories"]) {
  const value = Array.isArray(category) ? category[0] : category;

  return value
    ? {
        id: value.id,
        name: value.name ?? "Sin categoria",
        slug: value.slug ?? slugify(value.name ?? "sin-categoria")
      }
    : {
        id: "",
        name: "Sin categoria",
        slug: "sin-categoria"
      };
}

function normalizeTags(rows: BlogPostTagRow[] | null | undefined) {
  return (rows ?? []).reduce(
    (accumulator, row) => {
      const tag = Array.isArray(row.blog_tags) ? row.blog_tags[0] : row.blog_tags;

      if (!tag?.id) {
        return accumulator;
      }

      accumulator.names.push(tag.name ?? "Tag");
      accumulator.ids.push(tag.id);

      return accumulator;
    },
    { ids: [] as string[], names: [] as string[] }
  );
}

function mapPost(row: BlogPostRow): BlogPost {
  const category = normalizeCategory(row.blog_categories);
  const tags = normalizeTags(row.blog_post_tags);
  const now = new Date().toISOString();

  return {
    id: row.id,
    title: row.title ?? "Publicacion sin titulo",
    slug: row.slug ?? row.id,
    category: category.name,
    categoryId: row.category_id ?? category.id,
    author: "Alejandro Acosta",
    publishedAt: row.published_at ?? row.created_at ?? now,
    excerpt: row.excerpt ?? "",
    content: row.content ?? "",
    image: row.featured_image ?? fallbackImage,
    metaTitle: row.meta_title ?? "",
    metaDescription: row.meta_description ?? "",
    tags: tags.names,
    tagIds: tags.ids,
    status: row.status ?? "draft",
    createdAt: row.created_at ?? now,
    updatedAt: row.updated_at ?? row.created_at ?? now
  };
}

function postSelect() {
  return `
    id,
    title,
    slug,
    category_id,
    published_at,
    excerpt,
    content,
    featured_image,
    meta_title,
    meta_description,
    status,
    created_at,
    updated_at,
    blog_categories (
      id,
      name,
      slug
    ),
    blog_post_tags (
      tag_id,
      blog_tags (
        id,
        name,
        slug
      )
    )
  `;
}

function sortByDate(posts: BlogPost[]) {
  return [...posts].sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

export function isPublished(post: BlogPost, now = new Date()) {
  return post.status === "published" && new Date(post.publishedAt) <= now;
}

export async function getAllPosts() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("blog_posts")
    .select(postSelect())
    .order("published_at", { ascending: false });

  if (error) {
    console.error("Supabase getAllPosts error:", error.message);
    return [];
  }

  return sortByDate(((data ?? []) as unknown as BlogPostRow[]).map(mapPost));
}

export async function getPublishedPosts(limit?: number) {
  const supabase = await createClient();
  let query = supabase
    .from("blog_posts")
    .select(postSelect())
    .eq("status", "published")
    .lte("published_at", new Date().toISOString())
    .order("published_at", { ascending: false });

  if (typeof limit === "number") {
    query = query.limit(limit);
  }

  const { data, error } = await query;

  if (error) {
    console.error("Supabase getPublishedPosts error:", error.message);
    return [];
  }

  return ((data ?? []) as unknown as BlogPostRow[]).map(mapPost);
}

export async function getPostBySlug(slug: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("blog_posts")
    .select(postSelect())
    .eq("slug", slug)
    .eq("status", "published")
    .lte("published_at", new Date().toISOString())
    .maybeSingle();

  if (error) {
    console.error("Supabase getPostBySlug error:", error.message);
    return null;
  }

  return data ? mapPost(data as unknown as BlogPostRow) : null;
}

export async function getRelatedPosts(post: BlogPost, limit = 3) {
  const posts = await getPublishedPosts(12);

  return posts
    .filter((candidate) => candidate.id !== post.id)
    .filter(
      (candidate) =>
        candidate.categoryId === post.categoryId ||
        candidate.tagIds.some((tagId) => post.tagIds.includes(tagId))
    )
    .slice(0, limit);
}

export async function getBlogCategories() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("blog_categories")
    .select("id, name, slug")
    .order("name", { ascending: true });

  if (error) {
    console.error("Supabase getBlogCategories error:", error.message);
    return [];
  }

  return ((data ?? []) as unknown as BlogCategoryRow[]).map((category) => ({
    id: category.id,
    name: category.name ?? "Sin categoria",
    slug: category.slug ?? slugify(category.name ?? "sin-categoria")
  }));
}

export async function getBlogTags() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("blog_tags")
    .select("id, name, slug")
    .order("name", { ascending: true });

  if (error) {
    console.error("Supabase getBlogTags error:", error.message);
    return [];
  }

  return ((data ?? []) as unknown as BlogTagRow[]).map((tag) => ({
    id: tag.id,
    name: tag.name ?? "Tag",
    slug: tag.slug ?? slugify(tag.name ?? "tag")
  }));
}

export async function createBlogTag(name: string) {
  const supabase = await createClient();
  const normalizedName = name.trim();
  const normalizedSlug = slugify(normalizedName);

  if (!normalizedName) {
    throw new Error("El nombre del tag es requerido.");
  }

  if (!normalizedSlug) {
    throw new Error("El tag debe contener letras o numeros.");
  }

  const { data: existingTag, error: existingError } = await supabase
    .from("blog_tags")
    .select("id, name, slug")
    .eq("slug", normalizedSlug)
    .maybeSingle();

  if (existingError) {
    throw new Error(existingError.message);
  }

  if (existingTag) {
    return {
      id: existingTag.id,
      name: existingTag.name ?? normalizedName,
      slug: existingTag.slug ?? normalizedSlug
    };
  }

  const { data, error } = await supabase
    .from("blog_tags")
    .insert({
      name: normalizedName,
      slug: normalizedSlug
    })
    .select("id, name, slug")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return {
    id: data.id,
    name: data.name ?? normalizedName,
    slug: data.slug ?? normalizedSlug
  };
}

export async function savePost(input: BlogPostInput) {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  const normalizedSlug = slugify(input.slug || input.title);
  const publishedAt = input.publishedAt || new Date().toISOString();
  const parsedPublishedAt = new Date(publishedAt);

  if (!input.title?.trim()) {
    throw new Error("El titulo es requerido.");
  }

  if (!normalizedSlug) {
    throw new Error("El slug es requerido.");
  }

  if (!["draft", "published"].includes(input.status)) {
    throw new Error("Estado de publicacion invalido.");
  }

  if (Number.isNaN(parsedPublishedAt.getTime())) {
    throw new Error("Fecha de publicacion invalida.");
  }

  if (input.title.length > 180 || input.excerpt.length > 600 || input.metaTitle.length > 180) {
    throw new Error("Algunos campos superan la longitud permitida.");
  }

  if (!user?.id) {
    throw new Error("No hay usuario autenticado para asignar author_id.");
  }

  const payload = {
    title: input.title.trim(),
    slug: normalizedSlug,
    author_id: user.id,
    category_id: input.categoryId || null,
    published_at: parsedPublishedAt.toISOString(),
    excerpt: input.excerpt.trim(),
    content: input.content.trim(),
    featured_image: input.image || null,
    meta_title: input.metaTitle.trim(),
    meta_description: input.metaDescription.trim(),
    status: input.status
  };

  const mutation = input.id
    ? supabase
        .from("blog_posts")
        .update(payload)
        .eq("id", input.id)
        .select(postSelect())
        .single()
    : supabase
        .from("blog_posts")
        .insert(payload)
        .select(postSelect())
        .single();

  const { data, error } = await mutation;

  if (error) {
    throw new Error(error.message);
  }

  const post = mapPost(data as unknown as BlogPostRow);
  await replacePostTags(post.id, input.tagIds);

  return (await getPostById(post.id)) ?? post;
}

async function replacePostTags(postId: string, tagIds: string[]) {
  const supabase = await createClient();
  const uniqueTagIds = Array.from(new Set(tagIds.filter(Boolean)));

  const { error: deleteError } = await supabase
    .from("blog_post_tags")
    .delete()
    .eq("post_id", postId);

  if (deleteError) {
    throw new Error(deleteError.message);
  }

  if (uniqueTagIds.length === 0) {
    return;
  }

  const { error: insertError } = await supabase.from("blog_post_tags").insert(
    uniqueTagIds.map((tagId) => ({
      post_id: postId,
      tag_id: tagId
    }))
  );

  if (insertError) {
    throw new Error(insertError.message);
  }
}

export async function deletePost(id: string) {
  const supabase = await createClient();
  const post = await getPostById(id);
  const warnings: string[] = [];

  const { error: tagError } = await supabase
    .from("blog_post_tags")
    .delete()
    .eq("post_id", id);

  if (tagError && !isMissingColumnError(tagError.message)) {
    throw new Error(tagError.message);
  }

  await deletePostComments(id, warnings);

  const { error } = await supabase.from("blog_posts").delete().eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  const imagePath = getStoragePathFromPublicUrl(post?.image ?? "");

  if (imagePath) {
    const { error: imageError } = await supabase.storage
      .from(storageBucket)
      .remove([imagePath]);

    if (imageError) {
      warnings.push(`La publicacion se elimino, pero la imagen no pudo borrarse del Storage: ${imageError.message}`);
    }
  }

  return {
    deleted: true,
    imageDeleted: Boolean(imagePath) && warnings.length === 0,
    warnings
  };
}

async function deletePostComments(postId: string, warnings: string[]) {
  const supabase = await createClient();
  const postColumns = ["post_id", "blog_post_id", "article_id"];
  let deletedAnySchema = false;

  for (const column of postColumns) {
    const { error } = await supabase
      .from("blog_comments")
      .delete()
      .eq(column, postId);

    if (!error) {
      deletedAnySchema = true;
      continue;
    }

    if (!isMissingColumnError(error.message)) {
      warnings.push(`No se pudieron eliminar comentarios asociados (${column}): ${error.message}`);
    }
  }

  if (!deletedAnySchema) {
    warnings.push("No se encontro una columna de relacion clara para eliminar comentarios asociados.");
  }
}

function getStoragePathFromPublicUrl(imageUrl: string) {
  if (!imageUrl || imageUrl === fallbackImage || imageUrl.startsWith("/")) {
    return null;
  }

  const marker = `/storage/v1/object/public/${storageBucket}/`;
  const markerIndex = imageUrl.indexOf(marker);

  if (markerIndex === -1) {
    return null;
  }

  const pathWithQuery = imageUrl.slice(markerIndex + marker.length);
  const [path] = pathWithQuery.split("?");

  return path ? decodeURIComponent(path) : null;
}

export async function getPostById(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("blog_posts")
    .select(postSelect())
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Supabase getPostById error:", error.message);
    return null;
  }

  return data ? mapPost(data as unknown as BlogPostRow) : null;
}

export async function getApprovedComments(postId: string) {
  const supabase = await createClient();
  const approvedQuery = await supabase
    .from("blog_comments")
    .select("*")
    .eq("post_id", postId)
    .eq("status", "approved")
    .order("created_at", { ascending: false });

  if (!approvedQuery.error) {
    return ((approvedQuery.data ?? []) as unknown as Array<Record<string, string | null>>).map((comment) =>
      mapComment(comment, postId)
    );
  }

  if (!approvedQuery.error.message.includes("does not exist")) {
    console.error("Supabase getApprovedComments error:", approvedQuery.error.message);
    return [];
  }

  const fallbackQuery = await supabase
    .from("blog_comments")
    .select("*")
    .eq("post_id", postId)
    .order("created_at", { ascending: false });

  if (fallbackQuery.error) {
    console.error("Supabase getApprovedComments fallback error:", fallbackQuery.error.message);
    return [];
  }

  return ((fallbackQuery.data ?? []) as unknown as Array<Record<string, unknown>>)
    .map((comment) => mapComment(comment, postId))
    .filter((comment) => comment.status === "approved");
}

export async function getPendingComments() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("blog_comments")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Supabase getPendingComments error:", error.message);
    return [];
  }

  return ((data ?? []) as unknown as Array<Record<string, string | null>>).map((comment) =>
    mapComment(comment)
  );
}

export async function createComment(input: {
  postId: string;
  authorName: string;
  authorEmail: string;
  content: string;
}) {
  const supabase = await createClient();
  const payloads = buildCommentPayloads(input);
  const errors: string[] = [];

  for (const payload of payloads) {
    const { error } = await supabase.from("blog_comments").insert(payload);

    if (!error) {
      return { created: true };
    }

    errors.push(error.message);

    if (!isRecoverableCommentInsertError(error.message)) {
      throw new Error(error.message);
    }
  }

  const uniqueErrors = Array.from(new Set(errors)).slice(-4).join(" | ");

  throw new Error(
    `No se pudo guardar el comentario con la estructura actual. Detalle: ${uniqueErrors}`
  );
}

function isMissingColumnError(message: string) {
  const normalizedMessage = message.toLowerCase();

  return (
    normalizedMessage.includes("does not exist") ||
    normalizedMessage.includes("could not find") ||
    normalizedMessage.includes("schema cache")
  );
}

function isRecoverableCommentInsertError(message: string) {
  const normalizedMessage = message.toLowerCase();

  if (normalizedMessage.includes("row-level security")) {
    return false;
  }

  return (
    isMissingColumnError(message) ||
    normalizedMessage.includes("null value in column") ||
    normalizedMessage.includes("not-null constraint")
  );
}

function buildCommentPayloads(input: {
  postId: string;
  authorName: string;
  authorEmail: string;
  content: string;
}) {
  const cleanName = input.authorName.trim();
  const cleanEmail = input.authorEmail.trim();
  const cleanContent = input.content.trim();
  const postColumns = ["post_id", "blog_post_id", "article_id"];
  const contentColumns = [
    "comment",
    "content",
    "comment_text",
    "comentario",
    "message",
    "mensaje",
    "body",
    "text"
  ];
  const identityVariants: Array<Record<string, string>> = [
    { author_name: cleanName, author_email: cleanEmail },
    { name: cleanName, email: cleanEmail },
    { nombre: cleanName, correo: cleanEmail },
    { full_name: cleanName, email: cleanEmail },
    { visitor_name: cleanName, visitor_email: cleanEmail },
    { guest_name: cleanName, guest_email: cleanEmail },
    {}
  ];
  const moderationVariants: Array<Record<string, string | boolean>> = [
    {},
    { is_approved: false, pending_state: true },
    { status: "pending" },
    { state: "pending" },
    { approved: false },
    { is_approved: false },
    { is_published: false }
  ];
  const payloads: Array<Record<string, string | boolean>> = [];

  for (const postColumn of postColumns) {
    for (const contentColumn of contentColumns) {
      for (const identity of identityVariants) {
        for (const moderation of moderationVariants) {
          payloads.push({
            [postColumn]: input.postId,
            [contentColumn]: cleanContent,
            ...identity,
            ...moderation
          });
        }
      }
    }
  }

  return payloads;
}

function mapComment(
  comment: Record<string, unknown>,
  fallbackPostId = ""
): BlogComment {
  const getString = (...keys: string[]) => {
    for (const key of keys) {
      const value = comment[key];

      if (typeof value === "string" && value.trim().length > 0) {
        return value;
      }
    }

    return "";
  };

  return {
    id: getString("id"),
    postId: getString("post_id", "blog_post_id", "article_id") || fallbackPostId,
    authorName:
      getString("author_name", "name", "nombre", "author", "full_name", "visitor_name", "guest_name") ||
      "Visitante",
    authorEmail: getString("author_email", "email", "correo", "visitor_email", "guest_email"),
    content:
      getString("content", "comment", "comment_text", "comentario", "message", "mensaje", "body", "text"),
    status: normalizeCommentStatus(comment),
    createdAt: getString("created_at") || new Date().toISOString()
  };
}

export async function updateCommentStatus(id: string, status: BlogCommentStatus) {
  const supabase = await createClient();
  const payloads = getCommentStatusPayloads(status);
  const errors: string[] = [];

  for (const payload of payloads) {
    const { error } = await supabase
      .from("blog_comments")
      .update(payload)
      .eq("id", id);

    if (!error) {
      const usesOnlyApprovalBoolean =
        Object.keys(payload).length === 1 && "is_approved" in payload;

      return {
        updated: true,
        status,
        warning:
          status === "rejected" && usesOnlyApprovalBoolean
            ? "El comentario se marco como no aprobado usando is_approved=false. Para diferenciar rechazados de pendientes de forma permanente, agrega una columna status o permite is_approved nullable."
            : undefined
      };
    }

    errors.push(error.message);

    if (!isMissingColumnError(error.message)) {
      throw new Error(error.message);
    }
  }

  throw new Error(
    `No se pudo guardar el estado del comentario. La tabla blog_comments necesita columnas de moderacion como is_approved y pending_state, o una columna status/state. Detalle: ${Array.from(new Set(errors)).slice(-3).join(" | ")}`
  );
}

function normalizeCommentStatus(comment: Record<string, unknown>): BlogCommentStatus {
  const statusCandidate =
    typeof comment.status === "string"
      ? comment.status
      : typeof comment.state === "string"
        ? comment.state
        : typeof comment.moderation_status === "string"
          ? comment.moderation_status
          : "";
  const normalized = statusCandidate.toLowerCase();

  if (normalized === "approved" || normalized === "aprobado") {
    return "approved";
  }

  if (normalized === "rejected" || normalized === "rechazado") {
    return "rejected";
  }

  if (
    comment.approved === true ||
    comment.is_approved === true ||
    comment.is_published === true
  ) {
    return "approved";
  }

  if (comment.is_approved === false && comment.pending_state === true) {
    return "pending";
  }

  if (
    comment.is_rejected === true ||
    comment.rejected === true ||
    (comment.is_approved === false && comment.pending_state === false)
  ) {
    return "rejected";
  }

  return "pending";
}

function getCommentStatusPayloads(status: BlogCommentStatus) {
  const payloads: Array<Record<string, string | boolean>> = [
    { status },
    { state: status },
    { moderation_status: status }
  ];

  if (status === "approved") {
    payloads.push(
      { is_approved: true, pending_state: false },
      { is_approved: true },
      { is_approved: true, is_rejected: false },
      { approved: true },
      { is_published: true }
    );
  }

  if (status === "rejected") {
    payloads.push(
      { is_approved: false, pending_state: false },
      { is_approved: false },
      { is_rejected: true, is_approved: false },
      { rejected: true },
      { is_published: false }
    );
  }

  if (status === "pending") {
    payloads.push(
      { is_approved: false, pending_state: true },
      { is_approved: false },
      { is_approved: false, is_rejected: false },
      { approved: false },
      { is_published: false }
    );
  }

  return payloads;
}

export function getReadingTime(content: string) {
  const words = content
    .replace(/<[^>]*>/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 190));

  return `${minutes} min de lectura`;
}
