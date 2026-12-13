import React from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Trash2, ArrowLeft } from "lucide-react";
import { updateQuantity, removeFromCart } from "../store/slices/cartSlice";
import { getServerImage } from "../services/api";

function Cart() {
  const dispatch = useDispatch();
  const rawItems = useSelector(
    (state) =>
      state?.cart?.items ??
      state?.cart?.cartItems ??
      state?.cart?.data?.items ??
      []
  );
  const cartItems = Array.isArray(rawItems) ? rawItems : [];

  const subtotal = cartItems.reduce(
    (sum, item) =>
      sum +
      Number(item?.price ?? item?.finalPrice ?? 0) *
        Number(item?.quantity ?? item?.qty ?? 1),
    0
  );
  const tax = subtotal * 0.08;
  const orderTotal = subtotal + tax;

  return (
    <div data-page="cart" className="cart-page">
      <div className="cart-top-bar">
        <Link to="/" className="cart-back-link">
          <ArrowLeft size={16} />
          <span>Back</span>
        </Link>

        <h1 className="cart-heading">Your Cart</h1>

        <Link to="/shop-all" className="cart-continue-link">
          Continue Shopping
        </Link>
      </div>

      {cartItems.length === 0 ? (
        <div className="cart-empty-card">
          <h2>Your Shopping Bag Is Empty</h2>
          <p>Discover Modimal And Add Products To Your Bag</p>
          <div className="cart-empty-actions">
            <Link to="/shop-all" className="cart-green-btn">
              Collection
            </Link>
            <Link to="/shop-all?collection=new-in" className="cart-green-btn">
              New In
            </Link>
            <Link to="/shop-all?collection=best-sellers" className="cart-green-btn">
              Best Sellers
            </Link>
          </div>
        </div>
      ) : (
        <div className="cart-content-grid">
          <div className="cart-items-col">
            <div className="cart-table-head">
              <span>Order Summary</span>
              <span>Price</span>
              <span>Quantity</span>
              <span>Total</span>
              <span />
            </div>

            {cartItems.map((item, idx) => {
              const id = item?.productId ?? item?._id ?? item?.id ?? idx;
              const qty = Math.max(1, Number(item?.quantity ?? item?.qty ?? 1));
              const price = Number(item?.price ?? item?.finalPrice ?? 0);
              const lineTotal = price * qty;
              const imgSrc = item?.image ? getServerImage(item.image) : "";

              return (
                <div
                  key={`${id}-${item?.size ?? ""}-${item?.color ?? ""}-${idx}`}
                  className="cart-row"
                >
                  <div className="cart-product-info">
                    {imgSrc && (
                      <Link to={`/product/${id}`} className="cart-thumb-link">
                        <img src={imgSrc} alt={item?.name || "Product"} />
                      </Link>
                    )}
                    <div className="cart-product-details">
                      <Link to={`/product/${id}`} className="cart-item-title">
                        {item?.name}
                      </Link>
                      {item?.size && <p>Size: {item.size}</p>}
                      {item?.color && <p>Color: {item.color}</p>}
                    </div>
                  </div>

                  <div className="cart-cell-price">${price.toFixed(2)}</div>

                  <div className="cart-qty-box">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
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
                    <span>{qty}</span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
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

                  <div className="cart-cell-total">${lineTotal.toFixed(2)}</div>

                  <button
                    type="button"
                    className="cart-remove-btn"
                    aria-label="Remove item"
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
                    <Trash2 size={17} />
                  </button>
                </div>
              );
            })}
          </div>

          <aside className="cart-summary-box">
            <div className="cart-summary-row">
              <span>Subtotal ({cartItems.length})</span>
              <strong>${subtotal.toFixed(2)}</strong>
            </div>
            <div className="cart-summary-row">
              <span>Tax</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="cart-summary-row">
              <span>Shipping</span>
              <span>Free</span>
            </div>
            <div className="cart-summary-row cart-summary-total">
              <span>Total Orders</span>
              <strong>${orderTotal.toFixed(2)}</strong>
            </div>
            <p className="cart-summary-note">
              The total amount you pay includes all applicable customs duties &amp;
              taxes. We guarantee no additional charges on delivery.
            </p>
            <Link to="/checkout/information" className="cart-green-btn cart-checkout-btn">
              Next
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}

export default Cart;