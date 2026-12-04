
require("dotenv").config();

if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET environment variable is required");
}

if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL environment variable is required");
}

const express = require("express");
const cors = require("cors");

const app = express();

// CORS CONFIGURATION
const allowedOrigins = [
    "http://127.0.0.1:5500",
    "http://localhost:5500",
    "https://medi-tra.netlify.app",
    process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error("CORS: Origin not allowed"));
    }
}));

app.use(express.json());

// HOME ROUTE
app.get("/", (req, res) => {
    res.json({
        message: "Welcome to MediTrack Backend!",
        status: "Running successfully"
    });
});

// HEALTH CHECK
app.get("/api/health", (req, res) => {
    res.json({
        application: "MediTrack",
        backend: "Node.js + Express",
        database: "Supabase PostgreSQL",
        status: "Running successfully"
    });
});

// POSTGRESQL API ROUTES
app.use("/api/auth", require("./routes/auth"));
app.use("/api/medicines", require("./routes/medicines"));
app.use("/api/suppliers", require("./routes/suppliers"));
app.use("/api/dashboard", require("./routes/dashboard"));

// 404 ROUTE
app.use((req, res) => {
    res.status(404).json({
        message: "API route not found"
    });
});

// ERROR HANDLER
app.use((error, req, res, next) => {
    console.error("Server error:", error);

    if (error.message.startsWith("CORS:")) {
        return res.status(403).json({
            message: "Frontend origin not allowed"
        });
    }

    res.status(500).json({
        message: "Internal server error"
    });
});

// START SERVER
const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
    console.log("--------------------------------");
    console.log("MediTrack Backend Started!");
    console.log(`Server running on port ${PORT}`);
    console.log("Technology: Node.js + Express");
    console.log("Database: Supabase PostgreSQL");
    console.log("--------------------------------");
});
