import { Check, MessageCircleWarning } from "lucide-react";
import { Order, OrderStatus } from "../../types";
import { formatDateTime } from "../../utils/format";
import { simpleStatusLabel, simpleTimelineStatuses } from "../../utils/orderStatus";

function timelineIndex(status: OrderStatus) {
  if (["Pending Review", "Waiting for Approval", "Waiting for Payment", "Payment Pending Verification"].includes(status)) return 0;
  if (["In Production", "Quality Check", "Needs Revision / Rework"].includes(status)) return 1;
  if (status === "Ready for Pickup") return 2;
  if (status === "Completed / Released") return 3;
  return -1;
}

export function OrderTimeline({ order }: { order: Order }) {
  const currentIndex = timelineIndex(order.status);
  const cancelled = order.status === "Cancelled";
  const needsClarification = order.status === "Needs Customer Action";

  return (
    <section className="info-panel">
      <div className="panel-title">
        <Check size={18} />
        <h3>Simple Order Tracker</h3>
      </div>

      {needsClarification && (
        <div className="soft-warning">
          <MessageCircleWarning size={18} />
          <span>Staff needs more details before continuing. Please check the message thread.</span>
        </div>
      )}

      {cancelled && (
        <div className="soft-danger">
          <span>This order was cancelled. The timeline is stopped.</span>
        </div>
      )}

      <div className="timeline simplified-timeline">
        {simpleTimelineStatuses.map((status, index) => {
          const done = !cancelled && !needsClarification && currentIndex >= index && currentIndex !== -1;
          const current = !cancelled && !needsClarification && currentIndex === index;
          return (
            <div key={status} className={current ? "current" : done ? "done" : ""}>
              <i>{done ? <Check size={13} /> : index + 1}</i>
              <span>{simpleStatusLabel(status)}</span>
            </div>
          );
        })}
      </div>

      <div className="history-list">
        {order.statusHistory.map((item) => (
          <span key={item.id}>
            <strong>{simpleStatusLabel(item.status)}</strong>
            {item.note} - {formatDateTime(item.createdAt)}
          </span>
        ))}
      </div>
    </section>
  );
}
