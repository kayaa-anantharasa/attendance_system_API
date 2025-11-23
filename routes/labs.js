// backend/routes/labs.ts
import express from "express";
import mysql from "mysql2/promise";

const router = express.Router();
const db = mysql.createPool({
  host: "localhost", user: "root", password: "", database: "attendance_system",
});

// Get all labs (Filtered by Department if deptId is provided)
router.get("/", async (req, res) => {
  const { deptId } = req.query;
  try {
    const query = deptId ? "SELECT * FROM labs WHERE department_id = ?" : "SELECT * FROM labs";
    const [rows] = await db.execute(query, deptId ? [deptId] : []);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Book a Lab (Student Request)
router.post("/book", async (req, res) => {
  const { lab_id, user_id, session_date, start_time, end_time, department_id } = req.body;

  try {
    // 1. Check for Conflicts (Pending or Approved)
    const [conflicts] = await db.execute(
      `SELECT * FROM lab_bookings 
       WHERE lab_id=? AND session_date=? 
       AND status != 'rejected'
       AND start_time < ? AND end_time > ?`, // Overlap logic
      [lab_id, session_date, end_time, start_time]
    );

    if (conflicts.length > 0) {
      return res.status(400).json({ message: "Lab is already booked for this time slot." });
    }

    // 2. Insert Booking
    await db.execute(
      `INSERT INTO lab_bookings (lab_id, user_id, session_date, start_time, end_time, status, department_id) 
       VALUES (?, ?, ?, ?, ?, 'pending', ?)`,
      [lab_id, user_id, session_date, start_time, end_time, department_id]
    );
    res.json({ message: "Lab booking requested successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get My Lab Bookings (For Student Dashboard)
router.get("/my-bookings/:userId", async (req, res) => {
  const { userId } = req.params;
  const [rows] = await db.execute(
    `SELECT lb.*, l.name as lab_name, l.location 
     FROM lab_bookings lb 
     JOIN labs l ON lb.lab_id = l.id 
     WHERE lb.user_id = ? ORDER BY lb.session_date DESC`,
    [userId]
  );
  res.json(rows);
});

// ---------------------------------------------------------
//  ADMIN ROUTES
// ---------------------------------------------------------

// Get all lab bookings (With Names)
router.get("/bookings", async (req, res) => {
  try {
    // JOIN labs and users to get names directly
    const [rows] = await db.execute(
      `SELECT lb.*, l.name AS lab_name, u.name AS user_name 
       FROM lab_bookings lb
       JOIN labs l ON lb.lab_id = l.id
       JOIN users u ON lb.user_id = u.id
       ORDER BY lb.session_date DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Approve lab booking (WITH CONFLICT CHECK)
router.post("/booking/:id/approve", async (req, res) => {
  const { id } = req.params;
  try {
    // 1. Get the booking details first
    const [bookingRows] = await db.execute("SELECT * FROM lab_bookings WHERE id=?", [id]);
    if (bookingRows.length === 0) return res.status(404).json({ message: "Booking not found" });
    
    const booking = bookingRows[0];

    // 2. Check if this time slot is ALREADY TAKEN by an 'approved' booking
    const [conflicts] = await db.execute(
      `SELECT * FROM lab_bookings 
       WHERE lab_id = ? 
       AND session_date = ? 
       AND status = 'approved' 
       AND id != ? 
       AND start_time < ? AND end_time > ?`, // Logic: NewStart < ExistingEnd AND NewEnd > ExistingStart
      [booking.lab_id, booking.session_date, id, booking.end_time, booking.start_time]
    );

    if (conflicts.length > 0) {
      return res.status(400).json({ 
        message: "Cannot Approve: This time slot is already approved for another user." 
      });
    }

    // 3. Update Status
    await db.execute("UPDATE lab_bookings SET status='approved' WHERE id=?", [id]);
    res.json({ message: "Booking approved successfully" });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Reject lab booking
router.post("/booking/:id/reject", async (req, res) => {
  const { id } = req.params;
  try {
    await db.execute("UPDATE lab_bookings SET status='rejected' WHERE id=?", [id]);
    res.json({ message: "Booking rejected" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;