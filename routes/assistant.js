import express from "express";
import mysql from "mysql2/promise";

const router = express.Router();
const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "attendance_system",
});

// 1️⃣ Get sessions for an assistant
router.get("/:assistantId/sessions", async (req, res) => {
  try {
    const { assistantId } = req.params;

    const [rows] = await db.execute(
      `SELECT se.id, se.date, se.start_time, se.end_time, se.location_id,
              s.subject_name, s.subject_code,
              u.name AS lecturer_name,se.status
       FROM sessions se
       JOIN subjects s ON se.subject_id = s.id
       JOIN users u ON se.lecturer_id = u.id
       WHERE se.assistant_id = ?`,
      [assistantId]
    );

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// Mark attendance by barcode
router.post("/attendance", async (req, res) => {
  try {
    const { sessionId, studentId: qrStudentId, scannedBy } = req.body;

    // 1️⃣ Lookup numeric student ID using QR code (student_code)
    const [userRows] = await db.execute(
      "SELECT id FROM users WHERE user_id = ?",
      [qrStudentId] // e.g., "S001"
    );

    if (userRows.length === 0) {
      return res.status(400).json({ message: "Student not found" });
    }

    const numericStudentId = userRows[0].id;

    // 2️⃣ Check if attendance already exists
    const [existing] = await db.execute(
      "SELECT * FROM attendance WHERE session_id = ? AND student_id = ?",
      [sessionId, numericStudentId]
    );

    if (existing.length > 0) {
      return res.status(400).json({ message: "Attendance already marked" });
    }

    // 3️⃣ Insert attendance
    await db.execute(
      `INSERT INTO attendance 
       (session_id, student_id, status, scanned_by, scan_time) 
       VALUES (?, ?, ?, ?, NOW())`,
      [sessionId, numericStudentId, "present", scannedBy]
    );

    res.json({ message: "Attendance marked successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});


// 3️⃣ Get attendance for a session
router.get("/session/:sessionId", async (req, res) => {
  try {
    const { sessionId } = req.params;

    const [rows] = await db.execute(
      `SELECT a.id, a.student_id, a.status, a.scanned_by, a.scan_time,
              u.name AS student_name
       FROM attendance a
       JOIN users u ON a.student_id = u.id
       WHERE a.session_id = ?`,
      [sessionId]
    );

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

router.get("/stats/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    const [mySessions] = await db.execute(
      "SELECT COUNT(*) as c FROM sessions WHERE assistant_id = ?", 
      [userId]
    );

    const [scannedToday] = await db.execute(
      `SELECT COUNT(*) as c FROM attendance 
       WHERE scanned_by = ? AND DATE(scan_time) = CURDATE()`,
      [userId]
    );

    // C. Upcoming Sessions
    const [upcoming] = await db.execute(
      `SELECT s.id, sub.subject_name, s.start_time, l.name as location_name
       FROM sessions s
       JOIN subjects sub ON s.subject_id = sub.id
       JOIN locations l ON s.location_id = l.id
       WHERE s.assistant_id = ? AND s.date >= CURDATE() 
       AND s.status != 'cancelled'
       ORDER BY s.date ASC, s.start_time ASC LIMIT 3`,
      [userId]
    );

    res.json({
      totalSessions: mySessions[0].c,
      scannedToday: scannedToday[0].c,
      upcomingSessions: upcoming
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
export default router;
