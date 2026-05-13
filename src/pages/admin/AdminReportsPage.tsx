import { api } from "../../api/client";
import { EmptyState } from "../../components/common/EmptyState";
import { LoadingState } from "../../components/common/LoadingState";
import { PageHeader } from "../../components/common/PageHeader";
import { useAsync } from "../../hooks/useAsync";
import { formatCurrency } from "../../utils/format";
import { SimpleLane, simpleLaneForStatus } from "../../utils/orderStatus";

const lanes: Exclude<SimpleLane, "All">[] = ["New Orders", "In Work", "Needs Clarification", "Ready for Pickup", "Completed", "Cancelled"];
const laneTones = ["tone-blue", "tone-orange", "tone-amber", "tone-green", "tone-slate", "tone-rose"];

export function AdminReportsPage() {
  const { data: orders, loading: ordersLoading, error } = useAsync(() => api.orders(), []);
  const { data: summary, loading: summaryLoading } = useAsync(() => api.reportSummary(), []);

  if (ordersLoading || summaryLoading) return <LoadingState />;
  if (error) return <EmptyState title="Reports unavailable" text={error} />;

  const allOrders = orders ?? [];
  const highestCount = Math.max(
    1,
    ...lanes.map((lane) => allOrders.filter((order) => simpleLaneForStatus(order.status) === lane).length)
  );

  const reportMetrics = [
    { label: "Paid sales today", value: formatCurrency(Number(summary?.daily_sales ?? 0)), tone: "green" },
    { label: "Active orders", value: String(summary?.pending_orders ?? 0), tone: "blue" },
    { label: "Payment proofs waiting", value: String(summary?.payments_to_verify ?? 0), tone: "purple" },
    { label: "Ready for pickup", value: String(summary?.ready_for_pickup ?? 0), tone: "teal" },
    { label: "Rush orders", value: String(summary?.rush_orders ?? 0), tone: "rose" },
    { label: "Low stock items", value: String(summary?.low_stock_items ?? 0), tone: "amber" }
  ];

  return (
    <section className="content-stack pro-admin-page admin-reports-page">
      <PageHeader
        eyebrow="Reports"
        title="Operations and sales summary"
        text="Monitor paid work, active orders, pickup load, payment review load, rush orders, and low-stock risk."
      />
      <div className="dashboard-grid admin-metric-grid report-metric-grid">
        {reportMetrics.map((metric) => (
          <article className={`metric-card admin-metric-card tone-${metric.tone}`} key={metric.label}>
            <span>{metric.value}</span>
            <small>{metric.label}</small>
          </article>
        ))}
      </div>

      <section className="info-panel pro-panel report-panel">
        <div className="panel-title pro-panel-title">
          <div>
            <p className="eyebrow">Lane analytics</p>
            <h3>Simple lane distribution</h3>
          </div>
          <button className="secondary-button" type="button" onClick={() => api.exportOrdersCsv()}>Export CSV</button>
        </div>
        <div className="report-bars pro-report-bars">
          {lanes.map((lane, index) => {
            const count = allOrders.filter((order) => simpleLaneForStatus(order.status) === lane).length;
            return (
              <div className={laneTones[index]} key={lane}>
                <span>{lane}</span>
                <div>
                  <i style={{ width: `${Math.max(8, (count / highestCount) * 100)}%` }} />
                </div>
                <strong>{count}</strong>
              </div>
            );
          })}
        </div>
      </section>
    </section>
  );
}
