const healthRepository = require("../repositories/health.repository");
const config = require("../config/env.config");

class HealthService {
  getHealth() {
    const dbConnected = healthRepository.isDatabaseConnected();
    const httpStatus = dbConnected ? 200 : 503;

    return {
      httpStatus,
      body: {
        status: dbConnected ? "success" : "error",
        environment: config.nodeEnv,
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
        database: dbConnected ? "connected" : "disconnected",
      },
    };
  }
}

module.exports = new HealthService();
