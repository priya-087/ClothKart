const express = require("express");
const jwt = require("jsonwebtoken");
const Coupon = require("../models/Coupon");

const router = express.Router();

// ================= AUTH =================
const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Not authorized",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    req.userId = decoded.id;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

// ================= GET MY COUPONS =================
router.get("/my-coupons", authMiddleware, async (req, res) => {
  try {
    const coupons = await Coupon.find({
      user: req.userId,
      used: false,
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      coupons,
    });
  } catch (error) {
    console.error("Get Coupons Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch coupons.",
    });
  }
});

// ================= APPLY COUPON =================
router.post("/apply", authMiddleware, async (req, res) => {
  try {
    const { code, cartTotal } = req.body;

    if (!code) {
      return res.status(400).json({
        success: false,
        message: "Coupon code is required.",
      });
    }

    const coupon = await Coupon.findOne({
      code: code.toUpperCase().trim(),
      user: req.userId,
      used: false,
    });

    if (!coupon) {
      return res.status(400).json({
        success: false,
        message: "Invalid or already used coupon.",
      });
    }

    if (
      coupon.expiresAt &&
      new Date() > coupon.expiresAt
    ) {
      return res.status(400).json({
        success: false,
        message: "Coupon has expired.",
      });
    }

    const total = Number(cartTotal) || 0;

    let discount =
      (total * coupon.discountValue) / 100;

    if (coupon.maxDiscount) {
      discount = Math.min(
        discount,
        coupon.maxDiscount
      );
    }

    res.json({
      success: true,
      coupon: {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        maxDiscount: coupon.maxDiscount,
      },
      discount,
    });
  } catch (error) {
    console.error("Apply Coupon Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to apply coupon.",
    });
  }
});

module.exports = router;