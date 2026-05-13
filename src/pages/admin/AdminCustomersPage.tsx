import { api } from "../../api/client";
import { EmptyState } from "../../components/common/EmptyState";
import { LoadingState } from "../../components/common/LoadingState";
import { PageHeader } from "../../components/common/PageHeader";
import { useAsync } from "../../hooks/useAsync";

export function AdminCustomersPage() {
  const { data: users, loading, error } = useAsync(() => api.users(), []);

  if (loading) return <LoadingState />;
  if (error) return <EmptyState title="Customers unavailable" text={error} />;

  const clients = (users ?? []).filter((user) => user.role === "client");
  const admins = (users ?? []).filter((user) => user.role === "admin");

  return (
    <section className="content-stack pro-admin-page">
      <PageHeader
        eyebrow="Customers"
        title="Client and staff directory"
        text="Quickly check who can access the portal, their contact details, and whether the account belongs to a customer or staff member."
      />
      <div className="two-column pro-directory-layout">
        <section className="info-panel pro-panel directory-panel">
          <div className="panel-title pro-panel-title">
            <div>
              <p className="eyebrow">Client accounts</p>
              <h3>Customers</h3>
            </div>
            <span className="panel-count">{clients.length}</span>
          </div>
          <div className="directory-list">
            {clients.length ? clients.map((client) => (
              <article className="directory-card" key={client.id}>
                <div className="directory-avatar">{client.fullName.charAt(0).toUpperCase()}</div>
                <div>
                  <strong>{client.fullName}</strong>
                  <span>{client.email}</span>
                </div>
                <small>{client.contactNumber || "No contact number"}</small>
              </article>
            )) : <p className="muted">No client accounts yet.</p>}
          </div>
        </section>
        <section className="info-panel pro-panel directory-panel">
          <div className="panel-title pro-panel-title">
            <div>
              <p className="eyebrow">Staff accounts</p>
              <h3>Admins</h3>
            </div>
            <span className="panel-count panel-count--staff">{admins.length}</span>
          </div>
          <div className="directory-list">
            {admins.length ? admins.map((admin) => (
              <article className="directory-card staff-directory-card" key={admin.id}>
                <div className="directory-avatar directory-avatar--staff">{admin.fullName.charAt(0).toUpperCase()}</div>
                <div>
                  <strong>{admin.fullName}</strong>
                  <span>{admin.email}</span>
                </div>
                <small>Staff</small>
              </article>
            )) : <p className="muted">No staff accounts yet.</p>}
          </div>
        </section>
      </div>
    </section>
  );
}
