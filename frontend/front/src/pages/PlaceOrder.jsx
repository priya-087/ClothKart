import React, { useContext, useState } from "react";
import { ShopContext } from "../context/ShopContext";
import { useNavigate } from "react-router-dom";

const PlaceOrder = () => {
  const navigate = useNavigate();

  const {
    products,
    cartItems,
    currency,
    delivery_fee,
    discount,
    couponCode,
    placeOrder,
    createCashfreePayment,
  } = useContext(ShopContext);

  const [method, setMethod] = useState("COD");
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  // -----------------------------
  // INPUT CHANGE
  // -----------------------------
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // -----------------------------
  // GET CART PRODUCTS
  // -----------------------------
  const getCartProducts = () => {
    const items = [];

    Object.entries(cartItems || {}).forEach(([key, quantity]) => {
      if (!quantity || quantity <= 0) return;

      const parts = key.split(/[-_]/);
      const productId = parts[0];
      const size = parts.slice(1).join("-") || "M";

      const product = products.find(
        (item) =>
          String(item._id || item.id) === String(productId)
      );

      if (product) {
        items.push({
          product,
          quantity,
          size,
        });
      }
    });

    return items;
  };

  const cartProducts = getCartProducts();

  // -----------------------------
  // TOTAL
  // -----------------------------
  const subtotal = cartProducts.reduce(
    (total, item) =>
      total +
      Number(item.product.price || 0) * Number(item.quantity),
    0
  );

  const finalTotal = Math.max(
    0,
    subtotal +
      Number(delivery_fee || 0) -
      Number(discount || 0)
  );

  // -----------------------------
  // CASHFREE SCRIPT
  // -----------------------------
  const loadCashfreeScript = () => {
    return new Promise((resolve, reject) => {
      if (window.Cashfree) {
        resolve(true);
        return;
      }

      const script = document.createElement("script");

      script.src = "https://sdk.cashfree.com/js/v3/cashfree.js";
      script.async = true;

      script.onload = () => resolve(true);

      script.onerror = () => {
        reject(new Error("Cashfree SDK failed to load"));
      };

      document.body.appendChild(script);
    });
  };

  // -----------------------------
  // COD ORDER
  // -----------------------------
  const createCODOrder = async () => {
    const success = await placeOrder(formData, "COD");

    if (success) {
      alert("Order placed successfully!");
      navigate("/orders");
    }
  };

  // -----------------------------
  // ONLINE PAYMENT
  // -----------------------------
  const startOnlinePayment = async () => {
    try {
      await loadCashfreeScript();

      const paymentData = await createCashfreePayment(
        finalTotal,
        formData
      );

      if (!paymentData?.payment_session_id) {
        return;
      }

      // Save temporary order information
      localStorage.setItem(
        "clothkart_pending_online_order",
        JSON.stringify({
          formData,

          paymentMethod: "ONLINE",

          products: cartProducts.map((item) => ({
            productId:
              item.product._id || item.product.id,

            name: item.product.name,

            image: item.product.image,

            price: item.product.price,

            size: item.size,

            quantity: item.quantity,
          })),

          subtotal,

          deliveryFee: delivery_fee,

          discount,

          couponCode,

          total: finalTotal,

          cashfreeOrderId: paymentData.order_id,
        })
      );

      // Open Cashfree Checkout
      const cashfree = window.Cashfree({
        mode: "sandbox",
      });

      await cashfree.checkout({
        paymentSessionId:
          paymentData.payment_session_id,

        redirectTarget: "_self",
      });
    } catch (error) {
      console.error(
        "Online Payment Error:",
        error
      );

      alert(
        "Online payment start nahi ho paya."
      );
    }
  };

  // -----------------------------
  // PLACE ORDER
  // -----------------------------
  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    // Cart check
    if (cartProducts.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    // Validation
    if (!formData.firstName.trim()) {
      alert("Please enter first name.");
      return;
    }

    if (!formData.email.trim()) {
      alert("Please enter email.");
      return;
    }

    if (!formData.phone.trim()) {
      alert("Please enter phone number.");
      return;
    }

    if (!formData.address.trim()) {
      alert("Please enter address.");
      return;
    }

    if (!formData.city.trim()) {
      alert("Please enter city.");
      return;
    }

    if (!formData.state.trim()) {
      alert("Please enter state.");
      return;
    }

    if (!formData.pincode.trim()) {
      alert("Please enter pincode.");
      return;
    }

    try {
      setLoading(true);

      if (method === "COD") {
        await createCODOrder();
      } else {
        await startOnlinePayment();
      }
    } catch (error) {
      console.error(
        "Place Order Error:",
        error
      );

      alert(
        "Something went wrong while placing order."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handlePlaceOrder}
      className="flex flex-col sm:flex-row justify-between gap-8 pt-10 min-h-[80vh]"
    >
      {/* =========================
          LEFT SIDE
      ========================== */}
      <div className="w-full sm:max-w-[480px]">

        <div className="text-xl sm:text-2xl my-3">
          <h2 className="font-semibold">
            DELIVERY INFORMATION
          </h2>
        </div>

        {/* First + Last Name */}
        <div className="flex gap-3 mb-3">

          <input
            required
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            className="border border-gray-300 rounded py-2 px-3 w-full"
            placeholder="First name"
          />

          <input
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            className="border border-gray-300 rounded py-2 px-3 w-full"
            placeholder="Last name"
          />

        </div>

        {/* Email */}
        <input
          required
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          className="border border-gray-300 rounded py-2 px-3 w-full mb-3"
          placeholder="Email address"
        />

        {/* Phone */}
        <input
          required
          type="tel"
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          className="border border-gray-300 rounded py-2 px-3 w-full mb-3"
          placeholder="Phone number"
        />

        {/* Address */}
        <input
          required
          name="address"
          value={formData.address}
          onChange={handleChange}
          className="border border-gray-300 rounded py-2 px-3 w-full mb-3"
          placeholder="Address"
        />

        {/* City + State */}
        <div className="flex gap-3 mb-3">

          <input
            required
            name="city"
            value={formData.city}
            onChange={handleChange}
            className="border border-gray-300 rounded py-2 px-3 w-full"
            placeholder="City"
          />

          <input
            required
            name="state"
            value={formData.state}
            onChange={handleChange}
            className="border border-gray-300 rounded py-2 px-3 w-full"
            placeholder="State"
          />

        </div>

        {/* Pincode */}
        <input
          required
          name="pincode"
          value={formData.pincode}
          onChange={handleChange}
          className="border border-gray-300 rounded py-2 px-3 w-full"
          placeholder="Pincode"
        />

      </div>

      {/* =========================
          RIGHT SIDE
      ========================== */}
      <div className="w-full sm:max-w-[480px]">

        {/* ORDER SUMMARY */}
        <div className="mt-8">

          <h2 className="text-xl font-semibold mb-4">
            ORDER SUMMARY
          </h2>

          <div className="border-b pb-4">

            {cartProducts.map((item) => (
              <div
                key={`${item.product._id || item.product.id}-${item.size}`}
                className="flex justify-between py-2 text-sm"
              >

                <div>
                  <p className="font-medium">
                    {item.product.name}
                  </p>

                  <p className="text-gray-500">
                    Size: {item.size} × {item.quantity}
                  </p>
                </div>

                <p>
                  {currency}
                  {Number(item.product.price) *
                    Number(item.quantity)}
                </p>

              </div>
            ))}

          </div>

          {/* Subtotal */}
          <div className="flex justify-between mt-4">
            <p>Subtotal</p>

            <p>
              {currency}
              {subtotal}
            </p>
          </div>

          {/* Delivery */}
          <div className="flex justify-between mt-2">
            <p>Delivery Fee</p>

            <p>
              {currency}
              {delivery_fee}
            </p>
          </div>

          {/* Discount */}
          {discount > 0 && (
            <div className="flex justify-between mt-2">
              <p>Discount</p>

              <p>
                -{currency}
                {discount}
              </p>
            </div>
          )}

          {/* Coupon */}
          {couponCode && (
            <p className="text-sm text-green-600 mt-2">
              Coupon applied: {couponCode}
            </p>
          )}

          {/* Final Total */}
          <div className="flex justify-between mt-4 pt-4 border-t text-lg font-semibold">

            <p>Total</p>

            <p>
              {currency}
              {finalTotal}
            </p>

          </div>

        </div>

        {/* =========================
            PAYMENT METHOD
        ========================== */}
        <div className="mt-8">

          <h2 className="text-xl font-semibold mb-4">
            PAYMENT METHOD
          </h2>

          <div className="flex flex-col gap-3">

            {/* COD */}
            <label className="flex items-center gap-3 border p-3 rounded cursor-pointer">

              <input
                type="radio"
                name="payment"
                value="COD"
                checked={method === "COD"}
                onChange={() => setMethod("COD")}
              />

              <span>
                Cash on Delivery
              </span>

            </label>

            {/* ONLINE */}
            <label className="flex items-center gap-3 border p-3 rounded cursor-pointer">

              <input
                type="radio"
                name="payment"
                value="ONLINE"
                checked={method === "ONLINE"}
                onChange={() => setMethod("ONLINE")}
              />

              <span>
                Online Payment (Cashfree)
              </span>

            </label>

          </div>

        </div>

        {/* =========================
            BUTTON
        ========================== */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-black text-white py-3 mt-8 rounded disabled:opacity-50"
        >
          {loading
            ? "Processing..."
            : method === "COD"
            ? "PLACE ORDER"
            : `PAY ${currency}${finalTotal}`}
        </button>

      </div>
    </form>
  );
};

export default PlaceOrder;