const mongoose = require("mongoose");

const customDressRequestSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },

    name: {
      type: String,
      required: true,
    },

    phone: {
      type: String,
      required: true,
    },

    dressType: {
      type: String,
      required: true,
    },

    color: {
      type: String,
      default: "",
    },

    fabric: {
      type: String,
      default: "",
    },

    budget: {
      type: String,
      default: "",
    },

    measurements: {
      type: String,
      default: "",
    },

    description: {
      type: String,
      required: true,
    },

    referenceImage: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: [
        "Pending",
        "Contacted",
        "Accepted",
        "In Production",
        "Completed",
        "Rejected",
      ],
      default: "Pending",
    },

    adminNote: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "CustomDressRequest",
  customDressRequestSchema
);