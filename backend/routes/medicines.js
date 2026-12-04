
const express = require("express");
const jwt = require("jsonwebtoken");
const db = require("../database-postgres");

const router = express.Router();
const SECRET_KEY = process.env.JWT_SECRET;

// AUTHENTICATION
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
router.get("/", authenticate, async (req, res) => {
    try {
        const result = await db.query(`
            SELECT * FROM medicines
            WHERE user_id = $1
            ORDER BY id DESC
        `, [req.userId]);

        res.json(result.rows);

    } catch (error) {
        console.error("Load medicines error:", error);
        res.status(500).json({
            message: "Unable to load medicines"
        });
    }
});

// ADD MEDICINE
router.post("/", authenticate, async (req, res) => {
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
            !medicine_name.trim() ||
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

        const result = await db.query(`
            INSERT INTO medicines
            (user_id, medicine_name, category, quantity, price, expiry_date)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *
        `, [
            req.userId,
            medicine_name.trim(),
            category || "",
            Number(quantity),
            Number(price),
            expiry_date
        ]);

        res.status(201).json({
            message: "Medicine added successfully",
            medicine: result.rows[0]
        });

    } catch (error) {
        console.error("Add medicine error:", error);
        res.status(500).json({
            message: "Unable to add medicine"
        });
    }
});

// UPDATE MEDICINE
router.put("/:id", authenticate, async (req, res) => {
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
            !medicine_name.trim() ||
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

        const result = await db.query(`
            UPDATE medicines
            SET medicine_name = $1,
                category = $2,
                quantity = $3,
                price = $4,
                expiry_date = $5
            WHERE id = $6 AND user_id = $7
            RETURNING id
        `, [
            medicine_name.trim(),
            category || "",
            Number(quantity),
            Number(price),
            expiry_date,
            req.params.id,
            req.userId
        ]);

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Medicine not found"
            });
        }

        res.json({
            message: "Medicine updated successfully"
        });

    } catch (error) {
        console.error("Update medicine error:", error);
        res.status(500).json({
            message: "Unable to update medicine"
        });
    }
});

// DELETE MEDICINE
router.delete("/:id", authenticate, async (req, res) => {
    try {
        const result = await db.query(`
            DELETE FROM medicines
            WHERE id = $1 AND user_id = $2
            RETURNING id
        `, [
            req.params.id,
            req.userId
        ]);

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Medicine not found"
            });
        }

        res.json({
            message: "Medicine deleted successfully"
        });

    } catch (error) {
        console.error("Delete medicine error:", error);
        res.status(500).json({
            message: "Unable to delete medicine"
        });
    }
});

module.exports = router;
