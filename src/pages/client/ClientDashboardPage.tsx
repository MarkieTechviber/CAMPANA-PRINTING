import { CheckCircle2, Clock3, MessageCircle, PackageCheck, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "../../api/client";
import { EmptyState } from "../../components/common/EmptyState";
import { LoadingState } from "../../components/common/LoadingState";
import { PageHeader } from "../../components/common/PageHeader";
import { OrderCard } from "../../components/orders/OrderCard";
import { useAsync } from "../../hooks/useAsync";
import { isActiveOrder } from "../../utils/orderStatus";

export function ClientDashboardPage() {
  const { data: orders, loading } = useAsync(() => api.orders(), []);
  const { data: services, loading: servicesLoading } = useAsync(() => api.services(), []);

  if (loading || servicesLoading) return <LoadingState />;

  const activeOrders = (orders ?? []).filter((order) => isActiveOrder(order.status));
  const readyOrders = activeOrders.filter((order) => order.status === "Ready for Pickup");
  const needsAction = activeOrders.filter((order) => order.status === "Needs Customer Action" || order.paymentStatus === "Rejected");

  const quickStats = [
    {
      label: "Start an order",
      value: services?.length ?? 0,
      helper: "Available services",
      to: "/client/services",
      tone: "green",
      icon: <ShoppingBag size={22} />
    },
    {
      label: "Active orders",
      value: activeOrders.length,
      helper: "Currently moving",
      to: "/client/orders",
      tone: "blue",
      icon: <Clock3 size={22} />
    },
    {
      label: "Ready for pickup",
      value: readyOrders.length,
      helper: "Claim at the store",
      to: "/client/orders",
      tone: "rose",
      icon: <PackageCheck size={22} />
    },
    {
      label: "Needs attention",
      value: needsAction.length,
      helper: "Reply or payment fix",
      to: "/client/support",
      tone: "amber",
      icon: <MessageCircle size={22} />
    }
  ];

  return (
    <section className="content-stack client-workspace client-dashboard-pro">
      <PageHeader
        eyebrow="Client home"
        title="Order, wait for updates, then pick up"
        text="Choose a service, upload your file, place the order, and staff will update you when it is in work or ready for pickup."
      />

      <div className="dashboard-grid dashboard-grid--pro">
        {quickStats.map((stat) => (
          <Link className={`metric-card metric-card--pro tone-${stat.tone}`} to={stat.to} key={stat.label}>
            <span className="metric-card__icon">{stat.icon}</span>
            <span className="metric-card__value">{stat.value}</span>
            <strong>{stat.label}</strong>
            <small>{stat.helper}</small>
          </Link>
        ))}
      </div>

      <section className="info-panel info-panel--workflow">
        <div className="panel-title panel-title--split">
          <div>
            <p className="eyebrow">Simple workflow</p>
            <h3>What happens next?</h3>
          </div>
          <span className="workflow-caption"><CheckCircle2 size={16} /> No confusing extra steps</span>
        </div>
        <div className="flow-steps-pro" aria-label="Order workflow">
          <div className="flow-step-pro active">
            <span>01</span>
            <strong>Place order</strong>
            <small>Select service and upload files.</small>
          </div>
          <div className="flow-step-pro">
            <span>02</span>
            <strong>Staff starts work</strong>
            <small>You will see the status update.</small>
          </div>
          <div className="flow-step-pro">
            <span>03</span>
            <strong>Ready for pickup</strong>
            <small>Claim when the shop marks it ready.</small>
          </div>
          <div className="flow-step-pro completed">
            <span>04</span>
            <strong>Completed</strong>
            <small>Pay online or at the store.</small>
          </div>
        </div>
      </section>

      <section className="workspace-section">
        <div className="section-heading-row">
          <div>
            <p className="eyebrow">Active queue</p>
            <h2>Your current requests</h2>
          </div>
          <Link className="secondary-button" to="/client/orders">View all orders</Link>
        </div>

        {activeOrders.length ? (
          <div className="order-grid order-grid--pro">
            {activeOrders.slice(0, 3).map((order) => (
              <OrderCard key={order.id} order={order} href={`/client/orders/${order.id}`} />
            ))}
          </div>
        ) : (
          <EmptyState title="No active orders yet" text="Start by choosing a printing service and placing your first request." />
        )}
      </section>
    </section>
  );
}
