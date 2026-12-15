const uploadService = require("../services/upload.service");

class UploadController {
  async uploadUserDoc(req, res, next) {
    try {
      const { userId, documentType } = req.body;
      const result = await uploadService.uploadUserDocument(
        userId,
        req.file,
        documentType,
      );
      res.status(200).json({
        status: "success",
        message: "Documento cargado correctamente",
        data: result.file,
      });
    } catch (error) {
      next(error);
    }
  }

  async uploadOrderReceipt(req, res, next) {
    try {
      const { orderId } = req.body;
      const result = await uploadService.uploadOrderReceipt(orderId, req.file);
      res.status(200).json({
        status: "success",
        message: "Comprobante cargado correctamente",
        data: result.file,
      });
    } catch (error) {
      next(error);
    }
  }

  async uploadDeliveryReceipt(req, res, next) {
    try {
      const { deliveryId } = req.body;
      const result = await uploadService.uploadDeliveryReceipt(
        deliveryId,
        req.file,
      );
      res.status(200).json({
        status: "success",
        message: "Comprobante de entrega cargado correctamente",
        data: result.file,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new UploadController();
