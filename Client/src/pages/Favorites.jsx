import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import axios from "axios";
import { API_ORIGIN, getProductImages, hideBrokenImage, resolveApiMediaUrl } from "../utils/media";

const PALETTE = {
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
  wine: "#6b2333",
  burgundy: "#682230",
  pink: "#d89aa8",
  lilac: "#c7a4e8",
  purple: "#7c5295",
  grey: "#9a9a95",
  gray: "#9a9a95",
  taupe: "#9b8b7e",
  copper: "#b86b43",
  "royal natural": "#dfd6c7",
};

function resolveColorHex(val) {
  if (!val) return "#2d2d2d";
  if (typeof val === "object") {
    if (val.hex) return val.hex;
    if (val.colorCode) return val.colorCode;
    const label = String(val.name || val.color || val.label || "").toLowerCase().trim();
    if (label.startsWith("#")) return label;
    return PALETTE[label] || "#606060";
  }
  const str = String(val).toLowerCase().trim();
  if (str.startsWith("#")) return str;
  if (PALETTE[str]) return PALETTE[str];
  for (const key of Object.keys(PALETTE)) {
    if (str.includes(key)) return PALETTE[key];
  }
  return "#5a6d57";
}

function buildSwatches(product, fallbackImg = "") {
  const rawList = Array.isArray(product?.colorVariants)
    ? product.colorVariants
    : Array.isArray(product?.colors)
      ? product.colors
      : [];

  const list = rawList
    .map((item, idx) => {
      const label =
        typeof item === "string"
          ? item
          : item?.name || item?.color || item?.label || `Color ${idx + 1}`;
      const imgs = Array.isArray(item?.images)
        ? item.images.map(resolveApiMediaUrl).filter(Boolean)
        : item?.image
          ? [resolveApiMediaUrl(item.image)].filter(Boolean)
          : [];

      return {
        key: `${label}-${idx}`,
        label,
        hex: resolveColorHex(item),
        imgSrc: imgs[0] || fallbackImg,
      };
    })
    .filter((s) => s.label);

  if (list.length > 0) return list;

  const namePart = String(product?.name || "").split(" - ")[1] || "";
  const detectedLabel = product?.color || namePart || "Classic";

  return [
    {
      key: `${detectedLabel}-0`,
      label: detectedLabel,
      hex: resolveColorHex(detectedLabel),
      imgSrc: fallbackImg,
    },
    {
      key: "alt-1",
      label: "Natural",
      hex: "#d8cbb8",
      imgSrc: fallbackImg,
    },
    {
      key: "alt-2",
      label: "Charcoal",
      hex: "#2b2b2b",
      imgSrc: fallbackImg,
    },
  ];
}

function Favorites() {
  const [items, setItems] = useState([]);
  const [activeSwatches, setActiveSwatches] = useState({});
  const [loading, setLoading] = useState(true);
  const [likedIds, setLikedIds] = useState(() => {
    try {
      const saved = localStorage.getItem("modimal_favorites");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    let active = true;

    async function loadFavorites() {
      setLoading(true);
      try {
        const res = await axios.get(`${API_ORIGIN}/api/products`, { params: { limit: 100 } });
        if (!active) return;
        const raw = Array.isArray(res.data)
          ? res.data
          : res.data?.data || res.data?.products || [];
        const idSet = new Set(likedIds.map(String));
        const filtered = raw
          .filter((p) => idSet.has(String(p._id || p.id)))
          .map((p) => {
            const imgs = getProductImages(p);
            const imgSrc = imgs[0] || "";
            return {
              ...p,
              imgSrc,
              swatches: buildSwatches(p, imgSrc),
            };
          });
        setItems(filtered);
      } catch {
        if (active) setItems([]);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadFavorites();
    return () => {
      active = false;
    };
  }, [likedIds]);

  const removeFavorite = (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    const key = String(id);
    setLikedIds((prev) => {
      const next = prev.filter((item) => item !== key);
      try {
        localStorage.setItem("modimal_favorites", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  return (
    <div data-page="favorites">
      <div className="bundles-breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <span>My Favorites</span>
      </div>

      <div className="favorites-header">
        <h1>My Favorites ({items.length})</h1>
        {items.length > 0 && (
          <Link to="/shop-all" className="favorites-explore-btn">
            Continue Shopping
          </Link>
        )}
      </div>

      {loading ? (
        <p className="bundles-status">Loading...</p>
      ) : items.length === 0 ? (
        <div className="favorites-empty-box">
          <p>İstek listeniz şu anda boş.</p>
          <Link to="/shop-all" className="favorites-explore-btn">
            Explore Collection
          </Link>
        </div>
      ) : (
        <div className="favorites-grid">
          {items.map((p, idx) => {
            const id = p._id || p.id || idx;
            const key = String(id);
            const activeSwatch = activeSwatches[key] || p.swatches?.[0] || null;
            const displayImg = activeSwatch?.imgSrc || p.imgSrc || "";

            return (
              <article key={id}>
                <div>
                  <Link to={`/product/${id}`}>
                    {displayImg && (
                      <img src={displayImg} alt={p.name} onError={hideBrokenImage} />
                    )}
                  </Link>
                  <button
                    type="button"
                    className="wishlist-btn liked"
                    aria-pressed="true"
                    onClick={(e) => removeFavorite(e, id)}
                  >
                    <Heart size={16} />
                  </button>
                </div>

                <div>
                  <div>
                    <Link to={`/product/${id}`}>{p.name}</Link>
                    <p>{p.subtitle || p.category || "Collection"}</p>
                    {p.swatches?.length > 0 && (
                      <div className="color-swatches" role="group" aria-label="Color options">
                        {p.swatches.map((sw) => {
                          const selected = activeSwatch?.key === sw.key;
                          return (
                            <button
                              key={sw.key}
                              type="button"
                              title={sw.label}
                              aria-label={sw.label}
                              aria-pressed={selected}
                              className={`color-swatch ${selected ? "active" : ""}`}
                              style={{ backgroundColor: sw.hex }}
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setActiveSwatches((prev) => ({ ...prev, [key]: sw }));
                              }}
                            />
                          );
                        })}
                      </div>
                    )}
                  </div>
                  <strong>${p.finalPrice ?? p.price}</strong>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Favorites;