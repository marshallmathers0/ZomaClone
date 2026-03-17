/**
 * Utility function to calculate order total amount
 * @param {Array} items - Array of order items with price and quantity
 * @param {Number} deliveryFee - Delivery charge (default: 2)
 * @returns {Number} - Total order amount
 */
export const calculateOrderAmount = (items, deliveryFee = 2) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("Items must be a non-empty array");
  }

  const itemsTotal = items.reduce((total, item) => {
    const price = item.price || 0;
    const quantity = item.quantity || 1;
    return total + price * quantity;
  }, 0);

  return itemsTotal + deliveryFee;
};

/**
 * Validate order amount calculation
 * @param {Number} expectedAmount - Expected total amount
 * @param {Number} calculatedAmount - Calculated total amount
 * @returns {Boolean} - True if amounts match
 */
export const validateOrderAmount = (expectedAmount, calculatedAmount) => {
  return Math.abs(expectedAmount - calculatedAmount) < 0.01;
};
