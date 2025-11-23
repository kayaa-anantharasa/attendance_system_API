import express from "express";
import mysql from "mysql2/promise";

const router = express.Router();

// Database pool
const db = await mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "attendance_system",
});

// Get all sessions
router.get("/sessions", async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT s.id, sub.subject_name, l.name AS lecturer_name, a.name AS assistant_name, s.date, s.start_time, s.end_time, loc.name AS location
       FROM sessions s
       JOIN subjects sub ON s.subject_id = sub.id
       JOIN users l ON s.lecturer_id = l.id
       LEFT JOIN users a ON s.assistant_id = a.id
       JOIN locations loc ON s.location_id = loc.id`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Add a session
router.post("/sessions", async (req, res) => {
  const { subject_id, lecturer_id, assistant_id, location_id, date, start_time, end_time } = req.body;
  try {
    await db.query(
      `INSERT INTO sessions (subject_id, lecturer_id, assistant_id, location_id, date, start_time, end_time)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [subject_id, lecturer_id, assistant_id || null, location_id, date, start_time, end_time]
    );
    res.json({ success: true, message: "Session created successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
});
// GET attendance for a session
router.get("/:sessionId/attendance", async (req, res) => {
  try {
    const { sessionId } = req.params;

    const [rows] = await db.execute(
      `SELECT a.student_id, u.name AS student_name, a.status, a.scan_time
       FROM attendance a
       JOIN users u ON a.student_id = u.id
       WHERE a.session_id = ?
       ORDER BY a.scan_time ASC`,
      [sessionId]
    );

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});
export default router;
