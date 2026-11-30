const Product = require("../models/product.model");

class ProductRepository {
  async findAll({ includeOutOfStock = false, page = 1, limit = 10 } = {}) {
    const filter = includeOutOfStock ? {} : { stock: { $gt: 0 } };
    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
      Product.find(filter).select("-__v").skip(skip).limit(limit).lean(),
      Product.countDocuments(filter),
    ]);

    const pages = Math.ceil(total / limit);
    return { data: products, total, page, pages };
  }

  async findById(id) {
    return Product.findById(id).select("-__v").lean();
  }

  async create(data) {
    const product = await Product.create(data);
    return product.toObject({ versionKey: false });
  }

  async updateById(id, data) {
    return Product.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    })
      .select("-__v")
      .lean();
  }

  async deleteById(id) {
    return Product.findByIdAndDelete(id).lean();
  }
}

module.exports = new ProductRepository();
