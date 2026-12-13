import { useEffect } from "react";
import { Routes, Route, Navigate, useLocation, useNavigate } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import CheckoutLayout from "./layouts/CheckoutLayout";
import Home from "./pages/Home";
import Search from "./pages/Search";
import Favorites from "./pages/Favorites";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Welcome from "./pages/Welcome";
import ShopAll from "./pages/ShopAll";
import PlusSize from "./pages/PlusSize";
import Modiweek from "./pages/Modiweek";
import Bundles from "./pages/Bundles";
import ProductDetail from "./pages/ProductDetail";
import Sustainability from "./pages/Sustainability";
import SustainabilityMission from "./pages/SustainabilityMission";
import SustainabilityMaterials from "./pages/SustainabilityMaterials";
import Contact from "./pages/Contact";
import Faqs from "./pages/Faqs";
import Cart from "./pages/Cart";
import Information from "./pages/Information";
import Shipping from "./pages/Shipping";
import Payment from "./pages/Payment";
import PaymentSuccess from "./pages/PaymentSuccess";
import PaymentFailed from "./pages/PaymentFailed";
import NotFound from "./pages/NotFound";

function RootNavigationGuard() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });

    document.querySelectorAll(".mega-menu-panel, .nav-search-drawer, .mini-cart-popover").forEach((el) => {
      el.setAttribute("data-closed", "true");
    });
  }, [pathname, search]);

  useEffect(() => {
    const onDocClick = (e) => {
      const target = e.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest("header a, nav a, footer a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (!href || !href.startsWith("/") || href.startsWith("//")) return;

      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;

      const currentFull = `${window.location.pathname}${window.location.search}`;
      if (href !== currentFull) {
        e.preventDefault();
        navigate(href);
      }
    };

    document.addEventListener("click", onDocClick, true);
    return () => document.removeEventListener("click", onDocClick, true);
  }, [navigate]);

  return null;
}

function App() {
  return (
    <>
      <RootNavigationGuard />
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/wishlist" element={<Navigate to="/favorites" replace />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/welcome" element={<Welcome />} />
          <Route path="/shop-all" element={<ShopAll />} />
          <Route path="/plus-size" element={<PlusSize />} />
          <Route path="/modiweek" element={<Modiweek />} />
          <Route path="/bundles" element={<Bundles />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/sustainability" element={<Sustainability />} />
          <Route path="/sustainability/mission" element={<SustainabilityMission />} />
          <Route path="/sustainability-mission" element={<SustainabilityMission />} />
          <Route path="/sustainability/materials" element={<SustainabilityMaterials />} />
          <Route path="/sustainability-materials" element={<SustainabilityMaterials />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/faqs" element={<Faqs />} />
          <Route path="/faq" element={<Navigate to="/faqs" replace />} />
          <Route path="/checkout/success" element={<PaymentSuccess />} />
          <Route path="/checkout/failed" element={<PaymentFailed />} />
        </Route>

        <Route element={<CheckoutLayout />}>
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout/information" element={<Information />} />
          <Route path="/checkout/shipping" element={<Shipping />} />
          <Route path="/checkout/payment" element={<Payment />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default App;