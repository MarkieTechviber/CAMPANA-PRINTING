import { FormEvent, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthContext";

export function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  if (user?.role === "admin") return <Navigate to="/admin" replace />;
  if (user?.role === "client") return <Navigate to="/client" replace />;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    try {
      await register({ fullName, email, contactNumber, password });
      navigate("/client", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    }
  };

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <p className="eyebrow">Client registration</p>
        <h1>Create customer account</h1>
        <p className="muted">Public signup is for customers only. Staff accounts are managed separately for security.</p>
        {error && <div className="form-error">{error}</div>}
        <label className="field">
          <span>Full name</span>
          <input value={fullName} onChange={(event) => setFullName(event.target.value)} maxLength={160} required />
        </label>
        <label className="field">
          <span>Email</span>
          <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" maxLength={180} required />
        </label>
        <label className="field">
          <span>Contact number</span>
          <input value={contactNumber} onChange={(event) => setContactNumber(event.target.value)} maxLength={40} required />
        </label>
        <label className="field">
          <span>Password</span>
          <input value={password} onChange={(event) => setPassword(event.target.value)} type="password" minLength={8} required />
        </label>
        <button className="primary-button full">Register</button>
        <p className="muted">Already registered? <Link to="/login">Login instead</Link>.</p>
      </form>
    </main>
  );
}
