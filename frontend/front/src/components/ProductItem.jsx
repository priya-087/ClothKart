import React, { useState } from "react";
import { Link } from "react-router-dom";

const ProductItem = ({ id, image, name, price }) => {
  const [showQuickView, setShowQuickView] = useState(false);

  const closeQuickView = () => {
    setShowQuickView(false);
  };

  return (
    <>
      {/* ================= PRODUCT CARD ================= */}
      <div className="text-gray-700">

        {/* IMAGE */}
        <div className="relative overflow-hidden group">

          <Link to={`/product/${id}`}>
            <img
              src={image?.[0]}
              alt={name}
              loading="lazy"
              className="w-full h-80 object-cover transition duration-500 group-hover:scale-105"
            />
          </Link>

          {/* QUICK VIEW */}
          <button
            type="button"
            onClick={() => setShowQuickView(true)}
            className="
              absolute bottom-3 left-1/2 -translate-x-1/2
              bg-white text-black
              px-6 py-2.5
              rounded-full
              text-xs font-medium
              shadow-lg
              opacity-0 group-hover:opacity-100
              transition duration-300
              hover:bg-black hover:text-white
            "
          >
            QUICK VIEW
          </button>

        </div>

        {/* PRODUCT DETAILS */}
        <Link to={`/product/${id}`}>
          <p className="pt-3 pb-1 text-sm">
            {name}
          </p>

          <p className="text-sm font-medium">
            ₹{price}
          </p>
        </Link>

      </div>


      {/* ================================================= */}
      {/* QUICK VIEW MODAL */}
      {/* ================================================= */}

      {showQuickView && (
        <div
          className="
            fixed inset-0
            z-[9999]
            bg-black/60
            flex items-center justify-center
            p-4
          "
          onClick={closeQuickView}
        >

          {/* MODAL BOX */}
          <div
            className="
              relative
              bg-white
              w-full
              max-w-md
              max-h-[90vh]
              overflow-y-auto
              rounded-2xl
              shadow-2xl
              p-5
            "
            onClick={(e) => e.stopPropagation()}
          >

            {/* ================= CLOSE BUTTON ================= */}
            <button
              type="button"
              onClick={closeQuickView}
              aria-label="Close"
              className="
                absolute
                top-3
                right-3
                z-20
                w-10
                h-10
                rounded-full
                bg-white
                border
                border-gray-300
                shadow-md
                flex
                items-center
                justify-center
                text-2xl
                leading-none
                text-gray-700
                hover:bg-black
                hover:text-white
                hover:border-black
                transition
              "
            >
              ×
            </button>


            {/* ================= IMAGE ================= */}
            <div className="relative">

              <img
                src={image?.[0]}
                alt={name}
                className="
                  w-full
                  h-80
                  object-cover
                  rounded-xl
                "
              />

            </div>


            {/* ================= PRODUCT INFO ================= */}

            <div className="pt-5">

              <h2 className="text-xl font-semibold text-gray-900">
                {name}
              </h2>

              <p className="text-lg font-medium mt-2">
                ₹{price}
              </p>


              {/* RATING */}
              <div className="flex items-center gap-2 mt-3">

                <span className="text-yellow-500 text-lg">
                  ★★★★★
                </span>

                <span className="text-xs text-gray-500">
                  800 Reviews
                </span>

              </div>


              {/* DESCRIPTION */}
              <p className="text-sm text-gray-500 mt-4 leading-6">
                Stylish and comfortable fashion designed
                for your everyday look.
              </p>


              {/* VIEW PRODUCT */}
              <Link
                to={`/product/${id}`}
                onClick={closeQuickView}
                className="
                  block
                  text-center
                  bg-black
                  text-white
                  py-3
                  rounded-lg
                  mt-6
                  text-sm
                  font-medium
                  hover:bg-gray-800
                  transition
                "
              >
                VIEW PRODUCT DETAILS
              </Link>

            </div>

          </div>

        </div>
      )}
    </>
  );
};

export default ProductItem;