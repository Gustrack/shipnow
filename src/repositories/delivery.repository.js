const Delivery = require("../models/delivery.model");

class DeliveryRepository {
  async findAll({ page = 1, limit = 10 } = {}) {
    const skip = (page - 1) * limit;
    return Delivery.find()
      .populate("order")
      .populate("courier")
      .select("-__v")
      .skip(skip)
      .limit(limit)
      .lean();
  }

  async findById(id) {
    return Delivery.findById(id)
      .populate("order")
      .populate("courier")
      .select("-__v")
      .lean();
  }
}

module.exports = new DeliveryRepository();
