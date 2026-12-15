import type { Metadata } from "next";
import AdminGate from "@/components/admin/AdminGate";
import AdminNotificationsClient from "@/components/admin/AdminNotificationsClient";

export const metadata: Metadata = {
  title: "Notifications — Bengal Traveller Hub Admin",
};

export default function AdminNotificationsPage() {
  return (
    <AdminGate>
      <AdminNotificationsClient />
    </AdminGate>
  );
}
