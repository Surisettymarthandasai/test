import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { ApiError, fetchMenu, IS_BROWSER_DB, submitOrder } from "./api/client";
import { AdminOrdersView } from "./components/AdminOrdersView";
import { CartSection } from "./components/CartSection";
import { ConfirmationView } from "./components/ConfirmationView";
import { FilterBar } from "./components/FilterBar";
import { MenuSection } from "./components/MenuSection";
import { OrderForm } from "./components/OrderForm";
import { SiteFooter } from "./components/SiteFooter";
import { StorySection } from "./components/StorySection";
import { VisitSection } from "./components/VisitSection";
import { useCart } from "./hooks/useCart";
import type {
  CategoryFilter,
  MenuItem,
  OrderFormErrors,
  OrderFormValues,
  OrderResponse,
} from "./types";
import { formatRupees, getDefaultPickupValue } from "./utils/format";
import { HERO_IMAGE } from "./utils/menuMedia";
import { filterMenuItems, validateOrderForm } from "./utils/validation";

type ActiveView = "customer" | "admin";

function initialFormValues(): OrderFormValues {
  return {
    customerName: "",
    phone: "",
    pickupTime: getDefaultPickupValue(),
  };
}

export function App() {
  const [activeView, setActiveView] = useState<ActiveView>("customer");
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [menuLoading, setMenuLoading] = useState(true);
  const [menuError, setMenuError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [formValues, setFormValues] = useState<OrderFormValues>(initialFormValues);
  const [formErrors, setFormErrors] = useState<OrderFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderResponse | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const idempotencyKeyRef = useRef<string>(crypto.randomUUID());
  const toastTimerRef = useRef<number | null>(null);
  const cart = useCart(menuItems);

  async function loadMenu(signal?: AbortSignal) {
    setMenuLoading(true);
    setMenuError(null);
    try {
      const data = await fetchMenu(signal);
      setMenuItems(data);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setMenuError(err instanceof Error ? err.message : "Could not load the menu.");
    } finally {
      setMenuLoading(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    void loadMenu(controller.signal);
    return () => controller.abort();
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const filteredMenu = useMemo(
    () => filterMenuItems(menuItems, selectedCategory, searchQuery),
    [menuItems, selectedCategory, searchQuery]
  );

  function showToast(message: string) {
    setToastMessage(message);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2200);
  }

  function handleAddToCart(menuItemId: number, itemName: string) {
    cart.addItem(menuItemId);
    showToast(`Added ${itemName} to cart`);
  }

  function handleFieldChange(field: keyof OrderFormValues, value: string) {
    setFormValues((prev) => ({ ...prev, [field]: value }));
    setFormErrors((prev) => ({ ...prev, [field]: undefined }));
    setSubmitError(null);
  }

  async function handleOrderSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const validationErrors = validateOrderForm(formValues, cart.totals.itemCount);
    if (Object.keys(validationErrors).length > 0) {
      setFormErrors(validationErrors);
      setSubmitError(null);
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    setFormErrors({});

    try {
      const order = await submitOrder(formValues, cart.entries, idempotencyKeyRef.current);
      setConfirmedOrder(order);
      cart.clearCart();
      setFormValues(initialFormValues());
      idempotencyKeyRef.current = crypto.randomUUID();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      if (err instanceof ApiError) {
        setFormErrors(err.fieldErrors);
        setSubmitError(err.message);
      } else {
        setSubmitError("Network error while placing your order. Your cart and details are still saved.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  function handleNavigateHome() {
    setActiveView("customer");
    setConfirmedOrder(null);
  }

  function scrollToSection(id: string) {
    if (activeView !== "customer" || confirmedOrder) {
      setActiveView("customer");
      setConfirmedOrder(null);
      window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 40);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  }

  const showMobileBar = activeView === "customer" && !confirmedOrder && cart.totals.itemCount > 0;

  return (
    <>
      <header className="site-header no-print">
        <div className="site-header__inner">
          <a
            href="#top"
            className="brand"
            onClick={(event) => {
              event.preventDefault();
              handleNavigateHome();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            <span className="brand__title">Crumb &amp; Crust</span>
            <span className="brand__subtitle">Artisan Pickup Bakery</span>
          </a>

          <nav className="header-nav" aria-label="Primary navigation">
            <button type="button" className="header-link" onClick={() => scrollToSection("menu")}>
              Menu
            </button>
            <button type="button" className="header-link" onClick={() => scrollToSection("our-craft")}>
              Our Craft
            </button>
            <button type="button" className="header-link" onClick={() => scrollToSection("visit")}>
              Visit
            </button>
          </nav>

          <div className="header-actions">
            {activeView === "customer" && !confirmedOrder && (
              <button
                type="button"
                className="header-cart-btn"
                onClick={() => scrollToSection("checkout-section")}
                aria-label={`View cart with ${cart.totals.itemCount} items`}
              >
                Cart
                <span className="header-cart-badge tabular">{cart.totals.itemCount}</span>
              </button>
            )}
            <button
              type="button"
              className="nav-toggle"
              onClick={() => setActiveView((view) => (view === "customer" ? "admin" : "customer"))}
            >
              {activeView === "customer" ? "Owner portal" : "Back to menu"}
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {activeView === "admin" ? (
          <div className="page-shell">
            <AdminOrdersView />
          </div>
        ) : confirmedOrder ? (
          <div className="page-shell">
            <ConfirmationView order={confirmedOrder} onStartNewOrder={handleNavigateHome} />
          </div>
        ) : (
          <>
            <section className="hero-band" aria-label="Bakery introduction">
              <div className="hero-band__inner">
                <div className="hero-copy">
                  <p className="category-label">Indiranagar · Daily Pickup 08:00–20:00</p>
                  <h1 className="hero__title">Fresh from the oven, ready when you arrive.</h1>
                  <p className="hero__lead">
                    Browse our 36-hour sourdough loaves, cultured-butter pastries, and small-batch cakes. Reserve your pickup box in seconds and pay at the counter.
                  </p>
                  <div className="hero-cta-row">
                    <button
                      type="button"
                      className="btn btn--primary"
                      onClick={() => scrollToSection("menu")}
                    >
                      Order for pickup
                    </button>
                    <button
                      type="button"
                      className="btn btn--secondary"
                      onClick={() => scrollToSection("our-craft")}
                    >
                      Our bake schedule
                    </button>
                  </div>
                </div>

                <div className="hero-media">
                  <img
                    src={HERO_IMAGE.src}
                    alt={HERO_IMAGE.alt}
                    width={960}
                    height={540}
                    className="hero-media__img"
                  />
                </div>
              </div>
            </section>

            <section className="highlights-strip" aria-label="Pickup highlights">
              <div className="highlights-strip__inner">
                <div className="highlight-item">
                  <span className="highlight-item__title">Baked in 3 daily waves</span>
                  <span className="highlight-item__desc">Morning loaves, laminated pastries &amp; afternoon cakes</span>
                </div>
                <div className="highlight-item">
                  <span className="highlight-item__title">Express pickup shelf</span>
                  <span className="highlight-item__desc">Show your CC-xxxx reference and skip the queue</span>
                </div>
                <div className="highlight-item">
                  <span className="highlight-item__title">Pay at the counter</span>
                  <span className="highlight-item__desc">No advance payment needed — UPI or card on pickup</span>
                </div>
              </div>
            </section>

            <div id="menu" className="page-shell">
              <div className="section-header">
                <div>
                  <p className="category-label">Today&apos;s menu</p>
                  <h2 className="section-title">Choose your bakes</h2>
                </div>
              </div>

              <div className="order-layout">
                <section aria-label="Bakery menu">
                  <FilterBar
                    selectedCategory={selectedCategory}
                    searchQuery={searchQuery}
                    onSelectCategory={setSelectedCategory}
                    onSearchChange={setSearchQuery}
                  />
                  <MenuSection
                    items={filteredMenu}
                    quantityById={cart.quantityById}
                    loading={menuLoading}
                    error={menuError}
                    onRetry={() => void loadMenu()}
                    onAdd={handleAddToCart}
                    onUpdateQuantity={cart.updateQuantity}
                  />
                </section>

                <aside id="checkout-section" className="checkout-column" aria-label="Cart and pickup form">
                  <CartSection
                    lines={cart.lines}
                    totals={cart.totals}
                    onUpdateQuantity={cart.updateQuantity}
                    onRemove={cart.removeItem}
                  />
                  <OrderForm
                    values={formValues}
                    errors={formErrors}
                    submitError={submitError}
                    cartIsEmpty={cart.totals.itemCount === 0}
                    submitting={submitting}
                    onChange={handleFieldChange}
                    onSubmit={handleOrderSubmit}
                  />
                </aside>
              </div>
            </div>

            <StorySection />
            <VisitSection />
          </>
        )}
      </main>

      {toastMessage && (
        <div className="toast no-print" role="status" aria-live="polite">
          {toastMessage}
        </div>
      )}

      {showMobileBar && (
        <div className="mobile-cart-bar no-print" role="region" aria-label="Cart summary">
          <div className="mobile-cart-bar__summary">
            <span className="mobile-cart-bar__count tabular">
              {cart.totals.itemCount} {cart.totals.itemCount === 1 ? "item" : "items"} in cart
            </span>
            <span className="mobile-cart-bar__total tabular">{formatRupees(cart.totals.total)}</span>
          </div>
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => scrollToSection("checkout-section")}
          >
            View cart
          </button>
        </div>
      )}

      <SiteFooter
        isBrowserDb={IS_BROWSER_DB}
        onNavigateAdmin={() => {
          setActiveView("admin");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onNavigateHome={handleNavigateHome}
      />
    </>
  );
}
