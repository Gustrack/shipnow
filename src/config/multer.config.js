const multer = require("multer");
const path = require("path");
const fs = require("fs");
const AppError = require("../utils/AppError");
const { ERROR_CODES } = require("../constants/errors.constants");

const UPLOAD_ROOT = path.resolve(__dirname, "../../uploads");

const FOLDERS = {
  users: path.join(UPLOAD_ROOT, "users"),
  receipts: path.join(UPLOAD_ROOT, "receipts"),
};

// Asegurar carpetas
Object.values(FOLDERS).forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

const ALLOWED_MIME_TYPES = ["application/pdf", "image/jpeg", "image/png"];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const folder = req.uploadFolder || "receipts";
    cb(null, FOLDERS[folder] || FOLDERS.receipts);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `${uniqueSuffix}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new AppError(ERROR_CODES.INVALID_FILE_TYPE), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE, files: 1 },
});

/**
 * Middleware factory: setea req.uploadFolder antes de Multer.
 * Uso: router.post("/user-document", setUploadFolder("users"), upload.single("file"), ...)
 */
function setUploadFolder(folder) {
  return (req, res, next) => {
    req.uploadFolder = folder;
    next();
  };
}

/**
 * Middleware que valida que Multer haya subido un archivo.
 * Uso después de upload.single("file").
 */
function requireFile(req, res, next) {
  if (!req.file) {
    return next(new AppError(ERROR_CODES.FILE_REQUIRED));
  }
  next();
}

/**
 * Middleware que captura errores de Multer y los convierte en AppError.
 * Uso: router.post(..., upload.single("file"), handleMulterError, ...)
 */
function handleMulterError(err, req, res, next) {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return next(new AppError(ERROR_CODES.FILE_TOO_LARGE));
    }
    if (err.code === "LIMIT_UNEXPECTED_FILE") {
      return next(new AppError(ERROR_CODES.INVALID_FILE_TYPE));
    }
    return next(new AppError(ERROR_CODES.INVALID_FILE_TYPE));
  }
  next(err);
}

module.exports = {
  upload,
  setUploadFolder,
  requireFile,
  handleMulterError,
};
