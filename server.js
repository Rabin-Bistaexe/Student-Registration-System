
const express = require("express");
const pool = require("./config/db");

const app = express();

app.use(express.static("public"));
app.use(express.json());

// Test database connection
app.get("/test-db", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");

        res.json({
            message: "PostgreSQL connected successfully!",
            time: result.rows[0].now
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Database connection failed"
        });
    }
});

// Register a new student
app.post("/api/students", async (req, res) => {
    try {
        const full_name = req.body.full_name?.trim();
        const email = req.body.email?.trim();

        if (!full_name || !email) {
            return res.status(400).json({
                message: "Name and email are required"
            });
        }

        if (full_name.length < 2) {
            return res.status(400).json({
                message: "Name must be at least 2 characters long"
            });
        }

        if (full_name.length > 100) {
            return res.status(400).json({
                message: "Name cannot exceed 100 characters"
            });
        }

        const nameRegex = /^[a-zA-Z\s]+$/;

        if (!nameRegex.test(full_name)) {
            return res.status(400).json({
                message: "Name can only contain letters and spaces"
            });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            return res.status(400).json({
                message: "Please enter a valid email address"
            });
        }

        const result = await pool.query(
            `INSERT INTO students (full_name, email)
             VALUES ($1, $2)
             RETURNING *`,
            [full_name, email]
        );

        res.status(201).json({
            message: "Student registered successfully!",
            student: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        if (error.code === "23505") {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        res.status(500).json({
            message: "Failed to register student"
        });
    }
});

// Get all students
app.get("/api/students", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM students ORDER BY student_id DESC"
        );

        res.json(result.rows);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch students"
        });
    }
});

// Handle invalid JSON
app.use((error, req, res, next) => {
    if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
        return res.status(400).json({
            message: "Invalid JSON format"
        });
    }

    next(error);
});

// Update student
app.put("/api/students/:id", async (req, res) => {
    try {
        const student_id = req.params.id;

        // Validate student ID
        if (!/^\d+$/.test(student_id) || Number(student_id) <= 0) {
            return res.status(400).json({
                message: "Invalid student ID"
            });
        }

        const full_name = req.body.full_name?.trim();
        const email = req.body.email?.trim();

        if (!full_name || !email) {
            return res.status(400).json({
                message: "Name and email are required"
            });
        }

        const nameRegex = /^[a-zA-Z\s]+$/;

        if (!nameRegex.test(full_name)) {
            return res.status(400).json({
                message: "Name can only contain letters and spaces"
            });
        }

        if (full_name.length < 2 || full_name.length > 100) {
            return res.status(400).json({
                message: "Name must be between 2 and 100 characters"
            });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            return res.status(400).json({
                message: "Please enter a valid email address"
            });
        }

        const result = await pool.query(
            `UPDATE students
             SET full_name = $1, email = $2
             WHERE student_id = $3
             RETURNING *`,
            [full_name, email, student_id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.json({
            message: "Student updated successfully!",
            student: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        if (error.code === "23505") {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        res.status(500).json({
            message: "Failed to update student"
        });
    }
});

// Delete student
app.delete("/api/students/:id", async (req, res) => {
    try {
        const student_id = req.params.id;

        // Validate student ID
        if (!/^\d+$/.test(student_id) || Number(student_id) <= 0) {
            return res.status(400).json({
                message: "Invalid student ID"
            });
        }

        const result = await pool.query(
            "DELETE FROM students WHERE student_id = $1 RETURNING *",
            [student_id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.json({
            message: "Student deleted successfully!",
            student: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to delete student"
        });
    }
});

// Start server
app.listen(3000, () => {
    console.log("Server running on port 3000");
});
