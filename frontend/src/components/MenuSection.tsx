import type { MenuCategory, MenuItem } from "../types";
import { formatRupees, MAX_ITEM_QUANTITY } from "../utils/format";
import { MENU_EDITORIAL_META } from "../utils/menuMedia";

const CATEGORY_LABELS: Record<MenuCategory, string> = {
  BREADS: "Breads",
  PASTRIES: "Pastries",
  CAKES: "Cakes",
};

interface MenuSectionProps {
  items: MenuItem[];
  quantityById: Map<number, number>;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onAdd: (menuItemId: number, itemName: string) => void;
  onUpdateQuantity: (menuItemId: number, nextQuantity: number) => void;
}

export function MenuSection({
  items,
  quantityById,
  loading,
  error,
  onRetry,
  onAdd,
  onUpdateQuantity,
}: MenuSectionProps) {
  if (loading) {
    return (
      <div className="menu-grid" aria-busy="true" aria-label="Loading bakery menu">
        {[1, 2, 3, 4].map((skeleton) => (
          <div key={skeleton} className="menu-card menu-card--skeleton" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="status-banner status-banner--error" role="alert">
        <p>{error}</p>
        <button type="button" className="btn btn--secondary" onClick={onRetry}>
          Try again
        </button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="empty-state" role="status">
        <p className="empty-state__title">No items found</p>
        <p className="empty-state__hint">Try another category or clear your search.</p>
      </div>
    );
  }

  return (
    <div className="menu-grid">
      {items.map((item) => {
        const qtyInCart = quantityById.get(item.id) ?? 0;
        const atMax = qtyInCart >= MAX_ITEM_QUANTITY;
        const media = MENU_EDITORIAL_META[item.id];

        return (
          <article key={item.id} className="menu-card">
            {media && (
              <div className="menu-card__media">
                <img
                  src={media.image}
                  alt={media.alt}
                  loading="lazy"
                  decoding="async"
                  width={640}
                  height={480}
                  className="menu-card__img"
                />
                {media.tag && <span className="menu-card__tag">{media.tag}</span>}
              </div>
            )}

            <div className="menu-card__content">
              <div className="menu-card__body">
                <div className="menu-card__meta">
                  <span className="category-label">{CATEGORY_LABELS[item.category]}</span>
                  <span className="menu-card__price tabular">{formatRupees(item.price)}</span>
                </div>
                <h3 className="menu-card__title">{item.name}</h3>
                <p className="menu-card__desc">{item.description}</p>
              </div>

              <div className="menu-card__actions">
                {qtyInCart === 0 ? (
                  <button
                    type="button"
                    className="btn btn--primary btn--full btn--compact"
                    onClick={() => onAdd(item.id, item.name)}
                    aria-label={`Add ${item.name} to cart`}
                  >
                    + Add
                  </button>
                ) : (
                  <div className="stepper stepper--card" role="group" aria-label={`Quantity for ${item.name}`}>
                    <button
                      type="button"
                      className="stepper__btn"
                      onClick={() => onUpdateQuantity(item.id, qtyInCart - 1)}
                      aria-label={`Decrease quantity of ${item.name}`}
                    >
                      −
                    </button>
                    <span className="stepper__qty tabular" aria-live="polite">
                      {qtyInCart}
                    </span>
                    <button
                      type="button"
                      className="stepper__btn"
                      onClick={() => onAdd(item.id, item.name)}
                      disabled={atMax}
                      aria-label={`Increase quantity of ${item.name}`}
                    >
                      +
                    </button>
                  </div>
                )}
                {atMax && <p className="field-hint">Max {MAX_ITEM_QUANTITY} per item</p>}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
