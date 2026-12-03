
const express = require("express");
const jwt = require("jsonwebtoken");
const db = require("../database");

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
router.get("/", authenticate, (req, res) => {
    try {
        const suppliers = db.prepare(`
            SELECT * FROM suppliers
            WHERE user_id = ?
            ORDER BY id DESC
        `).all(req.userId);

        res.json(suppliers);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Unable to load suppliers"
        });
    }
});

// ADD SUPPLIER
router.post("/", authenticate, (req, res) => {
    try {
        const {
            supplier_name,
            contact_person,
            phone,
            email,
            address
        } = req.body;

        if (!supplier_name || !phone) {
            return res.status(400).json({
                message: "Supplier name and phone are required"
            });
        }

        const result = db.prepare(`
            INSERT INTO suppliers
            (user_id, supplier_name, contact_person, phone, email, address)
            VALUES (?, ?, ?, ?, ?, ?)
        `).run(
            req.userId,
            supplier_name.trim(),
            contact_person || "",
            phone.trim(),
            email || "",
            address || ""
        );

        res.status(201).json({
            message: "Supplier added successfully!",
            id: result.lastInsertRowid
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Unable to add supplier"
        });
    }
});

// UPDATE SUPPLIER
router.put("/:id", authenticate, (req, res) => {
    try {
        const {
            supplier_name,
            contact_person,
            phone,
            email,
            address
        } = req.body;

        if (!supplier_name || !phone) {
            return res.status(400).json({
                message: "Supplier name and phone are required"
            });
        }

        const result = db.prepare(`
            UPDATE suppliers
            SET supplier_name = ?,
                contact_person = ?,
                phone = ?,
                email = ?,
                address = ?
            WHERE id = ? AND user_id = ?
        `).run(
            supplier_name.trim(),
            contact_person || "",
            phone.trim(),
            email || "",
            address || "",
            req.params.id,
            req.userId
        );

        if (result.changes === 0) {
            return res.status(404).json({
                message: "Supplier not found"
            });
        }

        res.json({
            message: "Supplier updated successfully!"
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Unable to update supplier"
        });
    }
});

// DELETE SUPPLIER
router.delete("/:id", authenticate, (req, res) => {
    try {
        const result = db.prepare(`
            DELETE FROM suppliers
            WHERE id = ? AND user_id = ?
        `).run(req.params.id, req.userId);

        if (result.changes === 0) {
            return res.status(404).json({
                message: "Supplier not found"
            });
        }

        res.json({
            message: "Supplier deleted successfully!"
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Unable to delete supplier"
        });
    }
});

module.exports = router;
