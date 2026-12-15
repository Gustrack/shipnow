const chai = require("chai");
const request = require("supertest");
const app = require("../src/app");

const { expect } = chai;

describe("Health Check API", () => {
  it("GET /api/health devuelve 200 y database connected", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).to.equal(200);
    expect(res.body.status).to.equal("success");
    expect(res.body.database).to.equal("connected");
    expect(res.body).to.have.property("uptime");
    expect(res.body).to.have.property("timestamp");
  });
});
