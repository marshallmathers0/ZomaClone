/**
 * UNIT TESTS: Food Model
 * Tests food model validation, schema defaults, and CRUD operations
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
import foodModel from "../../models/foodModel.js";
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

describe("Food Model - Unit Tests", () => {
  /**
   * TEST 1: Food model should create a valid food item with all required fields
   */
  test("should create a food item with valid data", async () => {
    const foodData = {
      name: "Margherita Pizza",
      description: "Classic cheese pizza",
      price: 12.99,
      image: "margherita.jpg",
      category: "Pizza",
    };

    const food = await foodModel.create(foodData);

    expect(food._id).toBeDefined();
    expect(food.name).toBe(foodData.name);
    expect(food.description).toBe(foodData.description);
    expect(food.price).toBe(foodData.price);
    expect(food.image).toBe(foodData.image);
    expect(food.category).toBe(foodData.category);
  });

  /**
   * TEST 2: Food model should set default restaurant to "All Restaurants"
   */
  test('should default restaurant to "All Restaurants" if not specified', async () => {
    const food = await foodModel.create({
      name: "Cheeseburger",
      description: "Juicy beef burger",
      price: 8.99,
      image: "burger.jpg",
      category: "Burgers",
    });

    expect(food.restaurant).toBe("All Restaurants");
  });

  /**
   * TEST 3: Food model should allow custom restaurant value
   */
  test("should allow setting custom restaurant", async () => {
    const food = await foodModel.create({
      name: "Pepperoni Pizza",
      description: "Pizza with pepperoni",
      price: 14.99,
      image: "pepperoni.jpg",
      category: "Pizza",
      restaurant: "Pizza Palace",
    });

    expect(food.restaurant).toBe("Pizza Palace");
  });

  /**
   * TEST 4: Food model should fail validation if name is missing
   */
  test("should fail validation if name is missing", async () => {
    const invalidFood = new foodModel({
      description: "Some food",
      price: 10.0,
      image: "food.jpg",
      category: "Category",
    });

    await expect(invalidFood.save()).rejects.toThrow();
  });

  /**
   * TEST 5: Food model should fail validation if description is missing
   */
  test("should fail validation if description is missing", async () => {
    const invalidFood = new foodModel({
      name: "Test Food",
      price: 10.0,
      image: "food.jpg",
      category: "Category",
    });

    await expect(invalidFood.save()).rejects.toThrow();
  });

  /**
   * TEST 6: Food model should fail validation if price is missing
   */
  test("should fail validation if price is missing", async () => {
    const invalidFood = new foodModel({
      name: "Test Food",
      description: "Some food",
      image: "food.jpg",
      category: "Category",
    });

    await expect(invalidFood.save()).rejects.toThrow();
  });

  /**
   * TEST 7: Food model should fail validation if image is missing
   */
  test("should fail validation if image is missing", async () => {
    const invalidFood = new foodModel({
      name: "Test Food",
      description: "Some food",
      price: 10.0,
      category: "Category",
    });

    await expect(invalidFood.save()).rejects.toThrow();
  });

  /**
   * TEST 8: Food model should fail validation if category is missing
   */
  test("should fail validation if category is missing", async () => {
    const invalidFood = new foodModel({
      name: "Test Food",
      description: "Some food",
      price: 10.0,
      image: "food.jpg",
    });

    await expect(invalidFood.save()).rejects.toThrow();
  });

  /**
   * TEST 9: Food model should find food items by category
   */
  test("should find food items by category", async () => {
    await foodModel.create({
      name: "Pizza 1",
      description: "First pizza",
      price: 10.0,
      image: "p1.jpg",
      category: "Pizza",
    });

    await foodModel.create({
      name: "Pizza 2",
      description: "Second pizza",
      price: 12.0,
      image: "p2.jpg",
      category: "Pizza",
    });

    await foodModel.create({
      name: "Burger 1",
      description: "A burger",
      price: 8.0,
      image: "b1.jpg",
      category: "Burgers",
    });

    const pizzas = await foodModel.find({ category: "Pizza" });
    expect(pizzas).toHaveLength(2);
  });

  /**
   * TEST 10: Food model should find food items by restaurant
   */
  test("should find food items by restaurant", async () => {
    await foodModel.create({
      name: "Item 1",
      description: "First item",
      price: 10.0,
      image: "i1.jpg",
      category: "Category",
      restaurant: "Restaurant A",
    });

    await foodModel.create({
      name: "Item 2",
      description: "Second item",
      price: 12.0,
      image: "i2.jpg",
      category: "Category",
      restaurant: "Restaurant A",
    });

    const items = await foodModel.find({ restaurant: "Restaurant A" });
    expect(items).toHaveLength(2);
  });

  /**
   * TEST 11: Food model should support updating fields
   */
  test("should allow updating food fields", async () => {
    const food = await foodModel.create({
      name: "Old Name",
      description: "Old description",
      price: 10.0,
      image: "old.jpg",
      category: "Old Category",
    });

    food.name = "New Name";
    food.price = 15.0;
    await food.save();

    const updated = await foodModel.findById(food._id);
    expect(updated.name).toBe("New Name");
    expect(updated.price).toBe(15.0);
  });

  /**
   * TEST 12: Food model should support deletion
   */
  test("should allow deleting food item", async () => {
    const food = await foodModel.create({
      name: "To Be Deleted",
      description: "Will be removed",
      price: 10.0,
      image: "delete.jpg",
      category: "Category",
    });

    await foodModel.findByIdAndDelete(food._id);

    const found = await foodModel.findById(food._id);
    expect(found).toBeNull();
  });

  /**
   * TEST 13: Food model should list all food items
   */
  test("should list all food items", async () => {
    await foodModel.create({
      name: "Food 1",
      description: "First food",
      price: 10.0,
      image: "f1.jpg",
      category: "Category",
    });

    await foodModel.create({
      name: "Food 2",
      description: "Second food",
      price: 12.0,
      image: "f2.jpg",
      category: "Category",
    });

    const foods = await foodModel.find({});
    expect(foods).toHaveLength(2);
  });

  /**
   * TEST 14: Food model should filter by price range
   */
  test("should filter food items by price range", async () => {
    await foodModel.create({
      name: "Cheap Item",
      description: "Budget friendly",
      price: 5.0,
      image: "cheap.jpg",
      category: "Budget",
    });

    await foodModel.create({
      name: "Expensive Item",
      description: "Premium quality",
      price: 25.0,
      image: "expensive.jpg",
      category: "Premium",
    });

    const affordableFoods = await foodModel.find({ price: { $lte: 10.0 } });
    expect(affordableFoods).toHaveLength(1);
    expect(affordableFoods[0].name).toBe("Cheap Item");
  });

  /**
   * TEST 15: Food model should handle decimal prices
   */
  test("should handle decimal prices correctly", async () => {
    const food = await foodModel.create({
      name: "Decimal Price",
      description: "Testing decimals",
      price: 12.99,
      image: "decimal.jpg",
      category: "Test",
    });

    expect(food.price).toBe(12.99);
  });

  /**
   * TEST 16: Food model should return null for non-existent ID
   */
  test("should return null for non-existent food ID", async () => {
    const fakeId = new mongoose.Types.ObjectId();
    const found = await foodModel.findById(fakeId);
    expect(found).toBeNull();
  });
});
