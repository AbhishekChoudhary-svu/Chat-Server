const express = require("express");

const connectDB = require("./config/database");

const corsMiddleware = require("./middleware/cors");
const rateLimiter = require("./middleware/rateLimiter");

const leaderboardRoutes = require("./routes/leaderboardRoutes");
const playerRoutes = require("./routes/playerRoutes");
const roomRoutes = require("./routes/roomRoutes");

const app = express();

connectDB();

app.use(express.json());

app.use(corsMiddleware);

app.use("/api", rateLimiter);

app.use("/api", leaderboardRoutes);
app.use("/api", playerRoutes);
app.use("/api", roomRoutes);

const healthRoutes =
require("./routes/healthRoutes");

app.use("/api", healthRoutes);

module.exports = app;