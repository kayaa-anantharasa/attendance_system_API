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



router.post("/add", async (req, res) => {
  const { name, location_type, capacity, availability, department_id } = req.body;
  const [result] = await db.execute(
    "INSERT INTO locations (name, location_type, capacity, availability, department_id) VALUES (?, ?, ?, ?, ?)",
    [name, location_type, capacity, availability, department_id]
  );
  res.json({ message: "Location added", id: result.insertId });
});

router.get("/", async (req, res) => {
  const [rows] = await db.execute("SELECT * FROM locations");
  res.json(rows);
});

router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { name, location_type, capacity, availability, department_id } = req.body;
  await db.execute(
    "UPDATE locations SET name=?, location_type=?, capacity=?, availability=?, department_id=? WHERE id=?",
    [name, location_type, capacity, availability, department_id, id]
  );
  res.json({ message: "Location updated" });
});

router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  await db.execute("DELETE FROM locations WHERE id=?", [id]);
  res.json({ message: "Location deleted" });
});

export default router;
