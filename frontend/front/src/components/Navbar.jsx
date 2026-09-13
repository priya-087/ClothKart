import React, { useContext, useState } from "react";
import { ShopContext } from "../context/ShopContext";
import { assets } from "../assets/assets";
import {
  Link,
  NavLink,
  useNavigate,
} from "react-router-dom";

const Navbar = () => {
  const {
    setShowSearch,
    cartItems,
    wishlist,
    user,
    token,
    logout,
  } = useContext(ShopContext);

  const [visible, setVisible] = useState(false);

  const navigate = useNavigate();

  // ================= CART COUNT =================

  const cartCount = Object.values(cartItems || {}).reduce(
    (total, quantity) => total + quantity,
    0
  );

  // ================= WISHLIST COUNT =================

  const wishlistCount = wishlist?.length || 0;

  // ================= LOGOUT =================

  const handleLogout = () => {
    logout();
    setVisible(false);
    navigate("/login");
  };

  return (
    <div className="relative flex items-center justify-between py-5 font-medium">

      {/* ================= LOGO ================= */}

      <Link to="/" className="shrink-0">
        <img
          src={assets.logo}
          alt="logo"
          width="150"
        />
      </Link>

      {/* ================= DESKTOP MENU ================= */}

      <ul className="hidden sm:flex items-center gap-4 text-[13px] text-gray-700 whitespace-nowrap">

        <NavLink
          to="/"
          className="flex flex-col items-center gap-1 whitespace-nowrap"
        >
          <p>HOME</p>
          <hr className="w-2/4 border-none h-[1.5px] bg-gray-700 hidden" />
        </NavLink>

        <NavLink
          to="/collection"
          className="flex flex-col items-center gap-1 whitespace-nowrap"
        >
          <p>COLLECTION</p>
          <hr className="w-2/4 border-none h-[1.5px] bg-gray-700 hidden" />
        </NavLink>

        <NavLink
          to="/about"
          className="flex flex-col items-center gap-1 whitespace-nowrap"
        >
          <p>ABOUT</p>
          <hr className="w-2/4 border-none h-[1.5px] bg-gray-700 hidden" />
        </NavLink>

        <NavLink
          to="/contact"
          className="flex flex-col items-center gap-1 whitespace-nowrap"
        >
          <p>CONTACT</p>
          <hr className="w-2/4 border-none h-[1.5px] bg-gray-700 hidden" />
        </NavLink>

        <NavLink
          to="/style-assistant"
          className="flex flex-col items-center gap-1 whitespace-nowrap"
        >
          <p>STYLE ASSISTANT</p>
          <hr className="w-2/4 border-none h-[1.5px] bg-gray-700 hidden" />
        </NavLink>

        {/* CUSTOM DRESS */}

        <NavLink
          to="/custom-dress"
          className="flex flex-col items-center gap-1 whitespace-nowrap"
        >
          <p>CUSTOM DRESS</p>
          <hr className="w-2/4 border-none h-[1.5px] bg-gray-700 hidden" />
        </NavLink>

        {/* DONATE CLOTHES */}

        <NavLink
          to="/donate-clothes"
          className="flex flex-col items-center gap-1 whitespace-nowrap"
        >
          <p>DONATE CLOTHES</p>
          <hr className="w-2/4 border-none h-[1.5px] bg-gray-700 hidden" />
        </NavLink>

      </ul>

      {/* ================= RIGHT SIDE ================= */}

      <div className="flex items-center gap-4 shrink-0">

        {/* SEARCH */}

        <img
          onClick={() => setShowSearch(true)}
          src={assets.search_icon}
          className="w-5 cursor-pointer"
          alt="search"
        />

        {/* ================= PROFILE ================= */}

        <div className="group relative">

          <img
            className="w-5 cursor-pointer"
            src={assets.profile_icon}
            alt="profile"
          />

          {/* DROPDOWN */}

          <div className="group-hover:block hidden absolute right-0 pt-4 z-50">

            <div className="flex flex-col gap-3 w-40 py-4 px-5 bg-white border shadow-lg rounded-lg text-gray-600">

              {user && (
                <p className="text-xs text-gray-400 border-b pb-2">
                  Hi, {user.name}
                </p>
              )}

              <button
                onClick={() => navigate("/login")}
                className="text-left hover:text-black transition"
              >
                My Profile
              </button>

              <button
                onClick={() => navigate("/orders")}
                className="text-left hover:text-black transition"
              >
                Orders
              </button>
              <button
                onClick={() => navigate("/my-coupons")}
                className="text-left hover:text-black transition"
              >
                My Coupons
              </button>

              <button
                onClick={() => navigate("/wishlist")}
                className="text-left hover:text-red-500 transition"
              >
                Wishlist
              </button>

              {!token ? (
                <button
                  onClick={() => navigate("/login")}
                  className="text-left hover:text-black transition"
                >
                  Login
                </button>
              ) : (
                <button
                  onClick={handleLogout}
                  className="text-left hover:text-red-500 transition"
                >
                  Logout
                </button>
              )}

            </div>

          </div>

        </div>

        {/* ================= WISHLIST ================= */}

        <Link
          to="/wishlist"
          className="relative group"
          title="Wishlist"
        >
          <span className="text-[25px] leading-none">
            ♡
          </span>

          {wishlistCount > 0 && (
            <span className="absolute -right-2 -bottom-1 w-4 h-4 bg-red-500 text-white rounded-full text-[9px] flex items-center justify-center">
              {wishlistCount}
            </span>
          )}
        </Link>

        {/* ================= CART ================= */}

        <Link
          to="/cart"
          className="relative"
        >
          <img
            src={assets.cart_icon}
            className="w-5 min-w-5"
            alt="cart"
          />

          <p className="absolute right-[-5px] bottom-[-5px] w-4 text-center leading-4 bg-black text-white aspect-square rounded-full text-[8px]">
            {cartCount}
          </p>
        </Link>

        {/* ================= MOBILE MENU ================= */}

        <img
          onClick={() => setVisible(true)}
          src={assets.menu_icon}
          className="w-5 cursor-pointer sm:hidden"
          alt="menu"
        />

      </div>

      {/* ================= MOBILE SIDEBAR ================= */}

      <div
        className={`fixed top-0 right-0 h-screen bg-white z-50 transition-all duration-300 overflow-y-auto ${visible ? "w-full" : "w-0"
          }`}
      >

        <div className="flex flex-col text-gray-600">

          {/* BACK */}

          <div
            onClick={() => setVisible(false)}
            className="flex items-center gap-4 p-3 cursor-pointer border-b"
          >
            <img
              src={assets.dropdown_icon}
              className="h-4 rotate-180"
              alt="back"
            />

            <p>Back</p>
          </div>

          <NavLink
            onClick={() => setVisible(false)}
            className="py-3 pl-6 border-b"
            to="/"
          >
            HOME
          </NavLink>

          <NavLink
            onClick={() => setVisible(false)}
            className="py-3 pl-6 border-b"
            to="/collection"
          >
            COLLECTION
          </NavLink>

          <NavLink
            onClick={() => setVisible(false)}
            className="py-3 pl-6 border-b"
            to="/about"
          >
            ABOUT
          </NavLink>

          <NavLink
            onClick={() => setVisible(false)}
            className="py-3 pl-6 border-b"
            to="/contact"
          >
            CONTACT
          </NavLink>

          <NavLink
            onClick={() => setVisible(false)}
            className="py-3 pl-6 border-b"
            to="/style-assistant"
          >
            STYLE ASSISTANT
          </NavLink>

          <NavLink
            onClick={() => setVisible(false)}
            className="py-3 pl-6 border-b font-semibold"
            to="/custom-dress"
          >
            CUSTOM DRESS
          </NavLink>

          <NavLink
            onClick={() => setVisible(false)}
            className="py-3 pl-6 border-b font-semibold"
            to="/donate-clothes"
          >
            DONATE CLOTHES
          </NavLink>

          <NavLink
            onClick={() => setVisible(false)}
            className="py-3 pl-6 border-b"
            to="/wishlist"
          >
            WISHLIST ({wishlistCount})
          </NavLink>

          {!token ? (
            <NavLink
              onClick={() => setVisible(false)}
              className="py-3 pl-6 border-b font-semibold"
              to="/login"
            >
              LOGIN
            </NavLink>
          ) : (
            <button
              onClick={handleLogout}
              className="py-3 pl-6 border-b text-left font-semibold hover:text-red-500"
            >
              LOGOUT
            </button>
          )}

          <NavLink
            onClick={() => setVisible(false)}
            className="py-3 pl-6 border-b"
            to="/orders"
          >
            MY ORDERS
          </NavLink>

          <NavLink
            onClick={() => setVisible(false)}
            className="py-3 pl-6 border-b"
            to="/cart"
          >
            CART ({cartCount})
          </NavLink>

        </div>

      </div>

    </div>
  );
};

export default Navbar;