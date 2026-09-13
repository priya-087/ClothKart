const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const mongoose = require("mongoose");

// ================= ROUTES =================
const authRoutes = require("./routes/auth");
const orderRoutes = require("./routes/orderRoutes");
const productRoutes = require("./routes/productRoutes");
const customDressRoutes = require("./routes/customDressRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const donationRoutes = require("./routes/donationRoutes");
const couponRoutes = require("./routes/couponRoutes");

// ================= ENV =================
dotenv.config();

const app = express();

// ================= MIDDLEWARE =================
app.use(cors());
app.use(express.json({ limit: "15mb" }));

// ================= MONGODB =================
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("✅ MongoDB Connected Successfully");
  })
  .catch((error) => {
    console.log("❌ MongoDB Connection Failed");
    console.log(error.message);
  });

// ================= API ROUTES =================
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/products", productRoutes);
app.use("/api/custom-dress", customDressRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/donations", donationRoutes);
app.use("/api/coupons", couponRoutes);

// ================= TEST ROUTES =================

app.get("/hello-server", (req, res) => {
  res.json({
    success: true,
    message: "Server route working",
  });
});

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "ClothKart Backend is Running 🚀",
  });
});

// ================= SERVER =================

const PORT = 5001;

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});