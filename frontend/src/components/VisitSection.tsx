export function VisitSection() {
  return (
    <section id="visit" className="editorial-band editorial-band--tinted" aria-labelledby="visit-heading">
      <div className="editorial-band__inner visit-grid">
        <div>
          <p className="category-label">Visit &amp; pickup</p>
          <h2 id="visit-heading" className="section-title">
            Skip the queue at the counter.
          </h2>
          <p className="section-lead">
            Order online, show your <strong className="tabular">CC-xxxx</strong> reference number at the dedicated pickup window, and pay by card or UPI when you collect your box.
          </p>
        </div>

        <dl className="visit-details">
          <div className="visit-card">
            <dt>Pickup hours</dt>
            <dd className="tabular">Daily · 08:00 – 20:00 IST</dd>
            <span className="field-hint">Orders placed online can be scheduled today or any future date.</span>
          </div>
          <div className="visit-card">
            <dt>Bakery counter</dt>
            <dd>14 Banyan Lane, Indiranagar</dd>
            <span className="field-hint">Bengaluru · Express pickup shelf by the main entrance (demo address).</span>
          </div>
          <div className="visit-card">
            <dt>Questions</dt>
            <dd className="tabular">+91 98450 00123</dd>
            <span className="field-hint">Call for whole-cake inquiries or allergen notes (demo line).</span>
          </div>
        </dl>
      </div>
    </section>
  );
}
