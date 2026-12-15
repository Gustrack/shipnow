const chai = require("chai");
const request = require("supertest");
const app = require("../src/app");

const { expect } = chai;

describe("Swagger API", () => {
  it("GET /api/docs/ devuelve 200", async () => {
    const res = await request(app).get("/api/docs/");
    expect(res.status).to.equal(200);
    expect(res.text).to.include("Swagger UI");
  });
});
