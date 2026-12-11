const http = require("http");
require("dotenv").config();

const app = require("./app");
const { sequelize } = require("./models");
const { initSockets } = require("./sockets");
const { startReminderJobs } = require("./jobs/reminderJobs");

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    await sequelize.authenticate();
    console.log(`Database connection established (${sequelize.getDialect()}).`);

    // Plain sync() only creates tables that don't exist yet - it never drops
    // or rebuilds existing tables, so restarting the server never wipes data.
    // Set FORCE_SYNC=true only when you intentionally want to reset the DB
    // (this drops and recreates every table). For schema *changes* in a real
    // deployment, use proper Sequelize migrations instead of sync({alter}).
    await sequelize.sync({ force: process.env.FORCE_SYNC === "true" });
    console.log("Database models synchronized.");

    const server = http.createServer(app);
    initSockets(server);
    startReminderJobs();

    server.listen(PORT, () => {
      console.log(`PawNest API server running on port ${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
}

if (!process.env.VERCEL) {
  start();
}

module.exports = app;
