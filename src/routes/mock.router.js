const express = require("express");
const mockController = require("../controllers/mock.controller");
const router = express.Router();

/**
 * @openapi
 * /mocks/users:
 *   get:
 *     summary: Generar usuarios simulados
 *     tags: [Mocks]
 *     parameters:
 *       - in: query
 *         name: qty
 *         schema:
 *           type: integer
 *           default: 10
 *           minimum: 1
 *         description: Cantidad de usuarios a generar (mezcla roles USER y COURIER)
 *     responses:
 *       200:
 *         description: Lista de usuarios simulados
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/User'
 *       400:
 *         description: Cantidad inválida
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get("/users", mockController.getMockUsers);

/**
 * @openapi
 * /mocks/couriers:
 *   get:
 *     summary: Generar repartidores simulados
 *     tags: [Mocks]
 *     parameters:
 *       - in: query
 *         name: qty
 *         schema:
 *           type: integer
 *           default: 10
 *           minimum: 1
 *         description: Cantidad de repartidores a generar
 *     responses:
 *       200:
 *         description: Lista de repartidores simulados
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/User'
 *       400:
 *         description: Cantidad inválida
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get("/couriers", mockController.getMockCouriers);

/**
 * @openapi
 * /mocks/products:
 *   get:
 *     summary: Generar productos simulados
 *     tags: [Mocks]
 *     parameters:
 *       - in: query
 *         name: qty
 *         schema:
 *           type: integer
 *           default: 10
 *           minimum: 1
 *         description: Cantidad de productos a generar
 *     responses:
 *       200:
 *         description: Lista de productos simulados
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Product'
 *       400:
 *         description: Cantidad inválida
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get("/products", mockController.getMockProducts);

/**
 * @openapi
 * /mocks/orders:
 *   get:
 *     summary: Generar pedidos simulados
 *     tags: [Mocks]
 *     parameters:
 *       - in: query
 *         name: qty
 *         schema:
 *           type: integer
 *           default: 10
 *           minimum: 1
 *         description: Cantidad de pedidos a generar
 *     responses:
 *       200:
 *         description: Lista de pedidos simulados
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Order'
 *       400:
 *         description: Cantidad inválida
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get("/orders", mockController.getMockOrders);

/**
 * @openapi
 * /mocks/deliveries:
 *   get:
 *     summary: Generar entregas simuladas
 *     tags: [Mocks]
 *     parameters:
 *       - in: query
 *         name: qty
 *         schema:
 *           type: integer
 *           default: 10
 *           minimum: 1
 *         description: Cantidad de entregas a generar
 *     responses:
 *       200:
 *         description: Lista de entregas simuladas
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Delivery'
 *       400:
 *         description: Cantidad inválida
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get("/deliveries", mockController.getMockDeliveries);

/**
 * @openapi
 * /mocks/seed:
 *   post:
 *     summary: Insertar datos de prueba en MongoDB
 *     tags: [Mocks]
 *     parameters:
 *       - in: query
 *         name: qty
 *         schema:
 *           type: integer
 *           default: 10
 *           minimum: 1
 *         description: Cantidad de registros de cada tipo a insertar
 *     responses:
 *       201:
 *         description: Datos insertados correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Datos insertados
 *                 insertados:
 *                   type: object
 *                   properties:
 *                     users:
 *                       type: integer
 *                       example: 10
 *                     products:
 *                       type: integer
 *                       example: 10
 *                     orders:
 *                       type: integer
 *                       example: 10
 *                     deliveries:
 *                       type: integer
 *                       example: 10
 *       400:
 *         description: Cantidad inválida
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post("/seed", mockController.seedData);

module.exports = router;
