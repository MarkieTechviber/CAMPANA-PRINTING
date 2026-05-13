import { ReactNode } from "react";

export function InfoPanel({
  title,
  children
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="info-panel">
      <div className="panel-title">
        <h3>{title}</h3>
      </div>
      {children}
    </section>
  );
}
