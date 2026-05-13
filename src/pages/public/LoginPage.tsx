import { FormEvent, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Printer } from "lucide-react";
import { useAuth } from "../../features/auth/AuthContext";

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  if (user?.role === "admin") return <Navigate to="/admin" replace />;
  if (user?.role === "client") return <Navigate to="/client" replace />;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    try {
      const loggedIn = await login(email, password);
      navigate(loggedIn.role === "admin" ? "/admin" : "/client", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
    }
  };

  return (
    <main className="auth-page auth-shell">
      <section className="auth-brand-panel">
        <div className="brand-mark paperflow-mark"><Printer size={24} /></div>
        <p className="eyebrow">PaperFlow UI</p>
        <h1>Welcome back to Campanas Printing.</h1>
        <p className="muted">Customers track orders. Staff manages the queue. The flow stays simple on both sides.</p>
      </section>

      <form className="auth-card" onSubmit={submit}>
        <p className="eyebrow">Secure login</p>
        <h1>Login</h1>
        {error && <div className="form-error">{error}</div>}
        <label className="field">
          <span>Email</span>
          <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" autoComplete="email" required />
        </label>
        <label className="field">
          <span>Password</span>
          <input value={password} onChange={(event) => setPassword(event.target.value)} type="password" autoComplete="current-password" required />
        </label>
        <button className="primary-button full">Login</button>
        <p className="muted">Need a customer account? <Link to="/register">Register here</Link>.</p>
        <p className="muted">Staff accounts are created by the owner/admin only.</p>
      </form>
    </main>
  );
}
