const Delivery = require("../models/delivery.model");

class DeliveryRepository {
  async findAll({ page = 1, limit = 10 } = {}) {
    const skip = (page - 1) * limit;

    const [deliveries, total] = await Promise.all([
      Delivery.find()
        .populate("order")
        .populate("courier")
        .select("-__v")
        .skip(skip)
        .limit(limit)
        .lean(),
      Delivery.countDocuments(),
    ]);

    const pages = Math.ceil(total / limit);
    return { data: deliveries, total, page, pages };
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
