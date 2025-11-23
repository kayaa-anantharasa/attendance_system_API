const express = require("express");
const router = express.Router();
const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

// DB connection pool
const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});


// Log DB config for debugging
console.log("DB CONNECTING TO:", {
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  database: process.env.DB_NAME,
});

// LOGIN API
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  console.log("Login attempt:", email);

  try {
    // Fetch user
    const [rows] = await db.execute(
      "SELECT * FROM users WHERE email = ?",
      [email]
    );

    if (rows.length === 0) {
      console.log("No user found:", email);
      return res.status(400).json({ message: "User not found" });
    }

    const user = rows[0];

    // Validate password
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      console.log("Invalid password for:", email);
      return res.status(400).json({ message: "Wrong password" });
    }

    // Create JWT
    const token = jwt.sign(
      { id: user.id, role: user.role, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: "8h" }
    );

    console.log("Login success:", email);

    // Response
    return res.json({
      status: "success",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        department_id: user.department_id,
        barcode:user.barcode
      },
    });

  }  catch (err) {
  console.error("LOGIN ERROR:", err);
  console.error("FULL ERROR OBJECT:", JSON.stringify(err, null, 2));
  return res.status(500).json({ message: "Server error", error: err.message });
}

});

module.exports = router;
