import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const API_URL = 'http://localhost:5000';

const getImg = (p) => {
  if (!p) return '';
  const raw = Array.isArray(p.images) && p.images.length > 0 ? p.images[0] : p.image;
  const url = typeof raw === 'string' ? raw : raw?.url;
  if (!url) return '';
  return url.startsWith('http')
    ? url
    : `${API_URL}${url.startsWith('/') ? '' : '/'}${url}`;
};

function SustainabilityMission() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    axios
      .get(`${API_URL}/api/products?limit=4`)
      .then((res) => {
        const list = Array.isArray(res.data)
          ? res.data
          : res.data?.data || res.data?.products || [];
        setProducts(list);
      })
      .catch(() => setProducts([]));
  }, []);

  const heroImg = getImg(products[0]);
  const sideImg = getImg(products[1]);

  return (
    <div data-page="sustainability">
      <section>
        {heroImg && <img src={heroImg} alt="Our Sustainability Mission" />}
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
        {sideImg && <img src={sideImg} alt="Ethical Atelier" />}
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