import React, { useState } from "react";

const CustomDress = () => {
  const [imagePreview, setImagePreview] = useState(null);
  const [imageBase64, setImageBase64] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    dressType: "",
    color: "",
    fabric: "",
    budget: "",
    measurements: "",
    description: "",
  });

  // =====================================================
  // CLOTHKART CONTACT NUMBER
  // =====================================================


  // Example: 919876543210
  const CLOTHKART_PHONE = "917068689400";

  // =====================================================
  // IMAGE UPLOAD
  // =====================================================

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (file.size > 20 * 1024 * 1024) {
      setError("Image size should be less than 20 MB.");
      e.target.value = "";
      return;
    }

    setError("");

    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);

    const reader = new FileReader();

    reader.onloadend = () => {
      setImageBase64(reader.result);
    };

    reader.readAsDataURL(file);
  };

  // =====================================================
  // REMOVE IMAGE
  // =====================================================

  const removeImage = () => {
    setImagePreview(null);
    setImageBase64("");

    const input = document.getElementById("dressImage");

    if (input) {
      input.value = "";
    }
  };

  // =====================================================
  // INPUT CHANGE
  // =====================================================

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // =====================================================
  // SUBMIT
  // =====================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch(
        "http://localhost:5001/api/custom-dress",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...formData,
            referenceImage: imageBase64,
          }),
        }
      );

      const text = await response.text();

      let data;

      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(
          `Server returned invalid response. Status: ${response.status}`
        );
      }

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to submit request."
        );
      }

      setMessage(
        "Your custom dress request has been submitted successfully."
      );

      setFormData({
        name: "",
        phone: "",
        dressType: "",
        color: "",
        fabric: "",
        budget: "",
        measurements: "",
        description: "",
      });

      setImagePreview(null);
      setImageBase64("");

      const input = document.getElementById("dressImage");

      if (input) {
        input.value = "";
      }
    } catch (err) {
      console.error("Custom Dress Submit Error:", err);

      setError(
        err.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // WHATSAPP
  // =====================================================

  const handleWhatsApp = () => {
    const message =
      "Hello ClothKart,\n\nI want to discuss a custom dress design.";

    const whatsappUrl =
      `https://wa.me/${CLOTHKART_PHONE}?text=${encodeURIComponent(
        message
      )}`;

    window.open(whatsappUrl, "_blank");
  };

  // =====================================================
  // CALL
  // =====================================================

  const handleCall = () => {
    window.location.href = `tel:+${CLOTHKART_PHONE}`;
  };

  return (
    <div className="py-10 sm:py-14">

      {/* ================================================= */}
      {/* HEADER */}
      {/* ================================================= */}

      <div className="text-center mb-12 px-4">

        <p className="text-xs tracking-[0.3em] text-gray-400 mb-3">
          CLOTHKART CUSTOM STUDIO
        </p>

        <h1 className="text-3xl sm:text-4xl font-semibold text-gray-900">
          Custom Dress Studio
        </h1>

        <p className="text-gray-500 max-w-2xl mx-auto mt-4 leading-7">
          Have your dream dress in mind? Upload a reference image,
          share your requirements, and we'll help bring your design
          to life.
        </p>

      </div>


      {/* ================================================= */}
      {/* MAIN CARD */}
      {/* ================================================= */}

      <div className="max-w-5xl mx-auto px-4">

        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-5 sm:p-8 lg:p-10">

          <form onSubmit={handleSubmit}>

            {/* ================================================= */}
            {/* PERSONAL DETAILS */}
            {/* ================================================= */}

            <div className="mb-10">

              <div className="mb-5">

                <p className="text-xs tracking-[0.2em] text-gray-400 mb-1">
                  STEP 01
                </p>

                <h2 className="text-xl font-semibold">
                  Your Details
                </h2>

              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                {/* NAME */}

                <div>

                  <label className="block text-sm font-medium mb-2">
                    Full Name
                  </label>

                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your name"
                    required
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none transition focus:border-black"
                  />

                </div>


                {/* PHONE */}

                <div>

                  <label className="block text-sm font-medium mb-2">
                    Phone Number
                  </label>

                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                    required
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none transition focus:border-black"
                  />

                </div>

              </div>

            </div>


            {/* ================================================= */}
            {/* IMAGE */}
            {/* ================================================= */}

            <div className="mb-10">

              <div className="mb-5">

                <p className="text-xs tracking-[0.2em] text-gray-400 mb-1">
                  STEP 02
                </p>

                <h2 className="text-xl font-semibold">
                  Upload Your Dress Reference
                </h2>

                <p className="text-sm text-gray-500 mt-2">
                  Upload a photo of the dress or design you want
                  us to use as a reference.
                </p>

              </div>

              <label
                htmlFor="dressImage"
                className={`relative border-2 border-dashed rounded-xl min-h-[230px] flex items-center justify-center cursor-pointer transition overflow-hidden ${
                  imagePreview
                    ? "border-gray-300 bg-gray-50"
                    : "border-gray-300 hover:border-black"
                }`}
              >

                {imagePreview ? (

                  <div className="w-full min-h-[300px] flex items-center justify-center p-5">

                    <img
                      src={imagePreview}
                      alt="Dress Preview"
                      className="max-h-[320px] max-w-full object-contain rounded-lg"
                    />

                  </div>

                ) : (

                  <div className="text-center p-8">

                    <p className="font-medium text-gray-700">
                      Click to upload dress image
                    </p>

                    <p className="text-sm text-gray-400 mt-2">
                      PNG, JPG or JPEG
                    </p>

                    <p className="text-xs text-gray-400 mt-1">
                      Maximum size: 20 MB
                    </p>

                  </div>

                )}

              </label>

              <input
                id="dressImage"
                type="file"
                accept="image/png,image/jpeg,image/jpg"
                onChange={handleImageChange}
                className="hidden"
              />


              {/* REMOVE IMAGE */}

              {imagePreview && (

                <div className="flex justify-end mt-3">

                  <button
                    type="button"
                    onClick={removeImage}
                    className="text-sm text-red-500 hover:text-red-700 underline"
                  >
                    Remove uploaded image
                  </button>

                </div>

              )}

            </div>


            {/* ================================================= */}
            {/* DRESS REQUIREMENTS */}
            {/* ================================================= */}

            <div className="mb-10">

              <div className="mb-5">

                <p className="text-xs tracking-[0.2em] text-gray-400 mb-1">
                  STEP 03
                </p>

                <h2 className="text-xl font-semibold">
                  Dress Requirements
                </h2>

              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                {/* DRESS TYPE */}

                <div>

                  <label className="block text-sm font-medium mb-2">
                    Dress Type
                  </label>

                  <select
                    name="dressType"
                    value={formData.dressType}
                    onChange={handleChange}
                    required
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-black bg-white"
                  >

                    <option value="">
                      Select dress type
                    </option>

                    <option value="Kurti">
                      Kurti
                    </option>

                    <option value="Anarkali">
                      Anarkali
                    </option>

                    <option value="Lehenga">
                      Lehenga
                    </option>

                    <option value="Saree Blouse">
                      Saree Blouse
                    </option>

                    <option value="Suit">
                      Suit
                    </option>

                    <option value="Gown">
                      Gown
                    </option>

                    <option value="Western Dress">
                      Western Dress
                    </option>

                    <option value="Other">
                      Other
                    </option>

                  </select>

                </div>


                {/* COLOR */}

                <div>

                  <label className="block text-sm font-medium mb-2">
                    Preferred Color
                  </label>

                  <input
                    type="text"
                    name="color"
                    value={formData.color}
                    onChange={handleChange}
                    placeholder="e.g. Pink, Black, Maroon"
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-black"
                  />

                </div>


                {/* FABRIC */}

                <div>

                  <label className="block text-sm font-medium mb-2">
                    Preferred Fabric
                  </label>

                  <select
                    name="fabric"
                    value={formData.fabric}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-black bg-white"
                  >

                    <option value="">
                      Select fabric
                    </option>

                    <option value="Cotton">
                      Cotton
                    </option>

                    <option value="Silk">
                      Silk
                    </option>

                    <option value="Georgette">
                      Georgette
                    </option>

                    <option value="Chiffon">
                      Chiffon
                    </option>

                    <option value="Velvet">
                      Velvet
                    </option>

                    <option value="Linen">
                      Linen
                    </option>

                    <option value="No Preference">
                      No Preference
                    </option>

                  </select>

                </div>


                {/* BUDGET */}

                <div>

                  <label className="block text-sm font-medium mb-2">
                    Approximate Budget
                  </label>

                  <select
                    name="budget"
                    value={formData.budget}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-black bg-white"
                  >

                    <option value="">
                      Select budget
                    </option>

                    <option value="Below ₹1000">
                      Below ₹1,000
                    </option>

                    <option value="₹1000 - ₹2000">
                      ₹1,000 - ₹2,000
                    </option>

                    <option value="₹2000 - ₹5000">
                      ₹2,000 - ₹5,000
                    </option>

                    <option value="₹5000 - ₹10000">
                      ₹5,000 - ₹10,000
                    </option>

                    <option value="Above ₹10000">
                      Above ₹10,000
                    </option>

                  </select>

                </div>

              </div>

            </div>


            {/* ================================================= */}
            {/* MEASUREMENTS */}
            {/* ================================================= */}

            <div className="mb-6">

              <label className="block text-sm font-medium mb-2">
                Measurements
              </label>

              <textarea
                name="measurements"
                value={formData.measurements}
                onChange={handleChange}
                rows="4"
                placeholder="Example: Bust 34, Waist 28, Hip 36, Length 42 inches..."
                className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-black resize-none"
              />

            </div>


            {/* ================================================= */}
            {/* DESCRIPTION */}
            {/* ================================================= */}

            <div className="mb-8">

              <label className="block text-sm font-medium mb-2">
                Describe Your Design
              </label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="6"
                required
                placeholder="Tell us exactly how you want your dress..."
                className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-black resize-none"
              />

            </div>


            {/* ================================================= */}
            {/* ERROR */}
            {/* ================================================= */}

            {error && (

              <div className="mb-5 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>

            )}


            {/* ================================================= */}
            {/* SUCCESS */}
            {/* ================================================= */}

            {message && (

              <div className="mb-5 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
                {message}
              </div>

            )}


            {/* ================================================= */}
            {/* SUBMIT */}
            {/* ================================================= */}

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-4 rounded-xl font-medium text-white transition ${
                loading
                  ? "bg-gray-500 cursor-not-allowed"
                  : "bg-black hover:bg-gray-800"
              }`}
            >
              {loading
                ? "Submitting Request..."
                : "Submit Custom Dress Request"}
            </button>

          </form>


          {/* ================================================= */}
          {/* DIRECT CONTACT */}
          {/* ================================================= */}

          <div className="mt-10 pt-8 border-t border-gray-200">

            <p className="text-center text-gray-500 mb-6">
              Want to discuss your design directly?
            </p>

            <div className="flex flex-col sm:flex-row justify-center gap-4">

              {/* WHATSAPP */}

              <button
                type="button"
                onClick={handleWhatsApp}
                className="flex items-center justify-center gap-3 px-7 py-3.5 rounded-xl border border-green-500 text-green-600 font-medium hover:bg-green-50 transition"
              >

                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="21"
                  height="21"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 11.5a8.5 8.5 0 0 1-12.9 7.3L3 20l1.2-4.8A8.5 8.5 0 1 1 21 11.5Z" />
                  <path d="M8.5 9.5c.4 2 2 3.6 4 4" />
                </svg>

                Chat on WhatsApp

              </button>


              {/* CALL */}

              <button
                type="button"
                onClick={handleCall}
                className="flex items-center justify-center gap-3 px-7 py-3.5 rounded-xl border border-blue-500 text-blue-600 font-medium hover:bg-blue-50 transition"
              >

                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="21"
                  height="21"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3.1 5.2 2 2 0 0 1 5 3h3a2 2 0 0 1 2 1.7c.1.8.3 1.5.6 2.2a2 2 0 0 1-.5 2.1L8.8 10.3a16 16 0 0 0 5 5l1.3-1.3a2 2 0 0 1 2.1-.5c.7.3 1.4.5 2.2.6A2 2 0 0 1 22 16.9Z" />
                </svg>

                Call Us

              </button>

            </div>

          </div>

        </div>

      </div>


      {/* ================================================= */}
      {/* HOW IT WORKS */}
      {/* ================================================= */}

      <div className="max-w-5xl mx-auto mt-16 px-4">

        <div className="text-center mb-8">

          <p className="text-xs tracking-[0.25em] text-gray-400 mb-2">
            SIMPLE PROCESS
          </p>

          <h2 className="text-2xl sm:text-3xl font-semibold">
            How Custom Dress Works
          </h2>

        </div>


        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">

          <div className="text-center border border-gray-200 rounded-xl p-6 hover:shadow-sm transition">

            <div className="text-2xl font-semibold mb-4">
              01
            </div>

            <h3 className="font-semibold mb-2">
              Upload
            </h3>

            <p className="text-sm text-gray-500 leading-6">
              Upload your favourite dress reference.
            </p>

          </div>


          <div className="text-center border border-gray-200 rounded-xl p-6 hover:shadow-sm transition">

            <div className="text-2xl font-semibold mb-4">
              02
            </div>

            <h3 className="font-semibold mb-2">
              Describe
            </h3>

            <p className="text-sm text-gray-500 leading-6">
              Tell us your design and measurement requirements.
            </p>

          </div>


          <div className="text-center border border-gray-200 rounded-xl p-6 hover:shadow-sm transition">

            <div className="text-2xl font-semibold mb-4">
              03
            </div>

            <h3 className="font-semibold mb-2">
              We Contact You
            </h3>

            <p className="text-sm text-gray-500 leading-6">
              Our team discusses the design and price with you.
            </p>

          </div>


          <div className="text-center border border-gray-200 rounded-xl p-6 hover:shadow-sm transition">

            <div className="text-2xl font-semibold mb-4">
              04
            </div>

            <h3 className="font-semibold mb-2">
              Get Your Dress
            </h3>

            <p className="text-sm text-gray-500 leading-6">
              Your custom-designed dress is prepared for you.
            </p>

          </div>

        </div>

      </div>

    </div>
  );
};

export default CustomDress;