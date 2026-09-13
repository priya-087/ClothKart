import React, { useContext } from "react";
import { Link } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";

const Wishlist = () => {
  const {
    products = [],
    currency,
    wishlist = [],
    toggleWishlist,
    addToCart,
  } = useContext(ShopContext);

  // Wishlist ke products
  const wishlistProducts = products.filter((product) =>
    wishlist.includes(product._id)
  );

  return (
    <div className="border-t pt-10 pb-20">

      {/* ================= HEADER ================= */}
      <div className="text-center mb-12 px-4">

        <p className="text-xs tracking-[0.3em] text-gray-400 mb-3">
          YOUR FAVORITE STYLES
        </p>

        <h1 className="text-3xl sm:text-4xl font-medium">
          MY <span className="text-gray-400">WISHLIST</span>
        </h1>

        <p className="text-sm text-gray-500 mt-4 max-w-lg mx-auto">
          Save your favorite products and find them easily whenever
          you want.
        </p>

      </div>

      {/* ================= EMPTY ================= */}
      {wishlistProducts.length === 0 ? (

        <div className="max-w-xl mx-auto text-center py-16 px-5">

          <div className="text-7xl text-gray-300 mb-6">
            ♡
          </div>

          <h2 className="text-xl font-medium">
            Your wishlist is empty
          </h2>

          <p className="text-sm text-gray-500 mt-3 leading-6">
            You haven't saved any products yet.
            Explore our collection and add your favorite styles.
          </p>

          <Link
            to="/collection"
            className="inline-block mt-7 bg-black text-white px-8 py-3 rounded-lg text-sm hover:bg-gray-800 transition"
          >
            EXPLORE COLLECTION
          </Link>

        </div>

      ) : (

        /* ================= PRODUCTS ================= */

        <div className="max-w-6xl mx-auto px-4">

          {/* COUNT */}
          <div className="flex justify-between items-center mb-7">

            <p className="text-sm text-gray-500">
              {wishlistProducts.length}{" "}
              {wishlistProducts.length === 1 ? "item" : "items"} saved
            </p>

          </div>

          {/* PRODUCT GRID */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-10">

            {wishlistProducts.map((product) => (

              <div
                key={product._id}
                className="group relative"
              >

                {/* IMAGE */}
                <div className="relative overflow-hidden rounded-lg bg-gray-100">

                  <Link to={`/product/${product._id}`}>

                    <img
                      src={product.image?.[0]}
                      alt={product.name}
                      className="w-full aspect-[3/4] object-cover group-hover:scale-105 transition duration-500"
                    />

                  </Link>

                  {/* REMOVE WISHLIST */}
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product._id)}
                    className="absolute top-3 right-3 w-10 h-10 bg-white rounded-full shadow-md flex items-center justify-center text-red-500 text-xl hover:scale-110 transition"
                    title="Remove from wishlist"
                  >
                    ♥
                  </button>

                </div>

                {/* PRODUCT DETAILS */}
                <Link to={`/product/${product._id}`}>

                  <div className="pt-4">

                    <h3 className="text-sm font-medium truncate">
                      {product.name}
                    </h3>

                    <p className="text-sm text-gray-600 mt-2">
                      {currency}
                      {product.price}
                    </p>

                  </div>

                </Link>

                {/* ACTIONS */}
                <div className="flex items-center justify-between mt-4">

                  <Link
                    to={`/product/${product._id}`}
                    className="text-xs underline text-gray-500 hover:text-black"
                  >
                    VIEW PRODUCT
                  </Link>

                  <Link
                    to={`/product/${product._id}`}
                    className="text-xs bg-black text-white px-3 py-2 rounded hover:bg-gray-800 transition"
                  >
                    BUY NOW
                  </Link>

                </div>

              </div>

            ))}

          </div>

        </div>

      )}

    </div>
  );
};

export default Wishlist;