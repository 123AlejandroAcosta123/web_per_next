"use client";

import { useEffect, useMemo, useState } from "react";
import { AdminLogoutButton } from "./AdminLogoutButton";
import { RichTextEditor } from "./RichTextEditor";
import type {
  BlogCategory,
  BlogComment,
  BlogCommentStatus,
  BlogPost,
  BlogPostStatus,
  BlogTag
} from "../lib/blog";

type BlogAdminPanelProps = {
  initialCategories: BlogCategory[];
  initialComments: BlogComment[];
  initialPosts: BlogPost[];
  initialTags: BlogTag[];
};

type BlogPostForm = Omit<BlogPost, "tags"> & {
  tags: string;
};

type AdminFetchData = {
  categories: BlogCategory[];
  posts: BlogPost[];
  tags: BlogTag[];
};

type StorageUploadResult = {
  bucket: string;
  path: string;
  url: string;
};

type AdminNotice = {
  description: string;
  title: string;
  tone: "success" | "error" | "info";
};

type AdminModule = "dashboard" | "posts" | "comments" | "settings";

const fallbackImage = "/hero-creative-director.png";
const maxFeaturedImageSize = 5 * 1024 * 1024;
const allowedFeaturedImageTypes = ["image/jpeg", "image/png", "image/webp"];
const commentStatusLabels: Record<BlogCommentStatus, string> = {
  approved: "Aprobado",
  pending: "Pendiente",
  rejected: "Rechazado"
};
const postStatusLabels: Record<BlogPostStatus, string> = {
  draft: "Borrador",
  published: "Publicado"
};

const emptyPost = (categories: BlogCategory[]): BlogPostForm => {
  const now = new Date().toISOString();
  const firstCategory = categories[0];

  return {
    id: "",
    title: "",
    slug: "",
    category: firstCategory?.name ?? "Sin categoria",
    categoryId: firstCategory?.id ?? "",
    author: "Alejandro Acosta",
    publishedAt: now,
    excerpt: "",
    content: "",
    image: fallbackImage,
    metaTitle: "",
    metaDescription: "",
    tags: "",
    tagIds: [],
    status: "draft",
    createdAt: now,
    updatedAt: now
  };
};

function toForm(post: BlogPost): BlogPostForm {
  return {
    ...post,
    tags: post.tags.join(", ")
  };
}

function toPayload(form: BlogPostForm) {
  return {
    id: form.id || undefined,
    title: form.title,
    slug: form.slug,
    categoryId: form.categoryId,
    author: form.author,
    publishedAt: form.publishedAt,
    excerpt: form.excerpt,
    content: form.content,
    image: form.image,
    metaTitle: form.metaTitle,
    metaDescription: form.metaDescription,
    tagIds: form.tagIds,
    status: form.status
  };
}

function getPlainTextContent(value: string) {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function BlogAdminPanel({
  initialCategories,
  initialComments,
  initialPosts,
  initialTags
}: BlogAdminPanelProps) {
  const [posts, setPosts] = useState(initialPosts);
  const [categories, setCategories] = useState(initialCategories);
  const [tags, setTags] = useState(initialTags);
  const [comments, setComments] = useState(initialComments);
  const [selectedId, setSelectedId] = useState(initialPosts[0]?.id ?? "");
  const [form, setForm] = useState<BlogPostForm>(
    initialPosts[0] ? toForm(initialPosts[0]) : emptyPost(initialCategories)
  );
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState<AdminNotice | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFeaturedImage, setSelectedFeaturedImage] = useState<File | null>(null);
  const [commentFilter, setCommentFilter] = useState<BlogCommentStatus | "all">("all");
  const [selectedCommentPostId, setSelectedCommentPostId] = useState("all");
  const [activeModule, setActiveModule] = useState<AdminModule>("dashboard");
  const [newTagName, setNewTagName] = useState("");
  const [isCreatingTag, setIsCreatingTag] = useState(false);

  const filteredComments = comments.filter(
    (comment) =>
      (commentFilter === "all" || comment.status === commentFilter) &&
      (selectedCommentPostId === "all" || comment.postId === selectedCommentPostId)
  );
  const publishedPosts = posts.filter((post) => post.status === "published").length;
  const draftPosts = posts.filter((post) => post.status === "draft").length;
  const pendingComments = comments.filter((comment) => comment.status === "pending").length;
  const approvedComments = comments.filter((comment) => comment.status === "approved").length;
  const rejectedComments = comments.filter((comment) => comment.status === "rejected").length;
  const adminNav = useMemo(
    () =>
      [
        { id: "dashboard", label: "Dashboard", marker: "01" },
        { id: "posts", label: "Gestionar Noticias", marker: "02" },
        { id: "comments", label: "Revisar Comentarios", marker: "03" },
        { id: "settings", label: "Configuracion", marker: "04" }
      ] satisfies Array<{ id: AdminModule; label: string; marker: string }>,
    []
  );

  useEffect(() => {
    let cleanup = () => {};

    async function setupAnimation() {
      const { gsap } = await import("gsap");

      const context = gsap.context(() => {
        gsap.fromTo(
          ".blog-admin__module",
          { autoAlpha: 0, y: 18 },
          { autoAlpha: 1, duration: 0.48, ease: "power3.out", y: 0 }
        );

        gsap.fromTo(
          ".blog-admin__module .blog-admin__stagger",
          { autoAlpha: 0, y: 16 },
          {
            autoAlpha: 1,
            duration: 0.52,
            ease: "power3.out",
            stagger: 0.045,
            y: 0
          }
        );
      });

      cleanup = () => context.revert();
    }

    setupAnimation();

    return () => cleanup();
  }, [activeModule]);

  const updateField = <Key extends keyof BlogPostForm>(
    key: Key,
    value: BlogPostForm[Key]
  ) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const showNotice = (nextNotice: AdminNotice) => {
    setNotice(nextNotice);
  };

  const validatePostForm = (formToValidate: BlogPostForm) => {
    const missingFields = [
      !formToValidate.title.trim() ? "titulo" : "",
      !formToValidate.categoryId ? "categoria" : "",
      !formToValidate.excerpt.trim() ? "resumen corto" : "",
      !getPlainTextContent(formToValidate.content) ? "contenido completo" : ""
    ].filter(Boolean);

    if (missingFields.length === 0) {
      return true;
    }

    showNotice({
      description: `Antes de guardar completa: ${missingFields.join(", ")}.`,
      title: "Faltan campos por llenar",
      tone: "error"
    });

    return false;
  };

  const refreshPosts = async () => {
    const response = await fetch("/api/admin/posts");
    const data = (await response.json()) as AdminFetchData;

    if (!response.ok) {
      throw new Error("No se pudo actualizar el listado.");
    }

    setCategories(data.categories);
    setPosts(data.posts);
    setTags(data.tags);
    return data.posts;
  };

  const refreshComments = async () => {
    const response = await fetch("/api/admin/comments");
    const data = (await response.json()) as { comments: BlogComment[] };

    if (response.ok) {
      setComments(data.comments);
    }
  };

  const saveCurrentPost = async (overrideStatus?: BlogPostStatus) => {
    const formToSave = {
      ...form,
      status: overrideStatus ?? form.status
    };

    if (!validatePostForm(formToSave)) {
      return;
    }

    setIsSaving(true);
    setMessage("Guardando...");
    let featuredImageUrl = formToSave.image;
    let uploadedImage: StorageUploadResult | null = null;

    if (selectedFeaturedImage) {
      setIsUploading(true);

      try {
        uploadedImage = await uploadImage(selectedFeaturedImage, formToSave);
        featuredImageUrl = uploadedImage.url;
      } catch (error) {
        showNotice({
          description: error instanceof Error ? error.message : "No se pudo subir la imagen.",
          title: "No se pudo subir la imagen",
          tone: "error"
        });
        setMessage("");
        setIsUploading(false);
        setIsSaving(false);
        return;
      }

      setIsUploading(false);
    }

    const response = await fetch("/api/admin/posts", {
      body: JSON.stringify(toPayload({ ...formToSave, image: featuredImageUrl })),
      headers: {
        "Content-Type": "application/json"
      },
      method: formToSave.id ? "PUT" : "POST"
    });

    const data = (await response.json()) as { error?: string; post?: BlogPost };

    if (!response.ok || !data.post) {
      showNotice({
        description: data.error ?? "No se pudo guardar la publicacion.",
        title: "Error al guardar",
        tone: "error"
      });
      if (uploadedImage?.url) {
        await fetch(`/api/admin/blog-image?path=${encodeURIComponent(uploadedImage.url)}`, {
          method: "DELETE"
        });
      }
      setIsSaving(false);
      return;
    }

    if (selectedFeaturedImage && formToSave.image && formToSave.image !== fallbackImage) {
      await fetch(`/api/admin/blog-image?path=${encodeURIComponent(formToSave.image)}`, {
        method: "DELETE"
      });
    }

    const nextPosts = await refreshPosts();

    setSelectedId(data.post.id);
    setForm(toForm(nextPosts.find((post) => post.id === data.post?.id) ?? data.post));
    setSelectedFeaturedImage(null);
    setMessage("");
    showNotice({
      description: "La publicacion se guardo correctamente.",
      title: "Publicacion guardada",
      tone: "success"
    });
    setIsSaving(false);
  };

  const deleteCurrentPost = async () => {
    if (!form.id) {
      setForm(emptyPost(categories));
      setSelectedId("");
      return;
    }

    const confirmed = window.confirm("Seguro que quieres eliminar esta publicacion?");

    if (!confirmed) {
      return;
    }

    setMessage("Eliminando...");

    const response = await fetch(`/api/admin/posts?id=${form.id}`, {
      method: "DELETE"
    });
    const data = (await response.json()) as { error?: string; warnings?: string[] };

    if (!response.ok) {
      showNotice({
        description: data.error ?? "No se pudo eliminar.",
        title: "Error al eliminar",
        tone: "error"
      });
      setMessage("");
      return;
    }

    const nextPosts = await refreshPosts();
    const nextPost = nextPosts[0];

    setSelectedId(nextPost?.id ?? "");
    setForm(nextPost ? toForm(nextPost) : emptyPost(categories));
    setMessage("");
    showNotice({
      description: data.warnings?.length
        ? `Publicacion eliminada con advertencias: ${data.warnings.join(" ")}`
        : "Publicacion eliminada junto con sus recursos asociados.",
      title: "Publicacion eliminada",
      tone: data.warnings?.length ? "info" : "success"
    });
  };

  const selectPost = (id: string) => {
    const post = posts.find((item) => item.id === id);

    if (!post) {
      return;
    }

    setSelectedId(id);
    setForm(toForm(post));
    setMessage("");
  };

  const createNewPost = () => {
    setSelectedId("");
    setForm(emptyPost(categories));
    setMessage("");
  };

  const toggleTag = (tagId: string) => {
    setForm((current) => {
      const exists = current.tagIds.includes(tagId);

      return {
        ...current,
        tagIds: exists
          ? current.tagIds.filter((currentTagId) => currentTagId !== tagId)
          : [...current.tagIds, tagId]
      };
    });
  };

  const createNewTag = async () => {
    const name = newTagName.trim();

    if (!name) {
      showNotice({
        description: "Escribe el nombre del tag antes de agregarlo.",
        title: "Tag requerido",
        tone: "error"
      });
      return;
    }

    setIsCreatingTag(true);

    const response = await fetch("/api/admin/tags", {
      body: JSON.stringify({ name }),
      headers: {
        "Content-Type": "application/json"
      },
      method: "POST"
    });
    const data = (await response.json()) as { error?: string; tag?: BlogTag };

    setIsCreatingTag(false);

    if (!response.ok || !data.tag) {
      showNotice({
        description: data.error ?? "No se pudo crear el tag.",
        title: "Error al crear tag",
        tone: "error"
      });
      return;
    }

    const createdTag = data.tag;

    setTags((current) => {
      const exists = current.some((tag) => tag.id === createdTag.id);

      return exists ? current : [...current, createdTag];
    });
    setForm((current) => ({
      ...current,
      tagIds: current.tagIds.includes(createdTag.id)
        ? current.tagIds
        : [...current.tagIds, createdTag.id]
    }));
    setNewTagName("");
    showNotice({
      description: `El tag "${createdTag.name}" fue agregado y seleccionado en esta publicacion.`,
      title: "Tag creado",
      tone: "success"
    });
  };

  const prepareImage = (file: File | null) => {
    if (!file) {
      return;
    }

    if (!allowedFeaturedImageTypes.includes(file.type)) {
      showNotice({
        description: "Formato no permitido. Usa JPG, PNG o WEBP.",
        title: "Imagen no valida",
        tone: "error"
      });
      return;
    }

    if (file.size > maxFeaturedImageSize) {
      showNotice({
        description: "La imagen destacada no puede superar 5 MB.",
        title: "Imagen demasiado pesada",
        tone: "error"
      });
      return;
    }

    setSelectedFeaturedImage(file);
    setMessage("");
  };

  const uploadImage = async (file: File, currentForm: BlogPostForm) => {
    const body = new FormData();
    body.append("file", file);
    body.append("slug", currentForm.slug || currentForm.title || file.name);

    const response = await fetch("/api/admin/blog-image", {
      body,
      method: "POST"
    });
    const data = (await response.json()) as {
      bucket?: string;
      error?: string;
      path?: string;
      url?: string;
    };

    if (!response.ok || !data.url || !data.bucket || !data.path) {
      throw new Error(data.error ?? "No se pudo subir la imagen.");
    }

    return {
      bucket: data.bucket,
      path: data.path,
      url: data.url
    };
  };

  const removeImage = async () => {
    if (form.image && form.image !== fallbackImage) {
      await fetch(`/api/admin/blog-image?path=${encodeURIComponent(form.image)}`, {
        method: "DELETE"
      });
    }

    updateField("image", fallbackImage);
    setSelectedFeaturedImage(null);
    showNotice({
      description: "La imagen destacada fue removida.",
      title: "Imagen removida",
      tone: "info"
    });
  };

  const updateComment = async (id: string, status: BlogCommentStatus) => {
    const response = await fetch("/api/admin/comments", {
      body: JSON.stringify({ id, status }),
      headers: {
        "Content-Type": "application/json"
      },
      method: "PUT"
    });
    const data = (await response.json()) as {
      error?: string;
      status?: BlogCommentStatus;
      warning?: string;
    };

    if (response.ok) {
      setComments((current) =>
        current.map((comment) =>
          comment.id === id ? { ...comment, status: data.status ?? status } : comment
        )
      );
      setMessage(
        data.warning ??
          `Comentario marcado como ${commentStatusLabels[status].toLowerCase()}.`
      );
      showNotice({
        description:
          data.warning ??
          `Comentario marcado como ${commentStatusLabels[status].toLowerCase()}.`,
        title: "Comentario actualizado",
        tone: data.warning ? "info" : "success"
      });
      return;
    }

    setMessage("");
    showNotice({
      description: data.error ?? "No se pudo actualizar el comentario.",
      title: "Error al actualizar",
      tone: "error"
    });
  };

  return (
    <main className="blog-admin">
      {notice ? (
        <div
          aria-modal="true"
          className="blog-admin__notice-backdrop"
          onClick={() => setNotice(null)}
          role="dialog"
        >
          <div
            className="blog-admin__notice"
            data-tone={notice.tone}
            onClick={(event) => event.stopPropagation()}
          >
            <span>{notice.tone === "success" ? "OK" : notice.tone === "error" ? "!" : "i"}</span>
            <div>
              <h2>{notice.title}</h2>
              <p>{notice.description}</p>
            </div>
            <button aria-label="Cerrar aviso" onClick={() => setNotice(null)} type="button">
              Cerrar
            </button>
          </div>
        </div>
      ) : null}

      <div className="blog-admin__shell">
        <aside className="blog-admin__nav" aria-label="Navegacion administrativa">
          <div className="blog-admin__brand">
            <span>AA</span>
            <div>
              <strong>Content OS</strong>
              <small>Supabase CMS</small>
            </div>
          </div>

          <nav>
            {adminNav.map((item) => (
              <button
                data-active={activeModule === item.id}
                key={item.id}
                onClick={() => setActiveModule(item.id)}
                type="button"
              >
                <span>{item.marker}</span>
                {item.label}
              </button>
            ))}
          </nav>

          <div className="blog-admin__nav-stats">
            <span>{posts.length} articulos</span>
            <span>{pendingComments} pendientes</span>
          </div>

          <AdminLogoutButton className="blog-admin__logout" />
        </aside>

        <section className="blog-admin__workspace">
          <header className="blog-admin__header blog-admin__stagger">
            <div>
              <p>Administracion</p>
              <h1>Gestor de publicaciones</h1>
              <span>
                Un panel editorial para crear, programar y moderar contenido desde
                Supabase con una experiencia limpia y premium.
              </span>
            </div>
          </header>

          {activeModule === "dashboard" ? (
            <section className="blog-admin__module" aria-label="Dashboard">
              <div className="blog-admin__dashboard">
                {[
                  ["Publicadas", publishedPosts],
                  ["Borradores", draftPosts],
                  ["Comentarios pendientes", pendingComments],
                  ["Comentarios aprobados", approvedComments]
                ].map(([label, value]) => (
                  <article className="blog-admin__metric blog-admin__stagger" key={label}>
                    <span>{label}</span>
                    <strong>{value}</strong>
                  </article>
                ))}
              </div>

              <div className="blog-admin__quick">
                <article className="blog-admin__quick-card blog-admin__stagger">
                  <span>Noticias</span>
                  <h2>Gestiona el contenido editorial</h2>
                  <p>
                    Crea articulos, actualiza estados, optimiza SEO y controla las
                    imagenes destacadas desde un solo modulo.
                  </p>
                  <button onClick={() => setActiveModule("posts")} type="button">
                    Abrir noticias
                  </button>
                </article>
                <article className="blog-admin__quick-card blog-admin__stagger">
                  <span>Comentarios</span>
                  <h2>Revisa la conversacion</h2>
                  <p>
                    Aprueba, rechaza y filtra comentarios para mantener la calidad
                    editorial del blog.
                  </p>
                  <button onClick={() => setActiveModule("comments")} type="button">
                    Revisar comentarios
                  </button>
                </article>
              </div>
            </section>
          ) : null}

          {activeModule === "posts" ? (
            <section className="blog-admin__module" aria-label="Gestion de noticias">
              <div className="blog-admin__layout">
                <aside className="blog-admin__sidebar blog-admin__stagger">
                  <button className="blog-admin__new" onClick={createNewPost} type="button">
                    Nueva publicacion
                  </button>

                  <div className="blog-admin__posts">
                    {posts.map((post) => (
                      <button
                        data-active={selectedId === post.id}
                        key={post.id}
                        onClick={() => selectPost(post.id)}
                        type="button"
                      >
                        <span className="blog-admin__post-thumb">
                          <img alt="" src={post.image} />
                        </span>
                        <span className={`blog-admin__status blog-admin__status--${post.status}`}>
                          {postStatusLabels[post.status]}
                        </span>
                        <strong>{post.title}</strong>
                        <small>
                          {post.category} ·{" "}
                          {new Intl.DateTimeFormat("es-CO", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric"
                          }).format(new Date(post.publishedAt))}
                        </small>
                      </button>
                    ))}
                  </div>

                  {posts.length === 0 ? (
                    <p className="blog-admin__empty">No hay publicaciones todavia.</p>
                  ) : null}
                </aside>

                <section className="blog-admin__form blog-admin__stagger" aria-label="Formulario de publicacion">
                  <div className="blog-admin__row blog-admin__row--two">
                    <label>
                      <span>Titulo</span>
                      <input
                        value={form.title}
                        onChange={(event) => updateField("title", event.target.value)}
                      />
                    </label>
                    <label>
                      <span>Slug SEO</span>
                      <input
                        value={form.slug}
                        onChange={(event) => updateField("slug", event.target.value)}
                      />
                    </label>
                  </div>

                  <div className="blog-admin__row blog-admin__row--three">
                    <label>
                      <span>Categoria</span>
                      <select
                        value={form.categoryId}
                        onChange={(event) => {
                          const category = categories.find(
                            (item) => item.id === event.target.value
                          );

                          updateField("categoryId", event.target.value);
                          updateField("category", category?.name ?? "Sin categoria");
                        }}
                      >
                        <option value="">Selecciona categoria</option>
                        {categories.map((category) => (
                          <option key={category.id} value={category.id}>
                            {category.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      <span>Autor</span>
                      <input
                        value={form.author}
                        onChange={(event) => updateField("author", event.target.value)}
                      />
                    </label>
                    <label>
                      <span>Estado</span>
                      <select
                        value={form.status}
                        onChange={(event) =>
                          updateField("status", event.target.value as BlogPostStatus)
                        }
                      >
                        <option value="draft">Borrador</option>
                        <option value="published">Publicado / programado</option>
                      </select>
                    </label>
                  </div>

                  <div className="blog-admin__row blog-admin__row--two">
                    <label>
                      <span>Fecha de publicacion</span>
                      <input
                        type="datetime-local"
                        value={form.publishedAt.slice(0, 16)}
                        onChange={(event) =>
                          updateField("publishedAt", new Date(event.target.value).toISOString())
                        }
                      />
                    </label>
                    <label>
                      <span>Imagen destacada</span>
                      <input
                        accept="image/jpeg,image/png,image/webp"
                        disabled={isSaving || isUploading}
                        onChange={(event) => prepareImage(event.target.files?.[0] ?? null)}
                        type="file"
                      />
                      {selectedFeaturedImage ? (
                        <small>Lista para subir: {selectedFeaturedImage.name}</small>
                      ) : null}
                    </label>
                  </div>

                  <div className="blog-admin__image-tools">
                    <input
                      value={form.image}
                      onChange={(event) => updateField("image", event.target.value)}
                      placeholder="URL de imagen destacada"
                    />
                    <button onClick={removeImage} type="button">
                      Eliminar imagen
                    </button>
                  </div>

                  <label>
                    <span>Resumen corto</span>
                    <textarea
                      rows={3}
                      value={form.excerpt}
                      onChange={(event) => updateField("excerpt", event.target.value)}
                    />
                  </label>

                  <label>
                    <span>Contenido completo enriquecido</span>
                    <RichTextEditor
                      imageUploadSlug={form.slug || form.title || "blog-content"}
                      value={form.content}
                      onChange={(value) => updateField("content", value)}
                    />
                  </label>

                  <div className="blog-admin__row blog-admin__row--two">
                    <label>
                      <span>Meta titulo SEO</span>
                      <input
                        value={form.metaTitle}
                        onChange={(event) => updateField("metaTitle", event.target.value)}
                      />
                    </label>
                    <label>
                      <span>Meta descripcion SEO</span>
                      <input
                        value={form.metaDescription}
                        onChange={(event) =>
                          updateField("metaDescription", event.target.value)
                        }
                      />
                    </label>
                  </div>

                  <fieldset className="blog-admin__tags">
                    <legend>Tags</legend>
                    <div className="blog-admin__tag-create">
                      <input
                        aria-label="Nombre del nuevo tag"
                        onChange={(event) => setNewTagName(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") {
                            event.preventDefault();
                            createNewTag();
                          }
                        }}
                        placeholder="Agregar palabra clave"
                        value={newTagName}
                      />
                      <button
                        disabled={isCreatingTag}
                        onClick={createNewTag}
                        title="Agregar tag"
                        type="button"
                      >
                        {isCreatingTag ? "..." : "+"}
                      </button>
                    </div>
                    {tags.map((tag) => (
                      <label key={tag.id}>
                        <input
                          checked={form.tagIds.includes(tag.id)}
                          onChange={() => toggleTag(tag.id)}
                          type="checkbox"
                        />
                        <span>{tag.name}</span>
                      </label>
                    ))}
                    {tags.length === 0 ? <p>No hay tags configurados.</p> : null}
                  </fieldset>

                  <div className="blog-admin__actions">
                    <button
                      disabled={isSaving || isUploading}
                      onClick={() => saveCurrentPost("published")}
                      type="button"
                    >
                      Publicar
                    </button>
                    <button
                      disabled={isSaving || isUploading}
                      onClick={() => saveCurrentPost("draft")}
                      type="button"
                    >
                      Pasar a borrador
                    </button>
                    <button
                      disabled={isSaving || isUploading}
                      onClick={() => saveCurrentPost()}
                      type="button"
                    >
                      {isSaving ? "Guardando..." : "Guardar publicacion"}
                    </button>
                    <button onClick={deleteCurrentPost} type="button">
                      Eliminar
                    </button>
                    <p aria-live="polite">{message}</p>
                  </div>
                </section>
              </div>
            </section>
          ) : null}

          {activeModule === "comments" ? (
            <section className="blog-admin__module blog-admin__comments" aria-label="Comentarios del blog">
              <div className="blog-admin__module-head blog-admin__stagger">
                <p>Comentarios</p>
                <h2>Panel de revision</h2>
                <span>
                  Filtra conversaciones, revisa el articulo asociado y decide que
                  comentarios se publican.
                </span>
              </div>

              <div className="blog-admin__comment-filters blog-admin__stagger" aria-label="Filtros de comentarios">
                <div className="blog-admin__comment-status-filter">
                  {[
                    ["all", "Todos"],
                    ["pending", "Pendientes"],
                    ["approved", "Aprobados"],
                    ["rejected", "Rechazados"]
                  ].map(([value, label]) => (
                    <button
                      data-active={commentFilter === value}
                      key={value}
                      onClick={() => setCommentFilter(value as BlogCommentStatus | "all")}
                      type="button"
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <label className="blog-admin__comment-post-filter">
                  <span>Filtrar por noticia</span>
                  <select
                    value={selectedCommentPostId}
                    onChange={(event) => setSelectedCommentPostId(event.target.value)}
                  >
                    <option value="all">Todas las noticias</option>
                    {posts.map((post) => (
                      <option key={post.id} value={post.id}>
                        {post.title}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="blog-admin__comment-list">
                {filteredComments.map((comment) => {
                  const relatedPost = posts.find((post) => post.id === comment.postId);

                  return (
                    <article className="blog-admin__stagger" key={comment.id}>
                      <div className="blog-admin__comment-top">
                        <span className={`blog-admin__badge blog-admin__badge--${comment.status}`}>
                          {commentStatusLabels[comment.status]}
                        </span>
                        <time dateTime={comment.createdAt}>
                          {new Intl.DateTimeFormat("es-CO", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric"
                          }).format(new Date(comment.createdAt))}
                        </time>
                      </div>
                      <strong>{comment.authorName}</strong>
                      <small>{comment.authorEmail || "Sin correo registrado"}</small>
                      <em>{relatedPost?.title ?? `Articulo: ${comment.postId || "sin relacion"}`}</em>
                      <p>{comment.content}</p>
                      {comment.status === "pending" ? (
                        <div>
                          <button onClick={() => updateComment(comment.id, "approved")} type="button">
                            Aprobar
                          </button>
                          <button onClick={() => updateComment(comment.id, "rejected")} type="button">
                            Rechazar
                          </button>
                        </div>
                      ) : null}
                    </article>
                  );
                })}
              </div>

              {filteredComments.length === 0 ? (
                <p className="blog-admin__empty">No hay comentarios para este filtro.</p>
              ) : null}
            </section>
          ) : null}

          {activeModule === "settings" ? (
            <section className="blog-admin__module" aria-label="Configuracion">
              <div className="blog-admin__module-head blog-admin__stagger">
                <p>Configuracion</p>
                <h2>Estado del sistema editorial</h2>
                <span>
                  Vista rapida de taxonomias, comentarios y recursos conectados al blog.
                </span>
              </div>
              <div className="blog-admin__settings">
                <article className="blog-admin__quick-card blog-admin__stagger">
                  <span>Categorias</span>
                  <h2>{categories.length}</h2>
                  <p>Categorias disponibles.</p>
                </article>
                <article className="blog-admin__quick-card blog-admin__stagger">
                  <span>Tags</span>
                  <h2>{tags.length}</h2>
                  <p>Etiquetas disponibles.</p>
                </article>
                <article className="blog-admin__quick-card blog-admin__stagger">
                  <span>Moderacion</span>
                  <h2>{rejectedComments}</h2>
                  <p>Comentarios rechazados registrados en el sistema.</p>
                </article>
              </div>
            </section>
          ) : null}
        </section>
      </div>
    </main>
  );
}
