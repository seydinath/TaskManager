# Task Manager REST API

A secure REST API for managing personal tasks with JWT authentication and Google OAuth integration. Built with Node.js, Express, and MongoDB, implementing best-in-class security practices.

## Features

[AUTH] **Authentication**
- JWT-based login/signup with HTTP-only secure cookies
- Google OAuth 2.0 authentication via Passport.js
- Password hashing with bcryptjs
- Token verification middleware for protected routes

[TASK] **Task Management**
- Create, read, update, delete personal tasks
- Task filtering (completed, priority)
- Task sorting
- Ownership verification (users can only access their own tasks)

[SECURITY] **Security**
- Helmet.js for secure HTTP headers
- Express-mongo-sanitize for NoSQL injection protection
- XSS-clean for XSS attack prevention
- Rate limiting on authentication endpoints
- Input validation and sanitization
- Password strength requirements

[ERROR] **Error Handling**
- Custom AppError class for consistent error responses
- Centralized error-handling middleware
- AsyncWrapper for safe async route handlers
- Detailed error messages in development mode

## Project Structure

```
task-manager-api/
├── src/
│   ├── config/
│   │   ├── database.js        # MongoDB connection
│   │   └── passport.js        # Google OAuth strategy
│   ├── controllers/
│   │   ├── authController.js  # Authentication logic
│   │   └── taskController.js  # Task CRUD operations
│   ├── middleware/
│   │   ├── verifyToken.js     # JWT verification
│   │   └── errorHandler.js    # Centralized error handling
│   ├── models/
│   │   ├── User.js            # User schema
│   │   └── Task.js            # Task schema
│   ├── routes/
│   │   ├── authRoutes.js      # Authentication endpoints
│   │   └── taskRoutes.js      # Task endpoints
│   ├── utils/
│   │   ├── AppError.js        # Custom error class
│   │   └── catchAsync.js      # Async error wrapper
│   └── app.js                 # Express app setup
├── server.js                  # Server entry point
├── package.json               # Dependencies
├── .env                       # Environment variables
└── README.md                  # This file
```

## Setup Instructions

### 1. Prerequisites

- Node.js (v14+)
- MongoDB (local or Atlas)
- Google OAuth credentials (from Google Cloud Console)

### 2. Installation

```bash
npm install
```

### 3. Environment Setup

Create a `.env` file based on `.env.example`:

```env
# Database
MONGODB_URI=mongodb://localhost:27017/task-manager

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d
JWT_COOKIE_EXPIRE=7

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback

# Server
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### 4. Get Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project
3. Enable Google+ API
4. Create OAuth 2.0 credentials (Web application)
5. Add authorized redirect URIs: `http://localhost:5000/api/auth/google/callback`
6. Copy Client ID and Client Secret to `.env`

### 5. Run the Server

```bash
# Development with auto-reload
npm run dev

# Production
npm start
```

Server will run on `http://localhost:5000`

## API Endpoints

### Authentication

#### Signup
```http
POST /api/auth/signup
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

**Response (201):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "name": "John Doe",
    "authProvider": "local"
  }
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "name": "John Doe",
    "authProvider": "local"
  }
}
```

#### Google OAuth
```
GET /api/auth/google
```
Redirects to Google login page. After authentication, redirects to `/api/auth/google/callback` which returns JWT token.

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "success": true,
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "name": "John Doe",
    "authProvider": "local"
  }
}
```

#### Logout
```http
POST /api/auth/logout
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

### Tasks

All task endpoints require authentication with JWT token.

#### Create Task
```http
POST /api/tasks
Authorization: Bearer {token}
Content-Type: application/json

{
  "title": "Complete project",
  "description": "Finish the task manager API",
  "priority": "high",
  "dueDate": "2026-02-28"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Task created successfully",
  "task": {
    "_id": "507f1f77bcf86cd799439011",
    "title": "Complete project",
    "description": "Finish the task manager API",
    "completed": false,
    "priority": "high",
    "dueDate": "2026-02-28T00:00:00.000Z",
    "user": "507f1f77bcf86cd799439012",
    "createdAt": "2026-02-18T10:00:00.000Z",
    "updatedAt": "2026-02-18T10:00:00.000Z"
  }
}
```

#### Get All Tasks
```http
GET /api/tasks?completed=true&priority=high&sortBy=-createdAt
Authorization: Bearer {token}
```

**Query Parameters:**
- `completed` (boolean) - Filter by completion status
- `priority` (string) - Filter by priority (low, medium, high)
- `sortBy` (string) - Sort field with - for descending. Default: `-createdAt`

**Response (200):**
```json
{
  "success": true,
  "count": 1,
  "tasks": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "title": "Complete project",
      "description": "Finish the task manager API",
      "completed": false,
      "priority": "high",
      "dueDate": "2026-02-28T00:00:00.000Z",
      "user": "507f1f77bcf86cd799439012",
      "createdAt": "2026-02-18T10:00:00.000Z",
      "updatedAt": "2026-02-18T10:00:00.000Z"
    }
  ]
}
```

#### Get Single Task
```http
GET /api/tasks/{id}
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "success": true,
  "task": {
    "_id": "507f1f77bcf86cd799439011",
    "title": "Complete project",
    "description": "Finish the task manager API",
    "completed": false,
    "priority": "high",
    "dueDate": "2026-02-28T00:00:00.000Z",
    "user": {
      "_id": "507f1f77bcf86cd799439012",
      "email": "user@example.com",
      "name": "John Doe"
    },
    "createdAt": "2026-02-18T10:00:00.000Z",
    "updatedAt": "2026-02-18T10:00:00.000Z"
  }
}
```

#### Update Task
```http
PATCH /api/tasks/{id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "title": "Updated title",
  "completed": true,
  "priority": "low"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Task updated successfully",
  "task": {
    "_id": "507f1f77bcf86cd799439011",
    "title": "Updated title",
    "description": "Finish the task manager API",
    "completed": true,
    "priority": "low",
    "dueDate": "2026-02-28T00:00:00.000Z",
    "user": "507f1f77bcf86cd799439012",
    "createdAt": "2026-02-18T10:00:00.000Z",
    "updatedAt": "2026-02-18T10:05:00.000Z"
  }
}
```

#### Toggle Task Completion
```http
PATCH /api/tasks/{id}/toggle
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Task status updated",
  "task": {
    "_id": "507f1f77bcf86cd799439011",
    "title": "Complete project",
    "description": "Finish the task manager API",
    "completed": true,
    "priority": "high",
    "dueDate": "2026-02-28T00:00:00.000Z",
    "user": "507f1f77bcf86cd799439012",
    "createdAt": "2026-02-18T10:00:00.000Z",
    "updatedAt": "2026-02-18T10:05:00.000Z"
  }
}
```

#### Delete Task
```http
DELETE /api/tasks/{id}
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Task deleted successfully"
}
```

## Error Handling

The API returns consistent error responses:

```json
{
  "success": false,
  "message": "Error description"
}
```

**Common Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (invalid credentials, expired token)
- `403` - Forbidden (access denied, not the owner)
- `404` - Not Found
- `429` - Too Many Requests (rate limit exceeded)
- `500` - Server Error

## Security Features

### 1. **Authentication Security**
- Passwords hashed with bcryptjs (10 salts)
- Passwords never returned in responses or logs
- JWT tokens stored in HTTP-only, secure cookies
- Token expiration set to 7 days (configurable)

### 2. **Access Control**
- All task routes require JWT verification
- Task ownership verification
- Users can only access/modify their own tasks

### 3. **Input Validation & Sanitization**
- Express-mongo-sanitize removes `$` and `.` from inputs (NoSQL injection prevention)
- XSS-clean sanitizes user inputs
- Schema validation with Mongoose validators
- Field whitelisting on update operations

### 4. **HTTP Security**
- Helmet.js sets secure HTTP headers
  - `Content-Security-Policy`
  - `X-Frame-Options`
  - `X-Content-Type-Options`
  - `Strict-Transport-Security`
  - And more...

### 5. **Rate Limiting**
- Login endpoint: 5 attempts per 15 minutes
- Signup endpoint: 3 attempts per hour
- Prevents brute force attacks

### 6. **Additional Security**
- CORS-ready (configure as needed)
- Environment-based configuration
- No sensitive data in error messages (production)
- Database connection errors handled safely

## Development vs Production

### Development
```bash
npm run dev
NODE_ENV=development
JWT_COOKIE_SECURE=false (cookies sent over HTTP)
Full error stack traces in responses
```

### Production
```bash
npm start
NODE_ENV=production
JWT_COOKIE_SECURE=true (cookies sent only over HTTPS)
Limited error messages in responses
```

## Testing the API

### Using cURL

**Signup:**
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

**Create Task:**
```bash
curl -X POST http://localhost:5000/api/tasks \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My First Task",
    "description": "Testing the API",
    "priority": "high"
  }'
```

### Using Postman

1. Signup to get token
2. In Authorization tab, select "Bearer Token" and paste the token
3. Use endpoints as documented

## Key Learnings

This project demonstrates:

✅ **Error Handling**
- Custom AppError class for consistency
- Centralized error middleware
- AsyncWrapper for safe async operations
- Mongoose validation error handling
- JWT error handling (expired, invalid tokens)
- HTTP status codes following REST conventions

✅ **Authentication & Authorization**
- JWT generation and verification
- Password hashing and comparison
- Google OAuth 2.0 integration
- Protected routes with middleware
- Ownership-based access control

✅ **Security Best Practices**
- Helmet for HTTP headers
- Input sanitization (NoSQL injection, XSS)
- Rate limiting
- HTTP-only secure cookies
- Password strength requirements
- Principle of least privilege
- Input validation

## Future Enhancements

- [ ] Refresh tokens
- [ ] Email verification
- [ ] Password reset functionality
- [ ] Task sharing and collaboration
- [ ] File attachments
- [ ] Task reminders
- [ ] Export task data (CSV, PDF)
- [ ] Two-factor authentication

## License

ISC

## Author

Your Name

---

**Happy Task Managing! 🚀**
