import { Outlet, Link } from "react-router-dom";

function CheckoutLayout() {
  return (
    <>
      <header className="checkout-header">
        <Link to="/">modimal</Link>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
}

export default CheckoutLayout;
