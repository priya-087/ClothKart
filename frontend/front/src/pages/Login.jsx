import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const navigate = useNavigate();

  const [isLogin, setIsLogin] = useState(true);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.email || !formData.password) {
      alert("Please fill all required fields");
      return;
    }

    if (!isLogin && !formData.name) {
      alert("Please enter your name");
      return;
    }

    // ================= REGISTER =================
    if (!isLogin) {
      try {
        setLoading(true);

        const response = await fetch(
          "http://localhost:5001/api/auth/register",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              name: formData.name,
              email: formData.email,
              password: formData.password,
            }),
          }
        );

        const data = await response.json();

        if (data.success) {
          alert("Account created successfully! 🎉");

          setIsLogin(true);

          setFormData({
            name: "",
            email: "",
            password: "",
          });
        } else {
          alert(data.message || "Registration failed");
        }
      } catch (error) {
        console.error(error);
        alert("Server se connection nahi ho pa raha.");
      } finally {
        setLoading(false);
      }

      return;
    }

    // ================= LOGIN =================
    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5001/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: formData.email,
            password: formData.password,
          }),
        }
      );

      const data = await response.json();

      console.log("Login Response:", data);

      if (data.success) {
        // Save JWT token
        localStorage.setItem("token", data.token);

        // Save user information
        localStorage.setItem("user", JSON.stringify(data.user));

        alert("Login successful! 🎉");

        // Go to Home page
        navigate("/");
      } else {
        alert(data.message || "Login failed");
      }
    } catch (error) {
      console.error("Login Error:", error);
      alert("Server se connection nahi ho pa raha.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center py-12">

      <div className="w-full max-w-md">

        {/* Heading */}
        <div className="text-center mb-8">

          <h1 className="text-3xl sm:text-4xl font-semibold">
            {isLogin ? "Welcome Back" : "Create Account"}
          </h1>

          <p className="text-gray-500 mt-2">
            {isLogin
              ? "Login to continue shopping"
              : "Create an account to get started"}
          </p>

        </div>

        {/* Card */}
        <div className="border border-gray-200 rounded-2xl p-6 sm:p-8 shadow-sm bg-white">

          <form onSubmit={handleSubmit}>

            {/* NAME - SIGNUP ONLY */}
            {!isLogin && (
              <div className="mb-5">

                <label className="block text-sm font-medium mb-2">
                  Full Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your name"
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-black transition"
                />

              </div>
            )}

            {/* EMAIL */}
            <div className="mb-5">

              <label className="block text-sm font-medium mb-2">
                Email Address
              </label>

              <input
                required
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-black transition"
              />

            </div>

            {/* PASSWORD */}
            <div className="mb-5">

              <div className="flex justify-between items-center mb-2">

                <label className="text-sm font-medium">
                  Password
                </label>

                {isLogin && (
                  <button
                    type="button"
                    className="text-xs text-gray-500 hover:text-black"
                    onClick={() =>
                      alert("Password reset feature coming soon!")
                    }
                  >
                    Forgot Password?
                  </button>
                )}

              </div>

              <input
                required
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                minLength="6"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-black transition"
              />

            </div>

            {/* LOGIN / SIGNUP BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black text-white py-3.5 rounded-lg font-medium hover:bg-gray-800 transition disabled:opacity-60"
            >
              {loading
                ? "PLEASE WAIT..."
                : isLogin
                ? "LOGIN"
                : "CREATE ACCOUNT"}
            </button>

          </form>

          {/* DIVIDER */}
          <div className="flex items-center gap-3 my-6">

            <div className="flex-1 h-px bg-gray-200"></div>

            <span className="text-xs text-gray-400">
              OR
            </span>

            <div className="flex-1 h-px bg-gray-200"></div>

          </div>

          {/* GOOGLE DEMO */}
          <button
            type="button"
            onClick={() => alert("Google login coming soon!")}
            className="w-full border border-gray-300 py-3 rounded-lg font-medium hover:bg-gray-50 transition"
          >
            Continue with Google
          </button>

          {/* SWITCH LOGIN / SIGNUP */}
          <div className="text-center mt-7">

            <p className="text-sm text-gray-500">

              {isLogin
                ? "Don't have an account?"
                : "Already have an account?"}

              <button
                type="button"
                onClick={() => {
                  setIsLogin(!isLogin);

                  setFormData({
                    name: "",
                    email: "",
                    password: "",
                  });
                }}
                className="ml-2 font-medium text-black underline"
              >
                {isLogin ? "Sign Up" : "Login"}
              </button>

            </p>

          </div>

        </div>

        {/* SECURITY */}
        <p className="text-center text-xs text-gray-400 mt-6">
          🔒 Your information is protected and secure
        </p>

      </div>

    </div>
  );
};

export default Login;