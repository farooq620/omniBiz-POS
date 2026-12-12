const request = require("supertest");
const app = require("../src/app");

describe("Auth Endpoints", () => {
  test("POST /api/auth/register — missing fields should fail", async () => {
    const res = await request(app).post("/api/auth/register").send({ email: "test@test.com" });
    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test("POST /api/auth/register — invalid email should fail", async () => {
    const res = await request(app).post("/api/auth/register").send({
      businessName: "Test Shop",
      category: "GROCERY",
      name: "Test User",
      email: "not-an-email",
      password: "password123",
    });
    expect(res.statusCode).toBe(400);
  });

  test("POST /api/auth/register — short password should fail", async () => {
    const res = await request(app).post("/api/auth/register").send({
      businessName: "Test Shop",
      category: "GROCERY",
      name: "Test User",
      email: "test@test.com",
      password: "123",
    });
    expect(res.statusCode).toBe(400);
  });

  test("POST /api/auth/login — wrong credentials should fail", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: "nonexistent@test.com",
      password: "wrongpassword",
    });
    expect(res.statusCode).toBe(401);
  });

  test("GET / — health check should return 200", async () => {
    const res = await request(app).get("/");
    expect(res.statusCode).toBe(200);
  });

  test("GET /unknown-route — should return 404", async () => {
    const res = await request(app).get("/unknown-route");
    expect(res.statusCode).toBe(404);
    expect(res.body.message).toBe("Route not found");
  });
});