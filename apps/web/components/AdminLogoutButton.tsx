"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "../lib/supabase/client";

type AdminLogoutButtonProps = {
  className?: string;
  redirectTo?: string;
};

export function AdminLogoutButton({
  className,
  redirectTo = "/admin/login"
}: AdminLogoutButtonProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const logout = async () => {
    setIsLoading(true);

    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace(redirectTo);
    router.refresh();
  };

  return (
    <button className={className} disabled={isLoading} onClick={logout} type="button">
      {isLoading ? "Cerrando..." : "Cerrar sesion"}
    </button>
  );
}
