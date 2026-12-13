import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Heart, Search as SearchIcon, X } from "lucide-react";
import axios from "axios";
import { API_ORIGIN, getProductImages, hideBrokenImage, resolveApiMediaUrl } from "../utils/media";

const COLOR_MAP = {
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

function normalizeColorHex(colorObjOrStr) {
  if (!colorObjOrStr) return "#c8c6c0";
  if (typeof colorObjOrStr === "object") {
    if (colorObjOrStr.hex) return colorObjOrStr.hex;
    if (colorObjOrStr.colorCode) return colorObjOrStr.colorCode;
    const label = String(colorObjOrStr.name || colorObjOrStr.color || "").toLowerCase().trim();
    if (label.startsWith("#")) return label;
    return COLOR_MAP[label] || "#8e8d88";
  }
  const str = String(colorObjOrStr).toLowerCase().trim();
  if (str.startsWith("#")) return str;
  return COLOR_MAP[str] || "#8e8d88";
}

function getBaseTitle(name) {
  const str = String(name || "").trim();
  const idx = str.lastIndexOf(" - ");
  return idx > 0 ? str.slice(0, idx).trim() : str;
}

function getOwnPrimaryImage(product, targetSlug = "") {
  const slug = String(targetSlug || "").toLowerCase().trim();

  if (slug && Array.isArray(product?.colorVariants)) {
    const matched = product.colorVariants.find(
      (v) =>
        String(v.slug || "").toLowerCase().trim() === slug ||
        String(v.name || "").toLowerCase().trim() === slug
    );
    if (matched && Array.isArray(matched.images) && matched.images.length > 0) {
      const vUrl = resolveApiMediaUrl(matched.images[0]);
      if (vUrl) return vUrl;
    }
  }

  if (Array.isArray(product?.images) && product.images.length > 0) {
    const first = resolveApiMediaUrl(product.images[0]);
    if (first) return first;
  }
  if (product?.image) {
    const single = resolveApiMediaUrl(product.image);
    if (single) return single;
  }
  return getProductImages(product)[0] || "";
}

function extractList(payload) {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload.data)) return payload.data;
  if (Array.isArray(payload.data?.data)) return payload.data.data;
  if (Array.isArray(payload.data?.products)) return payload.data.products;
  if (Array.isArray(payload.products)) return payload.products;
  return [];
}

function getPricingInfo(obj) {
  const original = Number(obj?.price ?? 0);
  const current = Number(obj?.finalPrice ?? obj?.discountedPrice ?? original);
  const pct = Number(obj?.discountPercentage ?? 0);
  const isDiscounted =
    (Boolean(obj?.discountEnabled) || (obj?.discountedPrice != null && obj?.discountedPrice !== "")) &&
    original > 0 &&
    current < original;
  const computedPct =
    pct > 0 ? Math.round(pct) : isDiscounted ? Math.round(((original - current) / original) * 100) : 0;

  return {
    originalPrice: original,
    finalPrice: current,
    hasDiscount: isDiscounted,
    discountPercentage: computedPct,
  };
}

function groupProductsByBase(rawList) {
  const groups = new Map();

  for (const p of rawList) {
    const baseTitle = p.baseProductName
      ? String(p.baseProductName).trim()
      : getBaseTitle(p.name);

    const groupKey = p.productGroupId
      ? String(p.productGroupId)
      : p.groupId
        ? String(p.groupId)
        : p.groupSlug
          ? String(p.groupSlug).toLowerCase()
          : baseTitle.toLowerCase();

    if (!groups.has(groupKey)) {
      groups.set(groupKey, {
        primary: p,
        baseTitle,
        items: [],
      });
    }
    groups.get(groupKey).items.push(p);
  }

  return Array.from(groups.values()).map(({ primary, baseTitle, items }) => {
    const swatchMap = new Map();
    const existingItemIds = new Set(items.map((it) => String(it._id || it.id)));

    for (const item of items) {
      const itemId = String(item._id || item.id);
      const nameColor = String(item.name || "").includes(" - ")
        ? String(item.name).split(" - ").pop().trim()
        : "";
      const colorLabel =
        item.defaultColor ||
        (Array.isArray(item.colors) ? item.colors[0] : "") ||
        nameColor ||
        "Default";
      const slug = String(colorLabel).toLowerCase().trim();

      const matchingVariant = Array.isArray(item.colorVariants)
        ? item.colorVariants.find(
            (v) =>
              String(v.slug || "").toLowerCase() === slug ||
              String(v.name || "").toLowerCase() === slug
          )
        : null;

      swatchMap.set(slug, {
        key: `${slug}-${itemId}`,
        slug,
        label: matchingVariant?.name || colorLabel,
        hex: matchingVariant?.hex || normalizeColorHex(colorLabel),
        imgSrc: getOwnPrimaryImage(item, slug),
        targetProductId: itemId,
        displayName: item.name,
        pricing: getPricingInfo(matchingVariant || item),
      });
    }

    for (const item of items) {
      if (!Array.isArray(item.colorVariants)) continue;
      for (const v of item.colorVariants) {
        const label = String(v.name || v.slug || "").trim();
        const slug = String(v.slug || label).toLowerCase().trim();
        if (!slug || swatchMap.has(slug)) continue;

        const hasOwnGallery = Array.isArray(v.images) && v.images.length > 0;
        const hasValidTarget = v.productId && existingItemIds.has(String(v.productId));

        if (!hasOwnGallery && !hasValidTarget) continue;

        const vImg = hasOwnGallery ? resolveApiMediaUrl(v.images[0]) : "";
        if (!vImg) continue;

        swatchMap.set(slug, {
          key: `${slug}-${v.productId || item._id}`,
          slug,
          label,
          hex: v.hex || normalizeColorHex(label),
          imgSrc: vImg,
          targetProductId: v.productId || item._id || item.id,
          displayName: v.productName || `${baseTitle} - ${label}`,
          pricing: getPricingInfo(v.price != null ? v : item),
        });
      }
    }

    const swatches = Array.from(swatchMap.values());
    const allColors = swatches.map((s) => s.label);

    return {
      ...primary,
      displayTitle: swatches.length > 1 ? baseTitle : primary.name,
      swatches,
      allColors,
      pricing: getPricingInfo(primary),
      imgSrc: swatches[0]?.imgSrc || getOwnPrimaryImage(primary),
    };
  });
}

function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [queryText, setQueryText] = useState(initialQuery);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedColors, setSelectedColors] = useState([]);
  const [sortBy, setSortBy] = useState("newest");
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
    setQueryText(searchParams.get("q") || "");
  }, [searchParams]);

  useEffect(() => {
    let active = true;

    const loadSearchData = async () => {
      setLoading(true);
      try {
        const qVal = (searchParams.get("q") || "").trim();
        const [searchRes, allRes, catRes] = await Promise.all([
          qVal
            ? axios
                .get(`${API_ORIGIN}/api/products/search`, { params: { q: qVal, limit: 100 } })
                .catch(() => null)
            : Promise.resolve(null),
          axios.get(`${API_ORIGIN}/api/products`, { params: { limit: 100 } }).catch(() => null),
          axios.get(`${API_ORIGIN}/api/categories`).catch(() => null),
        ]);

        if (!active) return;

        let rawList = extractList(searchRes?.data);
        if (rawList.length === 0) {
          rawList = extractList(allRes?.data);
        }

        setProducts(groupProductsByBase(rawList));
        setCategories(extractList(catRes?.data));
      } catch (err) {
        console.error(err);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadSearchData();
    return () => {
      active = false;
    };
  }, [searchParams]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = queryText.trim();
    if (trimmed) {
      setSearchParams({ q: trimmed });
    } else {
      setSearchParams({});
    }
  };

  const clearQuery = () => {
    setQueryText("");
    setSearchParams({});
  };

  const toggleLike = (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    const key = String(id);
    setLikedIds((prev) => {
      const next = prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key];
      try {
        localStorage.setItem("modimal_favorites", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const toggleFilterValue = (list, setList, value) => {
    setList(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  };

  const allColorNames = useMemo(() => {
    const map = new Map();
    for (const p of products) {
      for (const sw of p.swatches || []) {
        if (sw.label && !sw.label.includes("first-") && !sw.label.includes("second-")) {
          const lower = sw.label.toLowerCase();
          if (!map.has(lower)) {
            map.set(lower, sw.label.charAt(0).toUpperCase() + sw.label.slice(1));
          }
        }
      }
    }
    return Array.from(map.values());
  }, [products]);

  const displayedProducts = useMemo(() => {
    const q = (searchParams.get("q") || "").trim().toLowerCase();
    let list = [...products];

    if (q) {
      const matched = list.filter((p) => {
        const name = String(p.displayTitle || p.name || "").toLowerCase();
        const subtitle = String(p.subtitle || "").toLowerCase();
        const cat =
          typeof p.category === "string"
            ? p.category.toLowerCase()
            : String(p.category?.name || p.category?.slug || "").toLowerCase();
        const colors = (p.allColors || []).map((c) => String(c).toLowerCase()).join(" ");
        return name.includes(q) || subtitle.includes(q) || cat.includes(q) || colors.includes(q);
      });
      if (matched.length > 0) {
        list = matched;
      }
    }

    if (selectedCategories.length > 0) {
      list = list.filter((p) => {
        const pCat =
          typeof p.category === "string"
            ? p.category.toLowerCase()
            : String(p.category?.slug || p.category?.name || "").toLowerCase();
        return selectedCategories.includes(pCat);
      });
    }

    if (selectedColors.length > 0) {
      list = list.filter((p) => {
        const pColors = (p.allColors || []).map((c) => String(c).toLowerCase());
        return selectedColors.some((c) => pColors.includes(c.toLowerCase()));
      });
    }

    if (sortBy === "price-asc") {
      list.sort((a, b) => (a.finalPrice ?? a.price ?? 0) - (b.finalPrice ?? b.price ?? 0));
    } else if (sortBy === "price-desc") {
      list.sort((a, b) => (b.finalPrice ?? b.price ?? 0) - (a.finalPrice ?? a.price ?? 0));
    }

    return list;
  }, [products, searchParams, selectedCategories, selectedColors, sortBy]);

  const activeQuery = (searchParams.get("q") || "").trim();

  return (
    <div data-page="search">
      <div className="search-breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <span>Search</span>
      </div>

      <form className="search-page-bar" onSubmit={handleSearchSubmit}>
        <SearchIcon size={17} />
        <input
          type="text"
          value={queryText}
          onChange={(e) => setQueryText(e.target.value)}
          placeholder="Search products, categories, colors..."
          aria-label="Search products"
        />
        {queryText && (
          <button
            type="button"
            className="search-clear-btn"
            onClick={clearQuery}
            aria-label="Clear search"
          >
            <X size={15} />
          </button>
        )}
        <button type="submit" className="search-submit-btn">
          Search
        </button>
      </form>

      <div className="search-layout">
        <aside className="search-sidebar">
          <div className="search-filter-head">
            <h4>Filters</h4>
            <button
              type="button"
              className="search-clear-all-btn"
              onClick={() => {
                setSelectedCategories([]);
                setSelectedColors([]);
                setQueryText("");
                setSearchParams({});
              }}
            >
              Clear All
            </button>
          </div>

          {categories.length > 0 && (
            <div className="search-filter-group">
              <h4>Category</h4>
              {categories.map((cat, idx) => {
                const slug = String(cat.slug || cat.name || idx).toLowerCase();
                return (
                  <label key={cat._id || slug}>
                    <input
                      type="checkbox"
                      checked={selectedCategories.includes(slug)}
                      onChange={() =>
                        toggleFilterValue(selectedCategories, setSelectedCategories, slug)
                      }
                    />
                    <span>{cat.name}</span>
                  </label>
                );
              })}
            </div>
          )}

          {allColorNames.length > 0 && (
            <div className="search-filter-group">
              <h4>Color</h4>
              {allColorNames.map((colorName) => (
                <label key={colorName}>
                  <input
                    type="checkbox"
                    checked={selectedColors.includes(colorName)}
                    onChange={() =>
                      toggleFilterValue(selectedColors, setSelectedColors, colorName)
                    }
                  />
                  <span>{colorName}</span>
                </label>
              ))}
            </div>
          )}
        </aside>

        <div className="search-results-col">
          <div className="search-results-toolbar">
            <span>
              {loading
                ? "Loading..."
                : activeQuery
                  ? `${displayedProducts.length} results for "${activeQuery}"`
                  : `${displayedProducts.length} Items`}
            </span>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="newest">Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>

          <div className="search-products-grid">
            {displayedProducts.map((p, idx) => {
              const id = p._id || p.id || idx;
              const key = String(id);
              const selectedColorFilter = selectedColors[0]?.toLowerCase();
              const filterMatchedSwatch = selectedColorFilter
                ? p.swatches?.find((s) => s.label.toLowerCase() === selectedColorFilter)
                : null;

              const activeSwatch =
                activeSwatches[key] || filterMatchedSwatch || p.swatches?.[0] || null;
              const displayImg = activeSwatch?.imgSrc || p.imgSrc || "";
              const targetId = activeSwatch?.targetProductId || id;
              const liked = likedIds.includes(String(targetId));
              const pricing = activeSwatch?.pricing || p.pricing || getPricingInfo(p);

              return (
                <article key={id} className="search-product-card">
                  <div className="search-card-media" style={{ position: "relative" }}>
                    <Link to={`/product/${targetId}`}>
                      {displayImg && (
                        <img src={displayImg} alt={p.displayTitle} onError={hideBrokenImage} />
                      )}
                    </Link>

                    {pricing.hasDiscount && pricing.discountPercentage > 0 && (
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
                        -{pricing.discountPercentage}%
                      </span>
                    )}

                    <button
                      type="button"
                      className={`wishlist-btn ${liked ? "liked" : ""}`}
                      aria-pressed={liked}
                      onClick={(e) => toggleLike(e, targetId)}
                    >
                      <Heart size={16} />
                    </button>
                  </div>
                  <div className="search-card-meta">
                    <div>
                      <Link to={`/product/${targetId}`}>{p.displayTitle}</Link>
                      <p>{p.subtitle || p.category || "Collection"}</p>
                      {p.swatches?.length > 0 && (
                        <div className="color-swatches" role="group" aria-label="Color options">
                          {p.swatches.map((sw) => {
                            const isSelected = activeSwatch?.key === sw.key;
                            return (
                              <button
                                key={sw.key}
                                type="button"
                                title={sw.label}
                                aria-label={sw.label}
                                aria-pressed={isSelected}
                                className={`color-swatch ${isSelected ? "active" : ""}`}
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

                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
                      <strong>${pricing.finalPrice}</strong>
                      {pricing.hasDiscount && (
                        <del style={{ fontSize: "12px", color: "#8c8c8c" }}>
                          ${pricing.originalPrice}
                        </del>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Search;