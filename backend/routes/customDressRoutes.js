const express = require("express");
const jwt = require("jsonwebtoken");
const CustomDressRequest = require("../models/CustomDressRequest");

const router = express.Router();

// ================= AUTH MIDDLEWARE =================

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

// ================= CREATE CUSTOM DRESS REQUEST =================

router.post("/", async (req, res) => {
    try {
        const {
            name,
            phone,
            dressType,
            color,
            fabric,
            budget,
            measurements,
            description,
            referenceImage,
        } = req.body;

        if (!name || !phone || !dressType || !description) {
            return res.status(400).json({
                success: false,
                message:
                    "Name, phone, dress type and description are required.",
            });
        }

        const request = await CustomDressRequest.create({
            name,
            phone,
            dressType,
            color,
            fabric,
            budget,
            measurements,
            description,
            referenceImage,
        });

        res.status(201).json({
            success: true,
            message:
                "Custom dress request submitted successfully.",
            request,
        });
    } catch (error) {
        console.error(
            "Custom Dress Request Error:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Failed to submit custom dress request.",
        });
    }
});

// ================= MY CUSTOM REQUESTS =================

router.get("/my-requests", authMiddleware, async (req, res) => {
    try {
        const requests = await CustomDressRequest.find({
            user: req.userId,
        }).sort({ createdAt: -1 });

        res.json({
            success: true,
            requests,
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch custom dress requests.",
        });
    }
});

// ================= GET ALL REQUESTS =================

router.get("/all", async (req, res) => {
    try {
        const requests = await CustomDressRequest.find()
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            requests,
        });
    } catch (error) {
        console.error("GET CUSTOM DRESS REQUESTS ERROR:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch custom dress requests.",
            error: error.message,
        });
    }
});
// ================= UPDATE STATUS =================

router.put("/:id/status", async (req, res) => {
    try {
        const { status, adminNote } = req.body;

        const allowedStatuses = [
            "Pending",
            "Contacted",
            "Accepted",
            "In Production",
            "Completed",
            "Rejected",
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid status.",
            });
        }

        const request =
            await CustomDressRequest.findByIdAndUpdate(
                req.params.id,
                {
                    status,
                    adminNote: adminNote || "",
                },
                {
                    new: true,
                }
            );

        if (!request) {
            return res.status(404).json({
                success: false,
                message: "Custom dress request not found.",
            });
        }

        res.json({
            success: true,
            message: "Request status updated successfully.",
            request,
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to update request status.",
        });
    }
});

module.exports = router;