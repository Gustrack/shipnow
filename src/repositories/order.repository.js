const Order = require("../models/order.model");

class OrderRepository {
  async findAll({ page = 1, limit = 10 } = {}) {
    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      Order.find()
        .populate("user")
        .select("-__v")
        .skip(skip)
        .limit(limit)
        .lean(),
      Order.countDocuments(),
    ]);

    const pages = Math.ceil(total / limit);
    return { data: orders, total, page, pages };
  }
  async findById(id) {
    return Order.findById(id).populate("user").select("-__v").lean();
  }
  async create(data) {
    const order = await Order.create(data);
    return order.toObject({ versionKey: false });
  }
  async updateStatus(id, status) {
    return Order.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true },
    )
      .select("-__v")
      .lean();
  }
}

module.exports = new OrderRepository();
