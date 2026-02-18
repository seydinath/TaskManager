# Project Structure & File Guide

##  Quick Reference

```
TaskManager/
├── server.js                          # Application entry point
├── package.json                       # Dependencies & scripts
├── .env                              # Environment variables (local)
├── .env.example                      # Environment template
├── .gitignore                        # Git ignore rules
├── README.md                         # Full documentation
├── QUICKSTART.md                     # 5-minute setup guide
├── SECURITY.md                       # Security & architecture deep dive
├── API_EXAMPLES.js                   # Curl & API request examples
│
└── src/
    ├── app.js                        # Express app setup & middleware
    │
    ├── config/
    │   ├── database.js              # MongoDB connection
    │   └── passport.js              # Google OAuth strategy
    │
    ├── controllers/
    │   ├── authController.js        # Auth logic (signup, login, OAuth)
    │   └── taskController.js        # Task CRUD operations
    │
    ├── middleware/
    │   ├── verifyToken.js           # JWT verification middleware
    │   └── errorHandler.js          # Centralized error handling
    │
    ├── models/
    │   ├── User.js                  # User schema & methods
    │   └── Task.js                  # Task schema
    │
    ├── routes/
    │   ├── authRoutes.js            # Auth endpoints
    │   └── taskRoutes.js            # Task endpoints
    │
    └── utils/
        ├── AppError.js              # Custom error class
        ├── catchAsync.js            # Async error wrapper
        ├── validators.js            # Input validation functions
        └── constants.js             # App constants & messages
```

---

##  File Descriptions

### Root Files

#### `server.js`
Entry point that:
- Loads environment variables
- Connects to MongoDB
- Starts the Express server
- Handles unhandled rejections

#### `package.json`
Node.js project configuration with:
- Dependencies (Express, Mongoose, JWT, Passport, etc.)
- Dev dependencies (nodemon)
- NPM scripts (start, dev)

#### `.env` / `.env.example`
Environment variables for:
- Database connection string
- JWT secret & expiration
- Google OAuth credentials
- Server port & mode

#### `.gitignore`
Prevents committing:
- node_modules/
- .env files
- Build outputs
- IDE configs

### Documentation

#### `README.md`
Complete documentation including:
- Feature list
- Setup instructions
- Full API endpoint documentation
- Error handling examples
- Testing guide
- Security features overview

#### `QUICKSTART.md`
Fast setup guide with:
- 5-minute installation
- Quick API tests with curl
- Postman setup
- Troubleshooting tips
- Production checklist

#### `SECURITY.md`
In-depth security documentation:
- Authentication mechanisms
- Security practices applied
- Error handling patterns
- Architecture patterns
- Best practices checklist
- Security references

#### `API_EXAMPLES.js`
Example requests & responses for:
- All authentication endpoints
- All task endpoints
- Error examples
- Query parameters

---

## Core Implementation Files

### Configuration

#### `src/config/database.js`
- MongoDB connection setup
- Error handling for connection failures

#### `src/config/passport.js`
- Google OAuth 2.0 strategy
- User creation/matching
- Serialization/deserialization

### Models (Database Layer)

#### `src/models/User.js`
User schema with:
- Email (unique, lowercase)
- Hashed password
- Google OAuth support
- Password comparison method
- Auto-hashing middleware
- Auth provider tracking

#### `src/models/Task.js`
Task schema with:
- Title & description
- Completion status
- Priority levels
- Due date
- User reference
- Timestamps
- Indexes for performance

### Controllers (Business Logic)

#### `src/controllers/authController.js`
Authentication logic:
- `signup()` - Register new user
- `login()` - Authenticate user
- `logout()` - Clear token
- `getCurrentUser()` - Fetch authenticated user
- `googleCallback()` - Handle OAuth callback
- `generateToken()` - JWT creation
- `sendTokenResponse()` - Secure token delivery

#### `src/controllers/taskController.js`
Task operations:
- `createTask()` - Create new task
- `getTasks()` - List user's tasks with filtering
- `getTask()` - Get single task with ownership check
- `updateTask()` - Update task fields
- `deleteTask()` - Delete task with ownership check
- `toggleTask()` - Toggle completion status

### Middleware (Cross-Cutting Concerns)

#### `src/middleware/verifyToken.js`
JWT verification that:
- Accepts token from header or cookie
- Validates token signature
- Checks expiration
- Populates req.user with decoded data
- Returns 401 if invalid

#### `src/middleware/errorHandler.js`
Centralized error handling for:
- Duplicate key (MongoDB)
- Validation errors (Mongoose)
- JWT errors
- Custom AppError
- Development vs production responses

### Routes (URL Mapping)

#### `src/routes/authRoutes.js`
Authentication endpoints:
- POST /api/auth/signup (rate limited)
- POST /api/auth/login (rate limited)
- POST /api/auth/logout (protected)
- GET /api/auth/me (protected)
- GET /api/auth/google (OAuth redirect)
- GET /api/auth/google/callback (OAuth callback)

#### `src/routes/taskRoutes.js`
Protected task endpoints:
- POST /api/tasks (create)
- GET /api/tasks (list with filters)
- GET /api/tasks/:id (get one)
- PATCH /api/tasks/:id (update)
- DELETE /api/tasks/:id (delete)
- PATCH /api/tasks/:id/toggle (toggle completion)

### Utilities (Reusable Functions)

#### `src/utils/AppError.js`
Custom error class providing:
- Consistent error structure
- Status code tracking
- Stack trace capture

#### `src/utils/catchAsync.js`
Async error wrapper:
- Automatically catches promise rejections
- Passes errors to middleware
- Eliminates try-catch boilerplate

#### `src/utils/validators.js`
Input validation functions:
- `validateEmail()` - Email format
- `validatePassword()` - Password strength
- `validateTitle()` - Task title
- `validatePriority()` - Priority values
- `validateSortBy()` - Sort field names

#### `src/utils/constants.js`
Application constants:
- HTTP status codes
- Error messages
- Task priorities
- Auth providers
- Rate limit configs
- Validation limits

### Main App File

#### `src/app.js`
Express server configuration:
- Security middleware (Helmet, sanitization, XSS)
- Body parsing
- Cookie parsing
- Passport initialization
- Route mounting
- 404 handler
- Error middleware

---

##  Data Flow Examples

### Authentication Flow (JWT)

```
User Login Request
    ↓
[POST /api/auth/login]
    ↓
verifyCredentials(email, password)
    ↓
generateToken(userId)
    ↓
storeCookie(token)
    ↓
Response: { token, user }
```

### Protected Route Flow

```
Subsequent Request w/ Token
    ↓
[GET /api/tasks with Bearer token]
    ↓
verifyToken (middleware)
    ↓
validateJWT signature
    ↓
checkExpiration
    ↓
req.user ← decoded data
    ↓
Controller Logic (user owned data)
    ↓
Response: Task data
```

### Error Handling Flow

```
Async Route Handler
    ↓
Error Occurs (thrown or rejected)
    ↓
catchAsync catches promise rejection
    ↓
passes to next(error)
    ↓
errorHandler middleware
    ↓
Parse error type
    ↓
Format response
    ↓
send JSON response with status
```

---

##  Security Layers

### 1. Request Level
- Helmet headers
- Rate limiting
- CORS (configurable)
- Input sanitization (mongoSanitize, xss-clean)

### 2. Middleware Level
- JWT verification
- Ownership checks
- Field selection (exclude passwords)

### 3. Schema Level
- Required fields
- Max length validation
- Enum constraints
- Unique indexes

### 4. Application Level
- Password hashing (bcryptjs)
- Error message sanitization
- Async error catching
- Custom AppError class

### 5. Cookie Level
- HTTP-only flag
- Secure flag (HTTPS in production)
- SameSite strict

---

##  Database Relationships

```
┌─────────────┐         ┌──────────────┐
│    User     │────────<│    Task      │
├─────────────┤         ├──────────────┤
│ _id         │─────┐   │ _id          │
│ email       │     └──→│ user (ref)   │
│ password    │         │ title        │
│ googleId    │         │ description  │
│ createdAt   │         │ completed    │
└─────────────┘         │ priority     │
                        │ dueDate      │
                        │ createdAt    │
                        └──────────────┘

One User : Many Tasks
```

---

##  Key Dependencies

| Package | Purpose |
|---------|---------|
| `express` | Web server framework |
| `mongoose` | MongoDB object modeling |
| `jsonwebtoken` | JWT token generation/verification |
| `bcryptjs` | Password hashing |
| `passport` | Authentication middleware |
| `passport-google-oauth20` | Google OAuth strategy |
| `helmet` | HTTP security headers |
| `express-mongo-sanitize` | NoSQL injection prevention |
| `xss-clean` | XSS attack prevention |
| `express-rate-limit` | Rate limiting |
| `cookie-parser` | Cookie parsing |

---

## Getting Started

1. **Read first:** [QUICKSTART.md](QUICKSTART.md) (5 minutes)
2. **Setup:** Follow installation steps
3. **Test:** Use examples from [API_EXAMPLES.js](API_EXAMPLES.js)
4. **Understand:** Read [SECURITY.md](SECURITY.md) for deep dive
5. **Reference:** Use [README.md](README.md) for complete API docs

---

##  Development Tips

- Use `npm run dev` for auto-reload during development
- Check `.env.example` for required environment variables
- All task endpoints require `Authorization: Bearer {token}` header
- Use MongoDB Compass to view database collections
- Monitor logs for rate limit hits and auth failures
- Keep `JWT_SECRET` confidential

---

**Last Updated:** February 18, 2026
**Status:** Complete and Production-Ready
