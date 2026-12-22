import type { CartLineItem, CartTotals } from "../types";
import { formatRupees, MAX_ITEM_QUANTITY, TAX_RATE_PERCENT } from "../utils/format";

interface CartSectionProps {
  lines: CartLineItem[];
  totals: CartTotals;
  onUpdateQuantity: (menuItemId: number, nextQuantity: number) => void;
  onRemove: (menuItemId: number) => void;
}

export function CartSection({
  lines,
  totals,
  onUpdateQuantity,
  onRemove,
}: CartSectionProps) {
  return (
    <section className="panel" aria-labelledby="cart-heading">
      <div className="panel__header">
        <h2 id="cart-heading" className="panel__title">
          Your cart
        </h2>
        {totals.itemCount > 0 && (
          <span className="count-pill tabular">
            {totals.itemCount} {totals.itemCount === 1 ? "item" : "items"}
          </span>
        )}
      </div>

      {lines.length === 0 ? (
        <div className="cart-empty" role="status">
          <p className="empty-state__title">Your cart is empty</p>
          <p className="empty-state__hint">Add freshly baked items from the menu to start your pickup order.</p>
        </div>
      ) : (
        <>
          <ul className="cart-list">
            {lines.map(({ item, quantity, lineTotal }) => {
              const atMax = quantity >= MAX_ITEM_QUANTITY;
              return (
                <li key={item.id} className="cart-item">
                  <div className="cart-item__top">
                    <div className="cart-item__info">
                      <p className="cart-item__name">{item.name}</p>
                      <p className="cart-item__unit tabular">{formatRupees(item.price)} each</p>
                    </div>
                    <p className="cart-item__total tabular">{formatRupees(lineTotal)}</p>
                  </div>

                  <div className="cart-item__controls">
                    <div className="stepper stepper--compact" role="group" aria-label={`Adjust quantity for ${item.name}`}>
                      <button
                        type="button"
                        className="stepper__btn"
                        onClick={() => onUpdateQuantity(item.id, quantity - 1)}
                        aria-label={`Decrease ${item.name}`}
                      >
                        −
                      </button>
                      <span className="stepper__qty tabular">{quantity}</span>
                      <button
                        type="button"
                        className="stepper__btn"
                        onClick={() => onUpdateQuantity(item.id, quantity + 1)}
                        disabled={atMax}
                        aria-label={`Increase ${item.name}`}
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      className="link-btn"
                      onClick={() => onRemove(item.id)}
                      aria-label={`Remove ${item.name} from cart`}
                    >
                      Remove
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          <dl className="totals-box">
            <div className="totals-row">
              <dt>Subtotal</dt>
              <dd className="tabular">{formatRupees(totals.subtotal)}</dd>
            </div>
            <div className="totals-row">
              <dt>Tax ({TAX_RATE_PERCENT}%)</dt>
              <dd className="tabular">{formatRupees(totals.tax)}</dd>
            </div>
            <div className="totals-row totals-row--grand">
              <dt>Total</dt>
              <dd className="tabular">{formatRupees(totals.total)}</dd>
            </div>
          </dl>
        </>
      )}
    </section>
  );
}
