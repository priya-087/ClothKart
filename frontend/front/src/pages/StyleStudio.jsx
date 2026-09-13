import React, { useContext, useMemo, useState } from "react";
import { ShopContext } from "../context/ShopContext";
import { products as localProducts } from "../assets/assets";

const StyleStudio = () => {
  const {
    products = [],
    currency,
    addToCart,
    productsLoading,
  } = useContext(ShopContext);

  const [occasion, setOccasion] = useState("Casual");
  const [style, setStyle] = useState("Traditional");
  const [budget, setBudget] = useState("Under ₹1000");

  const [selectedProducts, setSelectedProducts] = useState([]);

  // ==============================
  // BUDGET LIMIT
  // ==============================

  const budgetLimit = useMemo(() => {
    if (budget === "Under ₹500") return 500;
    if (budget === "Under ₹1000") return 1000;
    if (budget === "Under ₹2000") return 2000;

    return Infinity;
  }, [budget]);

  // ==============================
  // GET IMAGE
  // ==============================

  const getProductImage = (product) => {
    let image = Array.isArray(product.image)
      ? product.image[0]
      : product.image;

    if (
      typeof image === "string" &&
      image.startsWith("/src/assets/")
    ) {
      const localProduct = localProducts.find(
        (item) =>
          item.name?.trim().toLowerCase() ===
          product.name?.trim().toLowerCase()
      );

      if (localProduct) {
        return Array.isArray(localProduct.image)
          ? localProduct.image[0]
          : localProduct.image;
      }
    }

    return image;
  };

  // ==============================
  // SMART RECOMMENDATION
  // ==============================

  const recommendedProducts = useMemo(() => {
    if (!products.length) return [];

    const occasionKeywords = {
      Casual: [
        "casual",
        "t-shirt",
        "shirt",
        "jeans",
        "top",
        "kurti",
      ],

      College: [
        "casual",
        "t-shirt",
        "shirt",
        "jeans",
        "top",
        "kurti",
        "trouser",
      ],

      Party: [
        "party",
        "dress",
        "top",
        "shirt",
        "western",
        "trendy",
      ],

      Wedding: [
        "wedding",
        "ethnic",
        "kurti",
        "saree",
        "lehenga",
        "dress",
        "traditional",
      ],

      Office: [
        "formal",
        "shirt",
        "trouser",
        "pant",
        "kurti",
        "blazer",
      ],

      Festival: [
        "ethnic",
        "traditional",
        "kurti",
        "saree",
        "lehenga",
        "dress",
      ],
    };

    const styleKeywords = {
      Traditional: [
        "traditional",
        "ethnic",
        "kurti",
        "saree",
        "lehenga",
        "indian",
      ],

      Western: [
        "western",
        "jeans",
        "shirt",
        "t-shirt",
        "top",
        "dress",
      ],

      "Indo-Western": [
        "indo",
        "western",
        "kurti",
        "top",
        "dress",
        "shirt",
      ],

      Minimal: [
        "minimal",
        "basic",
        "plain",
        "solid",
        "casual",
      ],

      Trendy: [
        "trendy",
        "fashion",
        "party",
        "dress",
        "top",
        "shirt",
      ],
    };

    const occasionWords =
      occasionKeywords[occasion] || [];

    const styleWords =
      styleKeywords[style] || [];

    const scoredProducts = products
      .filter((product) => {
        const price = Number(product.price) || 0;

        return price <= budgetLimit;
      })
      .map((product) => {
        const text = `
          ${product.name || ""}
          ${product.description || ""}
          ${product.category || ""}
          ${product.subCategory || ""}
          ${product.gender || ""}
        `
          .toLowerCase()
          .replace(/-/g, " ");

        let score = 0;

        // Occasion match
        occasionWords.forEach((word) => {
          if (text.includes(word.toLowerCase())) {
            score += 3;
          }
        });

        // Style match
        styleWords.forEach((word) => {
          if (text.includes(word.toLowerCase())) {
            score += 3;
          }
        });

        // Category match
        if (
          product.category &&
          text.includes(
            product.category.toLowerCase()
          )
        ) {
          score += 1;
        }

        return {
          product,
          score,
        };
      });

    // Highest matching products first
    scoredProducts.sort((a, b) => b.score - a.score);

    const matchedProducts = scoredProducts
      .filter((item) => item.score > 0)
      .slice(0, 6)
      .map((item) => item.product);

    // Agar exact keyword match na mile,
    // budget ke products dikhao
    if (matchedProducts.length > 0) {
      return matchedProducts;
    }

    return scoredProducts
      .slice(0, 6)
      .map((item) => item.product);
  }, [
    products,
    occasion,
    style,
    budgetLimit,
  ]);

  // ==============================
  // SELECT PRODUCT
  // ==============================

  const toggleProduct = (product) => {
    setSelectedProducts((prev) => {
      const exists = prev.some(
        (item) =>
          String(item._id) ===
          String(product._id)
      );

      if (exists) {
        return prev.filter(
          (item) =>
            String(item._id) !==
            String(product._id)
        );
      }

      return [...prev, product];
    });
  };

  // ==============================
  // ADD COMPLETE LOOK
  // ==============================

  const addCompleteLook = () => {
    if (!selectedProducts.length) {
      alert("Please select at least one product.");
      return;
    }

    selectedProducts.forEach((product) => {
      const sizes = product.sizes || [];

      const firstSize =
        sizes.length > 0
          ? sizes[0]
          : product.size || "M";

      addToCart(product._id, firstSize);
    });

    alert("Complete look added to cart.");
    setSelectedProducts([]);
  };

  // ==============================
  // TOTAL
  // ==============================

  const totalPrice = selectedProducts.reduce(
    (total, product) =>
      total + (Number(product.price) || 0),
    0
  );

  return (
    <div className="min-h-screen bg-[#faf8f5] py-10 px-4 sm:px-6 lg:px-10">

      {/* ================= HEADER ================= */}

      <div className="max-w-6xl mx-auto text-center mb-10">

        <p className="text-sm tracking-[0.25em] uppercase text-gray-500 mb-3">
          ClothKart
        </p>

        <h1 className="text-3xl sm:text-4xl font-semibold text-gray-900">
          Style Studio
        </h1>

        <p className="mt-3 text-gray-600 max-w-2xl mx-auto">
          Create your perfect outfit by choosing
          your occasion, style and budget.
        </p>

      </div>

      {/* ================= FILTER BOX ================= */}

      <div className="max-w-6xl mx-auto bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 shadow-sm">

        {/* OCCASION */}

        <div className="mb-8">

          <h2 className="text-lg font-medium text-gray-900 mb-4">
            Choose Occasion
          </h2>

          <div className="flex flex-wrap gap-3">

            {[
              "Casual",
              "College",
              "Party",
              "Wedding",
              "Office",
              "Festival",
            ].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setOccasion(item)}
                className={`px-5 py-2.5 rounded-full border text-sm transition ${
                  occasion === item
                    ? "bg-black text-white border-black"
                    : "bg-white text-gray-700 border-gray-300 hover:border-black"
                }`}
              >
                {item}
              </button>
            ))}

          </div>

        </div>

        {/* STYLE */}

        <div className="mb-8">

          <h2 className="text-lg font-medium text-gray-900 mb-4">
            Choose Style
          </h2>

          <div className="flex flex-wrap gap-3">

            {[
              "Traditional",
              "Western",
              "Indo-Western",
              "Minimal",
              "Trendy",
            ].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setStyle(item)}
                className={`px-5 py-2.5 rounded-full border text-sm transition ${
                  style === item
                    ? "bg-black text-white border-black"
                    : "bg-white text-gray-700 border-gray-300 hover:border-black"
                }`}
              >
                {item}
              </button>
            ))}

          </div>

        </div>

        {/* BUDGET */}

        <div>

          <h2 className="text-lg font-medium text-gray-900 mb-4">
            Choose Budget
          </h2>

          <div className="flex flex-wrap gap-3">

            {[
              "Under ₹500",
              "Under ₹1000",
              "Under ₹2000",
            ].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setBudget(item)}
                className={`px-5 py-2.5 rounded-full border text-sm transition ${
                  budget === item
                    ? "bg-black text-white border-black"
                    : "bg-white text-gray-700 border-gray-300 hover:border-black"
                }`}
              >
                {item}
              </button>
            ))}

          </div>

        </div>

      </div>

      {/* ================= SELECTED INFO ================= */}

      <div className="max-w-6xl mx-auto mt-8">

        <div className="bg-white border border-gray-200 rounded-2xl p-5">

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

            <div>

              <p className="text-sm text-gray-500">
                Your selection
              </p>

              <p className="font-medium text-gray-900 mt-1">
                {occasion} · {style} · {budget}
              </p>

            </div>

            <div className="text-left sm:text-right">

              <p className="text-sm text-gray-500">
                Selected items
              </p>

              <p className="font-semibold text-gray-900">
                {selectedProducts.length}
              </p>

            </div>

          </div>

        </div>

      </div>

      {/* ================= PRODUCTS ================= */}

      <div className="max-w-6xl mx-auto mt-10">

        <div className="mb-5">

          <h2 className="text-2xl font-semibold text-gray-900">
            Recommended For You
          </h2>

          <p className="text-sm text-gray-500 mt-1">
            Based on your occasion, style and budget.
          </p>

        </div>

        {productsLoading ? (

          <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center">

            <p className="text-gray-500">
              Loading products...
            </p>

          </div>

        ) : recommendedProducts.length === 0 ? (

          <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center">

            <p className="text-gray-600">
              No products available for this budget.
            </p>

          </div>

        ) : (

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">

            {recommendedProducts.map((product) => {

              const isSelected =
                selectedProducts.some(
                  (item) =>
                    String(item._id) ===
                    String(product._id)
                );

              return (

                <div
                  key={product._id}
                  className={`bg-white rounded-2xl border overflow-hidden transition ${
                    isSelected
                      ? "border-black ring-1 ring-black"
                      : "border-gray-200"
                  }`}
                >

                  {/* IMAGE */}

                  <div className="relative aspect-[3/4] bg-gray-100">

                    <img
                      src={getProductImage(product)}
                      alt={product.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {

                        const localProduct =
                          localProducts.find(
                            (item) =>
                              item.name
                                ?.trim()
                                .toLowerCase() ===
                              product.name
                                ?.trim()
                                .toLowerCase()
                          );

                        if (localProduct) {

                          const localImage =
                            Array.isArray(
                              localProduct.image
                            )
                              ? localProduct.image[0]
                              : localProduct.image;

                          e.currentTarget.src =
                            localImage;
                        }

                      }}
                    />

                    {isSelected && (

                      <div className="absolute top-3 left-3 bg-black text-white text-xs px-3 py-1.5 rounded-full">
                        Selected
                      </div>

                    )}

                  </div>

                  {/* DETAILS */}

                  <div className="p-4">

                    <h3 className="text-sm font-medium text-gray-900 line-clamp-2 min-h-[40px]">
                      {product.name}
                    </h3>

                    <p className="mt-2 font-semibold text-gray-900">
                      {currency}
                      {product.price}
                    </p>

                    <button
                      type="button"
                      onClick={() =>
                        toggleProduct(product)
                      }
                      className={`w-full mt-4 py-2.5 rounded-lg text-sm font-medium transition ${
                        isSelected
                          ? "bg-gray-200 text-gray-900"
                          : "bg-black text-white hover:bg-gray-800"
                      }`}
                    >
                      {isSelected
                        ? "Remove"
                        : "Add to Look"}
                    </button>

                  </div>

                </div>

              );
            })}

          </div>

        )}

      </div>

      {/* ================= COMPLETE LOOK ================= */}

      {selectedProducts.length > 0 && (

        <div className="max-w-6xl mx-auto mt-10">

          <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8">

            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">

              <div>

                <p className="text-sm text-gray-500">
                  Complete Look
                </p>

                <h2 className="text-2xl font-semibold text-gray-900 mt-1">
                  {selectedProducts.length} selected item
                  {selectedProducts.length > 1
                    ? "s"
                    : ""}
                </h2>

                <p className="text-gray-600 mt-2">

                  Total:{" "}

                  <span className="font-semibold text-gray-900">
                    {currency}
                    {totalPrice}
                  </span>

                </p>

              </div>

              <button
                type="button"
                onClick={addCompleteLook}
                className="px-7 py-3 bg-black text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition"
              >
                Add Complete Look to Cart
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
};

export default StyleStudio;