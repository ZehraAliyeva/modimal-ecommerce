import React from "react";
import { Link } from "react-router-dom";
import { CheckCircle } from "lucide-react";

function PaymentSuccess() {
  const payment = JSON.parse(sessionStorage.getItem("lastPayment") || "null");

  return (
    <div>
      <CheckCircle size={48} />
      <h1>Payment Successful</h1>
      <p>Thank you for your order. Your payment has been confirmed.</p>
      {payment?.paymentId && <p>Order Reference: {payment.paymentId}</p>}
      {payment?.total && (
        <p>
          Paid Amount: ${payment.total} {payment.currency || "USD"}
        </p>
      )}
      <Link to="/shop-all">Continue Shopping</Link>
    </div>
  );
}

export default PaymentSuccess;