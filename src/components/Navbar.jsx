import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav>
      <Link to="/">modimal.</Link>
      <Link to="/shop-all">Collection</Link>
      <Link to="/shop-all">New In</Link>
      <Link to="/shop-all">Modiweek</Link>
      <Link to="/plus-size">Plus Size</Link>
      <Link to="/sustainability">Sustainability</Link>
      <Link to="/search">Search</Link>
      <Link to="/login">Account</Link>
      <Link to="/favorites">Favorites</Link>
      <Link to="/cart">Bag</Link>
    </nav>
  );
}

export default Navbar;
