import type { FormEvent } from "react";
import type { OrderFormErrors, OrderFormValues } from "../types";
import { BAKERY_CLOSE_HOUR, BAKERY_OPEN_HOUR } from "../utils/format";

interface OrderFormProps {
  values: OrderFormValues;
  errors: OrderFormErrors;
  submitError: string | null;
  cartIsEmpty: boolean;
  submitting: boolean;
  onChange: (field: keyof OrderFormValues, value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export function OrderForm({
  values,
  errors,
  submitError,
  cartIsEmpty,
  submitting,
  onChange,
  onSubmit,
}: OrderFormProps) {
  return (
    <section className="panel" aria-labelledby="pickup-heading">
      <div className="panel__header">
        <h2 id="pickup-heading" className="panel__title">
          Pickup details
        </h2>
        <span className="field-hint">
          {String(BAKERY_OPEN_HOUR).padStart(2, "0")}:00–{String(BAKERY_CLOSE_HOUR).padStart(2, "0")}:00 IST
        </span>
      </div>

      {submitError && (
        <div className="status-banner status-banner--error" role="alert">
          <p>{submitError}</p>
        </div>
      )}

      {errors.items && (
        <p className="field-error" role="alert">
          {errors.items}
        </p>
      )}

      <form className="order-form" onSubmit={onSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="customer-name" className="form-label">
            Full name
          </label>
          <input
            id="customer-name"
            name="customerName"
            type="text"
            className={errors.customerName ? "input-control input-control--error" : "input-control"}
            placeholder="e.g., Ananya Rao"
            value={values.customerName}
            onChange={(event) => onChange("customerName", event.target.value)}
            aria-invalid={Boolean(errors.customerName)}
            aria-describedby={errors.customerName ? "customer-name-error" : undefined}
            autoComplete="name"
            required
          />
          {errors.customerName && (
            <p id="customer-name-error" className="field-error" role="alert">
              {errors.customerName}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="customer-phone" className="form-label">
            Mobile number
          </label>
          <input
            id="customer-phone"
            name="phone"
            type="tel"
            inputMode="numeric"
            maxLength={10}
            className={errors.phone ? "input-control input-control--error" : "input-control"}
            placeholder="10-digit number (starts 6–9)"
            value={values.phone}
            onChange={(event) => onChange("phone", event.target.value)}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "customer-phone-error" : undefined}
            autoComplete="tel-national"
            required
          />
          {errors.phone && (
            <p id="customer-phone-error" className="field-error" role="alert">
              {errors.phone}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="pickup-time" className="form-label">
            Pickup date &amp; time
          </label>
          <input
            id="pickup-time"
            name="pickupTime"
            type="datetime-local"
            className={errors.pickupTime ? "input-control input-control--error" : "input-control"}
            value={values.pickupTime}
            onChange={(event) => onChange("pickupTime", event.target.value)}
            aria-invalid={Boolean(errors.pickupTime)}
            aria-describedby={errors.pickupTime ? "pickup-time-error" : "pickup-time-hint"}
            required
          />
          {errors.pickupTime ? (
            <p id="pickup-time-error" className="field-error" role="alert">
              {errors.pickupTime}
            </p>
          ) : (
            <p id="pickup-time-hint" className="field-hint">
              Pay at the counter when you pick up.
            </p>
          )}
        </div>

        <button
          type="submit"
          className="btn btn--primary btn--full"
          disabled={cartIsEmpty || submitting}
          aria-busy={submitting}
        >
          {submitting ? "Placing order…" : "Place pickup order"}
        </button>
      </form>
    </section>
  );
}
