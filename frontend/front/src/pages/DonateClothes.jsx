import React, { useState } from "react";

const initialFormData = {
  name: "",
  phone: "",
  clothesType: "",
  quantity: 1,
  condition: "",
  description: "",
  pickupAddress: "",
};

const DonateClothes = () => {
  const [formData, setFormData] = useState(initialFormData);
  const [image, setImage] = useState("");
  const [loading, setLoading] = useState(false);

  // ================= HANDLE INPUT =================
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ================= IMAGE UPLOAD =================
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image.");
      return;
    }

    const reader = new FileReader();

    reader.onloadend = () => {
      setImage(reader.result);
    };

    reader.readAsDataURL(file);
  };

  // ================= REMOVE IMAGE =================
  const removeImage = () => {
    setImage("");
  };

  // ================= SUBMIT =================
  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login first to donate clothes.");
      window.location.href = "/login";
      return;
    }

    // Phone validation
    const phone = formData.phone.trim();

    if (!/^[6-9]\d{9}$/.test(phone)) {
      alert("Please enter a valid 10-digit phone number.");
      return;
    }

    // Quantity validation
    const quantity = Number(formData.quantity);

    if (!Number.isInteger(quantity) || quantity < 1) {
      alert("Quantity must be at least 1.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5001/api/donations",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            ...formData,
            name: formData.name.trim(),
            phone,
            quantity,
            description: formData.description.trim(),
            pickupAddress: formData.pickupAddress.trim(),
            referenceImage: image,
          }),
        }
      );

      const data = await response.json();

      console.log("Donation Response:", data);

      if (!response.ok || !data.success) {
        alert(
          data.message ||
            "Failed to submit donation request."
        );
        return;
      }

      alert(
        "Donation request submitted successfully!"
      );

      setFormData(initialFormData);
      setImage("");
    } catch (error) {
      console.error(
        "Donation Submit Error:",
        error
      );

      alert(
        "Server error. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white py-8 sm:py-12">

      {/* =====================================================
          HERO
      ===================================================== */}
      <section className="max-w-4xl mx-auto px-4 text-center mb-10 sm:mb-14">

        <p className="text-xs sm:text-sm tracking-[0.22em] text-gray-500 uppercase mb-3">
          ClothKart Community Initiative
        </p>

        <h1 className="text-3xl sm:text-5xl font-semibold text-gray-900 mb-4">
          Donate & Earn
        </h1>

        <p className="max-w-2xl mx-auto text-sm sm:text-base text-gray-600 leading-7">
          Give your unused clothes a second life by donating them
          to people in need. Once your donation is successfully
          completed, you'll receive a
          <span className="font-semibold text-gray-900">
            {" "}20% OFF
          </span>
          {" "}coupon for your next ClothKart purchase.
        </p>

      </section>

      {/* =====================================================
          REWARD BANNER
      ===================================================== */}
      <section className="max-w-5xl mx-auto px-4 mb-10">

        <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5 sm:p-7">

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">

            <div>
              <p className="text-xs uppercase tracking-wider text-gray-500 mb-1">
                Donation Reward
              </p>

              <h2 className="text-xl sm:text-2xl font-semibold text-gray-900">
                Get 20% OFF
              </h2>

              <p className="text-sm text-gray-600 mt-1">
                Receive a unique one-time coupon after your clothes
                are successfully donated.
              </p>
            </div>

            <div className="sm:text-right">
              <p className="text-3xl font-semibold text-gray-900">
                20%
              </p>

              <p className="text-xs text-gray-500">
                Max discount ₹500
              </p>
            </div>

          </div>

        </div>

      </section>

      {/* =====================================================
          HOW IT WORKS
      ===================================================== */}
      <section className="max-w-5xl mx-auto px-4 mb-10">

        <div className="grid grid-cols-1 sm:grid-cols-3 border border-gray-200 rounded-2xl overflow-hidden">

          <div className="p-6 sm:p-7 border-b sm:border-b-0 sm:border-r border-gray-200">
            <p className="text-xs text-gray-400 tracking-widest mb-3">
              STEP 01
            </p>

            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Submit Request
            </h3>

            <p className="text-sm text-gray-600 leading-6">
              Provide the details of the clothes you want to donate.
            </p>
          </div>

          <div className="p-6 sm:p-7 border-b sm:border-b-0 sm:border-r border-gray-200">
            <p className="text-xs text-gray-400 tracking-widest mb-3">
              STEP 02
            </p>

            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Verification
            </h3>

            <p className="text-sm text-gray-600 leading-6">
              Our team reviews your request and arranges collection.
            </p>
          </div>

          <div className="p-6 sm:p-7">
            <p className="text-xs text-gray-400 tracking-widest mb-3">
              STEP 03
            </p>

            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Earn Your Reward
            </h3>

            <p className="text-sm text-gray-600 leading-6">
              After successful donation, your 20% coupon is generated.
            </p>
          </div>

        </div>

      </section>

      {/* =====================================================
          MAIN FORM
      ===================================================== */}
      <section className="max-w-4xl mx-auto px-4">

        <form
          onSubmit={handleSubmit}
          className="border border-gray-200 rounded-2xl p-5 sm:p-8 lg:p-10"
        >

          {/* HEADER */}
          <div className="mb-8">

            <h2 className="text-2xl font-semibold text-gray-900">
              Donation Details
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              Fill in the details below so we can process your donation.
            </p>

          </div>

          {/* =================================================
              PERSONAL DETAILS
          ================================================= */}
          <div className="mb-8">

            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-4">
              Personal Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

              {/* NAME */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your name"
                  required
                  className="w-full h-12 border border-gray-300 rounded-lg px-4 text-sm outline-none transition focus:border-gray-900"
                />
              </div>

              {/* PHONE */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number
                </label>

                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="10-digit mobile number"
                  maxLength="10"
                  inputMode="numeric"
                  required
                  className="w-full h-12 border border-gray-300 rounded-lg px-4 text-sm outline-none transition focus:border-gray-900"
                />
              </div>

            </div>

          </div>

          {/* =================================================
              CLOTHES DETAILS
          ================================================= */}
          <div className="mb-8">

            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-4">
              Clothes Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

              {/* CLOTHES TYPE */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Clothes Type
                </label>

                <select
                  name="clothesType"
                  value={formData.clothesType}
                  onChange={handleChange}
                  required
                  className="w-full h-12 border border-gray-300 rounded-lg px-4 text-sm outline-none bg-white focus:border-gray-900"
                >
                  <option value="">
                    Select clothes type
                  </option>

                  <option value="Shirt">
                    Shirt
                  </option>

                  <option value="T-Shirt">
                    T-Shirt
                  </option>

                  <option value="Kurti">
                    Kurti
                  </option>

                  <option value="Dress">
                    Dress
                  </option>

                  <option value="Jeans">
                    Jeans
                  </option>

                  <option value="Trousers">
                    Trousers
                  </option>

                  <option value="Saree">
                    Saree
                  </option>

                  <option value="Jacket">
                    Jacket
                  </option>

                  <option value="Other">
                    Other
                  </option>
                </select>
              </div>

              {/* QUANTITY */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quantity
                </label>

                <input
                  type="number"
                  name="quantity"
                  min="1"
                  value={formData.quantity}
                  onChange={handleChange}
                  required
                  className="w-full h-12 border border-gray-300 rounded-lg px-4 text-sm outline-none focus:border-gray-900"
                />
              </div>

            </div>

          </div>

          {/* =================================================
              CONDITION
          ================================================= */}
          <div className="mb-8">

            <label className="block text-sm font-medium text-gray-700 mb-2">
              Clothes Condition
            </label>

            <select
              name="condition"
              value={formData.condition}
              onChange={handleChange}
              required
              className="w-full h-12 border border-gray-300 rounded-lg px-4 text-sm outline-none bg-white focus:border-gray-900"
            >
              <option value="">
                Select condition
              </option>

              <option value="New">
                New / Unused
              </option>

              <option value="Like New">
                Like New
              </option>

              <option value="Good">
                Good
              </option>

              <option value="Usable">
                Usable
              </option>
            </select>

          </div>

          {/* =================================================
              DESCRIPTION
          ================================================= */}
          <div className="mb-8">

            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Tell us about the clothes, size, color, quantity details, etc."
              rows="4"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm outline-none resize-none focus:border-gray-900"
            />

          </div>

          {/* =================================================
              IMAGE
          ================================================= */}
          <div className="mb-8">

            <label className="block text-sm font-medium text-gray-700 mb-2">
              Clothes Photo
            </label>

            <div className="border border-dashed border-gray-300 rounded-xl p-5">

              {!image ? (
                <div>

                  <p className="text-sm text-gray-600 mb-3">
                    Upload a clear photo of the clothes.
                  </p>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="block w-full text-sm text-gray-600 file:mr-4 file:rounded-lg file:border-0 file:bg-gray-100 file:px-4 file:py-2 file:text-sm file:font-medium file:text-gray-700 hover:file:bg-gray-200"
                  />

                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-5">

                  <img
                    src={image}
                    alt="Donation clothes"
                    className="w-40 h-40 object-cover rounded-xl border border-gray-200"
                  />

                  <div className="flex flex-col justify-center">

                    <p className="text-sm font-medium text-gray-900 mb-1">
                      Photo uploaded
                    </p>

                    <p className="text-xs text-gray-500 mb-4">
                      You can remove it and select another photo.
                    </p>

                    <button
                      type="button"
                      onClick={removeImage}
                      className="w-fit text-sm text-red-600 border border-red-200 rounded-lg px-4 py-2 hover:bg-red-50 transition"
                    >
                      Remove Photo
                    </button>

                  </div>

                </div>
              )}

            </div>

          </div>

          {/* =================================================
              PICKUP ADDRESS
          ================================================= */}
          <div className="mb-8">

            <label className="block text-sm font-medium text-gray-700 mb-2">
              Pickup Address
            </label>

            <textarea
              name="pickupAddress"
              value={formData.pickupAddress}
              onChange={handleChange}
              placeholder="Enter complete address for clothes collection"
              rows="4"
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm outline-none resize-none focus:border-gray-900"
            />

          </div>

          {/* =================================================
              REWARD INFORMATION
          ================================================= */}
          <div className="border border-gray-200 rounded-xl p-5 mb-8">

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

              <div>

                <h3 className="font-semibold text-gray-900 mb-1">
                  Your Donation Reward
                </h3>

                <p className="text-sm text-gray-600 leading-6">
                  Your coupon will be generated only after the
                  donation reaches the
                  <span className="font-medium text-gray-900">
                    {" "}Donated
                  </span>
                  {" "}status.
                </p>

              </div>

              <div className="shrink-0">

                <span className="inline-flex items-center justify-center border border-gray-300 rounded-lg px-4 py-2 text-sm font-semibold">
                  20% OFF
                </span>

              </div>

            </div>

          </div>

          {/* =================================================
              SUBMIT
          ================================================= */}
          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 bg-black text-white rounded-lg text-sm font-medium transition hover:bg-gray-800 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading
              ? "Submitting Donation..."
              : "Submit Donation Request"}
          </button>

          <p className="text-center text-xs text-gray-500 mt-4">
            Your donation request will be reviewed by the ClothKart team.
          </p>

        </form>

      </section>

      {/* =====================================================
          FOOTNOTE
      ===================================================== */}
      <p className="text-center text-xs text-gray-500 mt-8 px-4">
        Give clothes a second life and help someone in need.
      </p>

    </div>
  );
};

export default DonateClothes;