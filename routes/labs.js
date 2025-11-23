// backend/routes/labs.ts
import express from "express";
import mysql from "mysql2/promise";

const router = express.Router();
const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "attendance_system",
});

// Get all labs
router.get("/", async (req, res) => {
  const [rows] = await db.execute("SELECT * FROM labs");
  res.json(rows);
});

// Book a lab
router.post("/book", async (req, res) => {
  const { lab_id, user_id, session_date, start_time, end_time } = req.body;

  // Check availability
  const [conflicts] = await db.execute(
    `SELECT * FROM lab_bookings WHERE lab_id=? AND session_date=? 
     AND ((start_time BETWEEN ? AND ?) OR (end_time BETWEEN ? AND ?))`,
    [lab_id, session_date, start_time, end_time, start_time, end_time]
  );

  if ((conflicts).length > 0)
    return res.status(400).json({ message: "Lab is already booked for this time" });

  await db.execute(
    `INSERT INTO lab_bookings (lab_id, user_id, session_date, start_time, end_time) 
     VALUES (?, ?, ?, ?, ?)`,
    [lab_id, user_id, session_date, start_time, end_time]
  );

  res.json({ message: "Lab booked successfully" });
});

// Get user bookings
router.get("/bookings/:userId", async (req, res) => {
  const { userId } = req.params;
  const [rows] = await db.execute(
    `SELECT lb.*, l.name AS lab_name FROM lab_bookings lb
     JOIN labs l ON lb.lab_id = l.id WHERE user_id=? ORDER BY session_date`,
    [userId]
  );
  res.json(rows);
});

export default router;
