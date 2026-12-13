import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import axios from 'axios';
import { API_ORIGIN, getProductImages, hideBrokenImage } from '../utils/media';

const HERO_IMG = '/hero.jpg';
const SUSTAINABILITY_IMG = '/Sustainability.jpg';
const FOLLOW_US_IMGS = [
  encodeURI('/Frame 427319383.jpg'),
  encodeURI('/Frame 427319385.jpg'),
  encodeURI('/Frame 427319387.jpg'),
  encodeURI('/Frame 427319394.jpg'),
  encodeURI('/Frame 427319383.jpg'),
];

function extractList(payload) {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload.data)) return payload.data;
  if (Array.isArray(payload.data?.data)) return payload.data.data;
  if (Array.isArray(payload.data?.products)) return payload.data.products;
  if (Array.isArray(payload.products)) return payload.products;
  return [];
}

function Home() {
  const [bestSellers, setBestSellers] = useState([]);
  const [collectionCards, setCollectionCards] = useState([]);
  const [modiweekDays, setModiweekDays] = useState([]);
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

    const loadHome = async () => {
      try {
        const [prodRes, catRes, mwRes] = await Promise.all([
          axios.get(`${API_ORIGIN}/api/products`, { params: { limit: 100 } }).catch(() => null),
          axios.get(`${API_ORIGIN}/api/categories`).catch(() => null),
          axios.get(`${API_ORIGIN}/api/collections/modiweek`).catch(() => null),
        ]);

        if (!active) return;

        const products = extractList(prodRes?.data).map((p) => ({
          ...p,
          imgSrc: getProductImages(p)[0] || '',
        }));

        const categories = extractList(catRes?.data);

        const bestList = products.filter((p) => p.isBestSeller === true);
        setBestSellers((bestList.length >= 3 ? bestList : products).slice(0, 3));

        const usedImgs = new Set();
        const cats = categories.slice(0, 4).map((cat, idx) => {
          const slug = cat.slug || '';
          const matched = products.find((p) => {
            const pCat = typeof p.category === 'string' ? p.category : p.category?.slug || '';
            return pCat === slug && p.imgSrc && !usedImgs.has(p.imgSrc);
          });
          const fallback =
            products.find((p) => p.imgSrc && !usedImgs.has(p.imgSrc)) ||
            products[idx % Math.max(products.length, 1)];
          const chosen = matched?.imgSrc || fallback?.imgSrc || '';
          if (chosen) usedImgs.add(chosen);

          return {
            ...cat,
            slug,
            imgSrc: chosen,
          };
        });
        setCollectionCards(cats);

        const mwData = mwRes?.data?.data || mwRes?.data || {};
        const mwItems = Array.isArray(mwData?.collection?.items) ? mwData.collection.items : [];
        const mwProducts = Array.isArray(mwData?.products)
          ? mwData.products.map((p) => ({ ...p, imgSrc: getProductImages(p)[0] || '' }))
          : [];
        const pool = mwProducts.length >= 5 ? mwProducts : products;
        const defaultDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];

        const builtDays = defaultDays.map((dayName, i) => {
          const item = mwItems[i];
          const prod = pool[i % Math.max(pool.length, 1)];
          return {
            id: item?._id || prod?._id || `mw-${i}`,
            day: item?.name || dayName,
            slug: item?.slug || dayName.toLowerCase(),
            imgSrc: prod?.imgSrc || '',
          };
        });
        setModiweekDays(builtDays);
      } catch (err) {
        console.error(err);
      }
    };

    loadHome();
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

  return (
    <div data-page="home">
      <section>
        <Link to="/shop-all?collection=new-in" className="banner-full-link">
          <img src={HERO_IMG} alt="Elegance In Simplicity, Earth’s Harmony" onError={hideBrokenImage} />
        </Link>
      </section>

      {bestSellers.length > 0 && (
        <section>
          <div>
            <h2>Best Sellers</h2>
            <Link to="/shop-all?collection=best-seller">View All</Link>
          </div>
          <div>
            {bestSellers.map((p, idx) => {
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
                    <div>
                      <Link to={`/product/${id}`}>{p.name}</Link>
                      <p>{p.subtitle || p.category || 'Collection'}</p>
                    </div>
                    <strong>${p.finalPrice ?? p.price}</strong>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {collectionCards.length > 0 && (
        <section>
          <h2>Collection</h2>
          <div>
            <div>
              {collectionCards[0] && (
                <Link to={`/shop-all?category=${collectionCards[0].slug}`}>
                  {collectionCards[0].imgSrc && (
                    <img
                      src={collectionCards[0].imgSrc}
                      alt={collectionCards[0].name}
                      onError={hideBrokenImage}
                    />
                  )}
                  <span>{collectionCards[0].name}</span>
                </Link>
              )}
              {collectionCards[1] && (
                <Link to={`/shop-all?category=${collectionCards[1].slug}`}>
                  {collectionCards[1].imgSrc && (
                    <img
                      src={collectionCards[1].imgSrc}
                      alt={collectionCards[1].name}
                      onError={hideBrokenImage}
                    />
                  )}
                  <span>{collectionCards[1].name}</span>
                </Link>
              )}
            </div>
            <div>
              {collectionCards[2] && (
                <Link to={`/shop-all?category=${collectionCards[2].slug}`}>
                  {collectionCards[2].imgSrc && (
                    <img
                      src={collectionCards[2].imgSrc}
                      alt={collectionCards[2].name}
                      onError={hideBrokenImage}
                    />
                  )}
                  <span>{collectionCards[2].name}</span>
                </Link>
              )}
              {collectionCards[3] && (
                <Link to={`/shop-all?category=${collectionCards[3].slug}`}>
                  {collectionCards[3].imgSrc && (
                    <img
                      src={collectionCards[3].imgSrc}
                      alt={collectionCards[3].name}
                      onError={hideBrokenImage}
                    />
                  )}
                  <span>{collectionCards[3].name}</span>
                </Link>
              )}
            </div>
          </div>
        </section>
      )}

      {modiweekDays.length > 0 && (
        <section>
          <h2>Modiweek</h2>
          <div>
            {modiweekDays.map((item, idx) => {
              const liked = likedIds.includes(String(item.id));
              return (
                <article key={item.id || idx}>
                  <div>
                    <Link to={`/modiweek?day=${item.slug}`}>
                      {item.imgSrc && (
                        <img src={item.imgSrc} alt={item.day} onError={hideBrokenImage} />
                      )}
                    </Link>
                    <button
                      type="button"
                      className={liked ? 'liked' : ''}
                      aria-pressed={liked}
                      onClick={(e) => toggleLike(e, item.id)}
                    >
                      <Heart size={15} />
                    </button>
                  </div>
                  <Link to={`/modiweek?day=${item.slug}`}>{item.day}</Link>
                </article>
              );
            })}
          </div>
        </section>
      )}

      <section>
        <Link to="/sustainability" className="banner-full-link">
          <img src={SUSTAINABILITY_IMG} alt="Sustainability" onError={hideBrokenImage} />
        </Link>
      </section>

      <section>
        <h2>Follow Us @Modimal</h2>
        <div>
          {FOLLOW_US_IMGS.map((src, i) => (
            <Link key={i} to="/shop-all">
              <img src={src} alt={`Modimal Look ${i + 1}`} onError={hideBrokenImage} />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Home;