/**
 * UNIT TESTS: Order Amount Calculation
 * Tests order amount calculation utility functions
 */

import { describe, test, expect } from "@jest/globals";
import {
  calculateOrderAmount,
  validateOrderAmount,
} from "../../utils/orderAmount.js";

describe("Order Amount Calculation - Unit Tests", () => {
  /**
   * TEST 1: Calculate total with single item
   */
  test("should calculate total for single item correctly", () => {
    const items = [{ name: "Pizza", price: 12.99, quantity: 1 }];

    const total = calculateOrderAmount(items, 2);
    expect(total).toBe(14.99);
  });

  /**
   * TEST 2: Calculate total with multiple items
   */
  test("should calculate total for multiple items correctly", () => {
    const items = [
      { name: "Pizza", price: 12.99, quantity: 2 },
      { name: "Burger", price: 8.5, quantity: 1 },
      { name: "Fries", price: 3.0, quantity: 3 },
    ];

    // (12.99 * 2) + (8.50 * 1) + (3.00 * 3) + 2 = 25.98 + 8.50 + 9.00 + 2 = 45.48
    const total = calculateOrderAmount(items, 2);
    expect(total).toBeCloseTo(45.48, 2);
  });

  /**
   * TEST 3: Calculate total with custom delivery fee
   */
  test("should calculate total with custom delivery fee", () => {
    const items = [{ name: "Pasta", price: 10.0, quantity: 1 }];

    const total = calculateOrderAmount(items, 5);
    expect(total).toBe(15.0);
  });

  /**
   * TEST 4: Calculate total with default delivery fee (2)
   */
  test("should use default delivery fee of 2 when not provided", () => {
    const items = [{ name: "Salad", price: 7.0, quantity: 1 }];

    const total = calculateOrderAmount(items);
    expect(total).toBe(9.0);
  });

  /**
   * TEST 5: Handle items without quantity (default to 1)
   */
  test("should default quantity to 1 if not specified", () => {
    const items = [{ name: "Sandwich", price: 6.5 }];

    const total = calculateOrderAmount(items, 2);
    expect(total).toBe(8.5);
  });

  /**
   * TEST 6: Handle items with zero price
   */
  test("should handle items with zero price", () => {
    const items = [
      { name: "Free Item", price: 0, quantity: 1 },
      { name: "Paid Item", price: 10, quantity: 1 },
    ];

    const total = calculateOrderAmount(items, 2);
    expect(total).toBe(12.0);
  });

  /**
   * TEST 7: Throw error for empty items array
   */
  test("should throw error for empty items array", () => {
    expect(() => {
      calculateOrderAmount([], 2);
    }).toThrow("Items must be a non-empty array");
  });

  /**
   * TEST 8: Throw error for non-array items
   */
  test("should throw error for non-array items", () => {
    expect(() => {
      calculateOrderAmount("not an array", 2);
    }).toThrow("Items must be a non-empty array");

    expect(() => {
      calculateOrderAmount(null, 2);
    }).toThrow("Items must be a non-empty array");
  });

  /**
   * TEST 9: Calculate with fractional quantities (edge case)
   */
  test("should handle fractional quantities", () => {
    const items = [{ name: "Item", price: 10, quantity: 2.5 }];

    const total = calculateOrderAmount(items, 2);
    expect(total).toBe(27.0);
  });

  /**
   * TEST 10: Validate order amount - matching amounts
   */
  test("should validate matching amounts as true", () => {
    const expected = 25.99;
    const calculated = 25.99;

    const isValid = validateOrderAmount(expected, calculated);
    expect(isValid).toBe(true);
  });

  /**
   * TEST 11: Validate order amount - slightly different amounts (within tolerance)
   */
  test("should validate amounts within tolerance as true", () => {
    const expected = 25.99;
    const calculated = 25.9901; // Within 0.01 tolerance

    const isValid = validateOrderAmount(expected, calculated);
    expect(isValid).toBe(true);
  });

  /**
   * TEST 12: Validate order amount - significantly different amounts
   */
  test("should validate significantly different amounts as false", () => {
    const expected = 25.99;
    const calculated = 30.0;

    const isValid = validateOrderAmount(expected, calculated);
    expect(isValid).toBe(false);
  });

  /**
   * TEST 13: Calculate total with large quantities
   */
  test("should handle large quantities correctly", () => {
    const items = [{ name: "Bulk Item", price: 1.5, quantity: 100 }];

    const total = calculateOrderAmount(items, 2);
    expect(total).toBe(152.0);
  });

  /**
   * TEST 14: Calculate total with decimal prices
   */
  test("should handle decimal prices correctly", () => {
    const items = [
      { name: "Item 1", price: 12.345, quantity: 2 },
      { name: "Item 2", price: 5.678, quantity: 1 },
    ];

    // (12.345 * 2) + (5.678 * 1) + 2 = 24.69 + 5.678 + 2 = 32.368
    const total = calculateOrderAmount(items, 2);
    expect(total).toBeCloseTo(32.368, 3);
  });
});
