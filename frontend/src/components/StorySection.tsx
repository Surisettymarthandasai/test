const BAKE_SCHEDULE = [
  { time: "08:00", title: "Morning Loaves", detail: "Country sourdough, focaccia & seeded tin loaves out of the deck oven." },
  { time: "10:30", title: "Laminated Pastries", detail: "Fresh trays of butter croissants, cardamom knots & kouign-amann." },
  { time: "13:00", title: "Afternoon Cakes", detail: "Burnt Basque cheesecake, lemon olive oil & hazelnut gateau slices." },
];

export function StorySection() {
  return (
    <section id="our-craft" className="editorial-band" aria-labelledby="craft-heading">
      <div className="editorial-band__inner story-grid">
        <div className="story-copy">
          <p className="category-label">Our craft</p>
          <h2 id="craft-heading" className="section-title">
            Small-batch baking, timed for your pickup.
          </h2>
          <p className="section-lead">
            Every loaf begins with stone-milled flour, sea salt, and our wild levain fermented cold for 36 hours. We bake in three measured waves each day so your pickup box is packed warm — never sitting on a shelf since dawn.
          </p>
          <dl className="craft-stats">
            <div>
              <dt>Fermentation</dt>
              <dd className="tabular">36 hrs</dd>
            </div>
            <div>
              <dt>Cultured butter</dt>
              <dd className="tabular">84% fat</dd>
            </div>
            <div>
              <dt>Daily batches</dt>
              <dd className="tabular">3 waves</dd>
            </div>
          </dl>
        </div>

        <div className="schedule-card" aria-label="Daily oven schedule">
          <p className="schedule-card__title">Daily bake schedule</p>
          <ol className="schedule-list">
            {BAKE_SCHEDULE.map((slot) => (
              <li key={slot.time} className="schedule-row">
                <span className="schedule-row__time tabular">{slot.time}</span>
                <div>
                  <p className="schedule-row__title">{slot.title}</p>
                  <p className="schedule-row__detail">{slot.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
