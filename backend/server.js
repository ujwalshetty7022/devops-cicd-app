
const express = require("express");
const cors = require("cors");
const path = require("path");

const authRoutes = require("./routes/auth");

require("./database");

const app = express();

app.use(cors());
app.use(express.json());

// Serve frontend static files
const frontendPath = path.join(__dirname, "../frontend");

app.use(express.static(frontendPath));

// Serve home.html when accessing the root URL
app.get("/", (req, res) => {
  res.sendFile(path.join(frontendPath, "home.html"));
});

// Authentication APIs
app.use("/api/auth", authRoutes);

// Health check endpoint for Jenkins
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    message: "Application is running"
  });
});

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server Running on Port ${PORT}`);
});
