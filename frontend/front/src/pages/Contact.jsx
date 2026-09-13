import React, { useState } from "react";
import { assets } from "../assets/assets";
import contactImage from "../assets/contact_img.png";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    alert("Thank you! Your message has been sent.");

    setFormData({
      name: "",
      email: "",
      message: "",
    });
  };

  return (
    <div className="border-t pt-10 pb-20">

      {/* ================= HEADER ================= */}
      <div className="text-center mb-14">
        <p className="text-sm tracking-[0.3em] text-gray-500 mb-3">
          GET IN TOUCH
        </p>

        <h1 className="text-3xl sm:text-4xl font-medium">
          CONTACT <span className="text-gray-400">US</span>
        </h1>

        <p className="text-gray-500 text-sm max-w-xl mx-auto mt-4 leading-6">
          Have a question about your order, our products, or anything else?
          Our team is always happy to help.
        </p>
      </div>

      {/* ================= MAIN ================= */}
      <div className="max-w-6xl mx-auto px-4">

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">

          {/* ================= IMAGE ================= */}
          <div className="relative w-full h-[500px] overflow-hidden">

            <img
              src={contactImage}
              alt="Contact"
              className="w-full h-full object-contain bg-[#f8f5f0]"
            />

            {/* Overlay */}
            <div className="absolute inset-0 bg-black/20 pointer-events-none"></div>

            {/* Image Text */}
            <div className="absolute bottom-8 left-8 right-8 text-white pointer-events-none">
              <p className="text-xs tracking-[0.3em] mb-2">
                CLOTHKART
              </p>

              <h2 className="text-3xl sm:text-4xl font-medium">
                Let's Talk
              </h2>

              <p className="text-sm mt-2 text-white/80">
                We're here to make your shopping experience better.
              </p>
            </div>

          </div>

          {/* ================= RIGHT SIDE ================= */}
          <div>

            {/* Contact Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">

              {/* Store */}
              <div className="border p-6 hover:shadow-md transition">
                <div className="w-10 h-10 border rounded-full flex items-center justify-center mb-4 text-gray-700">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
                    <circle cx="12" cy="10" r="2.5" />
                  </svg>
                </div>

                <h3 className="font-medium text-gray-900 mb-2">
                  Our Store
                </h3>

                <p className="text-sm text-gray-500 leading-6">
                  Kanpur, Uttar Pradesh
                  <br />
                  India
                </p>
              </div>

              {/* Email */}
              <div className="border p-6 hover:shadow-md transition">
                <div className="w-10 h-10 border rounded-full flex items-center justify-center mb-4 text-gray-700">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="m3 7 9 6 9-6" />
                  </svg>
                </div>

                <h3 className="font-medium text-gray-900 mb-2">
                  Email Us
                </h3>

                <p className="text-sm text-gray-500 leading-6">
                  priyayadav2005@gmail.com
                  <br />
                  We reply within 24 hours
                </p>
              </div>

              {/* Phone */}
              <div className="border p-6 hover:shadow-md transition">
                <div className="w-10 h-10 border rounded-full flex items-center justify-center mb-4 text-gray-700">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3.1 5.2 2 2 0 0 1 5 3h3a2 2 0 0 1 2 1.7c.1.8.3 1.5.6 2.2a2 2 0 0 1-.5 2.1L8.8 10.3a16 16 0 0 0 5 5l1.3-1.3a2 2 0 0 1 2.1-.5c.7.3 1.4.5 2.2.6A2 2 0 0 1 22 16.9Z" />
                  </svg>
                </div>

                <h3 className="font-medium text-gray-900 mb-2">
                  Call Us
                </h3>

                <p className="text-sm text-gray-500 leading-6">
                  +91 98765 43210
                  <br />
                  Mon - Sat
                </p>
              </div>

              {/* Hours */}
              <div className="border p-6 hover:shadow-md transition">
                <div className="w-10 h-10 border rounded-full flex items-center justify-center mb-4 text-gray-700">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 2" />
                  </svg>
                </div>

                <h3 className="font-medium text-gray-900 mb-2">
                  Working Hours
                </h3>

                <p className="text-sm text-gray-500 leading-6">
                  10:00 AM - 7:00 PM
                  <br />
                  Monday - Saturday
                </p>
              </div>

            </div>

            {/* ================= FORM ================= */}
            <div className="border p-7 sm:p-8">

              <h2 className="text-xl font-medium mb-2">
                Send us a message
              </h2>

              <p className="text-sm text-gray-500 mb-6">
                Fill out the form and we'll get back to you soon.
              </p>

              <form
                onSubmit={handleSubmit}
                className="space-y-5"
              >

                {/* Name */}
                <div>
                  <label className="text-sm text-gray-700 block mb-2">
                    Your Name
                  </label>

                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your name"
                    required
                    className="w-full border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black transition"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="text-sm text-gray-700 block mb-2">
                    Email Address
                  </label>

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    required
                    className="w-full border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black transition"
                  />
                </div>

                {/* Message */}
                <div>
                  <label className="text-sm text-gray-700 block mb-2">
                    Message
                  </label>

                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Write your message..."
                    rows="4"
                    required
                    className="w-full border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black transition resize-none"
                  ></textarea>
                </div>

                {/* Button */}
                <button
                  type="submit"
                  className="bg-black text-white px-8 py-3 text-sm hover:bg-gray-800 transition duration-300"
                >
                  SEND MESSAGE
                </button>

              </form>
            </div>

          </div>
        </div>

        {/* ================= BOTTOM SUPPORT ================= */}
        <div className="mt-16 border-t pt-12">

          <div className="text-center mb-10">

            <p className="text-xs tracking-[0.25em] text-gray-400 mb-3">
              CLOTHKART SUPPORT
            </p>

            <h2 className="text-2xl sm:text-3xl font-medium">
              We're always here for you.
            </h2>

            <p className="text-sm text-gray-500 max-w-lg mx-auto mt-3 leading-6">
              Whether you need help choosing the perfect outfit or tracking
              your order, our support team is ready to assist you.
            </p>

          </div>

          {/* Support Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

            {/* Order Support */}
            <div className="border p-7 text-center hover:shadow-md transition duration-300">

              <div className="w-12 h-12 mx-auto border rounded-full flex items-center justify-center mb-5 text-gray-700">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M6 2h12v4H6z" />
                  <path d="M6 6h12l1 14H5L6 6Z" />
                  <path d="M9 10h6" />
                </svg>
              </div>

              <h3 className="text-lg font-medium mb-2">
                Order Support
              </h3>

              <p className="text-sm text-gray-500 leading-6">
                Need help tracking your order or checking your delivery
                status? We're here to help.
              </p>

            </div>

            {/* Product Assistance */}
            <div className="border p-7 text-center hover:shadow-md transition duration-300">

              <div className="w-12 h-12 mx-auto border rounded-full flex items-center justify-center mb-5 text-gray-700">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7" />
                  <path d="M3 7h18l-2 5H5L3 7Z" />
                  <path d="M8 7V5a4 4 0 0 1 8 0v2" />
                </svg>
              </div>

              <h3 className="text-lg font-medium mb-2">
                Product Assistance
              </h3>

              <p className="text-sm text-gray-500 leading-6">
                Need help choosing the right size, style, or product?
                Our team can guide you.
              </p>

            </div>

            {/* Custom Dress Support */}
            <div className="border p-7 text-center hover:shadow-md transition duration-300">

              <div className="w-12 h-12 mx-auto border rounded-full flex items-center justify-center mb-5 text-gray-700">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M6 3v18" />
                  <path d="M6 5c3-2 6 2 12 0v9c-6 2-9-2-12 0" />
                </svg>
              </div>

              <h3 className="text-lg font-medium mb-2">
                Custom Dress Support
              </h3>

              <p className="text-sm text-gray-500 leading-6">
                Have a custom dress idea? Get assistance with your design,
                measurements, and request.
              </p>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

export default Contact;