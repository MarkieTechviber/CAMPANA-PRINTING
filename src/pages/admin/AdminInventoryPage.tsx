import { FormEvent, useState } from "react";
import { api } from "../../api/client";
import { EmptyState } from "../../components/common/EmptyState";
import { LoadingState } from "../../components/common/LoadingState";
import { PageHeader } from "../../components/common/PageHeader";
import { useAsync } from "../../hooks/useAsync";

export function AdminInventoryPage() {
  const { data: inventory, loading, error, reload } = useAsync(() => api.inventory(), []);
  const [name, setName] = useState("");
  const [unit, setUnit] = useState("pcs");
  const [stock, setStock] = useState(0);
  const [lowStockAt, setLowStockAt] = useState(0);
  const [actionError, setActionError] = useState("");

  if (loading) return <LoadingState />;
  if (error) return <EmptyState title="Inventory unavailable" text={error} />;

  const items = inventory ?? [];
  const lowStockItems = items.filter((item) => item.stock <= item.lowStockAt);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setActionError("");
    try {
      await api.addInventoryItem({ name, unit, stock, lowStockAt });
      setName("");
      setStock(0);
      setLowStockAt(0);
      await reload();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Could not add inventory item.");
    }
  };

  return (
    <section className="content-stack pro-admin-page admin-inventory-page">
      <PageHeader
        eyebrow="Inventory"
        title="Track printing supplies"
        text="Monitor paper, ink, film, covers, binding materials, and low-stock thresholds without making inventory the main workflow."
      />
      <div className="inventory-summary-strip">
        <article className="review-helper-card tone-blue">
          <strong>{items.length}</strong>
          <span>Total items</span>
          <p>Materials currently tracked by the shop.</p>
        </article>
        <article className="review-helper-card tone-rose">
          <strong>{lowStockItems.length}</strong>
          <span>Low stock</span>
          <p>Items at or below their alert threshold.</p>
        </article>
      </div>
      <div className="two-column admin-inventory-layout">
        <section className="info-panel pro-panel">
          <div className="panel-title pro-panel-title">
            <div>
              <p className="eyebrow">Supply list</p>
              <h3>Current stock</h3>
            </div>
          </div>
          <div className="inventory-list pro-inventory-list">
            {items.length ? items.map((item) => {
              const isLow = item.stock <= item.lowStockAt;
              return (
                <span key={item.id} className={isLow ? "low pro-stock-row" : "pro-stock-row"}>
                  <strong>{item.name}</strong>
                  <em>{item.stock} {item.unit}</em>
                  <small>Low at {item.lowStockAt}</small>
                </span>
              );
            }) : <p className="muted">No supplies added yet.</p>}
          </div>
        </section>

        <form className="info-panel pro-panel pro-form-panel" onSubmit={submit}>
          <div className="panel-title pro-panel-title">
            <div>
              <p className="eyebrow">New material</p>
              <h3>Add supply item</h3>
            </div>
          </div>
          {actionError && <div className="form-error">{actionError}</div>}
          <label className="field">
            <span>Item name</span>
            <input value={name} onChange={(event) => setName(event.target.value)} required />
          </label>
          <label className="field">
            <span>Unit</span>
            <input value={unit} onChange={(event) => setUnit(event.target.value)} required />
          </label>
          <div className="form-grid">
            <label className="field">
              <span>Stock</span>
              <input type="number" value={stock} onChange={(event) => setStock(Number(event.target.value))} />
            </label>
            <label className="field">
              <span>Low stock alert</span>
              <input type="number" value={lowStockAt} onChange={(event) => setLowStockAt(Number(event.target.value))} />
            </label>
          </div>
          <button className="primary-button full">Add item</button>
        </form>
      </div>
    </section>
  );
}
