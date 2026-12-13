import React from "react";
import { Link } from "react-router-dom";
import { XCircle } from "lucide-react";

function PaymentFailed() {
  const errorMsg =
    sessionStorage.getItem("lastPaymentError") ||
    "Unfortunately, your payment could not be processed.";

  return (
    <div>
      <XCircle size={48} />
      <h1>Payment Failed</h1>
      <p>{errorMsg}</p>
      <div>
        <Link to="/checkout/payment">Try Again</Link>
        <Link to="/cart">Return to Cart</Link>
      </div>
    </div>
  );
}

export default PaymentFailed;