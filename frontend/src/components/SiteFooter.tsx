interface SiteFooterProps {
  isBrowserDb: boolean;
  onNavigateAdmin: () => void;
  onNavigateHome: () => void;
}

export function SiteFooter({ isBrowserDb, onNavigateAdmin, onNavigateHome }: SiteFooterProps) {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="footer-brand">
          <span className="brand__title">Crumb &amp; Crust</span>
          <p className="footer-brand__copy">
            Artisan sourdough, laminated pastries, and small-batch cakes baked daily for easy pickup.
          </p>
        </div>

        <div className="footer-col">
          <p className="footer-col__heading">Explore</p>
          <ul className="footer-links">
            <li><a href="#menu" onClick={onNavigateHome}>Order Menu</a></li>
            <li><a href="#our-craft" onClick={onNavigateHome}>Our Craft</a></li>
            <li><a href="#visit" onClick={onNavigateHome}>Visit &amp; Hours</a></li>
            <li>
              <button type="button" className="footer-link-btn" onClick={onNavigateAdmin}>
                Owner Portal
              </button>
            </li>
          </ul>
        </div>

        <div className="footer-col">
          <p className="footer-col__heading">Pickup Counter</p>
          <p className="footer-meta tabular">Daily · 08:00–20:00 IST</p>
          <p className="footer-meta">14 Banyan Lane, Indiranagar</p>
          <p className="footer-meta">Pay at counter on collection</p>
        </div>
      </div>

      <div className="site-footer__bottom">
        <span>
          © 2026 Crumb &amp; Crust Bakery{isBrowserDb ? " · Demo Browser DB (IndexedDB)" : ""}
        </span>
        <span>Built by Marthanda Sai</span>
      </div>
    </footer>
  );
}
