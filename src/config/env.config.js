const path = require("path");
const fs = require("fs");

if (process.env.NODE_ENV === "test") {
  const testEnvPath = path.resolve(__dirname, "../../.env.test");
  const examplePath = path.resolve(__dirname, "../../.env.test.example");

  if (fs.existsSync(testEnvPath)) {
    require("dotenv").config({ path: testEnvPath });
  } else if (fs.existsSync(examplePath)) {
    require("dotenv").config({ path: examplePath });
  } else {
    // Fallback mínimo si no existe ni .env.test ni .env.test.example
    process.env.PORT = process.env.PORT || "3001";
    process.env.MONGODB_URI =
      process.env.MONGODB_URI || "mongodb://localhost:27017/shipnow_test";
    process.env.NODE_ENV = "test";
  }
} else {
  require("dotenv").config();
}

const REQUIRED_ENV = ["PORT", "MONGODB_URI", "NODE_ENV"];

function loadConfig() {
  const missing = REQUIRED_ENV.filter(
    (key) => !process.env[key] || process.env[key].trim() === "",
  );
  if (missing.length > 0) {
    throw new Error(
      `[Config] Faltan variables de entorno requeridas: ${missing.join(", ")}. Revisá tu archivo .env.`,
    );
  }

  const port = Number(process.env.PORT);
  if (!Number.isInteger(port) || port <= 0) {
    throw new Error(
      `[Config] PORT debe ser un número entero positivo. Recibido: '${process.env.PORT}'.`,
    );
  }

  const validEnvs = ["development", "production", "test"];
  if (!validEnvs.includes(process.env.NODE_ENV)) {
    throw new Error(
      `[Config] NODE_ENV debe ser uno de: ${validEnvs.join(", ")}.`,
    );
  }

  return Object.freeze({
    port,
    mongoUri: process.env.MONGODB_URI,
    nodeEnv: process.env.NODE_ENV,
    isProduction: process.env.NODE_ENV === "production",
    logLevel: process.env.LOG_LEVEL || "info",
    jwtSecret: process.env.JWT_SECRET || null,
  });
}

const config = loadConfig();
module.exports = config;
