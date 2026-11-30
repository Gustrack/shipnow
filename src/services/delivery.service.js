const deliveryRepository = require("../repositories/delivery.repository");
const AppError = require("../utils/AppError");
const { ERROR_CODES } = require("../constants/errors.constants");

class DeliveryService {
  async getAll({ page = 1, limit = 10 } = {}) {
    return deliveryRepository.findAll({ page, limit });
  }

  async getById(id) {
    const delivery = await deliveryRepository.findById(id);
    if (!delivery) {
      throw new AppError(ERROR_CODES.DELIVERY_NOT_FOUND);
    }
    return delivery;
  }
}

module.exports = new DeliveryService();
