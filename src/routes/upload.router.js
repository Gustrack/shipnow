const express = require("express");
const uploadController = require("../controllers/upload.controller");
const {
  upload,
  setUploadFolder,
  handleMulterError,
} = require("../config/multer.config");

const router = express.Router();

/**
 * @openapi
 * /uploads/user-document:
 *   post:
 *     summary: Subir un documento para un usuario
 *     tags: [Uploads]
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [file, userId, documentType]
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: PDF, JPG o PNG (máx 5MB)
 *               userId:
 *                 type: string
 *               documentType:
 *                 type: string
 *                 enum: [DNI, LICENCIA, PASAPORTE]
 *     responses:
 *       200:
 *         description: Documento subido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       400:
 *         description: Archivo faltante, tipo inválido, tamaño excedido o tipo de doc inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Usuario no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post(
  "/user-document",
  setUploadFolder("users"),
  upload.single("file"),
  uploadController.uploadUserDoc,
);

/**
 * @openapi
 * /uploads/order-receipt:
 *   post:
 *     summary: Subir un comprobante para un pedido
 *     tags: [Uploads]
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [file, orderId]
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *               orderId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Comprobante subido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       400:
 *         description: Error de validación
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Pedido no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post(
  "/order-receipt",
  setUploadFolder("receipts"),
  upload.single("file"),
  uploadController.uploadOrderReceipt,
);

/**
 * @openapi
 * /uploads/delivery-receipt:
 *   post:
 *     summary: Subir un comprobante para una entrega
 *     tags: [Uploads]
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [file, deliveryId]
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *               deliveryId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Comprobante subido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       400:
 *         description: Error de validación
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Entrega no encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post(
  "/delivery-receipt",
  setUploadFolder("receipts"),
  upload.single("file"),
  uploadController.uploadDeliveryReceipt,
);

module.exports = router;
