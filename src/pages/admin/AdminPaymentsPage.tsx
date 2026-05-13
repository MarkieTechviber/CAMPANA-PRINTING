import { api } from "../../api/client";
import { EmptyState } from "../../components/common/EmptyState";
import { LoadingState } from "../../components/common/LoadingState";
import { PageHeader } from "../../components/common/PageHeader";
import { OrderCard } from "../../components/orders/OrderCard";
import { useAsync } from "../../hooks/useAsync";

export function AdminPaymentsPage() {
  const { data: orders, loading, error } = useAsync(() => api.orders(), []);

  if (loading) return <LoadingState />;
  if (error) return <EmptyState title="Payments unavailable" text={error} />;

  const payments = (orders ?? []).filter((order) => order.paymentStatus === "Pending Verification");

  return (
    <section className="content-stack pro-admin-page admin-review-page">
      <PageHeader
        eyebrow="Payment verification"
        title="Review online payment proofs"
        text="Approve or reject proofs without breaking the order flow. The payment status changes separately from the work status."
      />
      <div className="review-helper-grid">
        <article className="review-helper-card tone-purple">
          <strong>{payments.length}</strong>
          <span>Proofs waiting</span>
          <p>Open an order to download the proof, verify the reference, and approve or reject it with a clear note.</p>
        </article>
        <article className="review-helper-card tone-blue">
          <strong>Rule</strong>
          <span>Payment is separate</span>
          <p>Rejecting proof should let the client re-upload. It should not trap the order in a broken lane.</p>
        </article>
      </div>
      {payments.length ? (
        <div className="order-grid admin-order-grid">
          {payments.map((order) => (
            <OrderCard key={order.id} order={order} href={`/admin/orders/${order.id}`} role="admin" />
          ))}
        </div>
      ) : (
        <EmptyState title="No payments to verify" text="New online payment proofs will appear here when customers upload receipts or screenshots." />
      )}
    </section>
  );
}
