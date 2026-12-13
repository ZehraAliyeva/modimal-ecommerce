import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MessageSquare } from "lucide-react";

function Footer() {
  const [email, setEmail] = useState("");
  const [agreed, setAgreed] = useState(false);

  function handleSubscribe(e) {
    e.preventDefault();
    if (!email || !agreed) return;
    setEmail("");
  }

  return (
    <footer>
      <div>
        <div>
          <h3>Join Our Club, Get 15% Off For Your Birthday</h3>

          <form onSubmit={handleSubscribe}>
            <input
              type="email"
              placeholder="Enter Your Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button type="submit">
              <ArrowRight size={16} />
            </button>
          </form>

          <label>
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
            />
            <span>
              By Submitting your email, you agree to receive advertising emails from Modimal.
            </span>
          </label>

          <div>
            <a href="https://instagram.com" target="_blank" rel="noreferrer">Instagram</a>
            <a href="https://facebook.com" target="_blank" rel="noreferrer">Facebook</a>
            <a href="https://pinterest.com" target="_blank" rel="noreferrer">Pinterest</a>
            <a href="https://tiktok.com" target="_blank" rel="noreferrer">TikTok</a>
          </div>

          <p>© 2023 Modimal. All Rights Reserved.</p>
        </div>

        <div>
          <h4>About Modimal</h4>
          <Link to="/shop-all">Collection</Link>
          <Link to="/sustainability">Sustainability</Link>
          <Link to="/sustainability-mission">Privacy Policy</Link>
          <Link to="/faqs">Support System</Link>
          <Link to="/sustainability-materials">Terms & Condition</Link>
          <Link to="/sustainability">Copyright Notice</Link>
        </div>

        <div>
          <h4>Help & Support</h4>
          <Link to="/shipping">Orders & Shipping</Link>
          <Link to="/faqs">Returns & Refunds</Link>
          <Link to="/faqs">FAQs</Link>
          <Link to="/contact">Contact Us</Link>
        </div>

        <div>
          <h4>Join Up</h4>
          <Link to="/register">Modimal Club</Link>
          <Link to="/contact">Careers</Link>
          <Link to="/contact">Visit Us</Link>
        </div>
      </div>

      <button type="button">
        <MessageSquare size={18} />
      </button>
    </footer>
  );
}

export default Footer;