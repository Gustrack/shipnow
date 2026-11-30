const chai = require("chai");
const request = require("supertest");
const app = require("../src/app");
const User = require("../src/models/user.model");
const path = require("path");
const fs = require("fs");

const { expect } = chai;

describe("Uploads API", () => {
  let testUserId;

  before(async () => {
    await User.deleteMany({});
    const user = await User.create({
      name: "Upload User",
      email: "upload@test.com",
    });
    testUserId = user._id;
  });

  after(async () => {
    // Limpiamos la carpeta de usuarios
    const usersDir = path.join(__dirname, "../uploads/users");
    if (fs.existsSync(usersDir)) {
      const files = fs.readdirSync(usersDir);
      for (const file of files) {
        fs.unlinkSync(path.join(usersDir, file));
      }
    }
    // Limpiamos la carpeta de comprobantes
    const receiptsDir = path.join(__dirname, "../uploads/receipts");
    if (fs.existsSync(receiptsDir)) {
      const files = fs.readdirSync(receiptsDir);
      for (const file of files) {
        fs.unlinkSync(path.join(receiptsDir, file));
      }
    }
  });

  describe("POST /api/uploads/user-document", () => {
    it("Debería subir un documento correctamente (PDF simulado)", async () => {
      const buffer = Buffer.from("%PDF-1.4 fake pdf content");
      const res = await request(app)
        .post("/api/uploads/user-document")
        .field("userId", testUserId.toString())
        .field("documentType", "DNI")
        .attach("file", buffer, "mi-dni.pdf");

      expect(res.status).to.equal(200);
      expect(res.body.status).to.equal("success");
      expect(res.body.data).to.have.property("originalName", "mi-dni.pdf");
      expect(res.body.data).to.have.property("documentType", "DNI");
    });

    it("Debería fallar si falta el archivo (con code)", async () => {
      const res = await request(app)
        .post("/api/uploads/user-document")
        .field("userId", testUserId.toString())
        .field("documentType", "DNI");

      expect(res.status).to.equal(400);
      expect(res.body.code).to.equal("ERR_FILE_REQUIRED");
      expect(res.body.message).to.include("El archivo es requerido");
    });

    it("Debería fallar si el tipo de documento es inválido (con code)", async () => {
      const buffer = Buffer.from("%PDF-1.4 fake pdf content");
      const res = await request(app)
        .post("/api/uploads/user-document")
        .field("userId", testUserId.toString())
        .field("documentType", "TIPO_INVALIDO")
        .attach("file", buffer, "test.pdf");

      expect(res.status).to.equal(400);
      expect(res.body.code).to.equal("ERR_INVALID_DOCUMENT_TYPE");
      expect(res.body.message).to.include("El tipo de documento no es válido");
    });

    it("Debería fallar si el usuario no existe (con code)", async () => {
      const buffer = Buffer.from("%PDF-1.4 fake pdf content");
      const fakeId = "000000000000000000000000";
      const res = await request(app)
        .post("/api/uploads/user-document")
        .field("userId", fakeId)
        .field("documentType", "DNI")
        .attach("file", buffer, "test.pdf");

      expect(res.status).to.equal(404);
      expect(res.body.code).to.equal("ERR_USER_NOT_FOUND");
      expect(res.body.message).to.include("Usuario no encontrado");
    });

    it("Debería fallar si el archivo supera el límite de 5MB", async () => {
      // Creamos un buffer de 6MB (más de 5MB)
      const largeBuffer = Buffer.alloc(6 * 1024 * 1024);

      const res = await request(app)
        .post("/api/uploads/user-document")
        .field("userId", testUserId.toString())
        .field("documentType", "DNI")
        .attach("file", largeBuffer, "large.pdf");

      expect(res.status).to.equal(400);
      expect(res.body.code).to.equal("ERR_FILE_TOO_LARGE");
      expect(res.body.message).to.include("supera el límite");
    });

    it("Debería fallar si el MIME type no es permitido", async () => {
      const buffer = Buffer.from("fake text content");

      const res = await request(app)
        .post("/api/uploads/user-document")
        .field("userId", testUserId.toString())
        .field("documentType", "DNI")
        .attach("file", buffer, "test.txt"); // .txt no permitido

      expect(res.status).to.equal(400);
      expect(res.body.code).to.equal("ERR_INVALID_FILE_TYPE");
      expect(res.body.message).to.include("Tipo de archivo no permitido");
    });

    it("Debería persistir el documento en la base de datos del usuario", async () => {
      // Primero subimos un documento
      const buffer = Buffer.from(
        "%PDF-1.4 fake pdf content for persistence test",
      );
      await request(app)
        .post("/api/uploads/user-document")
        .field("userId", testUserId.toString())
        .field("documentType", "PASAPORTE")
        .attach("file", buffer, "pasaporte.pdf");

      // Luego consultamos el usuario para verificar que el documento esté en su array
      const res = await request(app).get(`/api/users/${testUserId}`);

      expect(res.status).to.equal(200);
      expect(res.body.data).to.have.property("documents");
      expect(res.body.data.documents).to.be.an("array").that.is.not.empty;

      // Buscamos el documento que acabamos de subir por su tipo
      const uploadedDoc = res.body.data.documents.find(
        (doc) => doc.documentType === "PASAPORTE",
      );
      expect(uploadedDoc).to.exist;
      expect(uploadedDoc).to.have.property("originalName", "pasaporte.pdf");
      expect(uploadedDoc).to.have.property("filename");
      expect(uploadedDoc).to.have.property("path");
      expect(uploadedDoc).to.have.property("mimetype", "application/pdf");
      expect(uploadedDoc).to.have.property("size");
      expect(uploadedDoc).to.have.property("uploadDate");
    });
  });
});
