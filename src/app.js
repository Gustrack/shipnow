const express = require("express");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./docs/swagger");
const config = require("./config/env.config");

// Routers
const productRouter = require("./routes/product.router");
const userRouter = require("./routes/user.router");
const mockRouter = require("./routes/mock.router");
const loggerRouter = require("./routes/logger.router");
const uploadRouter = require("./routes/upload.router");
const orderRouter = require("./routes/order.router");
const deliveryRouter = require("./routes/delivery.router");
const healthRouter = require("./routes/health.router");

const errorHandler = require("./middlewares/errorHandler");
const logger = require("./config/logger");
const AppError = require("./utils/AppError");
const { ERROR_CODES } = require("./constants/errors.constants");

const app = express();
app.use(express.json());

// Middleware de logs HTTP
app.use((req, res, next) => {
  logger.http(`Petición entrante: ${req.method} ${req.url}`);
  next();
});

// Health Check (siempre disponible)
app.use("/api/health", healthRouter);

// Rutas de la API (siempre disponibles)
app.use("/api/products", productRouter);
app.use("/api/users", userRouter);
app.use("/api/uploads", uploadRouter);
app.use("/api/orders", orderRouter);
app.use("/api/deliveries", deliveryRouter);

// Swagger: SIEMPRE disponible (el criterio de la Entrega Final lo pide)
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Endpoints internos (solo en desarrollo/testing)
if (!config.isProduction) {
  app.use("/api/mocks", mockRouter);
  app.use("/api/logger", loggerRouter);
} else {
  logger.info("Modo producción: Mocks y Logger deshabilitados.");
}

// Ruta inexistente -> centralizada en errorHandler
app.use("*", (req, res, next) => {
  next(new AppError(ERROR_CODES.ROUTE_NOT_FOUND));
});

// Manejador de errores global
app.use(errorHandler);

module.exports = app;
