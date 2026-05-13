import { ChangeEvent, FormEvent, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../../api/client";
import { PageHeader } from "../../components/common/PageHeader";

export function ClientPaymentPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [method, setMethod] = useState("GCash");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [proofFile, setProofFile] = useState<File | undefined>();
  const [error, setError] = useState("");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (!proofFile) {
      setError("Please attach your payment proof file.");
      return;
    }
    try {
      await api.submitPaymentProof(orderId ?? "", method, referenceNumber, proofFile);
      navigate(`/client/orders/${orderId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment upload failed.");
    }
  };

  const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
    setProofFile(event.target.files?.[0]);
  };

  return (
    <form className="content-stack" onSubmit={submit}>
      <PageHeader eyebrow="Payment" title="Upload or re-upload payment proof" text="Accepted proof files: PDF, JPG, PNG, or WEBP up to 10MB." />
      {error && <div className="form-error">{error}</div>}
      <section className="info-panel">
        <label className="field"><span>Payment method</span><select value={method} onChange={(event) => setMethod(event.target.value)}><option>GCash</option><option>Bank transfer</option><option>E-wallet</option></select></label>
        <label className="field"><span>Reference number</span><input value={referenceNumber} onChange={(event) => setReferenceNumber(event.target.value)} maxLength={120} required /></label>
        <label className="field"><span>Proof file</span><input type="file" accept="image/jpeg,image/png,image/webp,application/pdf,.jpg,.jpeg,.png,.webp,.pdf" onChange={handleFile} required /></label>
        <div className="soft-callout">
          <span>Rejected proof can be corrected here. Uploading a new proof will set the payment back to staff review without breaking your order flow.</span>
        </div>
        <button className="primary-button">Submit proof</button>
      </section>
    </form>
  );
}
