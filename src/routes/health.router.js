const express = require("express");
const healthController = require("../controllers/health.controller");
const router = express.Router();

/**
 * @openapi
 * /health:
 *   get:
 *     summary: Health check de la API
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Estado de la API y base de datos
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status: { type: string, example: success }
 *                 environment: { type: string, example: development }
 *                 uptime: { type: number, example: 12.34 }
 *                 timestamp: { type: string, format: date-time }
 *                 database: { type: string, example: connected }
 *       503:
 *         description: Base de datos no disponible
 */
router.get("/", healthController.getHealth);

module.exports = router;
