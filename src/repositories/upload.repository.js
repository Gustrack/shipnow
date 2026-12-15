const User = require("../models/user.model");
const Order = require("../models/order.model");
const Delivery = require("../models/delivery.model");

class UploadRepository {
  async findUserById(id) {
    return User.findById(id);
  }

  async findOrderById(id) {
    return Order.findById(id);
  }

  async findDeliveryById(id) {
    return Delivery.findById(id);
  }

  async saveUser(user) {
    return user.save();
  }

  async saveOrder(order) {
    return order.save();
  }

  async saveDelivery(delivery) {
    return delivery.save();
  }
}

module.exports = new UploadRepository();
