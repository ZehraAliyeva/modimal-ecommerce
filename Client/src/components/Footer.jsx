import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-newsletter">
          <h3>Join Our Club, Get 15% Off For Your Birthday</h3>
          <form className="footer-form" onSubmit={(e) => e.preventDefault()}>
            <input type="email" placeholder="Enter Your Email Address" />
            <button type="submit">→</button>
          </form>
          <label className="footer-check">
            <input type="checkbox" />
            <span>
              By Submitting your email, you agree to receive advertising emails
              from Modimal.
            </span>
          </label>
        </div>

        <div className="footer-column">
          <h4>About Modimal</h4>
          <Link to="/shop-all">Collection</Link>
          <Link to="/sustainability">Sustainability</Link>
          <a href="#">Privacy Policy</a>
          <a href="#">Support System</a>
          <a href="#">Terms & Condition</a>
          <a href="#">Copyright Notice</a>
        </div>

        <div className="footer-column">
          <h4>Help & Support</h4>
          <a href="#">Orders & Shipping</a>
          <a href="#">Returns & Refunds</a>
          <Link to="/faqs">FAQs</Link>
          <Link to="/contact">Contact Us</Link>
        </div>

        <div className="footer-column">
          <h4>Join Up</h4>
          <a href="#">Modimal Club</a>
          <a href="#">Careers</a>
          <a href="#">Visit Us</a>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="footer-bottom-left">
          <div className="footer-social">
            <a href="#" aria-label="Instagram">IG</a>
            <a href="#" aria-label="Facebook">FB</a>
            <a href="#" aria-label="Pinterest">PI</a>
            <a href="#" aria-label="TikTok">TT</a>
          </div>
          <p className="footer-copy">© 2023 modimal. All Rights Reserved.</p>
        </div>
        <button className="footer-chat" aria-label="Chat">Chat</button>
      </div>
    </footer>
  );
}

export default Footer;
