import { useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import CheckoutLayout from "./layouts/CheckoutLayout";
import Home from "./pages/Home";
import Search from "./pages/Search";
import Favorites from "./pages/Favorites";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Welcome from "./pages/Welcome";
import Account from "./pages/Account";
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
import { getToken } from "./utils/auth";

function ProtectedRoute({ children }) {
  const location = useLocation();
  if (!getToken()) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }
  return children;
}

function RouteResetHandler() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });

    document.querySelectorAll(".mega-menu-panel, .nav-search-drawer").forEach((el) => {
      el.setAttribute("data-closed-on-route", "true");
    });

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  }, [pathname, search]);

  return null;
}

function App() {
  return (
    <>
      <RouteResetHandler />
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route
            path="/favorites"
            element={
              <ProtectedRoute>
                <Favorites />
              </ProtectedRoute>
            }
          />
          <Route path="/wishlist" element={<Navigate to="/favorites" replace />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/welcome"
            element={
              <ProtectedRoute>
                <Welcome />
              </ProtectedRoute>
            }
          />
          <Route
            path="/account"
            element={
              <ProtectedRoute>
                <Account />
              </ProtectedRoute>
            }
          />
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
          <Route
            path="/checkout/information"
            element={
              <ProtectedRoute>
                <Information />
              </ProtectedRoute>
            }
          />
          <Route
            path="/checkout/shipping"
            element={
              <ProtectedRoute>
                <Shipping />
              </ProtectedRoute>
            }
          />
          <Route
            path="/checkout/payment"
            element={
              <ProtectedRoute>
                <Payment />
              </ProtectedRoute>
            }
          />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default App;