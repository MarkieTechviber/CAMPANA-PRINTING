import { Link } from "react-router-dom";
import { api } from "../../api/client";
import { LoadingState } from "../../components/common/LoadingState";
import { PageHeader } from "../../components/common/PageHeader";
import { OrderCard } from "../../components/orders/OrderCard";
import { useAsync } from "../../hooks/useAsync";
import { formatCurrency } from "../../utils/format";
import { isActiveOrder, simpleLaneForStatus } from "../../utils/orderStatus";

export function AdminDashboardPage() {
  const { data: orders, loading: ordersLoading } = useAsync(() => api.orders(), []);
  const { data: summary, loading: summaryLoading } = useAsync(() => api.reportSummary(), []);

  if (ordersLoading || summaryLoading) return <LoadingState />;

  const allOrders = orders ?? [];
  const activeOrders = allOrders.filter((order) => isActiveOrder(order.status));
  const countLane = (lane: string) => allOrders.filter((order) => simpleLaneForStatus(order.status) === lane).length;
  const paymentReview = allOrders.filter((order) => order.paymentStatus === "Pending Verification");

  const metrics = [
    { label: "New orders", value: countLane("New Orders"), to: "/admin/orders", tone: "blue", helper: "Fresh requests" },
    { label: "In work", value: countLane("In Work"), to: "/admin/orders", tone: "orange", helper: "Being processed" },
    { label: "Needs clarification", value: countLane("Needs Clarification"), to: "/admin/orders", tone: "amber", helper: "Waiting for client" },
    { label: "Ready for pickup", value: countLane("Ready for Pickup"), to: "/admin/pickup", tone: "green", helper: "Counter queue" },
    { label: "Payments to verify", value: paymentReview.length, to: "/admin/payments", tone: "purple", helper: "Proof review" },
    { label: "Rush / same-day", value: String(summary?.rush_orders ?? 0), to: "/admin/orders", tone: "rose", helper: "Priority work" },
    { label: "Due today", value: String(summary?.due_today ?? 0), to: "/admin/orders", tone: "teal", helper: "Time-sensitive" },
    { label: "Completed today", value: String(summary?.completed_today ?? 0), to: "/admin/reports", tone: "slate", helper: "Released work" }
  ];

  return (
    <section className="content-stack pro-admin-page admin-dashboard-page">
      <PageHeader
        eyebrow="Admin dashboard"
        title="Simple staff work queue"
        text="Receive orders, start work, clarify details if needed, mark ready, and complete pickup without forcing customers through too many steps."
      />

      <div className="dashboard-grid admin-metric-grid">
        {metrics.map((metric) => (
          <Link className={`metric-card admin-metric-card tone-${metric.tone}`} to={metric.to} key={metric.label}>
            <span>{metric.value}</span>
            <small>{metric.label}</small>
            <em>{metric.helper}</em>
          </Link>
        ))}
      </div>

      <div className="two-column admin-summary-grid">
        <section className="info-panel pro-panel">
          <div className="panel-title pro-panel-title">
            <div>
              <p className="eyebrow">Daily overview</p>
              <h3>Today at a glance</h3>
            </div>
          </div>
          <dl className="key-value-grid pro-kv-grid">
            <div className="kv-tone-green">
              <dt>Paid sales today</dt>
              <dd>{formatCurrency(Number(summary?.daily_sales ?? 0))}</dd>
            </div>
            <div className="kv-tone-blue">
              <dt>Active orders</dt>
              <dd>{String(summary?.pending_orders ?? 0)}</dd>
            </div>
            <div className="kv-tone-purple">
              <dt>Payment checks</dt>
              <dd>{String(summary?.payments_to_verify ?? 0)}</dd>
            </div>
            <div className="kv-tone-rose">
              <dt>Low stock</dt>
              <dd>{String(summary?.low_stock_items ?? 0)}</dd>
            </div>
          </dl>
        </section>

        <section className="info-panel pro-panel workflow-rule-card">
          <div className="panel-title pro-panel-title">
            <div>
              <p className="eyebrow">Operating rule</p>
              <h3>Simple workflow rule</h3>
            </div>
          </div>
          <div className="workflow-rule-steps">
            <span>Order placed</span>
            <span>In work</span>
            <span>Ready</span>
            <span>Completed</span>
          </div>
          <p className="muted">
            Payments and clarifications are tracked separately, so the order journey stays clean and understandable.
          </p>
        </section>
      </div>

      {activeOrders.length ? (
        <section className="pro-section-block">
          <div className="panel-title pro-panel-title">
            <div>
              <p className="eyebrow">Active queue</p>
              <h3>Orders needing attention</h3>
            </div>
            <Link className="secondary-button fit" to="/admin/orders">View all</Link>
          </div>
          <div className="order-grid admin-order-grid">
            {activeOrders.slice(0, 4).map((order) => (
              <OrderCard key={order.id} order={order} href={`/admin/orders/${order.id}`} role="admin" />
            ))}
          </div>
        </section>
      ) : null}
    </section>
  );
}
