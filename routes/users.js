// backend/routes/users.js
import express from "express";
import mysql from "mysql2/promise";
import dotenv from "dotenv";
dotenv.config();
const router = express.Router();

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

// GET /api/users?role=student
router.get("/", async (req, res) => {
  const { role } = req.query;
  try {
    const [rows] = await db.execute("SELECT id, name FROM users WHERE role=?", [role]);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch users" });
  }
});

export default router;
