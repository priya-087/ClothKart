
import React from "react";
import { Routes, Route } from "react-router-dom";

// ================= COMPONENTS =================
import Navbar from "./components/Navbar";
import SearchBar from "./components/SearchBar";
import Footer from "./components/Footer";
import StyleAssistant from "./components/StyleAssistant";
import AdminProtectedRoute from "./components/AdminProtectedRoute";

// ================= PAGES =================
import Home from "./pages/Home";
import Collection from "./pages/Collection";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Product from "./pages/Product";
import Cart from "./pages/Cart";
import Login from "./pages/Login";
import PlaceOrder from "./pages/PlaceOrder";
import PaymentSuccess from "./pages/PaymentSuccess";
import Orders from "./pages/Orders";
import Wishlist from "./pages/Wishlist";
import AdminDashboard from "./pages/AdminDashboard";
import AdminLogin from "./pages/AdminLogin";
import CustomDress from "./pages/CustomDress";
import StyleStudio from "./pages/StyleStudio";
import DonateClothes from "./pages/DonateClothes";
import MyCoupons from "./pages/MyCoupons";

const App = () => {
  return (
    <div className="px-4 sm:px-[5vw] md:px-[7vw] lg:px-[9vw]">

      {/* NAVBAR */}
      <Navbar />

      {/* SEARCH BAR */}
      <SearchBar />

      {/* ================= ROUTES ================= */}
      <Routes>

        {/* HOME */}
        <Route
          path="/"
          element={<Home />}
        />

        {/* COLLECTION */}
        <Route
          path="/collection"
          element={<Collection />}
        />

        {/* ABOUT */}
        <Route
          path="/about"
          element={<About />}
        />

        {/* CONTACT */}
        <Route
          path="/contact"
          element={<Contact />}
        />

        {/* PRODUCT */}
        <Route
          path="/product/:productId"
          element={<Product />}
        />

        {/* CART */}
        <Route
          path="/cart"
          element={<Cart />}
        />

        {/* LOGIN */}
        <Route
          path="/login"
          element={<Login />}
        />

        {/* PLACE ORDER */}
        <Route
          path="/place-order"
          element={<PlaceOrder />}
        />

        {/* PAYMENT SUCCESS */}
        <Route
          path="/payment-success"
          element={<PaymentSuccess />}
        />

        {/* ORDERS */}
        <Route
          path="/orders"
          element={<Orders />}
        />

        {/* STYLE ASSISTANT */}
        <Route
          path="/style-assistant"
          element={<StyleAssistant />}
        />

        {/* WISHLIST */}
        <Route
          path="/wishlist"
          element={<Wishlist />}
        />

        {/* ================= ADMIN LOGIN ================= */}
        <Route
          path="/admin-login"
          element={<AdminLogin />}
        />

        {/* ================= PROTECTED ADMIN ================= */}
        <Route
          path="/admin"
          element={
            <AdminProtectedRoute>
              <AdminDashboard />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/custom-dress"
          element={<CustomDress />}
        />
        <Route path="/style-studio"
         element={<StyleStudio />} />
        <Route
          path="/donate-clothes"
          element={<DonateClothes />}
        />
        <Route path="/my-coupons" 
        element={<MyCoupons />} />

      </Routes>

      {/* FOOTER */}
      <Footer />

    </div>
  );
};

export default App;
