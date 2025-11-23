// backend/routes/equipment.ts
import express from "express";
import mysql from "mysql2/promise";

const router = express.Router();

const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "attendance_system",
});

// Get all equipment
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.execute("SELECT * FROM equipment");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// Request Equipment (With Strict Date Validation)
router.post("/request", async (req, res) => {
  const { equipment_id, user_id, qty, department_id, request_date } = req.body;

  try {
    // --- FIX 1: Format the date strictly to YYYY-MM-DD ---
    // This ensures we match the specific day, ignoring timezones
    const dateObj = new Date(request_date);
    const dateString = dateObj.toISOString().split('T')[0]; 
    // -----------------------------------------------------

    // 1. Get the TOTAL capacity
    const [equipRows] = await db.execute(
      "SELECT 	available_qty, name FROM equipment WHERE id=?", 
      [equipment_id]
    );
    
    if (equipRows.length === 0) return res.status(404).json({ message: "Item not found" });
    
    const totalCapacity = equipRows[0].available_qty;
    const equipName = equipRows[0].name;

    // 2. Calculate ALREADY BOOKED for that specific date
    // We count 'approved' AND 'pending' (pending holds the spot until rejected)
    const [bookedRows] = await db.execute(
      `SELECT SUM(qty) as booked_count 
       FROM equipment_requests 
       WHERE equipment_id = ? 
       AND DATE(request_date) = ?  
       AND status != 'rejected'`, 
      [equipment_id, dateString] // Use formatted date
    );

    // Ensure numbers are treated as numbers (not strings)
    const alreadyBooked = Number(bookedRows[0].booked_count) || 0;
    const availableOnDate = totalCapacity - alreadyBooked;
    const requestedQty = Number(qty);

    console.log(`Item: ${equipName} | Date: ${dateString} | Cap: ${totalCapacity} | Booked: ${alreadyBooked} | Avail: ${availableOnDate}`);

    // 3. VALIDATION CHECK
    if (requestedQty > availableOnDate) {
        // If availability is 0 or negative, it is FULLY BOOKED
        if (availableOnDate <= 0) {
            return res.status(400).json({ 
                message: `Fully Booked! No ${equipName} available on ${dateString}.` 
            });
        } else {
            // If some are left, but not enough for this request
            return res.status(400).json({ 
                message: `Warning: Only ${availableOnDate} ${equipName}(s) available on ${dateString}. You asked for ${requestedQty}.` 
            });
        }
    }

    // 4. Insert Request (If validation passes)
    await db.execute(
      `INSERT INTO equipment_requests (equipment_id, user_id, qty, status, request_date, department_id) 
       VALUES (?, ?, ?, 'pending', ?, ?)`,
      [equipment_id, user_id, requestedQty, dateString, department_id]
    );

    res.json({ message: "Request submitted successfully" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});
// Get My Equipment Requests
router.get("/my-requests/:userId", async (req, res) => {
  const { userId } = req.params;
  const [rows] = await db.execute(
    `SELECT er.*, e.name as equip_name, e.image_url 
     FROM equipment_requests er 
     JOIN equipment e ON er.equipment_id = e.id 
     WHERE er.user_id = ? ORDER BY er.request_date DESC`,
    [userId]
  );
  res.json(rows);
});
router.get("/request", async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT er.id, e.name AS name, u.name AS user_name, er.status, er.request_date
       FROM equipment_requests er
       JOIN equipment e ON er.equipment_id = e.id
       JOIN users u ON er.user_id = u.id`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ---------------------------------------------------------
//  UPDATED APPROVE ROUTE (With Validation)
// ---------------------------------------------------------
router.post("/request/:id/approve", async (req, res) => {
  const { id } = req.params;

  try {
    // 1. Fetch the Request Details
    const [reqRows] = await db.execute("SELECT * FROM equipment_requests WHERE id=?", [id]);
    if (reqRows.length === 0) return res.status(404).json({ message: "Request not found" });
    
    const request = reqRows[0];
    const { equipment_id, qty } = request;

    // --- FIX: Format the date to YYYY-MM-DD string ---
    // This ensures strict matching regardless of time/timezone
    const dateObj = new Date(request.request_date);
    const dateString = dateObj.toISOString().split('T')[0]; 
    // -------------------------------------------------

    // 2. Get Total Capacity
    const [equipRows] = await db.execute("SELECT available_qty, name FROM equipment WHERE id=?", [equipment_id]);
    const totalCapacity = equipRows[0].available_qty;
    const equipName = equipRows[0].name;

    // 3. Calculate ALREADY APPROVED for that specific date
    const [usageRows] = await db.execute(
      `SELECT SUM(qty) as used_qty 
       FROM equipment_requests 
       WHERE equipment_id = ? 
       AND DATE(request_date) = ? 
       AND status = 'approved'`, 
      [equipment_id, dateString]
    );

    // Ensure we treat these as Numbers
    const currentlyUsed = Number(usageRows[0].used_qty) || 0;
    const requestedQty = Number(qty);
    const remaining = totalCapacity - currentlyUsed;

    console.log(`Date: ${dateString} | Cap: ${totalCapacity} | Used: ${currentlyUsed} | Req: ${requestedQty}`); // Debug log

    // 4. Validate
    if (requestedQty > remaining) {
      return res.status(400).json({ 
        message: `Cannot Approve: Fully booked! Only ${remaining} ${equipName}(s) left for ${dateString}. Request is for ${requestedQty}.` 
      });
    }

    // 5. If Safe, Update Status
    await db.execute(
      "UPDATE equipment_requests SET status='approved' WHERE id=?",
      [id]
    );

    res.json({ message: "Request approved successfully" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});
// Reject request
router.post("/request/:id/reject", async (req, res) => {
  const { id } = req.params;
  try {
    await db.execute("UPDATE equipment_requests SET status='rejected' WHERE id=?", [id]);
    res.json({ message: "Request rejected" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
// Get equipment (Filtered by Department if deptId is provided)
router.get("/", async (req, res) => {
  const { deptId } = req.query;

  try {
    let query = "SELECT * FROM equipment";
    const params = [];

    if (deptId) {
      query += " WHERE department_id = ?";
      params.push(deptId);
    }

    const [rows] = await db.execute(query, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});
export default router;
