import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Heart, Search as SearchIcon, X } from 'lucide-react';
import axios from 'axios';
import { API_ORIGIN, getProductImages, hideBrokenImage, resolveApiMediaUrl } from '../utils/media';

const COLOR_MAP = {
  black: '#1c1c1c',
  white: '#f4f4f2',
  beige: '#d8cbb8',
  cream: '#efe8dc',
  brown: '#6e4f3a',
  tan: '#b68d65',
  navy: '#1e2b4a',
  blue: '#3b6ea5',
  green: '#556b52',
  olive: '#7c8236',
  sage: '#8fa393',
  red: '#9e2a2b',
  burgundy: '#682230',
  pink: '#d89aa8',
  lilac: '#c7a4e8',
  purple: '#7c5295',
  grey: '#9a9a95',
  gray: '#9a9a95',
};

function normalizeColorHex(colorObjOrStr) {
  if (!colorObjOrStr) return '#c8c6c0';
  if (typeof colorObjOrStr === 'object') {
    if (colorObjOrStr.hex) return colorObjOrStr.hex;
    if (colorObjOrStr.colorCode) return colorObjOrStr.colorCode;
    const label = String(colorObjOrStr.name || colorObjOrStr.color || '').toLowerCase().trim();
    if (label.startsWith('#')) return label;
    return COLOR_MAP[label] || '#8e8d88';
  }
  const str = String(colorObjOrStr).toLowerCase().trim();
  if (str.startsWith('#')) return str;
  return COLOR_MAP[str] || '#8e8d88';
}

function getColorOptions(product) {
  const rawVariants = Array.isArray(product?.colorVariants)
    ? product.colorVariants
    : Array.isArray(product?.colors)
      ? product.colors
      : [];

  return rawVariants.map((variant, idx) => {
    const label =
      typeof variant === 'string'
        ? variant
        : variant?.name || variant?.color || variant?.label || `Color ${idx + 1}`;
    const variantImgs = Array.isArray(variant?.images)
      ? variant.images.map(resolveApiMediaUrl).filter(Boolean)
      : variant?.image
        ? [resolveApiMediaUrl(variant.image)].filter(Boolean)
        : [];

    return {
      key: `${label}-${idx}`,
      label,
      hex: normalizeColorHex(variant),
      imgSrc: variantImgs[0] || '',
    };
  });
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

function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [queryText, setQueryText] = useState(initialQuery);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedColors, setSelectedColors] = useState([]);
  const [sortBy, setSortBy] = useState('newest');
  const [activeSwatches, setActiveSwatches] = useState({});
  const [loading, setLoading] = useState(true);
  const [likedIds, setLikedIds] = useState(() => {
    try {
      const saved = localStorage.getItem('modimal_favorites');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    setQueryText(searchParams.get('q') || '');
  }, [searchParams]);

  useEffect(() => {
    let active = true;

    const loadSearchData = async () => {
      setLoading(true);
      try {
        const qVal = (searchParams.get('q') || '').trim();
        const [searchRes, allRes, catRes] = await Promise.all([
          qVal
            ? axios.get(`${API_ORIGIN}/api/products/search`, { params: { q: qVal, limit: 100 } }).catch(() => null)
            : Promise.resolve(null),
          axios.get(`${API_ORIGIN}/api/products`, { params: { limit: 100 } }).catch(() => null),
          axios.get(`${API_ORIGIN}/api/categories`).catch(() => null),
        ]);

        if (!active) return;

        let rawList = extractList(searchRes?.data);
        if (rawList.length === 0) {
          rawList = extractList(allRes?.data);
        }

        setProducts(
          rawList.map((p) => {
            const swatches = getColorOptions(p);
            const imgs = getProductImages(p);
            return {
              ...p,
              swatches,
              imgSrc: swatches[0]?.imgSrc || imgs[0] || '',
            };
          })
        );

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
    setQueryText('');
    setSearchParams({});
  };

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

  const toggleFilterValue = (list, setList, value) => {
    setList(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  };

  const allColorNames = useMemo(() => {
    const set = new Set();
    for (const p of products) {
      for (const sw of p.swatches || []) {
        if (sw.label) set.add(sw.label);
      }
      if (p.color) set.add(String(p.color));
    }
    return [...set];
  }, [products]);

  const displayedProducts = useMemo(() => {
    const q = (searchParams.get('q') || '').trim().toLowerCase();
    let list = [...products];

    if (q) {
      const matched = list.filter((p) => {
        const name = String(p.name || '').toLowerCase();
        const subtitle = String(p.subtitle || '').toLowerCase();
        const cat =
          typeof p.category === 'string'
            ? p.category.toLowerCase()
            : String(p.category?.name || p.category?.slug || '').toLowerCase();
        const color = String(p.color || '').toLowerCase();
        return name.includes(q) || subtitle.includes(q) || cat.includes(q) || color.includes(q);
      });
      if (matched.length > 0) {
        list = matched;
      }
    }

    if (selectedCategories.length > 0) {
      list = list.filter((p) => {
        const pCat =
          typeof p.category === 'string'
            ? p.category.toLowerCase()
            : String(p.category?.slug || p.category?.name || '').toLowerCase();
        return selectedCategories.includes(pCat);
      });
    }

    if (selectedColors.length > 0) {
      list = list.filter((p) => {
        const pColors = [
          ...(p.swatches || []).map((s) => s.label.toLowerCase()),
          p.color ? String(p.color).toLowerCase() : '',
        ].filter(Boolean);
        return selectedColors.some((c) => pColors.includes(c.toLowerCase()));
      });
    }

    if (sortBy === 'price-asc') {
      list.sort((a, b) => (a.finalPrice ?? a.price ?? 0) - (b.finalPrice ?? b.price ?? 0));
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => (b.finalPrice ?? b.price ?? 0) - (a.finalPrice ?? a.price ?? 0));
    }

    return list;
  }, [products, searchParams, selectedCategories, selectedColors, sortBy]);

  const activeQuery = (searchParams.get('q') || '').trim();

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
        <button type="submit" className="search-submit-btn">Search</button>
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
                setQueryText('');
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
                ? 'Loading...'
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
              const liked = likedIds.includes(key);
              const activeSwatch = activeSwatches[key] || p.swatches?.[0] || null;
              const displayImg = activeSwatch?.imgSrc || p.imgSrc || '';

              return (
                <article key={id} className="search-product-card">
                  <div className="search-card-media">
                    <Link to={`/product/${id}`}>
                      {displayImg && (
                        <img src={displayImg} alt={p.name} onError={hideBrokenImage} />
                      )}
                    </Link>
                    <button
                      type="button"
                      className={`wishlist-btn ${liked ? 'liked' : ''}`}
                      aria-pressed={liked}
                      onClick={(e) => toggleLike(e, id)}
                    >
                      <Heart size={16} />
                    </button>
                  </div>
                  <div className="search-card-meta">
                    <div>
                      <Link to={`/product/${id}`}>{p.name}</Link>
                      <p>{p.subtitle || p.category || 'Collection'}</p>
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
                                className={`color-swatch ${isSelected ? 'active' : ''}`}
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
        </div>
      </div>
    </div>
  );
}

export default Search;