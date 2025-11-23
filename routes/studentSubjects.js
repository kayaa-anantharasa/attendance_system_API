const express = require("express");
const router = express.Router();
const mysql = require("mysql2/promise");

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});
// Available subjects for student (excluding already enrolled)
router.get("/available/:studentId", async (req, res) => {
  try {
    const { studentId } = req.params;

    // Get student's course
    const [student] = await db.execute(
      "SELECT course_id FROM users WHERE id = ? AND role = 'student'",
      [studentId]
    );

    if (student.length === 0)
      return res.status(404).json({ message: "Student not found" });

    const courseId = student[0].course_id;

    // Get subjects of the course that the student has not enrolled in yet
    const [subjects] = await db.execute(
      `SELECT s.id, s.subject_name, s.subject_code
       FROM subjects s
       WHERE s.course_id = ?
       AND s.id NOT IN (
         SELECT subject_id FROM student_subjects WHERE student_id = ?
       )`,
      [courseId, studentId]
    );

    res.json(subjects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// 2. Enrolled subjects
router.get("/enrolled/:studentId", async (req, res) => {
  try {
    const { studentId } = req.params;
    const [rows] = await db.execute(
      `SELECT ss.id, s.subject_name, s.subject_code 
       FROM student_subjects ss
       JOIN subjects s ON ss.subject_id = s.id
       WHERE ss.student_id = ?`,
      [studentId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 3. Add subjects
router.post("/add", async (req, res) => {
  try {
    const { student_id, subject_ids } = req.body;
    if (!Array.isArray(subject_ids)) return res.status(400).json({ message: "subject_ids must be array" });

    const insertPromises = subject_ids.map((subject_id) =>
      db.execute("INSERT INTO student_subjects (student_id, subject_id) VALUES (?,?)", [student_id, subject_id])
    );

    await Promise.all(insertPromises);
    res.json({ message: "Subjects added successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 4. Delete subject
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await db.execute("DELETE FROM student_subjects WHERE id = ?", [id]);
    res.json({ message: "Deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
