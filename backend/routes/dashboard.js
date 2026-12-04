
const express = require("express");
const jwt = require("jsonwebtoken");
const db = require("../database-postgres");

const router = express.Router();
const SECRET_KEY = process.env.JWT_SECRET;

router.get("/", async (req, res) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Please login first"
            });
        }

        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, SECRET_KEY);
        const userId = decoded.id;

        // TOTAL MEDICINES
        const medicinesResult = await db.query(
            "SELECT COUNT(*) AS total FROM medicines WHERE user_id = $1",
            [userId]
        );

        // TOTAL STOCK
        const stockResult = await db.query(
            "SELECT COALESCE(SUM(quantity), 0) AS total FROM medicines WHERE user_id = $1",
            [userId]
        );

        // LOW STOCK
        const lowStockResult = await db.query(
            "SELECT COUNT(*) AS total FROM medicines WHERE user_id = $1 AND quantity <= 10",
            [userId]
        );

        // EXPIRING SOON
        const expiringResult = await db.query(`
            SELECT COUNT(*) AS total
            FROM medicines
            WHERE user_id = $1
            AND expiry_date BETWEEN CURRENT_DATE
            AND CURRENT_DATE + INTERVAL '30 days'
        `, [userId]);

        // RECENT MEDICINES
        const recentResult = await db.query(`
            SELECT medicine_name, quantity, expiry_date
            FROM medicines
            WHERE user_id = $1
            ORDER BY id DESC
            LIMIT 5
        `, [userId]);

        // EXPIRY ALERTS
        const expiryResult = await db.query(`
            SELECT medicine_name, expiry_date, quantity
            FROM medicines
            WHERE user_id = $1
            AND expiry_date BETWEEN CURRENT_DATE
            AND CURRENT_DATE + INTERVAL '30 days'
            ORDER BY expiry_date ASC
            LIMIT 5
        `, [userId]);

        res.json({
            totalMedicines: Number(medicinesResult.rows[0].total),
            totalStock: Number(stockResult.rows[0].total),
            lowStock: Number(lowStockResult.rows[0].total),
            expiringSoon: Number(expiringResult.rows[0].total),
            recentMedicines: recentResult.rows,
            expiryAlerts: expiryResult.rows
        });

    } catch (error) {
        console.error("Dashboard error:", error);

        if (error.name === "JsonWebTokenError" ||
            error.name === "TokenExpiredError") {
            return res.status(401).json({
                message: "Invalid or expired login session"
            });
        }

        res.status(500).json({
            message: "Unable to load dashboard"
        });
    }
});

module.exports = router;
