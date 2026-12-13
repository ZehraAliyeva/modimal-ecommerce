import React from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Sparkles, ArrowRight } from "lucide-react";

function Welcome() {
  return (
    <div data-page="welcome" className="welcome-page">
      <div className="welcome-card">
        <div className="welcome-icon">
          <CheckCircle2 size={34} strokeWidth={1.6} />
        </div>

        <span className="welcome-badge">
          <Sparkles size={13} /> MODIMAL CLUB MEMBER
        </span>

        <h1>Welcome to Modimal!</h1>

        <p className="welcome-text">
          Your account has been created successfully. As a welcome gift, enjoy{" "}
          <strong>15% off</strong> your first order with code{" "}
          <span className="welcome-code">MODIMAL15</span>.
        </p>

        <div className="welcome-actions">
          <Link to="/shop-all" className="welcome-primary-btn">
            <span>Start Shopping</span>
            <ArrowRight size={16} />
          </Link>
          <Link to="/modiweek" className="welcome-secondary-btn">
            Explore Modiweek
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Welcome;