import type { Metadata } from "next";
import AdminResetPasswordClient from "@/components/admin/AdminResetPasswordClient";

export const metadata: Metadata = {
  title: "Reset Admin Password — Bengal Traveller Hub",
  robots: { index: false, follow: false },
};

export default function AdminResetPasswordPage() {
  return <AdminResetPasswordClient />;
}
