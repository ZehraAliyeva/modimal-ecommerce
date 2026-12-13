import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { clearCart } from "../store/slices/cartSlice";
import API, { getServerImage } from "../services/api";

function Payment() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const cartItems = useSelector((state) => state.cart.items);

  const savedInfo = JSON.parse(sessionStorage.getItem("checkoutInfo") || "{}");
  const savedShipping = JSON.parse(
    sessionStorage.getItem("checkoutShipping") || '{"cost":0}'
  );

  const [cardNumber, setCardNumber] = useState("");
  const [nameOnCard, setNameOnCard] = useState("");
  const [expiry, setExpiry] = useState("");
  const [securityCode, setSecurityCode] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const subtotal = cartItems.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
  const tax = subtotal * 0.08;
  const total = subtotal + tax + Number(savedShipping.cost || 0);

  async function handlePayNow(e) {
    e.preventDefault();
    setError("");

    const token = localStorage.getItem("token");
    if (!token) {
      setError("Please log in before completing payment.");
      return;
    }

    if (cartItems.length === 0) return;

    setSubmitting(true);
    try {
      // Backend yalniz paymentMethod, idempotencyKey ve typed items qebul edir (kart melumatlari gonderilmir)
      const body = {
        paymentMethod: "demo",
        idempotencyKey: `checkout-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
        items: cartItems.map((item) => ({
          type: "product",
          productId: item.productId,
          quantity: item.quantity,
          ...(item.size && item.size !== "One Size" ? { size: item.size } : {}),
        })),
      };

      const res = await API.post("/payment/checkout", body, {
        headers: { Authorization: `Bearer ${token}` },
      });

      sessionStorage.setItem("lastPayment", JSON.stringify(res.data));
      sessionStorage.removeItem("checkoutInfo");
      sessionStorage.removeItem("checkoutShipping");
      dispatch(clearCart());
      navigate("/checkout/success");
    } catch (err) {
      sessionStorage.setItem(
        "lastPaymentError",
        err.response?.data?.message || "Payment failed. Please try again."
      );
      navigate("/checkout/failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div>
        <nav>
          <Link to="/cart">Cart</Link>
          <span>/</span>
          <Link to="/checkout/information">Information</Link>
          <span>/</span>
          <Link to="/checkout/shipping">Shipping</Link>
          <span>/</span>
          <strong>Payment</strong>
        </nav>

        <div>
          <div>
            <span>Contact</span>
            <span>{savedInfo.email || "—"}</span>
            <Link to="/checkout/information">Change</Link>
          </div>
          <div>
            <span>Ship to</span>
            <span>
              {savedInfo.address}, {savedInfo.city}
            </span>
            <Link to="/checkout/information">Change</Link>
          </div>
        </div>

        <form onSubmit={handlePayNow}>
          <h2>Payment</h2>
          <p>All transactions are secure and encrypted (Demo Mode).</p>

          {error && <p>{error}</p>}

          <div>
            <input
              type="text"
              placeholder="Card Number"
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
              required
            />
          </div>

          <div>
            <input
              type="text"
              placeholder="Name on Card"
              value={nameOnCard}
              onChange={(e) => setNameOnCard(e.target.value)}
              required
            />
          </div>

          <div>
            <input
              type="text"
              placeholder="Expiration Date (MM/YY)"
              value={expiry}
              onChange={(e) => setExpiry(e.target.value)}
              required
            />
            <input
              type="text"
              placeholder="Security Code"
              value={securityCode}
              onChange={(e) => setSecurityCode(e.target.value)}
              required
            />
          </div>

          <div>
            <Link to="/checkout/shipping">Return to Shipping</Link>
            <button type="submit" disabled={submitting}>
              {submitting ? "Processing..." : "Pay Now"}
            </button>
          </div>
        </form>
      </div>

      <aside>
        <h3>Your Cart</h3>
        {cartItems.map((item) => (
          <div key={`${item.productId}-${item.size}-${item.color}`}>
            <img src={getServerImage(item.image)} alt={item.name} />
            <div>
              <p>{item.name}</p>
              <span>Size: {item.size}</span>
              <span>Qty: {item.quantity}</span>
            </div>
            <strong>${(Number(item.price) * item.quantity).toFixed(2)}</strong>
          </div>
        ))}

        <div>
          <div>
            <span>Subtotal</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          <div>
            <span>Tax</span>
            <span>${tax.toFixed(2)}</span>
          </div>
          <div>
            <span>Shipping</span>
            <span>{savedShipping.cost === 0 ? "Free" : `$${savedShipping.cost.toFixed(2)}`}</span>
          </div>
          <div>
            <strong>Total Orders:</strong>
            <strong>${total.toFixed(2)}</strong>
          </div>
        </div>
      </aside>
    </div>
  );
}

export default Payment;