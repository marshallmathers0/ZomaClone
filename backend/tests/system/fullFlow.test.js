/**
 * SYSTEM / E2E TESTS: Full User Flow
 * Tests complete end-to-end scenarios from user registration to order completion
 * Simulates real user journey through the application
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
import { setupTestDB, teardownTestDB, clearTestDB } from "../setup.js";
import userModel from "../../models/userModel.js";
import orderModel from "../../models/orderModel.js";
import foodModel from "../../models/foodModel.js";
import restaurantModel from "../../models/restaurantModel.js";

let app;

beforeAll(async () => {
  await setupTestDB();

  // Import modules after DB setup
  const express = (await import("express")).default;
  const cors = (await import("cors")).default;
  const userRouter = (await import("../../routes/userRoute.js")).default;
  const orderRouter = (await import("../../routes/orderRoute.js")).default;
  const foodRouter = (await import("../../routes/foodRoute.js")).default;
  const restaurantRouter = (await import("../../routes/restaurantRoute.js"))
    .default;

  // Create complete app with all routes
  app = express();
  app.use(express.json());
  app.use(cors());
  app.use("/api/user", userRouter);
  app.use("/api/order", orderRouter);
  app.use("/api/food", foodRouter);
  app.use("/api/restaurant", restaurantRouter);

  // Set test environment variables
  process.env.JWT_SECRET = "test-secret-key";
  process.env.SALT = "10";
  process.env.STRIPE_SECRET_KEY = "sk_test_mock_key";
});

afterAll(async () => {
  await teardownTestDB();
});

beforeEach(async () => {
  await clearTestDB();
});

describe("Full User Flow - E2E Tests", () => {
  /**
   * TEST 1: Complete COD Order Flow
   * Register → Login → Browse Menu → Place COD Order → Verify Order Exists
   */
  test("E2E: User registers, browses menu, and places COD order", async () => {
    // Step 1: Register new user
    const registerResponse = await request(app)
      .post("/api/user/register")
      .send({
        name: "John Customer",
        email: "john@customer.com",
        password: "securepass123",
      });

    expect(registerResponse.body.success).toBe(true);
    expect(registerResponse.body.token).toBeDefined();

    const userToken = registerResponse.body.token;

    // Step 2: Seed some restaurants
    await restaurantModel.create({
      name: "Pizza Palace",
      description: "Best pizza in town",
      image: "palace.jpg",
      rating: 4.7,
      deliveryTime: "25-30 min",
    });

    // Step 3: Seed some food items
    await foodModel.create({
      name: "Margherita Pizza",
      description: "Classic cheese pizza",
      price: 12.99,
      image: "margherita.jpg",
      category: "Pizza",
      restaurant: "Pizza Palace",
    });

    await foodModel.create({
      name: "Pepperoni Pizza",
      description: "Pizza with pepperoni",
      price: 14.99,
      image: "pepperoni.jpg",
      category: "Pizza",
      restaurant: "Pizza Palace",
    });

    // Step 4: Browse food menu
    const menuResponse = await request(app).get("/api/food/list");

    expect(menuResponse.body.success).toBe(true);
    expect(menuResponse.body.data).toHaveLength(2);

    // Step 5: Place COD order
    const orderData = {
      items: [
        { name: "Margherita Pizza", price: 12.99, quantity: 2 },
        { name: "Pepperoni Pizza", price: 14.99, quantity: 1 },
      ],
      amount: 42.97, // (12.99 * 2) + 14.99 + 2 delivery
      address: {
        street: "123 Main Street",
        city: "New York",
        state: "NY",
        zipCode: "10001",
        country: "USA",
      },
      paymentMethod: "COD",
    };

    const orderResponse = await request(app)
      .post("/api/order/place")
      .set("token", userToken)
      .send(orderData);

    expect(orderResponse.body.success).toBe(true);
    expect(orderResponse.body.message).toContain("Cash on Delivery");
    expect(orderResponse.body.orderId).toBeDefined();

    // Step 6: Verify order exists in database
    const order = await orderModel.findById(orderResponse.body.orderId);
    expect(order).toBeDefined();
    expect(order.items).toHaveLength(2);
    expect(order.amount).toBe(42.97);
    expect(order.paymentMethod).toBe("COD");
    expect(order.status).toBe("Placed");

    // Step 7: User checks their orders
    const userOrdersResponse = await request(app)
      .post("/api/order/userorders")
      .set("token", userToken);

    expect(userOrdersResponse.body.success).toBe(true);
    expect(userOrdersResponse.body.data).toHaveLength(1);
    expect(userOrdersResponse.body.data[0]._id.toString()).toBe(
      orderResponse.body.orderId
    );
  });

  /**
   * TEST 2: Complete Login Flow for Existing User
   * Existing User → Login → Browse Menu → Place Order
   */
  test("E2E: Existing user logs in and places order", async () => {
    // Step 1: Create existing user directly in database (simulating previously registered user)
    await userModel.create({
      name: "Jane Doe",
      email: "jane@example.com",
      password: "mypassword", // Plain text for dev mode
      role: "user",
    });

    // Step 2: Login
    const loginResponse = await request(app).post("/api/user/login").send({
      email: "jane@example.com",
      password: "mypassword",
    });

    expect(loginResponse.body.success).toBe(true);
    expect(loginResponse.body.token).toBeDefined();

    const userToken = loginResponse.body.token;

    // Step 3: Seed food items
    await foodModel.create({
      name: "Cheeseburger",
      description: "Juicy beef burger",
      price: 9.99,
      image: "burger.jpg",
      category: "Burgers",
    });

    // Step 4: Place order
    const orderResponse = await request(app)
      .post("/api/order/place")
      .set("token", userToken)
      .send({
        items: [{ name: "Cheeseburger", price: 9.99, quantity: 1 }],
        amount: 11.99,
        address: { street: "456 Oak Ave", city: "Boston" },
        paymentMethod: "COD",
      });

    expect(orderResponse.body.success).toBe(true);
  });

  /**
   * TEST 3: Multiple Users Ordering Concurrently
   * User A and User B register and place orders
   */
  test("E2E: Multiple users can register and place orders independently", async () => {
    // User A: Register
    const userAResponse = await request(app).post("/api/user/register").send({
      name: "User A",
      email: "usera@example.com",
      password: "passwordA",
    });

    const tokenA = userAResponse.body.token;

    // User B: Register
    const userBResponse = await request(app).post("/api/user/register").send({
      name: "User B",
      email: "userb@example.com",
      password: "passwordB",
    });

    const tokenB = userBResponse.body.token;

    // Seed food
    await foodModel.create({
      name: "Pizza",
      description: "Delicious pizza",
      price: 15.0,
      image: "pizza.jpg",
      category: "Pizza",
    });

    // User A places order
    const orderA = await request(app)
      .post("/api/order/place")
      .set("token", tokenA)
      .send({
        items: [{ name: "Pizza", price: 15.0, quantity: 1 }],
        amount: 17.0,
        address: { street: "Street A" },
        paymentMethod: "COD",
      });

    // User B places order
    const orderB = await request(app)
      .post("/api/order/place")
      .set("token", tokenB)
      .send({
        items: [{ name: "Pizza", price: 15.0, quantity: 2 }],
        amount: 32.0,
        address: { street: "Street B" },
        paymentMethod: "COD",
      });

    expect(orderA.body.success).toBe(true);
    expect(orderB.body.success).toBe(true);

    // Verify both orders exist
    const allOrders = await orderModel.find({});
    expect(allOrders).toHaveLength(2);
  });

  /**
   * TEST 4: Admin Flow - View and Update Order Status
   * Admin logs in → Views all orders → Updates order status
   */
  test("E2E: Admin views all orders and updates status", async () => {
    // Step 1: Create admin user
    const admin = await userModel.create({
      name: "Admin User",
      email: "admin@example.com",
      password: "adminpass",
      role: "admin",
    });

    // Step 2: Admin login
    const loginResponse = await request(app).post("/api/user/login").send({
      email: "admin@example.com",
      password: "adminpass",
    });

    const adminToken = loginResponse.body.token;

    // Step 3: Create regular user and place order
    const user = await userModel.create({
      name: "Customer",
      email: "customer@example.com",
      password: "pass123",
      role: "user",
    });

    const order = await orderModel.create({
      userId: user._id.toString(),
      items: [{ name: "Pizza", price: 12.99, quantity: 1 }],
      amount: 14.99,
      address: { street: "789 Blvd" },
      status: "Food Processing",
    });

    // Step 4: Admin views all orders
    const ordersResponse = await request(app)
      .get("/api/order/list")
      .set("token", adminToken);

    expect(ordersResponse.body.success).toBe(true);
    expect(ordersResponse.body.data).toHaveLength(1);

    // Step 5: Admin updates order status
    const updateResponse = await request(app)
      .post("/api/order/status")
      .set("token", adminToken)
      .send({
        orderId: order._id.toString(),
        status: "Out for delivery",
      });

    expect(updateResponse.body.success).toBe(true);

    // Step 6: Verify status was updated
    const updatedOrder = await orderModel.findById(order._id);
    expect(updatedOrder.status).toBe("Out for delivery");
  });

  /**
   * TEST 5: Browse Restaurants and Filter Food by Restaurant
   * User browses restaurants → Filters food by specific restaurant
   */
  test("E2E: User browses restaurants and filters food items", async () => {
    // Step 1: Seed restaurants
    await restaurantModel.create({
      name: "Pizza Palace",
      description: "Italian cuisine",
      image: "palace.jpg",
      rating: 4.8,
    });

    await restaurantModel.create({
      name: "Burger House",
      description: "American burgers",
      image: "house.jpg",
      rating: 4.5,
    });

    // Step 2: Browse restaurants
    const restaurantsResponse = await request(app).get("/api/restaurant/list");

    expect(restaurantsResponse.body.success).toBe(true);
    expect(restaurantsResponse.body.data).toHaveLength(2);

    // Step 3: Seed food items
    await foodModel.create({
      name: "Pizza Margherita",
      description: "Classic pizza",
      price: 12.99,
      image: "margherita.jpg",
      category: "Pizza",
      restaurant: "Pizza Palace",
    });

    await foodModel.create({
      name: "Cheeseburger",
      description: "Classic burger",
      price: 8.99,
      image: "burger.jpg",
      category: "Burgers",
      restaurant: "Burger House",
    });

    // Step 4: Browse all food
    const foodResponse = await request(app).get("/api/food/list");

    expect(foodResponse.body.success).toBe(true);
    expect(foodResponse.body.data).toHaveLength(2);

    // Step 5: Filter food by restaurant (client-side filtering)
    const pizzaPalaceItems = foodResponse.body.data.filter(
      (item) => item.restaurant === "Pizza Palace"
    );

    expect(pizzaPalaceItems).toHaveLength(1);
    expect(pizzaPalaceItems[0].name).toBe("Pizza Margherita");
  });

  /**
   * TEST 6: Order Verification Flow (Stripe)
   * User places Stripe order → Payment succeeds → Order verified
   */
  test("E2E: User places online order and payment is verified", async () => {
    // Step 1: Register user
    const registerResponse = await request(app)
      .post("/api/user/register")
      .send({
        name: "Stripe User",
        email: "stripe@example.com",
        password: "password123",
      });

    const userToken = registerResponse.body.token;

    // Step 2: Seed food
    await foodModel.create({
      name: "Pasta",
      description: "Italian pasta",
      price: 13.99,
      image: "pasta.jpg",
      category: "Italian",
    });

    // Step 3: Place order (this creates pending order and returns Stripe URL - mocked)
    // Note: Since Stripe is mocked, we'll create order manually to test verification
    const user = await userModel.findOne({ email: "stripe@example.com" });
    const order = await orderModel.create({
      userId: user._id.toString(),
      items: [{ name: "Pasta", price: 13.99, quantity: 1 }],
      amount: 15.99,
      address: { street: "123 St" },
      payment: false,
      paymentMethod: "stripe",
      paymentStatus: "pending",
    });

    // Step 4: Verify payment success
    const verifyResponse = await request(app).post("/api/order/verify").send({
      success: "true",
      orderId: order._id.toString(),
    });

    expect(verifyResponse.body.success).toBe(true);

    // Step 5: Check order was updated
    const updatedOrder = await orderModel.findById(order._id);
    expect(updatedOrder.payment).toBe(true);
    expect(updatedOrder.paymentStatus).toBe("paid");
  });

  /**
   * TEST 7: Failed Registration and Re-attempt
   * User tries invalid email → Fails → Corrects and succeeds
   */
  test("E2E: User fails registration with invalid email, then succeeds", async () => {
    // Step 1: Try invalid email
    const invalidResponse = await request(app).post("/api/user/register").send({
      name: "Test User",
      email: "invalid-email",
      password: "password123",
    });

    expect(invalidResponse.body.success).toBe(false);
    expect(invalidResponse.body.message).toContain("valid email");

    // Step 2: Retry with valid email
    const validResponse = await request(app).post("/api/user/register").send({
      name: "Test User",
      email: "valid@example.com",
      password: "password123",
    });

    expect(validResponse.body.success).toBe(true);
    expect(validResponse.body.token).toBeDefined();
  });

  /**
   * TEST 8: Complete Multi-Item Order Flow
   * User adds multiple items from different categories to cart and places order
   */
  test("E2E: User orders multiple items from different categories", async () => {
    // Step 1: Register user
    const registerResponse = await request(app)
      .post("/api/user/register")
      .send({
        name: "Multi Order User",
        email: "multi@example.com",
        password: "password123",
      });

    const userToken = registerResponse.body.token;

    // Step 2: Seed diverse menu
    await foodModel.create([
      {
        name: "Pizza",
        description: "Cheese pizza",
        price: 12.99,
        image: "pizza.jpg",
        category: "Pizza",
      },
      {
        name: "Burger",
        description: "Beef burger",
        price: 8.99,
        image: "burger.jpg",
        category: "Burgers",
      },
      {
        name: "Salad",
        description: "Caesar salad",
        price: 6.99,
        image: "salad.jpg",
        category: "Salads",
      },
      {
        name: "Soda",
        description: "Soft drink",
        price: 2.99,
        image: "soda.jpg",
        category: "Drinks",
      },
    ]);

    // Step 3: Place order with multiple items
    const orderResponse = await request(app)
      .post("/api/order/place")
      .set("token", userToken)
      .send({
        items: [
          { name: "Pizza", price: 12.99, quantity: 2 },
          { name: "Burger", price: 8.99, quantity: 1 },
          { name: "Salad", price: 6.99, quantity: 1 },
          { name: "Soda", price: 2.99, quantity: 3 },
        ],
        amount: 52.94, // Total calculation
        address: {
          street: "999 Food St",
          city: "Foodville",
          zipCode: "12345",
        },
        paymentMethod: "COD",
      });

    expect(orderResponse.body.success).toBe(true);

    // Step 4: Verify order details
    const order = await orderModel.findById(orderResponse.body.orderId);
    expect(order.items).toHaveLength(4);
    expect(order.amount).toBe(52.94);
  });

  /**
   * TEST 9: Unauthorized Access Attempt
   * User tries to access protected route without token
   */
  test("E2E: Unauthorized user cannot access protected routes", async () => {
    // Try to place order without token
    const orderResponse = await request(app)
      .post("/api/order/place")
      .send({
        items: [{ name: "Pizza", price: 12.99, quantity: 1 }],
        amount: 14.99,
        address: { street: "Test St" },
      });

    expect(orderResponse.body.success).toBe(false);
    expect(orderResponse.body.message).toContain("Not Authorized");
  });

  /**
   * TEST 10: User Journey from Registration to Order History
   * Complete flow: Register → Place multiple orders → View order history
   */
  test("E2E: User registers, places multiple orders, and views history", async () => {
    // Step 1: Register
    const registerResponse = await request(app)
      .post("/api/user/register")
      .send({
        name: "History User",
        email: "history@example.com",
        password: "password123",
      });

    const userToken = registerResponse.body.token;

    // Step 2: Seed food
    await foodModel.create({
      name: "Item",
      description: "Test item",
      price: 10.0,
      image: "item.jpg",
      category: "Test",
    });

    // Step 3: Place first order
    await request(app)
      .post("/api/order/place")
      .set("token", userToken)
      .send({
        items: [{ name: "Item", price: 10.0, quantity: 1 }],
        amount: 12.0,
        address: { street: "St 1" },
        paymentMethod: "COD",
      });

    // Step 4: Place second order
    await request(app)
      .post("/api/order/place")
      .set("token", userToken)
      .send({
        items: [{ name: "Item", price: 10.0, quantity: 2 }],
        amount: 22.0,
        address: { street: "St 2" },
        paymentMethod: "COD",
      });

    // Step 5: View order history
    const historyResponse = await request(app)
      .post("/api/order/userorders")
      .set("token", userToken);

    expect(historyResponse.body.success).toBe(true);
    expect(historyResponse.body.data).toHaveLength(2);
    expect(historyResponse.body.data[0].items).toBeDefined();
    expect(historyResponse.body.data[1].items).toBeDefined();
  });
});
