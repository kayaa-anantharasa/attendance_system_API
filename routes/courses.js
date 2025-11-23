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


// Add course
router.post("/add", async (req, res) => {
  const { department_id, course_name } = req.body;
  const [result] = await db.execute(
    "INSERT INTO courses (department_id, course_name) VALUES (?, ?)",
    [department_id, course_name]
  );
  res.json({ message: "Course added", id: result.insertId });
});

// List all courses
router.get("/", async (req, res) => {
  const [rows] = await db.execute("SELECT * FROM courses");
  res.json(rows);
});

// Update course
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { department_id, course_name } = req.body;
  await db.execute(
    "UPDATE courses SET department_id=?, course_name=? WHERE id=?",
    [department_id, course_name, id]
  );
  res.json({ message: "Course updated" });
});

// Delete course
router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  await db.execute("DELETE FROM courses WHERE id=?", [id]);
  res.json({ message: "Course deleted" });
});
router.get("/", (req, res) => {
  const { department_id } = req.query;

  if (!department_id) {
    return res.status(400).json({ message: "department_id is required" });
  }

  const sql = "SELECT * FROM courses WHERE department_id = ?";

  db.query(sql, [department_id], (err, results) => {
    if (err) {
      console.error("DB Error:", err);
      return res.status(500).json({ message: "Database error" });
    }

    res.status(200).json(results);
  });
});
export default router;
