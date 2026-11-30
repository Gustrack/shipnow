const deliveryService = require("../services/delivery.service");

class DeliveryController {
  async getAll(req, res, next) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const result = await deliveryService.getAll({ page, limit });
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const delivery = await deliveryService.getById(req.params.id);
      res.status(200).json({ data: delivery });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new DeliveryController();
