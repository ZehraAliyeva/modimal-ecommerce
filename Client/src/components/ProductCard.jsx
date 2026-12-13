import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Heart } from "lucide-react";
import { toggleWishlist } from "../store/slices/wishlistSlice";
import { fixImgUrl } from "../store/slices/productSlice";

function ProductCard({ product }) {
  const dispatch = useDispatch();
  const wishlistItems = useSelector((state) => state.wishlist?.items || []);
  const [hovered, setHovered] = useState(false);

  const id = product._id || product.id;
  const imgs = Array.isArray(product.images) ? product.images : [];
  const firstImg = fixImgUrl(imgs[0] || product.image);
  const secondImg = imgs.length > 1 ? fixImgUrl(imgs[1]) : firstImg;
  const isSaved = wishlistItems.some((w) => (w._id || w.id) === id);

  return (
    <div
      className="product-card"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="card-image-box">
        <Link to={`/product/${id}`}>
          <img src={hovered ? secondImg : firstImg} alt={product.name} />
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
}

export default ProductCard;