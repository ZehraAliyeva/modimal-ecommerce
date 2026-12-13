import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Heart } from "lucide-react";
import axios from "axios";
import { toggleWishlist } from "../store/slices/wishlistSlice";

function PlusSize() {
  const dispatch = useDispatch();
  const wishlistItems = useSelector((state) => state.wishlist?.items || []);
  const [products, setProducts] = useState([]);

  function resolveImg(raw) {
    if (!raw) return "https://via.placeholder.com/400x500?text=Modimal";
    const path = typeof raw === "string" ? raw : raw.url;
    if (!path) return "https://via.placeholder.com/400x500?text=Modimal";
    return path.startsWith("http")
      ? path
      : `http://localhost:5000${path.startsWith("/") ? "" : "/"}${path}`;
  }

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/products", {
        params: { collection: "plus-size" },
      })
      .then((res) => {
        const list = res.data?.data || res.data?.products || [];
        if (list.length > 0) {
          setProducts(list);
        } else {
          axios
            .get("http://localhost:5000/api/products", { params: { size: "L,XL" } })
            .then((r) => setProducts(r.data?.data || r.data?.products || []));
        }
      })
      .catch((err) => console.error(err));
  }, []);

  return (
    <div data-page="plus-size" className="page-container">
      <h2 className="section-title">Plus Size Collection</h2>
      <div className="products-grid">
        {products.map((product, idx) => {
          const id = product._id || product.id || idx;
          const img = Array.isArray(product.images) ? product.images[0] : product.image;
          const isSaved = wishlistItems.some((w) => (w._id || w.id) === id);

          return (
            <article key={id} className="product-card">
              <div className="card-image-box">
                <Link to={`/product/${id}`}>
                  <img src={resolveImg(img)} alt={product.name} />
                </Link>
                <button
                  type="button"
                  aria-label="Toggle wishlist"
                  aria-pressed={isSaved}
                  className={isSaved ? "wishlist-btn saved liked" : "wishlist-btn"}
                  onClick={() => dispatch(toggleWishlist(product))}
                >
                  <Heart size={16} />
                </button>
              </div>
              <div className="card-info">
                <Link to={`/product/${id}`} className="card-name">
                  {product.name}
                </Link>
                <p className="card-price">${product.finalPrice ?? product.price}</p>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export default PlusSize;