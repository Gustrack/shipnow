const User = require("../models/user.model");
const AppError = require("../utils/AppError");
const { ERROR_CODES } = require("../constants/errors.constants");
const logger = require("../config/logger");
const fs = require("fs");

class UploadService {
  async uploadUserDocument(userId, file, documentType) {
    if (!file) {
      throw new AppError(ERROR_CODES.FILE_REQUIRED);
    }

    const validDocTypes = ["DNI", "LICENCIA", "PASAPORTE"];
    if (!validDocTypes.includes(documentType)) {
      if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
      throw new AppError(ERROR_CODES.INVALID_DOCUMENT_TYPE);
    }

    const user = await User.findById(userId);
    if (!user) {
      if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
      throw new AppError(ERROR_CODES.USER_NOT_FOUND);
    }

    try {
      const fileData = {
        originalName: file.originalname,
        filename: file.filename,
        path: file.path,
        mimetype: file.mimetype,
        size: file.size,
        documentType: documentType,
      };

      user.documents.push(fileData);
      await user.save();

      logger.info(
        `Documento ${file.originalname} subido exitosamente para el usuario ${userId}`,
      );
      return { user, file: fileData };
    } catch (error) {
      if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
      logger.error(`Fallo al subir documento: ${error.message}`);
      throw new AppError(ERROR_CODES.UPLOAD_ERROR);
    }
  }

  async uploadOrderReceipt(orderId, file) {
    if (!file) {
      throw new AppError(ERROR_CODES.FILE_REQUIRED);
    }

    // Verificar que el pedido exista
    const Order = require("../models/order.model");
    const order = await Order.findById(orderId);
    if (!order) {
      throw new AppError(ERROR_CODES.ORDER_NOT_FOUND);
    }

    try {
      // Guardamos los metadatos en el pedido (asumiendo que el modelo tiene un array documents)
      const fileData = {
        originalName: file.originalname,
        filename: file.filename,
        path: file.path,
        mimetype: file.mimetype,
        size: file.size,
        documentType: "RECEIPT", // Tipo de documento para comprobantes
      };

      // Si el modelo Order no tiene el array documents, podés crear uno nuevo o usar otro campo.
      // Por simplicidad, lo guardamos en el array documents del pedido.
      order.documents = order.documents || [];
      order.documents.push(fileData);
      await order.save();

      logger.info(
        `Comprobante ${file.originalname} subido para el pedido ${orderId}`,
      );
      return { order, file: fileData };
    } catch (error) {
      // Si falla el guardado en la BD, borramos el archivo del disco
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
      logger.error(`Fallo al subir comprobante: ${error.message}`);
      throw new AppError(ERROR_CODES.UPLOAD_ERROR);
    }
  }
}

module.exports = new UploadService();
