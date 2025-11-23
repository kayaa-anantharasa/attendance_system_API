// backend/routes/equipment.ts
import express from "express";
import mysql from "mysql2/promise";

const router = express.Router();

const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "attendance_system",
});

// Get all equipment
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.execute("SELECT * FROM equipment");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// Request equipment
router.post("/request", async (req, res) => {
  const { equipment_id, user_id } = req.body;
  try {
    await db.execute(
      "INSERT INTO equipment_requests (equipment_id, user_id) VALUES (?, ?)",
      [equipment_id, user_id]
    );
    res.json({ message: "Request submitted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.get("/request", async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT er.id, e.name AS name, u.name AS user_name, er.status, er.request_date
       FROM equipment_requests er
       JOIN equipment e ON er.equipment_id = e.id
       JOIN users u ON er.user_id = u.id`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Approve request (admin)
router.post("/request/:id/approve", async (req, res) => {
  const { id } = req.params;
  try {
    await db.execute(
      "UPDATE equipment_requests SET status='approved' WHERE id=?",
      [id]
    );
    res.json({ message: "Request approved" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Reject request
router.post("/request/:id/reject", async (req, res) => {
  const { id } = req.params;
  try {
    await db.execute(
      "UPDATE equipment_requests SET status='rejected' WHERE id=?",
      [id]
    );
    res.json({ message: "Request rejected" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
