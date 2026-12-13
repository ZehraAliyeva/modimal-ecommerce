import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { clearAuthSession, fetchCurrentUser, getSavedUser } from "../utils/auth";

function Account() {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => getSavedUser());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchCurrentUser().then((freshUser) => {
      if (!active) return;
      if (!freshUser) {
        navigate("/login", { replace: true });
      } else {
        setUser(freshUser);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [navigate]);

  const handleLogout = () => {
    clearAuthSession();
    navigate("/login", { replace: true });
  };

  if (loading && !user) {
    return (
      <div data-page="account" className="page-container">
        <p>Loading account...</p>
      </div>
    );
  }

  return (
    <div data-page="account" className="page-container">
      <div className="bundles-breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <span>My Account</span>
      </div>

      <div className="auth-card">
        <h1>My Account</h1>
        {user && (
          <div>
            <p>
              <strong>Name:</strong> {user.name || "Modimal Member"}
            </p>
            <p>
              <strong>Email:</strong> {user.email}
            </p>
          </div>
        )}

        <div style={{ display: "flex", gap: "12px", marginTop: "20px", flexWrap: "wrap" }}>
          <Link to="/favorites" className="cart-green-btn">
            My Favorites
          </Link>
          <Link to="/shop-all" className="mini-cart-open-page">
            Continue Shopping
          </Link>
          <button type="button" onClick={handleLogout}>
            Log Out
          </button>
        </div>
      </div>
    </div>
  );
}

export default Account;