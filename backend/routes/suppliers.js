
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

// GET ALL SUPPLIERS
router.get("/", authenticate, async (req, res) => {
    try {
        const result = await db.query(`
            SELECT * FROM suppliers
            WHERE user_id = $1
            ORDER BY id DESC
        `, [req.userId]);

        res.json(result.rows);

    } catch (error) {
        console.error("Load suppliers error:", error);

        res.status(500).json({
            message: "Unable to load suppliers"
        });
    }
});

// ADD SUPPLIER
router.post("/", authenticate, async (req, res) => {
    try {
        const {
            supplier_name,
            contact_person,
            phone,
            email,
            address
        } = req.body;

        if (!supplier_name || !supplier_name.trim() || !phone || !phone.trim()) {
            return res.status(400).json({
                message: "Supplier name and phone are required"
            });
        }

        const result = await db.query(`
            INSERT INTO suppliers
            (user_id, supplier_name, contact_person, phone, email, address)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *
        `, [
            req.userId,
            supplier_name.trim(),
            contact_person || "",
            phone.trim(),
            email || "",
            address || ""
        ]);

        res.status(201).json({
            message: "Supplier added successfully!",
            supplier: result.rows[0]
        });

    } catch (error) {
        console.error("Add supplier error:", error);

        res.status(500).json({
            message: "Unable to add supplier"
        });
    }
});

// UPDATE SUPPLIER
router.put("/:id", authenticate, async (req, res) => {
    try {
        const {
            supplier_name,
            contact_person,
            phone,
            email,
            address
        } = req.body;

        if (!supplier_name || !supplier_name.trim() || !phone || !phone.trim()) {
            return res.status(400).json({
                message: "Supplier name and phone are required"
            });
        }

        const result = await db.query(`
            UPDATE suppliers
            SET supplier_name = $1,
                contact_person = $2,
                phone = $3,
                email = $4,
                address = $5
            WHERE id = $6 AND user_id = $7
            RETURNING id
        `, [
            supplier_name.trim(),
            contact_person || "",
            phone.trim(),
            email || "",
            address || "",
            req.params.id,
            req.userId
        ]);

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Supplier not found"
            });
        }

        res.json({
            message: "Supplier updated successfully!"
        });

    } catch (error) {
        console.error("Update supplier error:", error);

        res.status(500).json({
            message: "Unable to update supplier"
        });
    }
});

// DELETE SUPPLIER
router.delete("/:id", authenticate, async (req, res) => {
    try {
        const result = await db.query(`
            DELETE FROM suppliers
            WHERE id = $1 AND user_id = $2
            RETURNING id
        `, [
            req.params.id,
            req.userId
        ]);

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Supplier not found"
            });
        }

        res.json({
            message: "Supplier deleted successfully!"
        });

    } catch (error) {
        console.error("Delete supplier error:", error);

        res.status(500).json({
            message: "Unable to delete supplier"
        });
    }
});

module.exports = router;
