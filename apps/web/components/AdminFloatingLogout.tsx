"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "../lib/supabase/client";
import { AdminLogoutButton } from "./AdminLogoutButton";

const adminRoles = new Set(["admin", "administracion", "administrador"]);

function normalizeRole(role: unknown) {
  return String(role ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

export function AdminFloatingLogout() {
  const pathname = usePathname();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const supabase = createClient();

    async function checkAdminSession() {
      const {
        data: { user }
      } = await supabase.auth.getUser();

      if (!user) {
        if (isMounted) {
          setIsAdmin(false);
        }
        return;
      }

      const { data, error } = await supabase
        .from("users")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

      if (isMounted) {
        setIsAdmin(!error && adminRoles.has(normalizeRole(data?.role)));
      }
    }

    checkAdminSession();

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange(() => {
      checkAdminSession();
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  if (!isAdmin || pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <div className="admin-floating-logout" aria-label="Sesion de administrador activa">
      <span>Admin activo</span>
      <AdminLogoutButton redirectTo="/" />
    </div>
  );
}
