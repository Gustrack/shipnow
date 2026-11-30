const User = require("../models/user.model");

class UserRepository {
  async findAll({ role, page = 1, limit = 10 } = {}) {
    const filter = role ? { role } : {};
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find(filter).select("-__v").skip(skip).limit(limit).lean(),
      User.countDocuments(filter),
    ]);

    const pages = Math.ceil(total / limit);
    return { data: users, total, page, pages };
  }

  async findById(id) {
    return User.findById(id).select("-__v").lean();
  }

  async findByEmail(email) {
    return User.findOne({ email: email.toLowerCase() }).select("-__v").lean();
  }

  async create(data) {
    const user = await User.create(data);
    return user.toObject({ versionKey: false });
  }
}

module.exports = new UserRepository();
