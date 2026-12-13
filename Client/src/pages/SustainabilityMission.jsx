import React from 'react';
import { Link } from 'react-router-dom';

function SustainabilityMission() {
  return (
    <div data-page="sustainability">
      <section>
        <img
          src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=1600&auto=format&fit=crop"
          alt="Our Sustainability Mission"
        />
        <div>
          <h1>Our Mission</h1>
          <p>Slow fashion, ethical craftsmanship, and complete transparency from fiber to finished garment.</p>
        </div>
      </section>

      <section>
        <div>
          <h2>Designing With Purpose</h2>
          <p>
            At Modimal, sustainability is not an afterthought—it is the foundation of our design philosophy.
            We produce in small, intentional batches to eliminate overproduction and textile waste.
          </p>
          <p>
            Every partner atelier is independently audited for fair living wages, safe working conditions,
            and renewable energy practices.
          </p>
          <div>
            <Link to="/sustainability/materials">Explore Materials</Link>
            <Link to="/sustainability">Back to Overview</Link>
          </div>
        </div>
        <img
          src="https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=1000&auto=format&fit=crop"
          alt="Ethical Atelier"
        />
      </section>

      <section>
        <h2>“Elegance In Simplicity, Earth’s Harmony”</h2>
        <p>Join us in building a thoughtful, circular future for modern women’s clothing.</p>
        <div>
          <Link to="/shop-all">Explore Collection</Link>
        </div>
      </section>
    </div>
  );
}

export default SustainabilityMission;