import request from "supertest";
import app from "../src/app";
import bcrypt from "bcryptjs";
import { User } from "../src/models/user.model";
import jwt from "jsonwebtoken";
import { env } from "../src/config/env";

import {
  connectTestDB,
  clearTestDB,
  disconnectTestDB,
} from "./helpers/test-db";

beforeAll(async () => {
  await connectTestDB();
});

afterEach(async () => {
  await clearTestDB();
});

afterAll(async () => {
  await disconnectTestDB();
});

describe("POST /api/auth/register", () => {
  const validUser = {
    name: "Ankit Maurya",
    email: "ankit@example.com",
    password: "Password123",
  };

  it("should register a new user successfully", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send(validUser);

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.user.email).toBe(validUser.email);
    expect(response.body.user.role).toBe("USER");
    expect(response.body.user.password).toBeUndefined();
  });

  it("should reject duplicate email registration", async () => {
    const firstResponse = await request(app)
      .post("/api/auth/register")
      .send(validUser);

    expect(firstResponse.status).toBe(201);

    const response = await request(app)
      .post("/api/auth/register")
      .send(validUser);

    expect(response.status).toBe(409);
  });

  it("should reject an invalid email", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        ...validUser,
        email: "invalid-email",
      });

    expect(response.status).toBe(400);
  });

  it("should reject a weak password", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        ...validUser,
        password: "123",
      });

    expect(response.status).toBe(400);
  });

  it("should reject missing name", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        email: validUser.email,
        password: validUser.password,
      });

    expect(response.status).toBe(400);
  });

  it("should prevent users from registering as admin", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        ...validUser,
        role: "ADMIN",
      });

    expect(response.status).toBe(400);
  });

  it("should store a hashed password in the database", async () => {
  const response = await request(app)
    .post("/api/auth/register")
    .send(validUser);

  expect(response.status).toBe(201);

  const user = await User.findOne({
    email: validUser.email,
  }).select("+password");

  expect(user).not.toBeNull();

  expect(user!.password).not.toBe(validUser.password);

  const isMatch = await bcrypt.compare(
    validUser.password,
    user!.password
  );

  expect(isMatch).toBe(true);
  });

});

describe("POST /api/auth/login", () => {
  const validUser = {
    name: "Test User",
    email: "test@example.com",
    password: "Password123",
  };

  beforeEach(async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send(validUser);

    expect(response.status).toBe(201);
  });

  it("should login successfully with valid credentials", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: validUser.email,
        password: validUser.password,
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.token).toBeDefined();
    expect(typeof response.body.token).toBe("string");

    expect(response.body.user.email).toBe(validUser.email);
    expect(response.body.user.role).toBe("USER");
    expect(response.body.user.password).toBeUndefined();
  });

  it("should reject an incorrect password", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: validUser.email,
        password: "WrongPassword123",
      });

    expect(response.status).toBe(401);
  });

  it("should reject an unregistered email", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "unknown@example.com",
        password: validUser.password,
      });

    expect(response.status).toBe(401);
  });

  it("should reject an invalid email", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "invalid-email",
        password: validUser.password,
      });

    expect(response.status).toBe(400);
  });

  it("should reject a missing password", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: validUser.email,
      });

    expect(response.status).toBe(400);
  });

  it("should reject a missing email", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        password: validUser.password,
      });

    expect(response.status).toBe(400);
  });
});


describe("GET /api/auth/me", () => {
  let token: string;

  beforeEach(async () => {
    await request(app)
      .post("/api/auth/register")
      .send({
        name: "Test User",
        email: "test@example.com",
        password: "Password123",
      });

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "test@example.com",
        password: "Password123",
      });

    expect(response.status).toBe(200);

    token = response.body.token;
  });

  it("should return the authenticated user", async () => {
    const response = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.user.email).toBe("test@example.com");
    expect(response.body.user.password).toBeUndefined();
  });

  it("should reject requests without a token", async () => {
    const response = await request(app)
      .get("/api/auth/me");

    expect(response.status).toBe(401);
  });

  it("should reject an invalid token", async () => {
    const response = await request(app)
      .get("/api/auth/me")
      .set("Authorization", "Bearer invalid-token");

    expect(response.status).toBe(401);
  });

  it("should reject an expired token", async () => {
    const decoded = jwt.decode(token) as jwt.JwtPayload;

    const expiredToken = jwt.sign(
      {
        userId: decoded.userId,
        role: decoded.role,
      },
      env.JWT_SECRET,
      {
        expiresIn: -1,
        algorithm: "HS256",
        issuer: "eventhub",
        audience: "eventhub-client",
      }
    );

    const response = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${expiredToken}`);

    expect(response.status).toBe(401);
  });
});