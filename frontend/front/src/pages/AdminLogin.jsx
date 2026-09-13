import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const AdminLogin = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5001/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            password: password.trim(),
          }),
        }
      );

      const data = await response.json();

      // Login failed
      if (!response.ok || !data.success) {
        setError(data.message || "Wrong email or password");
        setLoading(false);
        return;
      }

      // Normal user ko admin dashboard me jane se rokna
      if (!data.user.isAdmin) {
        setError("Access denied. Admin only.");
        setLoading(false);
        return;
      }

      // Login information save
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      localStorage.setItem("isAdmin", "true");

      // Admin Dashboard
      navigate("/admin");

    } catch (error) {
      console.log("Admin Login Error:", error);
      setError("Server se connection nahi ho raha");
    }

    setLoading(false);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12">

      <div className="w-full max-w-md">

        <div className="bg-white border border-gray-200 rounded-3xl shadow-xl p-8">

          {/* LOGO */}
          <div className="text-center mb-8">

            <div className="w-16 h-16 bg-black text-white rounded-2xl mx-auto flex items-center justify-center text-2xl mb-5">
              🔐
            </div>

            <p className="text-xs tracking-[0.3em] text-gray-400">
              CLOTHKART
            </p>

            <h1 className="text-3xl font-semibold mt-2">
              Admin Login
            </h1>

            <p className="text-gray-500 text-sm mt-2">
              Sign in to manage your store
            </p>

          </div>

          {/* ERROR */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 rounded-lg p-3 text-sm text-center mb-5">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin}>

            {/* EMAIL */}
            <div className="mb-5">

              <label className="block text-sm font-medium mb-2">
                Email Address
              </label>

              <input
                type="email"
                placeholder="Enter Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="off"
                className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-black"
                required
              />

            </div>

            {/* PASSWORD */}
            <div className="mb-6">

              <label className="block text-sm font-medium mb-2">
                Password
              </label>

              <div className="relative">

                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 pr-12 outline-none focus:border-black"
                  required
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2"
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>

              </div>

            </div>

            {/* LOGIN BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black text-white py-4 rounded-xl font-medium hover:bg-gray-800 transition disabled:opacity-60"
            >
              {loading ? "SIGNING IN..." : "SIGN IN →"}
            </button>

          </form>

          <div className="text-center mt-6">
            <p className="text-xs text-gray-400">
              🔒 Secure Admin Access
            </p>
          </div>

        </div>

        <Link
          to="/"
          className="block text-center text-sm text-gray-500 hover:text-black mt-6"
        >
          ← Back to ClothKart
        </Link>

      </div>

    </div>
  );
};

export default AdminLogin;