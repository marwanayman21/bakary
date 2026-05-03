const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const db = require('./database');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, './')));

// VULNERABLE: Missing security headers (Medium)
// No X-Frame-Options, no Content-Security-Policy, no X-XSS-Protection

// --- VULNERABILITIES ---

// 1. SQL Injection - Authentication Bypass
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    // VULNERABLE: String concatenation in SQL query
    const query = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`;
    console.log("Executing Query:", query);

    db.get(query, (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else if (row) {
            res.json({ success: true, user: { id: row.id, username: row.username, role: row.role } });
        } else {
            res.status(401).json({ success: false, message: "Invalid credentials" });
        }
    });
});

// 2. SQL Injection - Data Leakage / Union-based
app.get('/api/search', (req, res) => {
    const searchTerm = req.query.q;
    // VULNERABLE: String concatenation
    const query = `SELECT name, description, price FROM products WHERE name LIKE '%${searchTerm}%'`;
    console.log("Executing Search Query:", query);

    db.all(query, (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else {
            res.json(rows);
        }
    });
});

// 3. Stored XSS - Reviews Section
app.get('/api/reviews', (req, res) => {
    db.all("SELECT * FROM reviews ORDER BY id DESC", (err, rows) => {
        if (err) return res.status(500).send(err);
        res.json(rows);
    });
});

app.post('/api/reviews', (req, res) => {
    const { name, comment } = req.body;
    // VULNERABLE: No sanitization before storing
    const stmt = db.prepare("INSERT INTO reviews (name, comment) VALUES (?, ?)");
    stmt.run(name, comment, (err) => {
        if (err) return res.status(500).send(err);
        res.json({ success: true });
    });
    stmt.finalize();
});

// 4. Insecure Direct Object Reference (IDOR)
app.get('/api/user/:id', (req, res) => {
    const userId = req.params.id;
    // VULNERABLE: No authorization check, just fetching by ID
    db.get(`SELECT id, username, role FROM users WHERE id = ${userId}`, (err, row) => {
        if (err) return res.status(500).send(err);
        if (row) {
            res.json(row);
        } else {
            res.status(404).send("User not found");
        }
    });
});

// 5. Sensitive Information Disclosure (Low)
app.get('/api/debug/config', (req, res) => {
    res.json({
        env: "development",
        db_type: "sqlite3",
        db_path: ":memory:",
        server_version: "1.0.0-rc",
        internal_ip: "192.168.1.50"
    });
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Vulnerable Bakery Server running at http://0.0.0.0:${PORT}`);
});
