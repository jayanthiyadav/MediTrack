
const express = require("express");
const jwt = require("jsonwebtoken");
const db = require("../database");

const router = express.Router();
const SECRET_KEY = process.env.JWT_SECRET;

// Verify logged-in user
function authenticate(req, res, next) {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Please login first"
            });
        }

        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, SECRET_KEY);

        req.userId = decoded.id;
        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired login"
        });
    }
}

// GET ALL MEDICINES
router.get("/", authenticate, (req, res) => {
    try {
        const medicines = db.prepare(`
            SELECT * FROM medicines
            WHERE user_id = ?
            ORDER BY id DESC
        `).all(req.userId);

        res.json(medicines);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Unable to load medicines"
        });
    }
});

// ADD MEDICINE
router.post("/", authenticate, (req, res) => {
    try {
        const {
            medicine_name,
            category,
            quantity,
            price,
            expiry_date
        } = req.body;

        if (
            !medicine_name ||
            !expiry_date ||
            quantity === undefined ||
            price === undefined
        ) {
            return res.status(400).json({
                message: "Please fill all required fields"
            });
        }

        if (
            !Number.isInteger(Number(quantity)) ||
            Number(quantity) < 0 ||
            !Number.isFinite(Number(price)) ||
            Number(price) < 0
        ) {
            return res.status(400).json({
                message: "Invalid quantity or price"
            });
        }

        const result = db.prepare(`
            INSERT INTO medicines
            (user_id, medicine_name, category, quantity, price, expiry_date)
            VALUES (?, ?, ?, ?, ?, ?)
        `).run(
            req.userId,
            medicine_name.trim(),
            category || "",
            Number(quantity),
            Number(price),
            expiry_date
        );

        res.status(201).json({
            message: "Medicine added successfully",
            id: result.lastInsertRowid
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Unable to add medicine"
        });
    }
});

// UPDATE MEDICINE
router.put("/:id", authenticate, (req, res) => {
    try {
        const {
            medicine_name,
            category,
            quantity,
            price,
            expiry_date
        } = req.body;

        if (
            !medicine_name ||
            !expiry_date ||
            !Number.isInteger(Number(quantity)) ||
            Number(quantity) < 0 ||
            !Number.isFinite(Number(price)) ||
            Number(price) < 0
        ) {
            return res.status(400).json({
                message: "Please enter valid medicine details"
            });
        }

        const result = db.prepare(`
            UPDATE medicines
            SET medicine_name = ?,
                category = ?,
                quantity = ?,
                price = ?,
                expiry_date = ?
            WHERE id = ? AND user_id = ?
        `).run(
            medicine_name.trim(),
            category || "",
            Number(quantity),
            Number(price),
            expiry_date,
            req.params.id,
            req.userId
        );

        if (result.changes === 0) {
            return res.status(404).json({
                message: "Medicine not found"
            });
        }

        res.json({
            message: "Medicine updated successfully"
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Unable to update medicine"
        });
    }
});

// DELETE MEDICINE
router.delete("/:id", authenticate, (req, res) => {
    try {
        const result = db.prepare(`
            DELETE FROM medicines
            WHERE id = ? AND user_id = ?
        `).run(req.params.id, req.userId);

        if (result.changes === 0) {
            return res.status(404).json({
                message: "Medicine not found"
            });
        }

        res.json({
            message: "Medicine deleted successfully"
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Unable to delete medicine"
        });
    }
});

module.exports = router;
