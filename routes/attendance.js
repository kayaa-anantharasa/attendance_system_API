// backend/routes/attendance.js
import express from "express";
import mysql from "mysql2/promise";
import bodyParser from "body-parser";
import cors from "cors";

const app = express();
const router = express.Router();

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Database pool
const db = await mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "attendance_system",
});

// --- Routes ---

// Get students for a subject
router.get("/subjects/:id/students", async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT u.id, u.name, u.user_id 
       FROM student_subjects ss
       JOIN users u ON ss.student_id = u.id
       WHERE ss.subject_id = ?`,
      [req.params.id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Record attendance via barcode (student_id encoded)
router.post("/attendance", async (req, res) => {
  const { student_id, session_id, scanned_by } = req.body;
  try {
    await db.query(
      `INSERT INTO attendance (student_id, session_id, scanned_by, status)
       VALUES (?, ?, ?, 'present')`,
      [student_id, session_id, scanned_by]
    );
    res.json({ success: true, message: "Attendance recorded" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
