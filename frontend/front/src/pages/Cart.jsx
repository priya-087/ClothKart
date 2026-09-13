import React, { useContext, useEffect, useState } from "react";
import { ShopContext } from "../context/ShopContext";
import { Link } from "react-router-dom";

const Cart = () => {
  const {
    products,
    cartItems,
    currency,
    delivery_fee,
    addToCart,
    removeFromCart,
    setCartItems,
  } = useContext(ShopContext);

  // ================= SAVE FOR LATER =================
  const [savedItems, setSavedItems] = useState(() => {
    const saved = localStorage.getItem("savedItems");
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    localStorage.setItem("savedItems", JSON.stringify(savedItems));
  }, [savedItems]);

  // ================= COUPON =================
  const [coupon, setCoupon] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [discount, setDiscount] = useState(0);
  const [couponMessage, setCouponMessage] = useState("");

  useEffect(() => {
    localStorage.setItem("appliedCoupon", appliedCoupon);
    localStorage.setItem("discount", discount.toString());
  }, [appliedCoupon, discount]);

  // ================= GET PRODUCT =================
  const getProductData = (key) => {
    const lastUnderscore = key.lastIndexOf("_");

    const itemId = key.substring(0, lastUnderscore);
    const size = key.substring(lastUnderscore + 1);

    const product = products.find((item) => item._id === itemId);

    return {
      product,
      itemId,
      size,
    };
  };

  // ================= SUBTOTAL =================
  const subtotal = Object.keys(cartItems).reduce((total, key) => {
    const { product } = getProductData(key);

    if (!product) return total;

    return total + product.price * cartItems[key];
  }, 0);

  // ================= APPLY COUPON =================
  const applyCoupon = async () => {
    const code = coupon.trim().toUpperCase();

    if (!code) {
      setCouponMessage("Please enter a coupon code.");
      return;
    }

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setCouponMessage("Please login to apply a coupon.");
        return;
      }

      const response = await fetch(
        "http://localhost:5001/api/coupons/apply",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            code,
            cartTotal: subtotal,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        setDiscount(0);
        setAppliedCoupon("");
        setCouponMessage(data.message || "Invalid coupon code.");
        return;
      }

      setDiscount(Math.round(data.discount));
      setAppliedCoupon(data.coupon.code);
      setCouponMessage(
        `${data.coupon.discountValue}% discount applied successfully.`
      );

    } catch (error) {
      console.error("Apply Coupon Error:", error);
      setDiscount(0);
      setAppliedCoupon("");
      setCouponMessage("Unable to apply coupon.");
    }
  };

  // ================= REMOVE COUPON =================
  const removeCoupon = () => {
    setCoupon("");
    setAppliedCoupon("");
    setDiscount(0);
    setCouponMessage("");
  };

  // ================= DELETE ITEM =================
  const deleteItem = (key) => {
    setCartItems((prev) => {
      const updated = { ...prev };
      delete updated[key];
      return updated;
    });
  };

  // ================= SAVE FOR LATER =================
  const saveForLater = (key) => {
    const quantity = cartItems[key];

    setSavedItems((prev) => ({
      ...prev,
      [key]: quantity,
    }));

    deleteItem(key);
  };

  // ================= MOVE TO CART =================
  const moveToCart = (key) => {
    const quantity = savedItems[key];

    setCartItems((prev) => ({
      ...prev,
      [key]: (prev[key] || 0) + quantity,
    }));

    setSavedItems((prev) => {
      const updated = { ...prev };
      delete updated[key];
      return updated;
    });
  };

  // ================= TOTAL =================
  const total = subtotal - discount + delivery_fee;

  const cartCount = Object.keys(cartItems).length;

  return (
    <div className="bg-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">

        {/* ================================================= */}
        {/* HEADER */}
        {/* ================================================= */}

        <div className="mb-10">

          <p className="text-xs tracking-[0.25em] text-gray-400 mb-3">
            SHOPPING BAG
          </p>

          <div className="flex items-end justify-between gap-4">

            <div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-gray-900">
                YOUR CART
              </h1>

              <p className="text-gray-500 mt-3 text-sm sm:text-base">
                Review your selected items before checkout.
              </p>
            </div>

            <div className="hidden sm:flex items-center justify-center border border-gray-200 rounded-full px-5 py-2.5 text-sm text-gray-600">
              {cartCount} {cartCount === 1 ? "item" : "items"}
            </div>

          </div>

        </div>

        {/* ================================================= */}
        {/* EMPTY CART */}
        {/* ================================================= */}

        {cartCount === 0 ? (

          <div className="border border-gray-200 rounded-2xl py-24 px-6 text-center">

            <div className="w-16 h-16 mx-auto mb-6 rounded-full border border-gray-200 flex items-center justify-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6 8h12l1 12H5L6 8Z" />
                <path d="M9 8V6a3 3 0 0 1 6 0v2" />
              </svg>
            </div>

            <h2 className="text-2xl font-semibold text-gray-900">
              Your cart is empty
            </h2>

            <p className="text-gray-500 mt-2 mb-7">
              Looks like you haven't added anything yet.
            </p>

            <Link
              to="/collection"
              className="inline-flex bg-black text-white px-8 py-3 rounded-lg text-sm font-medium hover:bg-gray-800 transition"
            >
              START SHOPPING
            </Link>

          </div>

        ) : (

          /* ================================================= */
          /* MAIN CONTENT */
          /* ================================================= */

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-8 lg:gap-12">

            {/* ================================================= */}
            {/* LEFT SIDE */}
            {/* ================================================= */}

            <div>

              <div className="space-y-4">

                {Object.keys(cartItems).map((key) => {

                  const {
                    product,
                    itemId,
                    size,
                  } = getProductData(key);

                  if (!product) return null;

                  const quantity = cartItems[key];
                  const itemTotal = product.price * quantity;

                  return (

                    <div
                      key={key}
                      className="border border-gray-200 rounded-2xl p-4 sm:p-5 hover:border-gray-300 transition"
                    >

                      <div className="flex flex-col sm:flex-row gap-5">

                        {/* ================= IMAGE ================= */}

                        <Link
                          to={`/product/${itemId}`}
                          className="flex-shrink-0"
                        >
                          <div className="w-full sm:w-[145px] h-[190px] sm:h-[175px] bg-gray-50 rounded-xl overflow-hidden">

                            <img
                              src={product.image?.[0]}
                              alt={product.name}
                              className="w-full h-full object-cover hover:scale-105 transition duration-500"
                            />

                          </div>
                        </Link>

                        {/* ================= PRODUCT DETAILS ================= */}

                        <div className="flex-1 min-w-0 flex flex-col">

                          {/* TOP */}

                          <div className="flex justify-between gap-4">

                            <div className="min-w-0">

                              <p className="text-xs tracking-wider text-gray-400 uppercase mb-2">
                                {product.category || "CLOTHKART"}
                              </p>

                              <Link to={`/product/${itemId}`}>
                                <h2 className="text-lg sm:text-xl font-medium text-gray-900 leading-snug hover:text-gray-600 transition">
                                  {product.name}
                                </h2>
                              </Link>

                              <p className="text-gray-500 text-sm mt-2">
                                {currency}{product.price}
                              </p>

                            </div>

                            {/* DELETE */}

                            <button
                              type="button"
                              onClick={() => deleteItem(key)}
                              className="w-9 h-9 flex-shrink-0 rounded-full border border-gray-200 flex items-center justify-center text-gray-400 hover:text-red-500 hover:border-red-200 transition"
                              title="Remove item"
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="17"
                                height="17"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.6"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <path d="M3 6h18" />
                                <path d="M8 6V4h8v2" />
                                <path d="M19 6l-1 14H6L5 6" />
                                <path d="M10 11v5" />
                                <path d="M14 11v5" />
                              </svg>
                            </button>

                          </div>

                          {/* ================= SIZE ================= */}

                          <div className="mt-4">

                            <span className="inline-flex items-center border border-gray-200 rounded-full px-3.5 py-1.5 text-xs text-gray-600">
                              Size: {size}
                            </span>

                          </div>

                          {/* ================= BOTTOM ================= */}

                          <div className="mt-auto pt-6 flex flex-wrap items-end justify-between gap-5">

                            {/* QUANTITY */}

                            <div>

                              <p className="text-xs text-gray-400 mb-2 uppercase tracking-wider">
                                Quantity
                              </p>

                              <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">

                                <button
                                  type="button"
                                  onClick={() =>
                                    removeFromCart(itemId, size)
                                  }
                                  className="w-9 h-9 flex items-center justify-center text-gray-700 hover:bg-gray-100 transition text-lg"
                                >
                                  −
                                </button>

                                <span className="w-10 text-center text-sm font-medium">
                                  {quantity}
                                </span>

                                <button
                                  type="button"
                                  onClick={() =>
                                    addToCart(itemId, size)
                                  }
                                  className="w-9 h-9 flex items-center justify-center text-gray-700 hover:bg-gray-100 transition text-lg"
                                >
                                  +
                                </button>

                              </div>

                            </div>

                            {/* SAVE */}

                            <button
                              type="button"
                              onClick={() => saveForLater(key)}
                              className="text-sm text-gray-500 hover:text-black transition underline underline-offset-4"
                            >
                              Save for later
                            </button>

                            {/* ITEM TOTAL */}

                            <div className="text-right ml-auto">

                              <p className="text-xs uppercase tracking-wider text-gray-400">
                                Item Total
                              </p>

                              <p className="text-lg font-semibold text-gray-900 mt-1">
                                {currency}{itemTotal}
                              </p>

                            </div>

                          </div>

                        </div>

                      </div>

                    </div>

                  );
                })}

              </div>

              {/* ================================================= */}
              {/* SAVED FOR LATER */}
              {/* ================================================= */}

              {Object.keys(savedItems).length > 0 && (

                <div className="mt-12">

                  <div className="flex items-center justify-between mb-5">

                    <div>
                      <p className="text-xs tracking-[0.2em] text-gray-400 mb-1">
                        YOUR SAVED ITEMS
                      </p>

                      <h2 className="text-xl font-semibold">
                        Saved for later
                      </h2>
                    </div>

                  </div>

                  <div className="space-y-3">

                    {Object.keys(savedItems).map((key) => {

                      const {
                        product,
                        itemId,
                        size,
                      } = getProductData(key);

                      if (!product) return null;

                      return (

                        <div
                          key={key}
                          className="border border-gray-200 rounded-xl p-4 flex items-center gap-4"
                        >

                          <img
                            src={product.image?.[0]}
                            alt={product.name}
                            className="w-20 h-24 object-cover rounded-lg bg-gray-50"
                          />

                          <div className="flex-1 min-w-0">

                            <h3 className="font-medium text-gray-900 truncate">
                              {product.name}
                            </h3>

                            <p className="text-xs text-gray-500 mt-1">
                              Size: {size}
                            </p>

                            <p className="text-sm font-medium mt-2">
                              {currency}{product.price}
                            </p>

                          </div>

                          <button
                            type="button"
                            onClick={() => moveToCart(key)}
                            className="border border-black px-4 py-2 rounded-lg text-xs font-medium hover:bg-black hover:text-white transition"
                          >
                            MOVE TO CART
                          </button>

                        </div>

                      );
                    })}

                  </div>

                </div>

              )}

            </div>

            {/* ================================================= */}
            {/* RIGHT SIDE - ORDER SUMMARY */}
            {/* ================================================= */}

            <div>

              <div className="border border-gray-200 rounded-2xl p-6 sm:p-7 lg:sticky lg:top-6">

                {/* TITLE */}

                <div className="mb-7">

                  <p className="text-xs tracking-[0.2em] text-gray-400 mb-2">
                    CHECKOUT
                  </p>

                  <h2 className="text-2xl font-semibold text-gray-900">
                    Order Summary
                  </h2>

                </div>

                {/* ================= COUPON ================= */}

                <div className="mb-7">

                  <p className="text-sm font-medium text-gray-900 mb-3">
                    Have a coupon?
                  </p>

                  {!appliedCoupon ? (

                    <div className="flex gap-2">

                      <input
                        type="text"
                        value={coupon}
                        onChange={(e) =>
                          setCoupon(e.target.value)
                        }
                        placeholder="Enter coupon code"
                        className="min-w-0 flex-1 border border-gray-200 rounded-lg px-4 py-3 text-sm outline-none focus:border-black transition"
                      />

                      <button
                        type="button"
                        onClick={applyCoupon}
                        className="bg-black text-white px-5 rounded-lg text-sm font-medium hover:bg-gray-800 transition"
                      >
                        APPLY
                      </button>

                    </div>

                  ) : (

                    <div className="flex items-center justify-between border border-green-200 bg-green-50 rounded-lg px-4 py-3">

                      <div>

                        <p className="text-sm font-medium text-gray-900">
                          {appliedCoupon}
                        </p>

                        <p className="text-xs text-green-600 mt-1">
                          Discount applied
                        </p>

                      </div>

                      <button
                        type="button"
                        onClick={removeCoupon}
                        className="text-xs text-gray-600 underline hover:text-black"
                      >
                        Remove
                      </button>

                    </div>

                  )}

                  {couponMessage && (
                    <p
                      className={`text-xs mt-2 ${appliedCoupon
                          ? "text-green-600"
                          : "text-red-500"
                        }`}
                    >
                      {couponMessage}
                    </p>
                  )}

                </div>

                {/* ================= PRICE DETAILS ================= */}

                <div className="border-t border-gray-200">

                  {/* SUBTOTAL */}

                  <div className="flex justify-between items-center py-4 border-b border-gray-100 text-sm">

                    <p className="text-gray-500">
                      Subtotal
                    </p>

                    <p className="text-gray-900 font-medium">
                      {currency}{subtotal}
                    </p>

                  </div>

                  {/* DISCOUNT */}

                  {discount > 0 && (

                    <div className="flex justify-between items-center py-4 border-b border-gray-100 text-sm">

                      <p className="text-green-600">
                        Discount
                      </p>

                      <p className="text-green-600 font-medium">
                        -{currency}{discount}
                      </p>

                    </div>

                  )}

                  {/* DELIVERY */}

                  <div className="flex justify-between items-center py-4 border-b border-gray-100 text-sm">

                    <p className="text-gray-500">
                      Delivery Fee
                    </p>

                    <p className="text-gray-900 font-medium">
                      {currency}{delivery_fee}
                    </p>

                  </div>

                  {/* TOTAL */}

                  <div className="flex justify-between items-center pt-5">

                    <p className="text-lg font-semibold text-gray-900">
                      Total
                    </p>

                    <p className="text-2xl font-semibold text-gray-900">
                      {currency}{total}
                    </p>

                  </div>

                </div>

                {/* SAVING */}

                {discount > 0 && (

                  <div className="mt-5 bg-green-50 border border-green-100 text-green-700 text-sm text-center rounded-lg py-3">
                    You saved {currency}{discount}
                  </div>

                )}

                {/* CHECKOUT */}

                <Link
                  to="/place-order"
                  className="mt-7 w-full flex items-center justify-center gap-3 bg-black text-white px-6 py-4 rounded-lg text-sm font-medium hover:bg-gray-800 transition"
                >

                  <span>
                    PROCEED TO CHECKOUT
                  </span>

                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="group-hover:translate-x-1"
                  >
                    <path d="M5 12h14" />
                    <path d="m13 6 6 6-6 6" />
                  </svg>

                </Link>

                {/* CONTINUE SHOPPING */}

                <Link
                  to="/collection"
                  className="mt-3 w-full flex items-center justify-center border border-gray-200 px-6 py-3.5 rounded-lg text-sm text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition"
                >
                  CONTINUE SHOPPING
                </Link>

              </div>

            </div>

          </div>
        )}

      </div>
    </div>
  );
};

export default Cart;