const express = require("express");
const router = express.Router();
const mysql = require("mysql2/promise");

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

/*****************************************
 * Assign subject to lecturer
 *****************************************/
router.post("/assign-subject", async (req, res) => {
  try {
    const { lecturer_id, subject_id, role } = req.body;
    await db.execute(
  "INSERT INTO lecturer_subjects (lecturer_id, subject_id) VALUES (?,?)",
  [lecturer_id, subject_id]
);
    res.json({ message: "Subject assigned successfully" });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(400).json({ message: "Lecturer is already assigned to this subject" });
    }
    res.status(500).json({ message: err.message });
  }
});

/*****************************************
 * Get subjects assigned to a lecturer
 * URL: /api/lecturer/subjects/:lecturerId
 *****************************************/
router.get("/subjects/:lecturerId", async (req, res) => {
  try {
    const { lecturerId } = req.params;
    const [rows] = await db.execute(
      `SELECT ls.id, ls.role, s.id AS subject_id, s.subject_name, s.subject_code
       FROM lecturer_subjects ls
       JOIN subjects s ON ls.subject_id = s.id
       WHERE ls.lecturer_id = ?`,
      [lecturerId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/*****************************************
 * Create a session
 *****************************************/
router.post("/sessions", async (req, res) => {
  try {
    const { subject_id, lecturer_id, assistant_id, location_id, date, start_time, end_time } = req.body;

    // 1️⃣ CHECK IF LOCATION IS ALREADY BOOKED FOR THIS DATE & TIME
    const [existing] = await db.execute(
      `SELECT * FROM sessions 
       WHERE location_id = ?
       AND date = ?
       AND (
            (start_time <= ? AND end_time > ?) OR
            (start_time < ? AND end_time >= ?) OR
            (start_time >= ? AND end_time <= ?)
       )`,
      [
        location_id,
        date,
        start_time, start_time,
        end_time, end_time,
        start_time, end_time
      ]
    );

    if (existing.length > 0) {
      return res.status(400).json({
        message: "This location is already booked for that time."
      });
    }

    // 2️⃣ IF NO CONFLICT, INSERT SESSION
    await db.execute(
      `INSERT INTO sessions (subject_id, lecturer_id, assistant_id, location_id, date, start_time, end_time)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [subject_id, lecturer_id, assistant_id || null, location_id, date, start_time, end_time]
    );

    res.json({ message: "Session created successfully" });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/sessions/:lecturerId", async (req, res) => {
  try {
    const { lecturerId } = req.params;
    const [rows] = await db.execute(
      `SELECT se.id, se.date, se.start_time, se.end_time, se.location_id, se.status,
              s.subject_name, s.subject_code,
              a.name AS assistant_name
       FROM sessions se
       JOIN subjects s ON se.subject_id = s.id
       LEFT JOIN users a ON se.assistant_id = a.id
       WHERE se.lecturer_id = ?
       ORDER BY se.date DESC`, 
      [lecturerId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/*****************************************
 * Cancel a session (Instead of Delete)
 *****************************************/
router.put("/sessions/:id/cancel", async (req, res) => {
  try {
    const { id } = req.params;
    await db.execute("UPDATE sessions SET status = 'cancelled' WHERE id = ?", [id]);
    res.json({ message: "Session cancelled successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.get("/assistants", async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT * FROM users WHERE role = 'demo'`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
// GET Lecturer Dashboard Stats & Chart Data
router.get("/dashboard-stats/:lecturerId", async (req, res) => {
  try {
    const { lecturerId } = req.params;

    // 1. Get Total Subjects Count
    const [subRows] = await db.execute(
      "SELECT COUNT(*) as count FROM lecturer_subjects WHERE lecturer_id = ?",
      [lecturerId]
    );

    // 2. Get Total Sessions Count
    const [sessRows] = await db.execute(
      "SELECT COUNT(*) as count FROM sessions WHERE lecturer_id = ?",
      [lecturerId]
    );

    // 3. Get Chart Data: Attendance count per Subject
    // This groups sessions by subject and counts how many students attended
    const [chartRows] = await db.execute(
      `SELECT s.subject_code, COUNT(a.id) as attendance_count
       FROM sessions se
       JOIN subjects s ON se.subject_id = s.id
       LEFT JOIN attendance a ON a.session_id = se.id AND a.status = 'present'
       WHERE se.lecturer_id = ?
       GROUP BY s.subject_code`,
      [lecturerId]
    );

    // 4. Get Upcoming Sessions (Next 3)
    const [upcomingRows]= await db.execute(
        `SELECT se.date, se.start_time, s.subject_name 
         FROM sessions se
         JOIN subjects s ON se.subject_id = s.id
         WHERE se.lecturer_id = ? AND se.date >= CURRENT_DATE
         ORDER BY se.date ASC LIMIT 3`,
        [lecturerId]
    );

    res.json({
      totalSubjects: subRows[0].count,
      totalSessions: sessRows[0].count,
      chartData: chartRows,
      upcomingSessions: upcomingRows
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});
module.exports = router;
