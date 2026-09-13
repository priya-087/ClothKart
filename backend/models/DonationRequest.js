const mongoose = require("mongoose");

const donationRequestSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    name: {
      type: String,
      required: true,
    },

    phone: {
      type: String,
      required: true,
    },

    clothesType: {
      type: String,
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },

    condition: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      default: "",
    },

    referenceImage: {
      type: String,
      default: "",
    },

    pickupAddress: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      enum: [
        "Submitted",
        "Verified",
        "Collected",
        "Donated",
        "Rejected",
      ],
      default: "Submitted",
    },

    adminNote: {
      type: String,
      default: "",
    },

    couponCode: {
      type: String,
      default: "",
    },

    couponUsed: {
      type: Boolean,
      default: false,
    },

    donatedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "DonationRequest",
  donationRequestSchema
);