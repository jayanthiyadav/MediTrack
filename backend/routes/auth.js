
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const db = require("../database-postgres");

const router = express.Router();
const SECRET_KEY = process.env.JWT_SECRET;

// VERIFY OLD PYTHON AND NEW JAVASCRIPT PASSWORD HASHES
function verifyPassword(password, storedHash) {
    if (storedHash.startsWith("scrypt:")) {
        const [algorithm, salt, hash] = storedHash.split("$");
        const [, n, r, p] = algorithm.split(":");

        const expected = Buffer.from(hash, "hex");

        const actual = crypto.scryptSync(
            password,
            salt,
            expected.length,
            {
                N: Number(n),
                r: Number(r),
                p: Number(p),
                maxmem: 64 * 1024 * 1024
            }
        );

        return crypto.timingSafeEqual(expected, actual);
    }

    return bcrypt.compareSync(password, storedHash);
}

// AUTHENTICATION MIDDLEWARE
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

        req.user = decoded;
        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
}

// REGISTER
router.post("/register", async (req, res) => {
    try {
        const { full_name, email, password, role } = req.body;

        if (!full_name || !email || !password || !role) {
            return res.status(400).json({
                message: "Please fill all fields"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must contain at least 6 characters"
            });
        }

        const existingUser = await db.query(
            "SELECT id FROM users WHERE email = $1",
            [email]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                message: "Account already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await db.query(
            `INSERT INTO users (full_name, email, password, role)
             VALUES ($1, $2, $3, $4)
             RETURNING id, full_name, email, role`,
            [full_name.trim(), email.trim().toLowerCase(), hashedPassword, role]
        );

        res.status(201).json({
            message: "Account created successfully",
            user: result.rows[0]
        });

    } catch (error) {
        console.error("Registration error:", error);

        if (error.code === "23505") {
            return res.status(409).json({
                message: "Account already exists"
            });
        }

        res.status(500).json({
            message: "Registration failed"
        });
    }
});

// LOGIN
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const result = await db.query(
            "SELECT * FROM users WHERE email = $1",
            [email.trim().toLowerCase()]
        );

        const user = result.rows[0];

        if (!user || !verifyPassword(password, user.password)) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Upgrade old Python password hash
        if (user.password.startsWith("scrypt:")) {
            const newHash = await bcrypt.hash(password, 10);

            await db.query(
                "UPDATE users SET password = $1 WHERE id = $2",
                [newHash, user.id]
            );
        }

        const token = jwt.sign(
            { id: user.id, email: user.email },
            SECRET_KEY,
            { expiresIn: "1d" }
        );

        res.json({
            message: "Login successful",
            token,
            user: {
                id: user.id,
                full_name: user.full_name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        res.status(500).json({
            message: "Login failed"
        });
    }
});

// GET PROFILE
router.get("/profile", authenticate, async (req, res) => {
    try {
        const result = await db.query(
            `SELECT id, full_name, email, role
             FROM users
             WHERE id = $1`,
            [req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json(result.rows[0]);

    } catch (error) {
        console.error("Profile error:", error);

        res.status(500).json({
            message: "Could not load profile"
        });
    }
});

// UPDATE PROFILE
router.put("/profile", authenticate, async (req, res) => {
    try {
        const { full_name } = req.body;

        if (!full_name || !full_name.trim()) {
            return res.status(400).json({
                message: "Full name is required"
            });
        }

        const result = await db.query(
            `UPDATE users
             SET full_name = $1
             WHERE id = $2
             RETURNING id, full_name, email, role`,
            [full_name.trim(), req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json({
            message: "Profile updated successfully",
            user: result.rows[0]
        });

    } catch (error) {
        console.error("Profile update error:", error);

        res.status(500).json({
            message: "Profile update failed"
        });
    }
});

module.exports = router;
