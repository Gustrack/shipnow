const express = require("express");
const router = express.Router();
const config = require("../config/env.config");
const mongoose = require("mongoose");

/**
 * @openapi
 * /health:
 *   get:
 *     summary: Health check de la API
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Estado de la API y base de datos
 *       503:
 *         description: Base de datos no disponible
 */
router.get("/", (req, res) => {
  const dbStatus =
    mongoose.connection.readyState === 1 ? "connected" : "disconnected";
  const httpStatus = dbStatus === "connected" ? 200 : 503;

  res.status(httpStatus).json({
    status: dbStatus === "connected" ? "success" : "error",
    environment: config.nodeEnv,
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    database: dbStatus,
  });
});

module.exports = router;
