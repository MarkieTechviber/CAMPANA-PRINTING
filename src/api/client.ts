import { supabase, requireSupabaseConfig } from "../lib/supabaseClient";
import { sanitizeFilename, validateUploadFile } from "../lib/uploadRules";
import {
  Feedback,
  InventoryItem,
  Order,
  OrderStatus,
  PaymentStatus,
  Role,
  RushLevel,
  Service,
  ServiceField,
  UploadedFile,
  User
} from "../types";

export interface AuthResponse {
  user: User;
  token: string;
}

type AnyRow = Record<string, any>;

const legacyToDbOrderStatus: Record<OrderStatus, string> = {
  "Pending Review": "order_placed",
  "Needs Customer Action": "needs_clarification",
  "Waiting for Approval": "order_placed",
  "Waiting for Payment": "order_placed",
  "Payment Pending Verification": "order_placed",
  "In Production": "in_work",
  "Quality Check": "in_work",
  "Ready for Pickup": "ready_for_pickup",
  "Completed / Released": "completed",
  "Cancelled": "cancelled",
  "Needs Revision / Rework": "rework_needed"
};

const dbToLegacyOrderStatus: Record<string, OrderStatus> = {
  order_placed: "Pending Review",
  needs_clarification: "Needs Customer Action",
  in_work: "In Production",
  ready_for_pickup: "Ready for Pickup",
  completed: "Completed / Released",
  cancelled: "Cancelled",
  rework_needed: "Needs Revision / Rework"
};

const dbToLegacyPaymentStatus: Record<string, PaymentStatus> = {
  unpaid: "Unpaid",
  pay_in_store: "Pay In Store",
  pending_verification: "Pending Verification",
  paid: "Paid",
  rejected: "Rejected"
};

const legacyToDbPaymentStatus: Record<PaymentStatus, string> = {
  "Unpaid": "unpaid",
  "Pay In Store": "pay_in_store",
  "Pending Verification": "pending_verification",
  "Paid": "paid",
  "Rejected": "rejected"
};

function humanError(message: string, error?: { message?: string } | null) {
  if (!error) return new Error(message);
  return new Error(`${message}${error.message ? ` ${error.message}` : ""}`);
}

function requireSetup() {
  requireSupabaseConfig();
}

async function getCurrentProfile(): Promise<User> {
  requireSetup();
  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError || !authData.user) {
    throw humanError("You are not signed in.", authError);
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", authData.user.id)
    .maybeSingle();

  if (error) throw humanError("Could not load your profile.", error);

  if (!profile) {
    const fallback = {
      id: authData.user.id,
      full_name: authData.user.user_metadata?.full_name || authData.user.email || "Campanas User",
      email: authData.user.email || "",
      contact_number: authData.user.user_metadata?.contact_number || "",
      role: "client"
    };

    const { data: created, error: createError } = await supabase
      .from("profiles")
      .insert(fallback)
      .select("*")
      .single();

    if (createError) throw humanError("Your account exists, but the profile row could not be created.", createError);
    return mapUser(created);
  }

  return mapUser(profile);
}

async function getAuthToken() {
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}

export function getStoredToken() {
  return window.localStorage.getItem("sb-campanas-session-token");
}

export function storeToken(token: string) {
  window.localStorage.setItem("sb-campanas-session-token", token);
}

export function clearToken() {
  window.localStorage.removeItem("sb-campanas-session-token");
}

export const api = {
  async login(email: string, password: string): Promise<AuthResponse> {
    requireSetup();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw humanError("Login failed.", error);
    if (!data.user) throw new Error("Login failed. Supabase did not return a user.");

    const user = await getCurrentProfile();
    const token = data.session?.access_token ?? "supabase-session";
    storeToken(token);
    return { user, token };
  },

  async register(data: {
    fullName: string;
    email: string;
    password: string;
    contactNumber: string;
    role?: Role;
  }): Promise<AuthResponse> {
    requireSetup();
    const { data: result, error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          full_name: data.fullName,
          contact_number: data.contactNumber,
          role: "client"
        }
      }
    });

    if (error) throw humanError("Registration failed.", error);
    if (!result.user) throw new Error("Registration failed. Supabase did not return a user.");

    if (!result.session) {
      throw new Error("Account created. Please confirm your email first, then login.");
    }

    const { error: profileError } = await supabase.from("profiles").upsert({
      id: result.user.id,
      full_name: data.fullName,
      email: data.email,
      contact_number: data.contactNumber,
      role: "client"
    });

    if (profileError) throw humanError("Account created, but the profile could not be saved.", profileError);

    const user = await getCurrentProfile();
    const token = result.session.access_token ?? "supabase-session";
    storeToken(token);
    return { user, token };
  },

  async me() {
    return { user: await getCurrentProfile() };
  },

  async logout() {
    requireSetup();
    await supabase.auth.signOut();
    clearToken();
    return { message: "Logged out." };
  },

  async services(): Promise<Service[]> {
    requireSetup();
    const { data: services, error } = await supabase
      .from("services")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true })
      .order("name", { ascending: true });

    if (error) throw humanError("Could not load services.", error);
    const serviceIds = (services ?? []).map((service) => service.id);

    const { data: options, error: optionsError } = serviceIds.length
      ? await supabase
          .from("service_options")
          .select("*")
          .in("service_id", serviceIds)
          .order("display_order", { ascending: true })
      : { data: [], error: null };

    if (optionsError) throw humanError("Could not load service options.", optionsError);

    const optionsByService = new Map<string, AnyRow[]>();
    (options ?? []).forEach((option) => {
      const list = optionsByService.get(option.service_id) ?? [];
      list.push(option);
      optionsByService.set(option.service_id, list);
    });

    return (services ?? []).map((service) => mapService(service, optionsByService.get(service.id) ?? []));
  },

  async orders(): Promise<Order[]> {
    requireSetup();
    const profile = await getCurrentProfile();
    let query = supabase.from("orders").select("*").order("created_at", { ascending: false });
    if (profile.role !== "admin") query = query.eq("client_id", profile.id);

    const { data, error } = await query;
    if (error) throw humanError("Could not load orders.", error);

    return Promise.all((data ?? []).map((row) => hydrateOrder(row, profile.role)));
  },

  async order(id: string | number): Promise<Order> {
    requireSetup();
    const profile = await getCurrentProfile();
    const { data, error } = await supabase.from("orders").select("*").eq("id", String(id)).single();
    if (error) throw humanError("Could not load the order.", error);
    return hydrateOrder(data, profile.role);
  },

  async createOrder(data: {
    serviceId: string;
    options: Record<string, string | number | boolean>;
    deadline: string;
    rushLevel: RushLevel;
    paymentMethod: "Pay Online" | "Pay In Store";
    specialInstructions: string;
  }) {
    requireSetup();
    const profile = await getCurrentProfile();
    const { data: service, error: serviceError } = await supabase
      .from("services")
      .select("*")
      .eq("id", data.serviceId)
      .single();

    if (serviceError) throw humanError("Could not find the selected service.", serviceError);

    const paymentMethod = data.paymentMethod === "Pay In Store" ? "pay_in_store" : "pay_online";
    const paymentStatus = paymentMethod === "pay_in_store" ? "pay_in_store" : "unpaid";

    const { data: created, error } = await supabase
      .from("orders")
      .insert({
        client_id: profile.id,
        service_id: data.serviceId,
        service_name_snapshot: service.name,
        order_status: "order_placed",
        payment_method: paymentMethod,
        payment_status: paymentStatus,
        customer_notes: data.specialInstructions,
        pickup_target: data.deadline || null,
        is_rush: data.rushLevel !== "Normal",
        rush_level: data.rushLevel
      })
      .select("id, order_code")
      .single();

    if (error) throw humanError("Could not create order.", error);

    const { error: optionError } = await supabase.from("order_options").insert({
      order_id: created.id,
      options: data.options
    });

    if (optionError) throw humanError("Order was created, but options could not be saved.", optionError);

    await addStatusHistory(created.id, null, "Pending Review", "Order placed by client.");

    return { id: created.id as string, order_code: created.order_code as string };
  },

  async uploadFile(orderId: string | number, file: File) {
    requireSetup();
    validateUploadFile(file);
    const profile = await getCurrentProfile();
    const safeName = sanitizeFilename(file.name);
    const storagePath = `orders/${profile.id}/${String(orderId)}/${Date.now()}-${safeName}`;

    const { error: uploadError } = await supabase.storage.from("order-files").upload(storagePath, file, {
      cacheControl: "3600",
      upsert: false
    });

    if (uploadError) throw humanError("Could not upload file.", uploadError);

    const { data, error } = await supabase
      .from("order_files")
      .insert({
        order_id: String(orderId),
        uploaded_by: profile.id,
        bucket_name: "order-files",
        storage_path: storagePath,
        original_filename: file.name,
        file_type: file.type || safeName.split(".").pop() || "file",
        file_size: file.size
      })
      .select("id, storage_path")
      .single();

    if (error) throw humanError("File uploaded, but metadata could not be saved.", error);
    return { id: data.id as string, stored_name: data.storage_path as string };
  },

  async sendQuotation(orderId: string | number, amount: number, notes: string) {
    requireSetup();
    const profile = await getCurrentProfile();
    const { error } = await supabase.from("quotations").insert({
      order_id: String(orderId),
      amount,
      notes,
      sent_by: profile.id
    });
    if (error) throw humanError("Could not send quotation.", error);
    await supabase.from("orders").update({ total_amount: amount, admin_summary: notes }).eq("id", String(orderId));
    return { message: "Quotation saved." };
  },

  async approveQuotation(orderId: string | number) {
    requireSetup();
    const { error } = await supabase
      .from("quotations")
      .update({ approved_at: new Date().toISOString() })
      .eq("order_id", String(orderId))
      .is("approved_at", null);
    if (error) throw humanError("Could not approve quotation.", error);
    return { message: "Quotation approved." };
  },

  async cancelOrder(orderId: string | number, reason: string) {
    return api.updateStatus(orderId, "Cancelled", reason || "Order cancelled.");
  },

  async requestCorrection(orderId: string | number, message: string) {
    await api.updateStatus(orderId, "Needs Customer Action", message || "Staff requested clarification.");
    if (message) await api.sendMessage(orderId, message);
    return { message: "Clarification requested." };
  },

  async customerAction(orderId: string | number, message: string) {
    await api.sendMessage(orderId, message || "Client sent updated details.");
    await api.updateStatus(orderId, "Pending Review", "Client responded to clarification.");
    return { message: "Sent back to staff." };
  },

  async updateStatus(orderId: string | number, status: OrderStatus, note: string) {
    requireSetup();
    const { data: oldOrder } = await supabase.from("orders").select("order_status").eq("id", String(orderId)).maybeSingle();
    const { error } = await supabase
      .from("orders")
      .update({ order_status: legacyToDbOrderStatus[status] ?? "order_placed" })
      .eq("id", String(orderId));
    if (error) throw humanError("Could not update order status.", error);
    void oldOrder;
    void note;
    return { message: "Order status updated." };
  },

  async submitPaymentProof(orderId: string | number, method: string, referenceNumber: string, proofFile?: File) {
    requireSetup();
    const profile = await getCurrentProfile();
    let proofPath = "";

    if (proofFile) {
      validateUploadFile(proofFile);
      const safeName = sanitizeFilename(proofFile.name);
      proofPath = `payments/${profile.id}/${String(orderId)}/${Date.now()}-${safeName}`;
      const { error: uploadError } = await supabase.storage.from("payment-proofs").upload(proofPath, proofFile, {
        cacheControl: "3600",
        upsert: false
      });
      if (uploadError) throw humanError("Could not upload payment proof.", uploadError);
    }

    const { error } = await supabase.from("payments").insert({
      order_id: String(orderId),
      client_id: profile.id,
      payment_method: method,
      reference_number: referenceNumber,
      proof_path: proofPath || null,
      status: "pending_verification"
    });

    if (error) throw humanError("Could not submit payment proof.", error);

    const { error: orderError } = await supabase
      .from("orders")
      .update({ payment_status: "pending_verification" })
      .eq("id", String(orderId));

    if (orderError) throw humanError("Payment proof submitted, but order payment status could not update.", orderError);
    return { message: "Payment proof submitted for review." };
  },

  async verifyPayment(orderId: string | number, approved: boolean, note = "") {
    requireSetup();
    const profile = await getCurrentProfile();
    const paymentStatus = approved ? "paid" : "rejected";
    const { data: payment } = await supabase
      .from("payments")
      .select("id")
      .eq("order_id", String(orderId))
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (payment?.id) {
      const { error } = await supabase
        .from("payments")
        .update({ status: paymentStatus, admin_note: note, verified_by: profile.id, verified_at: new Date().toISOString() })
        .eq("id", payment.id);
      if (error) throw humanError("Could not update payment proof.", error);
    }

    const { error: orderError } = await supabase
      .from("orders")
      .update({ payment_status: paymentStatus })
      .eq("id", String(orderId));

    if (orderError) throw humanError("Could not update payment status.", orderError);
    return { message: approved ? "Payment approved." : "Payment rejected." };
  },

  async sendMessage(orderId: string | number, body: string) {
    requireSetup();
    const profile = await getCurrentProfile();
    const { data, error } = await supabase
      .from("order_messages")
      .insert({ order_id: String(orderId), sender_id: profile.id, sender_role: profile.role, message: body })
      .select("id")
      .single();
    if (error) throw humanError("Could not send message.", error);
    return { id: data.id as string, message: "Message sent." };
  },

  async releaseOrder(orderId: string | number) {
    const { data: order } = await supabase.from("orders").select("payment_method,payment_status").eq("id", String(orderId)).maybeSingle();
    if (order?.payment_method === "pay_in_store" && order?.payment_status !== "paid") {
      await supabase.from("orders").update({ payment_status: "paid" }).eq("id", String(orderId));
    }
    return api.updateStatus(orderId, "Completed / Released", "Order released to customer.");
  },

  async addInternalNote(orderId: string | number, note: string) {
    requireSetup();
    const profile = await getCurrentProfile();
    const { data, error } = await supabase
      .from("internal_notes")
      .insert({ order_id: String(orderId), admin_id: profile.id, note })
      .select("id")
      .single();
    if (error) throw humanError("Could not save internal note.", error);
    return { id: data.id as string, message: "Internal note saved." };
  },

  async sendFeedback(orderId: string | number, feedback: Feedback) {
    requireSetup();
    const profile = await getCurrentProfile();
    const { error } = await supabase.from("feedback").insert({
      order_id: String(orderId),
      client_id: profile.id,
      rating: feedback.rating,
      order_correct: feedback.orderCorrect,
      ready_on_time: feedback.readyOnTime,
      comment: feedback.comment
    });
    if (error) throw humanError("Could not send feedback.", error);
    return { message: "Feedback sent." };
  },

  async users(): Promise<User[]> {
    requireSetup();
    const { data, error } = await supabase.from("profiles").select("*").order("created_at", { ascending: true });
    if (error) throw humanError("Could not load users.", error);
    return (data ?? []).map(mapUser);
  },

  async inventory(): Promise<InventoryItem[]> {
    requireSetup();
    const { data, error } = await supabase.from("inventory_items").select("*").order("name", { ascending: true });
    if (error) throw humanError("Could not load inventory.", error);
    return (data ?? []).map(mapInventory);
  },

  async addInventoryItem(data: { name: string; unit: string; stock: number; lowStockAt: number }) {
    requireSetup();
    const { data: created, error } = await supabase
      .from("inventory_items")
      .insert({ name: data.name, unit: data.unit, stock: data.stock, low_stock_alert: data.lowStockAt })
      .select("id")
      .single();
    if (error) throw humanError("Could not add inventory item.", error);
    return { id: created.id as string, message: "Inventory item added." };
  },

  async reportSummary() {
    requireSetup();
    const orders = await api.orders();
    const inventory = await api.inventory().catch(() => [] as InventoryItem[]);
    const today = new Date().toDateString();
    const paidToday = orders
      .filter((order) => order.paymentStatus === "Paid" && new Date(order.updatedAt).toDateString() === today)
      .reduce((sum, order) => sum + Number(order.quotation?.amount ?? 0), 0);

    return {
      paid_sales_today: paidToday,
      daily_sales: paidToday,
      pending_orders: orders.filter((order) => !["Completed / Released", "Cancelled"].includes(order.status)).length,
      payment_proofs_waiting: orders.filter((order) => order.paymentStatus === "Pending Verification").length,
      payments_to_verify: orders.filter((order) => order.paymentStatus === "Pending Verification").length,
      ready_for_pickup: orders.filter((order) => order.status === "Ready for Pickup").length,
      rush_orders: orders.filter((order) => order.rushLevel !== "Normal").length,
      due_today: orders.filter((order) => order.deadline && new Date(order.deadline).toDateString() === today).length,
      completed_today: orders.filter((order) => order.status === "Completed / Released" && new Date(order.updatedAt).toDateString() === today).length,
      low_stock_items: inventory.filter((item) => item.stock <= item.lowStockAt).length
    };
  },

  async exportOrdersCsv() {
    const orders = await api.orders();
    const header = ["Order Code", "Customer", "Service", "Status", "Payment", "Pickup Target", "Updated"];
    const rows = orders.map((order) => [
      order.orderCode,
      order.clientName ?? "",
      order.serviceName,
      order.status,
      order.paymentStatus,
      order.deadline,
      order.updatedAt
    ]);
    const csv = [header, ...rows].map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `campanas-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  },

  async downloadFile(fileId: string | number, fallbackName = "campanas-file") {
    requireSetup();
    const { data: file, error } = await supabase.from("order_files").select("*").eq("id", String(fileId)).maybeSingle();
    if (error || !file) throw humanError("Could not find file metadata.", error);
    const { data, error: signError } = await supabase.storage.from(file.bucket_name || "order-files").createSignedUrl(file.storage_path, 60);
    if (signError) throw humanError("Could not create secure download link.", signError);
    const anchor = document.createElement("a");
    anchor.href = data.signedUrl;
    anchor.download = file.original_filename || fallbackName;
    anchor.target = "_blank";
    anchor.click();
  },

  async markPaymentPaid(orderId: string | number, note = "Payment marked as paid.") {
    await supabase.from("orders").update({ payment_status: "paid" }).eq("id", String(orderId));
    await api.verifyPayment(orderId, true, note).catch(() => undefined);
    return { message: "Payment marked as paid." };
  },

  async addStatusHistory(orderId: string, oldStatus: OrderStatus | null, newStatus: OrderStatus, note = "") {
    await addStatusHistory(orderId, oldStatus, newStatus, note);
  }
};

async function addStatusHistory(orderId: string, oldStatus: OrderStatus | null, newStatus: OrderStatus, note = "") {
  const profile = await getCurrentProfile().catch(() => null);
  await supabase.from("status_history").insert({
    order_id: orderId,
    changed_by: profile?.id ?? null,
    old_status: oldStatus ? legacyToDbOrderStatus[oldStatus] : null,
    new_status: legacyToDbOrderStatus[newStatus] ?? "order_placed",
    note
  });
}

async function hydrateOrder(row: AnyRow, viewerRole: Role): Promise<Order> {
  const orderId = String(row.id);
  const [client, optionRow, files, payments, messages, history, notes, quotation, feedback] = await Promise.all([
    fetchProfile(row.client_id),
    fetchOrderOptions(orderId),
    fetchOrderFiles(orderId),
    fetchPayments(orderId),
    fetchMessages(orderId),
    fetchHistory(orderId),
    viewerRole === "admin" ? fetchInternalNotes(orderId) : Promise.resolve([]),
    fetchQuotation(orderId),
    fetchFeedback(orderId)
  ]);

  const latestPayment = payments[0];

  return {
    id: orderId,
    orderCode: String(row.order_code || "CPS-PENDING"),
    clientId: String(row.client_id || ""),
    clientName: client?.fullName,
    clientEmail: client?.email,
    clientContact: client?.contactNumber,
    serviceId: String(row.service_id || ""),
    serviceName: String(row.service_name_snapshot || row.service_name || "Printing Service"),
    options: optionRow?.options ?? {},
    files,
    status: dbToLegacyOrderStatus[String(row.order_status)] ?? "Pending Review",
    paymentStatus: dbToLegacyPaymentStatus[String(row.payment_status)] ?? "Unpaid",
    paymentMethod: row.payment_method === "pay_in_store" ? "Pay In Store" : row.payment_method === "pay_online" ? "Pay Online" : "Undecided",
    deadline: row.pickup_target || row.deadline || row.created_at,
    rushLevel: row.rush_level || (row.is_rush ? "Urgent" : "Normal"),
    specialInstructions: row.customer_notes || "",
    quotation: quotation
      ? {
          amount: Number(quotation.amount || 0),
          notes: quotation.notes || "",
          sentAt: quotation.created_at || row.created_at,
          approvedAt: quotation.approved_at || undefined
        }
      : row.total_amount
        ? { amount: Number(row.total_amount), notes: row.admin_summary || "", sentAt: row.updated_at || row.created_at }
        : undefined,
    paymentProof: latestPayment
      ? {
          method: latestPayment.payment_method || "Online",
          referenceNumber: latestPayment.reference_number || "",
          fileName: latestPayment.proof_path ? latestPayment.proof_path.split("/").pop() : "Payment proof",
          uploadedAt: latestPayment.created_at,
          proofFileId: latestPayment.id,
          status: dbToLegacyPaymentStatus[latestPayment.status] ?? "Pending Verification"
        }
      : undefined,
    claimCode: row.claim_code || undefined,
    messages,
    statusHistory: history,
    internalNotes: notes,
    feedback: feedback
      ? {
          rating: Number(feedback.rating || 0),
          orderCorrect: Boolean(feedback.order_correct),
          readyOnTime: Boolean(feedback.ready_on_time),
          comment: feedback.comment || "",
          createdAt: feedback.created_at
        }
      : undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at || row.created_at
  };
}

async function fetchProfile(id: string): Promise<User | null> {
  if (!id) return null;
  const { data } = await supabase.from("profiles").select("*").eq("id", id).maybeSingle();
  return data ? mapUser(data) : null;
}

async function fetchOrderOptions(orderId: string): Promise<AnyRow | null> {
  const { data } = await supabase.from("order_options").select("*").eq("order_id", orderId).maybeSingle();
  return data ?? null;
}

async function fetchOrderFiles(orderId: string): Promise<UploadedFile[]> {
  const { data } = await supabase.from("order_files").select("*").eq("order_id", orderId).order("created_at", { ascending: true });
  return (data ?? []).map((file) => ({
    id: String(file.id),
    name: file.original_filename,
    type: file.file_type || file.original_filename?.split(".").pop() || "file",
    size: Number(file.file_size || 0),
    uploadedAt: file.created_at
  }));
}

async function fetchPayments(orderId: string): Promise<AnyRow[]> {
  const { data } = await supabase.from("payments").select("*").eq("order_id", orderId).order("created_at", { ascending: false });
  return data ?? [];
}

async function fetchMessages(orderId: string) {
  const { data } = await supabase.from("order_messages").select("*").eq("order_id", orderId).order("created_at", { ascending: true });
  return (data ?? []).map((message) => ({
    id: String(message.id),
    sender: (message.sender_role === "admin" ? "admin" : "client") as Role,
    body: message.message,
    createdAt: message.created_at
  }));
}

async function fetchHistory(orderId: string) {
  const { data } = await supabase.from("status_history").select("*").eq("order_id", orderId).order("created_at", { ascending: true });
  return (data ?? []).map((item) => ({
    id: String(item.id),
    status: dbToLegacyOrderStatus[String(item.new_status)] ?? "Pending Review",
    note: item.note || "",
    createdAt: item.created_at,
    actor: "admin" as Role
  }));
}

async function fetchInternalNotes(orderId: string): Promise<string[]> {
  const { data } = await supabase.from("internal_notes").select("note").eq("order_id", orderId).order("created_at", { ascending: true });
  return (data ?? []).map((note) => String(note.note));
}

async function fetchQuotation(orderId: string): Promise<AnyRow | null> {
  const { data } = await supabase.from("quotations").select("*").eq("order_id", orderId).order("created_at", { ascending: false }).limit(1).maybeSingle();
  return data ?? null;
}

async function fetchFeedback(orderId: string): Promise<AnyRow | null> {
  const { data } = await supabase.from("feedback").select("*").eq("order_id", orderId).order("created_at", { ascending: false }).limit(1).maybeSingle();
  return data ?? null;
}

function mapUser(row: AnyRow): User {
  return {
    id: String(row.id),
    fullName: String(row.full_name || row.fullName || "Campanas User"),
    email: String(row.email || ""),
    contactNumber: String(row.contact_number || row.contactNumber || ""),
    role: row.role === "admin" ? "admin" : "client"
  };
}

function mapService(row: AnyRow, options: AnyRow[]): Service {
  const name = String(row.name || "Printing Service");
  return {
    id: String(row.id),
    name,
    shortName: String(row.short_name || name.split(" ")[0] || name),
    description: String(row.description || ""),
    priceRange: String(row.price_label || row.price_range || "Staff review"),
    acceptedFiles: Array.isArray(row.accepted_file_types) ? row.accepted_file_types.map(String) : [],
    fields: options.map(mapServiceField)
  };
}

function mapServiceField(row: AnyRow): ServiceField {
  return {
    key: String(row.option_key || row.key || row.label || "option").replace(/\s+/g, "_").toLowerCase(),
    label: String(row.label || "Option"),
    type: normalizeFieldType(row.option_type || row.field_type),
    options: Array.isArray(row.choices) ? row.choices.map(String) : [],
    defaultValue: row.default_value ?? "",
    required: Boolean(row.is_required)
  };
}

function normalizeFieldType(value: unknown): ServiceField["type"] {
  const text = String(value || "text").toLowerCase();
  if (["select", "number", "textarea", "date", "checkbox"].includes(text)) return text as ServiceField["type"];
  return "text";
}

function mapInventory(row: AnyRow): InventoryItem {
  return {
    id: String(row.id),
    name: String(row.name || "Supply"),
    unit: String(row.unit || "pcs"),
    stock: Number(row.stock || 0),
    lowStockAt: Number(row.low_stock_alert ?? row.lowStockAt ?? 0)
  };
}
