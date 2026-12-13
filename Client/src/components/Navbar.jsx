import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, User, Heart, ShoppingBag, X } from 'lucide-react';
import axios from 'axios';

const API_URL = 'http://localhost:5000';

const resolveImage = (path) => {
  if (!path) return null;
  const raw = typeof path === 'string' ? path : path.url;
  if (!raw) return null;
  return raw.startsWith('http') ? raw : `${API_URL}${raw.startsWith('/') ? '' : '/'}${raw}`;
};

function Navbar() {
  const navigate = useNavigate();
  const headerRef = useRef(null);
  const [activeMenu, setActiveMenu] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [catImages, setCatImages] = useState({});

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setActiveMenu(null);
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    axios.get(`${API_URL}/api/cart/count`)
      .then(res => setCartCount(res.data.count || 0))
      .catch(() => setCartCount(0));

    axios.get(`${API_URL}/api/wishlist/count`)
      .then(res => setWishlistCount(res.data.count || 0))
      .catch(() => setWishlistCount(0));

    Promise.all([
      axios.get(`${API_URL}/api/categories`).catch(() => ({ data: { data: [] } })),
      axios.get(`${API_URL}/api/collections`).catch(() => ({ data: { data: [] } })),
      axios.get(`${API_URL}/api/products?limit=50`).catch(() => ({ data: { data: [] } }))
    ]).then(([catRes, colRes, prodRes]) => {
      const categories = Array.isArray(catRes.data) ? catRes.data : (catRes.data?.data || []);
      const collections = Array.isArray(colRes.data) ? colRes.data : (colRes.data?.data || []);
      const products = Array.isArray(prodRes.data) ? prodRes.data : (prodRes.data?.data || prodRes.data?.products || []);

      const map = {};

      categories.forEach(c => {
        const slug = (c.slug || '').toLowerCase();
        const name = (c.name || '').toLowerCase();
        const img = resolveImage(c.image);
        if (img) {
          if (slug) map[slug] = img;
          if (name) map[name] = img;
        }
      });

      collections.forEach(c => {
        const slug = (c.slug || '').toLowerCase();
        const name = (c.name || '').toLowerCase();
        const img = resolveImage(c.image || c.headerImage);
        if (img) {
          if (slug) map[slug] = img;
          if (name) map[name] = img;
        }
      });

      products.forEach(p => {
        const pImg = resolveImage(Array.isArray(p.images) ? p.images[0] : p.image);
        if (!pImg) return;
        const cat = (p.category || '').toLowerCase();
        if (cat && !map[cat]) map[cat] = pImg;
      });

      setCatImages(map);
    });
  }, []);

  const getImg = (...keys) => {
    for (const k of keys) {
      if (catImages[k]) return catImages[k];
    }
    const vals = Object.values(catImages);
    return vals[0] || '';
  };

  const toggleMenu = (menuName) => {
    setSearchOpen(false);
    setActiveMenu((prev) => (prev === menuName ? null : menuName));
  };

  function handleSearchSubmit(e) {
    e.preventDefault();
    setSearchOpen(false);
    navigate(searchQuery.trim() ? `/search?q=${encodeURIComponent(searchQuery.trim())}` : '/search');
  }

  const MEGA_MENUS = {
    Collection: {
      columns: [
        {
          title: 'Category',
          links: [
            { label: 'Shop All', to: '/shop-all' },
            { label: 'Blouses & Top', to: '/shop-all?category=tops' },
            { label: 'Pants', to: '/shop-all?category=pants' },
            { label: 'Dresses & Jumpsuits', to: '/shop-all?category=dresses' },
            { label: 'Outwear & Jackets', to: '/shop-all?category=outerwear' },
            { label: 'Pullovers', to: '/shop-all?category=pullovers' },
            { label: 'Tees', to: '/shop-all?category=tees' },
            { label: 'Shorts & Skirts', to: '/shop-all?category=skirts' }
          ]
        },
        {
          title: 'Featured',
          links: [
            { label: 'New In', to: '/shop-all?collection=new-in' },
            { label: 'Modiweek', to: '/modiweek' },
            { label: 'Plus Size', to: '/plus-size' },
            { label: 'Best Seller', to: '/shop-all?collection=best-seller' }
          ]
        },
        {
          title: 'More',
          links: [
            { label: 'Bundles', to: '/bundles' },
            { label: 'Occasion Wear', to: '/shop-all' },
            { label: 'Matching Set', to: '/bundles' },
            { label: 'Suiting', to: '/shop-all' }
          ]
        }
      ],
      cards: [
        { label: 'Blouses', to: '/shop-all?category=tops', image: getImg('tops', 'blouses') },
        { label: 'Plus Size', to: '/plus-size', image: getImg('plus-size', 'dresses') }
      ]
    },
    'New In': {
      columns: [
        {
          title: 'Category',
          links: [
            { label: 'Shop All', to: '/shop-all' },
            { label: 'Tops & Blouses', to: '/shop-all?category=tops' },
            { label: 'Tees', to: '/shop-all?category=tees' },
            { label: 'Pants', to: '/shop-all?category=pants' },
            { label: 'Jackets & Outwears', to: '/shop-all?category=outerwear' },
            { label: 'Pullovers', to: '/shop-all?category=pullovers' },
            { label: 'Dresses & Jumpsuits', to: '/shop-all?category=dresses' },
            { label: 'Shorts & Skirts', to: '/shop-all?category=skirts' }
          ]
        },
        {
          title: 'Trending',
          links: [
            { label: 'Plus Size', to: '/plus-size' },
            { label: 'Fall Collection', to: '/shop-all?collection=new-in' },
            { label: 'Modiweek', to: '/modiweek' }
          ]
        }
      ],
      cards: [
        { label: 'Fall Collection', to: '/shop-all?collection=new-in', image: getImg('new-in', 'outerwear') },
        { label: 'Blouses', to: '/shop-all?category=tops', image: getImg('tops', 'tees') },
        { label: 'Dresses', to: '/shop-all?category=dresses', image: getImg('dresses', 'dresses-and-jumpsuits') }
      ]
    },
    'Plus Size': {
      columns: [
        {
          title: 'Category',
          links: [
            { label: 'Shop All', to: '/plus-size' },
            { label: 'Top & Blouses', to: '/plus-size' },
            { label: 'Tees', to: '/plus-size' },
            { label: 'Pants', to: '/plus-size' },
            { label: 'Jackets & Outwears', to: '/plus-size' },
            { label: 'Pullovers', to: '/plus-size' },
            { label: 'Dresses & Jumpsuits', to: '/plus-size' },
            { label: 'Shorts & Skirts', to: '/plus-size' }
          ]
        }
      ],
      cards: [
        { label: 'Pants', to: '/plus-size', image: getImg('pants') },
        { label: 'Dresses', to: '/plus-size', image: getImg('dresses', 'dresses-and-jumpsuits') },
        { label: 'Blouses', to: '/plus-size', image: getImg('tops', 'blouses') }
      ]
    },
    Sustainability: {
      columns: [
        {
          title: 'Sustainability',
          links: [
            { label: 'Mission', to: '/sustainability' },
            { label: 'Processing', to: '/sustainability' },
            { label: 'Materials', to: '/sustainability/materials' },
            { label: 'Packaging', to: '/sustainability' },
            { label: 'Product Care', to: '/sustainability' },
            { label: 'Our Suppliers', to: '/sustainability' }
          ]
        }
      ],
      cards: [
        { label: 'Mission', to: '/sustainability', image: getImg('sustainability', 'dresses') },
        { label: 'Materials', to: '/sustainability/materials', image: getImg('modiweek', 'tops') }
      ]
    }
  };

  const currentDropdown = !searchOpen && activeMenu ? MEGA_MENUS[activeMenu] : null;

  return (
    <header ref={headerRef}>
      <nav>
        <Link to="/" onClick={() => { setActiveMenu(null); setSearchOpen(false); }}>
          <h1>modimal.</h1>
          <span>women clothing</span>
        </Link>

        <ul>
          <li>
            <button type="button" onClick={() => toggleMenu('Collection')}>
              Collection
            </button>
          </li>
          <li>
            <button type="button" onClick={() => toggleMenu('New In')}>
              New In
            </button>
          </li>
          <li>
            <Link to="/modiweek" onClick={() => { setActiveMenu(null); setSearchOpen(false); }}>
              Modiweek
            </Link>
          </li>
          <li>
            <button type="button" onClick={() => toggleMenu('Plus Size')}>
              Plus Size
            </button>
          </li>
          <li>
            <button type="button" onClick={() => toggleMenu('Sustainability')}>
              Sustainability
            </button>
          </li>
        </ul>

        <div>
          <button
            type="button"
            aria-label="Toggle Search"
            onClick={() => { setActiveMenu(null); setSearchOpen((prev) => !prev); }}
          >
            {searchOpen ? <X size={20} /> : <Search size={20} />}
          </button>
          <Link to="/login" onClick={() => setActiveMenu(null)}><User size={20} /></Link>
          <Link to="/favorites" onClick={() => setActiveMenu(null)}>
            <Heart size={20} />
            {wishlistCount > 0 && <span>{wishlistCount}</span>}
          </Link>
          <Link to="/cart" onClick={() => setActiveMenu(null)}>
            <ShoppingBag size={20} />
            {cartCount > 0 && <span>{cartCount}</span>}
          </Link>
        </div>
      </nav>

      {/* Search Toggle Drawer */}
      {searchOpen && (
        <div className="nav-search-drawer">
          <form onSubmit={handleSearchSubmit}>
            <Search size={18} />
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
            />
            <button type="submit">Search</button>
          </form>
        </div>
      )}

      {/* Mega Menu Panel (Toggle) */}
      {currentDropdown && (
        <div className="mega-menu-panel">
          <div className="mega-menu-inner">
            <div className="mega-menu-cols">
              {currentDropdown.columns.map((col, idx) => (
                <div key={idx}>
                  <h4>{col.title}</h4>
                  <ul>
                    {col.links.map((link, lIdx) => (
                      <li key={lIdx}>
                        <Link to={link.to} onClick={() => setActiveMenu(null)}>
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="mega-menu-cards">
              {currentDropdown.cards.map((card, cIdx) => (
                card.image && (
                  <Link key={cIdx} to={card.to} onClick={() => setActiveMenu(null)}>
                    <img src={card.image} alt={card.label || 'Modimal'} />
                    {card.label && <span>{card.label}</span>}
                  </Link>
                )
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;