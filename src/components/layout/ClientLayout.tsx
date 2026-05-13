import { AppLayout } from "./AppLayout";

export function ClientLayout() {
  return (
    <AppLayout
      eyebrow="Client portal"
      title="Campanas Printing"
      navItems={[
        { to: "/client", label: "Home" },
        { to: "/client/services", label: "Services" },
        { to: "/client/orders", label: "My Orders" },
        { to: "/client/support", label: "Support" },
        { to: "/client/profile", label: "Profile" }
      ]}
    />
  );
}
