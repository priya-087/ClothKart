import React, { useContext, useState } from "react";
import { ShopContext } from "../context/ShopContext";

const QuickView = ({ product, onClose }) => {
  const {
    currency,
    addToCart,
    wishlist,
    toggleWishlist,
  } = useContext(ShopContext);

  const [size, setSize] = useState("");

  if (!product) return null;

  const isWishlisted = wishlist?.includes(product._id);

  const handleAddToCart = () => {
    if (!size) {
      alert("Please select a size");
      return;
    }

    addToCart(product._id, size);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[999] bg-black/60 flex items-center justify-center px-4"
      onClick={onClose}
    >
      <div
        className="relative bg-white w-full max-w-4xl rounded-2xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >

        {/* CLOSE */}

        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-5 z-10 w-9 h-9 rounded-full bg-white shadow flex items-center justify-center text-2xl hover:bg-black hover:text-white transition"
        >
          ×
        </button>


        <div className="grid grid-cols-1 sm:grid-cols-2">

          {/* IMAGE */}

          <div className="bg-gray-100">

            <img
              src={product.image?.[0]}
              alt={product.name}
              className="w-full h-full max-h-[550px] object-cover"
            />

          </div>


          {/* DETAILS */}

          <div className="p-6 sm:p-9">

            {/* CATEGORY */}

            <p className="text-xs tracking-widest text-gray-400 uppercase">
              Fashion Collection
            </p>


            {/* NAME */}

            <h2 className="text-2xl sm:text-3xl font-semibold mt-3">
              {product.name}
            </h2>


            {/* PRICE */}

            <p className="text-2xl font-bold mt-5">
              {currency}
              {product.price}
            </p>


            {/* RATING */}

            <div className="flex items-center gap-2 mt-3">

              <span className="text-yellow-500">
                ★★★★★
              </span>

              <span className="text-sm text-gray-500">
                4.8 (800 Reviews)
              </span>

            </div>


            {/* DESCRIPTION */}

            <p className="text-gray-500 text-sm leading-6 mt-5">
              {product.description}
            </p>


            {/* SIZE */}

            <div className="mt-7">

              <div className="flex justify-between items-center mb-3">

                <p className="font-medium">
                  Select Size
                </p>

                <button
                  type="button"
                  className="text-xs underline text-gray-500 hover:text-black"
                  onClick={() => {
                    onClose();
                  }}
                >
                  Find My Size
                </button>

              </div>


              <div className="flex gap-2">

                {["S", "M", "L", "XL"].map((item) => (

                  <button
                    key={item}
                    type="button"
                    onClick={() => setSize(item)}
                    className={`w-12 h-11 border rounded-lg transition ${
                      size === item
                        ? "bg-black text-white border-black"
                        : "hover:border-black"
                    }`}
                  >
                    {item}
                  </button>

                ))}

              </div>

            </div>


            {/* BUTTONS */}

            <div className="flex gap-3 mt-8">

              {/* WISHLIST */}

              <button
                type="button"
                onClick={() => toggleWishlist(product._id)}
                className={`w-14 h-12 border rounded-lg text-2xl transition ${
                  isWishlisted
                    ? "text-red-500 border-red-300 bg-red-50"
                    : "text-gray-500 hover:text-red-500"
                }`}
              >
                {isWishlisted ? "♥" : "♡"}
              </button>


              {/* ADD CART */}

              <button
                type="button"
                onClick={handleAddToCart}
                className="flex-1 bg-black text-white rounded-lg font-medium hover:bg-gray-800 transition"
              >
                ADD TO CART
              </button>

            </div>


            {/* INFO */}

            <div className="border-t mt-7 pt-5 text-sm text-gray-500 space-y-2">

              <p>✓ 100% Original Product</p>

              <p>✓ Cash on Delivery Available</p>

              <p>✓ Easy Returns & Exchange</p>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

export default QuickView;