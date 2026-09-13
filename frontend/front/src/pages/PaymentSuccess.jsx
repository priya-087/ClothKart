
import React, { useEffect, useState, useContext } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";

const PaymentSuccess = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const { placeOrder } = useContext(ShopContext);

  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const orderId =
    searchParams.get("order_id") ||
    searchParams.get("orderId");

  useEffect(() => {
    const completeOrder = async () => {
      try {
        // Pending online order localStorage se nikalo
        const pendingOrder = localStorage.getItem(
          "clothkart_pending_online_order"
        );

        if (!pendingOrder) {
          setError("Order information not found.");
          setLoading(false);
          return;
        }

        const orderData = JSON.parse(pendingOrder);

        console.log(
          "Pending Online Order:",
          orderData
        );

        // Order ko backend/MongoDB me save karo
        const result = await placeOrder(
          orderData.formData,
          "ONLINE"
        );

        if (result) {
          // Pending order hata do
          localStorage.removeItem(
            "clothkart_pending_online_order"
          );

          setSuccess(true);
        } else {
          setError(
            "Payment successful but order could not be saved."
          );
        }
      } catch (err) {
        console.error(
          "Complete Online Order Error:",
          err
        );

        setError(
          "Something went wrong while saving your order."
        );
      } finally {
        setLoading(false);
      }
    };

    completeOrder();
  }, [placeOrder]);

  // =========================
  // LOADING
  // =========================
  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-center">

          <div className="w-12 h-12 border-4 border-gray-300 border-t-black rounded-full animate-spin mx-auto mb-5"></div>

          <h2 className="text-xl font-semibold mb-2">
            Confirming Your Order...
          </h2>

          <p className="text-gray-500">
            Please wait while we save your order.
          </p>

        </div>
      </div>
    );
  }

  // =========================
  // ERROR
  // =========================
  if (error) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">

        <div className="text-center max-w-md">

          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-5">
            <span className="text-4xl text-red-600">
              !
            </span>
          </div>

          <h1 className="text-2xl font-bold mb-3">
            Order Could Not Be Saved
          </h1>

          <p className="text-gray-600 mb-6">
            {error}
          </p>

          <button
            onClick={() => navigate("/orders")}
            className="bg-black text-white px-6 py-3 rounded-md"
          >
            Go To Orders
          </button>

        </div>

      </div>
    );
  }

  // =========================
  // SUCCESS
  // =========================
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">

      <div className="text-center max-w-md w-full">

        {/* SUCCESS ICON */}
        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <span className="text-5xl text-green-600">
            ✓
          </span>
        </div>

        <h1 className="text-3xl font-bold mb-3">
          Payment Successful!
        </h1>

        <p className="text-gray-600 mb-6">
          Your payment was successful and your order
          has been placed successfully.
        </p>

        {orderId && (
          <div className="bg-gray-100 rounded-lg p-4 mb-6">

            <p className="text-sm text-gray-500 mb-1">
              Cashfree Order ID
            </p>

            <p className="font-semibold break-all">
              {orderId}
            </p>

          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 justify-center">

          <button
            onClick={() => navigate("/orders")}
            className="bg-black text-white px-6 py-3 rounded-md hover:bg-gray-800 transition"
          >
            View Orders
          </button>

          <button
            onClick={() => navigate("/collection")}
            className="border border-gray-300 px-6 py-3 rounded-md hover:bg-gray-100 transition"
          >
            Continue Shopping
          </button>

        </div>

      </div>

    </div>
  );
};

export default PaymentSuccess;

