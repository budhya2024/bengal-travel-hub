"use client";

import { useCallback, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AdminDataProvider } from "@/lib/adminStore";

/**
 * Loads admin data (content + leads) from the API for the wrapped admin page
 * and sends the user to the login page when the session is missing/expired.
 */
export default function AdminGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const handleUnauthorized = useCallback(() => {
    router.replace("/admin/login");
  }, [router]);

  return <AdminDataProvider onUnauthorized={handleUnauthorized}>{children}</AdminDataProvider>;
}
