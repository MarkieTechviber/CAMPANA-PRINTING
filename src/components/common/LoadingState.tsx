import { LoaderCircle } from "lucide-react";

export function LoadingState({ label = "Loading workspace..." }: { label?: string }) {
  return (
    <div className="empty-state paperflow-empty">
      <div className="empty-icon loading-dots"><LoaderCircle size={24} /></div>
      <h3>{label}</h3>
      <p>Please wait while Campanas Printing loads the latest order data.</p>
    </div>
  );
}
