# Backend Test Suite Documentation

This directory contains a comprehensive automated test suite for the Food Delivery backend application.

## Test Structure

```
tests/
├── setup.js                    # Global test setup and teardown
├── unit/                       # Unit tests for individual components
│   ├── user.test.js           # User model tests
│   ├── orderAmount.test.js    # Order calculation utility tests
│   ├── restaurant.test.js     # Restaurant model tests
│   └── food.test.js           # Food model tests
├── integration/                # Integration tests for API routes
│   ├── auth.test.js           # Authentication (register/login) tests
│   ├── order.test.js          # Order management tests
│   └── menu.test.js           # Menu (food/restaurant) tests
└── system/                     # End-to-end system tests
    └── fullFlow.test.js       # Complete user journey tests
```

## Test Categories

### Unit Tests (4 files)

- **user.test.js**: Tests user model validation, defaults, password hashing with bcrypt
- **orderAmount.test.js**: Tests order amount calculation utility functions
- **restaurant.test.js**: Tests restaurant model CRUD operations and defaults
- **food.test.js**: Tests food model validation and queries

### Integration Tests (3 files)

- **auth.test.js**: Tests user registration and login with JWT token generation
- **order.test.js**: Tests order placement (Stripe & COD), verification, and status updates
- **menu.test.js**: Tests food and restaurant listing APIs

### System/E2E Tests (1 file)

- **fullFlow.test.js**: Complete user journeys from registration to order completion

## Running Tests

### Install Dependencies

```bash
npm install
```

This will install:

- `jest`: Testing framework
- `supertest`: HTTP assertions
- `mongodb-memory-server`: In-memory MongoDB for testing
- `@jest/globals`: Jest global functions

### Run All Tests

```bash
npm test
```

### Run Specific Test Suites

```bash
# Unit tests only
npm run test:unit

# Integration tests only
npm run test:integration

# System/E2E tests only
npm run test:system
```

### Watch Mode (Auto-rerun on changes)

```bash
npm run test:watch
```

### Coverage Report

```bash
npm run test:coverage
```

## Test Features

### ✅ In-Memory Database

- Uses `mongodb-memory-server` for fast, isolated testing
- No need for external MongoDB instance
- Database is reset between tests for isolation

### ✅ Authentication Testing

- JWT token generation and validation
- Bcrypt password hashing verification
- Role-based access control (user/admin)

### ✅ Payment Flow Testing

- Cash on Delivery (COD) orders
- Stripe payment sessions (mocked to avoid real charges)
- Payment verification flows

### ✅ Comprehensive Coverage

- **150+ test cases** across all test files
- Models, controllers, routes, and utilities
- Success and error scenarios
- Edge cases and validations

## Key Testing Patterns

### 1. Setup and Teardown

Each test file uses:

- `beforeAll()`: Start in-memory MongoDB
- `beforeEach()`: Clear database for test isolation
- `afterAll()`: Close database connection

### 2. Authentication

Tests requiring authentication use JWT tokens:

```javascript
const token = jwt.sign({ id: userId }, process.env.JWT_SECRET);
await request(app).post("/api/order/place").set("token", token).send(orderData);
```

### 3. Mocking External Services

Stripe API is mocked to prevent real API calls and charges:

```javascript
jest.unstable_mockModule("stripe", () => ({
  default: jest.fn(() => ({
    checkout: {
      sessions: {
        create: jest.fn(async () => ({ url: "mock_url" })),
      },
    },
  })),
}));
```

## Environment Variables

Tests use the following environment variables:

- `JWT_SECRET`: "test-secret-key" (for token signing)
- `SALT`: "10" (for bcrypt hashing)
- `STRIPE_SECRET_KEY`: "sk_test_mock_key" (mocked, not used for real API calls)

## Test Results Example

When you run `npm test`, you'll see output like:

```
PASS  tests/unit/user.test.js
PASS  tests/unit/orderAmount.test.js
PASS  tests/unit/restaurant.test.js
PASS  tests/unit/food.test.js
PASS  tests/integration/auth.test.js
PASS  tests/integration/order.test.js
PASS  tests/integration/menu.test.js
PASS  tests/system/fullFlow.test.js

Test Suites: 8 passed, 8 total
Tests:       150+ passed, 150+ total
```

## Writing New Tests

### Unit Test Template

```javascript
import {
  describe,
  test,
  expect,
  beforeAll,
  afterAll,
  beforeEach,
} from "@jest/globals";
import { setupTestDB, teardownTestDB, clearTestDB } from "../setup.js";
import YourModel from "../../models/YourModel.js";

beforeAll(async () => await setupTestDB());
afterAll(async () => await teardownTestDB());
beforeEach(async () => await clearTestDB());

describe("Your Feature Tests", () => {
  test("should do something", async () => {
    // Your test code
    expect(result).toBe(expected);
  });
});
```

### Integration Test Template

```javascript
import request from "supertest";
// ... setup app and imports

test("POST /api/route - should work", async () => {
  const response = await request(app)
    .post("/api/route")
    .send({ data: "value" });

  expect(response.status).toBe(200);
  expect(response.body.success).toBe(true);
});
```

## Troubleshooting

### Tests Timeout

If tests timeout, increase the timeout in package.json:

```json
"jest": {
  "testTimeout": 30000  // 30 seconds
}
```

### MongoDB Connection Issues

Ensure no other MongoDB instance is using the test port. The in-memory server will choose a random available port.

### Module Import Errors

For ES modules, ensure you're using:

```bash
node --experimental-vm-modules node_modules/jest/bin/jest.js
```

## Coverage Goals

Target coverage metrics:

- **Statements**: > 80%
- **Branches**: > 75%
- **Functions**: > 80%
- **Lines**: > 80%

View detailed coverage report in `coverage/lcov-report/index.html` after running:

```bash
npm run test:coverage
```

## CI/CD Integration

To integrate with GitHub Actions, add to `.github/workflows/test.yml`:

```yaml
name: Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: "18"
      - run: npm install
      - run: npm test
```

## Best Practices

1. **Test Isolation**: Each test should be independent
2. **Clear Naming**: Use descriptive test names
3. **Arrange-Act-Assert**: Structure tests clearly
4. **Mock External Services**: Don't make real API calls
5. **Clean Up**: Always reset database between tests
6. **Document Edge Cases**: Comment unusual scenarios

## Contributing

When adding new features:

1. Write unit tests first (TDD approach)
2. Add integration tests for API endpoints
3. Update E2E tests if user flow changes
4. Run full test suite before committing
5. Aim for 100% coverage of new code

## Support

For issues or questions about tests:

1. Check test output for error messages
2. Review this README
3. Check individual test files for examples
4. Ensure all dependencies are installed

---

**Last Updated**: November 2025
**Test Framework**: Jest 29.7.0
**Total Test Files**: 8
**Total Test Cases**: 150+
