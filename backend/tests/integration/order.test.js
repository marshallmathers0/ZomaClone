/**
 * INTEGRATION TESTS: Order Management
 * Tests order placement (Stripe & COD), order retrieval, status updates
 * Uses supertest to call actual API endpoints
 */

import {
  describe,
  test,
  expect,
  beforeAll,
  afterAll,
  beforeEach,
  jest,
} from "@jest/globals";
import request from "supertest";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import { setupTestDB, teardownTestDB, clearTestDB } from "../setup.js";
import userModel from "../../models/userModel.js";
import orderModel from "../../models/orderModel.js";

// Mock Stripe to avoid real API calls
jest.unstable_mockModule("stripe", () => ({
  default: jest.fn(() => ({
    checkout: {
      sessions: {
        create: jest.fn(async (params) => ({
          id: "mock_session_123",
          url: "https://checkout.stripe.com/mock_session",
          ...params,
        })),
      },
    },
  })),
}));

let app;
let testUser;
let testAdmin;
let userToken;
let adminToken;

beforeAll(async () => {
  await setupTestDB();

  // Import modules after DB setup
  const express = (await import("express")).default;
  const cors = (await import("cors")).default;
  const orderRouter = (await import("../../routes/orderRoute.js")).default;

  // Create minimal app for testing
  app = express();
  app.use(express.json());
  app.use(cors());
  app.use("/api/order", orderRouter);

  // Set test environment variables
  process.env.JWT_SECRET = "test-secret-key";
  process.env.STRIPE_SECRET_KEY = "sk_test_mock_key";
});

afterAll(async () => {
  await teardownTestDB();
});

beforeEach(async () => {
  await clearTestDB();

  // Create test user
  testUser = await userModel.create({
    name: "Test User",
    email: "user@example.com",
    password: "password123",
    role: "user",
  });

  // Create test admin
  testAdmin = await userModel.create({
    name: "Admin User",
    email: "admin@example.com",
    password: "adminpass",
    role: "admin",
  });

  // Generate tokens
  userToken = jwt.sign({ id: testUser._id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
  adminToken = jwt.sign({ id: testAdmin._id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
});

describe("Order Management Integration Tests", () => {
  /**
   * TEST 1: Place COD order successfully
   */
  test("POST /api/order/place - should place COD order successfully", async () => {
    const orderData = {
      userId: testUser._id.toString(),
      items: [
        { name: "Pizza", price: 12.99, quantity: 2 },
        { name: "Burger", price: 8.5, quantity: 1 },
      ],
      amount: 34.48,
      address: {
        street: "123 Main St",
        city: "New York",
        state: "NY",
        zipCode: "10001",
      },
      paymentMethod: "COD",
    };

    const response = await request(app)
      .post("/api/order/place")
      .set("token", userToken)
      .send(orderData);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toContain("Cash on Delivery");
    expect(response.body.orderId).toBeDefined();

    // Verify order in database
    const order = await orderModel.findById(response.body.orderId);
    expect(order).toBeDefined();
    expect(order.userId).toBe(testUser._id.toString());
    expect(order.payment).toBe(false);
    expect(order.paymentMethod).toBe("COD");
    expect(order.paymentStatus).toBe("pending");
    expect(order.status).toBe("Placed");
  });

  /**
   * TEST 2: Place Stripe order and get session URL
   */
  test("POST /api/order/place - should create Stripe session for online payment", async () => {
    const orderData = {
      userId: testUser._id.toString(),
      items: [{ name: "Pasta", price: 15.0, quantity: 1 }],
      amount: 17.0,
      address: {
        street: "456 Oak Ave",
        city: "Boston",
        state: "MA",
        zipCode: "02101",
      },
      paymentMethod: "stripe",
    };

    const response = await request(app)
      .post("/api/order/place")
      .set("token", userToken)
      .send(orderData);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.session_url).toBeDefined();
    expect(response.body.session_url).toContain("checkout.stripe.com");
  });

  /**
   * TEST 3: Place order without authentication should fail
   */
  test("POST /api/order/place - should fail without authentication token", async () => {
    const orderData = {
      userId: testUser._id.toString(),
      items: [{ name: "Pizza", price: 12.99, quantity: 1 }],
      amount: 14.99,
      address: { street: "123 St" },
      paymentMethod: "COD",
    };

    const response = await request(app)
      .post("/api/order/place")
      .send(orderData);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toContain("Not Authorized");
  });

  /**
   * TEST 4: Verify successful payment
   */
  test("POST /api/order/verify - should mark payment as successful", async () => {
    // Create an order first
    const order = await orderModel.create({
      userId: testUser._id.toString(),
      items: [{ name: "Pizza", price: 12.99, quantity: 1 }],
      amount: 14.99,
      address: { street: "123 St" },
      payment: false,
      paymentMethod: "stripe",
      paymentStatus: "pending",
    });

    const response = await request(app).post("/api/order/verify").send({
      success: "true",
      orderId: order._id.toString(),
    });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);

    // Verify database was updated
    const updatedOrder = await orderModel.findById(order._id);
    expect(updatedOrder.payment).toBe(true);
    expect(updatedOrder.paymentStatus).toBe("paid");
  });

  /**
   * TEST 5: Verify failed payment
   */
  test("POST /api/order/verify - should mark payment as failed", async () => {
    const order = await orderModel.create({
      userId: testUser._id.toString(),
      items: [{ name: "Burger", price: 8.5, quantity: 1 }],
      amount: 10.5,
      address: { street: "456 Ave" },
      payment: false,
      paymentMethod: "stripe",
      paymentStatus: "pending",
    });

    const response = await request(app).post("/api/order/verify").send({
      success: "false",
      orderId: order._id.toString(),
    });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(false);

    // Verify database was updated
    const updatedOrder = await orderModel.findById(order._id);
    expect(updatedOrder.payment).toBe(false);
    expect(updatedOrder.paymentStatus).toBe("failed");
  });

  /**
   * TEST 6: Get user's own orders
   */
  test("POST /api/order/userorders - should return user's orders", async () => {
    // Create orders for test user
    await orderModel.create({
      userId: testUser._id.toString(),
      items: [{ name: "Order 1", price: 10, quantity: 1 }],
      amount: 12,
      address: { street: "123 St" },
    });

    await orderModel.create({
      userId: testUser._id.toString(),
      items: [{ name: "Order 2", price: 15, quantity: 1 }],
      amount: 17,
      address: { street: "456 Ave" },
    });

    // Create order for different user
    const otherUser = await userModel.create({
      name: "Other User",
      email: "other@example.com",
      password: "password",
    });

    await orderModel.create({
      userId: otherUser._id.toString(),
      items: [{ name: "Other Order", price: 20, quantity: 1 }],
      amount: 22,
      address: { street: "789 Blvd" },
    });

    const response = await request(app)
      .post("/api/order/userorders")
      .set("token", userToken)
      .send({ userId: testUser._id.toString() });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toHaveLength(2);
    expect(response.body.data[0].userId).toBe(testUser._id.toString());
  });

  /**
   * TEST 7: List all orders (admin only)
   */
  test("GET /api/order/list - should return all orders for admin", async () => {
    // Create multiple orders
    await orderModel.create({
      userId: testUser._id.toString(),
      items: [{ name: "Order 1", price: 10, quantity: 1 }],
      amount: 12,
      address: { street: "123 St" },
    });

    await orderModel.create({
      userId: testAdmin._id.toString(),
      items: [{ name: "Order 2", price: 15, quantity: 1 }],
      amount: 17,
      address: { street: "456 Ave" },
    });

    const response = await request(app)
      .get("/api/order/list")
      .set("token", adminToken);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.length).toBeGreaterThanOrEqual(2);
  });

  /**
   * TEST 8: Update order status (admin only)
   */
  test("POST /api/order/status - admin should update order status", async () => {
    const order = await orderModel.create({
      userId: testUser._id.toString(),
      items: [{ name: "Pizza", price: 12.99, quantity: 1 }],
      amount: 14.99,
      address: { street: "123 St" },
      status: "Food Processing",
    });

    const response = await request(app)
      .post("/api/order/status")
      .set("token", adminToken)
      .send({
        userId: testAdmin._id.toString(),
        orderId: order._id.toString(),
        status: "Out for delivery",
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toContain("Status Updated");

    // Verify database was updated
    const updatedOrder = await orderModel.findById(order._id);
    expect(updatedOrder.status).toBe("Out for delivery");
  });

  /**
   * TEST 9: Update order status should fail for non-admin
   */
  test("POST /api/order/status - non-admin should not update status", async () => {
    const order = await orderModel.create({
      userId: testUser._id.toString(),
      items: [{ name: "Pizza", price: 12.99, quantity: 1 }],
      amount: 14.99,
      address: { street: "123 St" },
      status: "Food Processing",
    });

    const response = await request(app)
      .post("/api/order/status")
      .set("token", userToken)
      .send({
        userId: testUser._id.toString(),
        orderId: order._id.toString(),
        status: "Delivered",
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toContain("not an admin");
  });

  /**
   * TEST 10: Order should have default status "Food Processing"
   */
  test('POST /api/order/place - order should default to "Food Processing" status for Stripe', async () => {
    const orderData = {
      userId: testUser._id.toString(),
      items: [{ name: "Pizza", price: 12.99, quantity: 1 }],
      amount: 14.99,
      address: { street: "123 St" },
      // No paymentMethod = defaults to Stripe
    };

    await request(app)
      .post("/api/order/place")
      .set("token", userToken)
      .send(orderData);

    const orders = await orderModel.find({ userId: testUser._id });
    expect(orders[0].status).toBe("Food Processing");
  });

  /**
   * TEST 11: COD order should have status "Placed"
   */
  test('POST /api/order/place - COD order should have status "Placed"', async () => {
    const orderData = {
      userId: testUser._id.toString(),
      items: [{ name: "Burger", price: 8.5, quantity: 1 }],
      amount: 10.5,
      address: { street: "456 Ave" },
      paymentMethod: "COD",
    };

    const response = await request(app)
      .post("/api/order/place")
      .set("token", userToken)
      .send(orderData);

    const order = await orderModel.findById(response.body.orderId);
    expect(order.status).toBe("Placed");
  });

  /**
   * TEST 12: Order should store items array correctly
   */
  test("POST /api/order/place - should store order items correctly", async () => {
    const items = [
      { name: "Pizza Margherita", price: 12.99, quantity: 2 },
      { name: "Caesar Salad", price: 7.5, quantity: 1 },
      { name: "Garlic Bread", price: 4.99, quantity: 3 },
    ];

    const orderData = {
      userId: testUser._id.toString(),
      items: items,
      amount: 50.0,
      address: { street: "789 Blvd" },
      paymentMethod: "COD",
    };

    const response = await request(app)
      .post("/api/order/place")
      .set("token", userToken)
      .send(orderData);

    const order = await orderModel.findById(response.body.orderId);
    expect(order.items).toHaveLength(3);
    expect(order.items[0].name).toBe("Pizza Margherita");
    expect(order.items[1].quantity).toBe(1);
    expect(order.items[2].price).toBe(4.99);
  });
});
