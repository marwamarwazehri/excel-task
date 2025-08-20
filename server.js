const express = require("express");
const bodyParser = require("body-parser");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(bodyParser.json());

const CSV_FILE = path.join(__dirname, "users.csv");
const CSV_HEADER = "id,name,email";

// Ensure CSV file exists with header
if (!fs.existsSync(CSV_FILE)) {
  fs.writeFileSync(CSV_FILE, CSV_HEADER + "\n");
}

// Function to read all users from CSV
function readUsers() {
  const data = fs.readFileSync(CSV_FILE, "utf8").trim();
  const lines = data.split("\n").slice(1); // skip header
  return lines
    .filter(line => line.trim() !== "")
    .map(line => {
      const [id, name, email] = line.split(",");
      return { id: Number(id), name, email };
    });
}

// Function to get the next unique ID
function getNextId(users) {
  if (users.length === 0) return 1;
  return users[users.length - 1].id + 1;
}

// Add a new user
app.post("/users", (req, res) => {
  const users = readUsers();
  const newUser = {
    id: getNextId(users),
    name: req.body.name || "",
    email: req.body.email || "",
  };

  const line = `${newUser.id},${newUser.name},${newUser.email}`;
  fs.appendFileSync(CSV_FILE, line + "\n");

  res.status(201).json(newUser); 
});

// Get all users
app.get("/users", (req, res) => {
  res.json(readUsers());
});

// Get user by ID
app.get("/users/:id", (req, res) => {
  const userId = Number(req.params.id);
  const user = readUsers().find(u => u.id === userId);
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json(user);
});

// Start server
app.listen(3000, () => console.log("Server running on http://localhost:3000"));
