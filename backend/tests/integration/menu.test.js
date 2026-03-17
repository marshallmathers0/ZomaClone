/**
 * INTEGRATION TESTS: Menu Management (Food & Restaurant)
 * Tests food listing, restaurant listing, and filtering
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
import jwt from "jsonwebtoken";
import { setupTestDB, teardownTestDB, clearTestDB } from "../setup.js";
import foodModel from "../../models/foodModel.js";
import restaurantModel from "../../models/restaurantModel.js";
import userModel from "../../models/userModel.js";

let app;
let testAdmin;
let adminToken;

beforeAll(async () => {
  await setupTestDB();

  // Import modules after DB setup
  const express = (await import("express")).default;
  const cors = (await import("cors")).default;
  const foodRouter = (await import("../../routes/foodRoute.js")).default;
  const restaurantRouter = (await import("../../routes/restaurantRoute.js"))
    .default;

  // Create minimal app for testing
  app = express();
  app.use(express.json());
  app.use(cors());
  app.use("/api/food", foodRouter);
  app.use("/api/restaurant", restaurantRouter);

  // Set test environment variables
  process.env.JWT_SECRET = "test-secret-key";
});

afterAll(async () => {
  await teardownTestDB();
});

beforeEach(async () => {
  await clearTestDB();

  // Create test admin for protected routes
  testAdmin = await userModel.create({
    name: "Admin User",
    email: "admin@example.com",
    password: "adminpass",
    role: "admin",
  });

  adminToken = jwt.sign({ id: testAdmin._id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
});

describe("Menu Management Integration Tests", () => {
  /**
   * TEST 1: List all food items
   */
  test("GET /api/food/list - should return all food items", async () => {
    // Create test food items
    await foodModel.create({
      name: "Margherita Pizza",
      description: "Classic cheese pizza",
      price: 12.99,
      image: "margherita.jpg",
      category: "Pizza",
    });

    await foodModel.create({
      name: "Cheeseburger",
      description: "Juicy beef burger",
      price: 8.5,
      image: "burger.jpg",
      category: "Burgers",
    });

    const response = await request(app).get("/api/food/list");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toHaveLength(2);
    expect(response.body.data[0].name).toBeDefined();
    expect(response.body.data[0].price).toBeDefined();
  });

  /**
   * TEST 2: List food items returns empty array when no items exist
   */
  test("GET /api/food/list - should return empty array when no food items", async () => {
    const response = await request(app).get("/api/food/list");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toHaveLength(0);
  });

  /**
   * TEST 3: Food items should have default restaurant value
   */
  test("GET /api/food/list - food items should have default restaurant", async () => {
    await foodModel.create({
      name: "Caesar Salad",
      description: "Fresh salad",
      price: 7.99,
      image: "salad.jpg",
      category: "Salads",
    });

    const response = await request(app).get("/api/food/list");

    expect(response.body.data[0].restaurant).toBe("All Restaurants");
  });

  /**
   * TEST 4: Food items can be filtered by category
   */
  test("GET /api/food/list - should allow filtering by category", async () => {
    await foodModel.create({
      name: "Pepperoni Pizza",
      description: "Pizza with pepperoni",
      price: 14.99,
      image: "pepperoni.jpg",
      category: "Pizza",
    });

    await foodModel.create({
      name: "Veggie Pizza",
      description: "Pizza with vegetables",
      price: 13.99,
      image: "veggie.jpg",
      category: "Pizza",
    });

    await foodModel.create({
      name: "Burger",
      description: "Beef burger",
      price: 9.99,
      image: "burger.jpg",
      category: "Burgers",
    });

    const response = await request(app).get("/api/food/list");
    const pizzas = response.body.data.filter(
      (item) => item.category === "Pizza"
    );

    expect(pizzas).toHaveLength(2);
  });

  /**
   * TEST 5: Food items can have specific restaurant
   */
  test("GET /api/food/list - food items can belong to specific restaurant", async () => {
    await foodModel.create({
      name: "Special Pizza",
      description: "House special",
      price: 16.99,
      image: "special.jpg",
      category: "Pizza",
      restaurant: "Pizza Palace",
    });

    const response = await request(app).get("/api/food/list");

    expect(response.body.data[0].restaurant).toBe("Pizza Palace");
  });

  /**
   * TEST 6: List all restaurants
   */
  test("GET /api/restaurant/list - should return all restaurants", async () => {
    await restaurantModel.create({
      name: "Pizza Palace",
      description: "Best pizza in town",
      image: "palace.jpg",
    });

    await restaurantModel.create({
      name: "Burger House",
      description: "Gourmet burgers",
      image: "house.jpg",
    });

    const response = await request(app).get("/api/restaurant/list");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toHaveLength(2);
  });

  /**
   * TEST 7: Restaurants should have default rating
   */
  test("GET /api/restaurant/list - restaurants should have default rating", async () => {
    await restaurantModel.create({
      name: "Test Restaurant",
      description: "Testing defaults",
      image: "test.jpg",
    });

    const response = await request(app).get("/api/restaurant/list");

    expect(response.body.data[0].rating).toBe(4.5);
  });

  /**
   * TEST 8: Restaurants should have default delivery time
   */
  test("GET /api/restaurant/list - restaurants should have default deliveryTime", async () => {
    await restaurantModel.create({
      name: "Test Restaurant",
      description: "Testing defaults",
      image: "test.jpg",
    });

    const response = await request(app).get("/api/restaurant/list");

    expect(response.body.data[0].deliveryTime).toBe("30-40 min");
  });

  /**
   * TEST 9: Restaurants can have custom rating
   */
  test("GET /api/restaurant/list - restaurants can have custom rating", async () => {
    await restaurantModel.create({
      name: "Five Star Restaurant",
      description: "Premium dining",
      image: "fivestar.jpg",
      rating: 5.0,
    });

    const response = await request(app).get("/api/restaurant/list");

    expect(response.body.data[0].rating).toBe(5.0);
  });

  /**
   * TEST 10: Restaurants can have custom delivery time
   */
  test("GET /api/restaurant/list - restaurants can have custom deliveryTime", async () => {
    await restaurantModel.create({
      name: "Fast Food",
      description: "Quick service",
      image: "fast.jpg",
      deliveryTime: "15-20 min",
    });

    const response = await request(app).get("/api/restaurant/list");

    expect(response.body.data[0].deliveryTime).toBe("15-20 min");
  });

  /**
   * TEST 11: Add new restaurant
   */
  test("POST /api/restaurant/add - should add new restaurant", async () => {
    const restaurantData = {
      name: "New Restaurant",
      description: "Newly opened",
      image: "new.jpg",
      rating: 4.7,
      deliveryTime: "25-30 min",
    };

    const response = await request(app)
      .post("/api/restaurant/add")
      .send(restaurantData);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);

    // Verify in database
    const restaurants = await restaurantModel.find({ name: "New Restaurant" });
    expect(restaurants).toHaveLength(1);
    expect(restaurants[0].description).toBe("Newly opened");
  });

  /**
   * TEST 12: List food items shows correct price format
   */
  test("GET /api/food/list - should return prices as numbers", async () => {
    await foodModel.create({
      name: "Test Item",
      description: "Testing price",
      price: 12.99,
      image: "test.jpg",
      category: "Test",
    });

    const response = await request(app).get("/api/food/list");

    expect(typeof response.body.data[0].price).toBe("number");
    expect(response.body.data[0].price).toBe(12.99);
  });

  /**
   * TEST 13: Multiple restaurants can exist
   */
  test("GET /api/restaurant/list - should handle multiple restaurants", async () => {
    const restaurants = [
      { name: "Restaurant 1", description: "First", image: "r1.jpg" },
      { name: "Restaurant 2", description: "Second", image: "r2.jpg" },
      { name: "Restaurant 3", description: "Third", image: "r3.jpg" },
      { name: "Restaurant 4", description: "Fourth", image: "r4.jpg" },
      { name: "Restaurant 5", description: "Fifth", image: "r5.jpg" },
    ];

    for (const restaurant of restaurants) {
      await restaurantModel.create(restaurant);
    }

    const response = await request(app).get("/api/restaurant/list");

    expect(response.body.data).toHaveLength(5);
  });

  /**
   * TEST 14: Food items from different restaurants
   */
  test("GET /api/food/list - should show food from different restaurants", async () => {
    await foodModel.create({
      name: "Item from Palace",
      description: "Special dish",
      price: 15.99,
      image: "palace-item.jpg",
      category: "Main",
      restaurant: "Pizza Palace",
    });

    await foodModel.create({
      name: "Item from House",
      description: "House specialty",
      price: 12.99,
      image: "house-item.jpg",
      category: "Main",
      restaurant: "Burger House",
    });

    const response = await request(app).get("/api/food/list");

    expect(response.body.data).toHaveLength(2);

    const palaceItems = response.body.data.filter(
      (item) => item.restaurant === "Pizza Palace"
    );
    const houseItems = response.body.data.filter(
      (item) => item.restaurant === "Burger House"
    );

    expect(palaceItems).toHaveLength(1);
    expect(houseItems).toHaveLength(1);
  });

  /**
   * TEST 15: Empty restaurant list returns empty array
   */
  test("GET /api/restaurant/list - should return empty array when no restaurants", async () => {
    const response = await request(app).get("/api/restaurant/list");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toHaveLength(0);
  });
});
