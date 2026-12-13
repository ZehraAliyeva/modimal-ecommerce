import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Heart, ChevronDown, ChevronUp, Check } from "lucide-react";
import axios from "axios";
import { addToCart } from "../store/slices/cartSlice";
import { toggleWishlist } from "../store/slices/wishlistSlice";
import { getServerImage } from "../services/api";

const API_URL = "http://localhost:5000";

const COLOR_HEX = {
  black: "#1c1c1c",
  white: "#f4f4f2",
  beige: "#d8cbb8",
  cream: "#efe8dc",
  brown: "#6e4f3a",
  tan: "#b68d65",
  navy: "#1e2b4a",
  blue: "#3b6ea5",
  green: "#556b52",
  olive: "#7c8236",
  sage: "#8fa393",
  red: "#9e2a2b",
  wine: "#893440",
  burgundy: "#682230",
  pink: "#d89aa8",
  lilac: "#c7a4e8",
  purple: "#7c5295",
  grey: "#9a9a95",
  gray: "#9a9a95",
  "mocha-taupe": "#9b8b7e",
  "royal natural": "#dfd6c7",
  copper: "#b86b43",
  "terracotta red": "#b8543d",
};

function getColorHex(val) {
  const key = String(val || "").toLowerCase().trim();
  if (key.startsWith("#")) return key;
  return COLOR_HEX[key] || "#5a6d57";
}

function getBaseTitle(name) {
  const str = String(name || "").trim();
  const idx = str.lastIndexOf(" - ");
  return idx > 0 ? str.slice(0, idx).trim() : str;
}

function getDiscountDetails(item) {
  const original = Number(item?.price ?? 0);
  const current = Number(item?.finalPrice ?? item?.discountedPrice ?? original);
  const pct = Number(item?.discountPercentage ?? 0);
  const hasDiscount =
    (Boolean(item?.discountEnabled) || item?.discountedPrice !== null) &&
    original > 0 &&
    current < original;
  const discountPercentage =
    pct > 0 ? Math.round(pct) : hasDiscount ? Math.round(((original - current) / original) * 100) : 0;

  return {
    originalPrice: original,
    finalPrice: current,
    hasDiscount,
    discountPercentage,
  };
}

function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const wishlistItems = useSelector((state) => state.wishlist?.items || []);

  const [product, setProduct] = useState(null);
  const [siblingColors, setSiblingColors] = useState([]);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [openAccordion, setOpenAccordion] = useState("fitting");
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadProductAndRelated() {
      try {
        const [singleRes, allRes] = await Promise.all([
          axios.get(`${API_URL}/api/products/${id}`),
          axios.get(`${API_URL}/api/products`, { params: { limit: 100 } }).catch(() => null),
        ]);

        if (!active) return;

        const data = singleRes.data?.data || singleRes.data?.product || singleRes.data;
        const allList =
          allRes?.data?.data || allRes?.data?.products || (Array.isArray(allRes?.data) ? allRes.data : []);

        setProduct(data);
        setSelectedImage(0);

        const currentId = String(data?._id || data?.id || id);
        const baseTitle = getBaseTitle(data?.name).toLowerCase();

        const matchingSiblings = allList.filter((item) => {
          if (data?.groupId && item?.groupId) {
            return String(item.groupId) === String(data.groupId);
          }
          return getBaseTitle(item?.name).toLowerCase() === baseTitle;
        });

        const colorMap = new Map();

        const ownColorLabel =
          data?.defaultColor ||
          (Array.isArray(data?.colors) ? data.colors[0] : "") ||
          (String(data?.name || "").includes(" - ") ? String(data.name).split(" - ").pop().trim() : "Default");
        const ownSlug = String(ownColorLabel).toLowerCase().trim();
        const ownVariantObj = Array.isArray(data?.colorVariants)
          ? data.colorVariants.find(
              (v) =>
                String(v.slug || "").toLowerCase() === ownSlug ||
                String(v.name || "").toLowerCase() === ownSlug
            )
          : null;

        colorMap.set(ownSlug, {
          slug: ownSlug,
          name: ownVariantObj?.name || ownColorLabel,
          hex: ownVariantObj?.hex || getColorHex(ownColorLabel),
          productId: currentId,
          images: data?.images || [],
        });

        for (const sib of matchingSiblings) {
          const sibId = String(sib._id || sib.id);
          const sibColor =
            sib.defaultColor ||
            (Array.isArray(sib.colors) ? sib.colors[0] : "") ||
            (String(sib.name || "").includes(" - ") ? String(sib.name).split(" - ").pop().trim() : "");
          const slug = String(sibColor).toLowerCase().trim();
          if (!slug || colorMap.has(slug)) continue;
          const vObj = Array.isArray(sib.colorVariants)
            ? sib.colorVariants.find(
                (v) =>
                  String(v.slug || "").toLowerCase() === slug ||
                  String(v.name || "").toLowerCase() === slug
              )
            : null;
          colorMap.set(slug, {
            slug,
            name: vObj?.name || sibColor,
            hex: vObj?.hex || getColorHex(sibColor),
            productId: sibId,
            images: sib.images || [],
          });
        }

        if (Array.isArray(data?.colorVariants)) {
          for (const v of data.colorVariants) {
            const label = v.name || v.slug || "";
            const slug = String(v.slug || label).toLowerCase().trim();
            if (!slug || colorMap.has(slug)) continue;
            colorMap.set(slug, {
              slug,
              name: label,
              hex: v.hex || getColorHex(label),
              productId: v.productId ? String(v.productId) : currentId,
              images: v.images || [],
            });
          }
        }

        const mergedColors = Array.from(colorMap.values());
        setSiblingColors(mergedColors);
        setSelectedColor(ownSlug || mergedColors[0]?.slug || "");

        if (Array.isArray(data?.sizes) && data.sizes.length > 0) {
          const firstSize = data.sizes[0];
          setSelectedSize(typeof firstSize === "string" ? firstSize : firstSize.size || "");
        } else {
          setSelectedSize("");
        }

        const others = [];
        const seenBase = new Set([baseTitle]);
        for (const item of allList) {
          const itemId = String(item._id || item.id);
          const itemBase = getBaseTitle(item.name).toLowerCase();
          if (itemId === currentId || seenBase.has(itemBase)) continue;
          seenBase.add(itemBase);
          others.push(item);
          if (others.length === 3) break;
        }
        setRelatedProducts(others);
      } catch (err) {
        console.error(err);
      }
    }

    loadProductAndRelated();
    return () => {
      active = false;
    };
  }, [id]);

  if (!product) {
    return (
      <div data-page="product-detail" className="pd-loading">
        Loading product...
      </div>
    );
  }

  const productId = String(product._id || product.id || id);
  const activeColorObj =
    siblingColors.find((c) => c.slug === selectedColor) || siblingColors[0] || null;

  const rawImages =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : activeColorObj?.images?.length
        ? activeColorObj.images
        : product.image
          ? [product.image]
          : [];

  const galleryImages = rawImages
    .map((img) => getServerImage(typeof img === "string" ? img : img?.url))
    .filter(Boolean);

  const sizes = Array.isArray(product.sizes)
    ? product.sizes.map((s) => (typeof s === "string" ? s : s.size)).filter(Boolean)
    : [];

  const { originalPrice, finalPrice, hasDiscount, discountPercentage } =
    getDiscountDetails(product);

  const isSaved = wishlistItems.some((w) => String(w._id || w.id) === productId);

  const handleColorClick = (colorItem) => {
    setSelectedColor(colorItem.slug);
    setSelectedImage(0);
    if (colorItem.productId && String(colorItem.productId) !== productId) {
      navigate(`/product/${colorItem.productId}`);
    }
  };

  const buildCartPayload = () => {
    const firstRaw = rawImages[0];
    return {
      productId,
      _id: productId,
      name: product.name,
      price: finalPrice,
      finalPrice,
      originalPrice,
      image: typeof firstRaw === "string" ? firstRaw : firstRaw?.url || "",
      size: selectedSize,
      color: activeColorObj?.name || selectedColor,
      quantity: 1,
    };
  };

  const handleAddToBag = () => {
    dispatch(addToCart(buildCartPayload()));
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 2000);
  };

  const handleBuyNow = () => {
    dispatch(addToCart(buildCartPayload()));
    navigate("/checkout/information");
  };

  const productDetailText = [
    product.productDetailsDescription,
    Array.isArray(product.productDetails) && product.productDetails.length > 0
      ? product.productDetails.join(" • ")
      : "",
    product.careInstructions ? `Care: ${product.careInstructions}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  const accordionSections = [
    {
      key: "fitting",
      title: "Fitting",
      content:
        product.fitting ||
        "True to size. Designed for a clean, effortless silhouette.",
    },
    {
      key: "details",
      title: "Product Detail",
      content:
        productDetailText ||
        product.description ||
        "Crafted from 100% European linen with refined tailoring.",
    },
    {
      key: "shipping",
      title: "Shipping & Return",
      content:
        product.shippingAndReturns ||
        "Free shipping on orders over $100. Easy returns & exchanges within 30 days.",
    },
  ];

  return (
    <div data-page="product-detail" className="pd-page">
      <nav className="pd-breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/shop-all">Shop All</Link>
        <span>/</span>
        <span>{product.name}</span>
      </nav>

      <div className="pd-grid">
        <div className="pd-gallery">
          {galleryImages.length > 1 && (
            <div className="pd-thumbs">
              {galleryImages.map((imgUrl, i) => (
                <button
                  key={`${imgUrl}-${i}`}
                  type="button"
                  className={selectedImage === i ? "pd-thumb active" : "pd-thumb"}
                  onClick={() => setSelectedImage(i)}
                >
                  <img src={imgUrl} alt={`${product.name} ${i + 1}`} />
                </button>
              ))}
            </div>
          )}

          {galleryImages[selectedImage] && (
            <div className="pd-main-img" style={{ position: "relative" }}>
              {hasDiscount && discountPercentage > 0 && (
                <span
                  style={{
                    position: "absolute",
                    top: "14px",
                    left: "14px",
                    backgroundColor: "#5A6D57",
                    color: "#ffffff",
                    fontSize: "12px",
                    fontWeight: 600,
                    padding: "5px 10px",
                    letterSpacing: "0.04em",
                    zIndex: 2,
                  }}
                >
                  -{discountPercentage}% OFF
                </span>
              )}
              <img src={galleryImages[selectedImage]} alt={product.name} />
            </div>
          )}
        </div>

        <div className="pd-info">
          <div className="pd-title-row">
            <h1>{product.name}</h1>
            <div
              className="pd-price"
              style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "2px" }}
            >
              <strong>${finalPrice.toFixed(2)}</strong>
              {hasDiscount && (
                <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px" }}>
                  <del style={{ color: "#8c8c8c", fontWeight: 400 }}>
                    ${originalPrice.toFixed(2)}
                  </del>
                  {discountPercentage > 0 && (
                    <span
                      style={{
                        backgroundColor: "#eef2ed",
                        color: "#5A6D57",
                        fontSize: "12px",
                        fontWeight: 600,
                        padding: "2px 6px",
                      }}
                    >
                      -{discountPercentage}%
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {product.description && <p className="pd-desc">{product.description}</p>}

          {siblingColors.length > 0 && (
            <div className="pd-option-group">
              <span className="pd-label">
                Colors{activeColorObj?.name ? `: ${activeColorObj.name}` : ""}
              </span>
              <div className="pd-colors">
                {siblingColors.map((cItem) => (
                  <button
                    key={cItem.slug}
                    type="button"
                    title={cItem.name}
                    aria-label={cItem.name}
                    className={
                      selectedColor === cItem.slug ? "pd-color-dot active" : "pd-color-dot"
                    }
                    style={{ backgroundColor: cItem.hex }}
                    onClick={() => handleColorClick(cItem)}
                  />
                ))}
              </div>
            </div>
          )}

          {sizes.length > 0 && (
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
          )}

          <div className="pd-actions">
            <button
              type="button"
              className="pd-add-btn"
              disabled={product.inStock === false}
              onClick={handleAddToBag}
            >
              {product.inStock === false ? (
                "Out of Stock"
              ) : addedFeedback ? (
                <>
                  <Check size={16} /> Added to Bag
                </>
              ) : (
                `Add to Bag — $${finalPrice.toFixed(2)}`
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

          {product.inStock !== false && (
            <button type="button" className="pd-buy-now-btn" onClick={handleBuyNow}>
              Proceed to Checkout
            </button>
          )}

          {/* 3 Ayrı Bölmə: Fitting, Product Detail, Shipping & Return */}
          <div className="pd-accordions">
            {accordionSections.map((sec) => {
              const isOpen = openAccordion === sec.key;
              return (
                <div key={sec.key} className="pd-acc-item">
                  <button
                    type="button"
                    onClick={() => setOpenAccordion(isOpen ? "" : sec.key)}
                  >
                    <span>{sec.title}</span>
                    {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                  {isOpen && (
                    <p style={{ whiteSpace: "pre-line" }}>{sec.content}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Ən aşağıda 3 əlavə məhsul */}
      {relatedProducts.length > 0 && (
        <section style={{ marginTop: "64px" }}>
          <h2 style={{ fontSize: "24px", fontWeight: 600, marginBottom: "24px" }}>
            You May Also Like
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
              gap: "24px",
            }}
          >
            {relatedProducts.map((rel, idx) => {
              const relId = String(rel._id || rel.id || idx);
              const rawImg = Array.isArray(rel.images) ? rel.images[0] : rel.image;
              const imgUrl = getServerImage(
                typeof rawImg === "string" ? rawImg : rawImg?.url
              );
              const relLiked = wishlistItems.some((w) => String(w._id || w.id) === relId);
              const relPricing = getDiscountDetails(rel);

              return (
                <article key={relId}>
                  <div style={{ position: "relative" }}>
                    <Link to={`/product/${relId}`}>
                      {imgUrl && <img src={imgUrl} alt={rel.name} />}
                    </Link>

                    {relPricing.hasDiscount && relPricing.discountPercentage > 0 && (
                      <span
                        style={{
                          position: "absolute",
                          top: "12px",
                          left: "12px",
                          backgroundColor: "#5A6D57",
                          color: "#ffffff",
                          fontSize: "11px",
                          fontWeight: 600,
                          padding: "4px 8px",
                          letterSpacing: "0.04em",
                          zIndex: 2,
                        }}
                      >
                        -{relPricing.discountPercentage}%
                      </span>
                    )}

                    <button
                      type="button"
                      className={relLiked ? "liked" : ""}
                      aria-pressed={relLiked}
                      onClick={() => dispatch(toggleWishlist(rel))}
                    >
                      <Heart size={16} />
                    </button>
                  </div>
                  <div
                    style={{
                      paddingTop: "12px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      gap: "12px",
                    }}
                  >
                    <div>
                      <Link to={`/product/${relId}`}>{rel.name}</Link>
                      <p>{rel.subtitle || rel.category || "Collection"}</p>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
                      <strong>${relPricing.finalPrice}</strong>
                      {relPricing.hasDiscount && (
                        <del style={{ fontSize: "12px", color: "#8c8c8c" }}>
                          ${relPricing.originalPrice}
                        </del>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

export default ProductDetail;