import { Order, OrderStatus, PaymentStatus, Role } from "../types";

export const orderStatuses: OrderStatus[] = [
  "Pending Review",
  "Needs Customer Action",
  "Waiting for Approval",
  "Waiting for Payment",
  "Payment Pending Verification",
  "In Production",
  "Needs Revision / Rework",
  "Quality Check",
  "Ready for Pickup",
  "Completed / Released",
  "Cancelled"
];

export const simpleTimelineStatuses: OrderStatus[] = [
  "Pending Review",
  "In Production",
  "Ready for Pickup",
  "Completed / Released"
];

export const allowedTransitions: Record<OrderStatus, OrderStatus[]> = {
  "Pending Review": ["In Production", "Needs Customer Action", "Waiting for Approval", "Ready for Pickup", "Cancelled"],
  "Needs Customer Action": ["Pending Review", "In Production", "Cancelled"],
  "Waiting for Approval": ["Waiting for Payment", "In Production", "Needs Customer Action", "Cancelled"],
  "Waiting for Payment": ["In Production", "Payment Pending Verification", "Needs Customer Action", "Cancelled"],
  "Payment Pending Verification": ["In Production", "Needs Customer Action", "Ready for Pickup", "Cancelled"],
  "In Production": ["Ready for Pickup", "Needs Customer Action", "Needs Revision / Rework", "Quality Check", "Cancelled"],
  "Quality Check": ["Ready for Pickup", "In Production", "Needs Revision / Rework", "Cancelled"],
  "Ready for Pickup": ["Completed / Released", "In Production", "Cancelled"],
  "Completed / Released": [],
  "Cancelled": [],
  "Needs Revision / Rework": ["In Production", "Ready for Pickup", "Cancelled"]
};

export type SimpleLane = "All" | "New Orders" | "In Work" | "Needs Clarification" | "Ready for Pickup" | "Completed" | "Cancelled";

export function canTransition(from: OrderStatus, to: OrderStatus) {
  return allowedTransitions[from]?.includes(to) ?? false;
}

export function simpleStatusLabel(status: OrderStatus) {
  const labels: Record<OrderStatus, string> = {
    "Pending Review": "Order Placed",
    "Needs Customer Action": "Needs Clarification",
    "Waiting for Approval": "Order Placed",
    "Waiting for Payment": "Order Placed",
    "Payment Pending Verification": "Order Placed",
    "In Production": "In Work",
    "Needs Revision / Rework": "In Work",
    "Quality Check": "In Work",
    "Ready for Pickup": "Ready for Pickup",
    "Completed / Released": "Completed",
    "Cancelled": "Cancelled"
  };

  return labels[status];
}

export function paymentStatusLabel(status: PaymentStatus) {
  const labels: Record<PaymentStatus, string> = {
    Unpaid: "Unpaid",
    "Pay In Store": "Pay in Store",
    "Pending Verification": "Payment Under Review",
    Paid: "Paid",
    Rejected: "Payment Needs Fix"
  };

  return labels[status];
}

export function simpleLaneForStatus(status: OrderStatus): Exclude<SimpleLane, "All"> {
  if (status === "Cancelled") return "Cancelled";
  if (status === "Completed / Released") return "Completed";
  if (status === "Ready for Pickup") return "Ready for Pickup";
  if (status === "Needs Customer Action") return "Needs Clarification";
  if (["In Production", "Quality Check", "Needs Revision / Rework"].includes(status)) return "In Work";
  return "New Orders";
}

export function isActiveOrder(status: OrderStatus) {
  return !["Completed / Released", "Cancelled"].includes(status);
}

export function isPaymentUploadAllowed(order: Order) {
  return (
    order.paymentMethod === "Pay Online" &&
    ["Unpaid", "Rejected"].includes(order.paymentStatus) &&
    isActiveOrder(order.status)
  );
}

export function hasPaymentWaiting(order: Order) {
  return order.paymentStatus === "Pending Verification";
}

export function priorityLabels(order: Order) {
  const labels: string[] = [];
  const deadline = order.deadline ? new Date(order.deadline) : null;
  const now = new Date();

  if (order.rushLevel !== "Normal") labels.push(order.rushLevel === "Same Day" ? "Same-day" : "Rush");
  if (order.status === "Needs Customer Action") labels.push("Needs details");
  if (order.paymentStatus === "Pending Verification") labels.push("Verify payment");
  if (order.paymentStatus === "Rejected") labels.push("Payment fix");
  if (order.status === "Ready for Pickup") labels.push("Ready");

  if (deadline && isActiveOrder(order.status)) {
    const sameDay = deadline.toDateString() === now.toDateString();
    if (deadline.getTime() < now.getTime()) labels.push("Overdue");
    else if (sameDay) labels.push("Due today");
  }

  return labels.slice(0, 4);
}

export function nextBestAction(order: Order, role: Role) {
  if (role === "client") {
    if (order.status === "Needs Customer Action") return "Reply to staff";
    if (isPaymentUploadAllowed(order)) return order.paymentStatus === "Rejected" ? "Re-upload payment" : "Upload payment";
    if (order.paymentStatus === "Pending Verification") return "Waiting for payment check";
    if (order.status === "Ready for Pickup") return "Pick up at store";
    if (order.status === "Completed / Released") return "Leave feedback";
    return "View details";
  }

  if (order.paymentStatus === "Pending Verification") return "Verify payment";
  if (order.status === "Pending Review") return "Start work";
  if (["Waiting for Approval", "Waiting for Payment", "Payment Pending Verification"].includes(order.status)) return "Start work";
  if (order.status === "Needs Customer Action") return "Waiting for customer";
  if (["In Production", "Quality Check", "Needs Revision / Rework"].includes(order.status)) return "Mark ready";
  if (order.status === "Ready for Pickup") return "Complete release";
  return "Open details";
}

export function roleActions(order: Order, role: Role) {
  if (role === "client") {
    return {
      canApproveQuote: order.status === "Waiting for Approval",
      canPay: isPaymentUploadAllowed(order),
      canCancel: isActiveOrder(order.status) && !["Ready for Pickup"].includes(order.status),
      canSendCorrection: order.status === "Needs Customer Action",
      canFeedback: order.status === "Completed / Released" && !order.feedback
    };
  }

  return {
    canQuote: order.status === "Pending Review",
    canRequestCorrection: isActiveOrder(order.status) && order.status !== "Ready for Pickup",
    canVerifyPayment: order.paymentStatus === "Pending Verification",
    canMarkPaid: order.paymentStatus !== "Paid" && order.status !== "Cancelled",
    canStartProduction: ["Pending Review", "Needs Customer Action", "Waiting for Approval", "Waiting for Payment", "Payment Pending Verification"].includes(order.status),
    canQualityCheck: ["In Production", "Needs Revision / Rework"].includes(order.status),
    canMarkReady: ["In Production", "Quality Check", "Needs Revision / Rework"].includes(order.status),
    canRelease: order.status === "Ready for Pickup",
    canRework: order.status === "Quality Check" || order.status === "Ready for Pickup",
    canCancel: isActiveOrder(order.status)
  };
}

export function statusTone(status: OrderStatus) {
  if (status === "Cancelled") return "danger";
  if (status === "Completed / Released") return "success";
  if (status === "Ready for Pickup") return "ready";
  if (status === "Needs Customer Action" || status === "Payment Pending Verification") return "warning";
  if (status === "In Production" || status === "Quality Check" || status === "Needs Revision / Rework") return "active";
  return "neutral";
}
