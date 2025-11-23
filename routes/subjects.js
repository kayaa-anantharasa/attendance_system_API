// backend/routes/subjects.js
import express from "express";
import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const router = express.Router();

// MySQL pool
const db = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "attendance_system",
});

// Add subject
router.post("/add", async (req, res) => {
  const { course_id, subject_name, subject_code } = req.body;
  const [result] = await db.execute(
    "INSERT INTO subjects (course_id, subject_name, subject_code) VALUES (?, ?, ?)",
    [course_id, subject_name, subject_code]
  );
  res.json({ message: "Subject added", id: result.insertId });
});

// Get all subjects
router.get("/", async (req, res) => {
  const [rows] = await db.execute("SELECT * FROM subjects");
  res.json(rows);
});

// Update subject
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { course_id, subject_name, subject_code } = req.body;
  await db.execute(
    "UPDATE subjects SET course_id=?, subject_name=?, subject_code=? WHERE id=?",
    [course_id, subject_name, subject_code, id]
  );
  res.json({ message: "Subject updated" });
});

// Delete subject
router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  await db.execute("DELETE FROM subjects WHERE id=?", [id]);
  res.json({ message: "Subject deleted" });
});

// Enroll students
router.post("/:subjectId/enroll-students", async (req, res) => {
  const { subjectId } = req.params;
  const { studentIds } = req.body; // array of student IDs

  try {
    const values = studentIds.map(id => [id, subjectId]);
    const sql = "INSERT INTO student_subjects (student_id, subject_id) VALUES ?";
    await db.query(sql, [values]);
    res.json({ success: true, message: "Students enrolled successfully." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Enrollment failed." });
  }
});

// Assign lecturers/demo
router.post("/:subjectId/enroll-lecturers", async (req, res) => {
  const { subjectId } = req.params;
  const { lecturerIds, role } = req.body;

  try {
    const values = lecturerIds.map(id => [id, subjectId, role]);
    const sql = "INSERT INTO lecturer_subjects (lecturer_id, subject_id, role) VALUES ?";
    await db.query(sql, [values]);
    res.json({ success: true, message: `${role}s assigned successfully.` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Assignment failed." });
  }
});
// POST /api/enroll-students
// body: { subjectId, studentIds: [1,2,3] }
router.post("/enroll-students", async (req, res) => {
  const { subjectId, studentIds } = req.body;
  try {
    const values = studentIds.map(id => [id, subjectId]);
    const sql = "INSERT IGNORE INTO student_subjects(student_id, subject_id) VALUES ?";
    await db.query(sql, [values]);
    res.json({ success: true, message: "Students enrolled successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Enrollment failed" });
  }
});
// POST /api/enroll-lecturers
// body: { subjectId, lecturerIds: [1,2], role: 'lecturer' }
router.post("/enroll-lecturers", async (req, res) => {
  const { subjectId, lecturerIds, role } = req.body;
  try {
    const values = lecturerIds.map(id => [id, subjectId, role]);
    const sql = "INSERT IGNORE INTO lecturer_subjects(lecturer_id, subject_id, role) VALUES ?";
    await db.query(sql, [values]);
    res.json({ success: true, message: `${role}s assigned successfully` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Assignment failed" });
  }
});

// GET subjects by Department ID (For the dropdown)
router.get("/department/:deptId", async (req, res) => {
  try {
    const { deptId } = req.params;
    
    // Select subjects that belong to this department
    const [rows] = await db.execute(
      "SELECT * FROM subjects WHERE department_id = ?",
      [deptId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
