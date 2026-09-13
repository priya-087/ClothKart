const express = require("express");
const jwt = require("jsonwebtoken");
const Review = require("../models/Review");
const Order = require("../models/Order");
const Product = require("../models/Product");
const adminMiddleware = require("../middleware/adminMiddleware");

const router = express.Router();

// =====================================================
// AUTH MIDDLEWARE
// =====================================================

const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "No token provided",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    req.user = decoded;
    req.userId = decoded.id;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

// =====================================================
// ADD REVIEW
// =====================================================

router.post("/", authMiddleware, async (req, res) => {
  try {
    const {
      productId,
      orderId,
      rating,
      comment,
    } = req.body;

    // ================= VALIDATION =================

    if (!productId || !orderId) {
      return res.status(400).json({
        success: false,
        message: "Product and order are required",
      });
    }

    if (
      !rating ||
      Number(rating) < 1 ||
      Number(rating) > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5",
      });
    }

    if (!comment || !comment.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please write a review",
      });
    }

    // ================= PRODUCT =================

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // ================= ORDER =================

    const order = await Order.findOne({
      _id: orderId,
      user: req.userId,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // ================= DELIVERED CHECK =================

    if (order.status !== "Delivered") {
      return res.status(400).json({
        success: false,
        message:
          "You can review a product only after delivery",
      });
    }

    // ================= PRODUCT IN ORDER =================

    const orderedProduct = order.products.find(
      (item) =>
        String(item.productId) ===
        String(productId)
    );

    if (!orderedProduct) {
      return res.status(400).json({
        success: false,
        message:
          "This product was not part of the order",
      });
    }

    // ================= DUPLICATE CHECK =================

    const existingReview = await Review.findOne({
      user: req.userId,
      product: productId,
      order: orderId,
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message:
          "You have already reviewed this product",
      });
    }

    // ================= CREATE REVIEW =================

    const review = await Review.create({
      user: req.userId,
      product: productId,
      order: orderId,
      rating: Number(rating),
      comment: comment.trim(),
      status: "Pending",
    });

    res.status(201).json({
      success: true,
      message:
        "Review submitted successfully. Waiting for approval.",
      review,
    });
  } catch (error) {
    console.log(
      "Add Review Error:",
      error
    );

    res.status(500).json({
      success: false,
      message: "Failed to submit review",
      error: error.message,
    });
  }
});

// =====================================================
// GET APPROVED REVIEWS FOR PRODUCT
// =====================================================

router.get(
  "/product/:productId",
  async (req, res) => {
    try {
      const reviews = await Review.find({
        product: req.params.productId,
        status: "Approved",
      })
        .populate(
          "user",
          "name firstName lastName"
        )
        .sort({
          createdAt: -1,
        });

      const totalReviews = reviews.length;

      const averageRating =
        totalReviews > 0
          ? reviews.reduce(
              (sum, review) =>
                sum + review.rating,
              0
            ) / totalReviews
          : 0;

      res.json({
        success: true,
        reviews,
        totalReviews,
        averageRating: Number(
          averageRating.toFixed(1)
        ),
      });
    } catch (error) {
      console.log(
        "Get Product Reviews Error:",
        error
      );

      res.status(500).json({
        success: false,
        message:
          "Failed to get product reviews",
        error: error.message,
      });
    }
  }
);

// =====================================================
// GET MY REVIEWS
// =====================================================

router.get(
  "/my",
  authMiddleware,
  async (req, res) => {
    try {
      const reviews = await Review.find({
        user: req.userId,
      })
        .populate("product", "name image")
        .sort({
          createdAt: -1,
        });

      res.json({
        success: true,
        reviews,
      });
    } catch (error) {
      console.log(
        "Get My Reviews Error:",
        error
      );

      res.status(500).json({
        success: false,
        message:
          "Failed to get your reviews",
        error: error.message,
      });
    }
  }
);

// =====================================================
// ADMIN - GET ALL REVIEWS
// =====================================================

router.get(
  "/all",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const reviews = await Review.find()
        .populate(
          "user",
          "name firstName lastName email"
        )
        .populate(
          "product",
          "name image"
        )
        .sort({
          createdAt: -1,
        });

      res.json({
        success: true,
        reviews,
      });
    } catch (error) {
      console.log(
        "Get All Reviews Error:",
        error
      );

      res.status(500).json({
        success: false,
        message:
          "Failed to get all reviews",
        error: error.message,
      });
    }
  }
);

// =====================================================
// ADMIN - UPDATE REVIEW STATUS
// =====================================================

router.put(
  "/:id/status",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const { status } = req.body;

      const allowedStatuses = [
        "Pending",
        "Approved",
        "Rejected",
      ];

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid review status",
        });
      }

      const review = await Review.findById(
        req.params.id
      );

      if (!review) {
        return res.status(404).json({
          success: false,
          message: "Review not found",
        });
      }

      review.status = status;

      await review.save();

      res.json({
        success: true,
        message:
          "Review status updated successfully",
        review,
      });
    } catch (error) {
      console.log(
        "Update Review Status Error:",
        error
      );

      res.status(500).json({
        success: false,
        message:
          "Failed to update review status",
        error: error.message,
      });
    }
  }
);

module.exports = router;