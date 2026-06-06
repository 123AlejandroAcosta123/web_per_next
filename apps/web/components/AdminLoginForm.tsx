"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";

type AdminLoginFormProps = {
  denied?: boolean;
};

export function AdminLoginForm({ denied = false }: AdminLoginFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState(
    denied ? "Tu usuario no tiene permisos de administrador." : ""
  );
  const [isLoading, setIsLoading] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState(0);

  const redirectedFrom = useMemo(
    () => {
      const target = searchParams.get("redirectedFrom") ?? "/admin/blog";

      return target.startsWith("/") && !target.startsWith("//")
        ? target
        : "/admin/blog";
    },
    [searchParams]
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (lockedUntil > Date.now()) {
      const seconds = Math.ceil((lockedUntil - Date.now()) / 1000);

      setMessage(`Espera ${seconds} segundos antes de intentarlo de nuevo.`);
      return;
    }

    setIsLoading(true);
    setMessage("");

    const response = await fetch("/api/admin/login", {
      body: JSON.stringify({ email, password }),
      headers: {
        "Content-Type": "application/json"
      },
      method: "POST"
    });
    const data = (await response.json().catch(() => ({}))) as {
      error?: string;
      retryAfter?: number;
    };

    if (!response.ok) {
      const nextAttempts = failedAttempts + 1;

      setFailedAttempts(nextAttempts);

      if (response.status === 429 && data.retryAfter) {
        setLockedUntil(Date.now() + data.retryAfter * 1000);
        setMessage(data.error ?? "No pudimos iniciar sesion. Intenta mas tarde.");
        setIsLoading(false);
        return;
      }

      if (nextAttempts >= 5) {
        setLockedUntil(Date.now() + 60_000);
      }

      setMessage(
        data.error ?? "No pudimos iniciar sesion. Revisa tus credenciales o intenta mas tarde."
      );
      setIsLoading(false);
      return;
    }

    setFailedAttempts(0);
    setLockedUntil(0);
    router.replace(redirectedFrom);
    router.refresh();
  };

  return (
    <form className="admin-login__form" onSubmit={handleSubmit}>
      <label>
        <span>Correo electronico</span>
        <input
          autoComplete="email"
          inputMode="email"
          onChange={(event) => setEmail(event.target.value)}
          placeholder="admin@tudominio.com"
          required
          type="email"
          value={email}
        />
      </label>

      <label>
        <span>Contrasena</span>
        <input
          autoComplete="current-password"
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Tu contrasena segura"
          required
          type="password"
          value={password}
        />
      </label>

      <button disabled={isLoading} type="submit">
        {isLoading ? "Validando acceso..." : "Entrar al panel"}
      </button>

      {message ? <p role="alert">{message}</p> : null}
    </form>
  );
}
