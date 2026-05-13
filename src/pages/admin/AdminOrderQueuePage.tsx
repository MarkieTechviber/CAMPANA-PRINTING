import { useState } from "react";
import { api } from "../../api/client";
import { EmptyState } from "../../components/common/EmptyState";
import { LoadingState } from "../../components/common/LoadingState";
import { PageHeader } from "../../components/common/PageHeader";
import { OrderCard } from "../../components/orders/OrderCard";
import { useAsync } from "../../hooks/useAsync";
import { SimpleLane, simpleLaneForStatus } from "../../utils/orderStatus";

const queueTabs: SimpleLane[] = [
  "All",
  "New Orders",
  "In Work",
  "Needs Clarification",
  "Ready for Pickup",
  "Completed",
  "Cancelled"
];

export function AdminOrderQueuePage() {
  const [activeTab, setActiveTab] = useState<SimpleLane>("All");
  const { data: orders, loading, error } = useAsync(() => api.orders(), []);

  if (loading) return <LoadingState />;
  if (error) return <EmptyState title="Order queue unavailable" text={error} />;

  const allOrders = orders ?? [];
  const tabCount = (tab: SimpleLane) => {
    if (tab === "All") {
      return allOrders.filter((order) => simpleLaneForStatus(order.status) !== "Completed" && simpleLaneForStatus(order.status) !== "Cancelled").length;
    }
    return allOrders.filter((order) => simpleLaneForStatus(order.status) === tab).length;
  };

  const filtered = allOrders.filter((order) => {
    if (activeTab === "All") return simpleLaneForStatus(order.status) !== "Completed" && simpleLaneForStatus(order.status) !== "Cancelled";
    return simpleLaneForStatus(order.status) === activeTab;
  });

  return (
    <section className="content-stack pro-admin-page admin-queue-page">
      <PageHeader
        eyebrow="Order queue"
        title="One clean lane for every job"
        text="Use the next best action on each order: start work, ask for clarification, mark ready, or complete release."
      />
      <div className="tabs pro-tabs">
        {queueTabs.map((tab) => (
          <button
            type="button"
            key={tab}
            className={activeTab === tab ? "active" : ""}
            onClick={() => setActiveTab(tab)}
          >
            <span>{tab}</span>
            <small>{tabCount(tab)}</small>
          </button>
        ))}
      </div>
      {filtered.length ? (
        <div className="order-grid admin-order-grid">
          {filtered.map((order) => (
            <OrderCard key={order.id} order={order} href={`/admin/orders/${order.id}`} role="admin" />
          ))}
        </div>
      ) : (
        <EmptyState title="No orders in this lane" text="The queue is clear for this status. Choose another lane or wait for new customer requests." />
      )}
    </section>
  );
}
