const express = require('express');
const router = express.Router();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const auth = require('../middleware/auth');
const adminOnly = require('../middleware/role');
const QRCode = require('qrcode'); 
const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

// ADD USER (Admin only)
// ADD USER (Admin only) with QR code
router.post('/add-user', auth, adminOnly, async (req, res) => {
  const { user_id, name, email, password, role, department_id,course_id } = req.body;
  const hash = await bcrypt.hash(password, 10);

  try {
    // Generate QR code containing user info (or user ID)
    const qrData = `UserID:${user_id};Name:${name};Email:${email}`;
    const qrCode = await QRCode.toDataURL(qrData); // generates base64 image

  const [result] = await db.execute(
  'INSERT INTO users (user_id, name, email, password, role, department_id, barcode, course_id) VALUES (?,?,?,?,?,?,?,?)',
  [user_id, name, email, hash, role, department_id || null, qrCode, course_id || null]
);


    res.json({ message: 'User added', userId: result.insertId, qrCode });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});
// GET ALL USERS (Optional)
router.get('/users', auth, adminOnly, async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT id, user_id, name, email, role, department_id, barcode,course_id FROM users');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.get("/menu", (req, res) => {
  res.json([
    { name: "Dashboard", path: "/admin/dashboard" },
    { name: "Users", path: "/admin/users" },
    { name: "Settings", path: "/admin/settings" },
    { name: "Departments", path: "/admin/department" },
    { name: "Courses", path: "/admin/course" },
    { name: "Subjects", path: "/admin/subject" },
    { name: "Locations", path: "/admin/location" },
  ]);
});

// Update User
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { name, email, role, department_id } = req.body;

  await db.execute(
    "UPDATE users SET name=?, email=?, role=?, department_id=? WHERE id=?",
    [name, email, role, department_id, id]
  );

  res.json({ message: "User updated" });
});

// Delete User
router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  await db.execute("DELETE FROM users WHERE id=?", [id]);
  res.json({ message: "User deleted" });
});

module.exports = router;
