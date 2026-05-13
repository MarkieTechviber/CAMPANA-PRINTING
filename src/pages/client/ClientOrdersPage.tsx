import { api } from "../../api/client";
import { EmptyState } from "../../components/common/EmptyState";
import { LoadingState } from "../../components/common/LoadingState";
import { PageHeader } from "../../components/common/PageHeader";
import { OrderCard } from "../../components/orders/OrderCard";
import { useAsync } from "../../hooks/useAsync";

export function ClientOrdersPage() {
  const { data: orders, loading, error } = useAsync(() => api.orders(), []);

  if (loading) return <LoadingState />;
  if (error) return <EmptyState title="Could not load orders" text={error} />;

  const orderList = orders ?? [];

  return (
    <section className="content-stack">
      <PageHeader eyebrow="My Orders" title="Track every request in one place" text="Use the simple status, payment badge, and message panel to know what to do next." />
      {orderList.length ? (
        <div className="order-grid">
          {orderList.map((order) => (
            <OrderCard key={order.id} order={order} href={`/client/orders/${order.id}`} />
          ))}
        </div>
      ) : (
        <EmptyState title="No orders yet" text="Your active and completed printing requests will appear here." />
      )}
    </section>
  );
}
