import React, { useContext, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";

const Product = () => {
  const { productId } = useParams();

  const {
    products,
    currency,
    addToCart,
    wishlist = [],
    toggleWishlist,
  } = useContext(ShopContext);

  // ================= PRODUCT =================
  const [productData, setProductData] = useState(null);
  const [image, setImage] = useState("");
  const [size, setSize] = useState("");

  // ================= SIZE FINDER =================
  const [showSizeFinder, setShowSizeFinder] = useState(false);

  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [bodyType, setBodyType] = useState("");
  const [recommendedSize, setRecommendedSize] = useState("");

  // ================= FIND PRODUCT =================
  useEffect(() => {
    if (!products || products.length === 0) return;

    const product = products.find(
      (item) => item._id === productId
    );

    if (product) {
      setProductData(product);
      setImage(product.image?.[0] || "");
      setSize("");
    }
  }, [productId, products]);

  // ================= OPEN SIZE FINDER =================
  const openSizeFinder = () => {
    setRecommendedSize("");
    setShowSizeFinder(true);
  };

  // ================= CLOSE SIZE FINDER =================
  const closeSizeFinder = () => {
    setShowSizeFinder(false);
    setRecommendedSize("");
  };

  // ================= FIND SIZE =================
  const findMySize = () => {
    if (!height || !weight || !bodyType) {
      alert("Please fill all details");
      return;
    }

    const h = Number(height);
    const w = Number(weight);

    let result;

    // Basic weight calculation
    if (w < 50) {
      result = "S";
    } else if (w < 60) {
      result = "M";
    } else if (w < 70) {
      result = "L";
    } else {
      result = "XL";
    }

    // Height adjustment
    if (h < 155) {
      if (result === "L") result = "M";
      if (result === "XL") result = "L";
    }

    // Body type adjustment
    if (bodyType === "Broad") {
      if (result === "S") result = "M";
      else if (result === "M") result = "L";
      else if (result === "L") result = "XL";
    }

    setRecommendedSize(result);
  };

  // ================= USE RECOMMENDED SIZE =================
  const useRecommendedSize = () => {
    if (!recommendedSize) return;

    setSize(recommendedSize);
    closeSizeFinder();
  };

  // ================= ADD TO CART =================
  const handleAddToCart = () => {
    if (!size) {
      alert("Please select a size");
      return;
    }

    addToCart(productData._id, size);
  };

  // ================= LOADING =================
  if (!productData) {
    return (
      <div className="flex justify-center items-center py-20">
        <p className="text-gray-500">
          Loading product...
        </p>
      </div>
    );
  }

  // ================= WISHLIST =================
  const isWishlisted = wishlist.includes(productData._id);

  return (
    <div className="border-t pt-10 pb-20">

      {/* ================= PRODUCT ================= */}
      <div className="flex flex-col sm:flex-row gap-12">

        {/* ================= IMAGES ================= */}
        <div className="flex-1 flex flex-col-reverse sm:flex-row gap-3">

          {/* THUMBNAILS */}
          <div className="flex sm:flex-col overflow-x-auto sm:w-[18%] w-full gap-2">

            {productData.image?.map((item, index) => (
              <img
                key={index}
                src={item}
                alt={productData.name}
                onClick={() => setImage(item)}
                className={`w-[24%] sm:w-full flex-shrink-0 cursor-pointer border rounded ${
                  image === item
                    ? "border-black"
                    : "border-gray-300"
                }`}
              />
            ))}

          </div>

          {/* MAIN IMAGE */}
          <div className="w-full sm:w-[80%]">

            <img
              src={image}
              alt={productData.name}
              className="w-full rounded-lg shadow-lg"
            />

          </div>
        </div>

        {/* ================= DETAILS ================= */}
        <div className="flex-1">

          {/* NAME + WISHLIST */}
          <div className="flex items-start justify-between gap-4">

            <h1 className="font-medium text-2xl mt-2">
              {productData.name}
            </h1>

            {/* ❤️ WISHLIST */}
            <button
              type="button"
              onClick={() => toggleWishlist(productData._id)}
              className={`w-11 h-11 rounded-full border flex items-center justify-center text-2xl transition hover:scale-110 ${
                isWishlisted
                  ? "text-red-500 border-red-200 bg-red-50"
                  : "text-gray-500 border-gray-300 hover:text-red-500"
              }`}
              title={
                isWishlisted
                  ? "Remove from wishlist"
                  : "Add to wishlist"
              }
            >
              {isWishlisted ? "♥" : "♡"}
            </button>

          </div>

          {/* PRICE */}
          <div className="flex items-center gap-3 mt-5">

            <p className="text-3xl font-bold text-red-600">
              {currency}
              {productData.price}
            </p>

            <p className="line-through text-gray-400">
              ₹999
            </p>

            <span className="bg-red-500 text-white px-2 py-1 rounded text-sm">
              50% OFF
            </span>

          </div>

          {/* RATING */}
          <div className="flex items-center gap-2 mt-3">

            <div className="text-yellow-500 text-xl">
              ★★★★★
            </div>

            <p className="text-gray-500 text-sm">
              (800 Reviews)
            </p>

          </div>

          {/* DESCRIPTION */}
          <p className="mt-5 text-gray-500 md:w-4/5">
            {productData.description}
          </p>

          {/* ================= SIZE ================= */}
          <div className="mt-8">

            <div className="flex items-center justify-between mb-3">

              <p className="font-medium">
                Select Size
              </p>

              {/* FIND MY SIZE */}
              <button
                type="button"
                onClick={openSizeFinder}
                className="text-sm font-medium text-gray-700 underline hover:text-black"
              >
                📏 Find My Size
              </button>

            </div>

            {/* SIZE BUTTONS */}
            <div className="flex gap-3">

              {["S", "M", "L", "XL"].map((item) => (

                <button
                  key={item}
                  type="button"
                  onClick={() => setSize(item)}
                  className={`px-5 py-2 rounded-lg border transition ${
                    size === item
                      ? "bg-black text-white border-black"
                      : "bg-white border-gray-300 hover:bg-gray-100"
                  }`}
                >
                  {item}
                </button>

              ))}

            </div>

            {/* SELECTED SIZE */}
            {size && (
              <p className="mt-3 text-sm text-gray-600">
                Selected size:{" "}
                <span className="font-semibold text-black">
                  {size}
                </span>
              </p>
            )}

          </div>

          {/* ================= ADD TO CART ================= */}
          <button
            type="button"
            onClick={handleAddToCart}
            className="w-full bg-black text-white py-4 rounded-lg mt-8 hover:bg-gray-800 transition font-semibold"
          >
            ADD TO CART
          </button>

          {/* ================= PRODUCT INFO ================= */}
          <hr className="mt-8 sm:w-4/5" />

          <div className="text-sm text-gray-500 mt-5 flex flex-col gap-1">

            <p>✔ 100% Original Product</p>
            <p>✔ Cash on delivery available</p>
            <p>✔ Easy return and exchange policy</p>

          </div>

        </div>
      </div>

      {/* ================================================= */}
      {/* FIND MY SIZE MODAL */}
      {/* ================================================= */}

      {showSizeFinder && (

        <div
          className="fixed inset-0 z-[999] bg-black/60 flex items-center justify-center px-4"
          onClick={closeSizeFinder}
        >

          {/* MODAL */}
          <div
            className="relative bg-white w-full max-w-md rounded-2xl p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >

            {/* CLOSE */}
            <button
              type="button"
              onClick={closeSizeFinder}
              className="absolute top-3 right-4 w-9 h-9 rounded-full hover:bg-gray-100 text-2xl text-gray-500 hover:text-black"
            >
              ×
            </button>

            {/* HEADER */}
            <div className="text-center mb-7">

              <div className="text-4xl mb-3">
                📏
              </div>

              <h2 className="text-2xl font-semibold">
                Find My Size
              </h2>

              <p className="text-sm text-gray-500 mt-2">
                Tell us a little about yourself and we'll
                recommend a size.
              </p>

            </div>

            {/* HEIGHT */}
            <div className="mb-4">

              <label className="block text-sm font-medium mb-2">
                Height
              </label>

              <div className="relative">

                <input
                  type="number"
                  min="100"
                  max="220"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  placeholder="Example: 165"
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 pr-14 outline-none focus:border-black"
                />

                <span className="absolute right-4 top-3 text-sm text-gray-400">
                  cm
                </span>

              </div>
            </div>

            {/* WEIGHT */}
            <div className="mb-4">

              <label className="block text-sm font-medium mb-2">
                Weight
              </label>

              <div className="relative">

                <input
                  type="number"
                  min="30"
                  max="150"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder="Example: 55"
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 pr-14 outline-none focus:border-black"
                />

                <span className="absolute right-4 top-3 text-sm text-gray-400">
                  kg
                </span>

              </div>
            </div>

            {/* BODY TYPE */}
            <div className="mb-6">

              <label className="block text-sm font-medium mb-2">
                Body Type
              </label>

              <select
                value={bodyType}
                onChange={(e) => setBodyType(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-black"
              >

                <option value="">
                  Select body type
                </option>

                <option value="Slim">
                  Slim
                </option>

                <option value="Regular">
                  Regular
                </option>

                <option value="Broad">
                  Broad
                </option>

              </select>

            </div>

            {/* FIND */}
            <button
              type="button"
              onClick={findMySize}
              className="w-full bg-black text-white py-3 rounded-lg font-medium hover:bg-gray-800 transition"
            >
              FIND MY SIZE
            </button>

            {/* ================= RESULT ================= */}
            {recommendedSize && (

              <div className="mt-6 border border-gray-200 rounded-xl p-5 text-center bg-gray-50">

                <p className="text-sm text-gray-500">
                  Your Recommended Size
                </p>

                <p className="text-5xl font-bold mt-2">
                  {recommendedSize}
                </p>

                <p className="text-sm text-green-600 mt-2">
                  ✓ Recommended based on your details
                </p>

                {/* USE SIZE */}
                <button
                  type="button"
                  onClick={useRecommendedSize}
                  className="mt-5 w-full bg-black text-white px-6 py-3 rounded-lg text-sm hover:bg-gray-800 transition"
                >
                  USE THIS SIZE
                </button>

              </div>
            )}

            {/* CANCEL */}
            <button
              type="button"
              onClick={closeSizeFinder}
              className="w-full mt-4 text-sm text-gray-500 hover:text-black"
            >
              Cancel
            </button>

          </div>
        </div>
      )}

    </div>
  );
};

export default Product;