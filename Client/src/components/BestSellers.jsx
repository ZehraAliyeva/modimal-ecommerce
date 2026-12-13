import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Heart } from "lucide-react";
import { fetchProducts, fixImgUrl } from "../store/slices/productSlice";
import { toggleWishlist } from "../store/slices/wishlistSlice";

function BestSellers() {
  const dispatch = useDispatch();
  const products = useSelector((state) => state.products?.items || []);
  const wishlist = useSelector((state) => state.wishlist?.items || []);

  useEffect(() => {
    if (products.length === 0) {
      dispatch(fetchProducts({ limit: 8 }));
    }
  }, [dispatch, products.length]);

  const bestList = products.filter((p) => p.isBestSeller).length > 0
    ? products.filter((p) => p.isBestSeller).slice(0, 4)
    : products.slice(0, 4);

  return (
    <section className="bestsellers-section">
      <div className="section-header-row">
        <h2 className="section-title">Best Sellers</h2>
        <Link to="/shop-all" className="view-all-link">View All</Link>
      </div>

      <div className="bestsellers-grid">
        {bestList.map((product, index) => {
          const id = product._id || product.id || index;
          const rawImg = Array.isArray(product.images) ? product.images[0] : product.image;
          const isSaved = wishlist.some((w) => (w._id || w.id) === id);

          return (
            <div key={id} className="bestseller-card">
              <div className="card-image-box">
                <Link to={`/product/${id}`}>
                  <img src={fixImgUrl(rawImg)} alt={product.name} />
                </Link>
                <button
                  type="button"
                  className={isSaved ? "wishlist-btn saved" : "wishlist-btn"}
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
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default BestSellers;