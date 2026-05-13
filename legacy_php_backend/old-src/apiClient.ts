import { OrderDraft, OrderStatus, Role } from "./types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8088/api";

export interface ApiContext {
  userId: number;
  role: Role;
}

type ApiBody = Record<string, unknown>;

type ApiRequestOptions = Omit<RequestInit, "body"> & {
  body?: BodyInit | ApiBody;
};

async function apiRequest<T>(
  path: string,
  context: ApiContext,
  options: ApiRequestOptions = {}
): Promise<T> {
  if (!API_BASE_URL) {
    throw new Error("VITE_API_BASE_URL is not configured.");
  }

  const isFormData = options.body instanceof FormData;
  const requestBody: BodyInit | undefined = isFormData
    ? (options.body as BodyInit)
    : options.body
      ? JSON.stringify(options.body)
      : undefined;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      "X-User-Id": String(context.userId),
      "X-User-Role": context.role,
      ...(options.headers ?? {})
    },
    body: requestBody
  });

  const payload = (await response.json().catch(() => ({}))) as T & { error?: string };

  if (!response.ok) {
    throw new Error(payload.error ?? "API request failed.");
  }

  return payload;
}

export const apiClient = {
  login(email: string, password: string) {
    return apiRequest<{ user: unknown }>("/auth/login.php", { userId: 0, role: "client" }, {
      method: "POST",
      body: { email, password }
    });
  },

  register(data: {
    full_name: string;
    email: string;
    password: string;
    contact_number: string;
  }) {
    return apiRequest<{ id: string; message: string }>("/auth/register.php", { userId: 0, role: "client" }, {
      method: "POST",
      body: data
    });
  },

  services(context: ApiContext) {
    return apiRequest<{ services: unknown[] }>("/services/index.php", context);
  },

  users(context: ApiContext) {
    return apiRequest<{ users: unknown[] }>("/users/index.php", context);
  },

  orders(context: ApiContext) {
    return apiRequest<{ orders: unknown[] }>("/orders/index.php", context);
  },

  inventory(context: ApiContext) {
    return apiRequest<{ inventory: unknown[] }>("/inventory/index.php", context);
  },

  order(context: ApiContext, orderId: number) {
    return apiRequest<{ order: unknown }>(`/orders/show.php?order_id=${orderId}`, context);
  },

  createOrder(context: ApiContext, draft: OrderDraft & { serviceNumericId: number }) {
    return apiRequest<{ id: number; order_code: string }>("/orders/index.php", context, {
      method: "POST",
      body: {
        service_id: draft.serviceNumericId,
        options: draft.options,
        deadline: draft.deadline,
        rush_level: draft.rushLevel,
        payment_method: draft.paymentMethod,
        special_instructions: draft.specialInstructions
      }
    });
  },

  uploadFile(context: ApiContext, orderId: number, file: File) {
    const body = new FormData();
    body.append("order_id", String(orderId));
    body.append("file", file);

    return apiRequest<{ id: number; stored_name: string }>("/uploads/upload.php", context, {
      method: "POST",
      body
    });
  },

  updateStatus(context: ApiContext, orderId: number, status: OrderStatus, note: string) {
    return apiRequest<{ message: string }>("/orders/update-status.php", context, {
      method: "POST",
      body: { order_id: orderId, status, note }
    });
  },

  cancelOrder(context: ApiContext, orderId: number, reason: string) {
    return apiRequest<{ message: string }>("/orders/cancel.php", context, {
      method: "POST",
      body: { order_id: orderId, reason }
    });
  },

  sendQuotation(context: ApiContext, orderId: number, amount: number, notes: string) {
    return apiRequest<{ message: string }>("/quotations/create.php", context, {
      method: "POST",
      body: { order_id: orderId, amount, notes }
    });
  },

  approveQuotation(context: ApiContext, orderId: number) {
    return apiRequest<{ message: string }>("/quotations/approve.php", context, {
      method: "POST",
      body: { order_id: orderId }
    });
  },

  submitPaymentProof(
    context: ApiContext,
    orderId: number,
    method: string,
    referenceNumber: string
  ) {
    return apiRequest<{ message: string }>("/payments/submit-proof.php", context, {
      method: "POST",
      body: { order_id: orderId, method, reference_number: referenceNumber }
    });
  },

  verifyPayment(context: ApiContext, orderId: number, approved: boolean) {
    return apiRequest<{ message: string }>("/payments/verify.php", context, {
      method: "POST",
      body: { order_id: orderId, approved }
    });
  },

  sendMessage(context: ApiContext, orderId: number, body: string) {
    return apiRequest<{ id: number; message: string }>("/messages/create.php", context, {
      method: "POST",
      body: { order_id: orderId, body }
    });
  },

  sendCustomerAction(context: ApiContext, orderId: number, message: string) {
    return apiRequest<{ message: string }>("/orders/customer-action.php", context, {
      method: "POST",
      body: { order_id: orderId, message }
    });
  },

  releaseOrder(context: ApiContext, orderId: number) {
    return apiRequest<{ message: string }>("/orders/release.php", context, {
      method: "POST",
      body: { order_id: orderId }
    });
  },

  addInternalNote(context: ApiContext, orderId: number, note: string) {
    return apiRequest<{ id: number; message: string }>("/orders/internal-notes.php", context, {
      method: "POST",
      body: { order_id: orderId, note }
    });
  },

  sendFeedback(
    context: ApiContext,
    orderId: number,
    feedback: {
      rating: number;
      order_correct: boolean;
      ready_on_time: boolean;
      comment: string;
    }
  ) {
    return apiRequest<{ message: string }>("/feedback/create.php", context, {
      method: "POST",
      body: { order_id: orderId, ...feedback }
    });
  },

  reportSummary(context: ApiContext) {
    return apiRequest<{ summary: unknown }>("/reports/summary.php", context);
  }
};
