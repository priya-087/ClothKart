const express = require("express");
const jwt = require("jsonwebtoken");
const Order = require("../models/Order");
const Product = require("../models/Product");
const Coupon = require("../models/Coupon");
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
    console.log("Auth Error:", error.message);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

// =====================================================
// CASHFREE CREATE ORDER
// =====================================================

router.post(
  "/cashfree/create",
  authMiddleware,
  async (req, res) => {
    try {
      const {
        amount,
        customerName,
        customerEmail,
        customerPhone,
      } = req.body;

      if (!amount || Number(amount) <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid payment amount",
        });
      }

      if (!customerPhone) {
        return res.status(400).json({
          success: false,
          message: "Customer phone is required",
        });
      }

      // Unique Cashfree order ID
      const cashfreeOrderId =
        `clothkart_${Date.now()}_${req.userId}`;

      const cashfreeResponse = await fetch(
        "https://sandbox.cashfree.com/pg/orders",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-version": "2025-01-01",
            "x-client-id": process.env.CASHFREE_APP_ID,
            "x-client-secret":
              process.env.CASHFREE_SECRET_KEY,
          },
          body: JSON.stringify({
            order_id: cashfreeOrderId,

            order_amount: Number(amount),

            order_currency: "INR",

            customer_details: {
              customer_id: String(req.userId),
              customer_name:
                customerName || "ClothKart Customer",
              customer_email:
                customerEmail || "customer@clothkart.com",
              customer_phone: String(customerPhone),
            },

            order_meta: {
              return_url:
                "http://localhost:5173/payment-success?order_id={order_id}",
            },
          }),
        }
      );

      const data = await cashfreeResponse.json();

      console.log(
        "Cashfree Create Order Response:",
        data
      );

      if (!cashfreeResponse.ok) {
        return res.status(cashfreeResponse.status).json({
          success: false,
          message:
            data.message ||
            "Cashfree order creation failed",
          error: data,
        });
      }

      return res.status(201).json({
        success: true,
        message: "Cashfree order created successfully",
        order_id: data.order_id,
        payment_session_id:
          data.payment_session_id,
        cf_order_id: data.cf_order_id,
      });
    } catch (error) {
      console.log(
        "Cashfree Create Order Error:",
        error
      );

      return res.status(500).json({
        success: false,
        message: "Failed to create Cashfree order",
        error: error.message,
      });
    }
  }
);

// =====================================================
// CREATE ORDER - COD + ONLINE
// =====================================================

router.post("/", authMiddleware, async (req, res) => {
  try {
    const { products, couponCode } = req.body;

    // ================= CHECK DONATION COUPON =================

    let appliedCoupon = null;

    if (couponCode) {
      appliedCoupon = await Coupon.findOne({
        code: couponCode.toUpperCase().trim(),
        user: req.userId,
        used: false,
      });

      if (!appliedCoupon) {
        return res.status(400).json({
          success: false,
          message: "Invalid or already used coupon.",
        });
      }
    }

    // ================= CHECK PRODUCTS =================

    if (
      !products ||
      !Array.isArray(products) ||
      products.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "No products found in order",
      });
    }

    // ================= CHECK STOCK =================

    for (const item of products) {
      const product = await Product.findById(
        item.productId
      );

      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Product not found: ${item.name}`,
        });
      }

      const quantity = Number(item.quantity);

      if (
        !Number.isInteger(quantity) ||
        quantity <= 0
      ) {
        return res.status(400).json({
          success: false,
          message:
            `Invalid quantity for ${product.name}`,
        });
      }

      if (product.stock < quantity) {
        return res.status(400).json({
          success: false,
          message:
            `${product.name} has only ${product.stock} item(s) left`,
        });
      }
    }

    // ================= REDUCE STOCK =================

    for (const item of products) {
      const quantity = Number(item.quantity);

      const updatedProduct =
        await Product.findOneAndUpdate(
          {
            _id: item.productId,
            stock: {
              $gte: quantity,
            },
          },
          {
            $inc: {
              stock: -quantity,
            },
          },
          {
            new: true,
          }
        );

      if (!updatedProduct) {
        return res.status(400).json({
          success: false,
          message:
            `Stock changed for ${item.name}. Please try again.`,
        });
      }
    }

    // ================= CREATE ORDER =================

    const order = await Order.create({
      ...req.body,
      user: req.userId,
    });

    // ================= MARK COUPON AS USED =================

    if (appliedCoupon) {
      appliedCoupon.used = true;
      await appliedCoupon.save();
    }

    // ================= SUCCESS =================

    res.status(201).json({
      success: true,
      message: "Order created successfully",
      order,
    });
  } catch (error) {
    console.log(
      "Create Order Error:",
      error
    );

    res.status(500).json({
      success: false,
      message: "Failed to create order",
      error: error.message,
    });
  }
});

// =====================================================
// GET MY ORDERS
// =====================================================

router.get(
  "/my-orders",
  authMiddleware,
  async (req, res) => {
    try {
      const orders = await Order.find({
        user: req.userId,
      }).sort({
        createdAt: -1,
      });

      res.json({
        success: true,
        orders,
      });
    } catch (error) {
      console.log(
        "Get Orders Error:",
        error
      );

      res.status(500).json({
        success: false,
        message: "Failed to get orders",
        error: error.message,
      });
    }
  }
);

// =====================================================
// CANCEL ORDER
// =====================================================

router.put(
  "/:id/cancel",
  authMiddleware,
  async (req, res) => {
    try {
      const order = await Order.findOne({
        _id: req.params.id,
        user: req.userId,
      });

      if (!order) {
        return res.status(404).json({
          success: false,
          message: "Order not found",
        });
      }

      if (order.status === "Cancelled") {
        return res.json({
          success: true,
          message: "Order already cancelled",
          order,
        });
      }

      order.status = "Cancelled";

      await order.save();

      res.json({
        success: true,
        message: "Order cancelled successfully",
        order,
      });
    } catch (error) {
      console.log(
        "Cancel Order Error:",
        error
      );

      res.status(500).json({
        success: false,
        message: "Failed to cancel order",
        error: error.message,
      });
    }
  }
);

// =====================================================
// GET ALL ORDERS - ADMIN ONLY
// =====================================================

router.get(
  "/all",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const orders = await Order.find().sort({
        createdAt: -1,
      });

      res.json({
        success: true,
        orders,
      });
    } catch (error) {
      console.log(
        "Get All Orders Error:",
        error
      );

      res.status(500).json({
        success: false,
        message: "Failed to get all orders",
        error: error.message,
      });
    }
  }
);

// =====================================================
// UPDATE ORDER STATUS - ADMIN ONLY
// =====================================================

router.put(
  "/:id/status",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const { status } = req.body;

      const allowedStatuses = [
        "Confirmed",
        "Shipped",
        "Out for Delivery",
        "Delivered",
        "Cancelled",
      ];

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid order status",
        });
      }

      const order = await Order.findById(
        req.params.id
      );

      if (!order) {
        return res.status(404).json({
          success: false,
          message: "Order not found",
        });
      }

      order.status = status;

      await order.save();

      res.json({
        success: true,
        message:
          "Order status updated successfully",
        order,
      });
    } catch (error) {
      console.log(
        "Update Status Error:",
        error
      );

      res.status(500).json({
        success: false,
        message:
          "Failed to update order status",
        error: error.message,
      });
    }
  }
);

// =====================================================
// EXPORT
// =====================================================

module.exports = router;