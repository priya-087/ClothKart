const express = require("express");
const Product = require("../models/Product");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const router = express.Router();

// ================= ADD PRODUCT =================
// 🔐 ADMIN ONLY

router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const product = new Product(req.body);

      const savedProduct = await product.save();

      res.status(201).json({
        success: true,
        message: "Product added successfully",
        product: savedProduct,
      });
    } catch (error) {
      console.log("Add Product Error:", error.message);

      res.status(500).json({
        success: false,
        message: "Failed to add product",
        error: error.message,
      });
    }
  }
);

// ================= GET ALL PRODUCTS =================
// 🌍 PUBLIC

router.get("/", async (req, res) => {
  try {
    const products = await Product.find().sort({
      createdAt: -1,
    });

    res.json({
      success: true,
      products,
    });
  } catch (error) {
    console.log("Get Products Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to get products",
    });
  }
});

// ================= GET SINGLE PRODUCT =================
// 🌍 PUBLIC

router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.json({
      success: true,
      product,
    });
  } catch (error) {
    console.log("Get Single Product Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to get product",
    });
  }
});

// ================= UPDATE PRODUCT =================
// 🔐 ADMIN ONLY

router.put(
  "/:id",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      console.log("UPDATE PRODUCT ID:", req.params.id);
      console.log("UPDATE DATA:", req.body);

      const updatedProduct =
        await Product.findByIdAndUpdate(
          req.params.id,
          req.body,
          {
            new: true,
            runValidators: true,
          }
        );

      if (!updatedProduct) {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }

      res.json({
        success: true,
        message: "Product updated successfully",
        product: updatedProduct,
      });
    } catch (error) {
      console.log("Update Product Error:", error.message);

      res.status(500).json({
        success: false,
        message: "Failed to update product",
        error: error.message,
      });
    }
  }
);

// ================= DELETE PRODUCT =================
// 🔐 ADMIN ONLY

router.delete(
  "/:id",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const deletedProduct =
        await Product.findByIdAndDelete(req.params.id);

      if (!deletedProduct) {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }

      res.json({
        success: true,
        message: "Product deleted successfully",
        product: deletedProduct,
      });
    } catch (error) {
      console.log("Delete Product Error:", error.message);

      res.status(500).json({
        success: false,
        message: "Failed to delete product",
        error: error.message,
      });
    }
  }
);

// ================= OLD PRODUCTS STOCK UPDATE =================
// Purane products jinke paas stock nahi hai -> stock 10

Product.updateMany(
  {
    $or: [
      { stock: { $exists: false } },
      { stock: null },
    ],
  },
  {
    $set: {
      stock: 10,
    },
  }
)
  .then((result) => {
    if (result.modifiedCount > 0) {
      console.log(
        `✅ Stock updated for ${result.modifiedCount} old products`
      );
    }
  })
  .catch((error) => {
    console.log("❌ Stock Update Error:", error.message);
  });

module.exports = router;