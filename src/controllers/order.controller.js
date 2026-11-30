const orderService = require("../services/order.service");

class OrderController {
  async getAll(req, res, next) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const orders = await orderService.getAll({ page, limit });
      res.status(200).json({ data: orders });
    } catch (error) {
      next(error);
    }
  }
  async getById(req, res, next) {
    try {
      const order = await orderService.getById(req.params.id);
      res.status(200).json({ data: order });
    } catch (error) {
      next(error);
    }
  }
  async create(req, res, next) {
    try {
      const order = await orderService.create(req.body);
      res.status(201).json({ data: order });
    } catch (error) {
      next(error);
    }
  }
  async updateStatus(req, res, next) {
    try {
      const order = await orderService.updateStatus(
        req.params.id,
        req.body.status,
      );
      res.status(200).json({ data: order });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new OrderController();
