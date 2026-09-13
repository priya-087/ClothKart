import React, {
  useContext,
  useState,
  useEffect,
} from "react";
import { ShopContext } from "../context/ShopContext";
import { Link } from "react-router-dom";
import { jsPDF } from "jspdf";

const Orders = () => {
  const {
    orders,
    currency,
    addToCart,
    ordersLoading,
    fetchOrders,
  } = useContext(ShopContext);

  const [cancellingId, setCancellingId] = useState(null);

  // =====================================================
  // REVIEW STATES
  // =====================================================

  const [reviewItem, setReviewItem] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  // =====================================================
  // FETCH LATEST ORDERS
  // =====================================================

  useEffect(() => {
    fetchOrders();
  }, []);

  // =====================================================
  // ORDER STATUS
  // =====================================================

  const statusSteps = [
    "Confirmed",
    "Shipped",
    "Out for Delivery",
    "Delivered",
  ];

  const getStatusIndex = (status) => {
    return statusSteps.indexOf(status);
  };

  // =====================================================
  // CANCEL ORDER
  // =====================================================

  const handleCancelOrder = async (orderId) => {
    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this order?"
    );

    if (!confirmCancel) return;

    try {
      setCancellingId(orderId);

      const token = localStorage.getItem("token");

      if (!token) {
        alert("Please login first");
        return;
      }

      const response = await fetch(
        `http://localhost:5001/api/orders/${orderId}/cancel`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      console.log("Cancel Response:", data);

      if (!response.ok || !data.success) {
        alert(data.message || "Failed to cancel order");
        return;
      }

      alert("Order cancelled successfully! ✅");

      await fetchOrders();
    } catch (error) {
      console.error("Cancel Order Error:", error);

      alert("Server error. Please try again.");
    } finally {
      setCancellingId(null);
    }
  };

  // =====================================================
  // BUY AGAIN
  // =====================================================

  const handleBuyAgain = (item) => {
    const productId = item.productId || item._id;

    if (!productId) {
      alert("Product not found");
      return;
    }

    addToCart(productId, item.size);

    alert(`${item.name} added to cart 🛒`);
  };

  // =====================================================
  // SUBMIT REVIEW
  // =====================================================

  const handleSubmitReview = async () => {
    if (!reviewItem) return;

    if (!reviewComment.trim()) {
      alert("Please write a review.");
      return;
    }

    try {
      setReviewSubmitting(true);

      const token = localStorage.getItem("token");

      if (!token) {
        alert("Please login first.");
        return;
      }

      const response = await fetch(
        "http://localhost:5001/api/reviews",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            productId: reviewItem.productId,
            orderId: reviewItem.orderId,
            rating: reviewRating,
            comment: reviewComment.trim(),
          }),
        }
      );

      const data = await response.json();

      console.log("Review Response:", data);

      if (!response.ok || !data.success) {
        alert(data.message || "Failed to submit review.");
        return;
      }

      alert(
        "Review submitted successfully! ⭐ It will appear after admin approval."
      );

      setReviewItem(null);
      setReviewRating(5);
      setReviewComment("");
    } catch (error) {
      console.error("Submit Review Error:", error);

      alert("Server error. Please try again.");
    } finally {
      setReviewSubmitting(false);
    }
  };

  // =====================================================
  // DOWNLOAD INVOICE
  // =====================================================

  const handleDownloadInvoice = (order) => {
    const doc = new jsPDF();

    const customer = order.customer || {};

    const customerName =
      `${customer.firstName || ""} ${customer.lastName || ""}`.trim() ||
      "Customer";

    const orderId = order._id || "N/A";

    const orderDate = order.createdAt
      ? new Date(order.createdAt).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "N/A";

    const paymentMethod =
      order.paymentMethod === "COD"
        ? "Cash on Delivery"
        : "Online Payment";

    // ================= HEADER =================

    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("CLOTHKART", 14, 20);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.text("ORDER INVOICE", 14, 28);

    doc.setDrawColor(180, 180, 180);
    doc.line(14, 33, 196, 33);

    // ================= ORDER DETAILS =================

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("Order Details", 14, 43);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);

    doc.text(`Order ID: #${orderId}`, 14, 51);
    doc.text(`Order Date: ${orderDate}`, 14, 58);
    doc.text(`Payment Method: ${paymentMethod}`, 14, 65);

    // ================= CUSTOMER DETAILS =================

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("Customer Details", 110, 43);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);

    doc.text(`Name: ${customerName}`, 110, 51);
    doc.text(`Email: ${customer.email || "N/A"}`, 110, 58);
    doc.text(`Phone: ${customer.phone || "N/A"}`, 110, 65);

    // ================= ADDRESS =================

    doc.setFont("helvetica", "bold");
    doc.text("Delivery Address", 14, 78);

    doc.setFont("helvetica", "normal");

    const address = [
      customer.address,
      customer.city,
      customer.state,
      customer.pincode,
    ]
      .filter(Boolean)
      .join(", ");

    const addressLines = doc.splitTextToSize(
      address || "N/A",
      180
    );

    doc.text(addressLines, 14, 85);

    // ================= PRODUCTS =================

    const tableStartY =
      85 + addressLines.length * 5 + 10;

    let y = tableStartY;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);

    doc.text("Product", 14, y);
    doc.text("Size", 105, y);
    doc.text("Qty", 130, y);
    doc.text("Price", 150, y);
    doc.text("Total", 176, y);

    doc.line(14, y + 3, 196, y + 3);

    y += 11;

    doc.setFont("helvetica", "normal");

    const products = order.products || [];

    products.forEach((item) => {
      const productName = item.name || "Product";
      const size = item.size || "-";
      const quantity = Number(item.quantity || 0);
      const price = Number(item.price || 0);

      const itemTotal = Number(
        item.total || price * quantity
      );

      const productLines = doc.splitTextToSize(
        productName,
        82
      );

      doc.text(productLines, 14, y);
      doc.text(String(size), 105, y);
      doc.text(String(quantity), 130, y);
      doc.text(`Rs. ${price.toFixed(2)}`, 150, y);
      doc.text(
        `Rs. ${itemTotal.toFixed(2)}`,
        176,
        y
      );

      y += Math.max(
        productLines.length * 5,
        8
      );

      if (y > 260) {
        doc.addPage();
        y = 20;
      }
    });

    // ================= PRICE SUMMARY =================

    y += 8;

    doc.line(120, y, 196, y);

    y += 10;

    const subtotal = Number(order.subtotal || 0);
    const deliveryFee = Number(
      order.deliveryFee || 0
    );
    const discount = Number(order.discount || 0);
    const total = Number(order.total || 0);

    doc.text(
      `Subtotal: Rs. ${subtotal.toFixed(2)}`,
      195,
      y,
      { align: "right" }
    );

    y += 7;

    doc.text(
      `Delivery Fee: Rs. ${deliveryFee.toFixed(2)}`,
      195,
      y,
      { align: "right" }
    );

    y += 7;

    doc.text(
      `Discount: - Rs. ${discount.toFixed(2)}`,
      195,
      y,
      { align: "right" }
    );

    if (order.couponCode) {
      y += 7;

      doc.text(
        `Coupon: ${order.couponCode}`,
        195,
        y,
        { align: "right" }
      );
    }

    y += 10;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);

    doc.text(
      `Grand Total: Rs. ${total.toFixed(2)}`,
      195,
      y,
      { align: "right" }
    );

    // ================= FOOTER =================

    y += 18;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);

    doc.text(
      "Thank you for shopping with ClothKart!",
      105,
      y,
      { align: "center" }
    );

    doc.text(
      "This is a computer-generated invoice.",
      105,
      y + 6,
      { align: "center" }
    );

    // ================= SAVE PDF =================

    doc.save(
      `ClothKart-Invoice-${orderId}.pdf`
    );
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (ordersLoading) {
    return (
      <div className="border-t pt-10 pb-20">
        <div className="text-center py-20">
          <div className="text-4xl mb-4">
            ⏳
          </div>

          <p className="text-gray-500">
            Loading your orders...
          </p>
        </div>
      </div>
    );
  }

  // =====================================================
  // MAIN
  // =====================================================

  return (
    <div className="border-t pt-10 pb-20">

      {/* ================================================= */}
      {/* HEADER */}
      {/* ================================================= */}

      <div className="mb-10">
        <p className="text-xs tracking-widest text-gray-400 mb-3">
          HOME / ORDERS
        </p>

        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">

          <div>
            <h1 className="text-3xl sm:text-4xl font-semibold">
              MY ORDERS
            </h1>

            <p className="text-gray-500 mt-2">
              View and track your recent purchases
            </p>
          </div>

          {orders.length > 0 && (
            <div className="text-sm text-gray-500">
              {orders.length}{" "}
              {orders.length === 1
                ? "Order"
                : "Orders"}
            </div>
          )}

        </div>
      </div>

      {/* ================================================= */}
      {/* EMPTY ORDERS */}
      {/* ================================================= */}

      {orders.length === 0 ? (
        <div className="border border-gray-200 rounded-2xl py-20 px-5 text-center">

          <div className="text-6xl mb-5">
            🛍️
          </div>

          <h2 className="text-2xl font-semibold">
            No orders yet
          </h2>

          <p className="text-gray-500 mt-2 mb-7">
            You haven't placed any orders yet.
          </p>

          <Link
            to="/collection"
            className="inline-block bg-black text-white px-8 py-3 rounded-lg hover:bg-gray-800 transition"
          >
            START SHOPPING
          </Link>

        </div>
      ) : (
        <div className="flex flex-col gap-8">

          {orders.map((order) => {

            const orderId = order._id;

            const isCancelled =
              order.status === "Cancelled";

            const currentStatus =
              order.status || "Confirmed";

            const currentIndex =
              getStatusIndex(currentStatus);

            return (
              <div
                key={orderId}
                className="border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition"
              >

                {/* ================================================= */}
                {/* ORDER HEADER */}
                {/* ================================================= */}

                <div className="bg-gray-50 px-5 sm:px-7 py-5">

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">

                    {/* ORDER ID */}

                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wider">
                        Order ID
                      </p>

                      <p className="font-semibold mt-1 break-all">
                        #{orderId}
                      </p>
                    </div>

                    {/* DATE */}

                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wider">
                        Order Date
                      </p>

                      <p className="font-medium mt-1">
                        {order.createdAt
                          ? new Date(
                              order.createdAt
                            ).toLocaleDateString(
                              "en-IN",
                              {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              }
                            )
                          : "N/A"}
                      </p>

                      <p className="text-xs text-gray-500 mt-1">
                        {order.createdAt
                          ? new Date(
                              order.createdAt
                            ).toLocaleTimeString(
                              "en-IN",
                              {
                                hour: "2-digit",
                                minute: "2-digit",
                              }
                            )
                          : ""}
                      </p>
                    </div>

                    {/* PAYMENT */}

                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wider">
                        Payment
                      </p>

                      <span className="inline-block mt-2 bg-white border px-3 py-1 rounded-full text-xs font-medium">
                        {order.paymentMethod === "COD"
                          ? "💵 Cash on Delivery"
                          : "💳 Online Payment"}
                      </span>
                    </div>

                    {/* STATUS */}

                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wider">
                        Status
                      </p>

                      {isCancelled ? (
                        <span className="inline-block mt-2 bg-red-100 text-red-600 px-3 py-1 rounded-full text-xs font-semibold">
                          ✕ Cancelled
                        </span>
                      ) : (
                        <span className="inline-block mt-2 bg-green-100 text-green-600 px-3 py-1 rounded-full text-xs font-semibold">
                          ✓ {currentStatus}
                        </span>
                      )}
                    </div>

                  </div>
                </div>

                {/* ================================================= */}
                {/* PRODUCTS */}
                {/* ================================================= */}

                <div className="p-5 sm:p-7">

                  {order.products?.map(
                    (item, index) => {

                      const productId =
                        item.productId ||
                        item._id;

                      return (
                        <div
                          key={`${productId}-${index}`}
                          className="flex flex-col sm:flex-row gap-5 pb-7 mb-7 border-b last:border-b-0 last:mb-0 last:pb-0"
                        >

                          {/* IMAGE */}

                          <Link
                            to={`/product/${productId}`}
                            className="flex-shrink-0"
                          >
                            <img
                              src={item.image?.[0]}
                              alt={item.name}
                              className="w-28 h-32 sm:w-32 sm:h-36 object-cover rounded-xl border hover:scale-105 transition"
                            />
                          </Link>

                          {/* DETAILS */}

                          <div className="flex-1">

                            <Link
                              to={`/product/${productId}`}
                            >
                              <h2 className="text-lg font-semibold hover:underline">
                                {item.name}
                              </h2>
                            </Link>

                            <p className="text-sm text-gray-500 mt-2">
                              Quantity: {item.quantity}
                            </p>

                            <p className="text-sm text-gray-500 mt-1">
                              Price: {currency}
                              {item.price}
                            </p>

                            <div className="mt-3">
                              <span className="inline-block border rounded-md px-3 py-1 text-xs text-gray-600 bg-gray-50">
                                Size: {item.size}
                              </span>
                            </div>

                            <p className="font-semibold mt-3">
                              Item Total: {currency}
                              {item.total}
                            </p>

                            {/* BUTTONS */}

                            <div className="flex flex-wrap gap-3 mt-4">

                              <Link
                                to={`/product/${productId}`}
                                className="border border-black px-4 py-2 rounded-lg text-xs font-medium hover:bg-black hover:text-white transition"
                              >
                                VIEW PRODUCT
                              </Link>

                              {!isCancelled && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleBuyAgain(item)
                                  }
                                  className="bg-black text-white px-4 py-2 rounded-lg text-xs font-medium hover:bg-gray-800 transition"
                                >
                                  BUY AGAIN
                                </button>
                              )}

                              {/* RATE PRODUCT */}

                              {currentStatus === "Delivered" &&
                                !isCancelled && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setReviewItem({
                                        productId:
                                          productId,
                                        orderId:
                                          orderId,
                                        name:
                                          item.name,
                                      });

                                      setReviewRating(5);
                                      setReviewComment("");
                                    }}
                                    className="border border-yellow-400 text-yellow-700 px-4 py-2 rounded-lg text-xs font-medium hover:bg-yellow-50 transition"
                                  >
                                    RATE PRODUCT
                                  </button>
                                )}

                              {/* DOWNLOAD INVOICE */}

                              {currentStatus === "Delivered" && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleDownloadInvoice(
                                      order
                                    )
                                  }
                                  className="border border-gray-300 px-4 py-2 rounded-lg text-xs font-medium hover:bg-gray-100 transition"
                                >
                                  DOWNLOAD INVOICE
                                </button>
                              )}

                            </div>

                          </div>

                          {/* ITEM STATUS */}

                          {!isCancelled && (
                            <div className="flex sm:flex-col items-start sm:items-center gap-2">

                              <span
                                className={`w-3 h-3 rounded-full ${
                                  currentStatus === "Delivered"
                                    ? "bg-green-500"
                                    : "bg-blue-500"
                                }`}
                              ></span>

                              <span className="text-green-600 text-sm font-medium">
                                {currentStatus}
                              </span>

                            </div>
                          )}

                        </div>
                      );
                    }
                  )}

                  {/* ================================================= */}
                  {/* PRICE SUMMARY */}
                  {/* ================================================= */}

                  <div className="mt-7 pt-6 border-t">

                    <div className="max-w-sm ml-auto">

                      <div className="flex justify-between text-sm mb-3">
                        <span className="text-gray-500">
                          Subtotal
                        </span>

                        <span>
                          {currency}
                          {order.subtotal}
                        </span>
                      </div>

                      <div className="flex justify-between text-sm mb-3">
                        <span className="text-gray-500">
                          Delivery Fee
                        </span>

                        <span>
                          {currency}
                          {order.deliveryFee}
                        </span>
                      </div>

                      {order.discount > 0 && (
                        <div className="flex justify-between text-sm mb-3">

                          <span className="text-green-600">
                            Discount
                          </span>

                          <span className="text-green-600">
                            -{currency}
                            {order.discount}
                          </span>

                        </div>
                      )}

                      <div className="border-t pt-4 flex justify-between">

                        <span className="text-lg font-semibold">
                          Total Amount
                        </span>

                        <span className="text-xl font-bold">
                          {currency}
                          {order.total}
                        </span>

                      </div>

                    </div>
                  </div>

                  {/* ================================================= */}
                  {/* DYNAMIC ORDER TRACKING */}
                  {/* ================================================= */}

                  {!isCancelled && (
                    <div className="mt-9 pt-7 border-t">

                      <h3 className="font-semibold mb-7">
                        Order Tracking
                      </h3>

                      <div className="flex items-start w-full">

                        {statusSteps.map(
                          (step, index) => {

                            const isCompleted =
                              index <= currentIndex;

                            const isCurrent =
                              index === currentIndex;

                            return (
                              <React.Fragment
                                key={step}
                              >

                                <div
                                  className={`flex flex-col items-center ${
                                    isCompleted
                                      ? "text-black"
                                      : "text-gray-400"
                                  }`}
                                >

                                  <div
                                    className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold ${
                                      isCompleted
                                        ? "bg-black text-white"
                                        : "border-2 border-gray-300 bg-white"
                                    }`}
                                  >
                                    {isCompleted
                                      ? "✓"
                                      : index + 1}
                                  </div>

                                  <p
                                    className={`text-xs sm:text-sm mt-2 text-center ${
                                      isCurrent
                                        ? "font-semibold text-black"
                                        : ""
                                    }`}
                                  >
                                    {step ===
                                    "Out for Delivery" ? (
                                      <>
                                        Out for
                                        <br />
                                        Delivery
                                      </>
                                    ) : (
                                      step
                                    )}
                                  </p>

                                </div>

                                {index <
                                  statusSteps.length - 1 && (
                                  <div
                                    className={`flex-1 h-[2px] mt-5 mx-2 sm:mx-4 ${
                                      index <
                                      currentIndex
                                        ? "bg-black"
                                        : "bg-gray-300"
                                    }`}
                                  ></div>
                                )}

                              </React.Fragment>
                            );
                          }
                        )}

                      </div>

                    </div>
                  )}

                  {/* ================================================= */}
                  {/* CANCELLED MESSAGE */}
                  {/* ================================================= */}

                  {isCancelled && (
                    <div className="mt-8 pt-6 border-t">

                      <div className="bg-red-50 border border-red-200 rounded-xl p-5">

                        <p className="text-red-600 font-semibold">
                          ✕ This order has been cancelled.
                        </p>

                        <p className="text-sm text-red-500 mt-1">
                          Order tracking is no longer available.
                        </p>

                      </div>

                    </div>
                  )}

                  {/* ================================================= */}
                  {/* DELIVERY ADDRESS */}
                  {/* ================================================= */}

                  <div className="mt-9 pt-6 border-t">

                    <h3 className="font-semibold mb-4">
                      Delivery Address
                    </h3>

                    <div className="bg-gray-50 rounded-xl p-4">

                      <p className="text-sm font-medium">
                        {order.customer?.firstName}{" "}
                        {order.customer?.lastName}
                      </p>

                      <p className="text-sm text-gray-500 mt-1">
                        {order.customer?.address}
                      </p>

                      <p className="text-sm text-gray-500">
                        {order.customer?.city},{" "}
                        {order.customer?.state} -{" "}
                        {order.customer?.pincode}
                      </p>

                      <p className="text-sm text-gray-500 mt-1">
                        📞 {order.customer?.phone}
                      </p>

                    </div>

                  </div>

                  {/* ================================================= */}
                  {/* CANCEL ORDER */}
                  {/* ================================================= */}

                  {!isCancelled && (
                    <div className="mt-6 flex justify-end">

                      <button
                        type="button"
                        disabled={
                          cancellingId === orderId
                        }
                        onClick={() =>
                          handleCancelOrder(orderId)
                        }
                        className="text-sm text-red-500 border border-red-200 px-5 py-2 rounded-lg hover:bg-red-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {cancellingId === orderId
                          ? "Cancelling..."
                          : "Cancel Order"}
                      </button>

                    </div>
                  )}

                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* =====================================================
          REVIEW MODAL
      ===================================================== */}

      {reviewItem && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center px-4">

          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl">

            {/* HEADER */}

            <div className="flex justify-between items-center mb-5">

              <div>
                <h2 className="text-xl font-semibold">
                  Rate Product
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  {reviewItem.name}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setReviewItem(null);
                  setReviewRating(5);
                  setReviewComment("");
                }}
                className="text-gray-400 hover:text-black text-xl"
              >
                ✕
              </button>

            </div>

            {/* RATING */}

            <div className="mb-5">

              <p className="text-sm font-medium mb-3">
                Your Rating
              </p>

              <div className="flex gap-2">

                {[1, 2, 3, 4, 5].map(
                  (star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() =>
                        setReviewRating(star)
                      }
                      className={`text-3xl transition ${
                        star <= reviewRating
                          ? "text-yellow-400"
                          : "text-gray-300"
                      }`}
                    >
                      ★
                    </button>
                  )
                )}

              </div>

              <p className="text-xs text-gray-500 mt-2">
                {reviewRating === 5
                  ? "Excellent"
                  : reviewRating === 4
                  ? "Very Good"
                  : reviewRating === 3
                  ? "Good"
                  : reviewRating === 2
                  ? "Average"
                  : "Poor"}
              </p>

            </div>

            {/* COMMENT */}

            <div className="mb-5">

              <label className="text-sm font-medium">
                Your Review
              </label>

              <textarea
                value={reviewComment}
                onChange={(e) =>
                  setReviewComment(
                    e.target.value
                  )
                }
                maxLength={500}
                rows={5}
                placeholder="Write your experience with this product..."
                className="w-full mt-2 border border-gray-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-black resize-none"
              />

              <p className="text-xs text-gray-400 text-right mt-1">
                {reviewComment.length}/500
              </p>

            </div>

            {/* SUBMIT */}

            <button
              type="button"
              onClick={handleSubmitReview}
              disabled={reviewSubmitting}
              className="w-full bg-black text-white py-3 rounded-xl text-sm font-medium hover:bg-gray-800 transition disabled:opacity-50"
            >
              {reviewSubmitting
                ? "SUBMITTING..."
                : "SUBMIT REVIEW"}
            </button>

            <p className="text-xs text-gray-400 text-center mt-3">
              Your review will be visible after admin approval.
            </p>

          </div>

        </div>
      )}

    </div>
  );
};

export default Orders;