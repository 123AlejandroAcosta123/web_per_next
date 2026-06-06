"use client";

import { Color } from "@tiptap/extension-color";
import Highlight from "@tiptap/extension-highlight";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import TextAlign from "@tiptap/extension-text-align";
import { TextStyle } from "@tiptap/extension-text-style";
import Underline from "@tiptap/extension-underline";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { ChangeEvent, useEffect, useRef, useState } from "react";

type RichTextEditorProps = {
  imageUploadSlug?: string;
  onChange: (value: string) => void;
  value: string;
};

const maxInlineImageSize = 5 * 1024 * 1024;
const allowedInlineImageTypes = ["image/jpeg", "image/png", "image/webp"];
const textColors = ["#ffffff", "#101010", "#a31922", "#b3b3b3", "#522629"];
const highlightColors = ["#522629", "#a31922", "#fff3a3", "#d9ffe4", "#e8e8e8"];

function normalizeSafeUrl(value: string) {
  const trimmedValue = value.trim();

  if (
    trimmedValue.startsWith("/") ||
    trimmedValue.startsWith("#") ||
    trimmedValue.startsWith("http://") ||
    trimmedValue.startsWith("https://") ||
    trimmedValue.startsWith("mailto:")
  ) {
    return trimmedValue;
  }

  return "";
}

export function RichTextEditor({
  imageUploadSlug = "blog-content",
  onChange,
  value
}: RichTextEditorProps) {
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const [message, setMessage] = useState("");
  const editor = useEditor({
    content: value || "",
    editorProps: {
      attributes: {
        "aria-label": "Contenido completo del articulo",
        spellcheck: "true"
      }
    },
    extensions: [
      StarterKit,
      Underline,
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Link.configure({
        autolink: true,
        HTMLAttributes: {
          rel: "noopener noreferrer",
          target: "_blank"
        },
        isAllowedUri: (url, context) => Boolean(normalizeSafeUrl(url)) || context.defaultValidate(url),
        openOnClick: false,
        protocols: ["http", "https", "mailto"]
      }),
      Image.configure({
        allowBase64: false,
        HTMLAttributes: {
          loading: "lazy"
        }
      })
    ],
    immediatelyRender: false,
    onUpdate: ({ editor: currentEditor }) => {
      onChange(currentEditor.getHTML());
    }
  });

  useEffect(() => {
    if (!editor) {
      return;
    }

    const currentHtml = editor.getHTML();

    if (value !== currentHtml) {
      editor.commands.setContent(value || "", { emitUpdate: false });
    }
  }, [editor, value]);

  const insertLink = () => {
    if (!editor) {
      return;
    }

    const previousUrl = editor.getAttributes("link").href as string | undefined;
    const href = normalizeSafeUrl(window.prompt("URL del enlace", previousUrl ?? "") ?? "");

    if (!href) {
      return;
    }

    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href, rel: "noopener noreferrer", target: "_blank" })
      .run();
  };

  const removeLink = () => {
    editor?.chain().focus().extendMarkRange("link").unsetLink().run();
  };

  const uploadInlineImage = async (file: File) => {
    const body = new FormData();
    body.append("file", file);
    body.append("slug", imageUploadSlug || file.name);

    const response = await fetch("/api/admin/blog-image", {
      body,
      method: "POST"
    });
    const data = (await response.json()) as { error?: string; url?: string };

    if (!response.ok || !data.url) {
      throw new Error(data.error ?? "No se pudo subir la imagen al contenido.");
    }

    return data.url;
  };

  const handleInlineImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;

    event.target.value = "";

    if (!file || !editor) {
      return;
    }

    if (!allowedInlineImageTypes.includes(file.type)) {
      setMessage("Formato no permitido. Usa JPG, PNG o WEBP.");
      return;
    }

    if (file.size > maxInlineImageSize) {
      setMessage("La imagen no puede superar 5 MB.");
      return;
    }

    setMessage("");

    try {
      const url = await uploadInlineImage(file);
      editor
        .chain()
        .focus()
        .setImage({ alt: file.name.replace(/\.[^.]+$/, ""), src: url })
        .run();
      setMessage("");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No se pudo subir la imagen.");
    }
  };

  const toolbarButton = (
    label: string,
    action: () => void,
    active = false,
    disabled = false
  ) => (
    <button
      data-active={active}
      disabled={disabled || !editor}
      onClick={action}
      type="button"
    >
      {label}
    </button>
  );

  return (
    <div className="rich-editor">
      <div className="rich-editor__toolbar" aria-label="Herramientas del editor">
        {toolbarButton("B", () => editor?.chain().focus().toggleBold().run(), editor?.isActive("bold"))}
        {toolbarButton("I", () => editor?.chain().focus().toggleItalic().run(), editor?.isActive("italic"))}
        {toolbarButton("U", () => editor?.chain().focus().toggleUnderline().run(), editor?.isActive("underline"))}
        {toolbarButton("S", () => editor?.chain().focus().toggleStrike().run(), editor?.isActive("strike"))}
        {toolbarButton("H1", () => editor?.chain().focus().toggleHeading({ level: 1 }).run(), editor?.isActive("heading", { level: 1 }))}
        {toolbarButton("H2", () => editor?.chain().focus().toggleHeading({ level: 2 }).run(), editor?.isActive("heading", { level: 2 }))}
        {toolbarButton("H3", () => editor?.chain().focus().toggleHeading({ level: 3 }).run(), editor?.isActive("heading", { level: 3 }))}
        {toolbarButton("Lista", () => editor?.chain().focus().toggleBulletList().run(), editor?.isActive("bulletList"))}
        {toolbarButton("1. Lista", () => editor?.chain().focus().toggleOrderedList().run(), editor?.isActive("orderedList"))}
        {toolbarButton("Cita", () => editor?.chain().focus().toggleBlockquote().run(), editor?.isActive("blockquote"))}
        {toolbarButton("Codigo", () => editor?.chain().focus().toggleCodeBlock().run(), editor?.isActive("codeBlock"))}
        {toolbarButton("Link", insertLink, editor?.isActive("link"))}
        {toolbarButton("Quitar link", removeLink, false, !editor?.isActive("link"))}
        {toolbarButton("Imagen", () => imageInputRef.current?.click())}
        {toolbarButton("Linea", () => editor?.chain().focus().setHorizontalRule().run())}
        {toolbarButton("Izq", () => editor?.chain().focus().setTextAlign("left").run(), editor?.isActive({ textAlign: "left" }))}
        {toolbarButton("Centro", () => editor?.chain().focus().setTextAlign("center").run(), editor?.isActive({ textAlign: "center" }))}
        {toolbarButton("Der", () => editor?.chain().focus().setTextAlign("right").run(), editor?.isActive({ textAlign: "right" }))}

        <label>
          <span>Color</span>
          <select
            aria-label="Color de texto"
            defaultValue=""
            disabled={!editor}
            onChange={(event) => {
              if (event.target.value) {
                editor?.chain().focus().setColor(event.target.value).run();
                event.target.value = "";
              }
            }}
          >
            <option value="">Texto</option>
            {textColors.map((color) => (
              <option key={color} value={color}>
                {color}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span>Fondo</span>
          <select
            aria-label="Color de resaltado"
            defaultValue=""
            disabled={!editor}
            onChange={(event) => {
              if (event.target.value) {
                editor?.chain().focus().toggleHighlight({ color: event.target.value }).run();
                event.target.value = "";
              }
            }}
          >
            <option value="">Resaltar</option>
            {highlightColors.map((color) => (
              <option key={color} value={color}>
                {color}
              </option>
            ))}
          </select>
        </label>

        {toolbarButton("Undo", () => editor?.chain().focus().undo().run(), false, !editor?.can().undo())}
        {toolbarButton("Redo", () => editor?.chain().focus().redo().run(), false, !editor?.can().redo())}

        <input
          accept="image/jpeg,image/png,image/webp"
          className="rich-editor__file"
          onChange={handleInlineImage}
          ref={imageInputRef}
          type="file"
        />
      </div>

      <EditorContent className="rich-editor__surface" editor={editor} />
      {message ? <p className="rich-editor__message">{message}</p> : null}
    </div>
  );
}
