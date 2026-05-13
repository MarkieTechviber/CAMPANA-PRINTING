import { Link } from "react-router-dom";
import { api } from "../../api/client";
import { EmptyState } from "../../components/common/EmptyState";
import { LoadingState } from "../../components/common/LoadingState";
import { PageHeader } from "../../components/common/PageHeader";
import { PaymentBadge, StatusBadge } from "../../components/status/StatusBadge";
import { useAsync } from "../../hooks/useAsync";
import { formatDateTime } from "../../utils/format";

export function AdminPickupPage() {
  const { data: orders, loading, error } = useAsync(() => api.orders(), []);

  if (loading) return <LoadingState />;
  if (error) return <EmptyState title="Pickup list unavailable" text={error} />;

  const readyOrders = (orders ?? []).filter((order) => order.status === "Ready for Pickup");

  return (
    <section className="content-stack pro-admin-page admin-pickup-page">
      <PageHeader
        eyebrow="Ready for pickup"
        title="Counter-friendly release list"
        text="Confirm the claim code, check payment, then complete the release from the order details page."
      />
      <div className="pickup-summary-strip">
        <article className="review-helper-card tone-green">
          <strong>{readyOrders.length}</strong>
          <span>Ready orders</span>
          <p>Use this as the counter list for customers claiming completed work.</p>
        </article>
        <article className="review-helper-card tone-amber">
          <strong>Check</strong>
          <span>Claim code + payment</span>
          <p>Before release, match the claim code and confirm online or in-store payment.</p>
        </article>
      </div>
      {readyOrders.length ? (
        <div className="queue-list pro-pickup-list">
          {readyOrders.map((order) => (
            <article className="pickup-row pro-pickup-row" key={order.id}>
              <div>
                <strong>{order.orderCode}</strong>
                <span>{order.clientName} · {order.serviceName} · {formatDateTime(order.deadline)}</span>
              </div>
              <div className="claim-code compact-code">{order.claimCode || "No claim code"}</div>
              <StatusBadge status={order.status} />
              <PaymentBadge status={order.paymentStatus} />
              <Link className="secondary-button" to={`/admin/orders/${order.id}`}>Open</Link>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState title="Nothing ready yet" text="Orders marked ready for pickup will be listed here for quick counter release." />
      )}
    </section>
  );
}
