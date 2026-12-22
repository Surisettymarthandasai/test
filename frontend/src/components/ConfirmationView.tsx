import { useState } from "react";
import type { OrderResponse } from "../types";
import { formatPickupTime, formatRupees, TAX_RATE_PERCENT } from "../utils/format";

interface ConfirmationViewProps {
  order: OrderResponse;
  onStartNewOrder: () => void;
}

export function ConfirmationView({ order, onStartNewOrder }: ConfirmationViewProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopyReference() {
    try {
      await navigator.clipboard.writeText(order.reference);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="confirmation-card" aria-labelledby="confirmation-heading">
      <p className="category-label">Order confirmed</p>
      <h2 id="confirmation-heading" className="confirmation-title">
        Thank you, {order.customerName}
      </h2>
      <p className="confirmation-subtitle">
        Show this pickup ticket at the Crumb &amp; Crust counter when you arrive.
      </p>

      <div className="reference-box">
        <span className="reference-box__label">Order reference</span>
        <span className="reference-box__code tabular">{order.reference}</span>
        <button
          type="button"
          className="reference-copy-btn no-print"
          onClick={() => void handleCopyReference()}
        >
          {copied ? "Copied reference" : "Copy reference"}
        </button>
      </div>

      <dl className="confirmation-meta">
        <div>
          <dt>Pickup time</dt>
          <dd className="tabular">{formatPickupTime(order.pickupTime)}</dd>
        </div>
        <div>
          <dt>Phone</dt>
          <dd className="tabular">{order.phone}</dd>
        </div>
      </dl>

      <ul className="confirmation-items">
        {order.items.map((item) => (
          <li key={item.menuItemId} className="confirmation-item">
            <span>
              <span className="tabular">{item.quantity}×</span> {item.name}
            </span>
            <span className="tabular">{formatRupees(item.lineTotal)}</span>
          </li>
        ))}
      </ul>

      <dl className="totals-box">
        <div className="totals-row">
          <dt>Subtotal</dt>
          <dd className="tabular">{formatRupees(order.subtotal)}</dd>
        </div>
        <div className="totals-row">
          <dt>Tax ({TAX_RATE_PERCENT}%)</dt>
          <dd className="tabular">{formatRupees(order.tax)}</dd>
        </div>
        <div className="totals-row totals-row--grand">
          <dt>Total due at pickup</dt>
          <dd className="tabular">{formatRupees(order.total)}</dd>
        </div>
      </dl>

      <div className="confirmation-actions no-print">
        <button type="button" className="btn btn--secondary" onClick={() => window.print()}>
          Print ticket
        </button>
        <button type="button" className="btn btn--primary" onClick={onStartNewOrder}>
          Place another order
        </button>
      </div>
    </section>
  );
}
