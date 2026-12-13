import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { getServerImage } from "../services/api";

function Information() {
  const navigate = useNavigate();
  const cartItems = useSelector((state) => state.cart.items);
  const savedUser = JSON.parse(localStorage.getItem("user") || "null");
  const savedInfo = JSON.parse(sessionStorage.getItem("checkoutInfo") || "{}");

  const [form, setForm] = useState({
    email: savedInfo.email || savedUser?.email || "",
    firstName: savedInfo.firstName || "",
    lastName: savedInfo.lastName || "",
    address: savedInfo.address || "",
    apartment: savedInfo.apartment || "",
    city: savedInfo.city || "",
    postalCode: savedInfo.postalCode || "",
    phone: savedInfo.phone || "",
  });

  const subtotal = cartItems.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handleContinue(e) {
    e.preventDefault();
    sessionStorage.setItem("checkoutInfo", JSON.stringify(form));
    navigate("/checkout/shipping");
  }

  return (
    <div>
      <div>
        <nav>
          <Link to="/cart">Cart</Link>
          <span>/</span>
          <strong>Information</strong>
          <span>/</span>
          <span>Shipping</span>
          <span>/</span>
          <span>Payment</span>
        </nav>

        <form onSubmit={handleContinue}>
          <h2>Contact</h2>
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            required
          />

          <h2>Shipping Address</h2>
          <div>
            <input
              type="text"
              name="firstName"
              placeholder="First Name"
              value={form.firstName}
              onChange={handleChange}
              required
            />
            <input
              type="text"
              name="lastName"
              placeholder="Last Name"
              value={form.lastName}
              onChange={handleChange}
              required
            />
          </div>

          <input
            type="text"
            name="address"
            placeholder="Address"
            value={form.address}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="apartment"
            placeholder="Apartment, suite, etc. (optional)"
            value={form.apartment}
            onChange={handleChange}
          />

          <div>
            <input
              type="text"
              name="postalCode"
              placeholder="Postal Code"
              value={form.postalCode}
              onChange={handleChange}
              required
            />
            <input
              type="text"
              name="city"
              placeholder="City"
              value={form.city}
              onChange={handleChange}
              required
            />
          </div>

          <input
            type="tel"
            name="phone"
            placeholder="Phone"
            value={form.phone}
            onChange={handleChange}
            required
          />

          <div>
            <Link to="/cart">Return to Cart</Link>
            <button type="submit">Continue to Shipping</button>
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
            <span>Free</span>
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

export default Information;