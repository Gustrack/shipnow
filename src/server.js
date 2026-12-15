const mongoose = require("mongoose");
const config = require("./config/env.config");
const logger = require("./config/logger");
const app = require("./app");

let server;

async function start() {
  try {
    await mongoose.connect(config.mongoUri);
    logger.info(`Conexión a MongoDB establecida (${config.nodeEnv})`);

    server = app.listen(config.port, () => {
      logger.info(`Servidor ShipNow escuchando en el puerto ${config.port}`);
    });
  } catch (error) {
    logger.fatal(`Error fatal al iniciar el servidor: ${error.message}`);
    process.exit(1);
  }
}

async function shutdown(signal) {
  logger.info(`Señal ${signal} recibida. Cerrando servidor...`);
  try {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
      logger.info("Servidor HTTP cerrado.");
    }
    await mongoose.connection.close();
    logger.info("Conexión a MongoDB cerrada.");
    process.exit(0);
  } catch (error) {
    logger.error(`Error durante el shutdown: ${error.message}`);
    process.exit(1);
  }
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

start();
