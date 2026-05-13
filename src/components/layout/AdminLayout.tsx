import { AppLayout } from "./AppLayout";
import { useAuth } from "../../features/auth/AuthContext";

export function AdminLayout() {
  const { user } = useAuth();

  return (
    <AppLayout
      eyebrow="Admin workspace"
      title={user?.fullName ?? "Staff"}
      navItems={[
        { to: "/admin", label: "Dashboard" },
        { to: "/admin/orders", label: "Order Queue" },
        { to: "/admin/payments", label: "Payments" },
        { to: "/admin/pickup", label: "Ready for Pickup" },
        { to: "/admin/customers", label: "Customers" },
        { to: "/admin/services", label: "Services" },
        { to: "/admin/inventory", label: "Inventory" },
        { to: "/admin/reports", label: "Reports" },
        { to: "/admin/settings", label: "Settings" }
      ]}
    />
  );
}
