import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { getServerImage } from "../services/api";

function Shipping() {
  const navigate = useNavigate();
  const cartItems = useSelector((state) => state.cart.items);
  const savedInfo = JSON.parse(sessionStorage.getItem("checkoutInfo") || "{}");
  const [shippingOption, setShippingOption] = useState("free");

  const subtotal = cartItems.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
  const tax = subtotal * 0.08;
  const shippingCost = shippingOption === "express" ? 15 : 0;
  const total = subtotal + tax + shippingCost;

  function handleContinue(e) {
    e.preventDefault();
    sessionStorage.setItem(
      "checkoutShipping",
      JSON.stringify({ option: shippingOption, cost: shippingCost })
    );
    navigate("/checkout/payment");
  }

  return (
    <div>
      <div>
        <nav>
          <Link to="/cart">Cart</Link>
          <span>/</span>
          <Link to="/checkout/information">Information</Link>
          <span>/</span>
          <strong>Shipping</strong>
          <span>/</span>
          <span>Payment</span>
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
              {savedInfo.address}, {savedInfo.city} {savedInfo.postalCode}
            </span>
            <Link to="/checkout/information">Change</Link>
          </div>
        </div>

        <form onSubmit={handleContinue}>
          <h2>Delivery Options</h2>

          <label>
            <input
              type="radio"
              name="shippingOption"
              value="free"
              checked={shippingOption === "free"}
              onChange={() => setShippingOption("free")}
            />
            <span>Standard Shipping (3–8 Business Days)</span>
            <strong>FREE</strong>
          </label>

          <label>
            <input
              type="radio"
              name="shippingOption"
              value="express"
              checked={shippingOption === "express"}
              onChange={() => setShippingOption("express")}
            />
            <span>Express Courier (1–2 Business Days)</span>
            <strong>$15.00</strong>
          </label>

          <div>
            <Link to="/checkout/information">Return to Information</Link>
            <button type="submit">Continue to Payment</button>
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
            <span>{shippingCost === 0 ? "Free" : `$${shippingCost.toFixed(2)}`}</span>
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

export default Shipping;