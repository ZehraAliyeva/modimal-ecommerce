import { Routes, Route } from "react-router-dom";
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

function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/search" element={<Search />} />
        <Route path="/favorites" element={<Favorites />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/shop-all" element={<ShopAll />} />
        <Route path="/plus-size" element={<PlusSize />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/sustainability" element={<Sustainability />} />
        <Route path="/sustainability/mission" element={<SustainabilityMission />} />
        <Route path="/sustainability/materials" element={<SustainabilityMaterials />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/faqs" element={<Faqs />} />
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
  );
}

export default App;