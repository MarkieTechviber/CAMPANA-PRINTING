import {
  BarChart3,
  Boxes,
  ClipboardList,
  CreditCard,
  Home,
  LogOut,
  MessageCircle,
  PackageCheck,
  Printer,
  Settings,
  ShoppingBag,
  Sparkles,
  UserCircle,
  Users,
  Wrench
} from "lucide-react";
import { ReactNode } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthContext";

interface NavItem {
  to: string;
  label: string;
}

function iconFor(label: string): ReactNode {
  const key = label.toLowerCase();
  if (key.includes("dashboard") || key === "home") return <Home size={18} />;
  if (key.includes("queue") || key.includes("order")) return <ClipboardList size={18} />;
  if (key.includes("payment")) return <CreditCard size={18} />;
  if (key.includes("pickup")) return <PackageCheck size={18} />;
  if (key.includes("customer")) return <Users size={18} />;
  if (key.includes("service")) return <ShoppingBag size={18} />;
  if (key.includes("inventory")) return <Boxes size={18} />;
  if (key.includes("report")) return <BarChart3 size={18} />;
  if (key.includes("setting")) return <Settings size={18} />;
  if (key.includes("support")) return <MessageCircle size={18} />;
  if (key.includes("profile")) return <UserCircle size={18} />;
  return <Wrench size={18} />;
}

export function AppLayout({
  eyebrow,
  title,
  navItems
}: {
  eyebrow: string;
  title: string;
  navItems: NavItem[];
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === "admin";

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="app-shell paperflow-shell">
      <aside className="sidebar paperflow-sidebar">
        <div className="brand-block">
          <div className="brand-mark paperflow-mark">
            <Printer size={22} />
          </div>
          <div>
            <p className="eyebrow">{eyebrow}</p>
            <h1>{title}</h1>
          </div>
        </div>

        <div className="staff-card account-card">
          <div className="account-avatar">{isAdmin ? "A" : "C"}</div>
          <div>
            <strong>{user?.fullName}</strong>
            <span>{isAdmin ? "Staff work queue" : "Customer order portal"}</span>
          </div>
        </div>

        <div className="side-flow" aria-label="Simplified workflow">
          <span className="side-flow-step active">Order</span>
          <span className="side-flow-divider" aria-hidden="true">→</span>
          <span className="side-flow-step">Work</span>
          <span className="side-flow-divider" aria-hidden="true">→</span>
          <span className="side-flow-step">Pickup</span>
        </div>

        <nav className="side-nav paperflow-nav">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to.endsWith("/client") || item.to.endsWith("/admin")}>
              <span className="nav-icon">{iconFor(item.label)}</span>
              <span className="nav-label">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="mini-system-card">
            <Sparkles size={16} />
            <span>{isAdmin ? "Next best action first" : "Order fast, track clearly"}</span>
          </div>
          <button className="ghost-button full" onClick={handleLogout}>
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </aside>

      <main className="main paperflow-main">
        <div className="layout-topline">
          <div>
            <p className="eyebrow">PaperFlow UI</p>
            <strong>{isAdmin ? "Admin workspace" : "Client workspace"}</strong>
          </div>
          <span>{isAdmin ? "Start → Ready → Complete" : "Order → Wait → Pick up"}</span>
        </div>
        <Outlet />
      </main>
    </div>
  );
}
