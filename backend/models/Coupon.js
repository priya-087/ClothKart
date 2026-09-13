const mongoose = require("mongoose");

const couponSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    discountType: {
      type: String,
      enum: ["percentage"],
      default: "percentage",
    },

    discountValue: {
      type: Number,
      required: true,
      default: 20,
    },

    maxDiscount: {
      type: Number,
      default: 500,
    },

    source: {
      type: String,
      enum: ["Donation"],
      default: "Donation",
    },

    used: {
      type: Boolean,
      default: false,
    },

    expiresAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Coupon", couponSchema);