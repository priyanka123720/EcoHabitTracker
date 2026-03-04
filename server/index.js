const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

// Connect Database
connectDB();

// Middleware
app.use(cors());
app.use(express.json());

// ✅ VERY IMPORTANT — User Routes
app.use("/api/users", require("./routes/userRoutes"));

// Test Route
app.get("/", (req, res) => {
  res.send("EcoTrack Backend Running");
});

// Start Server
app.listen(5000, () => {
  console.log("Server running on port 5000");
});