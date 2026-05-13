import { ChangeEvent, FormEvent, useMemo, useState } from "react";
import {
  CalendarClock,
  CheckCircle2,
  Clock3,
  Layers3,
  ShieldCheck,
  Sparkles,
  Upload
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../../api/client";
import { EmptyState } from "../../components/common/EmptyState";
import { LoadingState } from "../../components/common/LoadingState";
import { useAsync } from "../../hooks/useAsync";
import { RushLevel, ServiceField } from "../../types";
import { formatDateTime, humanize, tomorrowAt } from "../../utils/format";

export function ClientOrderBuilderPage() {
  const { serviceId } = useParams();
  const navigate = useNavigate();
  const { data: services, loading, error } = useAsync(() => api.services(), []);
  const service = useMemo(
    () => services?.find((item) => item.id === serviceId),
    [services, serviceId]
  );
  const [step, setStep] = useState(1);
  const [options, setOptions] = useState<Record<string, string | number | boolean>>({});
  const [deadline, setDeadline] = useState(tomorrowAt(15));
  const [rushLevel, setRushLevel] = useState<RushLevel>("Normal");
  const [paymentMethod, setPaymentMethod] = useState<"Pay Online" | "Pay In Store">("Pay In Store");
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  if (loading) return <LoadingState />;
  if (error) return <EmptyState title="Cannot load services" text={error} />;
  if (!service) return <EmptyState title="Service not found" text="Please return to the services page." />;

  const totalSteps = 4;
  const optionSplitIndex = Math.max(1, Math.ceil(service.fields.length / 2));
  const firstStepFields = service.fields.slice(0, optionSplitIndex);
  const secondStepFields = service.fields.slice(optionSplitIndex);
  const stepItems = [
    { label: "Details", note: "Core print specs", icon: Layers3 },
    { label: "Schedule", note: "Timing and options", icon: CalendarClock },
    { label: "Files", note: "Uploads and notes", icon: Upload },
    { label: "Review", note: "Place the order", icon: CheckCircle2 }
  ];

  const valueFor = (field: ServiceField) => options[field.key] ?? field.defaultValue ?? "";

  const updateOption = (field: ServiceField, value: string | number | boolean) => {
    setOptions((current) => ({ ...current, [field.key]: value }));
  };

  const handleFiles = (event: ChangeEvent<HTMLInputElement>) => {
    setFiles(Array.from(event.target.files ?? []));
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setSubmitError("");

    try {
      const created = await api.createOrder({
        serviceId: service.id,
        options,
        deadline,
        rushLevel,
        paymentMethod,
        specialInstructions
      });

      await Promise.all(files.map((file) => api.uploadFile(created.id, file)));
      navigate(`/client/orders/${created.id}`, { replace: true });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Could not submit order.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="builder-stage" onSubmit={submit}>
      <section className="builder-hero-premium">
        <div className="builder-hero-copy">
          <p className="eyebrow">Premium order builder</p>
          <h1>{service.name}</h1>
          <p className="builder-lead">
            We now guide the request one screen at a time, so the order feels calm,
            clear, and easy to finish on both desktop and mobile.
          </p>
          <div className="builder-hero-tags">
            <span><Sparkles size={15} /> Guided step-by-step flow</span>
            <span><ShieldCheck size={15} /> Staff can clarify if needed</span>
            <span><CalendarClock size={15} /> Mobile-ready pickup scheduling</span>
          </div>
        </div>
        <div className="builder-hero-panel">
          <div className="builder-hero-stat">
            <strong>{service.fields.length}</strong>
            <span>configuration fields</span>
          </div>
          <div className="builder-hero-stat">
            <strong>{files.length}</strong>
            <span>files attached</span>
          </div>
          <div className="builder-hero-stat">
            <strong>{step}/{totalSteps}</strong>
            <span>steps completed</span>
          </div>
        </div>
      </section>

      <div className="builder-stepnav-premium">
        {stepItems.map((item, index) => {
          const Icon = item.icon;
          const stepNumber = index + 1;
          const active = step === stepNumber;
          const done = step > stepNumber;
          return (
            <button
              type="button"
              key={item.label}
              className={`builder-step-pill ${active ? "active" : ""} ${done ? "done" : ""}`}
              onClick={() => setStep(stepNumber)}
            >
              <i>{done ? <CheckCircle2 size={14} /> : <Icon size={14} />}</i>
              <span>{item.label}</span>
              <small>{item.note}</small>
            </button>
          );
        })}
      </div>

      {submitError && <div className="form-error">{submitError}</div>}

      <div className="builder-grid-premium">
        <div className="builder-main-column">
          <div className="builder-maincard">
            {step === 1 && (
              <section className="builder-section-stack">
                <div className="builder-section-head">
                  <div>
                    <p className="eyebrow">Step 1</p>
                    <h2>Start with the basic print details</h2>
                  </div>
                  <span className="builder-section-kicker">Only the core fields appear here so the first step feels easy.</span>
                </div>
                <div className="builder-field-grid">
                  {firstStepFields.map((field) => (
                    <DynamicField key={field.key} field={field} value={valueFor(field)} onChange={(value) => updateOption(field, value)} />
                  ))}
                </div>
              </section>
            )}

            {step === 2 && (
              <section className="builder-section-stack">
                <div className="builder-section-head">
                  <div>
                    <p className="eyebrow">Step 2</p>
                    <h2>Set timing and the rest of the options</h2>
                  </div>
                  <span className="builder-section-kicker">This is where we finish the service setup before asking for files.</span>
                </div>
                <div className="builder-field-grid">
                  {secondStepFields.map((field) => (
                    <DynamicField key={field.key} field={field} value={valueFor(field)} onChange={(value) => updateOption(field, value)} />
                  ))}
                  <label className="field">
                    <span>Preferred pickup date</span>
                    <input type="datetime-local" value={deadline} onChange={(event) => setDeadline(event.target.value)} />
                  </label>
                  <label className="field">
                    <span>Rush level</span>
                    <select value={rushLevel} onChange={(event) => setRushLevel(event.target.value as RushLevel)}>
                      <option>Normal</option>
                      <option>Urgent</option>
                      <option>Same Day</option>
                    </select>
                  </label>
                </div>
              </section>
            )}

            {step === 3 && (
              <section className="builder-section-stack">
                <div className="builder-section-head">
                  <div>
                    <p className="eyebrow">Step 3</p>
                    <h2>Attach files and leave final notes</h2>
                  </div>
                  <span className="builder-section-kicker">Upload sources, choose payment style, and tell staff anything important.</span>
                </div>
                <div className="builder-upload-card">
                  <div className="builder-upload-icon">
                    <Upload size={22} />
                  </div>
                  <h3>Drop files or browse from your device</h3>
                  <p>
                    Accepted files: {service.acceptedFiles.length
                      ? service.acceptedFiles.join(", ")
                      : "Bring the physical document to the store"}.
                  </p>
                  <label className="secondary-button fit">
                    Choose files
                    <input className="hidden-file-input" type="file" multiple onChange={handleFiles} />
                  </label>
                </div>
                <div className="builder-upload-list">
                  {files.length ? (
                    files.map((file) => (
                      <span key={file.name}>
                        <strong>{file.name}</strong>
                        {file.type || "File"}
                      </span>
                    ))
                  ) : (
                    <div className="builder-empty-inline">
                      No files yet. You can still continue if this service will be brought in person.
                    </div>
                  )}
                </div>
                <div className="builder-field-grid">
                  <label className="field">
                    <span>Payment option</span>
                    <select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value as "Pay Online" | "Pay In Store")}>
                      <option>Pay In Store</option>
                      <option>Pay Online</option>
                    </select>
                  </label>
                  <div className="builder-note-card">
                    <strong>Before payment</strong>
                    <span>Staff will receive your order, start work when ready, and message you if anything needs clarification.</span>
                  </div>
                  <label className="field wide">
                    <span>Special instructions</span>
                    <textarea
                      value={specialInstructions}
                      onChange={(event) => setSpecialInstructions(event.target.value)}
                      placeholder="Share finishing notes, paper concerns, sequence requests, or anything staff should watch out for."
                    />
                  </label>
                </div>
              </section>
            )}

            {step === 4 && (
              <section className="builder-section-stack">
                <div className="builder-section-head">
                  <div>
                    <p className="eyebrow">Step 4</p>
                    <h2>Review and place your order</h2>
                  </div>
                  <span className="builder-section-kicker">One last look, then staff receives the request.</span>
                </div>
                <div className="builder-summary-grid">
                  <article>
                    <strong>Service</strong>
                    <span>{service.name}</span>
                  </article>
                  <article>
                    <strong>Preferred pickup</strong>
                    <span>{formatDateTime(deadline)}</span>
                  </article>
                  <article>
                    <strong>Rush level</strong>
                    <span>{rushLevel}</span>
                  </article>
                  <article>
                    <strong>Payment option</strong>
                    <span>{paymentMethod}</span>
                  </article>
                  <article>
                    <strong>Files attached</strong>
                    <span>{files.length ? `${files.length} file(s)` : "No upload yet"}</span>
                  </article>
                  <article>
                    <strong>Quotation</strong>
                    <span>Optional if staff needs it</span>
                  </article>
                </div>
                <div className="option-list">
                  {Object.entries(options).map(([key, value]) => (
                    <span key={key}>
                      <strong>{humanize(key)}</strong>
                      {String(value)}
                    </span>
                  ))}
                </div>
                <div className="builder-review-callout">
                  <strong>Ready to place this order?</strong>
                  <span>Your request will be sent to staff. You will see simple updates: Order Placed, In Work, Ready for Pickup, then Completed.</span>
                </div>
              </section>
            )}
          </div>

          <div className="builder-actions premium desktop-inline">
            <button className="ghost-button" type="button" disabled={step === 1} onClick={() => setStep((current) => current - 1)}>
              Previous
            </button>
            {step < totalSteps ? (
              <button className="primary-button" type="button" onClick={() => setStep((current) => current + 1)}>
                Next
              </button>
            ) : (
              <button className="primary-button" disabled={submitting}>
                {submitting ? "Placing order..." : "Place order"}
              </button>
            )}
          </div>
        </div>

        <aside className="builder-sidebar-premium">
          <section className="builder-sidebar-card accent">
            <div className="panel-title">
              <Clock3 size={18} />
              <h3>Request snapshot</h3>
            </div>
            <div className="builder-sidebar-summary">
              <span>Pickup: {formatDateTime(deadline)}</span>
              <span>Files: {files.length}</span>
              <span>Payment: {paymentMethod}</span>
            </div>
          </section>
        </aside>
      </div>
    </form>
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
          {field.options?.map((option) => <option key={option}>{option}</option>)}
        </select>
      </label>
    );
  }

  if (field.type === "textarea") {
    return (
      <label className="field wide">
        <span>{field.label}</span>
        <textarea value={String(value)} onChange={(event) => onChange(event.target.value)} />
      </label>
    );
  }

  return (
    <label className="field">
      <span>{field.label}</span>
      <input
        type={field.type === "number" ? "number" : "text"}
        value={String(value)}
        onChange={(event) => onChange(field.type === "number" ? Number(event.target.value) : event.target.value)}
      />
    </label>
  );
}