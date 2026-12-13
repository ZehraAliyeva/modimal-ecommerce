import React, { useEffect, useState } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Search, User, Heart, ShoppingBag, X } from "lucide-react";
import axios from "axios";
import { updateQuantity, removeFromCart } from "../store/slices/cartSlice";
import { getServerImage } from "../services/api";
import Footer from "../components/Footer";

function MainLayout() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [activeMenu, setActiveMenu] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [cartPopupOpen, setCartPopupOpen] = useState(false);
  const [menuProducts, setMenuProducts] = useState([]);

  const rawItems = useSelector(
    (state) =>
      state?.cart?.items ??
      state?.cart?.cartItems ??
      state?.cart?.data?.items ??
      []
  );
  const cartItems = Array.isArray(rawItems) ? rawItems : [];

  const totalCount = cartItems.reduce((acc, item) => {
    const q = Number(item?.quantity ?? item?.qty ?? 1);
    return acc + (Number.isFinite(q) && q > 0 ? Math.floor(q) : 1);
  }, 0);

  const subtotal = cartItems.reduce((sum, item) => {
    const q = Number(item?.quantity ?? item?.qty ?? 1);
    const p = Number(item?.price ?? item?.finalPrice ?? 0);
    const validQty = Number.isFinite(q) && q > 0 ? Math.floor(q) : 1;
    const validPrice = Number.isFinite(p) && p >= 0 ? p : 0;
    return sum + validPrice * validQty;
  }, 0);

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/products", { params: { limit: 6 } })
      .then((res) => {
        const list = res.data?.data || res.data?.products || [];
        setMenuProducts(list);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setActiveMenu(null);
    setSearchOpen(false);
    setCartPopupOpen(false);
  }, [pathname, search]);

  const handleNavNavigate = (e, targetPath) => {
    e.preventDefault();
    setActiveMenu(null);
    setSearchOpen(false);
    setCartPopupOpen(false);
    navigate(targetPath);
  };

  const resolveMenuImg = (index, fallback) => {
    const item = menuProducts[index];
    const raw = Array.isArray(item?.images) ? item.images[0] : item?.image;
    if (!raw) return fallback;
    const path = typeof raw === "string" ? raw : raw.url;
    if (!path) return fallback;
    return path.startsWith("http")
      ? path
      : `http://localhost:5000${path.startsWith("/") ? "" : "/"}${path}`;
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchOpen(false);
    setActiveMenu(null);
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
  };

  return (
    <div>
      <div>FREE SHIPPING ON ORDERS OVER $100</div>

      <header onMouseLeave={() => setActiveMenu(null)}>
        <nav>
          <Link to="/" onClick={(e) => handleNavNavigate(e, "/")}>
            <h1>modimal.</h1>
            <span>women clothing</span>
          </Link>

          <ul>
            <li
              onMouseEnter={() => {
                setSearchOpen(false);
                setCartPopupOpen(false);
                setActiveMenu("collection");
              }}
            >
              <Link
                to="/shop-all"
                onClick={(e) => handleNavNavigate(e, "/shop-all")}
              >
                Collection
              </Link>
            </li>

            <li
              onMouseEnter={() => {
                setSearchOpen(false);
                setCartPopupOpen(false);
                setActiveMenu("new-in");
              }}
            >
              <Link
                to="/shop-all?collection=new-in"
                onClick={(e) => handleNavNavigate(e, "/shop-all?collection=new-in")}
              >
                New In
              </Link>
            </li>

            <li onMouseEnter={() => setActiveMenu(null)}>
              <Link
                to="/modiweek"
                onClick={(e) => handleNavNavigate(e, "/modiweek")}
              >
                Modiweek
              </Link>
            </li>

            <li
              onMouseEnter={() => {
                setSearchOpen(false);
                setCartPopupOpen(false);
                setActiveMenu("plus-size");
              }}
            >
              <Link
                to="/plus-size"
                onClick={(e) => handleNavNavigate(e, "/plus-size")}
              >
                Plus Size
              </Link>
            </li>

            <li
              onMouseEnter={() => {
                setSearchOpen(false);
                setCartPopupOpen(false);
                setActiveMenu("sustainability");
              }}
            >
              <Link
                to="/sustainability"
                onClick={(e) => handleNavNavigate(e, "/sustainability")}
              >
                Sustainability
              </Link>
            </li>
          </ul>

          <div>
            <button
              type="button"
              aria-label="Search"
              onClick={() => {
                setActiveMenu(null);
                setCartPopupOpen(false);
                setSearchOpen((prev) => !prev);
              }}
            >
              <Search size={18} />
            </button>

            <Link
              to="/login"
              aria-label="Account"
              onClick={(e) => handleNavNavigate(e, "/login")}
            >
              <User size={18} />
            </Link>

            <Link
              to="/favorites"
              aria-label="Favorites"
              onClick={(e) => handleNavNavigate(e, "/favorites")}
            >
              <Heart size={18} />
            </Link>

            <button
              type="button"
              aria-label="Shopping Bag"
              onClick={() => {
                setActiveMenu(null);
                setSearchOpen(false);
                setCartPopupOpen((prev) => !prev);
              }}
            >
              <ShoppingBag size={18} />
              {totalCount > 0 && <span>{totalCount}</span>}
            </button>
          </div>
        </nav>

        {/* Search Drawer */}
        {searchOpen && (
          <div className="nav-search-drawer">
            <form onSubmit={handleSearchSubmit}>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
              />
              <button type="submit">Search</button>
            </form>
          </div>
        )}

        {/* 1. COLLECTION MEGA MENU */}
        {activeMenu === "collection" && (
          <div className="mega-menu-panel">
            <div className="mega-menu-inner">
              <div className="mega-menu-cols">
                <div>
                  <h4>Category</h4>
                  <ul>
                    <li>
                      <Link
                        to="/shop-all"
                        onClick={(e) => handleNavNavigate(e, "/shop-all")}
                      >
                        Shop All
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/shop-all?category=blouses-and-tops"
                        onClick={(e) =>
                          handleNavNavigate(e, "/shop-all?category=blouses-and-tops")
                        }
                      >
                        Blouses &amp; Top
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/shop-all?category=pants"
                        onClick={(e) =>
                          handleNavNavigate(e, "/shop-all?category=pants")
                        }
                      >
                        Pants
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/shop-all?category=dresses-and-jumpsuits"
                        onClick={(e) =>
                          handleNavNavigate(
                            e,
                            "/shop-all?category=dresses-and-jumpsuits"
                          )
                        }
                      >
                        Dresses &amp; Jumpsuits
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/shop-all?category=outerwear-and-jackets"
                        onClick={(e) =>
                          handleNavNavigate(
                            e,
                            "/shop-all?category=outerwear-and-jackets"
                          )
                        }
                      >
                        Outerwear &amp; Jackets
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/shop-all?category=pullovers"
                        onClick={(e) =>
                          handleNavNavigate(e, "/shop-all?category=pullovers")
                        }
                      >
                        Pullovers
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/shop-all?category=tees"
                        onClick={(e) =>
                          handleNavNavigate(e, "/shop-all?category=tees")
                        }
                      >
                        Tees
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/shop-all?category=shorts-and-skirts"
                        onClick={(e) =>
                          handleNavNavigate(
                            e,
                            "/shop-all?category=shorts-and-skirts"
                          )
                        }
                      >
                        Shorts &amp; Skirts
                      </Link>
                    </li>
                  </ul>
                </div>

                <div>
                  <h4>Featured</h4>
                  <ul>
                    <li>
                      <Link
                        to="/shop-all?collection=new-in"
                        onClick={(e) =>
                          handleNavNavigate(e, "/shop-all?collection=new-in")
                        }
                      >
                        New In
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/modiweek"
                        onClick={(e) => handleNavNavigate(e, "/modiweek")}
                      >
                        Modiweek
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/plus-size"
                        onClick={(e) => handleNavNavigate(e, "/plus-size")}
                      >
                        Plus Size
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/shop-all?collection=best-sellers"
                        onClick={(e) =>
                          handleNavNavigate(
                            e,
                            "/shop-all?collection=best-sellers"
                          )
                        }
                      >
                        Best Seller
                      </Link>
                    </li>
                  </ul>
                </div>

                <div>
                  <h4>More</h4>
                  <ul>
                    <li>
                      <Link
                        to="/bundles"
                        onClick={(e) => handleNavNavigate(e, "/bundles")}
                      >
                        Bundles
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/shop-all?collection=occasion-wear"
                        onClick={(e) =>
                          handleNavNavigate(
                            e,
                            "/shop-all?collection=occasion-wear"
                          )
                        }
                      >
                        Occasion Wear
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/shop-all?collection=matching-set"
                        onClick={(e) =>
                          handleNavNavigate(
                            e,
                            "/shop-all?collection=matching-set"
                          )
                        }
                      >
                        Matching Set
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/shop-all?collection=suiting"
                        onClick={(e) =>
                          handleNavNavigate(e, "/shop-all?collection=suiting")
                        }
                      >
                        Suiting
                      </Link>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="mega-menu-cards">
                <Link
                  to="/shop-all?category=blouses-and-tops"
                  onClick={(e) =>
                    handleNavNavigate(e, "/shop-all?category=blouses-and-tops")
                  }
                >
                  <img
                    src={resolveMenuImg(
                      0,
                      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400"
                    )}
                    alt="Blouses"
                  />
                  <span>Blouses</span>
                </Link>
                <Link
                  to="/plus-size"
                  onClick={(e) => handleNavNavigate(e, "/plus-size")}
                >
                  <img
                    src={resolveMenuImg(
                      1,
                      "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=400"
                    )}
                    alt="Plus Size"
                  />
                  <span>Plus Size</span>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* 2. NEW IN MEGA MENU */}
        {activeMenu === "new-in" && (
          <div className="mega-menu-panel">
            <div className="mega-menu-inner">
              <div className="mega-menu-cols">
                <div>
                  <h4>Category</h4>
                  <ul>
                    <li>
                      <Link
                        to="/shop-all"
                        onClick={(e) => handleNavNavigate(e, "/shop-all")}
                      >
                        Shop All
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/shop-all?category=blouses-and-tops"
                        onClick={(e) =>
                          handleNavNavigate(e, "/shop-all?category=blouses-and-tops")
                        }
                      >
                        Tops &amp; Blouses
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/shop-all?category=tees"
                        onClick={(e) =>
                          handleNavNavigate(e, "/shop-all?category=tees")
                        }
                      >
                        Tees
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/shop-all?category=pants"
                        onClick={(e) =>
                          handleNavNavigate(e, "/shop-all?category=pants")
                        }
                      >
                        Pants
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/shop-all?category=outerwear-and-jackets"
                        onClick={(e) =>
                          handleNavNavigate(
                            e,
                            "/shop-all?category=outerwear-and-jackets"
                          )
                        }
                      >
                        Jackets &amp; Outerwears
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/shop-all?category=pullovers"
                        onClick={(e) =>
                          handleNavNavigate(e, "/shop-all?category=pullovers")
                        }
                      >
                        Pullovers
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/shop-all?category=dresses-and-jumpsuits"
                        onClick={(e) =>
                          handleNavNavigate(
                            e,
                            "/shop-all?category=dresses-and-jumpsuits"
                          )
                        }
                      >
                        Dresses &amp; Jumpsuits
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/shop-all?category=shorts-and-skirts"
                        onClick={(e) =>
                          handleNavNavigate(
                            e,
                            "/shop-all?category=shorts-and-skirts"
                          )
                        }
                      >
                        Shorts &amp; Skirts
                      </Link>
                    </li>
                  </ul>
                </div>

                <div>
                  <h4>Trending</h4>
                  <ul>
                    <li>
                      <Link
                        to="/plus-size"
                        onClick={(e) => handleNavNavigate(e, "/plus-size")}
                      >
                        Plus Size
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/shop-all?collection=fall-collection"
                        onClick={(e) =>
                          handleNavNavigate(
                            e,
                            "/shop-all?collection=fall-collection"
                          )
                        }
                      >
                        Fall Collection
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/modiweek"
                        onClick={(e) => handleNavNavigate(e, "/modiweek")}
                      >
                        Modiweek
                      </Link>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="mega-menu-cards">
                <Link
                  to="/shop-all?collection=fall-collection"
                  onClick={(e) =>
                    handleNavNavigate(e, "/shop-all?collection=fall-collection")
                  }
                >
                  <img
                    src={resolveMenuImg(
                      2,
                      "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=400"
                    )}
                    alt="Fall Collection"
                  />
                  <span>Fall Collection</span>
                </Link>
                <Link
                  to="/shop-all?category=blouses-and-tops"
                  onClick={(e) =>
                    handleNavNavigate(e, "/shop-all?category=blouses-and-tops")
                  }
                >
                  <img
                    src={resolveMenuImg(
                      3,
                      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400"
                    )}
                    alt="Blouses"
                  />
                  <span>Blouses</span>
                </Link>
                <Link
                  to="/shop-all?category=dresses-and-jumpsuits"
                  onClick={(e) =>
                    handleNavNavigate(
                      e,
                      "/shop-all?category=dresses-and-jumpsuits"
                    )
                  }
                >
                  <img
                    src={resolveMenuImg(
                      4,
                      "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=400"
                    )}
                    alt="Dresses"
                  />
                  <span>Dresses</span>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* 3. PLUS SIZE MEGA MENU */}
        {activeMenu === "plus-size" && (
          <div className="mega-menu-panel">
            <div className="mega-menu-inner">
              <div className="mega-menu-cols">
                <div>
                  <h4>Category</h4>
                  <ul>
                    <li>
                      <Link
                        to="/plus-size"
                        onClick={(e) => handleNavNavigate(e, "/plus-size")}
                      >
                        Shop All Plus Size
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/plus-size?category=tops"
                        onClick={(e) =>
                          handleNavNavigate(e, "/plus-size?category=tops")
                        }
                      >
                        Tops &amp; Blouses
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/plus-size?category=dresses"
                        onClick={(e) =>
                          handleNavNavigate(e, "/plus-size?category=dresses")
                        }
                      >
                        Dresses
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/plus-size?category=pants"
                        onClick={(e) =>
                          handleNavNavigate(e, "/plus-size?category=pants")
                        }
                      >
                        Pants
                      </Link>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="mega-menu-cards">
                <Link
                  to="/plus-size"
                  onClick={(e) => handleNavNavigate(e, "/plus-size")}
                >
                  <img
                    src={resolveMenuImg(
                      1,
                      "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=400"
                    )}
                    alt="Plus Size Edit"
                  />
                  <span>Plus Size Edit</span>
                </Link>
                <Link
                  to="/bundles"
                  onClick={(e) => handleNavNavigate(e, "/bundles")}
                >
                  <img
                    src={resolveMenuImg(
                      5,
                      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400"
                    )}
                    alt="Bundles"
                  />
                  <span>Bundles</span>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* 4. SUSTAINABILITY MEGA MENU */}
        {activeMenu === "sustainability" && (
          <div className="mega-menu-panel">
            <div className="mega-menu-inner">
              <div className="mega-menu-cols">
                <div>
                  <h4>Sustainability</h4>
                  <ul>
                    <li>
                      <Link
                        to="/sustainability"
                        onClick={(e) => handleNavNavigate(e, "/sustainability")}
                      >
                        Mission
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/sustainability/materials"
                        onClick={(e) =>
                          handleNavNavigate(e, "/sustainability/materials")
                        }
                      >
                        Materials
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/sustainability/mission"
                        onClick={(e) =>
                          handleNavNavigate(e, "/sustainability/mission")
                        }
                      >
                        Processing &amp; People
                      </Link>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="mega-menu-cards">
                <Link
                  to="/sustainability"
                  onClick={(e) => handleNavNavigate(e, "/sustainability")}
                >
                  <img
                    src={resolveMenuImg(
                      0,
                      "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=400"
                    )}
                    alt="Our Mission"
                  />
                  <span>Our Mission</span>
                </Link>
                <Link
                  to="/sustainability/materials"
                  onClick={(e) =>
                    handleNavNavigate(e, "/sustainability/materials")
                  }
                >
                  <img
                    src={resolveMenuImg(
                      2,
                      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400"
                    )}
                    alt="Sustainably Sourced Materials"
                  />
                  <span>Materials</span>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* MINI CART (BAG POPOVER) */}
        {cartPopupOpen && (
          <div className="mini-cart-popover">
            <div className="mini-cart-head">
              <strong>Your Bag ({totalCount})</strong>
              <button
                type="button"
                aria-label="Close bag popup"
                onClick={() => setCartPopupOpen(false)}
              >
                <X size={16} />
              </button>
            </div>

            {cartItems.length === 0 ? (
              <div className="mini-cart-empty">
                <p>Your shopping bag is empty.</p>
                <Link
                  to="/shop-all"
                  className="cart-green-btn"
                  onClick={(e) => handleNavNavigate(e, "/shop-all")}
                >
                  Explore Collection
                </Link>
              </div>
            ) : (
              <>
                <div className="mini-cart-items">
                  {cartItems.map((item, idx) => {
                    const id = item?.productId ?? item?._id ?? item?.id ?? idx;
                    const rawQty = Number(item?.quantity ?? item?.qty ?? 1);
                    const qty =
                      Number.isFinite(rawQty) && rawQty > 0
                        ? Math.floor(rawQty)
                        : 1;
                    const rawPrice = Number(item?.price ?? item?.finalPrice ?? 0);
                    const price =
                      Number.isFinite(rawPrice) && rawPrice >= 0 ? rawPrice : 0;

                    return (
                      <div
                        key={`${id}-${item?.size ?? ""}-${item?.color ?? ""}-${idx}`}
                        className="mini-cart-item"
                      >
                        {item?.image && (
                          <img
                            src={getServerImage(item.image)}
                            alt={item?.name || "Item"}
                          />
                        )}
                        <div className="mini-cart-item-info">
                          <div className="mini-cart-item-top">
                            <Link
                              to={`/product/${id}`}
                              onClick={(e) =>
                                handleNavNavigate(e, `/product/${id}`)
                              }
                            >
                              {item?.name}
                            </Link>
                            <button
                              type="button"
                              className="mini-cart-delete-x"
                              aria-label="Delete item"
                              onClick={() =>
                                dispatch(
                                  removeFromCart({
                                    productId: id,
                                    size: item?.size,
                                    color: item?.color,
                                  })
                                )
                              }
                            >
                              <X size={14} />
                            </button>
                          </div>

                          {(item?.size || item?.color) && (
                            <span className="mini-cart-variant">
                              {item?.size ? `Size: ${item.size}` : ""}
                              {item?.size && item?.color ? " · " : ""}
                              {item?.color ? `Color: ${item.color}` : ""}
                            </span>
                          )}

                          <span>
                            {qty} × ${price.toFixed(2)}
                          </span>

                          <div className="mini-cart-item-actions">
                            <button
                              type="button"
                              onClick={() =>
                                dispatch(
                                  updateQuantity({
                                    productId: id,
                                    size: item?.size,
                                    color: item?.color,
                                    quantity: qty - 1,
                                  })
                                )
                              }
                            >
                              −
                            </button>
                            <strong className="mini-cart-qty-badge">
                              {qty}x
                            </strong>
                            <button
                              type="button"
                              onClick={() =>
                                dispatch(
                                  updateQuantity({
                                    productId: id,
                                    size: item?.size,
                                    color: item?.color,
                                    quantity: qty + 1,
                                  })
                                )
                              }
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mini-cart-footer">
                  <div className="mini-cart-subtotal">
                    <span>Subtotal</span>
                    <strong>${subtotal.toFixed(2)}</strong>
                  </div>
                  <div className="mini-cart-btns">
                    <Link
                      to="/cart"
                      className="mini-cart-open-page"
                      onClick={(e) => handleNavNavigate(e, "/cart")}
                    >
                      Open Cart Page
                    </Link>
                    <Link
                      to="/checkout/information"
                      className="cart-green-btn"
                      onClick={(e) =>
                        handleNavNavigate(e, "/checkout/information")
                      }
                    >
                      Checkout
                    </Link>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </header>

      <main>
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}

export default MainLayout;