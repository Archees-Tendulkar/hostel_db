const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();

app.use(cors());
app.use(express.json());

const pool = new Pool({
    user: "postgres",
    host: "127.0.0.1",
    database: "hostel_db",
    password: "admin123",
    port: 5432
});

pool.connect()
    .then(() => console.log("Connected to PostgreSQL"))
    .catch(err => console.log("Database connection error:", err.message));

app.get("/dashboard", async (req, res) => {
    try {
        const students = await pool.query("SELECT COUNT(*) FROM student");
        const hostels = await pool.query("SELECT COUNT(*) FROM hostel");
        const rooms = await pool.query("SELECT COUNT(*) FROM room");
        const activeAllocations = await pool.query("SELECT COUNT(*) FROM allocation WHERE status = 'Active'");
        const pendingComplaints = await pool.query("SELECT COUNT(*) FROM complaint WHERE status = 'Pending'");

        res.json({
            students: students.rows[0].count,
            hostels: hostels.rows[0].count,
            rooms: rooms.rows[0].count,
            activeAllocations: activeAllocations.rows[0].count,
            pendingComplaints: pendingComplaints.rows[0].count
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.get("/students", async (req, res) => {
    const search = req.query.search || "";
    try {
        let result;
        if (search.trim() === "") {
            result = await pool.query("SELECT * FROM student ORDER BY student_id ASC");
        } else {
            result = await pool.query(
                `SELECT * FROM student
                 WHERE name ILIKE $1 OR department ILIKE $1 OR phone ILIKE $1
                 ORDER BY student_id ASC`,
                [`%${search}%`]
            );
        }
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.post("/students", async (req, res) => {
    const { name, gender, department, year, phone } = req.body;
    try {
        const result = await pool.query(
            "INSERT INTO student (name, gender, department, year, phone) VALUES ($1, $2, $3, $4, $5) RETURNING *",
            [name, gender, department, year, phone]
        );
        res.json({ message: "Student added successfully", student: result.rows[0] });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.put("/students/:id", async (req, res) => {
    const { id } = req.params;
    const { name, gender, department, year, phone } = req.body;
    try {
        const result = await pool.query(
            `UPDATE student
             SET name=$1, gender=$2, department=$3, year=$4, phone=$5
             WHERE student_id=$6
             RETURNING *`,
            [name, gender, department, year, phone, id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Student not found" });
        }
        res.json({ message: "Student updated successfully", student: result.rows[0] });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.delete("/students/:id", async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query("DELETE FROM student WHERE student_id = $1 RETURNING *", [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Student not found" });
        }
        res.json({ message: "Student deleted successfully" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.get("/hostels", async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM hostel ORDER BY hostel_id ASC");
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.post("/hostels", async (req, res) => {
    const { hostel_name, hostel_type, location } = req.body;
    try {
        const result = await pool.query(
            "INSERT INTO hostel (hostel_name, hostel_type, location) VALUES ($1, $2, $3) RETURNING *",
            [hostel_name, hostel_type, location]
        );
        res.json({ message: "Hostel added successfully", hostel: result.rows[0] });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.delete("/hostels/:id", async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query("DELETE FROM hostel WHERE hostel_id = $1 RETURNING *", [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Hostel not found" });
        }
        res.json({ message: "Hostel deleted successfully" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.get("/rooms", async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT r.room_id, r.room_number, r.capacity, r.floor, r.hostel_id, h.hostel_name, h.hostel_type,
            COALESCE(COUNT(a.allocation_id) FILTER (WHERE a.status='Active'), 0) AS occupied
             FROM room r
             JOIN hostel h ON r.hostel_id = h.hostel_id
             LEFT JOIN allocation a ON r.room_id = a.room_id
             GROUP BY r.room_id, h.hostel_name, h.hostel_type
             ORDER BY r.room_id ASC`
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.post("/rooms", async (req, res) => {
    const { room_number, capacity, floor, hostel_id } = req.body;
    try {
        const result = await pool.query(
            "INSERT INTO room (room_number, capacity, floor, hostel_id) VALUES ($1, $2, $3, $4) RETURNING *",
            [room_number, capacity, floor, hostel_id]
        );
        res.json({ message: "Room added successfully", room: result.rows[0] });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.delete("/rooms/:id", async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query("DELETE FROM room WHERE room_id = $1 RETURNING *", [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Room not found" });
        }
        res.json({ message: "Room deleted successfully" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.get("/allocations", async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT a.*, s.name AS student_name, r.room_number, h.hostel_name
             FROM allocation a
             JOIN student s ON a.student_id = s.student_id
             JOIN room r ON a.room_id = r.room_id
             JOIN hostel h ON r.hostel_id = h.hostel_id
             ORDER BY a.allocation_id ASC`
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.post("/allocations", async (req, res) => {
    const { allocation_date, academic_year, student_id, room_id } = req.body;

    try {
        const activeStudent = await pool.query(
            "SELECT * FROM allocation WHERE student_id = $1 AND status = 'Active'",
            [student_id]
        );

        if (activeStudent.rows.length > 0) {
            return res.status(400).json({ message: "Student already has an active room allocation" });
        }

        const studentData = await pool.query(
            "SELECT gender FROM student WHERE student_id = $1",
            [student_id]
        );

        if (studentData.rows.length === 0) {
            return res.status(404).json({ message: "Student not found" });
        }

        const roomData = await pool.query(
            `SELECT r.capacity, h.hostel_type
             FROM room r
             JOIN hostel h ON r.hostel_id = h.hostel_id
             WHERE r.room_id = $1`,
            [room_id]
        );

        if (roomData.rows.length === 0) {
            return res.status(404).json({ message: "Room not found" });
        }

        const occupiedData = await pool.query(
            "SELECT COUNT(*) FROM allocation WHERE room_id = $1 AND status = 'Active'",
            [room_id]
        );

        const gender = studentData.rows[0].gender;
        const hostelType = roomData.rows[0].hostel_type;
        const capacity = parseInt(roomData.rows[0].capacity);
        const occupied = parseInt(occupiedData.rows[0].count);

        if ((gender === "Male" && hostelType !== "Boys") || (gender === "Female" && hostelType !== "Girls")) {
            return res.status(400).json({ message: "Gender and hostel type do not match" });
        }

        if (occupied >= capacity) {
            return res.status(400).json({ message: "Room is already full" });
        }

        const result = await pool.query(
            `INSERT INTO allocation (allocation_date, academic_year, status, student_id, room_id)
             VALUES ($1, $2, 'Active', $3, $4)
             RETURNING *`,
            [allocation_date, academic_year, student_id, room_id]
        );

        res.json({ message: "Room allocated successfully", allocation: result.rows[0] });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.put("/allocations/:id/checkout", async (req, res) => {
    const { id } = req.params;
    const { checkout_date } = req.body;

    try {
        const result = await pool.query(
            `UPDATE allocation
             SET status = 'Completed', checkout_date = $1
             WHERE allocation_id = $2 AND status = 'Active'
             RETURNING *`,
            [checkout_date, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Active allocation not found" });
        }

        res.json({ message: "Checkout completed successfully", allocation: result.rows[0] });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.get("/payments", async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT p.*, s.name AS student_name
             FROM payment p
             JOIN student s ON p.student_id = s.student_id
             ORDER BY p.payment_id ASC`
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.post("/payments", async (req, res) => {
    const { amount, payment_date, payment_mode, payment_type, student_id } = req.body;
    try {
        const result = await pool.query(
            `INSERT INTO payment (amount, payment_date, payment_mode, payment_type, student_id)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *`,
            [amount, payment_date, payment_mode, payment_type, student_id]
        );
        res.json({ message: "Payment added successfully", payment: result.rows[0] });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.get("/complaints", async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT c.*, s.name AS student_name, r.room_number
             FROM complaint c
             JOIN student s ON c.student_id = s.student_id
             JOIN room r ON c.room_id = r.room_id
             ORDER BY c.complaint_id ASC`
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.post("/complaints", async (req, res) => {
    const { complaint_date, complaint_type, description, student_id, room_id } = req.body;
    try {
        const result = await pool.query(
            `INSERT INTO complaint (complaint_date, complaint_type, description, status, student_id, room_id)
             VALUES ($1, $2, $3, 'Pending', $4, $5)
             RETURNING *`,
            [complaint_date, complaint_type, description, student_id, room_id]
        );
        res.json({ message: "Complaint added successfully", complaint: result.rows[0] });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.put("/complaints/:id/status", async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    try {
        const result = await pool.query(
            "UPDATE complaint SET status = $1 WHERE complaint_id = $2 RETURNING *",
            [status, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Complaint not found" });
        }

        res.json({ message: "Complaint status updated", complaint: result.rows[0] });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.listen(5000, () => {
    console.log("Server running on http://localhost:5000");
});