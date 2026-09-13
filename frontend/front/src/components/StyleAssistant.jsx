import React, { useContext, useState } from "react";
import { ShopContext } from "../context/ShopContext";
import { Link } from "react-router-dom";

const StyleAssistant = () => {
  const { products, currency } = useContext(ShopContext);

  const [occasion, setOccasion] = useState("");
  const [style, setStyle] = useState("");
  const [budget, setBudget] = useState("");
  const [recommendations, setRecommendations] = useState([]);
  const [searched, setSearched] = useState(false);

  // ================= OPTIONS =================

  const occasions = [
    "College",
    "Party",
    "Casual",
    "Interview",
  ];

  const styles = [
    "Western",
    "Traditional",
    "Casual",
  ];

  const budgets = [
    "500-1000",
    "1000-2000",
    "2000+",
  ];

  // ================= FIND OUTFIT =================

  const findOutfit = () => {
    if (!occasion || !style || !budget) {
      alert("Please select all options.");
      return;
    }

    let minPrice = 0;
    let maxPrice = Infinity;

    if (budget === "500-1000") {
      minPrice = 500;
      maxPrice = 1000;
    }

    if (budget === "1000-2000") {
      minPrice = 1000;
      maxPrice = 2000;
    }

    if (budget === "2000+") {
      minPrice = 2000;
      maxPrice = Infinity;
    }

    const filteredProducts = products.filter((product) => {
      return (
        Number(product.price) >= minPrice &&
        Number(product.price) <= maxPrice
      );
    });

    setRecommendations(filteredProducts.slice(0, 8));
    setSearched(true);

    setTimeout(() => {
      document
        .getElementById("style-results")
        ?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
    }, 100);
  };

  // ================= RESET =================

  const resetAssistant = () => {
    setOccasion("");
    setStyle("");
    setBudget("");
    setRecommendations([]);
    setSearched(false);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ================= PROGRESS =================

  const completedSteps =
    Number(Boolean(occasion)) +
    Number(Boolean(style)) +
    Number(Boolean(budget));

  const progress = (completedSteps / 3) * 100;

  return (
    <div className="border-t bg-white">

      {/* ================================================= */}
      {/* HEADER */}
      {/* ================================================= */}

      <section className="pt-12 sm:pt-16 pb-10 px-4">

        <div className="max-w-4xl mx-auto text-center">

          <p className="text-[11px] sm:text-xs tracking-[0.35em] text-gray-400 mb-4">
            CLOTHKART PERSONAL STYLE
          </p>

          <div className="flex items-center justify-center gap-3">

            <div className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m12 3-1.5 4.5L6 9l4.5 1.5L12 15l1.5-4.5L18 9l-4.5-1.5L12 3Z" />
                <path d="m19 15-.8 2.2L16 18l2.2.8L19 21l.8-2.2L22 18l-2.2-.8L19 15Z" />
              </svg>
            </div>

            <h1 className="text-3xl sm:text-5xl font-medium tracking-tight">
              STYLE ASSISTANT
            </h1>

          </div>

          <p className="text-gray-500 text-sm sm:text-base max-w-2xl mx-auto mt-5 leading-7">
            Tell us what you're shopping for, choose your style,
            set your budget and discover outfits picked for you.
          </p>

        </div>

      </section>


      {/* ================================================= */}
      {/* MAIN ASSISTANT CARD */}
      {/* ================================================= */}

      <section className="px-4 pb-16">

        <div className="max-w-4xl mx-auto">

          <div className="border border-gray-200 rounded-3xl bg-white shadow-sm overflow-hidden">

            {/* ================= TOP PROGRESS ================= */}

            <div className="px-6 sm:px-10 pt-7 pb-6 border-b bg-gray-50/50">

              <div className="flex items-center justify-between mb-3">

                <p className="text-xs font-medium tracking-wider text-gray-500">
                  YOUR STYLE PROFILE
                </p>

                <p className="text-xs text-gray-400">
                  {completedSteps}/3 completed
                </p>

              </div>

              <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">

                <div
                  className="h-full bg-black rounded-full transition-all duration-500"
                  style={{
                    width: `${progress}%`,
                  }}
                />

              </div>

            </div>


            {/* ================= FORM ================= */}

            <div className="p-6 sm:p-10">


              {/* ================================================= */}
              {/* STEP 1 */}
              {/* ================================================= */}

              <div className="mb-11">

                <div className="flex items-start gap-4 mb-5">

                  <div
                    className={`w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center text-sm font-medium border ${
                      occasion
                        ? "bg-black text-white border-black"
                        : "bg-white text-gray-700 border-gray-300"
                    }`}
                  >
                    {occasion ? "✓" : "01"}
                  </div>

                  <div>

                    <h2 className="text-lg sm:text-xl font-medium">
                      What are you shopping for?
                    </h2>

                    <p className="text-sm text-gray-400 mt-1">
                      Choose the occasion for your outfit.
                    </p>

                  </div>

                </div>


                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">

                  {occasions.map((item) => {

                    const selected = occasion === item;

                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setOccasion(item)}
                        className={`relative py-4 px-3 rounded-xl border text-sm transition-all duration-200 ${
                          selected
                            ? "bg-black text-white border-black shadow-md"
                            : "bg-white border-gray-200 text-gray-700 hover:border-gray-500 hover:shadow-sm"
                        }`}
                      >

                        {item}

                        {selected && (
                          <span className="absolute top-2 right-2 text-[10px]">
                            ✓
                          </span>
                        )}

                      </button>
                    );
                  })}

                </div>

              </div>


              {/* ================================================= */}
              {/* STEP 2 */}
              {/* ================================================= */}

              <div className="mb-11">

                <div className="flex items-start gap-4 mb-5">

                  <div
                    className={`w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center text-sm font-medium border ${
                      style
                        ? "bg-black text-white border-black"
                        : "bg-white text-gray-700 border-gray-300"
                    }`}
                  >
                    {style ? "✓" : "02"}
                  </div>

                  <div>

                    <h2 className="text-lg sm:text-xl font-medium">
                      Choose your style
                    </h2>

                    <p className="text-sm text-gray-400 mt-1">
                      What kind of look do you prefer?
                    </p>

                  </div>

                </div>


                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

                  {styles.map((item) => {

                    const selected = style === item;

                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setStyle(item)}
                        className={`relative py-4 px-4 rounded-xl border text-sm transition-all duration-200 ${
                          selected
                            ? "bg-black text-white border-black shadow-md"
                            : "bg-white border-gray-200 text-gray-700 hover:border-gray-500 hover:shadow-sm"
                        }`}
                      >

                        {item}

                        {selected && (
                          <span className="absolute top-2 right-2 text-[10px]">
                            ✓
                          </span>
                        )}

                      </button>
                    );
                  })}

                </div>

              </div>


              {/* ================================================= */}
              {/* STEP 3 */}
              {/* ================================================= */}

              <div className="mb-10">

                <div className="flex items-start gap-4 mb-5">

                  <div
                    className={`w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center text-sm font-medium border ${
                      budget
                        ? "bg-black text-white border-black"
                        : "bg-white text-gray-700 border-gray-300"
                    }`}
                  >
                    {budget ? "✓" : "03"}
                  </div>

                  <div>

                    <h2 className="text-lg sm:text-xl font-medium">
                      What's your budget?
                    </h2>

                    <p className="text-sm text-gray-400 mt-1">
                      We'll show products within your range.
                    </p>

                  </div>

                </div>


                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

                  {budgets.map((item) => {

                    const selected = budget === item;

                    const label =
                      item === "500-1000"
                        ? "₹500 – ₹1,000"
                        : item === "1000-2000"
                        ? "₹1,000 – ₹2,000"
                        : "₹2,000+";

                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setBudget(item)}
                        className={`relative py-4 px-4 rounded-xl border text-sm transition-all duration-200 ${
                          selected
                            ? "bg-black text-white border-black shadow-md"
                            : "bg-white border-gray-200 text-gray-700 hover:border-gray-500 hover:shadow-sm"
                        }`}
                      >

                        {label}

                        {selected && (
                          <span className="absolute top-2 right-2 text-[10px]">
                            ✓
                          </span>
                        )}

                      </button>
                    );
                  })}

                </div>

              </div>


              {/* ================================================= */}
              {/* FIND BUTTON */}
              {/* ================================================= */}

              <button
                type="button"
                onClick={findOutfit}
                className="group w-full bg-black text-white py-4 rounded-xl text-sm font-medium tracking-wide hover:bg-gray-800 transition-all duration-300 flex items-center justify-center gap-3"
              >

                <span>
                  FIND MY OUTFIT
                </span>

                <span className="text-lg group-hover:translate-x-1 transition-transform">
                  →
                </span>

              </button>


              {/* Small helper */}

              <p className="text-center text-xs text-gray-400 mt-4">
                Select all three options to get personalized recommendations.
              </p>

            </div>

          </div>

        </div>

      </section>


      {/* ================================================= */}
      {/* RESULTS */}
      {/* ================================================= */}

      {searched && (

        <section
          id="style-results"
          className="border-t bg-gray-50/50 px-4 py-16"
        >

          <div className="max-w-6xl mx-auto">


            {/* ================= RESULT HEADER ================= */}

            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5 mb-10">

              <div>

                <p className="text-[11px] tracking-[0.3em] text-gray-400 mb-3">
                  PERSONALIZED FOR YOU
                </p>

                <h2 className="text-2xl sm:text-3xl font-medium">
                  Recommended Outfits
                </h2>

                <p className="text-sm text-gray-500 mt-2">
                  Based on your selected preferences and budget.
                </p>

              </div>


              <button
                type="button"
                onClick={resetAssistant}
                className="self-start sm:self-auto border border-gray-300 bg-white px-5 py-2.5 rounded-lg text-xs font-medium hover:bg-black hover:text-white hover:border-black transition"
              >
                CHANGE PREFERENCES
              </button>

            </div>


            {/* ================= NO PRODUCTS ================= */}

            {recommendations.length === 0 ? (

              <div className="bg-white border border-gray-200 rounded-2xl p-10 sm:p-16 text-center">

                <div className="w-14 h-14 mx-auto rounded-full border border-gray-200 flex items-center justify-center mb-5">

                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-4-4" />
                  </svg>

                </div>

                <h3 className="text-lg font-medium">
                  No outfits found
                </h3>

                <p className="text-sm text-gray-500 mt-2 max-w-md mx-auto">
                  We couldn't find products in this budget range.
                  Try changing your budget or preferences.
                </p>

                <button
                  type="button"
                  onClick={resetAssistant}
                  className="mt-6 bg-black text-white px-6 py-3 rounded-lg text-sm hover:bg-gray-800 transition"
                >
                  TRY AGAIN
                </button>

              </div>

            ) : (

              <>

                {/* ================= RESULT COUNT ================= */}

                <div className="flex items-center justify-between mb-5">

                  <p className="text-sm text-gray-500">
                    {recommendations.length} outfit
                    {recommendations.length !== 1 ? "s" : ""} found
                  </p>

                  <p className="text-xs text-gray-400">
                    {occasion} · {style} ·{" "}
                    {budget === "500-1000"
                      ? "₹500 – ₹1,000"
                      : budget === "1000-2000"
                      ? "₹1,000 – ₹2,000"
                      : "₹2,000+"}
                  </p>

                </div>


                {/* ================= PRODUCT GRID ================= */}

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-10">

                  {recommendations.map((product) => (

                    <Link
                      key={product._id}
                      to={`/product/${product._id}`}
                      className="group"
                    >

                      {/* IMAGE */}

                      <div className="relative overflow-hidden rounded-xl bg-gray-100 aspect-[3/4]">

                        <img
                          src={product.image?.[0]}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />

                        <div className="absolute bottom-3 left-3">

                          <span className="bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-full text-[10px] font-medium">
                            Recommended
                          </span>

                        </div>

                      </div>


                      {/* INFO */}

                      <div className="pt-4">

                        <h3 className="text-sm font-medium text-gray-900 line-clamp-2 min-h-[40px]">
                          {product.name}
                        </h3>

                        <div className="flex items-center justify-between mt-2">

                          <p className="text-sm font-medium">
                            {currency}
                            {product.price}
                          </p>

                          <span className="text-xs text-gray-400 group-hover:text-black transition">
                            View →
                          </span>

                        </div>

                      </div>

                    </Link>

                  ))}

                </div>

              </>

            )}

          </div>

        </section>

      )}

    </div>
  );
};

export default StyleAssistant;