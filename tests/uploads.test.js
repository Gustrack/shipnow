const chai = require("chai");
const request = require("supertest");
const path = require("path");
const fs = require("fs");
const app = require("../src/app");
const User = require("../src/models/user.model");
const Order = require("../src/models/order.model");
const Delivery = require("../src/models/delivery.model");

const { expect } = chai;

describe("Uploads API", () => {
  let testUserId;
  let testOrderId;
  let testDeliveryId;

  before(async () => {
    await Promise.all([
      User.deleteMany({}),
      Order.deleteMany({}),
      Delivery.deleteMany({}),
    ]);

    const user = await User.create({
      name: "Upload User",
      email: "upload@test.com",
    });
    testUserId = user._id;

    const order = await Order.create({
      user: testUserId,
      items: [],
      total: 100,
    });
    testOrderId = order._id;

    const delivery = await Delivery.create({
      order: testOrderId,
      courier: testUserId,
    });
    testDeliveryId = delivery._id;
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
        .attach("file", buffer, "test.txt");

      expect(res.status).to.equal(400);
      expect(res.body.code).to.equal("ERR_INVALID_FILE_TYPE");
      expect(res.body.message).to.include("Tipo de archivo no permitido");
    });

    it("Debería persistir el documento en la base de datos del usuario", async () => {
      const buffer = Buffer.from(
        "%PDF-1.4 fake pdf content for persistence test",
      );
      await request(app)
        .post("/api/uploads/user-document")
        .field("userId", testUserId.toString())
        .field("documentType", "PASAPORTE")
        .attach("file", buffer, "pasaporte.pdf");

      const res = await request(app).get(`/api/users/${testUserId}`);

      expect(res.status).to.equal(200);
      expect(res.body.data).to.have.property("documents");
      expect(res.body.data.documents).to.be.an("array").that.is.not.empty;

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

  describe("POST /api/uploads/order-receipt", () => {
    it("Debería subir un comprobante correctamente para un pedido", async () => {
      const buffer = Buffer.from("%PDF-1.4 fake receipt content");
      const res = await request(app)
        .post("/api/uploads/order-receipt")
        .field("orderId", testOrderId.toString())
        .attach("file", buffer, "comprobante-pedido.pdf");

      expect(res.status).to.equal(200);
      expect(res.body.status).to.equal("success");
      expect(res.body.data).to.have.property(
        "originalName",
        "comprobante-pedido.pdf",
      );
      expect(res.body.data).to.have.property("documentType", "RECEIPT");
    });

    it("Debería fallar si falta el archivo en order-receipt", async () => {
      const res = await request(app)
        .post("/api/uploads/order-receipt")
        .field("orderId", testOrderId.toString());

      expect(res.status).to.equal(400);
      expect(res.body.code).to.equal("ERR_FILE_REQUIRED");
    });

    it("Debería fallar si el pedido no existe", async () => {
      const buffer = Buffer.from("%PDF-1.4 fake receipt content");
      const res = await request(app)
        .post("/api/uploads/order-receipt")
        .field("orderId", "000000000000000000000000")
        .attach("file", buffer, "comprobante.pdf");

      expect(res.status).to.equal(404);
      expect(res.body.code).to.equal("ERR_ORDER_NOT_FOUND");
      expect(res.body.message).to.include("Pedido no encontrado");
    });

    it("Debería persistir el comprobante en el pedido", async () => {
      const buffer = Buffer.from("%PDF-1.4 persistence receipt");
      await request(app)
        .post("/api/uploads/order-receipt")
        .field("orderId", testOrderId.toString())
        .attach("file", buffer, "persistencia.pdf");

      const res = await request(app).get(`/api/orders/${testOrderId}`);

      expect(res.status).to.equal(200);
      const order = res.body.data || res.body;
      expect(order).to.have.property("documents");
      expect(order.documents).to.be.an("array").that.is.not.empty;
    });
  });

  describe("POST /api/uploads/delivery-receipt", () => {
    it("Debería subir un comprobante correctamente para una entrega", async () => {
      const buffer = Buffer.from("%PDF-1.4 fake delivery receipt");
      const res = await request(app)
        .post("/api/uploads/delivery-receipt")
        .field("deliveryId", testDeliveryId.toString())
        .attach("file", buffer, "comprobante-entrega.pdf");

      expect(res.status).to.equal(200);
      expect(res.body.status).to.equal("success");
      expect(res.body.data).to.have.property(
        "originalName",
        "comprobante-entrega.pdf",
      );
      expect(res.body.data).to.have.property("documentType", "RECEIPT");
    });

    it("Debería fallar si falta el archivo en delivery-receipt", async () => {
      const res = await request(app)
        .post("/api/uploads/delivery-receipt")
        .field("deliveryId", testDeliveryId.toString());

      expect(res.status).to.equal(400);
      expect(res.body.code).to.equal("ERR_FILE_REQUIRED");
    });

    it("Debería fallar si la entrega no existe", async () => {
      const buffer = Buffer.from("%PDF-1.4 fake delivery receipt");
      const res = await request(app)
        .post("/api/uploads/delivery-receipt")
        .field("deliveryId", "000000000000000000000000")
        .attach("file", buffer, "comprobante.pdf");

      expect(res.status).to.equal(404);
      expect(res.body.code).to.equal("ERR_DELIVERY_NOT_FOUND");
      expect(res.body.message).to.include("Entrega no encontrada");
    });

    it("Debería persistir el comprobante en la entrega", async () => {
      const buffer = Buffer.from("%PDF-1.4 delivery persistence");
      await request(app)
        .post("/api/uploads/delivery-receipt")
        .field("deliveryId", testDeliveryId.toString())
        .attach("file", buffer, "persistencia-entrega.pdf");

      const res = await request(app).get(`/api/deliveries/${testDeliveryId}`);

      expect(res.status).to.equal(200);
      const delivery = res.body.data || res.body;
      expect(delivery).to.have.property("documents");
      expect(delivery.documents).to.be.an("array").that.is.not.empty;
    });
  });
});
