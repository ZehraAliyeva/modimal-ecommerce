import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Heart } from 'lucide-react';
import axios from 'axios';
import { API_ORIGIN, getProductImages, hideBrokenImage } from '../utils/media';

function Modiweek() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeDay = (searchParams.get('day') || 'all').toLowerCase();

  const [days, setDays] = useState([]);
  const [products, setProducts] = useState([]);
  const [likedIds, setLikedIds] = useState(() => {
    try {
      const saved = localStorage.getItem('modimal_favorites');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    let active = true;

    const loadModiweek = async () => {
      try {
        const [mwRes, allRes] = await Promise.all([
          axios.get(`${API_ORIGIN}/api/collections/modiweek`).catch(() => null),
          axios.get(`${API_ORIGIN}/api/products`, { params: { limit: 100 } }).catch(() => null),
        ]);

        if (!active) return;

        const mwData = mwRes?.data?.data || mwRes?.data || {};
        const rawItems = Array.isArray(mwData?.collection?.items) ? mwData.collection.items : [];
        const rawMwProducts = Array.isArray(mwData?.products) ? mwData.products : [];
        const rawAllProducts = Array.isArray(allRes?.data?.data) ? allRes.data.data : [];

        const sourceProducts = rawMwProducts.length > 0 ? rawMwProducts : rawAllProducts;

        const dayTabs =
          rawItems.length > 0
            ? rawItems.map((item, i) => ({
                slug: (item.slug || item.name || `day-${i}`).toLowerCase(),
                name: item.name || `Day ${i + 1}`,
              }))
            : ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(
                (d) => ({
                  slug: d.toLowerCase(),
                  name: d,
                })
              );

        setDays(dayTabs);
        setProducts(
          sourceProducts.map((p) => ({
            ...p,
            imgSrc: getProductImages(p)[0] || '',
          }))
        );
      } catch (err) {
        console.error(err);
      }
    };

    loadModiweek();
    return () => {
      active = false;
    };
  }, []);

  const toggleLike = (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    const key = String(id);
    setLikedIds((prev) => {
      const next = prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key];
      try {
        localStorage.setItem('modimal_favorites', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const filteredProducts =
    activeDay === 'all'
      ? products
      : products.filter((p) => {
          const pDays = Array.isArray(p.modiweekDays)
            ? p.modiweekDays.map((d) => String(d).toLowerCase())
            : [];
          const pCols = Array.isArray(p.collections)
            ? p.collections.map((c) => String(c).toLowerCase())
            : [];
          return pDays.includes(activeDay) || pCols.includes(activeDay);
        });

  const listToShow = filteredProducts.length > 0 ? filteredProducts : products;

  return (
    <div data-page="modiweek">
      <div>
        <Link to="/">Home</Link>
        <span>/</span>
        <span>Modiweek</span>
      </div>

      <h1>Modiweek</h1>

      <div className="modiweek-days-bar">
        <button
          type="button"
          className={`modiweek-day-btn ${activeDay === 'all' ? 'active' : ''}`}
          onClick={() => setSearchParams({})}
        >
          All Days
        </button>
        {days.map((d, idx) => (
          <button
            key={d.slug || idx}
            type="button"
            className={`modiweek-day-btn ${activeDay === d.slug ? 'active' : ''}`}
            onClick={() => setSearchParams({ day: d.slug })}
          >
            {d.name}
          </button>
        ))}
      </div>

      <div className="modiweek-grid">
        {listToShow.map((p, idx) => {
          const id = p._id || p.id || idx;
          const liked = likedIds.includes(String(id));
          return (
            <article key={id}>
              <div>
                <Link to={`/product/${id}`}>
                  {p.imgSrc && (
                    <img src={p.imgSrc} alt={p.name} onError={hideBrokenImage} />
                  )}
                </Link>
                <button
                  type="button"
                  className={liked ? 'liked' : ''}
                  aria-pressed={liked}
                  onClick={(e) => toggleLike(e, id)}
                >
                  <Heart size={16} />
                </button>
              </div>
              <div>
                <Link to={`/product/${id}`}>{p.name}</Link>
                <p>{p.subtitle || p.category || 'Modiweek'}</p>
                <strong>${p.finalPrice ?? p.price}</strong>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export default Modiweek;