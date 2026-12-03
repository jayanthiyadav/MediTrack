
const express = require("express");
const jwt = require("jsonwebtoken");
const db = require("../database");

const router = express.Router();
const SECRET_KEY = process.env.JWT_SECRET;

router.get("/", (req, res) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({ message: "Please login first" });
        }

        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, SECRET_KEY);
        const userId = decoded.id;

        const totalMedicines = db.prepare(
            "SELECT COUNT(*) AS total FROM medicines WHERE user_id = ?"
        ).get(userId).total;

        const totalStock = db.prepare(
            "SELECT COALESCE(SUM(quantity), 0) AS total FROM medicines WHERE user_id = ?"
        ).get(userId).total;

        const lowStock = db.prepare(
            "SELECT COUNT(*) AS total FROM medicines WHERE user_id = ? AND quantity <= 10"
        ).get(userId).total;

        const expiringSoon = db.prepare(`
            SELECT COUNT(*) AS total
            FROM medicines
            WHERE user_id = ?
            AND date(expiry_date) BETWEEN date('now') AND date('now', '+30 days')
        `).get(userId).total;

        const recentMedicines = db.prepare(`
            SELECT medicine_name, quantity, expiry_date
            FROM medicines
            WHERE user_id = ?
            ORDER BY id DESC
            LIMIT 5
        `).all(userId);

        const expiryAlerts = db.prepare(`
            SELECT medicine_name, expiry_date, quantity
            FROM medicines
            WHERE user_id = ?
            AND date(expiry_date) BETWEEN date('now') AND date('now', '+30 days')
            ORDER BY date(expiry_date) ASC
            LIMIT 5
        `).all(userId);

        res.json({
            totalMedicines,
            totalStock,
            lowStock,
            expiringSoon,
            recentMedicines,
            expiryAlerts
        });

    } catch (error) {
        console.error("Dashboard error:", error);
        res.status(401).json({ message: "Unable to load dashboard" });
    }
});

module.exports = router;
