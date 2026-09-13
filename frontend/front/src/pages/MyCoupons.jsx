import React, { useEffect, useState } from "react";

const MyCoupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [copiedCode, setCopiedCode] = useState("");

  const fetchCoupons = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setMessage("Please login to view your coupons.");
        setLoading(false);
        return;
      }

      const response = await fetch(
        "http://localhost:5001/api/coupons/my-coupons",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();
      console.log("MY COUPONS API RESPONSE:", data);

      if (!response.ok || !data.success) {
        setMessage(data.message || "Failed to load coupons.");
        setLoading(false);
        return;
      }

      setCoupons(data.coupons || []);
    } catch (error) {
      console.error("Fetch Coupons Error:", error);
      setMessage("Unable to load coupons.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const copyCoupon = async (code) => {
    try {
      await navigator.clipboard.writeText(code);

      setCopiedCode(code);

      setTimeout(() => {
        setCopiedCode("");
      }, 2000);
    } catch (error) {
      console.error("Copy Error:", error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <p className="text-gray-500">Loading your coupons...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">

      {/* HEADER */}
      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-gray-800">
          My Coupons
        </h1>

        <p className="text-gray-500 mt-2">
          Your available ClothKart discount coupons
        </p>
      </div>

      {/* LOGIN / ERROR MESSAGE */}
      {message && (
        <div className="border border-gray-200 rounded-xl p-6 text-center">
          <p className="text-gray-600">{message}</p>
        </div>
      )}

      {/* NO COUPONS */}
      {!message && coupons.length === 0 && (
        <div className="border border-gray-200 rounded-xl p-10 text-center">
          <h2 className="text-xl font-medium text-gray-700">
            No coupons available
          </h2>

          <p className="text-gray-500 mt-2">
            Donate clothes through ClothKart and earn a 20% discount coupon.
          </p>
        </div>
      )}

      {/* COUPONS */}
      {coupons.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          {coupons.map((coupon) => (
            <div
              key={coupon._id}
              className="border border-gray-200 rounded-2xl p-6 bg-white shadow-sm"
            >
              <div className="flex items-start justify-between gap-4">

                <div>
                  <p className="text-sm text-gray-500">
                    Donation Reward
                  </p>

                  <h2 className="text-2xl font-bold text-gray-800 mt-1">
                    {coupon.discountValue}% OFF
                  </h2>

                  <p className="text-sm text-gray-500 mt-1">
                    Maximum discount ₹{coupon.maxDiscount}
                  </p>
                </div>

                <div className="text-sm font-medium text-green-600">
                  Available
                </div>
              </div>

              {/* COUPON CODE */}
              <div className="mt-6 flex items-center gap-3">
                <div className="flex-1 border border-dashed border-gray-300 rounded-lg px-4 py-3">
                  <p className="text-xs text-gray-500 mb-1">
                    Coupon Code
                  </p>

                  <p className="font-bold tracking-wider text-gray-800">
                    {coupon.code}
                  </p>
                </div>

                <button
                  onClick={() => copyCoupon(coupon.code)}
                  className="px-4 py-3 rounded-lg bg-black text-white text-sm hover:bg-gray-800 transition"
                >
                  {copiedCode === coupon.code ? "Copied" : "Copy"}
                </button>
              </div>

              <p className="text-xs text-gray-400 mt-4">
                This coupon can be used once on a ClothKart purchase.
              </p>
            </div>
          ))}

        </div>
      )}
    </div>
  );
};

export default MyCoupons;