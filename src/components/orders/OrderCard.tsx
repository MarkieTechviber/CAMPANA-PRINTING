import { Link } from "react-router-dom";
import { Order } from "../../types";
import { formatDateTime } from "../../utils/format";
import { nextBestAction, priorityLabels } from "../../utils/orderStatus";
import { StatusBadge, PaymentBadge } from "../status/StatusBadge";

export function OrderCard({ order, href, role = "client" }: { order: Order; href: string; role?: "client" | "admin" }) {
  const labels = priorityLabels(order);

  return (
    <article className={`order-card pro-order-card ${role === "admin" ? "admin-order-card" : "client-order-card"}`}>
      <div className="order-card-head pro-order-head">
        <div>
          <p className="eyebrow">{role === "admin" ? order.clientName || "Customer" : order.serviceName}</p>
          <h3>{order.orderCode}</h3>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="priority-row pro-priority-row">
        {labels.length ? labels.map((label) => <span key={label}>{label}</span>) : <small className="empty-priority">Normal queue</small>}
      </div>

      <dl className="key-value-grid pro-order-meta">
        <div>
          <dt>Service</dt>
          <dd>{order.serviceName}</dd>
        </div>
        <div>
          <dt>Pickup target</dt>
          <dd>{formatDateTime(order.deadline)}</dd>
        </div>
        <div>
          <dt>Payment</dt>
          <dd><PaymentBadge status={order.paymentStatus} /></dd>
        </div>
        <div>
          <dt>Next action</dt>
          <dd>{nextBestAction(order, role)}</dd>
        </div>
      </dl>
      <Link className="secondary-button full pro-open-button" to={href}>Open details</Link>
    </article>
  );
}
