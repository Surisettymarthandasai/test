import { useEffect, useState, type FormEvent } from "react";
import { hasBrowserAdminAccount } from "../api/browserDb";
import { ApiError, fetchAdminOrders, IS_BROWSER_DB } from "../api/client";
import type { OrderResponse } from "../types";
import { formatPickupTime, formatRupees } from "../utils/format";

export function AdminOrdersView() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [needsSetup, setNeedsSetup] = useState(false);
  const [credentials, setCredentials] = useState<{ username: string; password: string } | null>(null);
  const [orders, setOrders] = useState<OrderResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!IS_BROWSER_DB) return;
    void hasBrowserAdminAccount().then((exists) => setNeedsSetup(!exists));
  }, []);

  async function loadOrders(creds: { username: string; password: string }) {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAdminOrders(creds.username, creds.password);
      setOrders(data);
      setCredentials(creds);
      setNeedsSetup(false);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setCredentials(null);
        setOrders([]);
      }
      setError(err instanceof Error ? err.message : "Could not load orders.");
    } finally {
      setLoading(false);
    }
  }

  function handleLoginSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!username.trim() || !password) {
      setError("Enter both username and password.");
      return;
    }
    void loadOrders({ username: username.trim(), password });
  }

  function handleSignOut() {
    setCredentials(null);
    setOrders([]);
    setPassword("");
    setError(null);
  }

  if (!credentials) {
    return (
      <section className="panel admin-login" aria-labelledby="admin-login-heading">
        <p className="category-label">Owner portal</p>
        <h2 id="admin-login-heading" className="panel__title">
          {needsSetup ? "Create local owner login" : "Sign in to view pickup orders"}
        </h2>
        <p className="empty-state__hint">
          {needsSetup
            ? "Browser DB mode: pick a username and password for this browser. Stored only as a SHA-256 hash in IndexedDB."
            : "Credentials stay in memory only for this session and are never saved in localStorage."}
        </p>

        {error && (
          <div className="status-banner status-banner--error" role="alert">
            <p>{error}</p>
          </div>
        )}

        <form className="order-form" onSubmit={handleLoginSubmit}>
          <div className="form-group">
            <label htmlFor="admin-username" className="form-label">
              Username
            </label>
            <input
              id="admin-username"
              type="text"
              className="input-control"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoComplete="username"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="admin-password" className="form-label">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              className="input-control"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          <button type="submit" className="btn btn--primary btn--full" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </section>
    );
  }

  return (
    <section className="panel admin-board" aria-labelledby="admin-orders-heading">
      <div className="panel__header admin-board__header">
        <div>
          <p className="category-label">Owner portal</p>
          <h2 id="admin-orders-heading" className="panel__title">
            Submitted orders ({orders.length})
          </h2>
          <p className="field-hint">Sorted by pickup time</p>
        </div>
        <div className="admin-board__actions">
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => void loadOrders(credentials)}
            disabled={loading}
          >
            {loading ? "Refreshing…" : "Refresh"}
          </button>
          <button type="button" className="btn btn--secondary" onClick={handleSignOut}>
            Sign out
          </button>
        </div>
      </div>

      {error && (
        <div className="status-banner status-banner--error" role="alert">
          <p>{error}</p>
        </div>
      )}

      {orders.length === 0 ? (
        <div className="empty-state" role="status">
          <p className="empty-state__title">No orders yet</p>
          <p className="empty-state__hint">New pickup orders will appear here in pickup-time order.</p>
        </div>
      ) : (
        <ul className="admin-order-list">
          {orders.map((order) => (
            <li key={order.reference} className="admin-order-card">
              <div className="admin-order-card__top">
                <div>
                  <span className="reference-pill tabular">{order.reference}</span>
                  <h3 className="admin-order-card__customer">{order.customerName}</h3>
                  <p className="field-hint tabular">
                    {order.phone} · Pickup {formatPickupTime(order.pickupTime)}
                  </p>
                </div>
                <p className="admin-order-card__total tabular">{formatRupees(order.total)}</p>
              </div>
              <ul className="admin-order-card__items">
                {order.items.map((item) => (
                  <li key={`${order.reference}-${item.menuItemId}`} className="admin-order-card__item">
                    <span>
                      <strong className="tabular">{item.quantity}×</strong> {item.name}
                    </span>
                    <span className="tabular">{formatRupees(item.lineTotal)}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
