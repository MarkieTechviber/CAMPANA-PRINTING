import { FormEvent, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../../api/client";
import { EmptyState } from "../../components/common/EmptyState";
import { InfoPanel } from "../../components/common/InfoPanel";
import { LoadingState } from "../../components/common/LoadingState";
import { PageHeader } from "../../components/common/PageHeader";
import { OrderTimeline } from "../../components/status/OrderTimeline";
import { PaymentBadge, StatusBadge } from "../../components/status/StatusBadge";
import { useAsync } from "../../hooks/useAsync";
import { OrderStatus } from "../../types";
import { formatCurrency, formatDateTime, formatFileSize, humanize } from "../../utils/format";
import { roleActions, simpleStatusLabel } from "../../utils/orderStatus";

export function AdminOrderDetailsPage() {
  const { orderId } = useParams();
  const { data: order, loading, error, reload } = useAsync(() => api.order(orderId ?? ""), [orderId]);
  const [quoteAmount, setQuoteAmount] = useState("");
  const [quoteNotes, setQuoteNotes] = useState("");
  const [clarificationNote, setClarificationNote] = useState("");
  const [paymentNote, setPaymentNote] = useState("");
  const [internalNote, setInternalNote] = useState("");
  const [message, setMessage] = useState("");
  const [actionError, setActionError] = useState("");

  if (loading) return <LoadingState />;
  if (error || !order) return <EmptyState title="Order unavailable" text={error || "Order not found."} />;

  const actions = roleActions(order, "admin");

  const run = async (action: () => Promise<unknown>) => {
    setActionError("");
    try {
      await action();
      await reload();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Action failed.");
    }
  };

  const submitQuotation = async (event: FormEvent) => {
    event.preventDefault();
    await run(() => api.sendQuotation(order.id, Number(quoteAmount), quoteNotes));
    setQuoteAmount("");
    setQuoteNotes("");
  };

  const requestClarification = async (event: FormEvent) => {
    event.preventDefault();
    await run(() => api.requestCorrection(order.id, clarificationNote));
    setClarificationNote("");
  };

  const addNote = async (event: FormEvent) => {
    event.preventDefault();
    if (!internalNote.trim()) return;
    await run(() => api.addInternalNote(order.id, internalNote));
    setInternalNote("");
  };

  const sendMessage = async (event: FormEvent) => {
    event.preventDefault();
    if (!message.trim()) return;
    await run(() => api.sendMessage(order.id, message));
    setMessage("");
  };

  const moveStatus = (status: OrderStatus, note: string) => run(() => api.updateStatus(order.id, status, note));

  return (
    <section className="content-stack">
      <PageHeader
        eyebrow={`${order.orderCode} / ${order.clientName || "Customer"}`}
        title={order.serviceName}
        text={`Pickup target: ${formatDateTime(order.deadline)}`}
      />
      {actionError && <div className="form-error">{actionError}</div>}

      <div className="detail-grid">
        <div className="detail-main">
          <InfoPanel title="Order Request">
            <div className="order-card-head">
              <StatusBadge status={order.status} />
              <PaymentBadge status={order.paymentStatus} />
            </div>
            <dl className="key-value-grid">
              <div>
                <dt>Client</dt>
                <dd>{order.clientName || "Customer"}</dd>
              </div>
              <div>
                <dt>Contact</dt>
                <dd>{order.clientContact || "No contact saved"}</dd>
              </div>
              <div>
                <dt>Payment method</dt>
                <dd>{order.paymentMethod}</dd>
              </div>
              <div>
                <dt>Rush</dt>
                <dd>{order.rushLevel}</dd>
              </div>
              <div>
                <dt>Quote</dt>
                <dd>{formatCurrency(order.quotation?.amount)}</dd>
              </div>
              <div>
                <dt>Visible status</dt>
                <dd>{simpleStatusLabel(order.status)}</dd>
              </div>
              <div className="wide">
                <dt>Instructions</dt>
                <dd>{order.specialInstructions || "No instructions provided."}</dd>
              </div>
            </dl>
            <div className="option-list">
              {Object.entries(order.options).map(([key, value]) => (
                <span key={key}>
                  <strong>{humanize(key)}</strong>
                  {String(value)}
                </span>
              ))}
            </div>
            <div className="file-list">
              {order.files.length ? order.files.map((file) => (
                <span key={file.id}>
                  <strong>{file.name}</strong>
                  {file.type}
                  <small>{formatFileSize(file.size)}</small>
                  <button className="secondary-button fit" type="button" onClick={() => run(() => api.downloadFile(file.id, file.name))}>Download</button>
                </span>
              )) : <p className="muted">No uploaded files yet. Customer may bring the item physically.</p>}
            </div>
          </InfoPanel>

          <OrderTimeline order={order} />

          <div className="two-column">
            <InfoPanel title="Contact Customer">
              <dl className="key-value-grid">
                <div>
                  <dt>Phone</dt>
                  <dd>{order.clientContact || "No contact number"}</dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd>{order.clientEmail || "No email"}</dd>
                </div>
              </dl>
              <div className="action-stack">
                {order.clientContact && <a className="secondary-button full" href={`tel:${order.clientContact}`}>Call customer</a>}
                {order.clientContact && <button className="ghost-button full" type="button" onClick={() => navigator.clipboard?.writeText(order.clientContact || "")}>Copy contact number</button>}
              </div>
            </InfoPanel>

            <InfoPanel title="Internal Notes">
              <div className="note-list">
                {order.internalNotes.length ? order.internalNotes.map((note) => (
                  <span key={note}>{note}</span>
                )) : <span>No private staff notes yet.</span>}
              </div>
              <form className="message-form" onSubmit={addNote}>
                <input value={internalNote} onChange={(event) => setInternalNote(event.target.value)} placeholder="Private staff note..." />
                <button className="secondary-button">Add</button>
              </form>
            </InfoPanel>
          </div>

          <InfoPanel title="Customer Messages">
            <div className="message-list">
              {order.messages.length ? order.messages.map((item) => (
                <div key={item.id} className={item.sender === "admin" ? "mine" : ""}>
                  <strong>{item.sender === "admin" ? "Staff" : "Client"}</strong>
                  <p>{item.body}</p>
                </div>
              )) : <p className="muted">No messages yet. Use this if the order needs clarification.</p>}
            </div>
            <form className="message-form" onSubmit={sendMessage}>
              <input value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Message the customer..." />
              <button className="primary-button">Send</button>
            </form>
          </InfoPanel>
        </div>

        <aside className="detail-side">
          <InfoPanel title="Main Order Actions">
            <div className="action-stack">
              {actions.canStartProduction && (
                <button className="primary-button full" onClick={() => moveStatus("In Production", "Staff started working on the order.")}>Start Work</button>
              )}
              {actions.canRequestCorrection && (
                <form className="mini-action-form" onSubmit={requestClarification}>
                  <label className="field">
                    <span>Clarification note</span>
                    <textarea value={clarificationNote} onChange={(event) => setClarificationNote(event.target.value)} placeholder="Example: Please send a clearer file or confirm the page range." required />
                  </label>
                  <button className="secondary-button full">Request Clarification</button>
                </form>
              )}
              {actions.canMarkReady && (
                <button className="primary-button full" onClick={() => moveStatus("Ready for Pickup", "Order is done and ready for pickup.")}>Mark Ready for Pickup</button>
              )}
              {actions.canRelease && (
                <>
                  <div className="claim-code">{order.claimCode}</div>
                  {actions.canMarkPaid && <button className="secondary-button full" onClick={() => run(() => api.markPaymentPaid(order.id, "Payment confirmed at pickup."))}>Mark Payment Paid</button>}
                  <button className="primary-button full" onClick={() => run(() => api.releaseOrder(order.id))}>Complete / Release Order</button>
                </>
              )}
              {actions.canCancel && (
                <button className="danger-button full" onClick={() => moveStatus("Cancelled", "Order cancelled by staff.")}>Cancel Order</button>
              )}
            </div>
          </InfoPanel>

          {actions.canVerifyPayment && (
            <InfoPanel title="Verify Payment">
              <dl className="key-value-grid">
                <div>
                  <dt>Method</dt>
                  <dd>{order.paymentProof?.method}</dd>
                </div>
                <div>
                  <dt>Reference</dt>
                  <dd>{order.paymentProof?.referenceNumber}</dd>
                </div>
                <div className="wide">
                  <dt>Proof file</dt>
                  <dd>{order.paymentProof?.fileName}</dd>
                </div>
              </dl>
              {order.paymentProof?.proofFileId ? (
                <button className="secondary-button full" onClick={() => run(() => api.downloadFile(order.paymentProof?.proofFileId || "", order.paymentProof?.fileName || "payment-proof"))}>Download proof</button>
              ) : null}
              <label className="field">
                <span>Reject note if needed</span>
                <textarea value={paymentNote} onChange={(event) => setPaymentNote(event.target.value)} placeholder="Tell the customer what to fix if rejecting." />
              </label>
              <button className="primary-button full" onClick={() => run(() => api.verifyPayment(order.id, true, "Payment verified by staff."))}>Approve payment</button>
              <button className="danger-button full" onClick={() => run(() => api.verifyPayment(order.id, false, paymentNote || "Payment proof rejected. Please upload corrected proof."))}>Reject payment</button>
            </InfoPanel>
          )}

          {actions.canQuote && (
            <form className="info-panel" onSubmit={submitQuotation}>
              <div className="panel-title">
                <h3>Optional Price / Quote</h3>
              </div>
              <p className="muted">Use this only if the order needs a formal price confirmation. It is not required for the simple flow.</p>
              <label className="field">
                <span>Amount</span>
                <input type="number" min="0" step="0.01" value={quoteAmount} onChange={(event) => setQuoteAmount(event.target.value)} required />
              </label>
              <label className="field">
                <span>Quote notes</span>
                <textarea value={quoteNotes} onChange={(event) => setQuoteNotes(event.target.value)} required />
              </label>
              <button className="secondary-button full">Save quote</button>
            </form>
          )}

          <Link className="ghost-button full" to="/admin/orders">Back to queue</Link>
        </aside>
      </div>
    </section>
  );
}
