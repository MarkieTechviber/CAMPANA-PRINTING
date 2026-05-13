import {
  ArrowLeft,
  BadgeCheck,
  Bell,
  CalendarClock,
  Check,
  ChevronRight,
  ClipboardCheck,
  CreditCard,
  FileArchive,
  FileText,
  History,
  Home,
  Inbox,
  LayoutDashboard,
  MessageCircle,
  PackageCheck,
  PackageOpen,
  PenLine,
  Plus,
  Printer,
  Receipt,
  RefreshCcw,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  Star,
  Upload,
  UserRound,
  WalletCards,
  X
} from "lucide-react";
import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import { apiClient } from "./apiClient";
import {
  apiModeEnabled,
  apiNumericId,
  getApiContext,
  loadBackendOrderDetail,
  loadBackendState
} from "./backendSync";
import {
  createClaimCode,
  createId,
  createOrderCode,
  formatCurrency,
  formatDateTime,
  formatFileSize,
  makeFile,
  makeStatusHistory,
  orderStatuses
} from "./data";
import { loadState, resetState, saveState } from "./store";
import {
  AppState,
  Feedback,
  Message,
  Order,
  OrderDraft,
  OrderStatus,
  PaymentProof,
  Role,
  RushLevel,
  Service,
  ServiceField,
  UploadedFile,
  User
} from "./types";

type ClientView = "services" | "builder" | "orders" | "details" | "profile";
type AdminView = "dashboard" | "queue" | "details" | "pickup" | "payments" | "reports";

const initialParams = new URLSearchParams(window.location.search);

function getInitialRole(): Role {
  return initialParams.get("role") === "admin" ? "admin" : "client";
}

function getInitialClientView(): ClientView {
  const view = initialParams.get("view");
  if (view === "builder" || view === "orders" || view === "details" || view === "profile") {
    return view;
  }
  return "services";
}

function getInitialAdminView(): AdminView {
  const view = initialParams.get("view");
  if (view === "queue" || view === "details" || view === "pickup" || view === "payments" || view === "reports") {
    return view;
  }
  return "dashboard";
}

const adminTabs = [
  "All",
  "New",
  "Waiting for Client",
  "Waiting for Payment",
  "Payment Verification",
  "In Production",
  "Quality Check",
  "Ready for Pickup",
  "Completed",
  "Cancelled"
] as const;

function toDateTimeInput(value: string) {
  const date = value ? new Date(value) : new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 16);
}

function tomorrowAt(hour: number) {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  date.setHours(hour, 0, 0, 0);
  return toDateTimeInput(date.toISOString());
}

function isToday(value: string) {
  if (!value) {
    return false;
  }

  const target = new Date(value);
  const today = new Date();
  return (
    target.getFullYear() === today.getFullYear() &&
    target.getMonth() === today.getMonth() &&
    target.getDate() === today.getDate()
  );
}

function isOverdue(value: string, status: OrderStatus) {
  if (!value || ["Completed / Released", "Cancelled"].includes(status)) {
    return false;
  }

  return new Date(value).getTime() < Date.now();
}

function getPriorityLabels(order: Order) {
  const labels: string[] = [];

  if (order.rushLevel !== "Normal") labels.push("Rush");
  if (isToday(order.deadline)) labels.push("Due Today");
  if (isOverdue(order.deadline, order.status)) labels.push("Overdue");
  if (order.status === "Needs Customer Action") labels.push("Waiting Client");
  if (order.status === "Payment Pending Verification") labels.push("Payment Needed");
  if (order.status === "Ready for Pickup") labels.push("Ready");

  return labels;
}

function sortByPriority(orders: Order[]) {
  return [...orders].sort((a, b) => {
    const aScore = getPriorityLabels(a).length + (a.status === "Pending Review" ? 3 : 0);
    const bScore = getPriorityLabels(b).length + (b.status === "Pending Review" ? 3 : 0);
    return bScore - aScore || new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
  });
}

function statusTone(status: OrderStatus) {
  if (status === "Cancelled") return "danger";
  if (status === "Completed / Released") return "success";
  if (status === "Ready for Pickup") return "ready";
  if (status === "Needs Customer Action" || status === "Payment Pending Verification") return "warning";
  if (status === "In Production" || status === "Quality Check") return "active";
  return "neutral";
}

function paymentTone(status: Order["paymentStatus"]) {
  if (status === "Paid") return "success";
  if (status === "Rejected") return "danger";
  if (status === "Pending Verification") return "warning";
  if (status === "Pay In Store") return "ready";
  return "neutral";
}

function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [apiStatus, setApiStatus] = useState(
    apiModeEnabled ? "Connecting to PHP API..." : "Demo mode uses browser local storage."
  );
  const [role, setRole] = useState<Role>(() => getInitialRole());
  const [activeClientId, setActiveClientId] = useState(initialParams.get("client") ?? "client-markie");
  const [clientView, setClientView] = useState<ClientView>(() => getInitialClientView());
  const [adminView, setAdminView] = useState<AdminView>(() => getInitialAdminView());
  const [selectedServiceId, setSelectedServiceId] = useState<string>(initialParams.get("service") ?? state.services[0]?.id ?? "");
  const [selectedOrderId, setSelectedOrderId] = useState<string>(initialParams.get("order") ?? state.orders[0]?.id ?? "");
  const [queueTab, setQueueTab] = useState<(typeof adminTabs)[number]>("All");

  useEffect(() => {
    if (!apiModeEnabled) {
      saveState(state);
    }
  }, [state]);

  const clients = state.users.filter((user) => user.role === "client");
  const activeClient = clients.find((user) => user.id === activeClientId) ?? clients[0];
  const adminUser = state.users.find((user) => user.role === "admin")!;
  const selectedService = state.services.find((service) => service.id === selectedServiceId);
  const selectedOrder = state.orders.find((order) => order.id === selectedOrderId);

  const clientOrders = useMemo(
    () => sortByPriority(state.orders.filter((order) => order.clientId === activeClient?.id)),
    [state.orders, activeClient?.id]
  );

  const apiContext = useMemo(
    () => getApiContext(role, activeClient?.id ?? activeClientId),
    [role, activeClient?.id, activeClientId]
  );

  const syncBackend = async () => {
    if (!apiModeEnabled) return;

    try {
      setApiStatus("Syncing with PHP API...");
      const backendState = await loadBackendState(apiContext, state);
      setState(backendState);
      setApiStatus("Connected to PHP API.");
    } catch (error) {
      setApiStatus(error instanceof Error ? error.message : "Could not sync with PHP API.");
    }
  };

  useEffect(() => {
    void syncBackend();
  }, [role, activeClientId]);

  useEffect(() => {
    if (!apiModeEnabled) return;

    const numericOrderId = apiNumericId(selectedOrderId);
    if (!numericOrderId) return;
    const orderId = numericOrderId;

    let cancelled = false;

    async function loadDetails() {
      try {
        const order = await loadBackendOrderDetail(apiContext, orderId);
        if (cancelled) return;

        setState((current) => ({
          ...current,
          orders: current.orders.map((item) => (item.id === order.id ? order : item))
        }));
      } catch (error) {
        if (!cancelled) {
          setApiStatus(error instanceof Error ? error.message : "Could not load order details.");
        }
      }
    }

    void loadDetails();

    return () => {
      cancelled = true;
    };
  }, [selectedOrderId, apiContext]);

  const runBackendAction = async (action: () => Promise<unknown>) => {
    if (!apiModeEnabled) return;

    try {
      setApiStatus("Saving to PHP API...");
      await action();
      await syncBackend();
    } catch (error) {
      setApiStatus(error instanceof Error ? error.message : "Could not save to PHP API.");
    }
  };

  const updateOrder = (orderId: string, updater: (order: Order) => Order) => {
    setState((current) => ({
      ...current,
      orders: current.orders.map((order) =>
        order.id === orderId ? { ...updater(order), updatedAt: new Date().toISOString() } : order
      )
    }));
  };

  const changeStatus = (orderId: string, status: OrderStatus, note: string, actor: Role) => {
    updateOrder(orderId, (order) => ({
      ...order,
      status,
      statusHistory: [...order.statusHistory, makeStatusHistory(status, note, actor)]
    }));

    const numericOrderId = apiNumericId(orderId);
    if (numericOrderId) {
      void runBackendAction(() =>
        status === "Cancelled"
          ? apiClient.cancelOrder(apiContext, numericOrderId, note)
          : apiClient.updateStatus(apiContext, numericOrderId, status, note)
      );
    }
  };

  const addMessage = (orderId: string, sender: Role, body: string) => {
    if (!body.trim()) return;

    const message: Message = {
      id: createId("message"),
      sender,
      body: body.trim(),
      createdAt: new Date().toISOString()
    };

    updateOrder(orderId, (order) => ({
      ...order,
      messages: [...order.messages, message]
    }));

    const numericOrderId = apiNumericId(orderId);
    if (numericOrderId) {
      void runBackendAction(() => apiClient.sendMessage(apiContext, numericOrderId, body.trim()));
    }
  };

  const createOrder = (draft: OrderDraft) => {
    const service = state.services.find((item) => item.id === draft.serviceId)!;
    const orderCode = createOrderCode(state.orders.length + 44);
    const order: Order = {
      id: createId("order"),
      orderCode,
      clientId: activeClient.id,
      serviceId: service.id,
      serviceName: service.name,
      options: draft.options,
      files: draft.files,
      status: "Pending Review",
      paymentStatus: draft.paymentMethod === "Pay In Store" ? "Pay In Store" : "Unpaid",
      paymentMethod: draft.paymentMethod,
      deadline: new Date(draft.deadline).toISOString(),
      rushLevel: draft.rushLevel,
      specialInstructions: draft.specialInstructions,
      messages: [],
      statusHistory: [makeStatusHistory("Pending Review", "Order submitted by client.", "client")],
      internalNotes: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setState((current) => ({ ...current, orders: [order, ...current.orders] }));
    setSelectedOrderId(order.id);
    setClientView("details");

    const serviceNumericId = apiNumericId(service.id);
    if (serviceNumericId) {
      void runBackendAction(() =>
        apiClient.createOrder(apiContext, {
          ...draft,
          serviceNumericId
        })
      );
    }
  };

  const persistQuotationApproval = (orderId: string) => {
    const numericOrderId = apiNumericId(orderId);
    if (numericOrderId) {
      void runBackendAction(() => apiClient.approveQuotation(apiContext, numericOrderId));
    }
  };

  const persistPaymentProof = (orderId: string, method: string, referenceNumber: string) => {
    const numericOrderId = apiNumericId(orderId);
    if (numericOrderId) {
      void runBackendAction(() =>
        apiClient.submitPaymentProof(apiContext, numericOrderId, method, referenceNumber)
      );
    }
  };

  const persistFeedback = (orderId: string, feedback: Feedback) => {
    const numericOrderId = apiNumericId(orderId);
    if (numericOrderId) {
      void runBackendAction(() =>
        apiClient.sendFeedback(apiContext, numericOrderId, {
          rating: feedback.rating,
          order_correct: feedback.orderCorrect,
          ready_on_time: feedback.readyOnTime,
          comment: feedback.comment
        })
      );
    }
  };

  const persistCustomerAction = (orderId: string, message: string) => {
    const numericOrderId = apiNumericId(orderId);
    if (numericOrderId) {
      void runBackendAction(() => apiClient.sendCustomerAction(apiContext, numericOrderId, message));
    }
  };

  const persistQuotation = (orderId: string, amount: number, notes: string) => {
    const numericOrderId = apiNumericId(orderId);
    if (numericOrderId) {
      void runBackendAction(() => apiClient.sendQuotation(apiContext, numericOrderId, amount, notes));
    }
  };

  const persistPaymentVerification = (orderId: string, approved: boolean) => {
    const numericOrderId = apiNumericId(orderId);
    if (numericOrderId) {
      void runBackendAction(() => apiClient.verifyPayment(apiContext, numericOrderId, approved));
    }
  };

  const persistRelease = (orderId: string) => {
    const numericOrderId = apiNumericId(orderId);
    if (numericOrderId) {
      void runBackendAction(() => apiClient.releaseOrder(apiContext, numericOrderId));
    }
  };

  const persistInternalNote = (orderId: string, note: string) => {
    const numericOrderId = apiNumericId(orderId);
    if (numericOrderId) {
      void runBackendAction(() => apiClient.addInternalNote(apiContext, numericOrderId, note));
    }
  };

  const resetDemo = () => {
    if (apiModeEnabled) {
      void syncBackend();
      return;
    }

    resetState();
    const fresh = loadState();
    setState(fresh);
    setSelectedOrderId(fresh.orders[0]?.id ?? "");
    setSelectedServiceId(fresh.services[0]?.id ?? "");
  };

  const navItems =
    role === "client"
      ? [
          { id: "services", label: "Services", icon: Home },
          { id: "orders", label: "My Orders", icon: History },
          { id: "profile", label: "Profile", icon: UserRound }
        ]
      : [
          { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
          { id: "queue", label: "Order Queue", icon: Inbox },
          { id: "pickup", label: "Ready Pickup", icon: PackageCheck },
          { id: "payments", label: "Payments", icon: WalletCards },
          { id: "reports", label: "Reports", icon: ClipboardCheck }
        ];

  const pageTitle =
    role === "client"
      ? clientView === "services"
        ? "Services"
        : clientView === "builder"
          ? "Customize Order"
          : clientView === "details"
            ? selectedOrder?.orderCode ?? "Order Details"
            : clientView === "profile"
              ? "Client Profile"
              : "My Orders"
      : adminView === "dashboard"
        ? "Admin Dashboard"
        : adminView === "queue"
          ? "Order Queue"
          : adminView === "details"
            ? selectedOrder?.orderCode ?? "Order Details"
            : adminView === "pickup"
              ? "Ready for Pickup"
              : adminView === "payments"
                ? "Payment Verification"
                : "Reports";

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-block">
          <div className="brand-mark">
            <Printer size={22} />
          </div>
          <div>
            <p className="eyebrow">Campanas</p>
            <h1>Printing Portal</h1>
          </div>
        </div>

        <div className="role-switch" aria-label="Role switch">
          <button className={role === "client" ? "active" : ""} onClick={() => setRole("client")}>
            Client
          </button>
          <button className={role === "admin" ? "active" : ""} onClick={() => setRole("admin")}>
            Admin
          </button>
        </div>

        {role === "client" ? (
          <label className="field compact">
            <span>Active client</span>
            <select value={activeClientId} onChange={(event) => setActiveClientId(event.target.value)}>
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.fullName}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <div className="staff-card">
            <ShieldCheck size={18} />
            <div>
              <strong>{adminUser.fullName}</strong>
              <span>Store staff mode</span>
            </div>
          </div>
        )}

        <nav className="side-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              role === "client" ? clientView === item.id : adminView === item.id;
            return (
              <button
                key={item.id}
                className={active ? "active" : ""}
                onClick={() => {
                  if (role === "client") setClientView(item.id as ClientView);
                  else setAdminView(item.id as AdminView);
                }}
              >
                <Icon size={18} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <button className="ghost-button full" onClick={resetDemo}>
          <RefreshCcw size={17} />
          {apiModeEnabled ? "Reload server data" : "Reset local data"}
        </button>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <p className="eyebrow">{role === "client" ? "Customer ordering portal" : "Shop management dashboard"}</p>
            <h2>{pageTitle}</h2>
          </div>
          <div className="topbar-actions">
            <MetricPill icon={<Bell size={16} />} label={`${state.orders.filter((order) => order.status === "Needs Customer Action").length} alerts`} />
            <MetricPill icon={<CalendarClock size={16} />} label={`${state.orders.filter((order) => isToday(order.deadline)).length} due today`} />
          </div>
        </header>

        <div className={`api-strip ${apiModeEnabled ? "server" : "demo"}`}>
          <ShieldCheck size={16} />
          <span>{apiStatus}</span>
        </div>

        {role === "client" ? (
          <ClientPortal
            user={activeClient}
            state={state}
            view={clientView}
            setView={setClientView}
            selectedService={selectedService}
            setSelectedServiceId={setSelectedServiceId}
            selectedOrder={selectedOrder}
            setSelectedOrderId={setSelectedOrderId}
            orders={clientOrders}
            createOrder={createOrder}
            updateOrder={updateOrder}
            changeStatus={changeStatus}
            addMessage={addMessage}
            persistQuotationApproval={persistQuotationApproval}
            persistPaymentProof={persistPaymentProof}
            persistFeedback={persistFeedback}
            persistCustomerAction={persistCustomerAction}
          />
        ) : (
          <AdminPortal
            state={state}
            view={adminView}
            setView={setAdminView}
            selectedOrder={selectedOrder}
            setSelectedOrderId={setSelectedOrderId}
            queueTab={queueTab}
            setQueueTab={setQueueTab}
            updateOrder={updateOrder}
            changeStatus={changeStatus}
            addMessage={addMessage}
            persistQuotation={persistQuotation}
            persistPaymentVerification={persistPaymentVerification}
            persistRelease={persistRelease}
            persistInternalNote={persistInternalNote}
          />
        )}
      </main>
    </div>
  );
}

interface ClientPortalProps {
  user: User;
  state: AppState;
  view: ClientView;
  setView: (view: ClientView) => void;
  selectedService?: Service;
  setSelectedServiceId: (id: string) => void;
  selectedOrder?: Order;
  setSelectedOrderId: (id: string) => void;
  orders: Order[];
  createOrder: (draft: OrderDraft) => void;
  updateOrder: (orderId: string, updater: (order: Order) => Order) => void;
  changeStatus: (orderId: string, status: OrderStatus, note: string, actor: Role) => void;
  addMessage: (orderId: string, sender: Role, body: string) => void;
  persistQuotationApproval: (orderId: string) => void;
  persistPaymentProof: (orderId: string, method: string, referenceNumber: string) => void;
  persistFeedback: (orderId: string, feedback: Feedback) => void;
  persistCustomerAction: (orderId: string, message: string) => void;
}

function ClientPortal(props: ClientPortalProps) {
  const {
    user,
    state,
    view,
    setView,
    selectedService,
    setSelectedServiceId,
    selectedOrder,
    setSelectedOrderId,
    orders,
    createOrder,
    updateOrder,
    changeStatus,
    addMessage,
    persistQuotationApproval,
    persistPaymentProof,
    persistFeedback,
    persistCustomerAction
  } = props;

  if (view === "builder" && selectedService) {
    return (
      <OrderBuilder
        service={selectedService}
        onSubmit={createOrder}
        onCancel={() => setView("services")}
      />
    );
  }

  if (view === "orders") {
    return (
      <section className="content-stack">
        <SectionIntro
          icon={<History size={20} />}
          title="Order history and tracking"
          text="Track quotations, payment, production, pickup, and completed orders in one place."
        />
        <OrderGrid
          orders={orders}
          users={state.users}
          onOpen={(orderId) => {
            setSelectedOrderId(orderId);
            setView("details");
          }}
        />
      </section>
    );
  }

  if (view === "details" && selectedOrder) {
    return (
      <ClientOrderDetails
        order={selectedOrder}
        service={state.services.find((service) => service.id === selectedOrder.serviceId)}
        onBack={() => setView("orders")}
        updateOrder={updateOrder}
        changeStatus={changeStatus}
        addMessage={addMessage}
        persistQuotationApproval={persistQuotationApproval}
        persistPaymentProof={persistPaymentProof}
        persistFeedback={persistFeedback}
        persistCustomerAction={persistCustomerAction}
      />
    );
  }

  if (view === "profile") {
    return <ClientProfile user={user} orders={orders} />;
  }

  return (
    <section className="content-stack">
      <div className="client-hero">
        <div>
          <p className="eyebrow">Welcome back, {user.fullName.split(" ")[0]}</p>
          <h2>Build a print order, approve the quote, and track pickup without losing the thread.</h2>
          <p>
            Choose one of the eight shop services, add the details, upload files when needed, and let the staff review the final price.
          </p>
        </div>
        <div className="hero-meter">
          <span>{orders.length}</span>
          <small>active and past orders</small>
        </div>
      </div>

      <div className="service-grid">
        {state.services.map((service, index) => (
          <article className="service-card" key={service.id} style={{ animationDelay: `${index * 70}ms` }}>
            <div className="service-icon">
              {service.id.includes("document") ? <FileText /> : service.id.includes("custom") ? <Sparkles /> : <Printer />}
            </div>
            <div>
              <p className="eyebrow">{service.priceRange}</p>
              <h3>{service.name}</h3>
              <p>{service.description}</p>
            </div>
            <div className="file-chips">
              {service.acceptedFiles.length ? (
                service.acceptedFiles.slice(0, 4).map((fileType) => <span key={fileType}>{fileType}</span>)
              ) : (
                <span>Bring document</span>
              )}
            </div>
            <button
              className="primary-button"
              onClick={() => {
                setSelectedServiceId(service.id);
                setView("builder");
              }}
            >
              <Plus size={17} />
              Start order
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}

function OrderBuilder({
  service,
  onSubmit,
  onCancel
}: {
  service: Service;
  onSubmit: (draft: OrderDraft) => void;
  onCancel: () => void;
}) {
  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState<OrderDraft>(() => ({
    serviceId: service.id,
    options: Object.fromEntries(service.fields.map((field) => [field.key, field.defaultValue ?? ""])),
    files: [],
    deadline: tomorrowAt(15),
    rushLevel: "Normal",
    paymentMethod: "Pay In Store",
    specialInstructions: ""
  }));

  useEffect(() => {
    setDraft({
      serviceId: service.id,
      options: Object.fromEntries(service.fields.map((field) => [field.key, field.defaultValue ?? ""])),
      files: [],
      deadline: tomorrowAt(15),
      rushLevel: "Normal",
      paymentMethod: "Pay In Store",
      specialInstructions: ""
    });
    setStep(1);
  }, [service]);

  const updateOption = (field: ServiceField, value: string | number | boolean) => {
    setDraft((current) => ({
      ...current,
      rushLevel: field.key === "rushLevel" ? (value as RushLevel) : current.rushLevel,
      options: { ...current.options, [field.key]: value }
    }));
  };

  const handleFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []).map(makeFile);
    setDraft((current) => ({ ...current, files: [...current.files, ...files] }));
  };

  return (
    <section className="content-stack">
      <button className="ghost-button fit" onClick={onCancel}>
        <ArrowLeft size={17} />
        Back to services
      </button>

      <div className="builder-shell">
        <div className="builder-rail">
          <p className="eyebrow">{service.shortName}</p>
          <h3>{service.name}</h3>
          <p>{service.description}</p>
          <Stepper current={step} items={["Customize", "Upload", "Summary"]} />
        </div>

        <div className="builder-panel">
          {step === 1 && (
            <div className="form-grid">
              {service.fields.map((field) => (
                <DynamicField
                  key={field.key}
                  field={field}
                  value={draft.options[field.key]}
                  onChange={(value) => updateOption(field, value)}
                />
              ))}

              <label className="field">
                <span>Preferred pickup date</span>
                <input
                  type="datetime-local"
                  value={draft.deadline}
                  onChange={(event) => setDraft((current) => ({ ...current, deadline: event.target.value }))}
                />
              </label>

              <label className="field">
                <span>Rush order option</span>
                <select
                  value={draft.rushLevel}
                  onChange={(event) => setDraft((current) => ({ ...current, rushLevel: event.target.value as RushLevel }))}
                >
                  <option>Normal</option>
                  <option>Urgent</option>
                  <option>Same Day</option>
                </select>
              </label>

              <label className="field wide">
                <span>Special instructions</span>
                <textarea
                  value={draft.specialInstructions}
                  onChange={(event) => setDraft((current) => ({ ...current, specialInstructions: event.target.value }))}
                  placeholder="Example: Please staple, keep original order, call before printing."
                />
              </label>
            </div>
          )}

          {step === 2 && (
            <div className="upload-zone">
              <Upload size={34} />
              <h3>Upload files or bring them to the store</h3>
              <p>
                Accepted files: {service.acceptedFiles.length ? service.acceptedFiles.join(", ") : "physical documents for store scanning"}.
              </p>
              <input type="file" multiple onChange={handleFiles} />
              <div className="reminder-list">
                <span>Make sure files are complete and readable.</span>
                <span>Use clear file names.</span>
                <span>Avoid blurry or missing pages.</span>
              </div>
              <FileList files={draft.files} />
            </div>
          )}

          {step === 3 && (
            <div className="summary-layout">
              <OrderSummary service={service} draft={draft} />
              <label className="field">
                <span>Payment option</span>
                <select
                  value={draft.paymentMethod}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      paymentMethod: event.target.value as OrderDraft["paymentMethod"]
                    }))
                  }
                >
                  <option>Pay In Store</option>
                  <option>Pay Online</option>
                </select>
              </label>
            </div>
          )}

          <div className="builder-actions">
            <button className="ghost-button" disabled={step === 1} onClick={() => setStep((current) => current - 1)}>
              <ArrowLeft size={17} />
              Previous
            </button>
            {step < 3 ? (
              <button className="primary-button" onClick={() => setStep((current) => current + 1)}>
                Continue
                <ChevronRight size={17} />
              </button>
            ) : (
              <button className="primary-button" onClick={() => onSubmit(draft)}>
                <Send size={17} />
                Submit request
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function ClientOrderDetails({
  order,
  service,
  onBack,
  updateOrder,
  changeStatus,
  addMessage,
  persistQuotationApproval,
  persistPaymentProof,
  persistFeedback,
  persistCustomerAction
}: {
  order: Order;
  service?: Service;
  onBack: () => void;
  updateOrder: (orderId: string, updater: (order: Order) => Order) => void;
  changeStatus: (orderId: string, status: OrderStatus, note: string, actor: Role) => void;
  addMessage: (orderId: string, sender: Role, body: string) => void;
  persistQuotationApproval: (orderId: string) => void;
  persistPaymentProof: (orderId: string, method: string, referenceNumber: string) => void;
  persistFeedback: (orderId: string, feedback: Feedback) => void;
  persistCustomerAction: (orderId: string, message: string) => void;
}) {
  const [paymentMethod, setPaymentMethod] = useState("GCash");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [proofFile, setProofFile] = useState("");
  const [feedback, setFeedback] = useState<Feedback>({
    rating: 5,
    orderCorrect: true,
    readyOnTime: true,
    comment: "",
    createdAt: new Date().toISOString()
  });

  const approveQuote = () => {
    updateOrder(order.id, (current) => ({
      ...current,
      status: "Waiting for Payment",
      quotation: current.quotation
        ? { ...current.quotation, approvedAt: new Date().toISOString() }
        : current.quotation,
      statusHistory: [
        ...current.statusHistory,
        makeStatusHistory("Waiting for Payment", "Quotation approved by client.", "client")
      ]
    }));
    persistQuotationApproval(order.id);
  };

  const submitProof = () => {
    if (!referenceNumber.trim()) return;

    const paymentProof: PaymentProof = {
      method: paymentMethod,
      referenceNumber: referenceNumber.trim(),
      fileName: proofFile || "proof-of-payment.jpg",
      uploadedAt: new Date().toISOString()
    };

    updateOrder(order.id, (current) => ({
      ...current,
      status: "Payment Pending Verification",
      paymentStatus: "Pending Verification",
      paymentProof,
      statusHistory: [
        ...current.statusHistory,
        makeStatusHistory("Payment Pending Verification", "Payment proof uploaded by client.", "client")
      ]
    }));
    persistPaymentProof(order.id, paymentMethod, referenceNumber.trim());
  };

  const sendCorrection = (files: UploadedFile[]) => {
    updateOrder(order.id, (current) => ({
      ...current,
      files: [...current.files, ...files],
      status: "Pending Review",
      statusHistory: [
        ...current.statusHistory,
        makeStatusHistory("Pending Review", "Client sent corrected files/details.", "client")
      ]
    }));
    persistCustomerAction(order.id, "Client sent corrected files or details.");
  };

  const submitFeedback = () => {
    const completedFeedback = { ...feedback, createdAt: new Date().toISOString() };
    updateOrder(order.id, (current) => ({
      ...current,
      feedback: completedFeedback
    }));
    persistFeedback(order.id, completedFeedback);
  };

  return (
    <section className="content-stack">
      <button className="ghost-button fit" onClick={onBack}>
        <ArrowLeft size={17} />
        Back to orders
      </button>

      <div className="detail-grid">
        <div className="detail-main">
          <OrderHeader order={order} />
          <Timeline order={order} />
          <InfoPanel title="Order details" icon={<FileArchive size={19} />}>
            <KeyValueGrid
              items={[
                ["Service", order.serviceName],
                ["Deadline", formatDateTime(order.deadline)],
                ["Rush level", order.rushLevel],
                ["Payment method", order.paymentMethod],
                ["Special instructions", order.specialInstructions || "None"]
              ]}
            />
            <div className="option-list">
              {Object.entries(order.options).map(([key, value]) => (
                <span key={key}>
                  <strong>{humanize(key)}</strong>
                  {String(value)}
                </span>
              ))}
            </div>
            <FileList files={order.files} />
          </InfoPanel>

          <MessageThread order={order} sender="client" onSend={addMessage} />
        </div>

        <aside className="detail-side">
          <QuoteCard order={order} />

          {order.status === "Waiting for Approval" && order.quotation && (
            <InfoPanel title="Your approval" icon={<BadgeCheck size={19} />}>
              <p className="muted">Review the staff quotation before production begins.</p>
              <button className="primary-button full" onClick={approveQuote}>
                <Check size={17} />
                Approve quotation
              </button>
              <button
                className="danger-button full"
                onClick={() => changeStatus(order.id, "Cancelled", "Order cancelled by client.", "client")}
              >
                <X size={17} />
                Cancel order
              </button>
            </InfoPanel>
          )}

          {order.status === "Waiting for Payment" && (
            <InfoPanel title="Payment" icon={<CreditCard size={19} />}>
              <p className="muted">
                Choose online payment or keep pay-in-store based on your selected option.
              </p>
              {order.paymentMethod === "Pay In Store" ? (
                <div className="soft-callout">
                  Present payment at the counter during pickup. Staff can continue based on shop policy.
                </div>
              ) : (
                <>
                  <label className="field">
                    <span>Payment method</span>
                    <select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)}>
                      <option>GCash</option>
                      <option>Bank transfer</option>
                      <option>E-wallet</option>
                    </select>
                  </label>
                  <label className="field">
                    <span>Reference number</span>
                    <input value={referenceNumber} onChange={(event) => setReferenceNumber(event.target.value)} />
                  </label>
                  <label className="field">
                    <span>Proof file name</span>
                    <input value={proofFile} onChange={(event) => setProofFile(event.target.value)} placeholder="receipt.jpg" />
                  </label>
                  <button className="primary-button full" onClick={submitProof}>
                    <Upload size={17} />
                    Upload proof
                  </button>
                </>
              )}
            </InfoPanel>
          )}

          {order.status === "Needs Customer Action" && (
            <CorrectionPanel service={service} onSubmit={sendCorrection} />
          )}

          {order.status === "Ready for Pickup" && (
            <InfoPanel title="Claim code" icon={<PackageCheck size={19} />}>
              <div className="claim-code">{order.claimCode}</div>
              <p className="muted">Please present this code at the counter.</p>
            </InfoPanel>
          )}

          {order.status === "Completed / Released" && (
            <InfoPanel title="Feedback" icon={<Star size={19} />}>
              {order.feedback ? (
                <div className="soft-callout">Thank you. Your feedback was submitted.</div>
              ) : (
                <>
                  <label className="field">
                    <span>Rating</span>
                    <select
                      value={feedback.rating}
                      onChange={(event) => setFeedback((current) => ({ ...current, rating: Number(event.target.value) }))}
                    >
                      {[5, 4, 3, 2, 1].map((rating) => (
                        <option key={rating} value={rating}>
                          {rating} stars
                        </option>
                      ))}
                    </select>
                  </label>
                  <ToggleLine
                    label="Was the order correct?"
                    checked={feedback.orderCorrect}
                    onChange={(checked) => setFeedback((current) => ({ ...current, orderCorrect: checked }))}
                  />
                  <ToggleLine
                    label="Was it ready on time?"
                    checked={feedback.readyOnTime}
                    onChange={(checked) => setFeedback((current) => ({ ...current, readyOnTime: checked }))}
                  />
                  <label className="field">
                    <span>Comment</span>
                    <textarea value={feedback.comment} onChange={(event) => setFeedback((current) => ({ ...current, comment: event.target.value }))} />
                  </label>
                  <button className="primary-button full" onClick={submitFeedback}>
                    <Send size={17} />
                    Send feedback
                  </button>
                </>
              )}
            </InfoPanel>
          )}
        </aside>
      </div>
    </section>
  );
}

interface AdminPortalProps {
  state: AppState;
  view: AdminView;
  setView: (view: AdminView) => void;
  selectedOrder?: Order;
  setSelectedOrderId: (id: string) => void;
  queueTab: (typeof adminTabs)[number];
  setQueueTab: (tab: (typeof adminTabs)[number]) => void;
  updateOrder: (orderId: string, updater: (order: Order) => Order) => void;
  changeStatus: (orderId: string, status: OrderStatus, note: string, actor: Role) => void;
  addMessage: (orderId: string, sender: Role, body: string) => void;
  persistQuotation: (orderId: string, amount: number, notes: string) => void;
  persistPaymentVerification: (orderId: string, approved: boolean) => void;
  persistRelease: (orderId: string) => void;
  persistInternalNote: (orderId: string, note: string) => void;
}

function AdminPortal(props: AdminPortalProps) {
  const {
    state,
    view,
    setView,
    selectedOrder,
    setSelectedOrderId,
    queueTab,
    setQueueTab,
    updateOrder,
    changeStatus,
    addMessage,
    persistQuotation,
    persistPaymentVerification,
    persistRelease,
    persistInternalNote
  } = props;

  const filteredOrders = useMemo(() => {
    const byTab = state.orders.filter((order) => {
      if (queueTab === "All") return true;
      if (queueTab === "New") return order.status === "Pending Review";
      if (queueTab === "Waiting for Client") return order.status === "Needs Customer Action" || order.status === "Waiting for Approval";
      if (queueTab === "Waiting for Payment") return order.status === "Waiting for Payment";
      if (queueTab === "Payment Verification") return order.status === "Payment Pending Verification";
      if (queueTab === "In Production") return order.status === "In Production";
      if (queueTab === "Quality Check") return order.status === "Quality Check";
      if (queueTab === "Ready for Pickup") return order.status === "Ready for Pickup";
      if (queueTab === "Completed") return order.status === "Completed / Released";
      if (queueTab === "Cancelled") return order.status === "Cancelled";
      return true;
    });

    return sortByPriority(byTab);
  }, [queueTab, state.orders]);

  const openOrder = (orderId: string) => {
    setSelectedOrderId(orderId);
    setView("details");
  };

  if (view === "details" && selectedOrder) {
    return (
      <AdminOrderDetails
        order={selectedOrder}
        client={state.users.find((user) => user.id === selectedOrder.clientId)}
        onBack={() => setView("queue")}
        updateOrder={updateOrder}
        changeStatus={changeStatus}
        addMessage={addMessage}
        persistQuotation={persistQuotation}
        persistPaymentVerification={persistPaymentVerification}
        persistRelease={persistRelease}
        persistInternalNote={persistInternalNote}
      />
    );
  }

  if (view === "pickup") {
    const readyOrders = sortByPriority(state.orders.filter((order) => order.status === "Ready for Pickup"));
    return (
      <section className="content-stack">
        <SectionIntro
          icon={<PackageCheck size={20} />}
          title="Counter release mode"
          text="Only orders that are ready to claim appear here, with claim code and release action."
        />
        <div className="queue-list">
          {readyOrders.map((order) => (
            <PickupRow key={order.id} order={order} client={state.users.find((user) => user.id === order.clientId)} onOpen={openOrder} />
          ))}
          {!readyOrders.length && <EmptyState title="No orders ready for pickup" text="Finished jobs will appear here once quality check is cleared." />}
        </div>
      </section>
    );
  }

  if (view === "payments") {
    const payments = state.orders.filter((order) => order.paymentProof || order.status === "Payment Pending Verification");
    return (
      <section className="content-stack">
        <SectionIntro
          icon={<WalletCards size={20} />}
          title="Payment verification"
          text="Check reference numbers, proof uploads, and payment status before production."
        />
        <OrderGrid orders={payments} users={state.users} onOpen={openOrder} />
      </section>
    );
  }

  if (view === "reports") {
    return <Reports state={state} />;
  }

  if (view === "queue") {
    return (
      <section className="content-stack">
        <div className="tabs">
          {adminTabs.map((tab) => (
            <button key={tab} className={queueTab === tab ? "active" : ""} onClick={() => setQueueTab(tab)}>
              {tab}
            </button>
          ))}
        </div>
        <OrderGrid orders={filteredOrders} users={state.users} onOpen={openOrder} />
      </section>
    );
  }

  return (
    <section className="content-stack">
      <AdminDashboard state={state} openOrder={openOrder} setView={setView} />
    </section>
  );
}

function AdminDashboard({
  state,
  openOrder,
  setView
}: {
  state: AppState;
  openOrder: (orderId: string) => void;
  setView: (view: AdminView) => void;
}) {
  const cards = [
    { label: "New Orders", value: state.orders.filter((order) => order.status === "Pending Review").length, icon: Inbox },
    { label: "Waiting Client", value: state.orders.filter((order) => ["Needs Customer Action", "Waiting for Approval"].includes(order.status)).length, icon: MessageCircle },
    { label: "Payments", value: state.orders.filter((order) => order.status === "Payment Pending Verification").length, icon: CreditCard },
    { label: "In Production", value: state.orders.filter((order) => order.status === "In Production").length, icon: Printer },
    { label: "Ready Pickup", value: state.orders.filter((order) => order.status === "Ready for Pickup").length, icon: PackageCheck },
    { label: "Due Today", value: state.orders.filter((order) => isToday(order.deadline)).length, icon: CalendarClock }
  ];

  const tasks = [
    `${state.orders.filter((order) => order.status === "Pending Review").length} new orders to review`,
    `${state.orders.filter((order) => order.status === "Payment Pending Verification").length} payments need verification`,
    `${state.orders.filter((order) => isToday(order.deadline)).length} orders due today`,
    `${state.orders.filter((order) => order.status === "Ready for Pickup").length} orders ready for pickup`,
    `${state.orders.filter((order) => order.status === "Needs Customer Action").length} orders waiting on customer reply`
  ];

  const priorityOrders = sortByPriority(state.orders).slice(0, 5);

  return (
    <>
      <div className="dashboard-grid">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button className="metric-card" key={card.label} onClick={() => setView("queue")}>
              <Icon size={20} />
              <span>{card.value}</span>
              <small>{card.label}</small>
            </button>
          );
        })}
      </div>

      <div className="two-column">
        <InfoPanel title="Today’s tasks" icon={<ClipboardCheck size={19} />}>
          <div className="task-list">
            {tasks.map((task) => (
              <span key={task}>{task}</span>
            ))}
          </div>
        </InfoPanel>
        <InfoPanel title="Priority queue" icon={<Bell size={19} />}>
          <div className="mini-list">
            {priorityOrders.map((order) => (
              <button key={order.id} onClick={() => openOrder(order.id)}>
                <span>
                  <strong>{order.orderCode}</strong>
                  {order.serviceName}
                </span>
                <ChevronRight size={17} />
              </button>
            ))}
          </div>
        </InfoPanel>
      </div>
    </>
  );
}

function AdminOrderDetails({
  order,
  client,
  onBack,
  updateOrder,
  changeStatus,
  addMessage,
  persistQuotation,
  persistPaymentVerification,
  persistRelease,
  persistInternalNote
}: {
  order: Order;
  client?: User;
  onBack: () => void;
  updateOrder: (orderId: string, updater: (order: Order) => Order) => void;
  changeStatus: (orderId: string, status: OrderStatus, note: string, actor: Role) => void;
  addMessage: (orderId: string, sender: Role, body: string) => void;
  persistQuotation: (orderId: string, amount: number, notes: string) => void;
  persistPaymentVerification: (orderId: string, approved: boolean) => void;
  persistRelease: (orderId: string) => void;
  persistInternalNote: (orderId: string, note: string) => void;
}) {
  const [quoteAmount, setQuoteAmount] = useState(order.quotation?.amount?.toString() ?? "");
  const [quoteNotes, setQuoteNotes] = useState(order.quotation?.notes ?? "");
  const [correctionNote, setCorrectionNote] = useState("");
  const [internalNote, setInternalNote] = useState("");

  const sendQuotation = () => {
    const amount = Number(quoteAmount);
    if (!amount) return;

    updateOrder(order.id, (current) => ({
      ...current,
      status: "Waiting for Approval",
      quotation: {
        amount,
        notes: quoteNotes || "Final quotation after staff review.",
        sentAt: new Date().toISOString()
      },
      statusHistory: [
        ...current.statusHistory,
        makeStatusHistory("Waiting for Approval", "Quotation sent by staff.", "admin")
      ],
      messages: [
        ...current.messages,
        {
          id: createId("message"),
          sender: "admin",
          body: `Quotation sent: ${formatCurrency(amount)}. ${quoteNotes}`.trim(),
          createdAt: new Date().toISOString()
        }
      ]
    }));
    persistQuotation(order.id, amount, quoteNotes || "Final quotation after staff review.");
  };

  const requestCorrection = () => {
    const note = correctionNote || "Please upload a clearer or corrected file.";
    updateOrder(order.id, (current) => ({
      ...current,
      status: "Needs Customer Action",
      statusHistory: [
        ...current.statusHistory,
        makeStatusHistory("Needs Customer Action", note, "admin")
      ],
      messages: [
        ...current.messages,
        {
          id: createId("message"),
          sender: "admin",
          body: note,
          createdAt: new Date().toISOString()
        }
      ]
    }));
    setCorrectionNote("");
  };

  const verifyPayment = () => {
    updateOrder(order.id, (current) => ({
      ...current,
      status: "In Production",
      paymentStatus: "Paid",
      statusHistory: [
        ...current.statusHistory,
        makeStatusHistory("In Production", "Payment verified. Production started.", "admin")
      ]
    }));
    persistPaymentVerification(order.id, true);
  };

  const rejectPayment = () => {
    updateOrder(order.id, (current) => ({
      ...current,
      status: "Needs Customer Action",
      paymentStatus: "Rejected",
      statusHistory: [
        ...current.statusHistory,
        makeStatusHistory("Needs Customer Action", "Payment proof rejected. Client must upload correct proof.", "admin")
      ],
      messages: [
        ...current.messages,
        {
          id: createId("message"),
          sender: "admin",
          body: "Payment proof could not be verified. Please upload the correct receipt or reference number.",
          createdAt: new Date().toISOString()
        }
      ]
    }));
    persistPaymentVerification(order.id, false);
  };

  const markReady = () => {
    updateOrder(order.id, (current) => ({
      ...current,
      status: "Ready for Pickup",
      claimCode: current.claimCode ?? createClaimCode(current.orderCode),
      statusHistory: [
        ...current.statusHistory,
        makeStatusHistory("Ready for Pickup", "Order passed quality check and is ready for pickup.", "admin")
      ]
    }));
  };

  const releaseOrder = () => {
    updateOrder(order.id, (current) => ({
      ...current,
      status: "Completed / Released",
      paymentStatus: "Paid",
      statusHistory: [
        ...current.statusHistory,
        makeStatusHistory("Completed / Released", "Order released to client.", "admin")
      ]
    }));
    persistRelease(order.id);
  };

  const addInternalNote = () => {
    if (!internalNote.trim()) return;
    updateOrder(order.id, (current) => ({
      ...current,
      internalNotes: [...current.internalNotes, internalNote.trim()]
    }));
    persistInternalNote(order.id, internalNote.trim());
    setInternalNote("");
  };

  return (
    <section className="content-stack">
      <button className="ghost-button fit" onClick={onBack}>
        <ArrowLeft size={17} />
        Back to queue
      </button>

      <div className="detail-grid">
        <div className="detail-main">
          <OrderHeader order={order} />
          <Timeline order={order} />
          <InfoPanel title="Client and service" icon={<UserRound size={19} />}>
            <KeyValueGrid
              items={[
                ["Client", client?.fullName ?? "Unknown"],
                ["Contact", client?.contactNumber ?? "Not set"],
                ["Email", client?.email ?? "Not set"],
                ["Service", order.serviceName],
                ["Deadline", formatDateTime(order.deadline)],
                ["Rush level", order.rushLevel]
              ]}
            />
            <div className="option-list">
              {Object.entries(order.options).map(([key, value]) => (
                <span key={key}>
                  <strong>{humanize(key)}</strong>
                  {String(value)}
                </span>
              ))}
            </div>
          </InfoPanel>

          <InfoPanel title="Uploaded files" icon={<FileArchive size={19} />}>
            <FileList files={order.files} />
            <label className="field">
              <span>Correction request</span>
              <textarea value={correctionNote} onChange={(event) => setCorrectionNote(event.target.value)} placeholder="Example: Please reupload page 3 clearly." />
            </label>
            <button className="secondary-button" onClick={requestCorrection}>
              <MessageCircle size={17} />
              Request correction
            </button>
          </InfoPanel>

          <MessageThread order={order} sender="admin" onSend={addMessage} />
        </div>

        <aside className="detail-side">
          <InfoPanel title="Status actions" icon={<Settings size={19} />}>
            <AdminActionButtons
              order={order}
              onStart={() => changeStatus(order.id, "In Production", "Production started by staff.", "admin")}
              onQuality={() => changeStatus(order.id, "Quality Check", "Order moved to quality check.", "admin")}
              onReady={markReady}
              onRelease={releaseOrder}
              onCancel={() => changeStatus(order.id, "Cancelled", "Order cancelled by staff.", "admin")}
            />
          </InfoPanel>

          <InfoPanel title="Quotation" icon={<Receipt size={19} />}>
            <label className="field">
              <span>Final price</span>
              <input value={quoteAmount} onChange={(event) => setQuoteAmount(event.target.value)} placeholder="85" inputMode="numeric" />
            </label>
            <label className="field">
              <span>Quote notes</span>
              <textarea value={quoteNotes} onChange={(event) => setQuoteNotes(event.target.value)} placeholder="Breakdown, rush fee, materials, or reminders." />
            </label>
            <div className="quote-template-list">
              {["B&W PHP 2/page", "Colored PHP 5/page", "ID lamination PHP 20", "Spiral PHP 50", "Rush +PHP 30"].map((template) => (
                <button key={template} onClick={() => setQuoteNotes((current) => `${current}${current ? " " : ""}${template}.`)}>
                  {template}
                </button>
              ))}
            </div>
            <button className="primary-button full" onClick={sendQuotation}>
              <Send size={17} />
              Send quotation
            </button>
          </InfoPanel>

          {order.status === "Payment Pending Verification" && (
            <InfoPanel title="Verify payment" icon={<CreditCard size={19} />}>
              <KeyValueGrid
                items={[
                  ["Method", order.paymentProof?.method ?? "Missing"],
                  ["Reference", order.paymentProof?.referenceNumber ?? "Missing"],
                  ["Proof", order.paymentProof?.fileName ?? "Missing"]
                ]}
              />
              <button className="primary-button full" onClick={verifyPayment}>
                <Check size={17} />
                Approve payment
              </button>
              <button className="danger-button full" onClick={rejectPayment}>
                <X size={17} />
                Reject proof
              </button>
            </InfoPanel>
          )}

          <InfoPanel title="Internal notes" icon={<PenLine size={19} />}>
            <div className="note-list">
              {order.internalNotes.map((note, index) => (
                <span key={`${note}-${index}`}>{note}</span>
              ))}
              {!order.internalNotes.length && <p className="muted">No private staff notes yet.</p>}
            </div>
            <label className="field">
              <span>Add note</span>
              <textarea value={internalNote} onChange={(event) => setInternalNote(event.target.value)} />
            </label>
            <button className="secondary-button full" onClick={addInternalNote}>
              <Plus size={17} />
              Add internal note
            </button>
          </InfoPanel>
        </aside>
      </div>
    </section>
  );
}

function AdminActionButtons({
  order,
  onStart,
  onQuality,
  onReady,
  onRelease,
  onCancel
}: {
  order: Order;
  onStart: () => void;
  onQuality: () => void;
  onReady: () => void;
  onRelease: () => void;
  onCancel: () => void;
}) {
  const actions: { label: string; icon: JSX.Element; onClick: () => void; disabled?: boolean }[] = [
    {
      label: "Start production",
      icon: <Printer size={17} />,
      onClick: onStart,
      disabled: !["Waiting for Payment", "Pending Review"].includes(order.status) && !(order.status === "Waiting for Payment" && order.paymentMethod === "Pay In Store")
    },
    {
      label: "Move to quality check",
      icon: <ClipboardCheck size={17} />,
      onClick: onQuality,
      disabled: order.status !== "In Production" && order.status !== "Needs Revision / Rework"
    },
    {
      label: "Mark ready",
      icon: <PackageCheck size={17} />,
      onClick: onReady,
      disabled: order.status !== "Quality Check"
    },
    {
      label: "Release order",
      icon: <PackageOpen size={17} />,
      onClick: onRelease,
      disabled: order.status !== "Ready for Pickup"
    }
  ];

  return (
    <div className="action-stack">
      {actions.map((action) => (
        <button key={action.label} className="secondary-button full" onClick={action.onClick} disabled={action.disabled}>
          {action.icon}
          {action.label}
        </button>
      ))}
      <button className="danger-button full" onClick={onCancel} disabled={["Cancelled", "Completed / Released"].includes(order.status)}>
        <X size={17} />
        Cancel order
      </button>
    </div>
  );
}

function Reports({ state }: { state: AppState }) {
  const completed = state.orders.filter((order) => order.status === "Completed / Released");
  const paidOrders = state.orders.filter((order) => order.paymentStatus === "Paid");
  const revenue = paidOrders.reduce((sum, order) => sum + (order.quotation?.amount ?? 0), 0);
  const lowStock = state.inventory.filter((item) => item.stock <= item.lowStockAt);
  const popularServices = state.services.map((service) => ({
    name: service.name,
    count: state.orders.filter((order) => order.serviceId === service.id).length
  }));

  return (
    <section className="content-stack">
      <div className="dashboard-grid">
        <MetricCard icon={<Receipt />} label="Paid Revenue" value={formatCurrency(revenue)} />
        <MetricCard icon={<ClipboardCheck />} label="Completed Orders" value={String(completed.length)} />
        <MetricCard icon={<Inbox />} label="Pending Orders" value={String(state.orders.filter((order) => !["Completed / Released", "Cancelled"].includes(order.status)).length)} />
        <MetricCard icon={<Bell />} label="Low Stock Items" value={String(lowStock.length)} />
      </div>

      <div className="two-column">
        <InfoPanel title="Popular services" icon={<Printer size={19} />}>
          <div className="report-bars">
            {popularServices.map((service) => (
              <div key={service.name}>
                <span>{service.name}</span>
                <div>
                  <i style={{ width: `${Math.max(8, service.count * 22)}%` }} />
                </div>
                <strong>{service.count}</strong>
              </div>
            ))}
          </div>
        </InfoPanel>
        <InfoPanel title="Inventory" icon={<PackageOpen size={19} />}>
          <div className="inventory-list">
            {state.inventory.map((item) => (
              <span key={item.id} className={item.stock <= item.lowStockAt ? "low" : ""}>
                <strong>{item.name}</strong>
                {item.stock} {item.unit}
              </span>
            ))}
          </div>
        </InfoPanel>
      </div>
    </section>
  );
}

function OrderGrid({
  orders,
  users,
  onOpen
}: {
  orders: Order[];
  users: User[];
  onOpen: (orderId: string) => void;
}) {
  if (!orders.length) {
    return <EmptyState title="No orders found" text="Orders matching this view will appear here." />;
  }

  return (
    <div className="order-grid">
      {orders.map((order) => {
        const client = users.find((user) => user.id === order.clientId);
        return (
          <article className="order-card" key={order.id}>
            <div className="order-card-head">
              <div>
                <p className="eyebrow">{client?.fullName ?? "Unknown client"}</p>
                <h3>{order.orderCode}</h3>
              </div>
              <StatusBadge status={order.status} />
            </div>
            <KeyValueGrid
              items={[
                ["Service", order.serviceName],
                ["Deadline", formatDateTime(order.deadline)],
                ["Payment", order.paymentStatus],
                ["Quote", formatCurrency(order.quotation?.amount)]
              ]}
            />
            <PriorityLabels order={order} />
            <button className="secondary-button full" onClick={() => onOpen(order.id)}>
              Review order
              <ChevronRight size={17} />
            </button>
          </article>
        );
      })}
    </div>
  );
}

function PickupRow({
  order,
  client,
  onOpen
}: {
  order: Order;
  client?: User;
  onOpen: (id: string) => void;
}) {
  return (
    <article className="pickup-row">
      <div>
        <strong>{order.orderCode}</strong>
        <span>{client?.fullName ?? "Unknown"} · {order.serviceName}</span>
      </div>
      <div className="claim-code compact-code">{order.claimCode}</div>
      <button className="primary-button" onClick={() => onOpen(order.id)}>
        Release
        <ChevronRight size={17} />
      </button>
    </article>
  );
}

function ClientProfile({ user, orders }: { user: User; orders: Order[] }) {
  return (
    <section className="content-stack">
      <SectionIntro
        icon={<UserRound size={20} />}
        title="Profile and repeat orders"
        text="Client details and order history for faster repeat service."
      />
      <div className="two-column">
        <InfoPanel title="Account" icon={<ShieldCheck size={19} />}>
          <KeyValueGrid
            items={[
              ["Name", user.fullName],
              ["Email", user.email],
              ["Contact", user.contactNumber],
              ["Role", user.role]
            ]}
          />
        </InfoPanel>
        <InfoPanel title="History summary" icon={<History size={19} />}>
          <KeyValueGrid
            items={[
              ["Total orders", String(orders.length)],
              ["Completed", String(orders.filter((order) => order.status === "Completed / Released").length)],
              ["Waiting for action", String(orders.filter((order) => order.status === "Needs Customer Action").length)],
              ["Ready for pickup", String(orders.filter((order) => order.status === "Ready for Pickup").length)]
            ]}
          />
        </InfoPanel>
      </div>
    </section>
  );
}

function DynamicField({
  field,
  value,
  onChange
}: {
  field: ServiceField;
  value: string | number | boolean;
  onChange: (value: string | number | boolean) => void;
}) {
  if (field.type === "select") {
    return (
      <label className="field">
        <span>{field.label}</span>
        <select value={String(value)} onChange={(event) => onChange(event.target.value)}>
          {field.options?.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </label>
    );
  }

  if (field.type === "textarea") {
    return (
      <label className="field wide">
        <span>{field.label}</span>
        <textarea
          value={String(value)}
          onChange={(event) => onChange(event.target.value)}
          placeholder={field.placeholder}
        />
      </label>
    );
  }

  if (field.type === "checkbox") {
    return (
      <ToggleLine label={field.label} checked={Boolean(value)} onChange={onChange} />
    );
  }

  return (
    <label className="field">
      <span>{field.label}</span>
      <input
        type={field.type === "number" ? "number" : field.type === "date" ? "date" : "text"}
        value={String(value)}
        min={field.type === "number" ? 1 : undefined}
        placeholder={field.placeholder}
        onChange={(event) => onChange(field.type === "number" ? Number(event.target.value) : event.target.value)}
      />
    </label>
  );
}

function OrderSummary({ service, draft }: { service: Service; draft: OrderDraft }) {
  return (
    <InfoPanel title="Order summary" icon={<ClipboardCheck size={19} />}>
      <KeyValueGrid
        items={[
          ["Service", service.name],
          ["Files", draft.files.length ? draft.files.map((file) => file.name).join(", ") : "No file uploaded"],
          ["Deadline", formatDateTime(new Date(draft.deadline).toISOString())],
          ["Payment", draft.paymentMethod],
          ["Rush", draft.rushLevel],
          ["Estimated price", "Waiting for staff review"]
        ]}
      />
      <div className="option-list">
        {Object.entries(draft.options).map(([key, value]) => (
          <span key={key}>
            <strong>{humanize(key)}</strong>
            {String(value || "Not specified")}
          </span>
        ))}
      </div>
    </InfoPanel>
  );
}

function Timeline({ order }: { order: Order }) {
  const currentIndex = orderStatuses.indexOf(order.status);

  return (
    <InfoPanel title="Order timeline" icon={<History size={19} />}>
      <div className="timeline">
        {orderStatuses.map((status, index) => {
          const done = currentIndex >= index && currentIndex !== -1;
          const current = order.status === status;
          return (
            <div key={status} className={current ? "current" : done ? "done" : ""}>
              <i>{done ? <Check size={13} /> : index + 1}</i>
              <span>{status}</span>
            </div>
          );
        })}
      </div>
      <div className="history-list">
        {order.statusHistory.map((item) => (
          <span key={item.id}>
            <strong>{item.status}</strong>
            {item.note}
          </span>
        ))}
      </div>
    </InfoPanel>
  );
}

function MessageThread({
  order,
  sender,
  onSend
}: {
  order: Order;
  sender: Role;
  onSend: (orderId: string, sender: Role, body: string) => void;
}) {
  const [body, setBody] = useState("");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSend(order.id, sender, body);
    setBody("");
  };

  return (
    <InfoPanel title="Order messages" icon={<MessageCircle size={19} />}>
      <div className="message-list">
        {order.messages.map((message) => (
          <div key={message.id} className={message.sender === sender ? "mine" : ""}>
            <strong>{message.sender === "admin" ? "Staff" : "Client"}</strong>
            <p>{message.body}</p>
            <small>{formatDateTime(message.createdAt)}</small>
          </div>
        ))}
        {!order.messages.length && <p className="muted">No messages yet for this order.</p>}
      </div>
      <form className="message-form" onSubmit={submit}>
        <input value={body} onChange={(event) => setBody(event.target.value)} placeholder="Write an order message..." />
        <button className="primary-icon-button" aria-label="Send message">
          <Send size={17} />
        </button>
      </form>
    </InfoPanel>
  );
}

function CorrectionPanel({
  service,
  onSubmit
}: {
  service?: Service;
  onSubmit: (files: UploadedFile[]) => void;
}) {
  const [files, setFiles] = useState<UploadedFile[]>([]);

  return (
    <InfoPanel title="Customer action needed" icon={<Upload size={19} />}>
      <p className="muted">
        Staff requested a correction. Upload clearer or missing files, then send the order back to review.
      </p>
      <div className="upload-zone compact-upload">
        <input
          type="file"
          multiple
          accept={service?.acceptedFiles.map((type) => `.${type.toLowerCase()}`).join(",")}
          onChange={(event) => setFiles(Array.from(event.target.files ?? []).map(makeFile))}
        />
        <FileList files={files} />
      </div>
      <button className="primary-button full" onClick={() => onSubmit(files)}>
        <Send size={17} />
        Send correction
      </button>
    </InfoPanel>
  );
}

function FileList({ files }: { files: UploadedFile[] }) {
  if (!files.length) {
    return <p className="muted">No files attached.</p>;
  }

  return (
    <div className="file-list">
      {files.map((file) => (
        <span key={file.id}>
          <FileText size={16} />
          <strong>{file.name}</strong>
          {formatFileSize(file.size)}
        </span>
      ))}
    </div>
  );
}

function QuoteCard({ order }: { order: Order }) {
  return (
    <InfoPanel title="Quotation" icon={<Receipt size={19} />}>
      <div className="quote-amount">{formatCurrency(order.quotation?.amount)}</div>
      <p className="muted">{order.quotation?.notes ?? "Staff will send the final price after reviewing files and details."}</p>
      <PaymentBadge status={order.paymentStatus} />
    </InfoPanel>
  );
}

function OrderHeader({ order }: { order: Order }) {
  return (
    <div className="order-hero">
      <div>
        <p className="eyebrow">{order.serviceName}</p>
        <h2>{order.orderCode}</h2>
        <p>Deadline: {formatDateTime(order.deadline)}</p>
      </div>
      <div className="hero-status">
        <StatusBadge status={order.status} />
        <PriorityLabels order={order} />
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`status-badge ${statusTone(status)}`}>{status}</span>;
}

function PaymentBadge({ status }: { status: Order["paymentStatus"] }) {
  return <span className={`status-badge ${paymentTone(status)}`}>{status}</span>;
}

function PriorityLabels({ order }: { order: Order }) {
  const labels = getPriorityLabels(order);
  if (!labels.length) return <div className="priority-row empty-priority">Normal queue</div>;

  return (
    <div className="priority-row">
      {labels.map((label) => (
        <span key={label}>{label}</span>
      ))}
    </div>
  );
}

function KeyValueGrid({ items }: { items: [string, string][] }) {
  return (
    <dl className="key-value-grid">
      {items.map(([key, value]) => (
        <div key={key}>
          <dt>{key}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function InfoPanel({
  title,
  icon,
  children
}: {
  title: string;
  icon: JSX.Element;
  children: React.ReactNode;
}) {
  return (
    <section className="info-panel">
      <div className="panel-title">
        {icon}
        <h3>{title}</h3>
      </div>
      {children}
    </section>
  );
}

function SectionIntro({
  icon,
  title,
  text
}: {
  icon: JSX.Element;
  title: string;
  text: string;
}) {
  return (
    <div className="section-intro">
      <div>{icon}</div>
      <span>
        <h3>{title}</h3>
        <p>{text}</p>
      </span>
    </div>
  );
}

function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="empty-state">
      <Search size={28} />
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}

function Stepper({ current, items }: { current: number; items: string[] }) {
  return (
    <div className="stepper">
      {items.map((item, index) => (
        <span key={item} className={current >= index + 1 ? "active" : ""}>
          <i>{index + 1}</i>
          {item}
        </span>
      ))}
    </div>
  );
}

function ToggleLine({
  label,
  checked,
  onChange
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="toggle-line">
      <span>{label}</span>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
    </label>
  );
}

function MetricPill({ icon, label }: { icon: JSX.Element; label: string }) {
  return (
    <span className="metric-pill">
      {icon}
      {label}
    </span>
  );
}

function MetricCard({ icon, label, value }: { icon: JSX.Element; label: string; value: string }) {
  return (
    <div className="metric-card">
      {icon}
      <span>{value}</span>
      <small>{label}</small>
    </div>
  );
}

function humanize(value: string) {
  return value
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (letter) => letter.toUpperCase());
}

export default App;
