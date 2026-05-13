import { useNavigate } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthContext";
import { PageHeader } from "../../components/common/PageHeader";

export function AdminSettingsPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const signOut = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <section className="content-stack pro-admin-page admin-settings-page">
      <PageHeader
        eyebrow="Settings"
        title="Account and access rules"
        text="Admin access is isolated from client ordering screens and protected by authenticated sessions."
      />
      <div className="two-column admin-settings-layout">
        <section className="info-panel pro-panel">
          <div className="panel-title pro-panel-title">
            <div>
              <p className="eyebrow">Signed-in staff</p>
              <h3>Current account</h3>
            </div>
          </div>
          <dl className="key-value-grid pro-kv-grid">
            <div className="kv-tone-blue">
              <dt>Name</dt>
              <dd>{user?.fullName}</dd>
            </div>
            <div className="kv-tone-green">
              <dt>Email</dt>
              <dd>{user?.email}</dd>
            </div>
            <div className="kv-tone-purple">
              <dt>Role</dt>
              <dd>{user?.role}</dd>
            </div>
            <div className="kv-tone-amber">
              <dt>Session</dt>
              <dd>Bearer token protected</dd>
            </div>
          </dl>
          <button className="danger-button fit" onClick={signOut}>Logout</button>
        </section>

        <section className="info-panel pro-panel access-rule-panel">
          <div className="panel-title pro-panel-title">
            <div>
              <p className="eyebrow">Route protection</p>
              <h3>Access control</h3>
            </div>
          </div>
          <div className="workflow-rule-steps access-rule-steps">
            <span>Public login</span>
            <span>Client area</span>
            <span>Admin area</span>
          </div>
          <p className="muted">
            Public pages handle login and registration. Client routes are reserved for customers. Admin routes are reserved for staff and cannot be opened by client accounts.
          </p>
        </section>
      </div>
    </section>
  );
}
