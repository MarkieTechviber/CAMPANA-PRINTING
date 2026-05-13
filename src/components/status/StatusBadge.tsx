import { OrderStatus, PaymentStatus } from "../../types";
import { paymentStatusLabel, simpleStatusLabel, statusTone } from "../../utils/orderStatus";

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`status-badge ${statusTone(status)}`}>{simpleStatusLabel(status)}</span>;
}

export function PaymentBadge({ status }: { status: PaymentStatus }) {
  const tone =
    status === "Paid"
      ? "success"
      : status === "Rejected"
        ? "danger"
        : status === "Pending Verification"
          ? "warning"
          : status === "Pay In Store"
            ? "ready"
            : "neutral";

  return <span className={`status-badge ${tone}`}>{paymentStatusLabel(status)}</span>;
}
