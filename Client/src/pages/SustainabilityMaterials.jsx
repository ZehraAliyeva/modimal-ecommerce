import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const API_URL = 'http://localhost:5000';

const getImg = (p) => {
  if (!p) return '';
  const raw = Array.isArray(p.images) && p.images.length > 0 ? p.images[0] : p.image;
  const url = typeof raw === 'string' ? raw : raw?.url;
  if (!url) return '';
  return url.startsWith('http') ? url : `${API_URL}${url.startsWith('/') ? '' : '/'}${url}`;
};

function SustainabilityMaterials() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    axios.get(`${API_URL}/api/products?limit=8`)
      .then(res => {
        const list = Array.isArray(res.data) ? res.data : (res.data?.data || res.data?.products || []);
        setProducts(list);
      })
      .catch(() => setProducts([]));
  }, []);

  const imgs = products.map(getImg).filter(Boolean);

  return (
    <div data-page="sustainability-materials">
      {/* Breadcrumb */}
      <div>
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/sustainability">Sustainability</Link>
        <span>/</span>
        <span>Materials</span>
      </div>

      {/* Header */}
      <section>
        <h1>Sustainably Sourced Materials</h1>
        <p>
          At Modimal, We Believe In Investing In The Now To Design For The Future. That’s Why We Are Committed To Sourcing Quality Materials That Will Have Less Impact On The Environment.
        </p>
        <p>
          So Far In 2022, 92% Of The Base Fabrics In Our Collection Are More Sustainably Sourced. Our Goal Is To Use Only 100% Sustainably Sourced Materials By 2025.
        </p>
        <p>
          There Are Five Kinds Of Fabrics In Our Collections That Are Organic And Responsible Sourced, And We Highlight These So You Can Make Considered Choices When You Shop.
        </p>
      </section>

      {/* 5 Material Zigzag (Cotton, Wool, Linen, Silk, Cashmere) */}
      <section>
        {/* 1. Cotton */}
        <article>
          {imgs[0] && <img src={imgs[0]} alt="Cotton" />}
          <div>
            <h3>Cotton</h3>
            <p>
              We Source Certified Organic Cotton, Which Is Grown Without The Use Of Pesticides Or Synthetic Fertilizers And Requires Less Irrigation As It Relies Mainly On Rainwater.
            </p>
            <p>(1). Avoiding Harmful Pesticides Preserves Soil Biodiversity And Protects The Health Of Surrounding Communities.</p>
            <p>(2). Our Organic Cotton Fabrics Are Made Using Organic Cotton Yarns That Are Certified By The Global Organic Textile Standard (GOTS)</p>
          </div>
        </article>

        {/* 2. Wool */}
        <article>
          <div>
            <h3>Wool</h3>
            <p>
              Wool Is A Natural Fiber With Added Performance Attributes Such As Temperature Regulation, Durability, And Natural Water Repellency. Considered A Circular Product By Nature, Wool Can Be Recycled Or Biodegraded Easily. Animal Welfare Is Extremely Important To Us, And Therefore We Only Source Mulesing-Free Wool From Producers That Follow Humane And Eco-Friendly Processes Aligned With Our Animal Welfare Guidelines.
            </p>
          </div>
          {imgs[1] && <img src={imgs[1]} alt="Wool" />}
        </article>

        {/* 3. Linen */}
        <article>
          {imgs[2] && <img src={imgs[2]} alt="Linen" />}
          <div>
            <h3>Linen</h3>
            <p>
              Found Throughout Our Collections, Linen Is A Sustainable Fiber Made From The Flax Plant. Flax Is Naturally Pest Resistant That Requires Less Pesticides, Water And Energy To Produce Compared To Cotton And Polyester. Flax Aids In Sequestering Carbon Into The Soil, Which Removes Carbon Dioxide From The Atmosphere And Is Beneficial For Improving Soil Health.
            </p>
          </div>
        </article>

        {/* 4. Silk */}
        <article>
          <div>
            <h3>Silk</h3>
            <p>
              Organic Silk Is A More Responsible Alternative To Making Conventional Silk Through Traditional Methods. The Silkworms Are Fed Mulberry Tree Leaves From Organic Agriculture That Uses No Pesticides Or Harmful Chemicals And Resulting In A Lustrous Fabric That Is Gentle On Both You And Environment. This Responsibly Sourced Material Epitomizes Our Dedication To Creating Exquisite Clothing With A Conscience.
            </p>
          </div>
          {imgs[3] && <img src={imgs[3]} alt="Silk" />}
        </article>

        {/* 5. Cashmere */}
        <article>
          {imgs[4] && <img src={imgs[4]} alt="Cashmere" />}
          <div>
            <h3>Cashmere</h3>
            <p>
              We’re Proud To Source Our Cashmere Through The Good Cashmere Standard By The Aid By Trade Foundation (AbTF). This Independent Standard Works To Source Traceable, Sustainably Certified Cashmere That Cares For The Wellbeing Of Cashmere Goats, Protects The Environment And Supports The Herders That Produce It.
            </p>
          </div>
        </article>
      </section>

      {/* Bottom Note */}
      <section>
        <p>
          We Are Continually Exploring More Sustainable Alternatives That Offer The Same Quality And Performance. We Will Soon Add New Fabrics In To Our Collections Which Are Recycling And Repurposing. By Giving A New Life To Leftover Fabrics Through Recycling And Repurposing, We Can Reduce Our Demand On The Planet’s Limited Natural Resources. Recycled Fabrics Are Made Using The Waste From Both The Pre- And Post-Consumer Stage Of A Product’s Life.
        </p>
        <p>
          We Track Our Material Usage And Progress Annually As Part Of Textile Exchange’s Corporate Fibers And Materials Benchmark, View Our Latest Report <Link to="/sustainability">Here.</Link>
        </p>
      </section>
    </div>
  );
}

export default SustainabilityMaterials;