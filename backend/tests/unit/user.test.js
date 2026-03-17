/**
 * UNIT TESTS: User Model
 * Tests user model validation, schema defaults, and password hashing
 */

import {
  describe,
  test,
  expect,
  beforeAll,
  afterAll,
  beforeEach,
} from "@jest/globals";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import userModel from "../../models/userModel.js";
import { setupTestDB, teardownTestDB, clearTestDB } from "../setup.js";

// Setup and teardown
beforeAll(async () => {
  await setupTestDB();
});

afterAll(async () => {
  await teardownTestDB();
});

beforeEach(async () => {
  await clearTestDB();
});

describe("User Model - Unit Tests", () => {
  /**
   * TEST 1: User model should create a valid user with all required fields
   */
  test("should create a user with valid data", async () => {
    const userData = {
      name: "John Doe",
      email: "john@example.com",
      password: "hashedpassword123",
    };

    const user = await userModel.create(userData);

    expect(user._id).toBeDefined();
    expect(user.name).toBe(userData.name);
    expect(user.email).toBe(userData.email);
    expect(user.password).toBe(userData.password);
  });

  /**
   * TEST 2: User model should set default role to 'user'
   */
  test('should default role to "user" if not specified', async () => {
    const user = await userModel.create({
      name: "Jane Smith",
      email: "jane@example.com",
      password: "password123",
    });

    expect(user.role).toBe("user");
  });

  /**
   * TEST 3: User model should allow custom role (admin)
   */
  test("should allow setting custom role (admin)", async () => {
    const admin = await userModel.create({
      name: "Admin User",
      email: "admin@example.com",
      password: "adminpass",
      role: "admin",
    });

    expect(admin.role).toBe("admin");
  });

  /**
   * TEST 4: User model should initialize cartData as empty object
   */
  test("should initialize cartData as empty object by default", async () => {
    const user = await userModel.create({
      name: "Test User",
      email: "test@example.com",
      password: "testpass",
    });

    expect(user.cartData).toEqual({});
  });

  /**
   * TEST 5: User model should fail validation if required fields are missing
   */
  test("should fail validation if name is missing", async () => {
    const invalidUser = new userModel({
      email: "test@example.com",
      password: "password",
    });

    await expect(invalidUser.save()).rejects.toThrow();
  });

  test("should fail validation if email is missing", async () => {
    const invalidUser = new userModel({
      name: "Test User",
      password: "password",
    });

    await expect(invalidUser.save()).rejects.toThrow();
  });

  test("should fail validation if password is missing", async () => {
    const invalidUser = new userModel({
      name: "Test User",
      email: "test@example.com",
    });

    await expect(invalidUser.save()).rejects.toThrow();
  });

  /**
   * TEST 6: User model should enforce unique email constraint
   */
  test("should not allow duplicate emails", async () => {
    const userData = {
      name: "User One",
      email: "duplicate@example.com",
      password: "password123",
    };

    await userModel.create(userData);

    // Try to create another user with same email
    const duplicateUser = new userModel({
      name: "User Two",
      email: "duplicate@example.com",
      password: "password456",
    });

    await expect(duplicateUser.save()).rejects.toThrow();
  });

  /**
   * TEST 7: Password hashing should work correctly with bcrypt
   */
  test("should correctly hash and verify password with bcrypt", async () => {
    const plainPassword = "mySecurePassword123";
    const saltRounds = 10;

    const salt = await bcrypt.genSalt(saltRounds);
    const hashedPassword = await bcrypt.hash(plainPassword, salt);

    // Create user with hashed password
    const user = await userModel.create({
      name: "Hash Test User",
      email: "hash@example.com",
      password: hashedPassword,
    });

    // Verify password
    const isMatch = await bcrypt.compare(plainPassword, user.password);
    expect(isMatch).toBe(true);

    // Verify wrong password fails
    const isWrongMatch = await bcrypt.compare("wrongPassword", user.password);
    expect(isWrongMatch).toBe(false);
  });

  /**
   * TEST 8: User model should allow cart data to be updated
   */
  test("should allow updating cartData", async () => {
    const user = await userModel.create({
      name: "Cart User",
      email: "cart@example.com",
      password: "password",
    });

    user.cartData = { item1: 2, item2: 1 };
    await user.save();

    const updatedUser = await userModel.findById(user._id);
    expect(updatedUser.cartData).toEqual({ item1: 2, item2: 1 });
  });

  /**
   * TEST 9: User model should find user by email
   */
  test("should find user by email", async () => {
    await userModel.create({
      name: "Find Me",
      email: "findme@example.com",
      password: "password",
    });

    const foundUser = await userModel.findOne({ email: "findme@example.com" });
    expect(foundUser).toBeDefined();
    expect(foundUser.name).toBe("Find Me");
  });

  /**
   * TEST 10: User model should return null for non-existent email
   */
  test("should return null for non-existent email", async () => {
    const foundUser = await userModel.findOne({
      email: "notexist@example.com",
    });
    expect(foundUser).toBeNull();
  });
});
