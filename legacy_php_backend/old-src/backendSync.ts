import { apiClient, ApiContext } from "./apiClient";
import {
  AppState,
  Feedback,
  FieldType,
  InventoryItem,
  Message,
  Order,
  OrderStatus,
  PaymentStatus,
  Role,
  RushLevel,
  Service,
  ServiceField,
  StatusHistoryItem,
  UploadedFile,
  User
} from "./types";

export const apiModeEnabled = import.meta.env.VITE_USE_API !== "false";

type ApiRecord = Record<string, unknown>;

const demoUserIds: Record<string, number> = {
  "admin-main": 1,
  "client-markie": 2,
  "client-juan": 3
};

const apiUserAliases: Record<string, string> = {
  "1": "admin-main",
  "2": "client-markie",
  "3": "client-juan"
};

export function getApiContext(role: Role, activeClientId: string): ApiContext {
  const apiUserId = apiNumericId(activeClientId);

  return {
    role,
    userId: role === "admin" ? 1 : apiUserId ?? demoUserIds[activeClientId] ?? 2
  };
}

export function apiNumericId(id: string): number | null {
  const match = id.match(/^api-[a-z]+-(\d+)$/);
  return match ? Number(match[1]) : null;
}

export async function loadBackendState(
  context: ApiContext,
  fallback: AppState
): Promise<AppState> {
  const [servicesResponse, ordersResponse, inventoryResponse, usersResponse] =
    await Promise.all([
      apiClient.services(context),
      apiClient.orders(context),
      apiClient.inventory(context),
      context.role === "admin"
        ? apiClient.users(context)
        : Promise.resolve({ users: [] as unknown[] })
    ]);

  const users =
    context.role === "admin" && usersResponse.users.length
      ? usersResponse.users.map(mapUser)
      : fallback.users.map(toApiUser);

  return {
    users,
    services: servicesResponse.services.map(mapService),
    inventory: inventoryResponse.inventory.map(mapInventoryItem),
    orders: ordersResponse.orders.map(mapOrder)
  };
}

export async function loadBackendOrderDetail(
  context: ApiContext,
  orderId: number
): Promise<Order> {
  const response = await apiClient.order(context, orderId);
  return mapDetailedOrder(response.order);
}

function mapUser(row: unknown): User {
  const value = row as ApiRecord;
  return {
    id: `api-user-${value.id}`,
    fullName: stringValue(value.full_name),
    email: stringValue(value.email),
    contactNumber: stringValue(value.contact_number),
    role: roleValue(value.role)
  };
}

function toApiUser(user: User): User {
  if (user.id.startsWith("api-user-")) {
    return user;
  }

  const numericId = demoUserIds[user.id];

  return {
    ...user,
    id: numericId ? `api-user-${numericId}` : user.id
  };
}

function mapService(row: unknown): Service {
  const value = row as ApiRecord;
  const acceptedFiles = arrayValue(value.accepted_files).map(String);
  const fields = arrayValue(value.options).map(mapServiceField);
  const name = stringValue(value.name);

  return {
    id: `api-service-${value.id}`,
    name,
    shortName: name.split(" ")[0] || name,
    description: stringValue(value.description),
    priceRange: stringValue(value.price_range),
    acceptedFiles,
    fields
  };
}

function mapServiceField(row: unknown): ServiceField {
  const value = row as ApiRecord;

  return {
    key: stringValue(value.option_key),
    label: stringValue(value.label),
    type: fieldTypeValue(value.field_type),
    options: arrayValue(value.options_json).map(String),
    defaultValue: stringValue(value.default_value),
    required: Boolean(value.is_required)
  };
}

function mapInventoryItem(row: unknown): InventoryItem {
  const value = row as ApiRecord;
  return {
    id: `api-inventory-${value.id}`,
    name: stringValue(value.name),
    unit: stringValue(value.unit),
    stock: numberValue(value.stock),
    lowStockAt: numberValue(value.low_stock_at)
  };
}

function mapOrder(row: unknown): Order {
  const value = row as ApiRecord;
  const serviceName = stringValue(value.service_name);

  return {
    id: `api-order-${value.id}`,
    orderCode: stringValue(value.order_code),
    clientId: value.client_id
      ? `api-user-${value.client_id}`
      : apiUserAliases[stringValue(value.client_id)] ?? "",
    serviceId: value.service_id ? `api-service-${value.service_id}` : "",
    serviceName,
    options: {},
    files: [],
    status: orderStatusValue(value.status),
    paymentStatus: paymentStatusValue(value.payment_status),
    paymentMethod: paymentMethodValue(value.payment_method),
    deadline: stringValue(value.deadline),
    rushLevel: rushLevelValue(value.rush_level),
    specialInstructions: stringValue(value.special_instructions),
    quotation: value.quotation_amount
      ? {
          amount: numberValue(value.quotation_amount),
          notes: stringValue(value.quotation_notes),
          sentAt: stringValue(value.quotation_sent_at),
          approvedAt: stringValue(value.quotation_approved_at) || undefined
        }
      : undefined,
    paymentProof: value.proof_reference
      ? {
          method: stringValue(value.proof_method),
          referenceNumber: stringValue(value.proof_reference),
          fileName: "Stored in payment record",
          uploadedAt: stringValue(value.proof_uploaded_at)
        }
      : undefined,
    claimCode: stringValue(value.claim_code) || undefined,
    messages: [],
    statusHistory: [],
    internalNotes: [],
    createdAt: stringValue(value.created_at),
    updatedAt: stringValue(value.updated_at)
  };
}

function mapDetailedOrder(row: unknown): Order {
  const value = row as ApiRecord;
  const order = mapOrder(row);
  const items = arrayValue(value.items) as ApiRecord[];
  const files = arrayValue(value.files).map(mapUploadedFile);
  const quotations = arrayValue(value.quotations) as ApiRecord[];
  const payments = arrayValue(value.payments) as ApiRecord[];
  const messages = arrayValue(value.messages).map(mapMessage);
  const history = arrayValue(value.history).map(mapStatusHistory);
  const internalNotes = (arrayValue(value.internal_notes) as ApiRecord[]).map((note) =>
    stringValue(note.note)
  );
  const feedbackRows = arrayValue(value.feedback) as ApiRecord[];

  return {
    ...order,
    options: Object.fromEntries(
      items.map((item) => [stringValue(item.option_key), stringValue(item.option_value)])
    ),
    files,
    quotation: quotations[0]
      ? {
          amount: numberValue(quotations[0].amount),
          notes: stringValue(quotations[0].notes),
          sentAt: stringValue(quotations[0].created_at),
          approvedAt: stringValue(quotations[0].approved_at) || undefined
        }
      : order.quotation,
    paymentProof: payments[0]
      ? {
          method: stringValue(payments[0].method),
          referenceNumber: stringValue(payments[0].reference_number),
          fileName: "Stored in payment record",
          uploadedAt: stringValue(payments[0].created_at)
        }
      : order.paymentProof,
    messages,
    statusHistory: history,
    internalNotes,
    feedback: feedbackRows[0] ? mapFeedback(feedbackRows[0]) : undefined
  };
}

function mapUploadedFile(row: unknown): UploadedFile {
  const value = row as ApiRecord;
  return {
    id: `api-file-${value.id}`,
    name: stringValue(value.original_name),
    type: stringValue(value.mime_type),
    size: numberValue(value.file_size),
    uploadedAt: stringValue(value.uploaded_at)
  };
}

function mapMessage(row: unknown): Message {
  const value = row as ApiRecord;
  return {
    id: `api-message-${value.id}`,
    sender: roleValue(value.sender_role),
    body: stringValue(value.body),
    createdAt: stringValue(value.created_at)
  };
}

function mapStatusHistory(row: unknown): StatusHistoryItem {
  const value = row as ApiRecord;
  return {
    id: `api-history-${stringValue(value.created_at)}-${stringValue(value.status)}`,
    status: orderStatusValue(value.status),
    note: stringValue(value.note),
    createdAt: stringValue(value.created_at),
    actor: roleValue(value.actor_role)
  };
}

function mapFeedback(row: unknown): Feedback {
  const value = row as ApiRecord;
  return {
    rating: numberValue(value.rating),
    orderCorrect: Boolean(Number(value.order_correct)),
    readyOnTime: Boolean(Number(value.ready_on_time)),
    comment: stringValue(value.comment),
    createdAt: stringValue(value.created_at)
  };
}

function stringValue(value: unknown): string {
  return value === null || value === undefined ? "" : String(value);
}

function numberValue(value: unknown): number {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function arrayValue(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function roleValue(value: unknown): Role {
  return value === "admin" ? "admin" : "client";
}

function fieldTypeValue(value: unknown): FieldType {
  const valid: FieldType[] = ["select", "number", "text", "textarea", "date", "checkbox"];
  return valid.includes(value as FieldType) ? (value as FieldType) : "text";
}

function orderStatusValue(value: unknown): OrderStatus {
  const valid: OrderStatus[] = [
    "Pending Review",
    "Needs Customer Action",
    "Waiting for Approval",
    "Waiting for Payment",
    "Payment Pending Verification",
    "In Production",
    "Quality Check",
    "Ready for Pickup",
    "Completed / Released",
    "Cancelled",
    "Needs Revision / Rework"
  ];
  return valid.includes(value as OrderStatus) ? (value as OrderStatus) : "Pending Review";
}

function paymentStatusValue(value: unknown): PaymentStatus {
  const valid: PaymentStatus[] = [
    "Unpaid",
    "Pay In Store",
    "Pending Verification",
    "Paid",
    "Rejected"
  ];
  return valid.includes(value as PaymentStatus) ? (value as PaymentStatus) : "Unpaid";
}

function paymentMethodValue(value: unknown): Order["paymentMethod"] {
  const valid: Order["paymentMethod"][] = ["Undecided", "Pay Online", "Pay In Store"];
  return valid.includes(value as Order["paymentMethod"])
    ? (value as Order["paymentMethod"])
    : "Undecided";
}

function rushLevelValue(value: unknown): RushLevel {
  const valid: RushLevel[] = ["Normal", "Urgent", "Same Day"];
  return valid.includes(value as RushLevel) ? (value as RushLevel) : "Normal";
}
