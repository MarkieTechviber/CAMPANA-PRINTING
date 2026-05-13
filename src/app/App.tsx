import { Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "./ProtectedRoute";
import { AdminLayout } from "../components/layout/AdminLayout";
import { ClientLayout } from "../components/layout/ClientLayout";
import { AuthProvider } from "../features/auth/AuthContext";
import { AdminDashboardPage } from "../pages/admin/AdminDashboardPage";
import { AdminCustomersPage } from "../pages/admin/AdminCustomersPage";
import { AdminInventoryPage } from "../pages/admin/AdminInventoryPage";
import { AdminOrderDetailsPage } from "../pages/admin/AdminOrderDetailsPage";
import { AdminOrderQueuePage } from "../pages/admin/AdminOrderQueuePage";
import { AdminPaymentsPage } from "../pages/admin/AdminPaymentsPage";
import { AdminPickupPage } from "../pages/admin/AdminPickupPage";
import { AdminReportsPage } from "../pages/admin/AdminReportsPage";
import { AdminServicesPage } from "../pages/admin/AdminServicesPage";
import { AdminSettingsPage } from "../pages/admin/AdminSettingsPage";
import { ClientDashboardPage } from "../pages/client/ClientDashboardPage";
import { ClientOrderBuilderPage } from "../pages/client/ClientOrderBuilderPage";
import { ClientOrderDetailsPage } from "../pages/client/ClientOrderDetailsPage";
import { ClientOrdersPage } from "../pages/client/ClientOrdersPage";
import { ClientPaymentPage } from "../pages/client/ClientPaymentPage";
import { ClientProfilePage } from "../pages/client/ClientProfilePage";
import { ClientServicesPage } from "../pages/client/ClientServicesPage";
import { ClientSupportPage } from "../pages/client/ClientSupportPage";
import { LoginPage } from "../pages/public/LoginPage";
import { PublicHomePage } from "../pages/public/PublicHomePage";
import { RegisterPage } from "../pages/public/RegisterPage";

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<PublicHomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<ProtectedRoute role="client" />}>
          <Route path="/client" element={<ClientLayout />}>
            <Route index element={<ClientDashboardPage />} />
            <Route path="services" element={<ClientServicesPage />} />
            <Route path="orders" element={<ClientOrdersPage />} />
            <Route path="orders/:orderId" element={<ClientOrderDetailsPage />} />
            <Route path="orders/:orderId/payment" element={<ClientPaymentPage />} />
            <Route path="order/new/:serviceId" element={<ClientOrderBuilderPage />} />
            <Route path="profile" element={<ClientProfilePage />} />
            <Route path="support" element={<ClientSupportPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute role="admin" />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="orders" element={<AdminOrderQueuePage />} />
            <Route path="orders/:orderId" element={<AdminOrderDetailsPage />} />
            <Route path="payments" element={<AdminPaymentsPage />} />
            <Route path="pickup" element={<AdminPickupPage />} />
            <Route path="customers" element={<AdminCustomersPage />} />
            <Route path="services" element={<AdminServicesPage />} />
            <Route path="inventory" element={<AdminInventoryPage />} />
            <Route path="reports" element={<AdminReportsPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
