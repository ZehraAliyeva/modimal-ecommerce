import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Heart } from "lucide-react";
import axios from "axios";
import { toggleWishlist } from "../store/slices/wishlistSlice";
import { getServerImage } from "../services/api";

function PlusSize() {
  const dispatch = useDispatch();
  const wishlistItems = useSelector((state) => state.wishlist?.items || []);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hoveredId, setHoveredId] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);

    axios
      .get("http://localhost:5000/api/products", {
        params: { collection: "plus-size" },
      })
      .then((res) => {
        if (!active) return;
        const list = res.data?.data || res.data?.products || [];
        if (list.length > 0) {
          setProducts(list);
          setLoading(false);
        } else {
          axios
            .get("http://localhost:5000/api/products", {
              params: { size: "L,XL" },
            })
            .then((r) => {
              if (!active) return;
              setProducts(r.data?.data || r.data?.products || []);
            })
            .finally(() => {
              if (active) setLoading(false);
            });
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div data-page="plus-size" className="page-container">
      <h2 className="section-title">Plus Size Collection</h2>

      {loading ? (
        <p>Loading...</p>
      ) : products.length === 0 ? (
        <p>No products found in Plus Size collection.</p>
      ) : (
        <div className="products-grid">
          {products.map((product, idx) => {
            const id = product._id || product.id || idx;
            const imgs = Array.isArray(product.images) ? product.images : [];
            const rawFirst = imgs[0] || product.image;
            const rawSecond = imgs[1] || rawFirst;

            const firstUrl = getServerImage(
              typeof rawFirst === "string" ? rawFirst : rawFirst?.url
            );
            const secondUrl = getServerImage(
              typeof rawSecond === "string" ? rawSecond : rawSecond?.url
            );

            const isSaved = wishlistItems.some((w) => (w._id || w.id) === id);
            const displayUrl = hoveredId === id ? secondUrl : firstUrl;

            return (
              <article
                key={id}
                className="product-card"
                onMouseEnter={() => setHoveredId(id)}
                onMouseLeave={() => setHoveredId(null)}
              >
                <div className="card-image-box">
                  <Link to={`/product/${id}`}>
                    {displayUrl && (
                      <img src={displayUrl} alt={product.name} />
                    )}
                  </Link>
                  <button
                    type="button"
                    aria-label="Toggle wishlist"
                    aria-pressed={isSaved}
                    className={
                      isSaved ? "wishlist-btn saved liked" : "wishlist-btn"
                    }
                    onClick={() => dispatch(toggleWishlist(product))}
                  >
                    <Heart size={16} />
                  </button>
                </div>
                <div className="card-info">
                  <Link to={`/product/${id}`} className="card-name">
                    {product.name}
                  </Link>
                  <p className="card-price">
                    ${Number(product.finalPrice ?? product.price ?? 0).toFixed(2)}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default PlusSize;