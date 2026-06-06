import type { User } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";

export type AdminStatus = {
  isAdmin: boolean;
  user: User | null;
};

const adminRoles = new Set(["admin", "administracion", "administrador"]);

function normalizeRole(role: unknown) {
  return String(role ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

function hasAdminRole(role: unknown) {
  return adminRoles.has(normalizeRole(role));
}

export async function getAdminStatus(): Promise<AdminStatus> {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { isAdmin: false, user: null };
  }

  const { data, error } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (error || !hasAdminRole(data?.role)) {
    return { isAdmin: false, user };
  }

  return { isAdmin: true, user };
}

export async function requireAdmin() {
  const status = await getAdminStatus();

  if (!status.user) {
    redirect("/admin/login");
  }

  if (!status.isAdmin) {
    redirect("/admin/login?error=access-denied");
  }

  return status.user;
}

export async function requireAdminApi() {
  const status = await getAdminStatus();

  if (!status.user) {
    return { ok: false as const, status: 401, message: "Sesion requerida." };
  }

  if (!status.isAdmin) {
    return { ok: false as const, status: 403, message: "Acceso denegado." };
  }

  return { ok: true as const, user: status.user };
}
