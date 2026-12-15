const mongoose = require("mongoose");

class HealthRepository {
  isDatabaseConnected() {
    return mongoose.connection.readyState === 1;
  }
}

module.exports = new HealthRepository();
