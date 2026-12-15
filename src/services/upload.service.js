const uploadRepository = require("../repositories/upload.repository");
const AppError = require("../utils/AppError");
const { ERROR_CODES } = require("../constants/errors.constants");
const logger = require("../config/logger");
const fs = require("fs");

const VALID_DOC_TYPES = ["DNI", "LICENCIA", "PASAPORTE"];

function safeUnlink(filePath) {
  if (filePath && fs.existsSync(filePath)) fs.unlinkSync(filePath);
}

function buildFileData(file, documentType) {
  return {
    originalName: file.originalname,
    filename: file.filename,
    path: file.path,
    mimetype: file.mimetype,
    size: file.size,
    documentType,
  };
}

class UploadService {
  async uploadUserDocument(userId, file, documentType) {
    if (!file) throw new AppError(ERROR_CODES.FILE_REQUIRED);

    if (!VALID_DOC_TYPES.includes(documentType)) {
      safeUnlink(file.path);
      throw new AppError(ERROR_CODES.INVALID_DOCUMENT_TYPE);
    }

    const user = await uploadRepository.findUserById(userId);
    if (!user) {
      safeUnlink(file.path);
      throw new AppError(ERROR_CODES.USER_NOT_FOUND);
    }

    try {
      const fileData = buildFileData(file, documentType);
      user.documents.push(fileData);
      await uploadRepository.saveUser(user);
      logger.info(
        `Documento ${file.originalname} subido para usuario ${userId}`,
      );
      return { user, file: fileData };
    } catch (error) {
      safeUnlink(file.path);
      logger.error(`Fallo al subir documento: ${error.message}`);
      throw new AppError(ERROR_CODES.UPLOAD_ERROR);
    }
  }

  async uploadOrderReceipt(orderId, file) {
    if (!file) throw new AppError(ERROR_CODES.FILE_REQUIRED);

    const order = await uploadRepository.findOrderById(orderId);
    if (!order) {
      safeUnlink(file.path);
      throw new AppError(ERROR_CODES.ORDER_NOT_FOUND);
    }

    try {
      const fileData = buildFileData(file, "RECEIPT");
      order.documents.push(fileData);
      await uploadRepository.saveOrder(order);
      logger.info(
        `Comprobante ${file.originalname} subido para pedido ${orderId}`,
      );
      return { order, file: fileData };
    } catch (error) {
      safeUnlink(file.path);
      logger.error(`Fallo al subir comprobante: ${error.message}`);
      throw new AppError(ERROR_CODES.UPLOAD_ERROR);
    }
  }

  async uploadDeliveryReceipt(deliveryId, file) {
    if (!file) throw new AppError(ERROR_CODES.FILE_REQUIRED);

    const delivery = await uploadRepository.findDeliveryById(deliveryId);
    if (!delivery) {
      safeUnlink(file.path);
      throw new AppError(ERROR_CODES.DELIVERY_NOT_FOUND);
    }

    try {
      const fileData = buildFileData(file, "RECEIPT");
      delivery.documents.push(fileData);
      await uploadRepository.saveDelivery(delivery);
      logger.info(
        `Comprobante ${file.originalname} subido para entrega ${deliveryId}`,
      );
      return { delivery, file: fileData };
    } catch (error) {
      safeUnlink(file.path);
      logger.error(`Fallo al subir comprobante de entrega: ${error.message}`);
      throw new AppError(ERROR_CODES.UPLOAD_ERROR);
    }
  }
}

module.exports = new UploadService();
