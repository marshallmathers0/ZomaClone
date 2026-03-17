# Developer Guide



## Table of Contents
1. [Project Setup](#project-setup)
2. [Architecture Overview](#architecture-overview)
3. [Development Workflow](#development-workflow)
4. [Testing](#testing)
5. [Deployment](#deployment)
6. [API Integration](#api-integration)
7. [Database Schema](#database-schema)
8. [Best Practices](#best-practices)

---

## Project Setup

### Prerequisites

- Node.js (v18 or higher)
- MongoDB (v6 or higher)
- npm or yarn package manager
- Git
- Stripe account (for payment integration)

### Environment Variables

Create `.env` file in the `backend/` directory:

```env
# Server Configuration
PORT=4000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/food-delivery
# OR for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/food-delivery

# JWT Secret
JWT_SECRET=your_super_secret_jwt_key_here

# Stripe
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173

# Admin URL (for CORS)
ADMIN_URL=http://localhost:5174
```

### Installation Steps

1. **Clone the Repository**

   ```bash
   git clone https://github.com/pestechnology/PESU_RR_AIML_B_P13_An_online_food_delivery_system_ZomaClone.git
   cd PESU_RR_AIML_B_P13_An_online_food_delivery_system_ZomaClone
   ```

2. **Install Backend Dependencies**

   ```bash
   cd backend
   npm install
   ```

3. **Install Frontend Dependencies**

   ```bash
   cd ../frontend
   npm install
   ```

4. **Install Admin Dependencies**

   ```bash
   cd ../admin
   npm install
   ```

5. **Initialize Database**
   ```bash
   cd ../backend
   npm run init-restaurants
   ```

---

## Architecture Overview

### Technology Stack

**Backend**:

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcrypt
- **Payment**: Stripe API
- **File Upload**: Multer
- **Testing**: Jest, Supertest, MongoDB Memory Server

**Frontend & Admin**:

- **Framework**: React 18
- **Build Tool**: Vite
- **Routing**: React Router DOM v6
- **HTTP Client**: Axios
- **Notifications**: React Toastify
- **Styling**: CSS

### Project Structure

```
├── backend/                 # Express.js API server
│   ├── config/             # Configuration files
│   │   └── db.js          # MongoDB connection
│   ├── controllers/        # Request handlers
│   │   ├── cartController.js
│   │   ├── foodController.js
│   │   ├── orderController.js
│   │   ├── restaurantController.js
│   │   └── userController.js
│   ├── middleware/         # Express middleware
│   │   └── auth.js        # JWT authentication
│   ├── models/            # Mongoose schemas
│   │   ├── foodModel.js
│   │   ├── orderModel.js
│   │   ├── restaurantModel.js
│   │   └── userModel.js
│   ├── routes/            # API routes
│   │   ├── cartRoute.js
│   │   ├── foodRoute.js
│   │   ├── orderRoute.js
│   │   ├── restaurantRoute.js
│   │   └── userRoute.js
│   ├── tests/             # Test suite
│   │   ├── unit/          # Unit tests
│   │   ├── integration/   # Integration tests
│   │   └── system/        # E2E tests
│   ├── utils/             # Utility functions
│   ├── uploads/           # Uploaded images
│   └── server.js          # Entry point
├── frontend/              # Customer-facing React app
│   └── src/
│       ├── components/    # Reusable components
│       ├── context/       # React Context (state)
│       ├── pages/         # Page components
│       └── assets/        # Images, icons
└── admin/                 # Admin panel React app
    └── src/
        ├── components/    # Admin components
        ├── pages/         # Admin pages
        └── context/       # State management
```

---

## Development Workflow

### Running the Application

**1. Start Backend Server**

```bash
cd backend
npm run server
```

Server runs on: `http://localhost:4000`

**2. Start Frontend**

```bash
cd frontend
npm run dev
```

Frontend runs on: `http://localhost:5173`

**3. Start Admin Panel**

```bash
cd admin
npm run dev
```

Admin runs on: `http://localhost:5174`

### Development Commands

**Backend**:

```bash
npm run server          # Start with nodemon (auto-reload)
npm test                # Run all tests
npm run test:unit       # Run unit tests only
npm run test:integration # Run integration tests
npm run test:coverage   # Generate coverage report
npm run init-restaurants # Initialize sample data
```

**Frontend/Admin**:

```bash
npm run dev     # Development server
npm run build   # Production build
npm run preview # Preview production build
npm run lint    # Run ESLint
```

### Git Workflow

**Branching Strategy**:

```
main              # Production-ready code
  ↑
Development       # Integration branch
  ↑
feature/*         # Feature branches
bugfix/*          # Bug fixes
hotfix/*          # Urgent production fixes
```

**Creating a Feature**:

```bash
git checkout Development
git pull origin Development
git checkout -b feature/your-feature-name

# Make changes
git add .
git commit -m "feat: Add your feature description"
git push origin feature/your-feature-name

# Create Pull Request to Development
```

**Commit Convention**:

- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation
- `style:` Code style (formatting)
- `refactor:` Code refactoring
- `test:` Add/update tests
- `chore:` Maintenance tasks

---

## Testing

### Test Structure

```
backend/tests/
├── unit/              # Unit tests (models, utilities)
│   ├── user.test.js
│   ├── food.test.js
│   ├── restaurant.test.js
│   └── orderAmount.test.js
├── integration/       # API endpoint tests
│   ├── auth.test.js
│   ├── menu.test.js
│   └── order.test.js
├── system/           # End-to-end tests
│   └── fullFlow.test.js
├── setup.js          # Test configuration
└── helpers.js        # Test utilities
```

### Running Tests

```bash
# All tests
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage

# Specific test file
npm test -- auth.test.js

# Specific test suite
npm test -- --testNamePattern="User Registration"
```

### Writing Tests

**Unit Test Example**:

```javascript
import { describe, it, expect } from "@jest/globals";
import userModel from "../../models/userModel.js";

describe("User Model", () => {
  it("should hash password before saving", async () => {
    const user = new userModel({
      name: "Test User",
      email: "test@example.com",
      password: "plainPassword",
    });

    await user.save();
    expect(user.password).not.toBe("plainPassword");
  });
});
```

**Integration Test Example**:

```javascript
import request from "supertest";
import express from "express";
import userRouter from "../../routes/userRoute.js";

const app = express();
app.use(express.json());
app.use("/api/user", userRouter);

describe("POST /api/user/register", () => {
  it("should register a new user", async () => {
    const res = await request(app).post("/api/user/register").send({
      name: "John Doe",
      email: "john@example.com",
      password: "password123",
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
  });
});
```

### Test Coverage Goals

- **Overall**: > 80%
- **Controllers**: > 85%
- **Models**: > 90%
- **Routes**: > 80%
- **Utils**: > 95%

---

## Deployment

### Production Build

**Backend**:

```bash
cd backend
npm install --production
```

**Frontend**:

```bash
cd frontend
npm run build
# Build output: dist/
```

**Admin**:

```bash
cd admin
npm run build
# Build output: dist/
```

### Environment Configuration

**Production `.env`**:

```env
NODE_ENV=production
PORT=4000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/food-delivery
JWT_SECRET=<strong_production_secret>
STRIPE_SECRET_KEY=sk_live_<your_live_key>
FRONTEND_URL=https://yourdomain.com
ADMIN_URL=https://admin.yourdomain.com
```

### Deployment Platforms

**Backend Options**:

- Heroku
- Railway
- Render
- AWS EC2
- DigitalOcean

**Frontend/Admin Options**:

- Vercel
- Netlify
- GitHub Pages
- AWS S3 + CloudFront

### CI/CD Pipeline

GitHub Actions workflow (`.github/workflows/ci.yml`):

- **Build**: Compile code
- **Test**: Run test suite
- **Coverage**: Check coverage thresholds
- **Lint**: Code quality checks
- **Security**: Dependency audit

---

## API Integration

### Making API Calls

**Frontend Example** (`StoreContext.jsx`):

```javascript
import axios from "axios";

const url = "http://localhost:4000";

// Add to cart
const addToCart = async (itemId) => {
  const response = await axios.post(
    `${url}/api/cart/add`,
    { itemId },
    { headers: { token: localStorage.getItem("token") } }
  );

  if (response.data.success) {
    // Update cart state
  }
};
```

**Admin Example**:

```javascript
const addFood = async (formData) => {
  const response = await axios.post(`${url}/api/food/add`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return response.data;
};
```

### Error Handling

```javascript
try {
  const response = await axios.post("/api/order/place", orderData);
  if (response.data.success) {
    // Handle success
  }
} catch (error) {
  if (error.response) {
    // Server responded with error
    console.error("Error:", error.response.data.message);
  } else if (error.request) {
    // No response received
    console.error("Network error");
  }
}
```

---

## Database Schema

### User Schema

```javascript
{
  name: String (required),
  email: String (required, unique),
  password: String (required, hashed),
  cartData: Object (default: {}),
  createdAt: Date
}
```

### Food Schema

```javascript
{
  name: String (required),
  description: String (required),
  price: Number (required),
  image: String (required),
  category: String (required),
  restaurantId: ObjectId (ref: 'restaurant'),
  createdAt: Date
}
```

### Restaurant Schema

```javascript
{
  name: String (required),
  cuisine: String (required),
  location: String (required),
  rating: Number (default: 0),
  deliveryTime: String,
  isActive: Boolean (default: true),
  createdAt: Date
}
```

### Order Schema

```javascript
{
  userId: ObjectId (ref: 'user', required),
  items: Array (required),
  amount: Number (required),
  address: Object (required),
  status: String (default: "Food Processing"),
  payment: Boolean (default: false),
  date: Date (default: Date.now)
}
```

---

## Best Practices

### Code Quality

1. **Use ES6+ Features**:

   - Arrow functions
   - Destructuring
   - Template literals
   - Async/await

2. **Error Handling**:

   ```javascript
   try {
     // Code that might throw
   } catch (error) {
     console.error(error);
     res.json({ success: false, message: error.message });
   }
   ```

3. **Validation**:

   ```javascript
   if (!name || !email || !password) {
     return res.json({
       success: false,
       message: "Missing required fields",
     });
   }
   ```

4. **Security**:
   - Never commit `.env` files
   - Use HTTPS in production
   - Validate all user inputs
   - Sanitize database queries
   - Use prepared statements (Mongoose does this)

### Performance

1. **Database Indexing**:

   ```javascript
   userSchema.index({ email: 1 });
   foodSchema.index({ restaurantId: 1 });
   ```

2. **Pagination**:

   ```javascript
   const page = parseInt(req.query.page) || 1;
   const limit = 20;
   const skip = (page - 1) * limit;

   const foods = await foodModel.find().limit(limit).skip(skip);
   ```

3. **Caching**:
   - Use Redis for frequently accessed data
   - Cache restaurant lists
   - Cache food menus

### React Best Practices

1. **Component Structure**:

   - Small, reusable components
   - Separate logic from presentation
   - Use custom hooks for shared logic

2. **State Management**:

   - Use Context for global state
   - Keep component state minimal
   - Lift state up when needed

3. **Performance**:
   - Use `React.memo()` for expensive renders
   - Implement lazy loading for images
   - Code splitting with `React.lazy()`

---

## Debugging

### Backend Debugging

**Enable Debug Logs**:

```javascript
// Add to server.js
if (process.env.NODE_ENV === "development") {
  app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
  });
}
```

**VS Code Launch Config**:

```json
{
  "type": "node",
  "request": "launch",
  "name": "Debug Backend",
  "program": "${workspaceFolder}/backend/server.js",
  "env": {
    "NODE_ENV": "development"
  }
}
```

### Frontend Debugging

**React DevTools**: Install browser extension

**Console Logging**:

```javascript
useEffect(() => {
  console.log("Cart updated:", cartItems);
}, [cartItems]);
```

---

## Common Issues



### MongoDB Connection Failed

- Check MongoDB is running
- Verify connection string
- Check network/firewall settings

### CORS Errors

- Verify `FRONTEND_URL` in `.env`
- Check CORS configuration in `server.js`

### JWT Token Issues

- Check token expiration
- Verify `JWT_SECRET` matches
- Ensure token is sent in headers



### Image Upload Fails

- Check file size limits
- Verify `uploads/` directory exists
- Check file permissions

---

## Resources

- [Express.js Documentation](https://expressjs.com/)
- [React Documentation](https://react.dev/)
- [MongoDB Manual](https://docs.mongodb.com/)
- [Stripe API Reference](https://stripe.com/docs/api)
- [Jest Documentation](https://jestjs.io/)

---

_Last Updated: November 14, 2025_


