const express = require("express");
const router = express.Router();
const config = require("../config/env.config");

/**
 * @openapi
 * /health:
 *   get:
 *     summary: Health check de la API
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Estado de la API
 */
router.get("/", (req, res) => {
  res.status(200).json({
    status: "success",
    environment: config.nodeEnv,
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
