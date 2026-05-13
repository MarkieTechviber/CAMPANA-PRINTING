import { Inbox } from "lucide-react";

export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="empty-state paperflow-empty">
      <div className="empty-icon"><Inbox size={24} /></div>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}
