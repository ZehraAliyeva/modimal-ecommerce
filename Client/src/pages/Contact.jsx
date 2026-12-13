import React, { useState } from "react";

function Contact() {
  const [sent, setSent] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setSent(true);
  }

  return (
    <div className="page-container">
      <h2 className="section-title">Contact Us</h2>
      {sent ? (
        <p className="success-note">Thank you for contacting Modimal. We will reply shortly.</p>
      ) : (
        <form onSubmit={handleSubmit} className="contact-form">
          <input type="text" placeholder="Full Name" required />
          <input type="email" placeholder="Email Address" required />
          <textarea rows="5" placeholder="How can we help you?" required />
          <button type="submit" className="primary-btn">
            Send Message
          </button>
        </form>
      )}
    </div>
  );
}

export default Contact;