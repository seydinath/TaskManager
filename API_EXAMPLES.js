// Example API calls for testing the Task Manager API
// You can use these with curl, Postman, Insomnia, or any HTTP client

// ============================================
// AUTHENTICATION ENDPOINTS
// ============================================

// 1. SIGNUP
// POST /api/auth/signup
{
  "email": "john@example.com",
  "password": "SecurePassword123",
  "name": "John Doe"
}

// Response:
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "john@example.com",
    "name": "John Doe",
    "authProvider": "local"
  }
}

// ============================================

// 2. LOGIN
// POST /api/auth/login
{
  "email": "john@example.com",
  "password": "SecurePassword123"
}

// Response:
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "john@example.com",
    "name": "John Doe",
    "authProvider": "local"
  }
}

// ============================================

// 3. GET CURRENT USER
// GET /api/auth/me
// Headers: Authorization: Bearer {token}

// Response:
{
  "success": true,
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "john@example.com",
    "name": "John Doe",
    "authProvider": "local"
  }
}

// ============================================

// 4. LOGOUT
// POST /api/auth/logout
// Headers: Authorization: Bearer {token}

// Response:
{
  "success": true,
  "message": "Logged out successfully"
}

// ============================================
// TASK ENDPOINTS
// ============================================

// 5. CREATE TASK
// POST /api/tasks
// Headers: Authorization: Bearer {token}
{
  "title": "Complete project documentation",
  "description": "Write comprehensive API docs with examples",
  "priority": "high",
  "dueDate": "2026-02-28"
}

// Response:
{
  "success": true,
  "message": "Task created successfully",
  "task": {
    "_id": "507f1f77bcf86cd799439012",
    "title": "Complete project documentation",
    "description": "Write comprehensive API docs with examples",
    "completed": false,
    "priority": "high",
    "dueDate": "2026-02-28T00:00:00.000Z",
    "user": "507f1f77bcf86cd799439011",
    "createdAt": "2026-02-18T10:00:00.000Z",
    "updatedAt": "2026-02-18T10:00:00.000Z"
  }
}

// ============================================

// 6. GET ALL TASKS
// GET /api/tasks
// Headers: Authorization: Bearer {token}
// Query params: ?completed=false&priority=high&sortBy=-createdAt

// Response:
{
  "success": true,
  "count": 2,
  "tasks": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "title": "Complete project documentation",
      "description": "Write comprehensive API docs with examples",
      "completed": false,
      "priority": "high",
      "dueDate": "2026-02-28T00:00:00.000Z",
      "user": "507f1f77bcf86cd799439011",
      "createdAt": "2026-02-18T10:00:00.000Z",
      "updatedAt": "2026-02-18T10:00:00.000Z"
    },
    {
      "_id": "507f1f77bcf86cd799439013",
      "title": "Add unit tests",
      "description": "Increase test coverage to 80%",
      "completed": false,
      "priority": "high",
      "dueDate": "2026-03-01T00:00:00.000Z",
      "user": "507f1f77bcf86cd799439011",
      "createdAt": "2026-02-18T09:30:00.000Z",
      "updatedAt": "2026-02-18T09:30:00.000Z"
    }
  ]
}

// ============================================

// 7. GET SINGLE TASK
// GET /api/tasks/{id}
// Headers: Authorization: Bearer {token}

// Response:
{
  "success": true,
  "task": {
    "_id": "507f1f77bcf86cd799439012",
    "title": "Complete project documentation",
    "description": "Write comprehensive API docs with examples",
    "completed": false,
    "priority": "high",
    "dueDate": "2026-02-28T00:00:00.000Z",
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "email": "john@example.com",
      "name": "John Doe"
    },
    "createdAt": "2026-02-18T10:00:00.000Z",
    "updatedAt": "2026-02-18T10:00:00.000Z"
  }
}

// ============================================

// 8. UPDATE TASK
// PATCH /api/tasks/{id}
// Headers: Authorization: Bearer {token}
{
  "title": "Complete project documentation - Updated",
  "completed": true,
  "priority": "medium"
}

// Response:
{
  "success": true,
  "message": "Task updated successfully",
  "task": {
    "_id": "507f1f77bcf86cd799439012",
    "title": "Complete project documentation - Updated",
    "description": "Write comprehensive API docs with examples",
    "completed": true,
    "priority": "medium",
    "dueDate": "2026-02-28T00:00:00.000Z",
    "user": "507f1f77bcf86cd799439011",
    "createdAt": "2026-02-18T10:00:00.000Z",
    "updatedAt": "2026-02-18T10:05:00.000Z"
  }
}

// ============================================

// 9. TOGGLE TASK COMPLETION
// PATCH /api/tasks/{id}/toggle
// Headers: Authorization: Bearer {token}

// Response:
{
  "success": true,
  "message": "Task status updated",
  "task": {
    "_id": "507f1f77bcf86cd799439012",
    "title": "Complete project documentation - Updated",
    "description": "Write comprehensive API docs with examples",
    "completed": false,
    "priority": "medium",
    "dueDate": "2026-02-28T00:00:00.000Z",
    "user": "507f1f77bcf86cd799439011",
    "createdAt": "2026-02-18T10:00:00.000Z",
    "updatedAt": "2026-02-18T10:10:00.000Z"
  }
}

// ============================================

// 10. DELETE TASK
// DELETE /api/tasks/{id}
// Headers: Authorization: Bearer {token}

// Response:
{
  "success": true,
  "message": "Task deleted successfully"
}

// ============================================
// ERROR EXAMPLES
// ============================================

// INVALID CREDENTIALS
// POST /api/auth/login with wrong password
{
  "success": false,
  "message": "Invalid credentials"
}

// UNAUTHORIZED
// GET /api/tasks without token
{
  "success": false,
  "message": "Not authorized to access this route"
}

// FORBIDDEN (Not the owner)
// DELETE /api/tasks/{another_users_task_id}
{
  "success": false,
  "message": "Not authorized to delete this task"
}

// NOT FOUND
// GET /api/tasks/{invalid_id}
{
  "success": false,
  "message": "Task not found"
}

// VALIDATION ERROR
// POST /api/tasks with empty title
{
  "success": false,
  "message": "Please provide a task title"
}

// RATE LIMIT EXCEEDED
// POST /api/auth/login (6th attempt within 15 minutes)
{
  "success": false,
  "message": "Too many login attempts. Please try again later."
}
