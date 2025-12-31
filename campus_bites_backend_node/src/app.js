const express = require("express");
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const getRoutes = require("./routes/getRoutes");
const authMiddleware = require("./middleware/authMiddleware");
const placeOrderRoutes = require("./routes/placeOrderRoutes");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/auth", authRoutes);
app.use("/api/admin",authMiddleware, adminRoutes);
app.use("/api/get", getRoutes);
app.use("/api/place_order", placeOrderRoutes);
app.get("/", (req, res) => {
  res.send("Campus Bites API running");
});

module.exports = app;
