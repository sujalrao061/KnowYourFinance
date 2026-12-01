import { useMemo, useState } from "react";
import { formatCurrency } from "../utils/format";

/**
 * Simple split-the-bill calculator for shared expenses (dinners, utilities, trips).
 */
export default function SplitBillCalculator() {
  const [note, setNote] = useState("Shared bill");
  const [total, setTotal] = useState("120");
  const [people, setPeople] = useState("3");
  const [status, setStatus] = useState("");

  const perPerson = useMemo(() => {
    const amount = Math.max(0, Number(total || 0));
    const count = Math.max(1, Number(people || 1));
    return amount / count;
  }, [total, people]);

  function copySplit() {
    const label = note.trim() || "Shared bill";
    const summary = `${label}: ${formatCurrency(Number(total || 0))} split ${people} ways = ${formatCurrency(perPerson)} each.`;
    navigator.clipboard?.writeText(summary).then(
      () => setStatus("Copied split summary to clipboard."),
      () => setStatus("Could not copy summary."),
    );
  }

  return (
    <section className="panel split-bill" aria-labelledby="split-bill-title">
      <h2 className="panel-title" id="split-bill-title">Split-the-bill calculator</h2>
      <p className="muted">Quickly divide a shared bill and copy the per-person amount.</p>
      <div className="split-bill__controls">
        <input
          type="text"
          aria-label="Bill description"
          value={note}
          maxLength={80}
          placeholder="e.g. Dinner"
          onChange={(e) => setNote(e.target.value)}
        />
        <div className="split-bill__math">
          <input
            type="number"
            min="0"
            step="0.01"
            aria-label="Total bill amount"
            value={total}
            onChange={(e) => setTotal(e.target.value)}
          />
          <span>÷</span>
          <input
            type="number"
            min="1"
            max="50"
            aria-label="Number of people"
            value={people}
            onChange={(e) => setPeople(e.target.value)}
          />
          <strong>= {formatCurrency(perPerson)} each</strong>
          <button type="button" className="btn btn--secondary" onClick={copySplit}>Copy</button>
        </div>
      </div>
      {status && <p className="muted" role="status">{status}</p>}
    </section>
  );
}
