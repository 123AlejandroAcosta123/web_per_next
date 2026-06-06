"use client";

import { FormEvent, useState } from "react";
import type { BlogComment } from "../lib/blog";

type BlogCommentsProps = {
  comments: BlogComment[];
  postId: string;
};

export function BlogComments({ comments, postId }: BlogCommentsProps) {
  const [authorName, setAuthorName] = useState("");
  const [authorEmail, setAuthorEmail] = useState("");
  const [content, setContent] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitComment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage("Enviando comentario...");

    const response = await fetch("/api/blog/comments", {
      body: JSON.stringify({
        authorEmail,
        authorName,
        content,
        postId
      }),
      headers: {
        "Content-Type": "application/json"
      },
      method: "POST"
    });
    const data = (await response.json()) as { error?: string };

    if (!response.ok) {
      setMessage(data.error ?? "No se pudo enviar el comentario.");
      setIsSubmitting(false);
      return;
    }

    setAuthorName("");
    setAuthorEmail("");
    setContent("");
    setMessage("Comentario enviado. Aparecera cuando sea aprobado.");
    setIsSubmitting(false);
  };

  return (
    <section className="blog-comments" aria-label="Comentarios">
      <div className="blog-comments__header">
        <span>Conversacion</span>
        <h2>Comentarios</h2>
      </div>

      <div className="blog-comments__list">
        {comments.map((comment) => (
          <article key={comment.id}>
            <strong>{comment.authorName}</strong>
            <time dateTime={comment.createdAt}>
              {new Intl.DateTimeFormat("es-CO", {
                day: "2-digit",
                month: "short",
                year: "numeric"
              }).format(new Date(comment.createdAt))}
            </time>
            <p>{comment.content}</p>
          </article>
        ))}
      </div>

      {comments.length === 0 ? (
        <p className="blog-comments__empty">
          Todavia no hay comentarios aprobados para este articulo.
        </p>
      ) : null}

      <form className="blog-comments__form" onSubmit={submitComment}>
        <div className="blog-comments__row">
          <label>
            <span>Nombre</span>
            <input
              required
              value={authorName}
              onChange={(event) => setAuthorName(event.target.value)}
            />
          </label>
          <label>
            <span>Correo</span>
            <input
              required
              type="email"
              value={authorEmail}
              onChange={(event) => setAuthorEmail(event.target.value)}
            />
          </label>
        </div>

        <label>
          <span>Comentario</span>
          <textarea
            required
            rows={5}
            value={content}
            onChange={(event) => setContent(event.target.value)}
          />
        </label>

        <div className="blog-comments__actions">
          <button disabled={isSubmitting} type="submit">
            {isSubmitting ? "Enviando..." : "Enviar comentario"}
          </button>
          <p aria-live="polite">{message}</p>
        </div>
      </form>
    </section>
  );
}
