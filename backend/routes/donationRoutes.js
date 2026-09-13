const express = require("express");
const jwt = require("jsonwebtoken");
const DonationRequest = require("../models/DonationRequest");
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
            message: "Invalid or expired token.",
        });
    }
};


// ================= SUBMIT DONATION =================
router.post("/", authMiddleware, async (req, res) => {
    try {
        const {
            name,
            phone,
            clothesType,
            quantity,
            condition,
            description,
            referenceImage,
            pickupAddress,
        } = req.body;

        if (
            !name ||
            !phone ||
            !clothesType ||
            !quantity ||
            !condition ||
            !pickupAddress
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "Please fill all required donation details.",
            });
        }

        const donation = await DonationRequest.create({
            user: req.userId,
            name,
            phone,
            clothesType,
            quantity,
            condition,
            description,
            referenceImage,
            pickupAddress,
        });

        res.status(201).json({
            success: true,
            message:
                "Donation request submitted successfully.",
            donation,
        });

    } catch (error) {
        console.error(
            "Donation Submit Error:",
            error
        );

        res.status(500).json({
            success: false,
            message:
                "Failed to submit donation request.",
            error: error.message,
        });
    }
});


// ================= MY DONATIONS =================
router.get(
    "/my-donations",
    authMiddleware,
    async (req, res) => {
        try {
            const donations =
                await DonationRequest.find({
                    user: req.userId,
                }).sort({ createdAt: -1 });

            res.json({
                success: true,
                donations,
            });

        } catch (error) {
            console.error(
                "My Donations Error:",
                error
            );

            res.status(500).json({
                success: false,
                message:
                    "Failed to fetch your donations.",
                error: error.message,
            });
        }
    }
);


// ================= ADMIN - ALL DONATIONS =================
router.get("/all", async (req, res) => {
    try {
        const donations =
            await DonationRequest.find()
                .populate("user", "name email")
                .sort({ createdAt: -1 });

        res.json({
            success: true,
            donations,
        });

    } catch (error) {
        console.error(
            "All Donations Error:",
            error
        );

        res.status(500).json({
            success: false,
            message:
                "Failed to fetch donation requests.",
            error: error.message,
        });
    }
});


// ================= UPDATE DONATION STATUS =================
router.put("/:id/status", async (req, res) => {
    try {
        const { status, adminNote } = req.body;

        const allowedStatuses = [
            "Submitted",
            "Verified",
            "Collected",
            "Donated",
            "Rejected",
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid donation status.",
            });
        }

        // Find donation
        const existingDonation =
            await DonationRequest.findById(
                req.params.id
            );

        if (!existingDonation) {
            return res.status(404).json({
                success: false,
                message:
                    "Donation request not found.",
            });
        }

        const updateData = {
            status,
            adminNote: adminNote || "",
        };


        // =================================================
        // DONATED → GENERATE 20% COUPON
        // =================================================

        /*
          Important fix:

          Pehle condition thi:
          existingDonation.status !== "Donated"

          Is wajah se agar donation already "Donated"
          ho gaya tha lekin couponCode blank tha,
          to dobara Donated karne par coupon generate
          nahi hota tha.

          Ab couponCode blank hone par coupon generate hoga.
        */

        if (
            status === "Donated" &&
            !existingDonation.couponCode
        ) {

            // Save donation date if not already saved
            if (!existingDonation.donatedAt) {
                updateData.donatedAt = new Date();
            }


            // Check if user already has an unused
            // donation coupon
            const existingCoupon =
                await Coupon.findOne({
                    user: existingDonation.user,
                    source: "Donation",
                    used: false,
                });


            let couponCode = "";


            // If existing unused coupon found
            if (existingCoupon) {

                couponCode = existingCoupon.code;

            } else {

                // Generate new coupon
                const randomCode =
                    "DONATE-" +
                    Math.random()
                        .toString(36)
                        .substring(2, 8)
                        .toUpperCase();
                console.log("CREATING DONATION COUPON FOR USER:", existingDonation.user);
                const newCoupon =
                    await Coupon.create({
                        code: randomCode,
                        user: existingDonation.user,
                        discountType: "percentage",
                        discountValue: 20,
                        maxDiscount: 500,
                        source: "Donation",
                        used: false,
                    });

                console.log("NEW COUPON CREATED:", newCoupon);

                couponCode = newCoupon.code;
            }


            // Save coupon code inside donation
            updateData.couponCode = couponCode;
        }


        // If status is Donated but coupon already exists,
        // still make sure donatedAt is saved
        else if (
            status === "Donated" &&
            !existingDonation.donatedAt
        ) {
            updateData.donatedAt = new Date();
        }


        // Update donation
        const donation =
            await DonationRequest.findByIdAndUpdate(
                req.params.id,
                updateData,
                {
                    new: true,
                }
            );


        res.json({
            success: true,

            message:
                status === "Donated"
                    ? "Donation completed and 20% coupon generated."
                    : "Donation status updated successfully.",

            donation,
        });

    } catch (error) {

        // IMPORTANT:
        // Actual error terminal + frontend response
        console.error(
            "Donation Status Error:",
            error
        );

        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
});


module.exports = router;