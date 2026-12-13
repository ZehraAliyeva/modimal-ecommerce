import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

const API_URL = "http://localhost:5000";

const getImg = (p) => {
  if (!p) return "";
  const raw = Array.isArray(p.images) && p.images.length > 0 ? p.images[0] : p.image;
  const url = typeof raw === "string" ? raw : raw?.url;
  if (!url) return "";
  return url.startsWith("http")
    ? url
    : `${API_URL}${url.startsWith("/") ? "" : "/"}${url}`;
};

const MISSION_PILLARS = [
  {
    title: "Minimalism",
    text: "We Believe Less Is More. Our Thoughtfully Design Pieces Embrace Minimalism Ensuring That Garment Becomes A Versatile And Timeless Addition To Your Wardrobe. By Choosing Quality Over Quantity, We Encourage Conscious Consumption.",
  },
  {
    title: "Circular",
    text: "Embracing The Circular Economy, We Design With Longevity In Mind. Our Pieces Are Intended To Be Treasured For Years, Encouraging A Shift Away From Disposable Fashion. When You Invest In Our Clothing, You’re Investing In A More Sustainable Future.",
  },
  {
    title: "Ethical",
    text: "Every Stitch Tells A Story. Our Garments Are Meticulously Crafted By Skilled Artisans Who Share Our Values Of Ethical And Fair Labor Practices. This Dedication To Craftsmanship Not Only Ensures Exceptional Quality But Also Supports A Network Of Talented Individuals.",
  },
  {
    title: "Transparency",
    text: "We Value Openness And Transparency. We’re On A Journey To Continuously Improve Our Practices, And We’re Committed To Sharing Our Progress With You. From Sourcing To Production, We Want You To Know The Story Behind Each Piece You Wear. We Are Updating All Information Every Six Months.",
  },
  {
    title: "Eco - Friendly Materials",
    text: "We Are Dedicated To Reducing Our Environmental Impact. Our Clothing Is Made Using Sustainable Materials, Carefully Sourced To Minimize Harm To The Planet. From Organic Fabrics To Innovative Recycled Materials, We Aim To Leave A Lighter Footprint.",
  },
  {
    title: "Community And Empowerment",
    text: "Our Brand Is A Part Of A Community That Shares A Vision For A Better World. Through Collaborations And Initiatives, We Aim To Inspire And Empower Individuals To Make Conscious Choices And Contribute To Positive Change.",
  },
];

function Sustainability() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    let active = true;
    axios
      .get(`${API_URL}/api/products?limit=12`)
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res.data)
          ? res.data
          : res.data?.data || res.data?.products || [];
        setProducts(list);
      })
      .catch(() => {
        if (active) setProducts([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const imgs = products.map(getImg).filter(Boolean);

  return (
    <div data-page="sustainability-mission">
      {/* Breadcrumb */}
      <div className="sustain-breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/sustainability">Sustainability</Link>
        <span>/</span>
        <span>Mission</span>
      </div>

      {/* Hero Banner */}
      <section className="sustain-hero">
        {imgs[0] && <img src={imgs[0]} alt="Elegance In Simplicity" />}
        <h1>Elegance In Simplicity, Earth’s Harmony</h1>
      </section>

      {/* Sustainability At Modimal */}
      <section className="sustain-mission-section">
        <h2>Sustainability At Modimal</h2>
        <p className="sustain-lead">
          At Modimal, Sustainability Is At The Heart Of Everything We Do. Our Brand Identity, Characterized By Its Simplicity And Elegance, Is A Reflection Of Our Commitment To A More Sustainable Future.
        </p>

        <h3>Our Mission, The Modimal Six:</h3>
        <div className="sustain-six-grid">
          {MISSION_PILLARS.map((item) => (
            <div key={item.title} className="sustain-pillar-card">
              <h4>{item.title}</h4>
              <p>{item.text}</p>
            </div>
          ))}
        </div>

        <p className="sustain-closing">
          Guided By Our Core Missions, We Intertwine Sustainability Into Every Thread Of Our Brand, From Thoughtfully Sourced Materials And Innovative Manufacturing Process To Nurturing Product Longevity And Embracing Eco-Friendly Packaging – All Harmonizing To Create A More Meaningful And Responsible Approach To Fashion.
        </p>
      </section>

      {/* Materials, Packaging, Product Caring */}
      <section className="sustain-features-grid">
        <div className="sustain-feature-col">
          <div className="sustain-feature-item">
            {imgs[1] && <img src={imgs[1]} alt="Materials" />}
            <Link to="/sustainability-materials">Materials</Link>
          </div>
          <div className="sustain-feature-item">
            {imgs[2] && <img src={imgs[2]} alt="Packaging" />}
            <Link to="/sustainability-materials">Packaging</Link>
          </div>
        </div>
        <div className="sustain-feature-item sustain-feature-tall">
          {imgs[3] && <img src={imgs[3]} alt="Product Caring" />}
          <Link to="/sustainability-materials">Product Caring</Link>
        </div>
      </section>

      {/* Quote & People Beyond Us */}
      <section className="sustain-people-section">
        <blockquote>
          “With Every Step, Our Quest For Sustainability Is Fortified By Our Trusted Suppliers, United In Our Shared Dedication To Ethical Craftsmanship And A More Conscious Future.”
        </blockquote>

        <h3>People Beyond Us</h3>
        <div className="sustain-people-strip">
          {imgs.slice(0, 7).map((src, i) => (
            <img key={i} src={src} alt={`Modimal Atelier ${i + 1}`} />
          ))}
        </div>
        <Link to="/sustainability-materials" className="sustain-suppliers-link">
          Our Suppliers
        </Link>

        <p className="sustain-statement">
          With Modimal, You’re Not Just Wearing Fashion – You’re Making A Statement. A Statement That Elegance And Sustainability Can Coexist, Shaping A More Responsible And Beautiful Future For Us All.
        </p>
      </section>
    </div>
  );
}

export default Sustainability;