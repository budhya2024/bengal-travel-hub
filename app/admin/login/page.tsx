import type { Metadata } from "next";
import AdminLoginClient from "@/components/admin/AdminLoginClient";

export const metadata: Metadata = {
  title: "Admin Login — Bengal Traveller Hub",
};

export default function AdminLoginPage() {
  return <AdminLoginClient />;
}
