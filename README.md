# An online food delivery system

**Project ID:** P13  
**Course:** UE23CS341A  
**Academic Year:** 2025  
**Semester:** 5th Sem  
**Campus:** RR  
**Branch:** AIML  
**Section:** B  
**Team:** ZomaClone

## 📋 Project Description

A Swiggy/Zomato kind of app

This repository contains the source code and documentation for the An online food delivery system project, developed as part of the UE23CS341A course at PES University.

## 🧑‍💻 Development Team (ZomaClone)

- [@pes1ug23am090](https://github.com/pes1ug23am090) - Scrum Master
- [@Chirag-b-l](https://github.com/Chirag-b-l) - Developer Team
- [@ishaagowda](https://github.com/ishaagowda) - Developer Team
- [@pes1ug23am122-ctrl](https://github.com/pes1ug23am122-ctrl) - Developer Team

## 👨‍🏫 Teaching Assistant

- [@Amrutha-PES](https://github.com/Amrutha-PES)
- [@VenomBlood1207](https://github.com/VenomBlood1207)

## 👨‍⚖️ Faculty Supervisor

- [@Arpitha035](https://github.com/Arpitha035)

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **MongoDB** (v6 or higher) - [Download](https://www.mongodb.com/try/download/community) or use [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- **npm** or **yarn** package manager (comes with Node.js)
- **Git** - [Download](https://git-scm.com/downloads)
- **Stripe Account** (for payment integration) - [Sign up](https://stripe.com/)
- **Code Editor** (VS Code recommended) - [Download](https://code.visualstudio.com/)

### Installation

1. Clone the repository

   ```bash
   git clone https://github.com/pestechnology/PESU_RR_AIML_B_P13_An_online_food_delivery_system_ZomaClone.git
   cd PESU_RR_AIML_B_P13_An_online_food_delivery_system_ZomaClone
   ```

2. Install backend dependencies

   ```bash
   cd backend
   npm install
   ```

3. Install frontend dependencies

   ```bash
   cd ../frontend
   npm install
   ```

4. Install admin panel dependencies

   ```bash
   cd ../admin
   npm install
   ```

5. Configure environment variables

   ```bash
   cd ../backend
   # Create .env file with the following variables:
   # PORT=4000
   # MONGODB_URI=mongodb://localhost:27017/food-delivery
   # JWT_SECRET=your_super_secret_jwt_key_here
   # STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
   # FRONTEND_URL=http://localhost:5173
   # ADMIN_URL=http://localhost:5174
   ```

6. Initialize database with sample data (optional)

   ```bash
   npm run init-restaurants
   ```

### Run the application

**Backend Server** (Terminal 1):

```bash
cd backend
npm run server
# Server runs on http://localhost:4000
```

**Frontend** (Terminal 2):

```bash
cd frontend
npm run dev
# Frontend runs on http://localhost:5173
```

**Admin Panel** (Terminal 3):

```bash
cd admin
npm run dev
# Admin runs on http://localhost:5174
```

## 📁 Project Structure

```
PESU_RR_AIML_B_P13_An_online_food_delivery_system_ZomaClone/
├── admin/              # Admin panel (React + Vite)
│   ├── src/
│   │   ├── components/ # React components
│   │   ├── context/    # State management
│   │   ├── pages/      # Admin pages (Add, List, Orders)
│   │   └── assets/     # Static assets
│   ├── public/
│   └── package.json
├── backend/            # Express.js backend server
│   ├── config/         # Database configuration
│   ├── controllers/    # Request handlers
│   ├── middleware/     # Auth & other middleware
│   ├── models/         # Mongoose schemas
│   ├── routes/         # API routes
│   ├── tests/          # Jest test suite (150+ tests)
│   │   ├── unit/       # Unit tests
│   │   ├── integration/# Integration tests
│   │   └── system/     # E2E tests
│   ├── utils/          # Utility functions
│   ├── uploads/        # Food images
│   ├── server.js       # Entry point
│   └── package.json
├── frontend/           # Customer-facing app (React + Vite)
│   ├── src/
│   │   ├── components/ # React components
│   │   ├── context/    # State management
│   │   ├── pages/      # App pages (Home, Cart, Orders)
│   │   └── assets/     # Static assets
│   ├── public/
│   └── package.json
├── docs/               # Documentation
│   ├── api.md          # API documentation
│   ├── user-guide.md   # User guide
│   └── developer-guide.md # Developer guide
├── .github/            # GitHub workflows and templates
│   └── workflows/
│       └── ci.yml      # CI/CD pipeline
└── README.md           # This file
```

## 🛠️ Development Guidelines

### Branching Strategy

- `main`: Production-ready code
- `develop`: Development branch
- `feature/*`: Feature branches
- `bugfix/*`: Bug fix branches

### Commit Messages

Follow conventional commit format:

- `feat:` New features
- `fix:` Bug fixes
- `docs:` Documentation changes
- `style:` Code style changes
- `refactor:` Code refactoring
- `test:` Test-related changes

### Code Review Process

1. Create feature branch from `develop`
2. Make changes and commit
3. Create Pull Request to `develop`
4. Request review from team members
5. Merge after approval

## 📚 Documentation

- [API Documentation](docs/api.md)
- [User Guide](docs/user-guide.md)
- [Developer Guide](docs/developer-guide.md)

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage
```

## 📄 License

This project is developed for educational purposes as part of the PES University UE23CS341A curriculum.

---

**Course:** UE23CS341A  
**Institution:** PES University  
**Academic Year:** 2025  
**Semester:** 5th Sem
