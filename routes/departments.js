// backend/routes/departments.js
import express from "express";
import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const router = express.Router();

// Create MySQL pool
const db = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "attendance_system",
});

// ADD department
router.post("/add", async (req, res) => {
  try {
    const { name } = req.body;
    const [result] = await db.execute(
      "INSERT INTO departments (name) VALUES (?)",
      [name]
    );
    res.json({ message: "Department added", id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET all departments
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.execute("SELECT * FROM departments");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// UPDATE department
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;
    await db.execute("UPDATE departments SET name=? WHERE id=?", [name, id]);
    res.json({ message: "Department updated" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE department
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await db.execute("DELETE FROM departments WHERE id=?", [id]);
    res.json({ message: "Department deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
