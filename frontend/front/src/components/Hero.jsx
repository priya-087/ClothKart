import React from "react";
import { assets } from "../assets/assets";

const Hero = () => {
  return (
    <section className="flex flex-col sm:flex-row border border-gray-300">

      <div className="w-full sm:w-1/2 flex items-center justify-center py-16 sm:py-0">
        <div className="text-[#414141]">
          <div className="flex items-center gap-2">
            <span className="w-10 h-[2px] bg-[#414141]"></span>
            <p className="text-sm font-medium uppercase">OUR BESTSELLERS</p>
          </div>

          <h1 className="text-4xl sm:text-5xl font-semibold my-4">
            LATEST ARRIVALS
          </h1>

          <div className="flex items-center gap-2">
            <p className="text-sm font-medium uppercase">SHOP NOW</p>
            <span className="w-10 h-[2px] bg-[#414141]"></span>
          </div>
        </div>
      </div>

      <div className="w-full sm:w-1/2">
        <img src={assets.hero_img} alt="Hero Image" className="w-full h-full object-cover" />
      </div>

    </section>
  );
};

export default Hero;