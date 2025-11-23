'use client';
import express from "express";
import mysql from "mysql2/promise";

const router = express.Router();

// DB connection
const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "attendance_system",
});

// GET sessions for a student
router.get("/:studentId/sessions", async (req, res) => {
  try {
    const { studentId } = req.params;

    const [rows] = await db.execute(
      `SELECT se.id, se.date, se.start_time, se.end_time,
              se.location_id, sub.subject_name, sub.subject_code,
              u.name AS lecturer_name, a.name AS assistant_name,se.status
       FROM sessions se
       JOIN subjects sub ON se.subject_id = sub.id
       JOIN student_subjects ss ON ss.subject_id = sub.id
       JOIN users u ON se.lecturer_id = u.id
       LEFT JOIN users a ON se.assistant_id = a.id
       WHERE ss.student_id = ?
       ORDER BY se.date ASC, se.start_time ASC`,
      [studentId]
    );

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// ✅ GET attendance for a student
router.get("/:studentId/attendance", async (req, res) => {
  try {
    const { studentId } = req.params;

    const [rows] = await db.execute(
      `SELECT at.session_id, at.status, at.scan_time,
              se.date, se.start_time, se.end_time,
              sub.subject_name, sub.subject_code,
              u.name AS lecturer_name, a.name AS assistant_name
       FROM attendance at
       JOIN sessions se ON at.session_id = se.id
       JOIN subjects sub ON se.subject_id = sub.id
       JOIN users u ON se.lecturer_id = u.id
       LEFT JOIN users a ON se.assistant_id = a.id
       WHERE at.student_id = ?
       ORDER BY se.date ASC, se.start_time ASC`,
      [studentId]
    );

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});
// GET Student Dashboard Stats
router.get("/dashboard-stats/:studentId", async (req, res) => {
  try {
    const { studentId } = req.params;

    // 1. Total Subjects Enrolled
    const [subRows] = await db.execute(
      "SELECT COUNT(*) as count FROM student_subjects WHERE student_id = ?",
      [studentId]
    );

    // 2. Total Classes Attended (Status = 'present')
    const [attRows] = await db.execute(
      "SELECT COUNT(*) as count FROM attendance WHERE student_id = ? AND status = 'present'",
      [studentId]
    );

    // 3. Chart Data: Attendance per Subject
    const [chartRows] = await db.execute(
      `SELECT s.subject_code, COUNT(a.id) as attendance_count
       FROM student_subjects ss
       JOIN subjects s ON ss.subject_id = s.id
       LEFT JOIN sessions se ON se.subject_id = s.id
       LEFT JOIN attendance a ON a.session_id = se.id 
            AND a.student_id = ss.student_id 
            AND a.status = 'present'
       WHERE ss.student_id = ?
       GROUP BY s.subject_code`,
      [studentId]
    );

    // 4. Upcoming Sessions (Only for enrolled subjects)
    const [upcomingRows] = await db.execute(
        `SELECT se.date, se.start_time, se.location_id, s.subject_name 
         FROM sessions se
         JOIN student_subjects ss ON se.subject_id = ss.subject_id
         JOIN subjects s ON se.subject_id = s.id
         WHERE ss.student_id = ? 
         AND se.date >= CURRENT_DATE
         ORDER BY se.date ASC LIMIT 3`,
        [studentId]
    );

    res.json({
      enrolledSubjects: subRows[0].count,
      totalAttended: attRows[0].count,
      chartData: chartRows,
      upcomingSessions: upcomingRows
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

export default router;  // ✅ export the router
