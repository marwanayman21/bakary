const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database(':memory:'); // Using memory for testbed simplicity

db.serialize(() => {
    // Create Users table
    db.run("CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, password TEXT, role TEXT)");
    db.run("INSERT INTO users (username, password, role) VALUES ('admin', 'admin123', 'admin')");
    db.run("INSERT INTO users (username, password, role) VALUES ('bakery_staff', 'bread_is_life', 'staff')");
    db.run("INSERT INTO users (username, password, role) VALUES ('user1', 'password', 'user')");

    // Create Reviews table (for Stored XSS)
    db.run("CREATE TABLE reviews (id INTEGER PRIMARY KEY, name TEXT, comment TEXT)");
    db.run("INSERT INTO reviews (name, comment) VALUES ('Karim', 'Great bakery! The bread is amazing.')");
    db.run("INSERT INTO reviews (name, comment) VALUES ('Sarah', 'I love the cookies here.')");

    // Create Products table
    db.run("CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, description TEXT, price REAL)");
    db.run("INSERT INTO products (name, description, price) VALUES ('Sourdough', 'Authentic sourdough bread.', 5.99)");
    db.run("INSERT INTO products (name, description, price) VALUES ('Chocolate Cookie', 'Huge chunks of chocolate.', 2.50)");
});

module.exports = db;
