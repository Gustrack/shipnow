const healthService = require("../services/health.service");

class HealthController {
  getHealth(req, res) {
    const health = healthService.getHealth();
    res.status(health.httpStatus).json(health.body);
  }
}

module.exports = new HealthController();
