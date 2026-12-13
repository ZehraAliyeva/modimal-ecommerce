import React from 'react';
import { Link } from 'react-router-dom';

function HeroSection() {
  return (
    <section className="hero-section">
      <div className="hero-overlay">
        <div className="hero-content">
          <h1 className="hero-title">
            Elegance In Simplicity,<br />
            Earth's Harmony
          </h1>
          <Link to="/shop-all" className="hero-btn">
            New In
          </Link>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;