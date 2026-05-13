import { FormEvent, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../../api/client";
import { EmptyState } from "../../components/common/EmptyState";
import { InfoPanel } from "../../components/common/InfoPanel";
import { LoadingState } from "../../components/common/LoadingState";
import { PageHeader } from "../../components/common/PageHeader";
import { OrderTimeline } from "../../components/status/OrderTimeline";
import { PaymentBadge, StatusBadge } from "../../components/status/StatusBadge";
import { useAsync } from "../../hooks/useAsync";
import { Feedback } from "../../types";
import { formatCurrency, formatDateTime, formatFileSize, humanize } from "../../utils/format";
import { isPaymentUploadAllowed, paymentStatusLabel, roleActions, simpleStatusLabel } from "../../utils/orderStatus";

export function ClientOrderDetailsPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { data: order, loading, error, reload } = useAsync(() => api.order(orderId ?? ""), [orderId]);
  const [message, setMessage] = useState("");
  const [feedback, setFeedback] = useState<Feedback>({
    rating: 5,
    orderCorrect: true,
    readyOnTime: true,
    comment: "",
    createdAt: new Date().toISOString()
  });
  const [actionError, setActionError] = useState("");

  if (loading) return <LoadingState />;
  if (error || !order) return <EmptyState title="Order unavailable" text={error || "Order not found."} />;

  const actions = roleActions(order, "client");

  const run = async (action: () => Promise<unknown>) => {
    setActionError("");
    try {
      await action();
      await reload();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Action failed.");
    }
  };

  const sendMessage = async (event: FormEvent) => {
    event.preventDefault();
    if (!message.trim()) return;
    await run(() => api.sendMessage(order.id, message));
    setMessage("");
  };

  return (
    <section className="content-stack">
      <PageHeader eyebrow={order.orderCode} title={order.serviceName} text={`Pickup target: ${formatDateTime(order.deadline)}`} />
      {actionError && <div className="form-error">{actionError}</div>}
      <div className="detail-grid">
        <div className="detail-main">
          <InfoPanel title="Order Details">
            <div className="order-card-head">
              <StatusBadge status={order.status} />
              <PaymentBadge status={order.paymentStatus} />
            </div>
            <dl className="key-value-grid">
              <div><dt>Status</dt><dd>{simpleStatusLabel(order.status)}</dd></div>
              <div><dt>Payment</dt><dd>{paymentStatusLabel(order.paymentStatus)}</dd></div>
              <div><dt>Payment method</dt><dd>{order.paymentMethod}</dd></div>
              <div><dt>Rush</dt><dd>{order.rushLevel}</dd></div>
              <div><dt>Quote</dt><dd>{formatCurrency(order.quotation?.amount)}</dd></div>
              <div><dt>Files</dt><dd>{order.files.length}</dd></div>
              <div className="wide"><dt>Instructions</dt><dd>{order.specialInstructions || "None"}</dd></div>
            </dl>
            <div className="option-list">
              {Object.entries(order.options).map(([key, value]) => (
                <span key={key}><strong>{humanize(key)}</strong>{String(value)}</span>
              ))}
            </div>
            <div className="file-list">
              {order.files.length ? order.files.map((file) => (
                <span key={file.id}><strong>{file.name}</strong>{formatFileSize(file.size)}</span>
              )) : <p className="muted">No uploaded files yet.</p>}
            </div>
          </InfoPanel>

          <OrderTimeline order={order} />

          <InfoPanel title="Order Messages">
            <div className="message-list">
              {order.messages.length ? order.messages.map((item) => (
                <div key={item.id} className={item.sender === "client" ? "mine" : ""}>
                  <strong>{item.sender === "admin" ? "Staff" : "Client"}</strong>
                  <p>{item.body}</p>
                </div>
              )) : <p className="muted">No messages yet. Staff will message you here if something needs clarification.</p>}
            </div>
            <form className="message-form" onSubmit={sendMessage}>
              <input value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Ask staff about this order..." />
              <button className="primary-button">Send</button>
            </form>
          </InfoPanel>
        </div>

        <aside className="detail-side">
          {order.status === "Needs Customer Action" && (
            <InfoPanel title="Staff Needs More Details">
              <p className="muted">Reply in the message panel, then tap this once your correction or clarification is ready.</p>
              <button className="primary-button full" onClick={() => run(() => api.customerAction(order.id, "Client sent corrected details or clarification."))}>Send Back to Staff</button>
            </InfoPanel>
          )}

          {actions.canApproveQuote && (
            <InfoPanel title="Optional Quotation">
              <div className="quote-amount">{formatCurrency(order.quotation?.amount)}</div>
              <p className="muted">{order.quotation?.notes}</p>
              <button className="primary-button full" onClick={() => run(() => api.approveQuotation(order.id))}>Approve quotation</button>
              <button className="danger-button full" onClick={() => run(() => api.cancelOrder(order.id, "Client cancelled after quotation."))}>Cancel order</button>
            </InfoPanel>
          )}

          <InfoPanel title="Payment">
            {order.paymentMethod === "Pay In Store" ? (
              <p className="muted">You chose pay in store. Please settle payment at the counter when claiming your order.</p>
            ) : order.paymentStatus === "Pending Verification" ? (
              <p className="muted">Your payment proof is under staff review.</p>
            ) : isPaymentUploadAllowed(order) ? (
              <>
                <p className="muted">Upload your payment proof here. If a proof was rejected, you can upload a corrected one.</p>
                <Link className="primary-button full" to={`/client/orders/${order.id}/payment`}>{order.paymentStatus === "Rejected" ? "Re-upload proof" : "Upload proof"}</Link>
              </>
            ) : order.paymentStatus === "Paid" ? (
              <p className="muted">Payment is confirmed.</p>
            ) : (
              <p className="muted">Payment is not required yet.</p>
            )}
          </InfoPanel>

          {order.status === "Ready for Pickup" && (
            <InfoPanel title="Pickup Notice">
              <div className="claim-code">{order.claimCode}</div>
              <p className="muted">Your order is ready. Present this code at Campanas Printing Services when you pick it up.</p>
            </InfoPanel>
          )}

          {actions.canFeedback && (
            <InfoPanel title="Feedback">
              <label className="field"><span>Rating</span><select value={feedback.rating} onChange={(event) => setFeedback((current) => ({ ...current, rating: Number(event.target.value) }))}>{[5,4,3,2,1].map((rating) => <option key={rating}>{rating}</option>)}</select></label>
              <label className="field"><span>Comment</span><textarea value={feedback.comment} onChange={(event) => setFeedback((current) => ({ ...current, comment: event.target.value }))} /></label>
              <button className="primary-button full" onClick={() => run(() => api.sendFeedback(order.id, feedback))}>Send feedback</button>
            </InfoPanel>
          )}

          {actions.canCancel && <button className="danger-button full" onClick={() => run(() => api.cancelOrder(order.id, "Client cancelled order."))}>Cancel order</button>}
          <button className="ghost-button full" onClick={() => navigate("/client/orders")}>Back to orders</button>
        </aside>
      </div>
    </section>
  );
}
