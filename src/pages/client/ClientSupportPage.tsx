import { PageHeader } from "../../components/common/PageHeader";
import { InfoPanel } from "../../components/common/InfoPanel";

export function ClientSupportPage() {
  return (
    <section className="content-stack">
      <PageHeader eyebrow="Support" title="Order-based support" text="Open an order detail page to send messages directly connected to that order." />
      <InfoPanel title="Support Rules">
        <p className="muted">Messages are intentionally tied to each order so file corrections, payment questions, deadline changes, and pickup concerns stay in context.</p>
      </InfoPanel>
    </section>
  );
}
