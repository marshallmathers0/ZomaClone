# Quick Start Guide - Running Tests

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn

## Installation

1. Navigate to the backend directory:

```bash
cd backend
```

2. Install all dependencies (including test dependencies):

```bash
npm install
```

This will install:

- Jest (testing framework)
- Supertest (HTTP testing)
- MongoDB Memory Server (in-memory database)
- All production dependencies

## Running Tests

### Run All Tests

```bash
npm test
```

### Run Specific Test Categories

**Unit Tests Only** (fastest):

```bash
npm run test:unit
```

**Integration Tests Only**:

```bash
npm run test:integration
```

**System/E2E Tests Only**:

```bash
npm run test:system
```

### Development Mode

**Watch Mode** (auto-rerun on file changes):

```bash
npm run test:watch
```

**Coverage Report**:

```bash
npm run test:coverage
```

## Expected Output

When tests run successfully, you'll see:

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
Snapshots:   0 total
Time:        XX.XXXs
```

## What's Being Tested?

### Unit Tests (4 files, ~60 tests)

- ✅ User model validation and password hashing
- ✅ Order amount calculations
- ✅ Restaurant model CRUD operations
- ✅ Food model validation and queries

### Integration Tests (3 files, ~40 tests)

- ✅ User registration with bcrypt and JWT
- ✅ User login and authentication
- ✅ Order placement (COD and Stripe)
- ✅ Order verification and status updates
- ✅ Menu browsing (food and restaurants)

### System/E2E Tests (1 file, ~10 tests)

- ✅ Complete user registration → order flow
- ✅ Multiple users ordering concurrently
- ✅ Admin order management workflow
- ✅ Payment verification flows

## Test Database

Tests use **mongodb-memory-server**, which:

- ✅ Runs in-memory (no external MongoDB needed)
- ✅ Starts automatically when tests run
- ✅ Cleans up after tests complete
- ✅ Isolated from production data

## Troubleshooting

### Issue: Tests timeout

**Solution**: Tests have 30s timeout. If still timing out, check your internet connection (for downloading MongoDB binaries on first run).

### Issue: Module not found errors

**Solution**:

```bash
npm install
```

### Issue: Port already in use

**Solution**: mongodb-memory-server uses random ports. If you see this error, close other MongoDB instances.

### Issue: Coverage directory already exists

**Solution**: Delete the coverage folder and re-run:

```bash
rm -rf coverage
npm run test:coverage
```

## Next Steps

1. Run all tests: `npm test`
2. Check coverage: `npm run test:coverage`
3. Open coverage report: `coverage/lcov-report/index.html`
4. Review test files in `tests/` directory

## Test File Structure

```
tests/
├── setup.js              # DB setup/teardown
├── helpers.js            # Test utilities
├── README.md             # Full documentation
├── unit/                 # Unit tests
│   ├── user.test.js
│   ├── orderAmount.test.js
│   ├── restaurant.test.js
│   └── food.test.js
├── integration/          # API tests
│   ├── auth.test.js
│   ├── order.test.js
│   └── menu.test.js
└── system/               # E2E tests
    └── fullFlow.test.js
```

## Need Help?

- Read the full documentation: `tests/README.md`
- Check individual test files for examples
- Review Jest documentation: https://jestjs.io/

---

**Ready to test?** Run `npm test` now! 🚀
