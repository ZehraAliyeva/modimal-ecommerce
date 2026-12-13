import React from "react";
import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div className="status-page-box">
      <h2>404 — Page Not Found</h2>
      <p>The page you are looking for does not exist or has been moved.</p>
      <Link to="/" className="primary-btn">
        Back to Home
      </Link>
    </div>
  );
}

export default NotFound;