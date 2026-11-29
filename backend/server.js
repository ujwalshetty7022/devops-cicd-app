const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth");

require("./database");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("frontend"));

app.use("/api/auth", authRoutes);

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`✅ Server Running on Port ${PORT}`);
});