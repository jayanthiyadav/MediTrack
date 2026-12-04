
require("dotenv").config();

const pool = require("./database-postgres");

async function testConnection() {
    try {
        const result = await pool.query("SELECT NOW()");

        console.log("SUCCESS! Supabase PostgreSQL connected.");
        console.log("Database time:", result.rows[0].now);
    } catch (error) {
        console.error("Connection failed:", error.message);
    } finally {
        await pool.end();
    }
}

testConnection();
