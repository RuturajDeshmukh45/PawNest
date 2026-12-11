const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const path = require("path");
require("dotenv").config();

const routes = require("./routes");
const { notFound, errorHandler } = require("./middleware/errorHandler");
const upload = require("./middleware/upload");

const app = express();
app.set("trust proxy", 1);

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(
  cors({
    origin: process.env.CLIENT_URL || "*",
    credentials: true,
  })
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== "test") app.use(morgan("dev"));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use("/api", limiter);

app.use("/uploads", express.static(upload.uploadDir));

app.get("/", (req, res) => {
  res.json({ success: true, message: "Welcome to the PawNest API." });
});

app.use("/api", routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
