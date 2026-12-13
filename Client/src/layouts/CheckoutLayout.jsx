import React from "react";
import { Link, Outlet } from "react-router-dom";

function CheckoutLayout() {
  return (
    <div>
      <header>
        <Link to="/">
          <strong>modimal.</strong>
          <span>women clothing</span>
        </Link>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}

export default CheckoutLayout;