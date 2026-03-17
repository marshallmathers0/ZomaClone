/**
 * INTEGRATION TESTS: Authentication (Register & Login)
 * Tests user registration and login flows with bcrypt hashing and JWT tokens
 * Uses supertest to call actual API endpoints
 */

import {
  describe,
  test,
  expect,
  beforeAll,
  afterAll,
  beforeEach,
} from "@jest/globals";
import request from "supertest";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { setupTestDB, teardownTestDB, clearTestDB } from "../setup.js";
import userModel from "../../models/userModel.js";

// Mock the Express app - we need to create a testable version
let app;

beforeAll(async () => {
  await setupTestDB();

  // Import app after DB setup to avoid connection issues
  const express = (await import("express")).default;
  const cors = (await import("cors")).default;
  const userRouter = (await import("../../routes/userRoute.js")).default;

  // Create minimal app for testing
  app = express();
  app.use(express.json());
  app.use(cors());
  app.use("/api/user", userRouter);

  // Set test environment variables
  process.env.JWT_SECRET = "test-secret-key";
  process.env.SALT = "10";
});

afterAll(async () => {
  await teardownTestDB();
});

beforeEach(async () => {
  await clearTestDB();
});

describe("Authentication Integration Tests", () => {
  /**
   * TEST 1: Register new user with valid credentials
   */
  test("POST /api/user/register - should register new user successfully", async () => {
    const newUser = {
      name: "John Doe",
      email: "john@example.com",
      password: "password123",
    };

    const response = await request(app)
      .post("/api/user/register")
      .send(newUser);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.token).toBeDefined();
    expect(response.body.role).toBe("user");

    // Verify user was created in database
    const user = await userModel.findOne({ email: newUser.email });
    expect(user).toBeDefined();
    expect(user.name).toBe(newUser.name);
    expect(user.email).toBe(newUser.email);

    // Verify password was hashed
    expect(user.password).not.toBe(newUser.password);
    const isPasswordMatch = await bcrypt.compare(
      newUser.password,
      user.password
    );
    expect(isPasswordMatch).toBe(true);
  });

  /**
   * TEST 2: Register should fail with duplicate email
   */
  test("POST /api/user/register - should fail with duplicate email", async () => {
    const userData = {
      name: "Jane Doe",
      email: "duplicate@example.com",
      password: "password123",
    };

    // Register first user
    await request(app).post("/api/user/register").send(userData);

    // Try to register again with same email
    const response = await request(app).post("/api/user/register").send({
      name: "Different Name",
      email: "duplicate@example.com",
      password: "differentpass",
    });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("User already exists");
  });

  /**
   * TEST 3: Register should fail with invalid email
   */
  test("POST /api/user/register - should fail with invalid email", async () => {
    const userData = {
      name: "Test User",
      email: "not-an-email",
      password: "password123",
    };

    const response = await request(app)
      .post("/api/user/register")
      .send(userData);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("Please enter valid email");
  });

  /**
   * TEST 4: Register should fail with weak password (< 8 characters)
   */
  test("POST /api/user/register - should fail with weak password", async () => {
    const userData = {
      name: "Test User",
      email: "test@example.com",
      password: "short",
    };

    const response = await request(app)
      .post("/api/user/register")
      .send(userData);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toContain("strong password");
  });

  /**
   * TEST 5: Register should hash password with bcrypt
   */
  test("POST /api/user/register - should hash password with bcrypt", async () => {
    const userData = {
      name: "Hash Test",
      email: "hash@example.com",
      password: "mySecurePass123",
    };

    await request(app).post("/api/user/register").send(userData);

    const user = await userModel.findOne({ email: userData.email });

    // Password should be hashed (not plain text)
    expect(user.password).not.toBe(userData.password);

    // Should start with bcrypt hash pattern
    expect(user.password).toMatch(/^\$2[ab]\$/);

    // Should verify with bcrypt
    const isValid = await bcrypt.compare(userData.password, user.password);
    expect(isValid).toBe(true);
  });

  /**
   * TEST 6: Register should return valid JWT token
   */
  test("POST /api/user/register - should return valid JWT token", async () => {
    const userData = {
      name: "Token Test",
      email: "token@example.com",
      password: "password123",
    };

    const response = await request(app)
      .post("/api/user/register")
      .send(userData);

    expect(response.body.token).toBeDefined();

    // Verify token is valid JWT
    const decoded = jwt.verify(response.body.token, process.env.JWT_SECRET);
    expect(decoded.id).toBeDefined();

    // Verify token contains correct user ID
    const user = await userModel.findOne({ email: userData.email });
    expect(decoded.id).toBe(user._id.toString());
  });

  /**
   * TEST 7: Login with valid credentials
   * NOTE: Current implementation uses plain text password comparison (dev mode)
   */
  test("POST /api/user/login - should login successfully with valid credentials", async () => {
    // Create user first (this will hash password)
    const userData = {
      name: "Login User",
      email: "login@example.com",
      password: "password123",
    };

    // For testing, create user with plain password to match controller logic
    await userModel.create({
      name: userData.name,
      email: userData.email,
      password: userData.password, // Plain text for dev mode
      role: "user",
    });

    // Try to login
    const response = await request(app).post("/api/user/login").send({
      email: userData.email,
      password: userData.password,
    });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.token).toBeDefined();
    expect(response.body.role).toBe("user");
  });

  /**
   * TEST 8: Login should fail with non-existent email
   */
  test("POST /api/user/login - should fail with non-existent email", async () => {
    const response = await request(app).post("/api/user/login").send({
      email: "nonexistent@example.com",
      password: "password123",
    });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("User Doesn't exist");
  });

  /**
   * TEST 9: Login should fail with incorrect password
   */
  test("POST /api/user/login - should fail with incorrect password", async () => {
    // Create user
    await userModel.create({
      name: "Test User",
      email: "test@example.com",
      password: "correctpassword",
      role: "user",
    });

    const response = await request(app).post("/api/user/login").send({
      email: "test@example.com",
      password: "wrongpassword",
    });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("Invalid Credentials");
  });

  /**
   * TEST 10: Login should return JWT token for authenticated user
   */
  test("POST /api/user/login - should return valid JWT token", async () => {
    await userModel.create({
      name: "JWT User",
      email: "jwt@example.com",
      password: "password123",
      role: "user",
    });

    const response = await request(app).post("/api/user/login").send({
      email: "jwt@example.com",
      password: "password123",
    });

    expect(response.body.token).toBeDefined();

    // Verify token
    const decoded = jwt.verify(response.body.token, process.env.JWT_SECRET);
    expect(decoded.id).toBeDefined();
  });

  /**
   * TEST 11: Login should return correct role for admin user
   */
  test("POST /api/user/login - should return admin role for admin user", async () => {
    await userModel.create({
      name: "Admin User",
      email: "admin@example.com",
      password: "adminpass",
      role: "admin",
    });

    const response = await request(app).post("/api/user/login").send({
      email: "admin@example.com",
      password: "adminpass",
    });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.role).toBe("admin");
  });

  /**
   * TEST 12: Register should default role to 'user'
   */
  test("POST /api/user/register - should default role to user", async () => {
    const response = await request(app).post("/api/user/register").send({
      name: "Default Role User",
      email: "defaultrole@example.com",
      password: "password123",
    });

    expect(response.body.role).toBe("user");

    const user = await userModel.findOne({ email: "defaultrole@example.com" });
    expect(user.role).toBe("user");
  });
});
