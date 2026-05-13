import { FileText, Printer } from "lucide-react";
import { api } from "../../api/client";
import { EmptyState } from "../../components/common/EmptyState";
import { LoadingState } from "../../components/common/LoadingState";
import { PageHeader } from "../../components/common/PageHeader";
import { useAsync } from "../../hooks/useAsync";

const serviceTones = ["print", "copy", "scan", "laminate", "bind", "layout", "business", "rush"];

function fileClass(file: string) {
  const normalized = file.toLowerCase();
  if (normalized.includes("pdf")) return "file-badge file-badge--pdf";
  if (normalized.includes("doc") || normalized.includes("word")) return "file-badge file-badge--docx";
  if (normalized.includes("ppt")) return "file-badge file-badge--pptx";
  if (normalized.includes("jpg") || normalized.includes("jpeg")) return "file-badge file-badge--jpg";
  if (normalized.includes("png")) return "file-badge file-badge--png";
  return "file-badge file-badge--neutral";
}

export function AdminServicesPage() {
  const { data: services, loading, error } = useAsync(() => api.services(), []);

  if (loading) return <LoadingState />;
  if (error) return <EmptyState title="Services unavailable" text={error} />;

  return (
    <section className="content-stack pro-admin-page">
      <PageHeader
        eyebrow="Services management"
        title="Configured printing services"
        text="Manage the service cards clients choose from. Keep the wording clear, the options grouped, and file requirements easy to scan."
      />
      <div className="service-grid pro-service-grid admin-service-grid">
        {(services ?? []).map((service, index) => (
          <article className={`service-card paperflow-service-card pro-service-card service-tone-${serviceTones[index % serviceTones.length]}`} key={service.id}>
            <div className="service-card-top pro-service-card-top">
              <div className="service-icon"><Printer size={20} /></div>
              <div>
                <p className="eyebrow">{service.priceRange}</p>
                <h3>{service.name}</h3>
              </div>
            </div>
            <p>{service.description}</p>
            <div className="file-chips option-chip-row" aria-label={`${service.name} options`}>
              {service.fields.length
                ? service.fields.slice(0, 7).map((field) => <span className="option-chip" key={field.key}>{field.label}</span>)
                : <span className="option-chip">No custom fields</span>}
            </div>
            <div className="accepted-file-row" aria-label="Accepted files">
              <span className="accepted-file-label"><FileText size={14} /> Accepted</span>
              <div className="accepted-file-badges">
                {service.acceptedFiles.length
                  ? service.acceptedFiles.map((file) => <span className={fileClass(file)} key={file}>{file}</span>)
                  : <span className="file-badge file-badge--physical">Physical only</span>}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
