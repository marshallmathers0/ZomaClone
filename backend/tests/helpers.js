/**
 * Test Helper Utilities
 * Common helper functions for testing
 */

import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

/**
 * Generate a test JWT token for a user
 * @param {String} userId - User ID to include in token
 * @param {String} secret - JWT secret (defaults to test secret)
 * @returns {String} - JWT token
 */
export const generateTestToken = (userId, secret = "test-secret-key") => {
  return jwt.sign({ id: userId }, secret, { expiresIn: "7d" });
};

/**
 * Hash a password using bcrypt (for test data)
 * @param {String} password - Plain text password
 * @param {Number} saltRounds - Number of salt rounds (default: 10)
 * @returns {Promise<String>} - Hashed password
 */
export const hashPassword = async (password, saltRounds = 10) => {
  const salt = await bcrypt.genSalt(saltRounds);
  return await bcrypt.hash(password, salt);
};

/**
 * Create a mock user object
 * @param {Object} overrides - Properties to override default user
 * @returns {Object} - Mock user object
 */
export const createMockUser = (overrides = {}) => {
  return {
    name: "Test User",
    email: "test@example.com",
    password: "password123",
    role: "user",
    cartData: {},
    ...overrides,
  };
};

/**
 * Create a mock order object
 * @param {String} userId - User ID for the order
 * @param {Object} overrides - Properties to override default order
 * @returns {Object} - Mock order object
 */
export const createMockOrder = (userId, overrides = {}) => {
  return {
    userId: userId,
    items: [{ name: "Test Item", price: 10.0, quantity: 1 }],
    amount: 12.0,
    address: {
      street: "123 Test St",
      city: "Test City",
      state: "TS",
      zipCode: "12345",
    },
    status: "Food Processing",
    payment: false,
    paymentMethod: "stripe",
    paymentStatus: "pending",
    ...overrides,
  };
};

/**
 * Create a mock food item object
 * @param {Object} overrides - Properties to override default food
 * @returns {Object} - Mock food object
 */
export const createMockFood = (overrides = {}) => {
  return {
    name: "Test Food",
    description: "Delicious test food",
    price: 10.0,
    image: "test.jpg",
    category: "Test Category",
    restaurant: "All Restaurants",
    ...overrides,
  };
};

/**
 * Create a mock restaurant object
 * @param {Object} overrides - Properties to override default restaurant
 * @returns {Object} - Mock restaurant object
 */
export const createMockRestaurant = (overrides = {}) => {
  return {
    name: "Test Restaurant",
    description: "A test restaurant",
    image: "restaurant.jpg",
    rating: 4.5,
    deliveryTime: "30-40 min",
    ...overrides,
  };
};

/**
 * Wait for a specific amount of time (for async operations)
 * @param {Number} ms - Milliseconds to wait
 * @returns {Promise} - Resolves after specified time
 */
export const wait = (ms) => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

/**
 * Mock Stripe session object
 * @param {Object} params - Parameters for the session
 * @returns {Object} - Mock Stripe session
 */
export const createMockStripeSession = (params = {}) => {
  return {
    id: "mock_session_" + Date.now(),
    url: "https://checkout.stripe.com/mock_session",
    payment_status: "unpaid",
    ...params,
  };
};

/**
 * Generate random email for testing
 * @returns {String} - Random email address
 */
export const generateRandomEmail = () => {
  const random = Math.random().toString(36).substring(7);
  return `test-${random}@example.com`;
};

/**
 * Validate response structure
 * @param {Object} response - Response object to validate
 * @param {Boolean} expectSuccess - Whether to expect success: true
 * @returns {Boolean} - True if valid structure
 */
export const validateResponseStructure = (response, expectSuccess = true) => {
  return (
    response.body &&
    typeof response.body.success === "boolean" &&
    response.body.success === expectSuccess
  );
};

/**
 * Extract error message from response
 * @param {Object} response - Response object
 * @returns {String} - Error message or empty string
 */
export const getErrorMessage = (response) => {
  return response.body?.message || "";
};

/**
 * Check if string is valid JWT token
 * @param {String} token - Token to validate
 * @returns {Boolean} - True if valid JWT format
 */
export const isValidJWT = (token) => {
  if (!token || typeof token !== "string") return false;
  const parts = token.split(".");
  return parts.length === 3;
};

/**
 * Decode JWT token without verification (for testing)
 * @param {String} token - JWT token
 * @returns {Object} - Decoded payload
 */
export const decodeToken = (token) => {
  try {
    const payload = token.split(".")[1];
    return JSON.parse(Buffer.from(payload, "base64").toString());
  } catch (error) {
    return null;
  }
};

export default {
  generateTestToken,
  hashPassword,
  createMockUser,
  createMockOrder,
  createMockFood,
  createMockRestaurant,
  wait,
  createMockStripeSession,
  generateRandomEmail,
  validateResponseStructure,
  getErrorMessage,
  isValidJWT,
  decodeToken,
};
