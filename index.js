const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
const { Low, JSONFile } = require("lowdb");

dotenv.config();

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static("public"));

// Database setup
const adapter = new JSONFile("db.json");
const db = new Low(adapter, { users: [] });
async function initDB() {
  await db.read();
  db.data ||= { users: [] };
  await db.write();
}
initDB();

// REGISTER
app.post("/register", async (req, res) => {
  const { name, email, password } = req.body;

  const existing = db.data.users.find((u) => u.email === email);
  if (existing) {
    return res.status(400).json({ message: "User already exists" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  db.data.users.push({ name, email, password: hashedPassword, balance: 0 });
  await db.write();

  res.json({ message: "Registration successful!" });
});

// LOGIN
app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = db.data.users.find((u) => u.email === email);
  if (!user) return res.status(400).json({ message: "Invalid email or password" });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(400).json({ message: "Invalid email or password" });

  const token = jwt.sign({ email: user.email }, process.env.JWT_SECRET, { expiresIn: "1h" });
  res.json({ token });
});

// PROFILE (protected)
app.get("/profile", (req, res) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.replace("Bearer ", "");
  if (!token) return res.status(401).json({ message: "No token provided" });

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) return res.status(403).json({ message: "Invalid token" });

    const user = db.data.users.find((u) => u.email === decoded.email);
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({ name: user.name, email: user.email, balance: user.balance });
  });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Wisdom Wins running on http://localhost:${PORT}`));
