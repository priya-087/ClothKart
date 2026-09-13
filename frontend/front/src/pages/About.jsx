import React from "react";
import { Link } from "react-router-dom";
import { assets } from "../assets/assets";

const About = () => {
  return (
    <div className="border-t text-gray-800">

      {/* ================= HERO ================= */}
      <section className="py-16 sm:py-20">

        <div className="text-center max-w-4xl mx-auto">

          <p className="text-sm tracking-[0.3em] text-gray-500 mb-4">
            ABOUT US
          </p>

          <h1 className="text-4xl sm:text-6xl font-semibold tracking-tight">
            Fashion Made
            <span className="block text-gray-500">
              For Everyone
            </span>
          </h1>

          <p className="max-w-2xl mx-auto mt-6 text-gray-500 text-base sm:text-lg leading-8">
            Discover fashion that combines modern style, everyday comfort
            and quality — all at prices you'll love.
          </p>

        </div>

      </section>


      {/* ================= STORY ================= */}
      <section className="pb-20">

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">

          {/* IMAGE */}
          <div className="relative group">

            <div className="absolute -inset-3 bg-gray-100 rounded-[2rem] -z-10"></div>

            <img
              src={assets.about_img}
              alt="About our fashion store"
              className="w-full h-[420px] sm:h-[520px] object-cover rounded-3xl transition duration-500 group-hover:scale-[1.01]"
            />

            {/* Floating Card */}
            <div className="absolute bottom-5 left-5 bg-white/95 backdrop-blur-md rounded-2xl px-5 py-4 shadow-xl">

              <p className="text-2xl font-bold">
                50K+
              </p>

              <p className="text-xs text-gray-500">
                Happy Customers
              </p>

            </div>

          </div>


          {/* CONTENT */}
          <div>

            <p className="text-sm tracking-[0.25em] text-gray-500 mb-4">
              OUR STORY
            </p>

            <h2 className="text-3xl sm:text-4xl font-semibold leading-tight">
              More Than Fashion.
              <span className="block text-gray-500">
                It's Your Style.
              </span>
            </h2>

            <div className="mt-6 space-y-5 text-gray-600 leading-7">

              <p>
                We believe fashion is more than just clothing.
                It's a way to express yourself, feel confident
                and create your own identity.
              </p>

              <p>
                Our collection is carefully selected to bring you
                the latest styles while keeping comfort, quality
                and affordability at the heart of everything we do.
              </p>

              <p>
                Whether you're looking for everyday essentials or
                something special, we're here to make your shopping
                experience simple, enjoyable and reliable.
              </p>

            </div>


            <Link
              to="/collection"
              className="inline-flex items-center gap-3 mt-8 bg-black text-white px-7 py-3.5 rounded-xl hover:bg-gray-800 transition"
            >
              Explore Collection
              <span>→</span>
            </Link>

          </div>

        </div>

      </section>


      {/* ================= WHY US ================= */}
      <section className="py-20 border-t">

        <div className="text-center mb-12">

          <p className="text-sm tracking-[0.25em] text-gray-500 mb-3">
            WHY CHOOSE US
          </p>

          <h2 className="text-3xl sm:text-4xl font-semibold">
            Shopping Made Better
          </h2>

          <p className="text-gray-500 mt-4 max-w-xl mx-auto">
            Everything you need for a smooth, reliable and
            enjoyable shopping experience.
          </p>

        </div>


        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">

          {/* CARD 1 */}
          <div className="group border rounded-2xl p-7 hover:shadow-xl hover:-translate-y-1 transition duration-300">

            <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-2xl mb-5 group-hover:bg-black group-hover:text-white transition">
              ✦
            </div>

            <h3 className="font-semibold text-lg mb-3">
              Premium Quality
            </h3>

            <p className="text-sm text-gray-500 leading-6">
              Carefully selected products made with quality,
              comfort and style in mind.
            </p>

          </div>


          {/* CARD 2 */}
          <div className="group border rounded-2xl p-7 hover:shadow-xl hover:-translate-y-1 transition duration-300">

            <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-2xl mb-5 group-hover:bg-black group-hover:text-white transition">
              ₹
            </div>

            <h3 className="font-semibold text-lg mb-3">
              Best Prices
            </h3>

            <p className="text-sm text-gray-500 leading-6">
              Stylish products at affordable prices for
              everyday shopping.
            </p>

          </div>


          {/* CARD 3 */}
          <div className="group border rounded-2xl p-7 hover:shadow-xl hover:-translate-y-1 transition duration-300">

            <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-2xl mb-5 group-hover:bg-black group-hover:text-white transition">
              🚚
            </div>

            <h3 className="font-semibold text-lg mb-3">
              Fast Delivery
            </h3>

            <p className="text-sm text-gray-500 leading-6">
              Get your favorite products delivered safely
              and quickly to your doorstep.
            </p>

          </div>


          {/* CARD 4 */}
          <div className="group border rounded-2xl p-7 hover:shadow-xl hover:-translate-y-1 transition duration-300">

            <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-2xl mb-5 group-hover:bg-black group-hover:text-white transition">
              ♡
            </div>

            <h3 className="font-semibold text-lg mb-3">
              Customer First
            </h3>

            <p className="text-sm text-gray-500 leading-6">
              Your satisfaction matters to us from shopping
              to delivery and beyond.
            </p>

          </div>

        </div>

      </section>


      {/* ================= STATS ================= */}
      <section className="py-16">

        <div className="bg-black text-white rounded-3xl px-6 py-12 sm:py-14">

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">

            <div>
              <h3 className="text-3xl sm:text-4xl font-bold">
                50K+
              </h3>
              <p className="text-gray-400 text-sm mt-2">
                Happy Customers
              </p>
            </div>


            <div>
              <h3 className="text-3xl sm:text-4xl font-bold">
                10K+
              </h3>
              <p className="text-gray-400 text-sm mt-2">
                Products
              </p>
            </div>


            <div>
              <h3 className="text-3xl sm:text-4xl font-bold">
                4.8/5
              </h3>
              <p className="text-gray-400 text-sm mt-2">
                Customer Rating
              </p>
            </div>


            <div>
              <h3 className="text-3xl sm:text-4xl font-bold">
                24/7
              </h3>
              <p className="text-gray-400 text-sm mt-2">
                Support
              </p>
            </div>

          </div>

        </div>

      </section>


      {/* ================= MISSION ================= */}
      <section className="py-16 text-center border-t">

        <p className="text-sm tracking-[0.25em] text-gray-500 mb-4">
          OUR MISSION
        </p>

        <h2 className="text-3xl sm:text-4xl font-semibold max-w-3xl mx-auto leading-tight">
          Making Fashion
          <span className="text-gray-500">
            {" "}Simple, Stylish & Accessible.
          </span>
        </h2>

        <p className="text-gray-500 max-w-2xl mx-auto mt-5 leading-7">
          We want every customer to find something they love,
          without making shopping complicated.
        </p>

        <Link
          to="/collection"
          className="inline-block mt-8 bg-black text-white px-8 py-3.5 rounded-xl hover:bg-gray-800 transition"
        >
          SHOP NOW
        </Link>

      </section>

    </div>
  );
};

export default About;