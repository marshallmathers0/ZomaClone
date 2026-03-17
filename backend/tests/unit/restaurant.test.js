/**
 * UNIT TESTS: Restaurant Model
 * Tests restaurant model validation, schema defaults, and CRUD operations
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
import restaurantModel from "../../models/restaurantModel.js";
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

describe("Restaurant Model - Unit Tests", () => {
  /**
   * TEST 1: Restaurant model should create a valid restaurant with all required fields
   */
  test("should create a restaurant with valid data", async () => {
    const restaurantData = {
      name: "Pizza Palace",
      description: "Best pizza in town",
      image: "pizza-palace.jpg",
    };

    const restaurant = await restaurantModel.create(restaurantData);

    expect(restaurant._id).toBeDefined();
    expect(restaurant.name).toBe(restaurantData.name);
    expect(restaurant.description).toBe(restaurantData.description);
    expect(restaurant.image).toBe(restaurantData.image);
  });

  /**
   * TEST 2: Restaurant model should set default rating to 4.5
   */
  test("should default rating to 4.5 if not specified", async () => {
    const restaurant = await restaurantModel.create({
      name: "Burger House",
      description: "Delicious burgers",
      image: "burger.jpg",
    });

    expect(restaurant.rating).toBe(4.5);
  });

  /**
   * TEST 3: Restaurant model should set default deliveryTime
   */
  test('should default deliveryTime to "30-40 min" if not specified', async () => {
    const restaurant = await restaurantModel.create({
      name: "Sushi Bar",
      description: "Fresh sushi daily",
      image: "sushi.jpg",
    });

    expect(restaurant.deliveryTime).toBe("30-40 min");
  });

  /**
   * TEST 4: Restaurant model should allow custom rating
   */
  test("should allow setting custom rating", async () => {
    const restaurant = await restaurantModel.create({
      name: "Five Star Dining",
      description: "Premium experience",
      image: "fivestar.jpg",
      rating: 5.0,
    });

    expect(restaurant.rating).toBe(5.0);
  });

  /**
   * TEST 5: Restaurant model should allow custom delivery time
   */
  test("should allow setting custom deliveryTime", async () => {
    const restaurant = await restaurantModel.create({
      name: "Quick Bites",
      description: "Fast delivery",
      image: "quick.jpg",
      deliveryTime: "15-20 min",
    });

    expect(restaurant.deliveryTime).toBe("15-20 min");
  });

  /**
   * TEST 6: Restaurant model should fail validation if name is missing
   */
  test("should fail validation if name is missing", async () => {
    const invalidRestaurant = new restaurantModel({
      description: "Some description",
      image: "image.jpg",
    });

    await expect(invalidRestaurant.save()).rejects.toThrow();
  });

  /**
   * TEST 7: Restaurant model should fail validation if description is missing
   */
  test("should fail validation if description is missing", async () => {
    const invalidRestaurant = new restaurantModel({
      name: "Test Restaurant",
      image: "image.jpg",
    });

    await expect(invalidRestaurant.save()).rejects.toThrow();
  });

  /**
   * TEST 8: Restaurant model should fail validation if image is missing
   */
  test("should fail validation if image is missing", async () => {
    const invalidRestaurant = new restaurantModel({
      name: "Test Restaurant",
      description: "Some description",
    });

    await expect(invalidRestaurant.save()).rejects.toThrow();
  });

  /**
   * TEST 9: Restaurant model should allow finding by name
   */
  test("should find restaurant by name", async () => {
    await restaurantModel.create({
      name: "Unique Restaurant",
      description: "One of a kind",
      image: "unique.jpg",
    });

    const found = await restaurantModel.findOne({ name: "Unique Restaurant" });
    expect(found).toBeDefined();
    expect(found.name).toBe("Unique Restaurant");
  });

  /**
   * TEST 10: Restaurant model should support updating fields
   */
  test("should allow updating restaurant fields", async () => {
    const restaurant = await restaurantModel.create({
      name: "Old Name",
      description: "Old description",
      image: "old.jpg",
      rating: 4.0,
    });

    restaurant.name = "New Name";
    restaurant.rating = 4.8;
    await restaurant.save();

    const updated = await restaurantModel.findById(restaurant._id);
    expect(updated.name).toBe("New Name");
    expect(updated.rating).toBe(4.8);
  });

  /**
   * TEST 11: Restaurant model should support deletion
   */
  test("should allow deleting restaurant", async () => {
    const restaurant = await restaurantModel.create({
      name: "To Be Deleted",
      description: "This will be removed",
      image: "delete.jpg",
    });

    await restaurantModel.findByIdAndDelete(restaurant._id);

    const found = await restaurantModel.findById(restaurant._id);
    expect(found).toBeNull();
  });

  /**
   * TEST 12: Restaurant model should list all restaurants
   */
  test("should list all restaurants", async () => {
    await restaurantModel.create({
      name: "Restaurant 1",
      description: "First restaurant",
      image: "r1.jpg",
    });

    await restaurantModel.create({
      name: "Restaurant 2",
      description: "Second restaurant",
      image: "r2.jpg",
    });

    const restaurants = await restaurantModel.find({});
    expect(restaurants).toHaveLength(2);
  });

  /**
   * TEST 13: Restaurant model should filter by rating
   */
  test("should filter restaurants by rating", async () => {
    await restaurantModel.create({
      name: "Low Rated",
      description: "Needs improvement",
      image: "low.jpg",
      rating: 3.0,
    });

    await restaurantModel.create({
      name: "High Rated",
      description: "Excellent service",
      image: "high.jpg",
      rating: 4.8,
    });

    const highRated = await restaurantModel.find({ rating: { $gte: 4.5 } });
    expect(highRated).toHaveLength(1);
    expect(highRated[0].name).toBe("High Rated");
  });

  /**
   * TEST 14: Restaurant model should handle decimal ratings
   */
  test("should handle decimal ratings correctly", async () => {
    const restaurant = await restaurantModel.create({
      name: "Decimal Rating",
      description: "Testing decimals",
      image: "decimal.jpg",
      rating: 4.75,
    });

    expect(restaurant.rating).toBe(4.75);
  });

  /**
   * TEST 15: Restaurant model should return null for non-existent ID
   */
  test("should return null for non-existent restaurant ID", async () => {
    const fakeId = new mongoose.Types.ObjectId();
    const found = await restaurantModel.findById(fakeId);
    expect(found).toBeNull();
  });
});
