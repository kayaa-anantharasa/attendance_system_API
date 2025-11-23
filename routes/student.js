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
              u.name AS lecturer_name, a.name AS assistant_name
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


export default router;  // ✅ export the router
