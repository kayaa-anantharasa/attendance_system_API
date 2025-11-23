// backend/routes/manage.ts
import express from "express";
import mysql from "mysql2/promise";

const router = express.Router();

const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "attendance_system",
});

// ----------------- LABS ------------------

// Get all labs
router.get("/labs", async (req, res) => {
  try {
    const [rows] = await db.execute("SELECT * FROM labs");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add lab
router.post("/labs", async (req, res) => {

  const { name, location, capacity, department_id } = req.body; 
  try {
  
    await db.execute(
      "INSERT INTO labs (name, location, capacity, department_id) VALUES (?, ?, ?, ?)", 
      [name, location, capacity, department_id]
    );
    res.json({ message: "Lab added successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update lab
router.put("/labs/:id", async (req, res) => {
  const { id } = req.params;

  const { name, location, capacity, department_id } = req.body;
  try {

    await db.execute(
      "UPDATE labs SET name=?, location=?, capacity=?, department_id=? WHERE id=?", 
      [name, location, capacity, department_id, id]
    );
    res.json({ message: "Lab updated successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete lab
router.delete("/labs/:id", async (req, res) => {
  const { id } = req.params;
  try {

    await db.execute("DELETE FROM lab_bookings WHERE lab_id=?", [id]);

    await db.execute("DELETE FROM labs WHERE id=?", [id]);
    
    res.json({ message: "Lab deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ----------------- EQUIPMENT ------------------

// Get all equipment
router.get("/equipment", async (req, res) => {
  try {
    const [rows] = await db.execute("SELECT * FROM equipment");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add equipment
router.post("/equipment", async (req, res) => {

  const { name, type, total_qty, available_qty, location, description, image_url, department_id } = req.body;
  try {
    
    await db.execute(
      "INSERT INTO equipment (name, type, total_qty, available_qty, location, description, image_url, department_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      [name, type, total_qty, available_qty, location, description, image_url, department_id]
    );
    res.json({ message: "Equipment added successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put("/equipment/:id", async (req, res) => {
  const { id } = req.params;

  const { name, type, total_qty, available_qty, location, description, image_url, department_id } = req.body;
  try {

    await db.execute(
      "UPDATE equipment SET name=?, type=?, total_qty=?, available_qty=?, location=?, description=?, image_url=?, department_id=? WHERE id=?",
      [name, type, total_qty, available_qty, location, description, image_url, department_id, id]
    );
    res.json({ message: "Equipment updated successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete("/equipment/:id", async (req, res) => {
  const { id } = req.params;
  try {
   
    await db.execute("DELETE FROM equipment_requests WHERE equipment_id=?", [id]);

    await db.execute("DELETE FROM equipment WHERE id=?", [id]);
    
    res.json({ message: "Equipment deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;