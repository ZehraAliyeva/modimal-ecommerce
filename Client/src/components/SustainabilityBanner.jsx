import React from 'react';
import { Link } from 'react-router-dom';

function SustainabilityBanner() {
  return (
    <section className="sustainability-hero-banner">
      <div className="sustainability-hero-content">
        <p className="sustainability-text">
          Stylish Sustainability In Clothing Promotes Eco-Friendly Choices For A Greater Future
        </p>
        <Link to="/sustainability" className="sustainability-hero-btn">
          Sustainability
        </Link>
      </div>
    </section>
  );
}

export default SustainabilityBanner;