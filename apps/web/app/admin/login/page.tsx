import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "../../../components/AdminLoginForm";
import { AdminLogoutButton } from "../../../components/AdminLogoutButton";
import { getAdminStatus } from "../../../lib/admin-auth";

export const metadata: Metadata = {
  title: "Login Administrador",
  robots: {
    index: false,
    follow: false
  }
};

export const dynamic = "force-dynamic";

type AdminLoginPageProps = {
  searchParams?: Promise<{
    error?: string;
  }>;
};

export default async function AdminLoginPage({ searchParams }: AdminLoginPageProps) {
  const params = await searchParams;
  const status = await getAdminStatus();

  if (status.isAdmin) {
    redirect("/admin/blog");
  }

  const denied = params?.error === "access-denied" || Boolean(status.user);

  return (
    <main className="admin-login">
      <section className="admin-login__panel" aria-label="Acceso administrador">
        <div className="admin-login__intro">
          <p>Panel privado</p>
          <h1>Acceso al blog</h1>
          <span>
            Ingresa con tu usuario administrador de Supabase para crear, editar y
            publicar contenido.
          </span>
        </div>

        {status.user && !status.isAdmin ? (
          <div className="admin-login__denied">
            <strong>Acceso denegado</strong>
            <span>
              Esta cuenta existe, pero no tiene el rol admin configurado.
            </span>
            <AdminLogoutButton />
          </div>
        ) : (
          <AdminLoginForm denied={denied} />
        )}
      </section>
    </main>
  );
}
