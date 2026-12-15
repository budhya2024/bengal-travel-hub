import type { Metadata } from "next";
import AdminDashboard from "@/components/admin/AdminDashboard";
import AdminGate from "@/components/admin/AdminGate";

export const metadata: Metadata = {
  title: "Admin Panel — Bengal Traveller Hub",
  description:
    "Manage dynamic fleet, services, routes, FAQs, blog posts, contact details, and policy pages.",
};

export default function AdminPage() {
  return (
    <AdminGate>
      <AdminDashboard />
    </AdminGate>
  );
}
