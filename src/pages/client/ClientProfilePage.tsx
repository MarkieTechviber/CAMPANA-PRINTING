import { PageHeader } from "../../components/common/PageHeader";
import { InfoPanel } from "../../components/common/InfoPanel";
import { useAuth } from "../../features/auth/AuthContext";

export function ClientProfilePage() {
  const { user } = useAuth();

  return (
    <section className="content-stack">
      <PageHeader eyebrow="Profile" title="Client account" />
      <InfoPanel title="Account Details">
        <dl className="key-value-grid">
          <div><dt>Name</dt><dd>{user?.fullName}</dd></div>
          <div><dt>Email</dt><dd>{user?.email}</dd></div>
          <div><dt>Contact</dt><dd>{user?.contactNumber}</dd></div>
          <div><dt>Role</dt><dd>{user?.role}</dd></div>
        </dl>
      </InfoPanel>
    </section>
  );
}
