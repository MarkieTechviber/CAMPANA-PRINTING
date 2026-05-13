import { ArrowRight, FileText, Printer } from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "../../api/client";
import { EmptyState } from "../../components/common/EmptyState";
import { LoadingState } from "../../components/common/LoadingState";
import { PageHeader } from "../../components/common/PageHeader";
import { useAsync } from "../../hooks/useAsync";

function fileTone(file: string) {
  const value = file.toLowerCase();
  if (value.includes("pdf")) return "file-pdf";
  if (value.includes("doc") || value.includes("word")) return "file-doc";
  if (value.includes("ppt")) return "file-ppt";
  if (value.includes("jpg") || value.includes("jpeg")) return "file-jpg";
  if (value.includes("png")) return "file-png";
  if (value.includes("webp")) return "file-webp";
  return "file-default";
}

function serviceTone(index: number) {
  return ["green", "blue", "amber", "rose", "violet", "slate", "teal", "orange"][index % 8];
}

export function ClientServicesPage() {
  const { data: services, loading, error } = useAsync(() => api.services(), []);

  if (loading) return <LoadingState />;
  if (error) return <EmptyState title="Services unavailable" text={error} />;

  return (
    <section className="content-stack client-workspace services-page-pro">
      <PageHeader
        eyebrow="Services"
        title="Choose what you want printed"
        text="Pick one service, review the accepted files, add the details, then start a clean order request."
      />

      <div className="service-grid service-grid--pro">
        {(services ?? []).map((service, index) => {
          const tone = serviceTone(index);

          return (
            <article className={`service-card paperflow-service-card service-tone-${tone}`} key={service.id}>
              <div className="service-card-top service-card-top--pro">
                <div className="service-icon service-icon--pro"><Printer size={22} /></div>
                <div className="service-title-block">
                  <p className="eyebrow price-eyebrow">{service.priceRange}</p>
                  <h3>{service.name}</h3>
                </div>
              </div>

              <p className="service-description">{service.description}</p>

              <div className="service-meta-block">
                <span className="service-meta-label">Accepted files</span>
                <div className="file-chips file-chips--colored">
                  {service.acceptedFiles.length ? (
                    service.acceptedFiles.slice(0, 5).map((file) => (
                      <span className={`file-chip ${fileTone(file)}`} key={file}>
                        <FileText size={13} />
                        {file}
                      </span>
                    ))
                  ) : (
                    <span className="file-chip file-physical">Bring document</span>
                  )}
                </div>
              </div>

              <div className="service-card-foot service-card-foot--pro">
                <small>Order → In work → Pickup</small>
                <Link className="primary-button service-start-button" to={`/client/order/new/${service.id}`}>
                  Start order <ArrowRight size={16} />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
