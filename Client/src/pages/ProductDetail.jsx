import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Heart, Truck, RotateCcw, ChevronDown, ChevronUp, Check } from "lucide-react";
import axios from "axios";
import { addToCart } from "../store/slices/cartSlice";
import { toggleWishlist } from "../store/slices/wishlistSlice";

function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const wishlistItems = useSelector((state) => state.wishlist?.items || []);

  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("S");
  const [openAccordion, setOpenAccordion] = useState("fitting");
  const [addedFeedback, setAddedFeedback] = useState(false);

  const resolveImg = (raw) => {
    if (!raw) return "https://via.placeholder.com/600x750?text=Modimal";
    const path = typeof raw === "string" ? raw : raw.url;
    if (!path) return "https://via.placeholder.com/600x750?text=Modimal";
    return path.startsWith("http")
      ? path
      : `http://localhost:5000${path.startsWith("/") ? "" : "/"}${path}`;
  };

  useEffect(() => {
    axios
      .get(`http://localhost:5000/api/products/${id}`)
      .then((res) => {
        const data = res.data?.data || res.data?.product || res.data;
        setProduct(data);
        setSelectedImage(0);
        if (Array.isArray(data?.colors) && data.colors.length > 0) {
          setSelectedColor(data.colors[0]);
        }
        if (Array.isArray(data?.sizes) && data.sizes.length > 0) {
          setSelectedSize(data.sizes[0]);
        }
      })
      .catch((err) => console.error(err));
  }, [id]);

  if (!product) {
    return (
      <div data-page="product-detail" className="pd-loading">
        Loading product...
      </div>
    );
  }

  const productId = product._id || product.id || id;
  const images =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : [product.image];
  const colors =
    Array.isArray(product.colors) && product.colors.length > 0
      ? product.colors
      : ["#0c0c0c", "#5a6d57", "#d9cbb8"];
  const sizes =
    Array.isArray(product.sizes) && product.sizes.length > 0
      ? product.sizes
      : ["XS", "S", "M", "L", "XL"];
  const price = Number(product.finalPrice ?? product.price ?? 0);
  const isSaved = wishlistItems.some((w) => (w._id || w.id) === productId);

  const buildCartPayload = () => ({
    productId,
    _id: productId,
    name: product.name,
    price,
    finalPrice: price,
    image: typeof images[0] === "string" ? images[0] : images[0]?.url,
    size: selectedSize,
    color: selectedColor || colors[0],
    quantity: 1,
  });

  const handleAddToBag = () => {
    dispatch(addToCart(buildCartPayload()));
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 2000);
  };

  const handleBuyNow = () => {
    dispatch(addToCart(buildCartPayload()));
    navigate("/checkout/information");
  };

  return (
    <div data-page="product-detail" className="pd-page">
      {/* Breadcrumb */}
      <nav className="pd-breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/shop-all">Shop All</Link>
        <span>/</span>
        <span>{product.name}</span>
      </nav>

      {/* Main Product Grid */}
      <div className="pd-grid">
        {/* Left: Thumbnails + Main Image */}
        <div className="pd-gallery">
          {images.length > 1 && (
            <div className="pd-thumbs">
              {images.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  className={selectedImage === i ? "pd-thumb active" : "pd-thumb"}
                  onClick={() => setSelectedImage(i)}
                >
                  <img src={resolveImg(img)} alt={`${product.name} ${i + 1}`} />
                </button>
              ))}
            </div>
          )}

          <div className="pd-main-img">
            <img src={resolveImg(images[selectedImage])} alt={product.name} />
          </div>
        </div>

        {/* Right: Product Info, Colors, Sizes, Add to Bag & Checkout */}
        <div className="pd-info">
          <div className="pd-title-row">
            <h1>{product.name}</h1>
            <strong className="pd-price">${price.toFixed(2)}</strong>
          </div>

          <p className="pd-desc">
            {product.description ||
              "Crafted from sustainably sourced, breathable fabrics designed for effortless everyday wear."}
          </p>

          {/* Colors */}
          <div className="pd-option-group">
            <span className="pd-label">Colors</span>
            <div className="pd-colors">
              {colors.map((c, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Color ${c}`}
                  className={selectedColor === c ? "pd-color-dot active" : "pd-color-dot"}
                  style={{ backgroundColor: c }}
                  onClick={() => setSelectedColor(c)}
                />
              ))}
            </div>
          </div>

          {/* Sizes */}
          <div className="pd-option-group">
            <div className="pd-size-head">
              <span className="pd-label">Size</span>
              <span className="pd-size-guide">Size Guide</span>
            </div>
            <div className="pd-sizes">
              {sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={selectedSize === s ? "pd-size-btn active" : "pd-size-btn"}
                  onClick={() => setSelectedSize(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Action Buttons: Add to Bag + Wishlist + Buy Now */}
          <div className="pd-actions">
            <button type="button" className="pd-add-btn" onClick={handleAddToBag}>
              {addedFeedback ? (
                <>
                  <Check size={16} /> Added to Bag
                </>
              ) : (
                `Add to Bag — $${price.toFixed(2)}`
              )}
            </button>

            <button
              type="button"
              aria-label="Save to wishlist"
              className={isSaved ? "pd-wish-btn liked" : "pd-wish-btn"}
              onClick={() => dispatch(toggleWishlist(product))}
            >
              <Heart size={18} />
            </button>
          </div>

          <button type="button" className="pd-buy-now-btn" onClick={handleBuyNow}>
            Proceed to Checkout
          </button>

          {/* Delivery & Returns Info */}
          <div className="pd-perks">
            <div>
              <Truck size={16} />
              <span>Free Shipping on Orders Over $100</span>
            </div>
            <div>
              <RotateCcw size={16} />
              <span>Easy 30-Day Returns &amp; Exchanges</span>
            </div>
          </div>

          {/* Accordion Details */}
          <div className="pd-accordions">
            <div className="pd-acc-item">
              <button
                type="button"
                onClick={() =>
                  setOpenAccordion(openAccordion === "fitting" ? "" : "fitting")
                }
              >
                <span>Fitting &amp; Sizing</span>
                {openAccordion === "fitting" ? (
                  <ChevronUp size={16} />
                ) : (
                  <ChevronDown size={16} />
                )}
              </button>
              {openAccordion === "fitting" && (
                <p>
                  Designed for a relaxed, tailored silhouette. Model is 177 cm / 5'10"
                  and wears size S.
                </p>
              )}
            </div>

            <div className="pd-acc-item">
              <button
                type="button"
                onClick={() =>
                  setOpenAccordion(openAccordion === "fabric" ? "" : "fabric")
                }
              >
                <span>Fabric &amp; Care</span>
                {openAccordion === "fabric" ? (
                  <ChevronUp size={16} />
                ) : (
                  <ChevronDown size={16} />
                )}
              </button>
              {openAccordion === "fabric" && (
                <p>
                  100% GOTS-certified organic fibers. Machine wash cold on gentle
                  cycle, lay flat to dry.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;